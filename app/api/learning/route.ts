import { NextResponse } from 'next/server';
import { activity, mark, practiceFor } from '@/lib/bridge5-assessment';
import { digest, getSession, learningDb, readBody, requestToken, sameOrigin } from '@/lib/bridge5-auth';
import { benchmark, modules } from '@/lib/bridge5-curriculum';

export const dynamic = 'force-dynamic';
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
const problem = (message: string, status = 400) => reply({ message }, status);
type Account = NonNullable<Awaited<ReturnType<typeof getSession>>>;
type Attempt = {
  id: string; activity: string; answers: string; evidence: string | null; automatic: number;
  rubric: string | null; review: string | null; submitted: number; practice_completed: number | null;
};
const attemptColumns = 'id,activity,answers,evidence,automatic,rubric,review,submitted,practice_completed';
const allowedModule = (id: unknown) => modules.find(module => module.id === id);
const scoreFor = (attempt: Attempt): number | null => attempt.evidence !== null && !attempt.rubric
  ? null : attempt.automatic + (attempt.rubric ? (JSON.parse(attempt.rubric) as number[]).reduce((sum, item) => sum + item, 0) : 0);

function feedback(attempt: Attempt, lastGraded?: number) {
  const score = scoreFor(attempt);
  const rubric: number[] | undefined = attempt.rubric ? JSON.parse(attempt.rubric) : undefined;
  const basic = { previousScore: score === null ? lastGraded : undefined, rubric, id: attempt.id, activity: attempt.activity, submitted: attempt.submitted, score, automatic: attempt.automatic, review: attempt.review, practiceComplete: !!attempt.practice_completed };
  if (score === null || score === 100) return { ...basic, corrections: [], exercises: [] };
  const answers = JSON.parse(attempt.answers);
  return {
    ...basic,
    corrections: mark(attempt.activity, answers)?.items.filter(item => !item.correct) ?? [],
    exercises: score < benchmark ? practiceFor(attempt.activity, answers, rubric).map(({ prompt, options, concept, section }) => ({ prompt, options, concept, section })) : [],
  };
}

async function baselineComplete(accountId: string) {
  return Boolean(await learningDb().prepare("SELECT 1 FROM bridge5_attempts WHERE learner_id=? AND activity='baseline' LIMIT 1").bind(accountId).first());
}

async function learnerWorkspace(account: Account) {
  const db = learningDb();
  const [attempts, coverage, drafts, savedActivities] = await Promise.all([
    db.prepare('SELECT ' + attemptColumns + ' FROM bridge5_attempts WHERE learner_id=? ORDER BY submitted DESC,rowid DESC').bind(account.id).all<Attempt>(),
    db.prepare('SELECT module FROM bridge5_coverage WHERE learner_id=?').bind(account.id).all<{ module: string }>(),
    db.prepare('SELECT module,draft,updated FROM bridge5_wil WHERE learner_id=?').bind(account.id).all<{ module: string; draft: string; updated: number }>(),
    db.prepare('SELECT activity FROM bridge5_activity_drafts WHERE learner_id=?').bind(account.id).all<{ activity: string }>(),
  ]);
  const latest = new Map<string, Attempt>();
  const graded = new Map<string, number>();
  for (const attempt of attempts.results) {
    if (!latest.has(attempt.activity)) latest.set(attempt.activity, attempt);
    const score = scoreFor(attempt);
    if (score !== null && !graded.has(attempt.activity)) graded.set(attempt.activity, score);
  }
  return { results: [...latest.values()].map(attempt => feedback(attempt, graded.get(attempt.activity))), activityDrafts: savedActivities.results.map(row => row.activity), belowBenchmark: [...graded.values()].filter(score => score < benchmark).length, read: coverage.results.map(row => row.module), drafts: Object.fromEntries(drafts.results.map(row => [row.module, row.draft])), wilVersions: Object.fromEntries(drafts.results.map(row => [row.module, row.updated])) };
}

