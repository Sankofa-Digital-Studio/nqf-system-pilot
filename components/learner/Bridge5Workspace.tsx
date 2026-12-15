'use client';

import { MetricCard } from '@/components/common/MetricCard';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { duration, benchmark, feedbackBand, lengths, modules, practicalCriteria } from '@/lib/bridge5-curriculum';

export type Requester = <T>(query?: string, data?: object) => Promise<T>;
type Result = {
  id: string; activity: string; score: number | null; automatic: number; review: string | null;
  practiceComplete: boolean; rubric?: number[]; previousScore?: number;
  corrections: { number: number; concept: string; section: string; prompt: string; expected: string; explanation: string }[];
  exercises: { prompt: string; options: string[]; concept: string; section: string }[];
};
type Workspace = { results: Result[]; activityDrafts: string[]; belowBenchmark: number; read: string[]; drafts: Record<string, string>; wilVersions: Record<string, number> };
type Task = { section: string; incident: string; prompt: string; options: string[]; points: number };
type Activity = { id: string; title: string; length: typeof lengths[number]; tasks: Task[] };
type ActivityDraft = { answers: (number | null)[]; evidence: string; version: string };
type Page = 'today' | 'study' | 'feedback' | 'wil';
type Module = typeof modules[number];

const feedbackLabels = { complete: 'Complete', correction: 'Correction only', practice: 'Correction and optional practice', remediation: 'Targeted remediation exercise' };
const lengthLabels = { short: 'Knowledge check', medium: 'Case decisions', long: 'Practical evidence' };
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Try again.';
const outcomeTitle = (id: string) => {
  if (id === 'baseline') return 'Baseline check';
  const [module, length] = id.split('.');
  return [modules.find(item => item.id === module)?.title, lengthLabels[length as keyof typeof lengthLabels]].filter(Boolean).join(' · ');
};

