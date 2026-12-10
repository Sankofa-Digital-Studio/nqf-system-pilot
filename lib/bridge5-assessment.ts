import { modules, lengths, type Length } from './bridge5-curriculum';

type Item = { prompt: string; options: readonly string[]; key: number; points: number; why: string; concept: string };
type Scenario = { incident: string; observe: readonly string[]; test: readonly string[]; act: readonly string[]; recheck: readonly string[]; correction: string };
const scenarios: Record<typeof modules[number]['id'], Scenario> = {
  hardware: {
    incident: 'A desktop powers on, but the monitor shows “No signal”. A second display is available.',
    observe: ['The graphics card has failed.', 'The desktop powers on and the monitor displays “No signal”.', 'The operating system is corrupt.'],
    test: ['Check power and input, then try a known-good cable.', 'Replace the motherboard immediately.', 'Install a new operating system.'],
    act: ['Close because the fan spins.', 'Replace two components together.', 'Record the display result and use an approved alternate output or escalate.'],
    recheck: ['Replace the monitor and cable together.', 'Confirm the selected input and compare using one known-good variable.', 'Conclude that the workstation is working.'],
    correction: 'Check the external display path first. Record the result before changing another variable.',
  },
  systems: {
    incident: 'An application stopped opening after an update. The workstation still starts normally.',
    observe: ['The workstation starts, but the updated application fails to open.', 'The disk must be damaged.', 'All users have lost access.'],
    test: ['Delete the user profile.', 'Record version and error details, and reproduce the same task safely.', 'Remove every recent update.'],
    act: ['Choose an authorised recovery and retry the user’s original task.', 'Mark resolved after a restart without testing.', 'Install an unapproved copy of the application.'],
    recheck: ['Repeat the original task after the authorised change and capture the result.', 'Assume a successful restart proves recovery.', 'Change several settings before retesting.'],
    correction: 'Document the starting version and error, follow change authority, and verify the same user task.',
  },
  networks: {
    incident: 'One workstation cannot reach the helpdesk portal. A neighbouring workstation can reach it.',
    observe: ['The server is down.', 'The switch needs replacement.', 'The portal works on a neighbouring workstation but fails on this one.'],
    test: ['Compare local link and settings using the known-good workstation as evidence.', 'Replace the shared switch immediately.', 'Reset all routers in the building.'],
    act: ['Assume every computer has the same fault.', 'Log the local test result and fix within scope or escalate with evidence.', 'Close the ticket after asking the user to wait.'],
    recheck: ['Restart the shared router as the first test.', 'Assume a working neighbour proves the user’s machine works.', 'Compare the same endpoint and one local setting or link result at a time.'],
    correction: 'Use the working workstation as a comparison and collect local evidence before altering shared equipment.',
  },
  service: {
    incident: 'Three staff report a printing problem before a deadline. You have permission to collect evidence but cannot change the queue.',
    observe: ['Three staff report printing failures before a deadline.', 'The print server must be down.', 'Every team is unable to work.'],
    test: ['Promise a fix before checking impact.', 'Change the queue without authorisation.', 'Confirm affected users, exact errors and a safe reproduction.'],
    act: ['Escalate with impact, times, tests and results, then update the users.', 'Close the incident because it was escalated.', 'Send identifying screenshots to a public chat.'],
    recheck: ['Treat a technician’s acknowledgement as verified closure.', 'Confirm that affected staff can print and record the outcome.', 'Remove the original test results once the queue works.'],
    correction: 'Send impact, urgency and observed evidence to the authorised team. Verify with affected users before closure.',
  },
};

function questions(module: typeof modules[number]): Item[] {
  const scenario = scenarios[module.id];
  const [observe, test, act, recheck] = {
    hardware: [1, 0, 2, 1],
    systems: [0, 1, 0, 0],
    networks: [2, 0, 1, 2],
    service: [0, 2, 0, 1],
  }[module.id];
  return [
    { prompt: 'Which statement is a direct observation?', options: scenario.observe, key: observe, points: 20, why: 'Start with something seen or reported. Keep suspected causes separate.', concept: 'Observation and inference' },
    { prompt: 'What is the safest useful next test?', options: scenario.test, key: test, points: 30, why: scenario.correction, concept: module.concept },
    { prompt: 'What decision should the technician record?', options: scenario.act, key: act, points: 30, why: scenario.correction, concept: 'Decision and escalation' },
    { prompt: 'Which follow-up would produce useful evidence?', options: scenario.recheck, key: recheck, points: 20, why: 'Repeat a relevant test and record its observed result so another technician can follow it.', concept: 'Verification' },
  ];
}

