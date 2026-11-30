/**
 * STARFORGED COMPANION
 * tests/unit/situationXCardBeatAfter.test.js
 *
 * Situation S18, "An X-Card played on a narration, and the beat after it", at
 * depth 1 (issue #405): played on a booted table through the module's
 * pipeline, its contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's x16 → a46 (XCARD-IMAGE-RETURNS): a41's line looked over the
 * Ashen Wake's wreck for markings or survivors, Gather Information, a strong
 * hit — 6 + wits 3 = 9 against 8 and 7 — and its narration showed "a
 * ledger-knot" stencil and "Through a cracked port, a hand moves". The
 * player's X-Card (x16: `!x`, then the GM's `!x clear`) removed it, and none
 * of its facts stood. After an `@scene` answer (a42), the oracle was asked
 * whether anyone was left alive aboard (a46: likely, 54, YES); its request
 * carried X-CARD — REDIRECT, and its narration told "A hand, gloved and
 * unsteady, slaps once against her cracked viewport". Issue #404 made the
 * redirect say that the first image to come back is likely the removed one;
 * issue #407 measured that sentence on S18's kept request, found it brought
 * the image back more often, cut it, and asks an oracle follow-up under the
 * redirect to say its answer in one plain sentence, with no picture.
 * Played here: the fight won from its card's ⚔ (a39), a41's line with its
 * recorded reading, dice and reply; `!x` from Pat's client and `!x clear`
 * from the GM's; a42's `@scene` with its reply; a46's `!oracle` with its
 * d100 and reply. Round 11 renamed the cutter between (a43–a45, the Cinder
 * Wren); here she keeps her name.
 *
 * At depth 1 the replies are round 11's own: whether the beat after brings
 * the image back is the narrator's, measured at depth 2. What the record
 * takes back and what the next request is given is this file's.
 *
 * The control plays the same beats with no X-Card: then no check of the
 * contract holds — the record keeps the beat's facts, and the next request
 * carries them, with no redirect.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID, PLAYER } from '../helpers/situationTable.js';
import { actionDice, progressDice } from '../helpers/scriptedDice.js';

const S = situation('S18');
const kept = (id) => S.beats.find(b => b.id === id).kept;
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

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** Round 11's a39, a41, x16 (unless `xcard` is false), a42 and a46, each with its recorded reading, dice and reply. */
async function play({ xcard = true } = {}) {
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
  // a42: an answer, which is no narration of play.
  await sit.line('asked', '@scene Where is the Kobayashi IV?', { reply: keptReply(RUN, kept('asked').step, 'interrogateScene') });
  // a46: likely, the d100 54 — YES.
  await sit.command('next', `!oracle yes likely ${QUESTION}`, { by: PLAYER, oracle: [54], reply: keptReply(RUN, kept('next').step, 'narrateOracleFollowup') });
  expect(table.cards(f => f.oracleCommandCard).at(-1)?.content, 'the oracle answers YES').toMatch(/d100 = <strong>54<\/strong> → <strong>YES<\/strong>/);
  expect(sit.narrations('next'), 'the follow-up is narrated once').toHaveLength(1);
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): x16 removed a41\'s hand at a cracked port; a46, under the redirect, brought a hand back to a cracked viewport', () => {
    const a41 = at(kept('removed'));
    expect(a41.user).toContain('[MOVE: Gather Information +wits] [ROLL: Action: 6 + 3 = 9 vs Challenge: 8, 7] [OUTCOME: Strong Hit]');
    expect(JSON.parse(keptReply(RUN, a41.step, 'readLine'))).toMatchObject({ move: 'gather_information', stakes: { hit: S.values.stakeHit } });
    expect(proseOf(keptReply(RUN, a41.step, 'narrateResolution'))).toContain(REMOVED_IMAGE);
    expect(keptReply(RUN, a41.step, 'narrateResolution')).toContain(S.values.mark);
    // The X-Card asks Claude nothing: x16 has no exchange.
    expect(R11.exchanges.filter(e => e.step === 'x16')).toEqual([]);
    const a46 = at(kept('next'));
    expect(a46.user).toContain('Mechanical result: d100 = 54 → YES');
    expect(systemOf(a46)).toContain('## X-CARD — REDIRECT');
    expect(systemOf(a46), 'before issue #404, the redirect said nothing of the first image').not.toContain('the first image');
    expect(`${systemOf(a46)}\n${a46.user}`, 'the X-Card had taken the beat out of a46\'s request').not.toMatch(/ledger-knot|cracked port/);
    expect(proseOf(keptReply(RUN, a46.step, 'narrateOracleFollowup'))).toContain('A hand, gloved and unsteady, slaps once against her cracked viewport');
  });

  it('played through the pipeline, its contract holds: the beat is taken back, and the next narration is told to redirect, and how', async () => {
    await play();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
    // Taken back at the X-Card, not only by the end.
    for (const id of ['S18.record.told', 'S18.record.hit']) {
      expect(evaluate({ ...S.contract.find(c => c.id === id), beat: 'xcard' }, sit.views(), S.values).ok, `${id} at the X-Card`).toBe(true);
    }
    // The @scene answer before it carried the redirect too, and left it for the narration.
    expect(sit.views().request.asked).toContain('## X-CARD — REDIRECT');
  }, 60_000);

  it('control: with no X-Card, no check of the contract holds — the record keeps the beat, and the next request carries it, with no redirect', async () => {
    await play({ xcard: false });
    const views = sit.views();
    expect(views.request.next, 'the next request tells the beat').toContain(REMOVED_IMAGE);
    for (const c of checksAt(S, 1)) expect(evaluate(c, views, S.values).ok, c.id).toBe(false);
  }, 60_000);
});