async function staffWorkspace(account: Account) {
  const db = learningDb();
  if (account.role === 'provider') {
    const counts = await db.prepare(
      "SELECT COUNT(*) AS learners,COALESCE(SUM(CASE WHEN EXISTS(SELECT 1 FROM bridge5_attempts t WHERE t.learner_id=a.id AND t.activity='baseline') THEN 1 ELSE 0 END),0) AS baselines " +
      "FROM bridge5_accounts a WHERE a.role='learner' AND a.active=1 AND a.cohort=?"
    ).bind(account.cohort).first();
    return { counts };
  }

  const access = account.role === 'lecturer'
    ? 'a.cohort=?'
    : 'a.cohort=? AND t.rubric IS NOT NULL AND EXISTS(SELECT 1 FROM bridge5_assessor_assignments s WHERE s.assessor_id=? AND s.attempt_id=t.id)';
  const similarity = account.role === 'lecturer'
    ? 'CASE WHEN t.fingerprint IS NOT NULL AND EXISTS(SELECT 1 FROM bridge5_attempts other JOIN bridge5_accounts peer ON peer.id=other.learner_id ' +
      'WHERE other.activity=t.activity AND other.fingerprint=t.fingerprint AND other.learner_id<>t.learner_id AND peer.cohort=a.cohort) THEN 1 ELSE 0 END'
    : '0';
  const rows = await db.prepare(
    'SELECT t.id,t.activity,t.evidence,t.automatic,t.rubric,t.review,t.submitted,a.name AS learner,(' + similarity + ') AS similarity ' +
    'FROM bridge5_attempts t JOIN bridge5_accounts a ON a.id=t.learner_id WHERE t.evidence IS NOT NULL AND ' + access +
    ' ORDER BY (t.rubric IS NOT NULL),t.submitted DESC LIMIT 100'
  ).bind(...(account.role === 'lecturer' ? [account.cohort] : [account.cohort, account.id])).all();
  if (account.role !== 'lecturer') return { queue: rows.results };
  const [assessors, assignments] = await Promise.all([
    db.prepare("SELECT id,name FROM bridge5_accounts WHERE cohort=? AND role='assessor' AND active=1 ORDER BY name").bind(account.cohort).all(),
    db.prepare(
      'SELECT x.attempt_id AS "attemptId",x.assessor_id AS "assessorId" FROM bridge5_assessor_assignments x ' +
      'JOIN bridge5_attempts t ON t.id=x.attempt_id JOIN bridge5_accounts learner ON learner.id=t.learner_id ' +
      'JOIN bridge5_accounts assessor ON assessor.id=x.assessor_id WHERE learner.cohort=? AND assessor.cohort=learner.cohort'
    ).bind(account.cohort).all<{ attemptId: string; assessorId: string }>(),
  ]);
  const assigned = new Map<string, string[]>();
  for (const row of assignments.results) {
    const ids = assigned.get(row.attemptId) ?? [];
    ids.push(row.assessorId);
    assigned.set(row.attemptId, ids);
  }
  return { queue: rows.results, assessors: assessors.results, assigned: Object.fromEntries(assigned) };
}

export async function GET(request: Request) {
  try {
    const account = await getSession(requestToken(request));
    if (!account || request.headers.get('x-bridge5-account') !== account.id) return problem('Sign in to continue.', 401);
    const id = new URL(request.url).searchParams.get('activity');
    if (id) {
      if (account.role !== 'learner') return problem('This is a learner activity.', 403);
      if (id !== 'baseline' && !await baselineComplete(account.id)) return problem('Submit the baseline to open activities.', 409);
      const definition = activity(id);
      if (!definition) return problem('Activity unavailable.', 404);
      const draft = await learningDb().prepare('SELECT answers,evidence,version FROM bridge5_activity_drafts WHERE learner_id=? AND activity=?')
        .bind(account.id, id).first<{ answers: string; evidence: string; version: string }>();
      return reply({
        activity: { ...definition, tasks: definition.tasks.map(({ prompt, options, points, section, incident }) => ({ prompt, options, points, section, incident })) },
        draft: draft && { ...draft, answers: JSON.parse(draft.answers) },
      });
    }
    return reply(account.role === 'learner' ? await learnerWorkspace(account) : await staffWorkspace(account));
  } catch {
    return problem('The workspace is temporarily unavailable. Try again.', 503);
  }
}