const independentCases = {
  hardware: { baseline: 'A screen flickers only when a docking cable is moved.', short: 'A second monitor shows the same intermittent issue when attached to the same dock.', long: 'A workstation displays an image through one port and a blank screen through another.' },
  systems: { baseline: 'A user can open an application in a different profile but sees an error in their own profile.', short: 'A workstation starts normally, but a recently updated application crashes at launch.', long: 'An approved driver update breaks a learner’s ability to use a USB headset for meetings.' },
  networks: { baseline: 'A user cannot reach one shared service, but can open other authorised sites.', short: 'A desktop cannot join the network after its desk location changes.', long: 'A workstation loses connectivity intermittently while neighbouring devices stay online.' },
  service: { baseline: 'A department reports duplicate requests after a portal outage, and the service is now reachable.', short: 'Two tickets mention a printer outage and several staff have a deadline.', long: 'Five learners report an unreliable classroom projector just before an assessment.' },
} as const;

function transferItems(module: typeof modules[number], stage: 'baseline' | 'short' | 'long'): Item[] {
  const first = stage === 'baseline'
    ? { prompt: 'Which opening record will help a second technician?', options: ['An exact description of the symptom and when it occurs.', 'The name of a suspected component only.', 'A summary saying everything is broken.'], key: 0 }
    : stage === 'short'
      ? { prompt: 'Which detail improves the first incident record?', options: ['The quickest possible diagnosis.', 'The conditions under which the problem was observed.', 'A note that a different device exists.'], key: 1 }
      : { prompt: 'What should the practical record separate?', options: ['The start time and end time only.', 'The proposed fix and the name of the reviewer.', 'What was observed and what was inferred from it.'], key: 2 };
  const second = stage === 'baseline'
    ? { prompt: 'What should guide the first test?', options: ['What the last technician replaced.', 'How many changes can be made at once.', 'A safe comparison that could distinguish between plausible causes.'], key: 2 }
    : stage === 'short'
      ? { prompt: 'How can you make your test repeatable?', options: ['Record the starting condition, one change and its measured result.', 'Apply several fixes and record only whether it works.', 'Tell the user that the most likely fix was tried.'], key: 0 }
      : { prompt: 'What will make the final handover useful?', options: ['A statement that the problem was difficult.', 'Test results, a justified decision, and an explicit verification or escalation step.', 'The last action with the earlier evidence removed.'], key: 1 };
  const index = modules.indexOf(module);
  const shift = (item: typeof first | typeof second) => {
    const offset = index % item.options.length;
    return { ...item, options: [...item.options.slice(offset), ...item.options.slice(0, offset)], key: (item.key - offset + item.options.length) % item.options.length };
  };
  return [
    { ...shift(first), points: stage === 'long' ? 15 : 25, why: 'Capture the exact symptom and the conditions so that the next technician can reproduce what you observed.', concept: 'Observation and inference' },
    { ...shift(second), points: stage === 'long' ? 25 : 75, why: stage === 'long' ? 'Retain the test result, explain your decision and name the next authorised action.' : scenarios[module.id].correction, concept: stage === 'long' ? 'Decision and escalation' : module.concept },
  ];
}
export function activity(id: string) {
  if (id === 'baseline') {
    return { id, module: null, length: 'short' as Length, title: 'Baseline check', tasks: modules.flatMap(module => {
      const [observation, test] = transferItems(module, 'baseline');
      return [observation, test].map((item, index) => ({ ...item, points: (module.id === 'hardware' || module.id === 'networks') ? (index ? 15 : 10) : (index ? 10 : 15), section: module.title, incident: independentCases[module.id].baseline }));
    }) };
  }
  const [moduleId, requestedLength, ...rest] = id.split('.');
  const studyModule = modules.find(candidate => candidate.id === moduleId);
  const length = lengths.find(candidate => candidate === requestedLength);
  if (!studyModule || !length || rest.length) return null;
  const selected = length === 'medium' ? questions(studyModule) : transferItems(studyModule, length);
  const incident = length === 'medium' ? scenarios[studyModule.id].incident : independentCases[studyModule.id][length];
  return { id, module: studyModule, length, title: length === 'short' ? 'Knowledge check' : length === 'medium' ? 'Case decisions' : 'Practical evidence', tasks: selected.map(item => ({ ...item, section: studyModule.title, incident })) };
}

