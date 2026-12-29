import { UAT_COHORT_DATA, UAT_EVIDENCE_PORTFOLIO, UAT_INTERVENTIONS_DATA, UAT_SIGNALS_DATA } from './uat-live-data';
import { UAT_WORKPLACE_LOGBOOK_ENTRIES, SETA_GRANT_CONTRACT_DATA } from './nated-transition-data';

export const demoStorageKey = 'bridge5-demo-controls-v1';
export type DemoRole = 'learner' | 'lecturer' | 'assessor' | 'provider';
type Audit = { id: string; learnerId: string; eventType: string; summary: string; createdAt: string };
type Mastery = { learnerId: string; topicCode: string; score: number; attempts: number; weaknessLevel: string };
type Grade = { learnerId: string; score: number; decision: string; feedback: string; assessorStatus: string };
type Gate = { learnerId: string; artifactCode: string; status: string; reason: string };

export function createDemoState() {
  return {
    version: 1 as const,
    learners: structuredClone(UAT_COHORT_DATA).map(({idNumber: _discard, ...learner}) => learner),
    signals: structuredClone(UAT_SIGNALS_DATA),
    interventions: structuredClone(UAT_INTERVENTIONS_DATA),
    evidence: structuredClone(UAT_EVIDENCE_PORTFOLIO),
    logbook: structuredClone(UAT_WORKPLACE_LOGBOOK_ENTRIES),
    contract: structuredClone(SETA_GRANT_CONTRACT_DATA),
    mastery: [] as Mastery[], grades: [] as Grade[], gates: [] as Gate[], audit: [] as Audit[],
  };
}
export type DemoState = ReturnType<typeof createDemoState>;
type Dict=Record<string, unknown>;
const object=(value:unknown):Dict => value && typeof value==='object' && !Array.isArray(value)?value as Dict:{};
const str=(value:unknown)=>typeof value==='string'?value.trim():'';
const valid=(source:unknown,...choices:string[])=>typeof source==='string'&&choices.includes(source);
const response=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const denied=(message:string,status=422)=>response({ok:false,message},status);
const topics=['fault_isolation','evidence_reasoning','safety','networking','escalation','test_design'];
const now=()=>new Date().toISOString();
const uid=()=>crypto.randomUUID();
function addAudit(state:DemoState,learnerId:string,eventType:string,summary:string) {
  state.audit.push({id:uid(),learnerId,eventType,summary,createdAt:now()});
}
function learners(state:DemoState) {
  return state.learners.map(l=>({...l,activeSignals:state.signals.filter(s=>s.learnerId===l.id&&s.status!=='resolved').length,activeInterventions:state.interventions.filter(i=>i.learnerId===l.id&&i.status!=='closed').length}));
}

