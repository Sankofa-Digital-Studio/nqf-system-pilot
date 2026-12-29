const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const ts=require('typescript');
require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
const {createDemoState,runDemo,demoRequest,demoStorageKey}=require('../lib/bridge5-demo.ts');

test('demo controls mutate only disposable synthetic state, validate roles and gate transitions',async()=>{
  const state=createDemoState();const before=JSON.stringify(createDemoState());
  assert.ok(state.learners.every(l=>!('idNumber' in l)));
  const signal=state.signals.find(s=>s.status!=='resolved'&&s.severity!=='observe');
  assert.ok(signal);
  let response=runDemo(state,'learner','',{action:'change_signal',input:{learnerId:signal.learnerId,signalId:signal.id,status:'resolved',note:'Reviewed synthetic evidence.'}});
  assert.equal(response.status,403);
  assert.equal(JSON.stringify(state),before);
  response=runDemo(state,'lecturer','',{action:'set_gate',input:{learnerId:signal.learnerId,artifactCode:'F01',status:'released',reason:'Synthetic release decision.'}});
  assert.equal(response.status,422);
  response=runDemo(state,'lecturer','',{action:'change_signal',input:{learnerId:signal.learnerId,signalId:signal.id,status:'resolved',note:'Reviewed synthetic evidence.'}});
  assert.equal(response.status,201);assert.equal(signal.status,'resolved');
  assert.equal(JSON.stringify(createDemoState()),before,'Shared fixture was modified');
  const artifact=state.evidence[0];
  assert.equal(runDemo(state,'lecturer','',{action:'stamp_evidence',input:{artifactId:artifact.id,status:'verified_authentic'}}).status,403);
  assert.equal(runDemo(state,'assessor','',{action:'stamp_evidence',input:{artifactId:artifact.id,status:'verified_authentic'}}).status,201);
  assert.equal(artifact.assessorStampStatus,'verified_authentic');
  assert.equal(runDemo(state,'provider','',{action:'claim_tranche',input:{trancheNumber:2}}).status,201);
  assert.equal(runDemo(state,'learner','',{action:'claim_tranche',input:{trancheNumber:2}}).status,403);
  const check={learnerId:'lrn-thando',topicCode:'fault_isolation',observation:'Synthetic fact',hypothesis:'Synthetic explanation',safeAction:'Synthetic test',answers:{signal:'correct',first_action:'correct',evidence:'correct'}};
  assert.equal((await runDemo(state,'learner','',{action:'record_understanding_check',check}).json()).score,100);
  assert.equal(state.mastery.find(x=>x.learnerId==='lrn-thando').score,100);
});

test('local demo persists across reload and role switch without a private API or fetch',async t=>{
  const local=new Map(),session=new Map([['b5-session','learner@bridge5.demo']]);
  const storage=map=>({getItem:key=>map.get(key)??null,setItem:(key,v)=>map.set(key,v)});
  const oldWindow=global.window,oldFetch=global.fetch;
  global.window={location:{pathname:'/demo'},localStorage:storage(local),sessionStorage:storage(session)};
  global.fetch=()=>{throw new Error('Any network request is forbidden in the demo');};
  t.after(()=>{global.window=oldWindow;global.fetch=oldFetch;});
  const check={learnerId:'lrn-thando',topicCode:'fault_isolation',observation:'Synthetic fact',hypothesis:'Synthetic explanation',safeAction:'Synthetic test',answers:{signal:'correct',first_action:'correct',evidence:'correct'}};
  assert.equal((await demoRequest('/demo/local',{method:'POST',body:JSON.stringify({action:'record_understanding_check',check})})).status,201);
  assert.ok(local.has(demoStorageKey));
  session.set('b5-session','lecturer@bridge5.demo');
  const profile=await (await demoRequest('/demo/local?resource=learner_control&learnerId=lrn-thando')).json();
  assert.equal(profile.mastery[0].score,100);
  assert.equal((await demoRequest('/api/learning')).status,400);
  assert.equal((await demoRequest('/api/pilot')).status,400);
  global.window.location.pathname='/';
  assert.equal((await demoRequest('/demo/local?resource=lecturer_cohort')).status,403);
  assert.deepEqual([...local.keys()],[demoStorageKey]);
  global.window.location.pathname='/demo';local.set(demoStorageKey,'corrupt');
  assert.equal((await demoRequest('/demo/local?resource=lecturer_cohort')).status,503);
  assert.equal(local.get(demoStorageKey),'corrupt');
});
test('demo subscriptions and private route are not wired to retired network endpoints',()=>{
  for(const p of ['components/PilotDemo.tsx','components/PilotLogin.tsx','components/GradingControl.tsx','components/LecturerControl.tsx','components/UnderstandingCheck.tsx','components/assessor/AssessorDashboard.tsx','components/lecturer/LecturerDashboard.tsx','components/common/WorkplaceLogbookModal.tsx','components/provider/SetaClaimModal.tsx']){
    const source=readFileSync(p,'utf8');assert.doesNotMatch(source,/fetch\s*\(\s*['"\x60]\/api\//,p);
  }
  assert.match(readFileSync('app/api/pilot/route.ts','utf8'),/410/);
  assert.doesNotMatch(readFileSync('lib/bridge5-demo.ts','utf8'),/\bfetch\s*\(/);
});
