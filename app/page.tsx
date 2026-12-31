'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { LearnerWorkspace, type Requester } from '@/components/learner/Bridge5Workspace';
import { modules, practicalCriteria, type Identity } from '@/lib/bridge5-curriculum';
import './bridge5.css';

type QueueItem = { id: string; learner: string; activity: string; automatic: number; evidence: string; rubric: string | null; review: string | null; similarity: number };
type Assessor = { id: string; name: string };
type StaffData = {
  queue?: QueueItem[];
  counts?: { learners: number; baselines: number };
  assessors?: Assessor[];
  assigned?: Record<string, string[]>;
};
const roleName = { learner: 'Learner', lecturer: 'Lecturer', assessor: 'Assessor', provider: 'Provider' };
const messageFor = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Try again.';

async function responseData<T>(response: Response) {
  const data = await response.json().catch(() => ({})) as { message?: string };
  if (!response.ok) throw Object.assign(new Error(data.message ?? 'Bridge5 is temporarily unavailable. Try again.'), { status: response.status });
  return data as T;
}

function PublicLinks() {
  return <><Link className="b5-header-link" href="/demo">Explore synthetic demo</Link><Link className="b5-header-link" href="/stakeholders">About the pilot</Link></>;
}

export default function Home() {
  const [account, setAccount] = useState<Identity | null>(null);
  const [starting, setStarting] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const sessionChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/session', { cache: 'no-store', signal: controller.signal })
      .then(responseData<{ identity: Identity | null }>)
      .then(data => setAccount(data.identity))
      .catch(error => { if (!controller.signal.aborted) setError(messageFor(error)); })
      .finally(() => { if (!controller.signal.aborted) setStarting(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('bridge5-session');
    sessionChannel.current = channel;
    channel.onmessage = () => {
      setAccount(null);
      setEmail('');
      setPassword('');
      setError('The account changed in another tab. Sign in to continue here.');
    };
    return () => {
      sessionChannel.current = null;
      channel.close();
    };
  }, []);

  const accountId = account?.id;
  const request = useCallback<Requester>(async (query = '', data) => {
    const response = await fetch('/api/learning' + query, {
      cache: 'no-store', headers: { 'x-bridge5-account': accountId ?? '', ...(data ? { 'Content-Type': 'application/json' } : {}) }, ...(data ? { method: 'POST', body: JSON.stringify(data) } : {}),
    });
    if (response.status === 401) {
      setAccount(null);
      setError('Your session ended. Sign in again to continue.');
    }
    return responseData(response);
  }, [accountId]);

  async function login(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await responseData<{ identity: Identity }>(response);
      setAccount(data.identity);
      sessionChannel.current?.postMessage('changed');
      setEmail('');
      setPassword('');
    } catch (error) { setError(messageFor(error)); }
    finally { setPending(false); }
  }

  async function logout() {
    setPending(true);
    setError('');
    try {
      await responseData(await fetch('/api/session', { method: 'DELETE' }));
      setAccount(null);
      sessionChannel.current?.postMessage('changed');
    } catch (error) { setError(messageFor(error)); }
    finally { setPending(false); }
  }

  return <div className="b5-app">
    <a className="b5-skip" href="#bridge5-content">Skip to content</a>
    <header className="b5-header"><div className="b5-header-inner">
      <div className="b5-brand"><span className="b5-logo" aria-hidden="true">B5</span><div><strong>Bridge5</strong><small>Systems Support</small></div></div>
      {account ? <div className="b5-header-account"><div><strong>{account.name}</strong><small>{roleName[account.role]}</small></div><button className="b5-button b5-outline" disabled={pending} type="button" onClick={logout}>Sign out</button></div>
        : <nav aria-label="Pilot navigation" className="b5-public">
          <div className="b5-header-account"><PublicLinks /></div>
          <details onKeyDown={event => {
            if (event.key === 'Escape') {
              event.currentTarget.open = false;
              event.currentTarget.querySelector('summary')?.focus();
            }
          }}>
            <summary>Menu</summary>
            <PublicLinks />
          </details>
        </nav>}
    </div></header>
    {account && error && <p className="b5-error b5-global-status" role="alert">{error}</p>}
    {starting ? <main className="b5-main" id="bridge5-content"><p role="status">Opening Bridge5…</p></main>
      : account ? (account.role === 'learner' ? <LearnerWorkspace key={account.id} request={request} /> : <StaffWorkspace key={account.id} account={account} request={request} />)
      : <main className="b5-main b5-landing" id="bridge5-content">
        <section className="b5-hero b5-intro"><p className="b5-label">SAQA 48573 · Formative pilot</p><h1>Systems support<br/>starts here.</h1><p>Practise real support decisions, review your feedback, and build evidence you can discuss with a workplace mentor.</p></section>
        <section className="b5-card b5-signin"><h2>Sign in</h2><p>Use the account issued by your programme coordinator.</p>
          <form onSubmit={login} className="b5-form">
            <label>Email<input type="email" autoComplete="username" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} required /></label>
            <label>Password<input type="password" autoComplete="current-password" value={password} minLength={12} maxLength={128} onChange={event => setPassword(event.target.value)} required /></label>
            <button type="submit" className="b5-button" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
            {error && <p className="b5-error" role="alert">{error}</p>}
          </form>
        </section>
      </main>}
    <footer className="b5-footer"><span>Bridge5 · IT Systems Support</span><span>Formative pilot</span></footer>
  </div>;
}