export function runDemo(state:DemoState,role:DemoRole,resource:string,payload?:unknown,learnerId=''):Response {
  if(payload===undefined){
    if(resource==='lecturer_cohort'&&role==='lecturer')return response({ok:true,learners:learners(state)});
    if(resource==='learner_control'&&role==='lecturer'){
      const learner=learners(state).find(l=>l.id===learnerId);
      if(!learner)return denied('Synthetic learner not found.',404);
      return response({ok:true,learner,mastery:state.mastery.filter(x=>x.learnerId===learnerId),signals:state.signals.filter(x=>x.learnerId===learnerId),interventions:state.interventions.filter(x=>x.learnerId===learnerId).map(x=>({...x,classMilestone:learner.classMilestone})),gates:state.gates.filter(x=>x.learnerId===learnerId),grades:state.grades.filter(x=>x.learnerId===learnerId),audit:state.audit.filter(x=>x.learnerId===learnerId),classDirection:learner.classMilestone});
    }
    if(resource==='uat_evidence'&&role==='assessor')return response({ok:true,evidence:state.evidence});
    if(resource==='demo_signals'&&role==='lecturer')return response({ok:true,signals:state.signals});
    if(resource==='demo_logbook'&&(role==='provider'||role==='learner'||role==='assessor'))return response({ok:true,logbook:state.logbook});
    if(resource==='demo_contract'&&role==='provider')return response({ok:true,contract:state.contract});
    return denied('This simulated role cannot access that view.',403);
  }
  const p=object(payload),action=str(p.action),input=object(p.input);
  const l=state.learners.find(x=>x.id===str(input.learnerId));
  const ok=(result:object={})=>response({ok:true,accepted:true,...result},201);
  if(action==='record_understanding_check'){
    if(role!=='learner')return denied('Use the simulated learner role.',403);
    const check=object(p.check),answers=object(check.answers),id=str(check.learnerId);
    if(id!=='lrn-thando'||check.topicCode!=='fault_isolation'||['observation','hypothesis','safeAction'].some(k=>!str(check[k])||str(check[k]).length>2000)||!['signal','first_action','evidence'].every(k=>valid(answers[k],'correct','incorrect')))return denied('Complete the synthetic understanding check.');
    const score=Math.round(['signal','first_action','evidence'].filter(k=>answers[k]==='correct').length/3*100);
    const weaknessLevel=score>=85?'secure':score>=70?'observe':'support';
    const existing=state.mastery.find(x=>x.learnerId===id&&x.topicCode==='fault_isolation');
    if(existing)Object.assign(existing,{score,weaknessLevel,attempts:existing.attempts+1});
    else state.mastery.push({learnerId:id,topicCode:'fault_isolation',score,weaknessLevel,attempts:1});
    let signal=null;
    if(score<70){
      signal={id:uid(),learnerId:id,learnerName:'Thando Mokoena',topicCode:'fault_isolation',severity:'support' as const,code:'demo_check',message:'Synthetic understanding check suggests extra help.',status:'open' as const,createdAt:now()};
      state.signals.push(signal);
    }
    addAudit(state,id,'understanding_check','Device-local simulated check recorded.');
    return ok({score,weaknessLevel,signal});
  }
  if(['assign_intervention','change_signal','change_intervention','set_gate','save_grade'].includes(action)){
    if(role!=='lecturer')return denied('Use the simulated lecturer role.',403);
    if(!l)return denied('Synthetic learner not found.',404);
    if(action==='assign_intervention'){
      const activity=str(input.activity),reason=str(input.reason),topicCode=str(input.topicCode),severity=input.severity,dueAt=str(input.dueAt);
      if(!topics.includes(topicCode)||activity.length<20||reason.length<15||!valid(severity,'observe','support','urgent')||!(Date.parse(dueAt)>Date.now()))return denied('Provide a valid topic, specific activity, reason and future due date.');
      const id=uid();
      state.interventions.push({id,learnerId:l.id,learnerName:l.name,topicCode,topicName:topicCode.replaceAll('_',' '),activity,reason,dueAt,severity:severity as 'observe'|'support'|'urgent',status:'assigned',lecturerName:'Naledi Dube'});
      addAudit(state,l.id,action,'Simulated extra help assigned.');return ok({id,status:'assigned'});
    }
    if(action==='change_signal'){
      const item=state.signals.find(x=>x.id===input.signalId&&x.learnerId===l.id);
      if(!item||item.status==='resolved'||!valid(input.status,'acknowledged','resolved')||str(input.note).length<10)return denied('Invalid synthetic signal review.');
      item.status=input.status as 'acknowledged'|'resolved';
      addAudit(state,l.id,action,'Simulated signal review saved.');return ok({status:item.status});
    }
    if(action==='change_intervention'){
      const item=state.interventions.find(x=>x.id===input.interventionId&&x.learnerId===l.id);
      const next:Record<string,string>={assigned:'in_progress',in_progress:'awaiting_recheck',awaiting_recheck:'closed'};
      if(!item||next[item.status]!==input.status)return denied('Invalid support transition.');
      if(input.status==='closed'&&(!state.mastery.some(x=>x.learnerId===l.id&&x.topicCode===item.topicCode&&x.score>=70)||str(input.closureEvidence).length<20))return denied('A recorded recheck of at least 70% and closure evidence are required.');
      item.status=input.status as typeof item.status;
      addAudit(state,l.id,action,'Simulated intervention transition recorded.');return ok({status:item.status});
    }
    if(action==='set_gate'){
      if(input.artifactCode!=='F01'||!valid(input.status,'blocked','released','resubmission')||str(input.reason).length<15)return denied('Provide a valid gate decision and reason.');
      if(input.status==='released'&&state.signals.some(x=>x.learnerId===l.id&&x.status!=='resolved'&&x.severity!=='observe'))return denied('Resolve support and urgent warnings first.');
      l.formalGate=input.status as typeof l.formalGate;
      state.gates=state.gates.filter(x=>x.learnerId!==l.id);state.gates.push({learnerId:l.id,artifactCode:'F01',status:l.formalGate,reason:str(input.reason)});
      addAudit(state,l.id,action,'Simulated gate decision saved.');return ok({status:l.formalGate});
    }
    const rubric=object(input.rubric),values=['safeSequence','observationInference','testResult','closure'].map(k=>rubric[k]);
    if(input.artifactCode!=='P01'||!values.every(x=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=4)||!valid(input.decision,'draft','return','released')||str(input.feedback).length<20)return denied('Provide four valid rubric marks and actionable feedback.');
    const score=Math.round(values.reduce<number>((sum,x)=>sum+Number(x),0)/16*100),decision=str(input.decision);
    if(decision==='released'&&score<70)return denied('Below 70% must remain draft or be returned.');
    state.grades=state.grades.filter(x=>x.learnerId!==l.id);state.grades.push({learnerId:l.id,score,decision,feedback:str(input.feedback),assessorStatus:'pending'});
    if(decision==='return'){l.formalGate='resubmission';state.gates=state.gates.filter(x=>x.learnerId!==l.id);state.gates.push({learnerId:l.id,artifactCode:'F01',status:'resubmission',reason:'Simulated practical returned for evidence.'});}
    addAudit(state,l.id,action,'Simulated provisional grade saved.');return ok({score,decision,assessorStatus:'pending'});
  }
  if(action==='stamp_evidence'||action==='toggle_moderation'){
    if(role!=='assessor')return denied('Use the simulated assessor role.',403);
    const item=state.evidence.find(x=>x.id===input.artifactId);
    if(!item)return denied('Synthetic artifact not found.',404);
    if(action==='stamp_evidence'){
      if(!valid(input.status,'verified_authentic','returned_for_evidence'))return denied('Invalid synthetic decision.');
      item.assessorStampStatus=input.status as typeof item.assessorStampStatus;
      item.assessorDecision=input.status==='verified_authentic'?'released':'return';
    }else{if(typeof input.sampled!=='boolean')return denied('Select a valid moderation state.');item.moderationSampled=input.sampled;}
    addAudit(state,item.learnerId,action,'Device-local simulated assessor decision.');return ok();
  }
  if(action==='sign_logbook_task'){
    if(role!=='provider'&&role!=='learner'&&role!=='assessor')return denied('Use a permitted simulated role.',403);
    const item=state.logbook.find(x=>x.id===input.taskId);
    if(!item||input.status!=='mentor_approved'||input.mentorName!==item.mentorName)return denied('Synthetic logbook entry not found or mismatched.');
    item.status='mentor_approved';item.verifiedAt=now();addAudit(state,item.learnerId,action,'Simulated logbook marker, not a mentor signature.');return ok();
  }
  if(action==='claim_tranche'){
    if(role!=='provider')return denied('Use the simulated provider role.',403);
    const item=state.contract.tranches.find(x=>x.trancheNumber===input.trancheNumber);
    if(!item||item.status==='disbursed')return denied('Synthetic tranche unavailable.');
    item.status='claim_ready';return ok({claimReady:true});
  }
  return denied('Unsupported demo operation.',400);
}

