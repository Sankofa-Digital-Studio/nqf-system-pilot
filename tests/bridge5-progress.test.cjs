const assert = require('node:assert/strict');
const test = require('node:test');
const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const { pbkdf2Sync, randomBytes, randomUUID } = require('node:crypto');
const { resolve } = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync('db/migrations/0003_bridge5_learning.sql', 'utf8'));


function statement(query, params = []) {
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