async function saveLearnerAction(account: Account, input: Record<string, unknown>) {
  const db = learningDb();
  if (input.action === 'read' || input.action === 'wil') {
    const studyModule = allowedModule(input.module);
    if (!studyModule) return problem('Choose a study module.');
    if (input.action === 'read') {
      await db.prepare('INSERT INTO bridge5_coverage(learner_id,module,read_at) VALUES(?,?,?) ON CONFLICT DO NOTHING').bind(account.id, studyModule.id, Date.now()).run();
    } else {
      if (typeof input.draft !== 'string' || input.draft.length > 4000) return problem('Keep the draft within 4,000 characters.');
      const version = input.version ?? null;
      if (version !== null && (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0)) return problem('Reload the saved draft before editing.');
      const saved = await db.prepare(
        'INSERT INTO bridge5_wil(learner_id,module,draft,updated) ' +
        'SELECT ?,?,?,? WHERE CAST(? AS BIGINT) IS NULL OR EXISTS(SELECT 1 FROM bridge5_wil WHERE learner_id=? AND module=? AND updated=?) ' +
        'ON CONFLICT(learner_id,module) DO UPDATE SET draft=excluded.draft,updated=CASE WHEN excluded.updated>bridge5_wil.updated THEN excluded.updated ELSE bridge5_wil.updated+1 END ' +
        'WHERE bridge5_wil.updated=?'
      ).bind(account.id, studyModule.id, input.draft.trim(), Date.now(), version, account.id, studyModule.id, version, version).run();
      if (!saved.meta.changes) return problem('A newer version of this WIL draft is saved. Compare it with your edits before saving again.', 409);
    }
    return reply(await learnerWorkspace(account));
  }

  if (input.action === 'activity_draft') {
    if (typeof input.activity !== 'string') return problem('Choose an activity.');
    const definition = activity(input.activity);
    if (!definition) return problem('Activity unavailable.', 404);
    if (definition.id !== 'baseline' && !await baselineComplete(account.id)) return problem('Submit the baseline first.', 409);
    const answers = input.answers;
    const evidence = definition.length === 'long' ? input.evidence : '';
    if (!Array.isArray(answers) || answers.length !== definition.tasks.length ||
      !answers.every((answer, index) => answer === null || (Number.isInteger(answer) && answer >= 0 && answer < definition.tasks[index].options.length)) ||
      typeof evidence !== 'string' || evidence.length > 6000 ||
      (input.version !== null && typeof input.version !== 'string')) return problem('This draft could not be saved.');
    const version = crypto.randomUUID();
    const saved = await db.prepare(
      'INSERT INTO bridge5_activity_drafts (learner_id,activity,answers,evidence,version) ' +
      'SELECT ?,?,?,?,? WHERE CAST(? AS TEXT) IS NULL OR EXISTS(SELECT 1 FROM bridge5_activity_drafts WHERE learner_id=? AND activity=? AND version=?) ' +
      'ON CONFLICT(learner_id,activity) DO UPDATE SET answers=excluded.answers,evidence=excluded.evidence,version=excluded.version ' +
      'WHERE bridge5_activity_drafts.version=?'
    ).bind(account.id, definition.id, JSON.stringify(answers), evidence, version, input.version, account.id, definition.id, input.version, input.version).run();
    if (!saved.meta.changes) return problem('This draft changed in another tab. Reopen the activity to load the saved version.', 409);
    return reply({ version });
  }

  if (input.action === 'practice') {
    if (typeof input.id !== 'string') return problem('Choose an assessment result.');
    const attempt = await db.prepare('SELECT ' + attemptColumns + ' FROM bridge5_attempts WHERE id=? AND learner_id=?').bind(input.id, account.id).first<Attempt>();
    if (!attempt) return problem('Assessment result unavailable.', 404);
    const score = scoreFor(attempt);
    if (score === null || score >= benchmark) return problem('No exercise is attached to this result.', 409);
    const items = practiceFor(attempt.activity, JSON.parse(attempt.answers), attempt.rubric ? JSON.parse(attempt.rubric) : undefined);
    const answers = input.answers;
    if (!Array.isArray(answers) || answers.length !== items.length || !answers.every((answer, index) => Number.isInteger(answer) && answer >= 0 && answer < items[index].options.length)) return problem('Answer every exercise question.');
    const retries = items.flatMap((item, index) => answers[index] === item.key ? [] : [{ number: index + 1, hint: item.why }]);
    if (retries.length) return reply({ retries });
    await db.prepare('UPDATE bridge5_attempts SET practice_completed=COALESCE(practice_completed,?) WHERE id=? AND learner_id=?')
      .bind(Date.now(), attempt.id, account.id).run();
    return reply(await learnerWorkspace(account));
  }

  if (input.action !== 'submit' || typeof input.activity !== 'string' || typeof input.id !== 'string' ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(input.id)) return problem('Choose an activity.');
  const definition = activity(input.activity);
  const result = mark(input.activity, input.answers);
  if (!definition || !result) return problem('Answer every question before submitting.');
  if (input.activity !== 'baseline' && !await baselineComplete(account.id)) return problem('Submit the baseline first.', 409);
  const evidence = definition.length === 'long' && typeof input.evidence === 'string' ? input.evidence.trim() : null;
  if (definition.length === 'long' && (!evidence || evidence.length < 60 || evidence.length > 6000)) return problem('Write 60 to 6,000 characters of practical evidence.');
  const normalized = evidence?.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim() ?? '';
  const fingerprint = normalized.length >= 100 ? await digest(normalized) : null;
  const answers = JSON.stringify(input.answers);
  const saved = await db.prepare(
    'INSERT INTO bridge5_attempts(id,learner_id,activity,answers,evidence,fingerprint,automatic,submitted) ' +
    'SELECT ?,?,?,?,?,?,?,? WHERE CAST(? AS TEXT) IS NULL OR NOT EXISTS(SELECT 1 FROM bridge5_attempts WHERE learner_id=? AND activity=? AND evidence IS NOT NULL AND rubric IS NULL) ' +
    'ON CONFLICT DO NOTHING'
  ).bind(input.id, account.id, input.activity, answers, evidence, fingerprint, result.automatic, Date.now(), evidence, account.id, input.activity).run();
  if (!saved.meta.changes) {
    const replay = await db.prepare("SELECT 1 FROM bridge5_attempts WHERE id=? AND learner_id=? AND activity=? AND answers=? AND COALESCE(evidence,'')=COALESCE(?,'')")
      .bind(input.id, account.id, input.activity, answers, evidence).first();
    if (!replay) return problem('This submission has a conflict. A practical that is awaiting review cannot be submitted again.', 409);
  }
  if (typeof input.draftVersion === 'string') {
    await db.prepare('DELETE FROM bridge5_activity_drafts WHERE learner_id=? AND activity=? AND version=?')
      .bind(account.id, input.activity, input.draftVersion).run();
  }
  return reply(await learnerWorkspace(account));
}