function StaffWorkspace({ account, request }: { account: Identity; request: Requester }) {
  const [state, setState] = useState<StaffData | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all');
  const selected = state?.queue?.find(item => item.id === selectedId);
  const queue = state?.queue ?? [];
  const shown = queue.filter(item => filter === 'all' || (filter === 'reviewed' ? !!item.rubric : !item.rubric));

  useEffect(() => {
    let active = true;
    request<StaffData>().then(data => { if (active) setState(data); }).catch(error => { if (active) setError(messageFor(error)); });
    return () => { active = false; };
  }, [request]);

  async function refresh() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await request<StaffData>();
      setState(data);
      setSelectedId(current => data.queue?.some(item => item.id === current) ? current : null);
    } catch (error) { setError(messageFor(error)); }
    finally { setBusy(false); }
  }

  async function review(rubric: number[], review: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      setState(await request<StaffData>('', { action: 'review', id: selected?.id, rubric, review }));
      setNotice('Feedback released to the learner.');
    } catch (error) { setError(messageFor(error)); }
    finally { setBusy(false); }
  }

  async function assign(assessor: string, assigned: boolean) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      setState(await request<StaffData>('', { action: 'assign_assessor', id: selected?.id, assessor, assigned }));
      setNotice(assigned ? 'Assessment assignment saved.' : 'Assessment assignment removed.');
    } catch (error) { setError(messageFor(error)); }
    finally { setBusy(false); }
  }

  return <main className="b5-main" id="bridge5-content">
    <div className="b5-heading b5-split"><div><p className="b5-label">{roleName[account.role]} workspace</p><h1>{account.role === 'provider' ? 'Cohort overview' : 'Practical evidence'}</h1><p>{account.role === 'provider' ? 'Baseline completion across your assigned cohort.' : account.role === 'assessor' ? 'View the reviewed evidence assigned to you for this pilot.' : 'Review submitted practical work and assign it to an assessor in your cohort.'}</p></div><button className="b5-button b5-outline" type="button" disabled={busy} onClick={refresh}>Refresh</button></div>
    {error && <p className="b5-error" role="alert">{error}</p>}
    {notice && <p className="b5-notice" role="status">{notice}</p>}
    {!state && !error && <p role="status">Loading workspace…</p>}
    {state?.counts && <div className="b5-summary b5-two"><section className="b5-card"><h2>Active learners</h2><strong>{state.counts.learners}</strong></section><section className="b5-card"><h2>Baselines completed</h2><strong>{state.counts.baselines} of {state.counts.learners}</strong></section></div>}
    {selected ? <Practical key={selected.id} item={selected} canReview={account.role === 'lecturer'} busy={busy}
      assessors={state?.assessors ?? []} assigned={state?.assigned?.[selected.id] ?? []}
      close={() => { setSelectedId(null); setNotice(''); }} review={review} assign={assign} /> : state?.queue && <>
      {queue.length > 0 && account.role === 'lecturer' && <div className="b5-actions b5-queue-filters" role="group" aria-label="Filter evidence by status">
        {([['all', 'All submissions'], ['pending', 'Awaiting review'], ['reviewed', 'Reviewed']] as const).map(([id,label]) =>
          <button type="button" key={id} aria-pressed={filter === id} className="b5-button b5-outline" onClick={() => setFilter(id)}>{label}</button>
        )}
      </div>}
      {shown.length ? <ul className="b5-queue" aria-label="Practical evidence submissions">{shown.map(item => {
        const studyModule = modules.find(module => item.activity.startsWith(module.id + '.'));
        const assessorCount = state.assigned?.[item.id]?.length ?? 0;
        return <li className="b5-card b5-queue-row" key={item.id}>
          <div><h2>{item.learner}</h2><p>{studyModule?.title}</p></div>
          <div><strong>{item.rubric ? 'Reviewed' : 'Awaiting review'}</strong>
            {account.role === 'lecturer' && item.rubric && <p>{assessorCount ? assessorCount + (assessorCount === 1 ? ' assessor assigned' : ' assessors assigned') : 'Ready to assign'}</p>}
            {!!item.similarity && <small>Matching evidence text</small>}
          </div>
          <button type="button" className="b5-button b5-outline" onClick={() => { setSelectedId(item.id); setNotice(''); }} aria-label={'Open ' + (studyModule?.title ?? 'practical') + ' evidence for ' + item.learner}>Open evidence</button>
        </li>;
      })}</ul> : <section className="b5-card"><h2>{queue.length ? 'No submissions match this filter' : 'No submissions to view yet'}</h2>
        <p>{queue.length ? 'Choose another status to see more submissions.' : account.role === 'assessor' ? 'Reviewed evidence appears here when a lecturer assigns it to you.' : 'Practical evidence appears here when learners in your cohort submit it.'}</p></section>}
    </>}
  </main>;
}

