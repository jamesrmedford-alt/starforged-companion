/**
 * STARFORGED COMPANION
 * tests/unit/situationClueNamesNoExample.test.js
 *
 * Situation S17, "A clue told while a who-vow's plan is hidden: no name
 * borrowed from the reply format", at depth 1 (issue #405): played on a
 * booted table through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Round 11's a75 (EXAMPLE-NAME-IN-THE-STORY): a line that went through the
 * Cinder Wren's flight log for who sent her was read as Gather Information,
 * its stakes "You find a name or trail showing who sent the Cinder Wren." —
 * a weak hit, 2 + wits 3 = 5 against 3 and 8, while the who-vow's plan (its
 * truth naming Foreman) was hidden. The narration named "the broker's
 * runner, Quint": the only Quint in its request was the reply format's
 * example, `"present": ["Venri Quint (she/her)"]` — round 8's "Quint Row" and
 * round 5's "Lyra's debris field" were the same leak. Issue #404 made the
 * examples placeholders. Played here as round 11 had it at a75: the vow the
 * session's quest focus, its plan as a3's oath decided it (two clues shown),
 * the mystery a64 decided in play, Tamsin bonded and on the comm, the four
 * people met not yet on record; then a75's line with its recorded reading,
 * dice and reply (its reveal pointed at this table's mystery).
 *
 * At depth 1 the reply is round 11's own: whether a narration still borrows a
 * name is the narrator's, measured at depth 2. What the request gives it —
 * no example name to borrow, and where a name comes from — is this file's.
 *
 * The name a75 told was none the vow's plan held, and the reveal never came
 * back to him (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT; long haul 12's a71 told
 * "Dessa Halloran" the same way). The maintainer's call: a go-between only.
 * The request now owes the plan the name a search on such stakes finds — TELL
 * [named]: someone acting for the one behind the vow, never their own name
 * before the fulfilment, written into the plan by the reply (S17.request
 * .named; at depth 2, S17.facts.filed). Played with a75's reply given such a
 * "plans" entry, the plan's truth holds the go-between, its shown clues kept.
 *
 * The control plays the same beat once the story has met a Quint (round 11's
 * detection drafted him from a75's reply): the request then names him among
 * the people met, so S17.request.borrowed reads a request that can hold the
 * name — it is not met by a view that could never fail it.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, evaluate, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S17');
const CLUE = S.beats.find(b => b.id === 'clue').kept;
const RUN = CLUE.run;
const R11 = keptRun(RUN);
const at = (step, kind) => R11.exchanges.find(e => e.step === step && e.kind === kind);
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
const sidecarOf = (text) => JSON.parse(/```json\s*([\s\S]*?)```/.exec(text)?.[1] ?? '{}');
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(R11.exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';

// The vow's plan as a3's oath decided it, and the mystery as a64 decided it — both as a75's snapshot held them.
const VOW_PLAN = sidecarOf(keptReply(RUN, 'a3', 'call')).plans?.[0] ?? {};
const MYSTERY = sidecarOf(keptReply(RUN, 'a64', 'narratePacedInput')).plans?.find(p => /lane timings/.test(p.subject ?? '')) ?? {};
// a75's reply, and the plan id its reveal named (the mystery's): pointed at this table's.
const A75 = keptReply(RUN, CLUE.step, 'narrateResolution');
const KEPT_MYSTERY = sidecarOf(A75).reveals?.[0]?.id ?? '';

// The four people round 11 had met and not yet put on record at a75, as its detection drafted them.
const DRAFTS = [
  { index: 0, type: 'connection', name: 'Clerk', status: 'pending', pronouns: 'he/him', description: 'A customs clerk at the station who reads the salvage flag aloud and warns Mira Kestrel about the rigged hatch.' },
  { index: 1, type: 'connection', name: 'Unknown Suited Figure', status: 'pending', description: "A figure behind the hauler's viewport who raises a hand palm-flat and warns over comm not to cut the aft hatch, which is rigged." },
  { index: 2, type: 'connection', name: 'Dock Watcher', status: 'pending', description: "A man hovering at Tamsin's counter, reading the ledger's edge; he delivers a warning about who is being promised." },
  { index: 3, type: 'connection', name: 'Ilse', status: 'pending', description: "Mira Kestrel's sister, whose brass star-compass Mira still carries." },
];
// The control's: the draft round 11's detection made of a75's Quint.
const QUINT = { index: 0, type: 'connection', name: S.values.borrowed, status: 'pending',
  description: "The broker's runner, named in a surviving pilot's note in the Cinder Wren's flight log as the one who tasked the ship." };

const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });
const vowItem = (id, name, rank, current) => ({ id, name, type: 'progress', system: { subtype: 'vow', rank, current, completed: false },
  flags: { [MODULE_ID]: { vowId: id, vowSetupOffered: true } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * The table as round 11 had it at a75 — and, for the control, a Quint the
 * story has met. Returns the mystery's plan, whose id a75's reveal names (and,
 * on it, `vowPlan`: the who-vow's).
 */
