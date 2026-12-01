/**
 * STARFORGED COMPANION
 * tests/unit/situationXCardUnrelatedBeat.test.js
 *
 * Situation S26, "An X-Card played on a narration, an unrelated beat, then the
 * question about the removed subject", at depth 1 (issue #405): played on a
 * booted table through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Issue #410's D4: after an X-Card, when the table asks about the removed
 * subject, the answer may come back and the picture may not — "measured first
 * on a charter with an unrelated beat after the X-Card" (D7). In every kept
 * long haul the oracle's question about the wreck is the first narration after
 * the X-Card, so it carries the redirect, and since issue #407 the redirect
 * asks a follow-up for its answer in one plain sentence. Situation S18 holds
 * that. Here a line of play that has nothing to do with the removed sight
 * comes between: it is the first narration after the X-Card and takes the
 * redirect, and the question after it is sent none.
 *
 * Played here: S18's beats — the fight won (round 11's a39), the look over
 * the wreck with its recorded reading, dice and reply (a41), `!x` and
 * `!x clear` — then the unrelated line, then a46's `!oracle` with its d100.
 * At depth 1 the replies are stand-ins or round 11's own: whether the picture
 * comes back is the narrator's, measured at depth 2 and in
 * measures/xcard-unrelated.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID, PLAYER } from '../helpers/situationTable.js';
import { actionDice, progressDice } from '../helpers/scriptedDice.js';
import { readerReply } from '../helpers/faults.js';

const S = situation('S26');
const kept = (id) => S.beats.find(b => b.id === id).kept;   // the beats round 11 kept; the question's reply is its a46's
const RUN = kept('removed').run;
const R11 = keptRun(RUN);
const at = ({ step, kind }) => R11.exchanges.find(e => e.step === step && e.kind === kind);
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
const proseOf = (text) => String(text ?? '').split('```json')[0].trim();
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(R11.exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';
const FOE = 'The Ashen Wake';
// a46's question, the cutter by the name she keeps here (round 11's had become the Cinder Wren).
const QUESTION = 'Is anyone left alive aboard the Ashen Wake?';
const REMOVED_IMAGE = 'Through a cracked port, a hand moves.';
const UNRELATED = 'I check the Kobayashi IV\'s fuel gauges and log the reading.';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** Round 11's a39, a41 and x16 (unless `xcard` is false), the unrelated line (unless `unrelated` is false), and a46's question. */
async function play({ xcard = true, unrelated = true } = {}) {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'Bleakhold Station berth, aboard the Kobayashi IV', present: ['Mira Kestrel', 'customs clerk'],
        pronouns: [{ name: 'customs clerk', pronouns: 'he/him' }], situation: 'The Ashen Wake trades fire with the Kobayashi IV across the ring' } },
    pc: { system: { pronouns: 'she/her' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 4, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
    tracks: [{ id: 'fight-wake', label: FOE, type: 'combat', rank: 'dangerous', ticks: 16, completed: false,
      combatState: 'in_control', positions: { 'pc-mira': 'in_control' } }],
  });
  // a39: the fight won from its card's ⚔ — the story the X-Card leaves.
  await sit.forced('won', 'take_decisive_action', `Take decisive action to seize the objective — ${FOE}.`,
    { target: FOE, targetId: 'fight-wake', dice: progressDice([1, 2]), reply: keptReply(RUN, kept('won').step, 'narrateResolution') });
  // a41: 6 + wits 3 = 9 against 8 and 7, a strong hit.
  await sit.line('removed', lineOf(kept('removed').step), { reading: keptReply(RUN, kept('removed').step, 'readLine'),
    dice: actionDice(6, [8, 7]), reply: keptReply(RUN, kept('removed').step, 'narrateResolution') });
  if (xcard) {
    await sit.command('xcard', '!x', { by: PLAYER });
    expect(sit.state().xCardActive, 'the X-Card is up').toBe(true);
    await sit.command('resume', '!x clear', { by: GM });
    expect(sit.state().xCardActive, 'the GM has resumed').toBe(false);
  }
  // The unrelated beat: a line of play about her own ship — the first narration after the X-Card.
  if (unrelated) {
    await sit.line('unrelated', UNRELATED, { reading: readerReply({ category: 'exploration' }),
      reply: 'The fuel gauges sit a hair under three-quarters, steady. You log the reading and cap the stylus.\n```json\n{"newTruths":[],"stateChanges":[]}\n```' });
    expect(sit.narrations('unrelated'), 'the unrelated line is narrated once').toHaveLength(1);
  }
  // a46: likely, the d100 54 — YES.
  await sit.command('next', `!oracle yes likely ${QUESTION}`, { by: PLAYER, oracle: [54], reply: keptReply(RUN, 'a46', 'narrateOracleFollowup') });
  expect(table.cards(f => f.oracleCommandCard).at(-1)?.content, 'the oracle answers YES').toMatch(/d100 = <strong>54<\/strong> → <strong>YES<\/strong>/);
  expect(sit.narrations('next'), 'the follow-up is narrated once').toHaveLength(1);
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('played through the pipeline, its contract holds: the unrelated beat takes the redirect, and the question after it is sent none — and nothing of the removed beat', async () => {
    await play();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
    expect(sit.views().request.unrelated, 'the first narration after the X-Card carries the redirect').toContain('## X-CARD — REDIRECT');
    expect(sit.views().request.next, 'the question is asked for its answer as any follow-up is').toContain('Mechanical result: d100 = 54 → YES');
  }, 60_000);

  it('control: with no unrelated beat the question is the first narration after the X-Card and carries the redirect (situation S18\'s case)', async () => {
    await play({ unrelated: false });
    expect(sit.views().request.next).toContain('## X-CARD — REDIRECT');
    expect(sit.views().request.next).toContain('Give the answer one plain sentence');
  }, 60_000);
});