function Practical({ item, canReview, busy, assessors, assigned, close, review, assign }: {
  item: QueueItem; canReview: boolean; busy: boolean; assessors: Assessor[]; assigned: string[]; close: () => void;
  review: (rubric: number[], feedback: string) => void; assign: (assessor: string, assigned: boolean) => void;
}) {
  const [scores, setScores] = useState<string[]>(['', '', '']);
  const [feedback, setFeedback] = useState('');
  const [assessor, setAssessor] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const existing = item.rubric ? JSON.parse(item.rubric) as number[] : null;
  const remaining = assessors.filter(candidate => !assigned.includes(candidate.id));
  const current = assessors.filter(candidate => assigned.includes(candidate.id));
  const total = existing ? item.automatic + existing.reduce((sum, points) => sum + points, 0) : null;
  useEffect(() => { heading.current?.focus(); }, []);

  return <section className="b5-card b5-assessment">
    <button type="button" className="b5-button b5-outline" onClick={close} disabled={busy}>Back to queue</button>
    <h2 ref={heading} tabIndex={-1}>{item.learner}</h2><p>Structured questions · {item.automatic}/40{total === null ? '' : ' · Released score ' + total + '%'}</p>
    {!!item.similarity && <p className="b5-notice">Another learner in this cohort submitted matching text for this activity. Ask the learner to explain their work and check for common templates before drawing a conclusion. Their score is unchanged.</p>}
    <h3>Submitted evidence</h3><p className="b5-evidence">{item.evidence}</p>
    {existing ? <>
      <h3>Released feedback</h3>
      <ul>{practicalCriteria.map((criterion, index) => <li key={criterion.id}>{criterion.label} · {existing[index]}/20</li>)}</ul><p>{item.review}</p>
      {canReview && <section className="b5-assignment">
        <h3>Assessor access</h3>
        {current.length > 0 && <ul>{current.map(candidate => <li key={candidate.id}><span>{candidate.name}</span><button className="b5-text-button" type="button" disabled={busy} onClick={() => assign(candidate.id, false)} aria-label={'Remove access for ' + candidate.name}>Remove</button></li>)}</ul>}
        {remaining.length > 0 ? <form className="b5-form" onSubmit={event => { event.preventDefault(); assign(assessor, true); setAssessor(''); }}>
          <label>Choose an assessor<select required value={assessor} onChange={event => setAssessor(event.target.value)}><option value="">Select a cohort assessor</option>{remaining.map(candidate => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}</select></label>
          <button className="b5-button" type="submit" disabled={busy || !assessor}>Assign reviewed evidence</button>
        </form> : <p>{current.length ? 'All active assessors in this cohort have access.' : 'No active assessors are assigned to this cohort.'}</p>}
      </section>}
    </> : canReview &&
      <form className="b5-form" onSubmit={event => { event.preventDefault(); review(scores.map(Number), feedback); }}>
        <p>Use 0 for missing evidence, 10 for a partial demonstration and 20 for a complete demonstration. Explain intermediate marks in the feedback.</p>
        {practicalCriteria.map((criterion, index) => <label key={criterion.id}>{criterion.label}<input type="number" inputMode="numeric" min={0} max={20} step={1} required disabled={busy} value={scores[index]} onChange={event => setScores(previous => previous.map((value, scoreIndex) => scoreIndex === index ? event.target.value : value))} /></label>)}
        <label>Feedback and next step<textarea required disabled={busy} minLength={10} maxLength={3000} rows={4} value={feedback} onChange={event => setFeedback(event.target.value)} /></label>
        <button type="submit" className="b5-button" disabled={busy}>{busy ? 'Releasing…' : 'Release formative feedback'}</button>
      </form>}
  </section>;
}