export function LearnerWorkspace({ request, frame }: { request: Requester; frame:(view:Page,go:(next:Page)=>void,locked:boolean,content:React.ReactNode)=>React.ReactNode }) {
  const [state, setState] = useState<Workspace | null>(null);
  const [page, setPage] = useState<Page>(() => {
    const view = new URLSearchParams(location.search).get('view');
    return view === 'study' || view === 'feedback' || view === 'wil' ? view : 'today';
  });
  const [moduleId, setModuleId] = useState<Module['id']>('hardware');
  const [open, setOpen] = useState<string | null>(null);
  const [wilEdits, setWilEdits] = useState<Partial<Record<Module['id'], { draft: string; version: number | null }>>>({});
  const [feedbackScope, setFeedbackScope] = useState<Module['id'] | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const baseline = state?.results.find(item => item.activity === 'baseline');
  const reminders = state?.belowBenchmark ?? 0;

  useEffect(() => {
    let active = true;
    request<Workspace>().then(data => { if (active) setState(data); }).catch(error => { if (active) setError(message(error)); });
    return () => { active = false; };
  }, [request]);

  async function refresh() {
    setBusy(true);
    setError('');
    try { setState(await request<Workspace>()); }
    catch (error) { setError(message(error)); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    function restore() {
      const view = new URLSearchParams(location.search).get('view');
      const next = view === 'study' || view === 'feedback' || view === 'wil' ? view : 'today';
      if (open || busy) {
        history.replaceState(history.state, '', '?view=' + page);
        return;
      }
      setPage(next);
      setFeedbackScope(null);
      setNotice('');
      setError('');
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [busy, open, page]);

  function go(next: Page) {
    if (page !== next) history.pushState(null, '', '?view=' + next);
    setOpen(null);
    setNotice('');
    setError('');
    setFeedbackScope(null);
    setPage(next);
  }

  async function save(data: { action: 'read' | 'wil'; module: Module['id']; draft?: string; version?: number | null }, success: string) {
    setBusy(true);
    setError('');
    try {
      setState(await request<Workspace>('', data));
      if (data.action === 'wil') setWilEdits(previous => ({ ...previous, [data.module]: undefined }));
      setNotice(success);
    } catch (error) {
      setError(message(error));
      if (data.action === 'wil' && error instanceof Error && 'status' in error && error.status === 409) {
        try { setState(await request<Workspace>()); }
        catch { setError('A newer draft exists. Your edits are still here. Use Refresh saved draft to compare before saving.'); }
      }
    }
    finally { setBusy(false); }
  }

  const studyModule = modules.find(item => item.id === moduleId) ?? modules[0];
  const latestWilVersion = state?.wilVersions?.[studyModule.id] ?? null;
  const wilEdit = wilEdits[studyModule.id];
  const canResumeBaseline = state?.activityDrafts.includes('baseline');
  const feedbackResults = state?.results.filter(result => !feedbackScope || result.activity.startsWith(feedbackScope + '.'));
  const rank = (result: Result) => result.score === null ? 2 : result.score < 75 && !result.practiceComplete ? 0 : result.score < benchmark ? 1 : 3;
  return frame(page,go,busy || !!open,
    <main tabIndex={-1} className="b5-main" id="bridge5-content">
      {notice && <p className="b5-notice" role="status">{notice}</p>}
      {error && <p className="b5-error" role="alert">{error}</p>}
      {!state ? <section className="b5-card"><h1>Your workspace</h1>{error ? <button className="b5-button" onClick={refresh} disabled={busy}>Try again</button> : <p role="status">Loading your work…</p>}</section> :
        open ? <Assessment key={open} id={open} request={request} close={saved => { if (saved) { setState(current => current && ({ ...current, activityDrafts: [...new Set([...current.activityDrafts, open])] })); setNotice('Assessment draft saved.'); } setOpen(null); }} onSaved={next => { setState(next); go('feedback'); setNotice('Assessment saved.'); }} /> :
        page === 'today' ? <>
          <section className="b5-hero">
            <p className="b5-label">Your learning workspace</p>
            <h1>Build your systems support skills.</h1>
            <p>Check what you know, practise with support cases, and turn your strongest work into workplace evidence.</p>
            <button className="b5-button" type="button" onClick={() => baseline ? go('study') : setOpen('baseline')}>
              {baseline ? 'Continue to study' : canResumeBaseline ? 'Resume baseline check' : 'Start baseline check'}
            </button>
          </section>
          <div className="b5-summary">
            <MetricCard label="Baseline check" value={baseline ? baseline.score + '% recorded' : canResumeBaseline ? 'Draft saved' : 'Ready to start'} subtext="Complete all four sections to open activities. Every submitted score opens the next step."/>
            <MetricCard label="Study coverage" value={state.read.length+' of '+modules.length+' modules'} subtext="Mark each study note reviewed as you work through the modules."/>
            <MetricCard label={benchmark+'% suggested benchmark'} value={reminders+' below target'} subtext="Open Evidence & feedback to find activities to practise."/>
          </div>
          <section className="b5-card b5-progression"><h2>Learning progression</h2><ol><li><strong>ELIM 15</strong> · Name one fact about an incident and one assumption.</li><li><strong>ELIM 18</strong> · Explain a safe test and what result would change your mind.</li><li><strong>NQF Level 4 foundation</strong> · Work through hardware and operating system practice.</li><li><strong>NQF Level 5 application</strong> · Apply the method to networks and service desk evidence.</li></ol></section>
        </> : page === 'study' ? <>
          <div className="b5-heading"><h1>Study & assess</h1><p>Choose a module, read the study note and try one activity at a time.</p></div>
          {!baseline && <section className="b5-card b5-gate"><h2>Complete your baseline first</h2><p>Study notes are available now. Submit all baseline answers to open the module activities.</p><button className="b5-button" type="button" onClick={() => setOpen('baseline')}>{canResumeBaseline ? 'Resume baseline check' : 'Start baseline check'}</button></section>}
          <div className="b5-study">
            <div className="b5-module-list" role="group" aria-label="Study modules">
              {modules.map((item, index) => <button key={item.id} type="button" aria-pressed={moduleId === item.id} onClick={() => setModuleId(item.id)}><span>{index + 1}. {item.title}</span><small>{state.read.includes(item.id) ? 'Reviewed' : item.stage}</small></button>)}
            </div>
            <section className="b5-card b5-module" aria-labelledby="module-title">
              <p className="b5-label">{studyModule.stage} · SAQA outcome {studyModule.outcome}</p>
              <h2 id="module-title">{studyModule.title}</h2><p>{studyModule.read}</p>
              <details><summary>Pause and reflect</summary><p>Write a neutral observation, one assumption and a way to test it. If you feel stuck, name one manageable action you can take next.</p></details>
              <button className="b5-button b5-outline" type="button" disabled={busy || state.read.includes(studyModule.id)} onClick={() => save({ action: 'read', module: studyModule.id }, 'Study coverage updated.')}>{state.read.includes(studyModule.id) ? 'Study note reviewed' : 'Mark study note reviewed'}</button>
              <div className="b5-activity-list">
                {lengths.map(length => {
                  const id = studyModule.id + '.' + length;
                  const result = state.results.find(candidate => candidate.activity === id);
                  return <div key={length} className="b5-activity-row"><div><strong>{lengthLabels[length]}</strong><small>{duration[length]}{result && (result.score === null ? ' · Awaiting review' : ' · Latest ' + result.score + '%')}</small></div><button type="button" className="b5-button b5-outline" disabled={!baseline} onClick={() => { if (result?.score === null) { go('feedback'); setFeedbackScope(studyModule.id); } else setOpen(id); }}>{result?.score === null ? 'View status' : state.activityDrafts.includes(id) ? 'Resume' : result ? 'Try again' : 'Open'}</button></div>;
                })}
              </div>
            </section>
          </div>
        </> : page === 'feedback' ? <>
          <div className="b5-heading b5-split"><div><h1>Feedback</h1><p>Review your latest attempt for each activity. The 85% benchmark guides practice.</p></div><button type="button" className="b5-button b5-outline" onClick={refresh} disabled={busy}>Refresh results</button></div>
          {!feedbackResults?.length && <section className="b5-card"><h2>Your feedback will appear here</h2><p>Submit an activity to see its result.</p></section>}
          <div className="b5-actions b5-retry">
            {feedbackScope && <button className="b5-button b5-outline" type="button" onClick={() => setFeedbackScope(null)}>Show all feedback</button>}
            {baseline && !feedbackScope && <button className="b5-button b5-outline" type="button" onClick={() => setOpen('baseline')}>{canResumeBaseline ? 'Resume baseline retake' : 'Retake baseline'}</button>}
            <button className="b5-button b5-outline" type="button" onClick={() => go('study')}>Back to study</button>
          </div>
          <div className="b5-results">{feedbackResults?.sort((a, b) => rank(a) - rank(b)).map(result => <ResultCard key={result.id} result={result} request={request} update={setState} openStudy={section => {
            const next = modules.find(item => item.title === section);
            if (next) setModuleId(next.id);
            go('study');
          }} />)}</div>
        </> : <>
          <div className="b5-heading"><h1>Plan your WIL evidence</h1><p>Turn your study coverage into a private work-integrated learning draft for future placement conversations.</p></div>
          <div className="b5-study">
            <div className="b5-module-list" role="group" aria-label="Evidence topics">{modules.map(item => <button key={item.id} type="button" aria-pressed={moduleId === item.id} onClick={() => setModuleId(item.id)}>{item.title}<small>{state.read.includes(item.id) ? 'Study note reviewed' : 'Study note pending'}</small></button>)}</div>
            <WilDraft key={studyModule.id} module={studyModule} state={state} busy={busy}
              draft={wilEdit?.draft ?? state.drafts[studyModule.id] ?? ''}
              stale={!!wilEdit && wilEdit.version !== latestWilVersion}
              change={draft => setWilEdits(previous => {
                const current = previous[studyModule.id];
                return { ...previous, [studyModule.id]: { draft, version: current ? current.version : latestWilVersion } };
              })}
              refresh={refresh} keepEdits={() => {
                if (wilEdit) setWilEdits(previous => ({ ...previous, [studyModule.id]: { ...wilEdit, version: latestWilVersion } }));
                setError('');
              }}
              openStudy={() => go('study')} openFeedback={() => { go('feedback'); setFeedbackScope(studyModule.id); }}
              save={draft => save({ action: 'wil', module: studyModule.id, draft, version: wilEdit?.version ?? null }, 'Private WIL draft saved.')} />
          </div>
        </>}
    </main>
  );
}

function Assessment({ id, request, close, onSaved }: { id: string; request: Requester; close: (saved: boolean) => void; onSaved: (data: Workspace) => void }) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [evidence, setEvidence] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attemptId, setAttemptId] = useState('');
  const [version, setVersion] = useState<string | null>(null);
  const [section, setSection] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [loadCount, setLoadCount] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const baseline = id === 'baseline';

  useEffect(() => {
    let active = true;
    request<{ activity: Activity; draft: ActivityDraft | null }>('?activity=' + encodeURIComponent(id)).then(({ activity, draft }) => {
      if (!active) return;
      const restored = draft?.answers ?? activity.tasks.map(() => null);
      setActivity(activity);
      setAnswers(restored);
      setEvidence(draft?.evidence ?? '');
      setVersion(draft?.version ?? null);
      const firstMissing = restored.indexOf(null);
      if (id === 'baseline' && draft) setSection(Math.floor((firstMissing < 0 ? restored.length - 1 : firstMissing) / 2));
    }).catch(error => { if (active) setError(message(error)); });
    return () => { active = false; };
  }, [id, request, loadCount]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const sections = [...new Set(activity?.tasks.map(task => task.section) ?? [])];
  const visible = activity?.tasks.map((task, index) => ({ task, index })).filter(({ task }) => !baseline || task.section === sections[section]) ?? [];
  const answered = answers.filter(answer => answer !== null).length;
  const lastSection = !baseline || section === sections.length - 1;

  async function saveDraft() {
    const draft = await request<{ version: string }>('', { action: 'activity_draft', activity: id, answers, evidence, version });
    setVersion(draft.version);
    setDirty(false);
  }

  async function advance(exit: boolean) {
    if (!dirty && exit) { close(Boolean(version)); return; }
    setBusy(true);
    setError('');
    try {
      if (dirty) await saveDraft();
      if (exit) close(true);
      else { setSection(section + 1); heading.current?.focus(); }
    } catch (error) { setError(message(error)); }
    finally { setBusy(false); }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!activity) return;
    if (!lastSection) { await advance(false); return; }
    if (answered !== activity.tasks.length) {
      setError('Answer every question before submitting.');
      return;
    }
    const submission = attemptId || crypto.randomUUID();
    setAttemptId(submission);
    setBusy(true);
    setError('');
    try {
      const next = await request<Workspace>('', { action: 'submit', id: submission, activity: id, answers, evidence, draftVersion: version });
      setDirty(false);
      onSaved(next);
    } catch (error) { setError(message(error)); }
    finally { setBusy(false); }
  }

  return <section className="b5-card b5-assessment">
    <div className="b5-actions">
      <button type="button" className="b5-button b5-outline" disabled={busy} onClick={() => advance(true)}>{dirty ? 'Save and exit' : 'Exit activity'}</button>
      {baseline && activity && <span role="status">{answered} of {activity.tasks.length} answered</span>}
    </div>
    <h1 ref={heading} tabIndex={-1}>{outcomeTitle(id)}</h1>
    {error && <p className="b5-error" role="alert">{error}</p>}
    {activity ? <form onSubmit={submit} className="b5-form">
      <p>{baseline ? 'Section ' + (section + 1) + ' of ' + sections.length + '. All sections are required. You can continue at any score.' : 'Plan for ' + duration[activity.length] + '.'}</p>
      {visible.map(({ task, index }, position) => <div key={index}>
        {position === 0 && <div className="b5-scenario"><h2>{task.section}</h2><p>{task.incident}</p></div>}
        <Choices name={'answer-' + index} question={task.prompt} options={task.options} selected={answers[index] ?? undefined} disabled={busy} change={answer => {
          setAnswers(current => current.map((previous, question) => question === index ? answer : previous));
          setAttemptId('');
          setDirty(true);
        }} />
      </div>)}
      {activity.length === 'long' && <label>Practical evidence <small>Use a lab or simulated incident. Document the symptom, a justified test and observed result, then explain how you verified or escalated. Use 60 to 6,000 characters and remove confidential details. Your lecturer reviews this portion.</small><textarea value={evidence} onChange={event => { setEvidence(event.target.value); setAttemptId(''); setDirty(true); }} minLength={60} maxLength={6000} rows={7} disabled={busy} required /></label>}
      <div className="b5-actions">
        {baseline && section > 0 && <button className="b5-button b5-outline" type="button" disabled={busy} onClick={() => { setSection(section - 1); heading.current?.focus(); }}>Previous section</button>}
        <button className="b5-button" disabled={busy} type="submit">{busy ? 'Saving…' : lastSection ? baseline ? 'Submit baseline' : 'Submit assessment' : 'Next section'}</button>
      </div>
    </form> : error ? <button type="button" className="b5-button" onClick={() => { setError(''); setLoadCount(count => count + 1); }}>Retry loading activity</button> : <p role="status">Loading activity…</p>}
  </section>;
}
function Choices({ name, question, options, selected, change, disabled }: { name: string; question: string; options: string[]; selected?: number; disabled?: boolean; change: (option: number) => void }) {
  return <fieldset className="b5-choices" disabled={disabled}><legend>{question}</legend>{options.map((option, index) => <label key={option}><input type="radio" name={name} required checked={selected === index} onChange={() => change(index)} /><span>{option}</span></label>)}</fieldset>;
}

