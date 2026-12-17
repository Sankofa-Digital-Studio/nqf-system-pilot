import { env } from 'cloudflare:workers';
import type { Identity } from './bridge5-curriculum';

export const sessionCookie = 'bridge5_session';
const sessionSeconds = 60 * 60 * 8;
const encoder = new TextEncoder();
const passwordIterations = 100_000;

type Account = Identity & { cohort: string };
type SignInAccount = Account & { active: number; password: string };

export function learningDb() {
  const database = (env as unknown as { DB?: D1Database }).DB;
  if (!database) throw new Error('Bridge5 database binding is missing.');
  return database;
}

export function hex(bytes: ArrayBuffer | Uint8Array) {
  return Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), value => value.toString(16).padStart(2, '0')).join('');
}

export async function digest(value: string) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function passwordMatches(candidate: string, stored: string) {
  const [salt, expected] = stored.split('$');
  const key = await crypto.subtle.importKey('raw', encoder.encode(candidate), 'PBKDF2', false, ['deriveBits']);
  const actual = hex(await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: passwordIterations, hash: 'SHA-256',
  }, key, 256));
  let difference = expected.length ^ actual.length;
  for (let index = 0; index < actual.length; index++) difference |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  return difference === 0;
}

async function reserveLogin(email: string, ip: string) {
  const database = learningDb();
  const now = Math.floor(Date.now() / 1000);
  const keys = await Promise.all([digest('account:' + email), digest('origin:' + ip)]);
  const result = await database.batch<{ attempts: number }>(keys.map(key => database.prepare(
    'INSERT INTO bridge5_login_limit(bucket,expires,attempts) VALUES(?,?,1) ' +
    'ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN bridge5_login_limit.expires<=? THEN 1 WHEN bridge5_login_limit.attempts>=1000 THEN 1000 ELSE bridge5_login_limit.attempts+1 END, ' +
    'expires=CASE WHEN bridge5_login_limit.expires<=? THEN excluded.expires ELSE bridge5_login_limit.expires END RETURNING attempts'
  ).bind(key, now + 600, now, now)));
  return Number(result[0].results[0]?.attempts) <= 8 && Number(result[1].results[0]?.attempts) <= 40;
}

export async function signIn(email: string, password: string, ip: string) {
  const login = email.trim().toLowerCase();
  if (!await reserveLogin(login, ip)) return { status: 'limited' } as const;
  const database = learningDb();
  const account = await database.prepare('SELECT id,name,role,cohort,active,password FROM bridge5_accounts WHERE email=?').bind(login).first<SignInAccount>();
  const fallback = '00000000000000000000000000000000'.concat('$', '0'.repeat(64));
  const matches = await passwordMatches(password, account?.password ?? fallback);
  if (!account?.active || !matches) return { status: 'invalid' } as const;
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const now = Math.floor(Date.now() / 1000);
  await database.batch([
    database.prepare('DELETE FROM bridge5_sessions WHERE expires<=?').bind(now),
    database.prepare('DELETE FROM bridge5_login_limit WHERE expires<=?').bind(now),
    database.prepare('INSERT INTO bridge5_sessions(token_hash,account_id,expires) VALUES(?,?,?)').bind(await digest(token), account.id, now + sessionSeconds),
    database.prepare('DELETE FROM bridge5_login_limit WHERE bucket=?').bind(await digest('account:' + login)),
  ]);
  return { status: 'ok', token, identity: publicIdentity(account) } as const;
}

export function secureCookie(request: Request) {
  const url = new URL(request.url);
  return url.protocol === 'https:' || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}

export function cookieOptions(request: Request, live: boolean) {
  return { httpOnly: true, sameSite: 'strict' as const, secure: secureCookie(request), path: '/', maxAge: live ? sessionSeconds : 0 };
}

export function requestToken(request: Request) {
  return request.headers.get('cookie')?.match(/(?:^|;\s*)bridge5_session=([a-f0-9]{64})(?=;|$)/)?.[1];
}

export function publicIdentity({ id, name, role }: Account): Identity {
  return { id, name, role };
}

export async function getSession(token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return learningDb().prepare(
    'SELECT a.id,a.name,a.role,a.cohort FROM bridge5_sessions s JOIN bridge5_accounts a ON a.id=s.account_id ' +
    'WHERE s.token_hash=? AND s.expires>? AND a.active=1'
  ).bind(await digest(token), Math.floor(Date.now() / 1000)).first<Account>();
}

export async function endSession(token?: string) {
  if (token) await learningDb().prepare('DELETE FROM bridge5_sessions WHERE token_hash=?').bind(await digest(token)).run();
}

export function sameOrigin(request: Request) {
  return request.headers.get('origin') === new URL(request.url).origin;
}

export async function readBody(request: Request) {
  if (!request.body || !/^application\/json(?:;|$)/i.test(request.headers.get('content-type') ?? '')) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 32_000) { await reader.cancel(); return null; }
      body += decoder.decode(value, { stream: true });
    }
    const value: unknown = JSON.parse(body + decoder.decode());
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}
