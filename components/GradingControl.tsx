'use client';
import { demoRequest } from '@/lib/bridge5-demo';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { UAT_COHORT_DATA } from '@/lib/uat-live-data';

const criteria = [
  ['safeSequence', 'Safe sequence & risk boundaries'],
  ['observationInference', 'Observation vs inference distinction'],
  ['testResult', 'Empirical test results & serial logging'],
  ['closure', 'Resolution, escalation & job card closure']
] as const;

const actor = { actorId: 'lecturer-naledi', actorRole: 'lecturer' } as const;

type GradingProfile = {
  learner?: { name: string; campus?: string; employer?: string };
  classDirection?: string;
  signals?: Array<{ status: string }>;
  interventions?: Array<{ status: string }>;
  grades?: Array<{ assessorStatus: string }>;
};

type GradeResponse = {
  errors?: string[];
  details?: string;
  message?: string;
  score: number;
  decision: string;
  assessorStatus: string;
};

export default function GradingControl() {
  const [learnerId, setLearnerId] = useState('lrn-thando');
  const [rubric, setRubric] = useState<Record<string, number>>({
    safeSequence: 3,
    observationInference: 3,
    testResult: 2,
    closure: 3
  });
  const [decision, setDecision] = useState('draft');
  const [feedback, setFeedback] = useState('Your sequence is safe. Add the exact observed result and explain how it changed your decision.');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState<GradingProfile | null>(null);

  const score = useMemo(() => Math.round((Object.values(rubric).reduce((sum, value) => sum + value, 0) / 16) * 100), [rubric]);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await demoRequest(`/demo/local?resource=learner_control&learnerId=${encodeURIComponent(learnerId)}`, { signal });
      const data = await response.json() as GradingProfile;
      if (response.ok && !signal?.aborted) setProfile(data);
    } catch {
      // Preserve the current grading context if the record cannot be refreshed.
    }
  }, [learnerId]);

  useEffect(() => {
    const controller = new AbortController();
    const start = setTimeout(() => void load(controller.signal), 0);
    return () => { clearTimeout(start); controller.abort(); };
  }, [load]);

  async function save() {
    setBusy(true);
    setMessage('');
    try {
      const response = await demoRequest('/demo/local', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'save_grade',
          input: { ...actor, learnerId, artifactCode: 'P01', rubric, decision, feedback }
        })
      });
      const data = await response.json() as GradeResponse;
      if (!response.ok) throw new Error(data.errors?.join(' ') || data.details || data.message);
      setMessage(`${data.score}% ${data.decision}. Assessor status remains ${data.assessorStatus}.`);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Grade could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="body grading-control">
      <div className="control-title">
        <div>
          <p className="kicker">ATTRIBUTED PRACTICAL GRADING</p>
          <h2>Mark evidence, control the next action</h2>
          <p>A lecturer records a provisional result; an assessor decision remains separate.</p>
        </div>
        <label>
          Learner Candidate
          <select value={learnerId} onChange={event => setLearnerId(event.target.value)}>
            {UAT_COHORT_DATA.map(l => (
              <option key={l.id} value={l.id}>
                {l.name} · SAQA {l.qualificationId} ({l.employer.split('(')[0].trim()})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grading-layout">
        <section className="panel">
          <div className="score-heading">
            <span>
              <p className="kicker">P01 PRACTICAL EVIDENCE</p>
              <h3>Hardware fault-isolation & test execution</h3>
            </span>
            <b>
              {score}%<small>provisional</small>
            </b>
          </div>

          <div className="editable-rubric">
            {criteria.map(([key, label]) => (
              <label key={key}>
                <span>
                  <b>{label}</b>
                  <small>0 absent · 4 independently demonstrated</small>
                </span>
                <select
                  value={rubric[key]}
                  onChange={event => setRubric(current => ({ ...current, [key]: Number(event.target.value) }))}
                >
                  {[0, 1, 2, 3, 4].map(value => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <label className="grading-feedback">
            Actionable lecturer feedback (minimum 20 characters)
            <textarea value={feedback} onChange={event => setFeedback(event.target.value)} />
          </label>

          <div className="decision-row">
            <label>
              <input type="radio" checked={decision === 'draft'} onChange={() => setDecision('draft')} />
              Save draft
            </label>
            <label>
              <input type="radio" checked={decision === 'return'} onChange={() => setDecision('return')} />
              Return for evidence
            </label>
            <label>
              <input type="radio" checked={decision === 'released'} onChange={() => setDecision('released')} />
              Release provisional result
            </label>
          </div>

          <button className="action primary" disabled={busy} onClick={save}>
            {busy ? 'Validating decision…' : 'Save grading decision'}
          </button>
          {message && <p className="control-message">{message}</p>}
        </section>

        <aside className="panel grading-context">
          <p className="kicker">DECISION CONTEXT</p>
          <h3>{profile?.learner?.name || 'Loading learner…'}</h3>
          {profile?.learner?.campus && (
            <p style={{ margin: '-8px 0 12px', fontSize: '12px', color: '#556965' }}>
              {profile.learner.campus} · {profile.learner.employer}
            </p>
          )}

          <div>
            <span>
              Class milestone<b>{profile?.classDirection}</b>
            </span>
            <span>
              Open warnings<b>{profile?.signals?.filter(item => item.status !== 'resolved').length || 0}</b>
            </span>
            <span>
              Extra-help tasks<b>{profile?.interventions?.filter(item => item.status !== 'closed').length || 0}</b>
            </span>
            <span>
              Assessor status<b>{profile?.grades?.[0]?.assessorStatus || 'pending'}</b>
            </span>
          </div>

          <h4>Hard controls</h4>
          <ul>
            <li>0–4 per criterion; server recomputes the score.</li>
            <li>Below 70% cannot be released.</li>
            <li>Returned evidence automatically sets resubmission.</li>
            <li>Lecturer feedback requires an actionable explanation.</li>
            <li>Final assessor judgement is independent and not automated.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
