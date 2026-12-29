const assert = require('node:assert/strict');
const test = require('node:test');
const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const { pbkdf2Sync, randomBytes, randomUUID } = require('node:crypto');
const { resolve } = require('node:path');
const { once } = require('node:events');
const { createServer } = require('node:http');
const Module = require('node:module');
const ts = require('typescript');

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync('db/migrations/0003_bridge5_learning.sql', 'utf8'));
let failStaffRefresh = false;


function statement(query, params = []) {
  if (failStaffRefresh && query.startsWith('SELECT t.id,t.activity,t.evidence')) throw new Error('Synthetic staff refresh failure');
  const sql = sqlite.prepare(query);
  return {
    bind: (...next) => statement(query, next),
    first: async () => sql.get(...params) ?? null,
    all: async () => ({ results: sql.all(...params) }),
    run: async () => ({ meta: sql.run(...params) }),
    batchResult: () => sql.columns().length ? { results: sql.all(...params) } : { meta: sql.run(...params) },
  };
}
const db = {
  prepare: statement,
  async batch(statements) {
    sqlite.exec('BEGIN');
    try {
      const results = statements.map(item => item.batchResult());
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};

const load = Module._load;
Module._load = function (id, ...args) {
  if (id === 'next/server') return { NextResponse: { json(body, options) {
    const response = Response.json(body, options);
    response.cookies = { set(name, value, opts) {
      response.headers.append('set-cookie', name + '=' + value + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + opts.maxAge);
    }};
    return response;
  }}};
  if (id === 'cloudflare:workers') return { env: { DB: db } };
  if (id.startsWith('@/')) return load.call(this, resolve(id.slice(2)), ...args);
  return load.call(this, id, ...args);
};
require.extensions['.ts'] = (module, filename) => module._compile(
  ts.transpileModule(readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText,
  filename
);

const health = require('../app/api/health/route.ts');
const session = require('../app/api/session/route.ts');
const learning = require('../app/api/learning/route.ts');
const { activity, practiceFor } = require('../lib/bridge5-assessment.ts');
const origin = 'http://127.0.0.1:4174';

function issue(id, role, cohort) {
  const password = randomBytes(20).toString('base64url');
  const salt = randomBytes(16).toString('hex');
  const encoded = salt.concat('$', pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex'));
  const email = id + '@bridge5.example';
  sqlite.prepare('INSERT INTO bridge5_accounts(id,email,name,role,cohort,password) VALUES(?,?,?,?,?,?)').run(id, email, id, role, cohort, encoded);
  return { id, email, password };
}
function send(handler, endpoint, options = {}) {
  const { method = 'GET', data, credential, account = credential?.id, caller = origin } = options;
  return handler[method](new Request(origin + endpoint, {
    method,
    headers: { Origin: caller, ...(data ? { 'content-type': 'application/json' } : {}), ...(account ? { 'x-bridge5-account': account } : {}), ...(credential?.cookie ? { cookie: credential.cookie } : {}) },
    body: data ? JSON.stringify(data) : undefined,
  }));
}
async function login(user) {
  const response = await send(session, '/api/session', { method: 'POST', data: user });
  assert.equal(response.status, 200);
  const raw = response.headers.get('set-cookie');
  assert.match(raw, /HttpOnly/i);
  assert.match(raw, /SameSite=Strict/i);
  assert.equal((await response.json()).identity.id, user.id);
  return { id: user.id, cookie: raw.split(';')[0] };
}
const read = (credential, activityId, options) => send(learning, '/api/learning' + (activityId ? '?activity=' + activityId : ''), { credential, ...options });
const write = (credential, data, options) => send(learning, '/api/learning', { credential, ...options, method: 'POST', data });
const submit = (credential, id, missed = [], evidence, requestId = randomUUID()) => write(credential, {
  action: 'submit', activity: id, id: requestId,
  answers: activity(id).tasks.map(({ key, options }, index) => missed.includes(index) ? (key + 1) % options.length : key),
  evidence,
});

test('offline schema returns an explicit hold and unauthenticated requests stay private', async () => {
  // Synthetic only. At this point the fixture has not yet applied the activity draft migration.
  const unavailable = await health.GET();
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await unavailable.json(), { status: 'unavailable' });
  for (const response of [await read(), await write(undefined, { action: 'read', module: 'hardware' })]) {
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(await response.json(), { message: 'Sign in to continue.' });
  }
});

async function main() {
  const learner = await login(issue('old-learner', 'learner', 'prior'));
  const other = await login(issue('other-learner', 'learner', 'prior'));
  const lecturer = await login(issue('old-lecturer', 'lecturer', 'prior'));
  const assessor = await login(issue('old-assessor', 'assessor', 'prior'));
  const provider = await login(issue('old-provider', 'provider', 'prior'));
  const knownAttempts = [
    ['old-baseline','baseline',JSON.stringify(activity('baseline').tasks.map(task=>task.key)),null,100,null,null,null,1000,null],
    ['old-case','hardware.medium',JSON.stringify(activity('hardware.medium').tasks.map(task=>(task.key+1)%task.options.length)),null,0,null,null,null,1001,2001],
    ['old-practical','hardware.long',JSON.stringify(activity('hardware.long').tasks.map(task=>task.key)), 'Original redacted job card evidence.',40,'[20,20,10]','Original lecturer feedback.',lecturer.id,1002,null],
  ];
  for (const values of knownAttempts) {
    sqlite.prepare('INSERT INTO bridge5_attempts(id,activity,answers,evidence,automatic,rubric,review,reviewer_id,submitted,practice_completed,learner_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(...values,learner.id);
  }
  sqlite.prepare('INSERT INTO bridge5_coverage(learner_id,module,read_at) VALUES(?,?,?)').run(learner.id,'hardware',1200);
  sqlite.prepare('INSERT INTO bridge5_wil(learner_id,module,draft,updated) VALUES(?,?,?,?)').run(learner.id,'hardware','Original learner-owned WIL plan.',1300);
  sqlite.prepare('INSERT INTO bridge5_assessor_assignments(assessor_id,attempt_id) VALUES(?,?)').run(assessor.id,'old-practical');
  const preservedTables = ['bridge5_attempts','bridge5_coverage','bridge5_wil','bridge5_assessor_assignments'];
  const snapshot = () => preservedTables.map(table => sqlite.prepare('SELECT * FROM '+table+' ORDER BY rowid').all());
  const previous = snapshot();
  sqlite.exec(readFileSync('db/migrations/0004_bridge5_activity_drafts.sql','utf8'));
  sqlite.exec(readFileSync('db/migrations/0004_bridge5_activity_drafts.sql','utf8'));
  assert.deepEqual(snapshot(),previous,'Migration or replay changed an existing record');
  const ready = await health.GET();
  assert.equal(ready.status, 200);
  assert.deepEqual(await ready.json(), { status: 'ready' });
  assert.equal(ready.headers.get('cache-control'), 'no-store');

  const outside = await login(issue('other-lecturer', 'lecturer', 'elsewhere'));
  const unassigned = await login(issue('unassigned-assessor', 'assessor', 'prior'));
  for (const person of [outside, unassigned]) {
    const response = await read(person);
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).queue, []);
  }
  assert.equal((await read(learner, undefined, {account:other.id})).status, 401);
  assert.equal((await read(provider, 'baseline')).status, 403);
  const aggregate = await (await read(provider)).json();
  assert.deepEqual(Object.keys(aggregate), ['counts']);
  const activityView = await (await read(learner, 'baseline')).json();
  for (const task of activityView.activity.tasks) {
    assert.equal(Object.hasOwn(task,'key'), false);
  }
  assert.equal((await read(learner,'hardware.short')).status,200);
  const start = await (await read(learner)).json();
  assert.deepEqual(start.read,['hardware']);
  assert.equal(start.drafts.hardware,'Original learner-owned WIL plan.');
  assert.equal(start.results.find(row=>row.activity==='baseline').score,100);
  assert.equal(start.results.find(row=>row.activity==='hardware.medium').practiceComplete,true);
  assert.equal(start.results.find(row=>row.activity==='hardware.long').score,90);
  assert.equal(start.results.find(row=>row.activity==='hardware.long').review,'Original lecturer feedback.');
  assert.equal((await (await read(assessor)).json()).queue[0].id,'old-practical');
  assert.deepEqual((await (await read(provider)).json()).counts,{learners:2,baselines:1});
  assert.equal((await (await read(other)).json()).drafts.hardware,undefined);
  assert.deepEqual(snapshot(),previous,'Reading the upgraded workspace changed an existing record');
  assert.equal((await write(learner,{action:'activity_draft',activity:'baseline',answers:[0,null,null,null,null,null,null,null],evidence:'',version:null})).status,200);
  assert.equal((await read(learner,'hardware.short')).status,200,'An incomplete retake should leave the previous baseline gate open');
  assert.equal((await (await read(learner)).json()).results.find(row=>row.activity==='baseline').score,100);
  assert.deepEqual(snapshot(),previous,'Saving an incomplete retake changed a previous record');

  const otherTab = await (await read(learner)).json();
  const currentVersion=start.wilVersions?.hardware ?? 1300;
  const staleVersion=otherTab.wilVersions?.hardware ?? 1300;
  const save = (draft,version,actor=learner)=>write(actor,{action:'wil',module:'hardware',draft,version});
  assert.equal((await save('A newer WIL draft from the first tab.',currentVersion)).status,200);
  assert.equal((await save('Stale text from the other tab.',staleVersion)).status,409,'An older tab can silently overwrite a newer WIL draft');
  const latest=await (await read(learner)).json();
  assert.equal(latest.drafts.hardware,'A newer WIL draft from the first tab.');
  assert.equal((await save('Latest after comparison.',latest.wilVersions.hardware)).status,200);
  assert.equal((await save('Another learner cannot change this.',latest.wilVersions.hardware,other)).status,409);
  assert.deepEqual(snapshot().filter((_,index)=>index!==2),previous.filter((_,index)=>index!==2));
  const retake = await submit(learner, 'baseline', [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(retake.status, 200);
  const result = (await retake.json()).results.find(row => row.activity === 'baseline');
  assert(result.score < 75);
  assert.notEqual(result.id, 'old-baseline');
  assert.equal(sqlite.prepare("SELECT automatic FROM bridge5_attempts WHERE id='old-baseline'").get().automatic, 100);
  assert.equal((await read(learner, 'hardware.short')).status, 200);
}
test('upgrading and saving drafts preserves learner and staff progress', main);

test('matching evidence is a numeric cohort-scoped lecturer-only review signal', async () => {
  const first = await login(issue('match-a', 'learner', 'matching'));
  const second = await login(issue('match-b', 'learner', 'matching'));
  const outside = await login(issue('match-outside', 'learner', 'separate'));
  const third = await login(issue('match-c', 'learner', 'matching'));
  const lecturer = await login(issue('match-lecturer', 'lecturer', 'matching'));
  const assessor = await login(issue('match-assessor', 'assessor', 'matching'));
  const seed = sqlite.prepare('INSERT INTO bridge5_attempts (id,learner_id,activity,answers,evidence,fingerprint,automatic,rubric,submitted) VALUES (?,?,?,?,?,?,?,?,?)');
  const insert = (id, person, fingerprint, rubric = null) => seed.run(id,person.id,'hardware.long','[]','Synthetic evidence for comparison',fingerprint,40,rubric,5);
  insert('match-1',first,'test-shared','[20,20,20]');
  insert('match-2',second,'test-shared');
  insert('match-3',outside,'test-outside');
  insert('match-4',third,'test-outside');
  sqlite.prepare('INSERT INTO bridge5_assessor_assignments(assessor_id,attempt_id) VALUES(?,?)').run(assessor.id,'match-1');
  const queue = (await (await read(lecturer)).json()).queue;
  assert.equal(queue.find(row => row.id === 'match-1').similarity,1);
  assert.equal(queue.find(row => row.id === 'match-2').similarity,1);
  assert.equal(queue.find(row => row.id === 'match-4').similarity,0);
  assert.equal(queue.some(row => row.id === 'match-3'),false);
  const assigned = (await (await read(assessor)).json()).queue;
  assert.equal(assigned.find(row => row.id === 'match-1').similarity,0);
});

test('signed webhook travels from lecturer release to the local mock', async t => {
  const { createMockReceiver, deliverPending, sign } = await import('../scripts/bridge5-webhook-pilot.mjs');
  const learner = await login(issue('pilot-learner', 'learner', 'webhook'));
  const lecturer = await login(issue('pilot-lecturer', 'lecturer', 'webhook'));
  const outsider = await login(issue('pilot-outsider', 'lecturer', 'other-webhook'));
  const seed = sqlite.prepare(`INSERT INTO bridge5_attempts
    (id, learner_id, activity, answers, evidence, automatic, rubric, submitted, reviewed_at)
    VALUES (?, ?, 'hardware.long', '[]', 'Synthetic job card evidence', 40, ?, ?, ?)`);
  seed.run('pilot-historical', learner.id, '[20,20,20]', 1, 2);
  seed.run('pilot-new', learner.id, null, 3, null);
  sqlite.exec(readFileSync('db/bridge5-webhook-pilot.sql', 'utf8'));
  const delivery = () => sqlite.prepare('SELECT * FROM bridge5_webhook_deliveries').all();
  const review = { action: 'review', id: 'pilot-new', rubric: [20, 19, 17], review: 'Synthetic lecturer feedback for the pilot.' };
  assert.equal((await write(learner, review)).status, 400);
  assert.equal((await write(outsider, review)).status, 409);
  assert.equal(delivery().length, 0);
  const concurrent = await Promise.all([write(lecturer, review), write(lecturer, review)]);
  assert.deepEqual(concurrent.map(({ status }) => status).sort(), [200, 409]);
  assert.equal(delivery().length, 1);

  const secret = randomBytes(32).toString('hex');
  const receipts = new DatabaseSync(':memory:');
  const receiver = createMockReceiver({ secret, receipts });
  t.after(async () => { await new Promise(done => receiver.close(done)); receipts.close(); });
  // Bind an ephemeral port, close it, then test the sender before the mock restarts.
  receiver.listen(0, '127.0.0.1');
  await once(receiver, 'listening');
  const { port } = receiver.address();
  await new Promise(done => receiver.close(done));
  let currentTime = Date.now();
  const logs = [];
  const sender = { secret, port, log: entry => logs.push(JSON.parse(entry)), now: () => currentTime };
  await deliverPending(sqlite, sender);
  assert.equal(logs[0].result, 'network_error');
  assert.equal(delivery()[0].outcome, 'pending');
  const workspace = await (await read(learner)).json();
  assert.equal(workspace.results.find(row => row.activity === 'hardware.long').review, review.review);

  receiver.listen(port, '127.0.0.1');
  await once(receiver, 'listening');
  currentTime += 2000;
  await deliverPending(sqlite, sender);
  const [event] = delivery();
  assert.equal(event.outcome, 'delivered');
  assert.equal(event.attempts, 2);
  const receiptIds = () => receipts.prepare('SELECT id FROM receipts').all().map(row => row.id);
  assert.deepEqual(receiptIds(), [event.id]);
  assert.deepEqual(Object.keys(logs[1]).sort(), ['attempt', 'elapsedMs', 'id', 'result']);

  const url = `http://127.0.0.1:${port}/bridge5/feedback-released`;
  const body = JSON.stringify({ id: event.id, type: 'bridge5.practical_feedback.released', version: 1, releasedAt: event.released_at });
  const now = Math.floor(Date.now() / 1000);
  const post = (payload, time, signature = sign(secret, time, body)) => fetch(url, {
    method: 'POST', body: payload, headers: { 'x-bridge5-timestamp': String(time), 'x-bridge5-signature': signature },
  });
  assert.equal((await post(body, now)).status, 204);
  assert.equal((await post(`${body} `, now)).status, 401);
  assert.equal((await post(body, now - 301)).status, 401);
  assert.equal((await post(body, now, '0'.repeat(64))).status, 401);
  assert.deepEqual(receiptIds(), [event.id]);

  seed.run('pilot-refresh-failure', learner.id, null, 4, null);
  failStaffRefresh = true;
  try {
    assert.equal((await write(lecturer, { ...review, id: 'pilot-refresh-failure' })).status, 503);
  } finally {
    failStaffRefresh = false;
  }
  assert.equal(delivery().length, 2);
  assert.equal((await write(lecturer, { ...review, id: 'pilot-refresh-failure' })).status, 409);
  const lostAcknowledgement = createServer(async (request, response) => {
    try {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      await fetch(url, { method: 'POST', body: Buffer.concat(chunks), headers: {
        'x-bridge5-timestamp': request.headers['x-bridge5-timestamp'],
        'x-bridge5-signature': request.headers['x-bridge5-signature'],
      } });
    } finally {
      response.destroy();
    }
  });
  lostAcknowledgement.listen(0, '127.0.0.1');
  await once(lostAcknowledgement, 'listening');
  try {
    await deliverPending(sqlite, { ...sender, port: lostAcknowledgement.address().port });
    assert.equal(logs.at(-1).result, 'network_error');
    assert.equal(receiptIds().length, 2);
  } finally {
    await new Promise(done => lostAcknowledgement.close(done));
  }
  currentTime += 2000;
  await deliverPending(sqlite, sender);
  assert.equal(logs.at(-1).result, 'delivered');
  assert.equal(receiptIds().length, 2);
});