export async function demoRequest(path:string,init:RequestInit={}):Promise<Response>{
  if(typeof window==='undefined'||window.location.pathname!=='/demo')return denied('Open the synthetic demonstration to use this control.',403);
  const role=window.sessionStorage.getItem('b5-session')?.match(/^(learner|lecturer|assessor|provider)@bridge5\.demo$/)?.[1] as DemoRole|undefined;
  if(!role)return denied('Choose a simulated role first.',403);
  if(init.signal?.aborted)throw new DOMException('Aborted','AbortError');
  const url=new URL(path,'https://demo.invalid');
  if(url.origin!=='https://demo.invalid'||url.pathname!=='/demo/local')return denied('Only local synthetic operations are supported.',400);
  try{
    const saved=window.localStorage.getItem(demoStorageKey);
    const state:DemoState=saved?JSON.parse(saved):createDemoState();
    if(state.version!==1||!Array.isArray(state.learners)||!Array.isArray(state.audit))return denied('Local demonstration state is invalid; preserve it for review.',503);
    const post=(init.method||'GET').toUpperCase()==='POST';
    if(!post&&(init.method||'GET').toUpperCase()!=='GET')return denied('Unsupported demo method.',405);
    const result=runDemo(state,role,url.searchParams.get('resource')||'',post?JSON.parse(String(init.body)):undefined,url.searchParams.get('learnerId')||'');
    if(post&&result.ok)window.localStorage.setItem(demoStorageKey,JSON.stringify(state));
    return result;
  }catch{return denied('The device-local simulation could not save or load. No hosted records were changed.',503);}
}

