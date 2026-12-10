import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { statSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const host = '127.0.0.1';
const path = '/bridge5/feedback-released';
const eventType = 'bridge5.practical_feedback.released';
const maxBody = 512;

export function sign(secret, timestamp, body) {
  return createHmac('sha256', secret).update(`${timestamp}.`).update(body).digest('hex');
}

export function createMockReceiver({ secret, receipts }) {
  receipts.exec('CREATE TABLE IF NOT EXISTS receipts (id TEXT PRIMARY KEY)');
  const accept = receipts.prepare('INSERT OR IGNORE INTO receipts (id) VALUES (?)');
  return createServer(async (request, response) => {
    const reply = status => response.writeHead(status).end();
    if (request.method !== 'POST' || request.url !== path) return reply(404);
    try {
      const time = request.headers['x-bridge5-timestamp'];
      const signature = request.headers['x-bridge5-signature'];
      if (typeof time !== 'string' || !/^\d{10}$/.test(time) ||
          Math.abs(Math.floor(Date.now() / 1000) - Number(time)) > 300 ||
          typeof signature !== 'string' || !/^[0-9a-f]{64}$/.test(signature)) return reply(401);
      const chunks = [];
      let size = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > maxBody) {
          response.setHeader('Connection', 'close');
          return reply(413);
        }
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks);
      if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(sign(secret, time, body), 'hex'))) return reply(401);
      let event;
      try { event = JSON.parse(body); } catch { return reply(400); }
      if (!event || Object.keys(event).length !== 4 || event.type !== eventType || event.version !== 1 ||
          typeof event.id !== 'string' || !/^[0-9a-f]{32}$/.test(event.id) ||
          !Number.isSafeInteger(event.releasedAt) || event.releasedAt <= 0) return reply(400);
      accept.run(event.id);
      return reply(204);
    } catch {
      return reply(500);
    }
  });
}

export async function deliverPending(db, { secret, port = 4186, log = console.log, now = Date.now }) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid loopback port');
  // Claim before sending. A crashed process leaves its claim recoverable after the lease.
  const claim = db.prepare(`UPDATE bridge5_webhook_deliveries SET attempts = attempts + 1, next_at = ?
    WHERE id = (SELECT id FROM bridge5_webhook_deliveries WHERE outcome = 'pending'
      AND attempts < 3 AND next_at <= ? ORDER BY next_at, id LIMIT 1)
    RETURNING id, released_at, attempts`);
  const finish = db.prepare(`UPDATE bridge5_webhook_deliveries SET outcome = ?, next_at = ?, elapsed_ms = ?
    WHERE id = ? AND attempts = ? AND outcome = 'pending'`);
  db.prepare(`UPDATE bridge5_webhook_deliveries SET outcome = 'attempts_exhausted'
    WHERE outcome = 'pending' AND attempts >= 3 AND next_at <= ?`).run(now());
  for (let event = claim.get(now() + 10_000, now()); event; event = claim.get(now() + 10_000, now())) {
    const body = JSON.stringify({ id: event.id, type: eventType, version: 1, releasedAt: event.released_at });
    const started = now();
    const timestamp = String(Math.floor(started / 1000));
    let result = 'network_error';
    let retry = true;
    try {
      const response = await fetch(`http://${host}:${port}${path}`, {
        method: 'POST', body, redirect: 'manual', signal: AbortSignal.timeout(2000),
        headers: { 'content-type': 'application/json', 'x-bridge5-timestamp': timestamp,
          'x-bridge5-signature': sign(secret, timestamp, body) },
      });
      result = response.ok ? 'delivered' : `http_${response.status}`;
      retry = response.status === 429 || response.status >= 500;
      await response.body?.cancel();
    } catch (error) {
      if (error.name === 'TimeoutError') result = 'timeout';
    }
    const elapsedMs = now() - started;
    const pending = retry && event.attempts < 3;
    finish.run(pending ? 'pending' : result, pending ? now() + event.attempts * 1000 : 0,
      elapsedMs, event.id, event.attempts);
    log(JSON.stringify({ id: event.id, attempt: event.attempts, result, elapsedMs }));
  }
}

async function main() {
  const [mode, filename] = process.argv.slice(2);
  const secret = process.env.BRIDGE5_WEBHOOK_SECRET;
  if (process.env.BRIDGE5_WEBHOOK_PILOT !== 'synthetic-local' || !secret || secret.length < 32 || !filename ||
      !['mock', 'send'].includes(mode)) {
    throw new Error('Set BRIDGE5_WEBHOOK_PILOT=synthetic-local and a test secret of at least 32 characters. Use mock <receipt-db> or send <synthetic-d1-file>.');
  }
  if (mode === 'mock') {
    createMockReceiver({ secret, receipts: new DatabaseSync(filename) }).listen(4186, host);
    return;
  }
  if (!statSync(filename).isFile()) throw new Error('Expected an existing synthetic D1 database file');
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout = 2000');
  try {
    do {
      await deliverPending(db, { secret });
      if (process.argv[4] !== '--watch') break;
      await delay(500);
    } while (true);
  } finally {
    db.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