async function reviewPractical(account: Account, input: Record<string, unknown>) {
  if (account.role !== 'lecturer') return problem('Only an assigned lecturer can review this work.', 403);
  if (typeof input.id !== 'string' || !Array.isArray(input.rubric) || input.rubric.length !== 3 ||
    !input.rubric.every(points => Number.isInteger(points) && points >= 0 && points <= 20) ||
    typeof input.review !== 'string' || input.review.trim().length < 10 || input.review.length > 3000) return problem('Record three criterion scores and feedback.');
  const updated = await learningDb().prepare(
    'UPDATE bridge5_attempts SET rubric=?,review=?,reviewer_id=?,reviewed_at=? WHERE id=? AND evidence IS NOT NULL AND rubric IS NULL ' +
    'AND EXISTS(SELECT 1 FROM bridge5_accounts a WHERE a.id=bridge5_attempts.learner_id AND a.cohort=? AND a.role=\'learner\')'
  ).bind(JSON.stringify(input.rubric), input.review.trim(), account.id, Date.now(), input.id, account.cohort).run();
  if (!updated.meta.changes) return problem('This submission is unavailable or has already been reviewed.', 409);
  return reply(await staffWorkspace(account));
}

async function assignAssessor(account: Account, input: Record<string, unknown>) {
  if (account.role !== 'lecturer') return problem('Only a lecturer can assign this submission.', 403);
  if (typeof input.id !== 'string' || typeof input.assessor !== 'string' || typeof input.assigned !== 'boolean') return problem('Choose a submission and assessor.');
  const db = learningDb();
  const scope = 'SELECT t.id AS "attemptId",a.id AS "assessorId" FROM bridge5_attempts t ' +
    'JOIN bridge5_accounts l ON l.id=t.learner_id JOIN bridge5_accounts a ON a.cohort=l.cohort ' +
    "WHERE t.id=? AND t.rubric IS NOT NULL AND l.cohort=? AND l.role='learner' AND a.id=? AND a.role='assessor' ";
  const available = await db.prepare(scope + (input.assigned ? 'AND a.active=1' : '')).bind(input.id, account.cohort, input.assessor).first();
  if (!available) return problem('Choose reviewed work and an assessor from your cohort.', 403);
  if (input.assigned) {
    await db.prepare('INSERT INTO bridge5_assessor_assignments (attempt_id,assessor_id) ' + scope + 'AND a.active=1 ON CONFLICT DO NOTHING')
      .bind(input.id, account.cohort, input.assessor).run();
  } else {
    await db.prepare('DELETE FROM bridge5_assessor_assignments WHERE (attempt_id,assessor_id) IN (SELECT "attemptId","assessorId" FROM (' + scope + ') AS permitted)')
      .bind(input.id, account.cohort, input.assessor).run();
  }
  return reply(await staffWorkspace(account));
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return problem('Open Bridge5 to submit work.', 403);
  try {
    const account = await getSession(requestToken(request));
    if (!account || request.headers.get('x-bridge5-account') !== account.id) return problem('Sign in to continue.', 401);
    const input = await readBody(request);
    if (!input) return problem('Submit a valid request.');
    if (account.role === 'learner') return await saveLearnerAction(account, input);
    if (input.action === 'review') return await reviewPractical(account, input);
    if (input.action === 'assign_assessor') return await assignAssessor(account, input);
    return problem('This action is unavailable for your role.', 403);
  } catch {
    return problem('The workspace could not save your change. Try again.', 503);
  }
}