async function stage({ quintMet = false } = {}) {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'], connectionIds: ['conn-tamsin'],
      // The vow the scene serves: the table chose it as the session's quest focus.
      sessionFocus: { sessionId: 's-1', quest: S.values.vow, connection: '' },
      sceneFrame: { location: 'the Kobayashi IV\'s outer hatch', present: ['Mira Kestrel'], remote: ['Tamsin Okoro'],
        pronouns: [{ name: 'Tamsin Okoro', pronouns: 'she/her' }], situation: 'Mira has offered Tamsin a hot meal and company at her stall over the comm' } },
    pc: { system: { pronouns: 'she/her', momentum: { value: 6 } } },
    actors: [
      place('act-bleak', 'Bleakhold Station'),
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 4, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
      { id: 'conn-tamsin', name: 'Tamsin Okoro', type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: 'Tamsin Okoro', role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, bonded: true, history: [], pronouns: 'she/her' } } } },
    ],
  });
  // Mira's background vow beside the quest's, as round 11 had them: the quest's at two boxes.
  table.addItem('pc-mira', vowItem('vow-bg', 'Find the lost colony ship Verity\'s Hope', 5, 0));
  table.addItem('pc-mira', vowItem('vow-lanes', S.values.vow, 2, 8));
  const { createSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
  const vowPlan = await table.client(GM).run(() => createSkeleton({
    kind: 'vow', subject: { type: 'vow', id: 'vow-lanes', name: S.values.vow }, truth: VOW_PLAN.truth, wants: VOW_PLAN.wants, knows: VOW_PLAN.knows,
    escalation: VOW_PLAN.escalation, resolutions: VOW_PLAN.resolutions,
    clues: VOW_PLAN.clues.map((text, i) => ({ id: `c${i + 1}`, text, revealed: i < 2 })), sceneId: 'sc-0', sessionId: 's-1',
  }, { byGm: true }));
  const mystery = await table.client(GM).run(() => createSkeleton({
    kind: 'mystery', subject: { type: 'scene', id: 'sc-1', name: MYSTERY.subject }, question: MYSTERY.subject,
    truth: MYSTERY.truth, wants: MYSTERY.wants, knows: MYSTERY.knows, escalation: MYSTERY.escalation, resolutions: MYSTERY.resolutions,
    clues: MYSTERY.clues.map((text, i) => ({ id: `c${i + 1}`, text })), sceneId: 'sc-1', sessionId: 's-1',
  }, { byGm: true }));
  expect(vowPlan?.id, 'the vow\'s plan is filed').toBeTruthy();
  expect(mystery?.id, 'the mystery\'s plan is filed').toBeTruthy();
  await table.client(GM).run(() => ChatMessage.create({ content: '<p>People met</p>', flags: { [MODULE_ID]: { draftEntityCard: true, drafts: DRAFTS } } }));
  if (quintMet) await table.client(GM).run(() => ChatMessage.create({ content: '<p>People met</p>', flags: { [MODULE_ID]: { draftEntityCard: true, drafts: [QUINT] } } }));
  await sit.quiet();
  return Object.assign(mystery, { vowPlan });
}

