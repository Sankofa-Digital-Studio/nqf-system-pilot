// Run from the Bridge5 checkout after npm ci, using node --test <path-to-this-file>.
// Only synthetic inputs. No process secrets, network calls or database driver.
// A test of adapter wiring and response handling, not a hosted readiness check.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');
const { X509Certificate } = require('node:crypto');
const ts = createRequire(resolve('package.json'))('typescript');
const pooler = 'postgresql://test:fixture@aws-0-example.pooler.supabase.com:6543/postgres';
const source = file => readFileSync(resolve(file), 'utf8');
function fixture(url, error) {
  const state = { queries: [], logs: [] };
  class Pool {
    constructor(options) { state.options = options; }
    on() {}
    async query(sql) {
      state.queries.push(sql);
      if (error) throw error;
      return { rows: [], rowCount: 0 };
    }
  }
  const env = { VERCEL: '1', BRIDGE5_DATABASE_URL: url };
  const deps = { pg: { Pool, types: {} }, 'next/server': { NextResponse: Response } };
  function compile(file) {
    const js = ts.transpileModule(source(file), { compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022
    }}).outputText;
    const output = {};
    const load = id => {
      if (!Object.hasOwn(deps, id)) throw Error('Unmocked import ' + id);
      return deps[id];
    };
    // Compile only the reviewed Bridge5 source in a trusted local checkout.
    new Function('exports', 'require', 'process', 'console', js)(
      output, load, { env }, { error: (...items) => state.logs.push(items) }
    );
    return output;
  }
  deps['./supabase-root-ca'] = compile('lib/supabase-root-ca.ts');
  state.ca = deps['./supabase-root-ca'].supabaseRootCa;
  deps['./bridge5-postgres'] = compile('lib/bridge5-postgres.ts');
  deps['cloudflare:workers'] = compile('lib/cloudflare-workers-vercel-shim.ts');
  deps['@/lib/bridge5-auth'] = compile('lib/bridge5-auth.ts');
  state.database = () => deps['cloudflare:workers'].env.DB;
  state.get = compile('app/api/health/route.ts').GET;
  return state;
}
async function verify(state, status) {
  const response = await state.get();
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), { status: status === 200 ? 'ready' : 'unavailable' });
  assert.equal(response.headers.get('cache-control'), 'no-store');
}
test('missing binding fails closed without a query', async () => {
  const state = fixture(undefined);
  await verify(state, 503);
  assert.equal(state.queries.length, 0);
  assert.equal(state.logs[0][1].databaseConfigured, false);
});
test('pooler uses verified TLS and strips conflicting options', () => {
  const state = fixture(pooler + '?ssl=false&sslmode=disable&sslcert=a&sslkey=b&sslrootcert=c&sslnegotiation=d&application_name=fixture');
  const db = state.database();
  assert.ok(db);
  assert.equal(state.database(), db);
  const o = state.options;
  assert.deepEqual(o.ssl, { rejectUnauthorized: true, ca: state.ca });
  assert.equal(new X509Certificate(o.ssl.ca).ca, true);
  assert.equal(new URL(o.connectionString).search, '?application_name=fixture');
  assert.deepEqual([o.max, o.connectionTimeoutMillis, o.idleTimeoutMillis], [2, 8000, 10000]);
});
test('direct Supabase uses the CA and unrelated hosts use system trust', () => {
  const state = fixture('postgresql://db.example.supabase.co/postgres');
  state.database();
  assert.deepEqual(state.options.ssl, { rejectUnauthorized: true, ca: state.ca });
  const other = fixture('postgresql://db.example.invalid/db');
  other.database();
  assert.deepEqual(other.options.ssl, { rejectUnauthorized: true });
});
test('health SQL qualifies all eight migration tables and returns no records', async () => {
  const state = fixture(pooler);
  await verify(state, 200);
  const tables = [...source('db/postgres/0001_bridge5_private.sql').matchAll(/CREATE TABLE IF NOT EXISTS (bridge5_\w+)/g)].map(m => m[1]);
  assert.equal(new Set(tables).size, 8);
  assert.equal(state.queries.length, 1);
  const sql = state.queries[0];
  assert.match(sql, /^SELECT 1 FROM bridge5_private\.bridge5_\w+( CROSS JOIN bridge5_private\.bridge5_\w+){7} LIMIT 0$/);
  assert.deepEqual([...sql.matchAll(/bridge5_private\.(bridge5_\w+)/g)].map(m => m[1]).sort(), tables.sort());
  assert.equal(state.logs.length, 0);
});
test('simulated network, TLS, auth, schema and access errors stay private', async () => {
  for (const code of ['ENOTFOUND', 'CERT_HAS_EXPIRED', '28P01', '42P01', '42501', 'invalid code!']) {
    const state = fixture(pooler, Object.assign(Error('sensitive fixture'), { code }));
    await verify(state, 503);
    assert.deepEqual(state.logs, [['Bridge5 health check failed', {
      failure: code === 'invalid code!' ? 'unknown' : code, databaseConfigured: true, timedOut: false
    }]]);
  }
});
test('a connection timeout remains unavailable and is flagged internally', async () => {
  const state = fixture(pooler, Error('Connection terminated due to connection timeout'));
  await verify(state, 503);
  assert.deepEqual(state.logs[0][1], { failure: 'unknown', databaseConfigured: true, timedOut: true });
});
test('malformed configuration fails inside the route without leaking the input', async () => {
  const state = fixture('malformed');
  await verify(state, 503);
  assert.deepEqual(state.logs, [['Bridge5 health check failed', {
    failure: 'ERR_INVALID_URL', databaseConfigured: true, timedOut: false
  }]]);
  assert.equal(state.queries.length, 0);
});