function ResultCard({ result, request, update, openStudy }: { result: Result; request: Requester; update: (state: Workspace) => void; openStudy: (section: string) => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const band = result.score === null ? null : feedbackBand(result.score);

  async function practice(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const data = await request<Workspace | { retries: { number: number; hint: string }[] }>('', {
        action: 'practice', id: result.id, answers: result.exercises.map((_, index) => answers[index]),
      });
      if ('retries' in data) setStatus(data.retries.map(item => 'Question ' + item.number + '. ' + item.hint).join(' '));
      else { update(data); setStatus('Exercise completed.'); }
    } catch (error) { setStatus(message(error)); }
    finally { setBusy(false); }
  }

  return <section className="b5-card">
    <div className="b5-split"><div><h2>{outcomeTitle(result.activity)}</h2><p>{band ? feedbackLabels[band] : 'Awaiting lecturer review'}{result.previousScore !== undefined && ' · Previous graded attempt ' + result.previousScore + '%'}</p></div>
      <strong className={'b5-result ' + (band ?? '')}>{result.score === null ? result.automatic + '/40 auto-marked' : result.score + '%'}</strong>
    </div>
    {result.review && <p>{result.review}</p>}
    {result.rubric && <ul>{practicalCriteria.map((item, index) => <li key={item.id}>{item.label} · {result.rubric?.[index]}/20</li>)}</ul>}
    {!!result.corrections.length && <details><summary>Review corrections ({result.corrections.length})</summary><ol>{result.corrections.map(item => <li key={item.number}><strong>{item.section} · {item.concept}</strong><p>{item.prompt}</p><p>{item.expected} {item.explanation}</p></li>)}</ol></details>}
    {result.practiceComplete && <p className="b5-notice">Exercise completed. Your assessment score stays on record.</p>}
    {!result.practiceComplete && !!result.exercises.length && <details><summary>{band === 'remediation' ? 'Work through your targeted exercise' : 'Try optional practice'}</summary>
      <form onSubmit={practice} className="b5-form">{result.exercises.map((item, index) =>
        <div className="b5-practice-item" key={item.section + item.concept}><p className="b5-label">{item.section} · {item.concept}</p><Choices name={result.id + index} question={item.prompt} options={item.options} selected={answers[index]} change={answer => setAnswers(current => ({ ...current, [index]: answer }))}/><button className="b5-text-button" type="button" onClick={() => openStudy(item.section)}>Review {item.section.toLowerCase()} study note</button></div>
      )}<button type="submit" className="b5-button b5-outline" disabled={busy}>Check exercise</button></form>
    </details>}
    {status && <p role="status">{status}</p>}
  </section>;
}