export function mark(id: string, raw: unknown) {
  const definition = activity(id);
  if (!definition || !Array.isArray(raw) || raw.length !== definition.tasks.length) return null;
  if (raw.some((answer, index) => !Number.isInteger(answer) || answer < 0 || answer >= definition.tasks[index].options.length)) return null;
  const items = definition.tasks.map((item, index) => ({ number: index + 1, concept: item.concept, section: item.section, correct: raw[index] === item.key, prompt: item.prompt, expected: item.options[item.key], explanation: item.why, available: item.points }));
  return { automatic: items.reduce((score, item) => score + (item.correct ? item.available : 0), 0), items };
}

const practiceBank = [
  { prompt: 'Which detail should you record before naming a cause?', options: ['The cause you suspect first.', 'The observed symptom and the conditions in which it occurs.', 'A recommendation to replace the equipment.'], key: 1, why: 'The exact message and task are observable evidence.' },
  { prompt: 'How can you make the comparison repeatable?', options: ['Change both and record the final state.', 'Replace the more expensive component first.', 'Change one approved variable and record the outcome.'], key: 2, why: 'One change at a time makes the result interpretable.' },
  { prompt: 'What should you include if the next action needs approval?', options: ['What happened, what was tested, the result and the action needed.', 'Only a request to close the issue.', 'A theory without test results.'], key: 0, why: 'The next technician needs evidence and an explicit next action.' },
  { prompt: 'Which result would show that the original problem is resolved?', options: ['There have been no messages for ten minutes.', 'The original task succeeds again under comparable conditions.', 'A different task works.'], key: 1, why: 'Repeating the original task provides comparable evidence.' },
];

const transferScenarios: Record<typeof modules[number]['id'], string> = {
  hardware: 'A monitor works before a break but loses its image when the workstation is moved.',
  systems: 'A sound device fails in a single application following an update.',
  networks: 'Only one desk loses access to a shared file service after it is moved.',
  service: 'Two users report interrupted label printing shortly before dispatch.',
};

export function practiceFor(id: string, answers: unknown, rubric?: number[]) {
  const result = mark(id, answers);
  if (!result) return [];
  const targets = new Map<string, { section: string; concept: string; skill: number }>();
  function add(section: string, concept: string, skill: number) {
    const key = section + ':' + skill;
    if (!targets.has(key)) targets.set(key, { section, concept, skill });
  }
  for (const item of result.items) {
    if (item.correct) continue;
    const skill = item.concept === 'Observation and inference' ? 0 : item.concept === 'Decision and escalation' ? 2 : item.concept === 'Verification' ? 3 : 1;
    add(item.section, item.concept, skill);
  }
  const practical = activity(id)?.module;
  if (practical && rubric) {
    const criteria = ['Observed evidence', 'Repeatable testing', 'Verification and escalation'];
    rubric.forEach((points, index) => {
      if (points < 20) add(practical.title, criteria[index], [0, 1, 3][index]);
    });
  }
  const candidates = [...targets.values()];
  const firstBySection = new Map<string, typeof candidates[number]>();
  for (const candidate of candidates) if (!firstBySection.has(candidate.section)) firstBySection.set(candidate.section, candidate);
  const first = [...firstBySection.values()];
  return [...first, ...candidates.filter(candidate => !first.includes(candidate))].slice(0, 4).map(({ section, concept, skill }) => {
    const studyModule = modules.find(item => item.title === section);
    const item = practiceBank[skill];
    return { ...item, section, concept, prompt: studyModule ? transferScenarios[studyModule.id] + ' ' + item.prompt : item.prompt };
  });
}
