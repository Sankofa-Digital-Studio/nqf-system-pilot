import { Pool, types, type PoolClient, type QueryResultRow } from 'pg';
import { supabaseRootCa } from './supabase-root-ca';

type Value = string | number | null;
type Queryable = Pick<PoolClient, 'query'>;

function postgresQuery(query: string) {
  let index = 0;
  return query
    .replace(/\b(FROM|JOIN|INTO|UPDATE) (bridge5_[a-z_]+)\b/g, '$1 bridge5_private.$2')
    .replace(/\?/g, () => '$' + ++index);
}

class Statement {
  constructor(private sql: string, private connection: Queryable, private values: Value[] = []) {}

  bind(...values: Value[]) {
    return new Statement(this.sql, this.connection, values);
  }

  async execute<T extends QueryResultRow>(connection = this.connection) {
    const result = await connection.query<T>(this.sql, this.values);
    return { results: result.rows, meta: { changes: result.rowCount ?? 0 } };
  }

  all<T extends QueryResultRow>() {
    return this.execute<T>();
  }

  async first<T extends QueryResultRow>() {
    return (await this.execute<T>()).results[0] ?? null;
  }

  run() {
    return this.execute();
  }
}

export function postgresBridge5(connectionString: string) {
  const connection = new URL(connectionString);
  const usesSupabase = connection.hostname.endsWith('.pooler.supabase.com') ||
    /^db\.[a-z0-9]+\.supabase\.co$/.test(connection.hostname);
  for (const setting of ['ssl', 'sslmode', 'sslcert', 'sslkey', 'sslrootcert', 'sslnegotiation']) {
    connection.searchParams.delete(setting);
  }
  const pool = new Pool({
    connectionString: connection.toString(),
    ssl: { rejectUnauthorized: true, ...(usesSupabase && { ca: supabaseRootCa }) },
    max: 2,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 8_000,
    types: {
      getTypeParser: (type, format) => type === types.builtins.INT8 && format !== 'binary'
        ? (value: string) => {
            const result = Number(value);
            if (!Number.isSafeInteger(result)) throw new Error('Bridge5 database integer is out of range.');
            return result;
          }
        : types.getTypeParser(type, format),
    },
  });
  pool.on('error', () => console.error('Bridge5 database connection interrupted.'));

  return {
    prepare: (query: string) => new Statement(postgresQuery(query), pool),
    async batch<T extends QueryResultRow>(statements: Statement[]) {
      const connection = await pool.connect();
      let discard = false;
      try {
        await connection.query('BEGIN');
        const results = [];
        for (const statement of statements) results.push(await statement.execute<T>(connection));
        await connection.query('COMMIT');
        return results;
      } catch (error) {
        try { await connection.query('ROLLBACK'); }
        catch { discard = true; }
        throw error;
      } finally {
        connection.release(discard);
      }
    },
  };
}
