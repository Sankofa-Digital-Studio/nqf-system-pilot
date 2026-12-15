export const modules = [
  { id: 'hardware', title: 'Hardware diagnostics', outcome: 1, stage: 'NQF Level 4 foundation', concept: 'Safe fault isolation', read: 'Confirm the reported symptom. Check the display path before opening equipment. Change one variable, record what happened, then resolve or escalate within your authority.', artifact: 'Redacted diagnostic job card', proof: 'Show the confirmed symptom, one safe test, its observed result and the next justified action.' },
  { id: 'systems', title: 'Operating systems', outcome: 4, stage: 'NQF Level 4 foundation', concept: 'Change and verification', read: 'Establish when the fault began and what changed. Gather version and error details. Use an authorised recovery approach and verify the user’s original task afterwards.', artifact: 'Recovery walkthrough or technical blog', proof: 'Show before-and-after observations, the approved recovery decision and a repeatable verification test.' },
  { id: 'networks', title: 'Network support', outcome: 5, stage: 'NQF Level 5 application', concept: 'Local versus shared faults', read: 'Compare the same service from a known-good device. Check physical link, local configuration and service reachability one layer at a time. Keep observed results separate from suspected causes.', artifact: 'Small network troubleshooting project', proof: 'Include a labelled diagram and a test table that distinguishes a local issue from a shared service issue.' },
  { id: 'service', title: 'Service desk practice', outcome: 8, stage: 'NQF Level 5 application', concept: 'Prioritisation and handover', read: 'Record the scope, impact and urgency. Keep the user informed in plain language. Escalate with timestamps, tests and results when the work exceeds your authority.', artifact: 'Anonymised support case showcase', proof: 'Explain priority, evidence, user communication and what would count as verified closure.' },
] as const;

export const lengths = ['short', 'medium', 'long'] as const;
export const duration = { short: '5–8 min', medium: '15–25 min', long: '35–50 min' };
export type Length = typeof lengths[number];
export type Role = 'learner' | 'lecturer' | 'assessor' | 'provider';
export type Identity = { id: string; name: string; role: Role };
export const benchmark = 85;

export function feedbackBand(score: number) {
  if (score === 100) return 'complete';
  if (score >= benchmark) return 'correction';
  if (score >= 75) return 'practice';
  return 'remediation';
}

export const practicalCriteria = [
  { id: 'observe', label: 'Clear symptom and observed evidence' },
  { id: 'test', label: 'Safe, justified test with an observed result' },
  { id: 'follow', label: 'Reasoned decision and verification or escalation' },
] as const;