function WilDraft({ module, state, busy, draft, stale, change, save, refresh, keepEdits, openStudy, openFeedback }: {
  module: Module; state: Workspace; busy: boolean; draft: string; stale: boolean; change: (draft: string) => void;
  save: (draft: string) => void; refresh: () => void; keepEdits: () => void; openStudy: () => void; openFeedback: () => void;
}) {
  const formats = [...new Set<string>([module.artifact, 'Technical blog', 'Skills showcase'])];
  const [format, setFormat] = useState(formats[0]);
  const saved = state.drafts[module.id] || '';
  const unchanged = draft.trim() === saved;
  const practical = state.results.find(item => item.activity === module.id + '.long');
  const needsWork = state.results.some(item => item.activity.startsWith(module.id + '.') && item.score !== null && item.score < benchmark);
  const read = state.read.includes(module.id);
  let next = { label: 'Open study note', act: openStudy, title: 'Review the study note', text: 'Use the note to choose one skill and a small case to document.' };
  if (read && practical?.score === null) {
    next = { label: 'View practical status', act: openFeedback, title: 'Your practical is awaiting feedback', text: 'Outline the case now. Add what the lecturer confirms or asks you to strengthen after review.' };
  } else if (read && needsWork) {
    next = { label: 'Open module feedback', act: openFeedback, title: 'Use feedback to strengthen your evidence', text: 'Repeat a relevant test and record what changed after your recheck.' };
  } else if (read && practical) {
    next = { label: 'Open module feedback', act: openFeedback, title: 'Build from a reviewed practical', text: 'Show your own contribution and explain how a mentor could reproduce the result.' };
  } else if (read) {
    next = { label: 'Go to module activities', act: openStudy, title: 'Collect one piece of practical evidence', text: 'Choose a practical case and keep a record of your test and observed result.' };
  }

  function download() {
    const text = ['# Private WIL draft', '', 'Module: ' + module.title, 'Reference: SAQA 48573 exit outcome ' + module.outcome,
      'Evidence criterion: ' + module.proof, '', saved].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bridge5-wil-' + module.id + '.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className="b5-card">
    <p className="b5-label">{module.title} · SAQA outcome {module.outcome}</p>
    <h2>Plan a proof of concept</h2>
    <div className="b5-scenario"><h3>{next.title}</h3><p>{next.text}</p><button type="button" className="b5-text-button" onClick={next.act}>{next.label}</button></div>
    <p><strong>What your evidence should show</strong><br/>{module.proof}</p>
    {stale && <div className="b5-scenario">
      <h3>A newer draft is saved</h3><p>Your current edits are still in the editor. Compare both versions and copy any text you want to keep.</p>
      <details><summary>Read the latest saved draft</summary><p className="b5-evidence">{saved || 'The saved draft is empty.'}</p></details>
      <button type="button" className="b5-text-button" disabled={busy} onClick={keepEdits}>Keep my edits and allow saving</button>
    </div>}
    <form className="b5-form" onSubmit={event => { event.preventDefault(); if (!stale) save(draft); }}>
      <label>Evidence format<select value={format} onChange={event => setFormat(event.target.value)}>{formats.map(option => <option key={option}>{option}</option>)}</select></label>
      {!draft.trim() && <button type="button" className="b5-button b5-outline" onClick={() => change([
        '## ' + format, '', 'Skill I want to demonstrate', '', 'Case and my contribution', '',
        'What I tested and observed', '', 'How a mentor could verify it', '',
      ].join('\n'))}>Insert an outline</button>}
      <label>My evidence plan <small>Use redacted examples. Replace client names, account details, and identifiers with fictional labels.</small><textarea value={draft} onChange={event => change(event.target.value)} rows={8} maxLength={4000} disabled={busy} /></label>
      <p role="status">{unchanged ? saved ? 'Private draft saved' : 'No draft saved yet' : 'You have unsaved changes. Save before downloading.'}</p>
      <div className="b5-actions"><button type="submit" className="b5-button" disabled={busy || unchanged || stale}>Save private draft</button><button type="button" className="b5-button b5-outline" disabled={busy || !saved || !unchanged || stale} onClick={download}>Download saved draft</button>{!unchanged && !stale && <button type="button" className="b5-text-button" disabled={busy} onClick={refresh}>Refresh saved draft</button>}</div>
    </form>
  </section>;
}