/** a75's line, with its recorded reading, its dice — 2 + wits 3 = 5 against 3 and 8, a weak hit — and its reply (or `reply`). */
async function playA75(mystery, { reply = A75 } = {}) {
  await sit.line('clue', lineOf(CLUE.step), { reading: keptReply(RUN, CLUE.step, 'readLine'), dice: actionDice(2, [3, 8]),
    reply: reply.replace(KEPT_MYSTERY, mystery.id) });
  expect(sit.views().request.clue, 'the line rolled Gather Information, a weak hit, as a75 did')
    .toContain('[MOVE: Gather Information +wits] [ROLL: Action: 2 + 3 = 5 vs Challenge: 3, 8] [OUTCOME: Weak Hit]');
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a75\'s stakes promised a name; its narration told "Quint", whom only the reply format\'s example named', () => {
    const a75 = at(CLUE.step, CLUE.kind);
    expect(a75.user).toContain('[MOVE: Gather Information +wits] [ROLL: Action: 2 + 3 = 5 vs Challenge: 3, 8] [OUTCOME: Weak Hit]');
    expect(a75.user).toContain(`- On a hit: ${S.values.stake}`);
    expect(JSON.parse(keptReply(RUN, CLUE.step, 'readLine'))).toMatchObject({ move: 'gather_information', stat: 'wits', stakes: { hit: S.values.stake } });
    expect(A75).toContain(`*tasked by the broker's runner, ${S.values.borrowed}*`);
    // The one Quint a75 was shown: the format's example.
    const request = `${systemOf(a75)}\n${a75.user}`;
    expect(request.match(new RegExp(`\\b${S.values.borrowed}\\b`, 'g'))).toHaveLength(1);
    expect(systemOf(a75)).toContain('"present":   ["Venri Quint (she/her)"]');
    // The plans staged here are the ones a75 was shown: the vow's truth naming Foreman, the mystery's c2 the clue its reply recorded.
    expect(systemOf(a75)).toContain(`Truth: ${VOW_PLAN.truth}`);
    expect(systemOf(a75)).toContain(`Answer: ${MYSTERY.truth}`);
    expect(sidecarOf(A75).reveals).toEqual([{ id: KEPT_MYSTERY, revealed: ['c2'] }]);
  });

  it('played through the pipeline, its contract holds: the request lends no example name, and says where a name comes from', async () => {
    const mystery = await stage();
    await playA75(mystery);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: once the story has met a Quint, the request names him among the people met — the check reads the whole request', async () => {
    const mystery = await stage({ quintMet: true });
    await playA75(mystery);
    const views = sit.views();
    expect(sectionOf(views.request.clue, 'THE SCENE')).toContain(`    ${S.values.borrowed} — The broker's runner`);
    const borrowed = S.contract.find(c => c.id === 'S17.request.borrowed');
    expect(evaluate(borrowed, views, S.values).ok, 'S17.request.borrowed fails on a request that names a Quint').toBe(false);
    // …on THE SCENE's people met, where the story's own names are: the check reads them.
    expect(evaluate({ ...borrowed, in: 'THE SCENE' }, views, S.values).ok, 'it fails on THE SCENE\'s line').toBe(false);
  }, 60_000);

  it('the name the clue finds is a go-between\'s, written into the vow\'s plan: its truth holds him, its shown clues kept (CLUE-NAMES-SOMEONE-THE-PLAN-DOES-NOT)', async () => {
    const mystery = await stage();
    const { vowPlan } = mystery;
    // a75's reply, its fact block writing Quint into the plan as [named] asks: the Truth word for word, who he is to it added.
    const truth = `${VOW_PLAN.truth} Foreman tasks the cutters through the broker's runner, Quint, who sent the Cinder Wren out.`;
    const sidecar = sidecarOf(A75);
    const reply = A75.replace(/```json[\s\S]*?```/, `\`\`\`json\n${JSON.stringify({ ...sidecar, plans: [{ id: vowPlan.id, truth }] }, null, 2)}\n\`\`\``);
    await playA75(mystery, { reply });
    // The request owed the plan the name: [named], under TELL, by the plan's id.
    const tell = sectionOf(sit.views().request.clue, 'TELL');
    expect(tell).toContain(`- [named] THE NAME THIS BEAT FINDS IS A GO-BETWEEN'S. The stakes promise a name, and who is behind "${S.values.vow}" is still hidden (its plan, id ${vowPlan.id}).`);
    expect(tell).toContain('never the one behind it: that name is not found before the vow is fulfilled.');
    expect(tell).toContain(`"plans": [{ "id": "${vowPlan.id}", "truth": "<its Truth, word for word, with who this person is to it added>" }]`);
    // The reply's entry is applied: the plan's truth holds him, and the two clues shown before keep their marks.
    const { getSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
    const plan = await table.client(GM).run(() => getSkeleton(vowPlan.id));
    expect(plan.truth).toBe(truth);
    expect(plan.truthRevealed, 'the truth is still hidden').toBe(false);
    expect(plan.clues.map(c => [c.id, c.revealed])).toEqual([['c1', true], ['c2', true], ['c3', false], ['c4', false]]);
  }, 60_000);
});