type DemoViews = Pick<DemoState, 'logbook' | 'signals' | 'contract'>;
const hasStrings = (row: Dict, ...keys: string[]) => keys.every(key => typeof row[key] === 'string');

// A saved demonstration can contain malformed JSON values even when its version matches.
const viewChecks: { [K in keyof DemoViews]: (value: unknown) => value is DemoViews[K] } = {
  logbook(value): value is DemoViews['logbook'] {
    return Array.isArray(value) && value.length > 0 && value.every(entry => {
      const row = object(entry);
      return hasStrings(row, 'id', 'learnerId', 'learnerName', 'hostEmployer', 'mentorName',
        'mentorDesignation', 'workplaceApprovalNo', 'moduleCode', 'taskTitle', 'evidenceSummary')
        && Number.isFinite(row.hoursLogged)
        && valid(row.status, 'logged', 'mentor_approved', 'returned_for_revision')
        && (row.verifiedAt === undefined || typeof row.verifiedAt === 'string');
    });
  },
  signals(value): value is DemoViews['signals'] {
    return Array.isArray(value) && value.every(signal => {
      const row = object(signal);
      return hasStrings(row, 'id', 'learnerId', 'learnerName', 'topicCode', 'code', 'message', 'createdAt')
        && valid(row.severity, 'observe', 'support', 'urgent')
        && valid(row.status, 'open', 'acknowledged', 'resolved');
    });
  },
  contract(value): value is DemoViews['contract'] {
    const contract = object(value);
    return hasStrings(contract, 'contractNumber', 'setaName')
      && valid(contract.programmeType, 'Learnership', 'Apprenticeship', 'Skills Programme')
      && [contract.totalGrantValue, contract.disbursedValue, contract.claimableValue].every(Number.isFinite)
      && Array.isArray(contract.tranches) && contract.tranches.every(tranche => {
        const row = object(tranche);
        return hasStrings(row, 'milestone', 'evidenceRequired', 'auditVerificationStatus')
          && [row.trancheNumber, row.amount, row.percentage].every(Number.isFinite)
          && valid(row.status, 'disbursed', 'claim_ready', 'in_progress');
      });
  },
};

export async function readDemoView<K extends keyof DemoViews>(key: K): Promise<DemoViews[K] | null> {
  const result = await demoRequest(`/demo/local?resource=demo_${key}`);
  if (!result.ok) return null;
  const body = object(await result.json());
  const value = body[key];
  return body.ok === true && viewChecks[key](value) ? value : null;
}
