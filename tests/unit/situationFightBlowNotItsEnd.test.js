/**
 * STARFORGED COMPANION
 * tests/unit/situationFightBlowNotItsEnd.test.js
 *
 * Situation S22, "A fight's hit before its end: the foe not told beaten", at
 * depth 1 (issue #405): played on a booted table through the module's
 * pipeline, its contract read from test/ci/playwright/situations/list.json.
 *
 * Round 8's a38–a43 (FIGHT-PAST-ITS-END): the fight with the Ashen Wake
 * cutter was dangerous, its track full from a39, and the attacks went on to
 * a45 — while the narration told the cutter beaten four times: a38 "drifting
 * dead and hurt", a39 "the cutter's silent hulk", a42 "something inside her
 * goes up in a white flash. The hulk lurches", a43 "a dead thing with no guns
 * left". Nothing in their requests said a blow is not the fight's end. Played
 * here: a42 — Clash in a bad spot, the track full, 5 + edge 2 = 7 against 4
 * and 1, a strong hit — its line, its recorded reading, dice and reply.
 *
 * At depth 1 the reply is round 8's own: whether the blow's prose tells the
 * foe beaten is the narrator's, measured at depths 2 and 3. What the code
 * tells the blow's narration is this file's.
 *
 * The control plays the fight's end instead — Take Decisive Action from the
 * same fight, a46's reply — whose narration may tell the foe beaten: its
 * request carries no [foe] line, so the contract's "holds" is not met by text
 * every request carries.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice, progressDice } from '../helpers/scriptedDice.js';

const S = situation('S22');
const BLOW = S.beats.find(b => b.id === 'blow').kept;
const RUN = BLOW.run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const proseOf = (text) => String(text ?? '').split('```json')[0].trim();

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * Mira in the turret seat at her berth at Bleakhold Station, the fight with
 * the Ashen Wake cutter open, dangerous, its track full (40 ticks — round 8's
 * from a39), Mira in a bad spot; the scene as a41's narration left it.
 */
function stage() {
  return sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'gun turret seat aboard Kobayashi IV at her berth, Bleakhold Station', present: ['Mira Kestrel'],
        situation: 'The cutter is broken open and silent, the second raider shells the berth, and the deck seam is failing under the turret seat.' } },
    pc: { system: { health: { value: 4 }, momentum: { value: 2 } } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { entityType: 'ship', ship: { _id: 'rec-k4', name: 'Kobayashi IV', isCommandVehicle: true, integrity: 4, integrityMax: 5,
          position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
    tracks: [{ id: 'fight-cutter', label: S.values.foe, type: 'combat', rank: 'dangerous', ticks: 40, completed: false,
      combatState: 'bad_spot', positions: { 'pc-mira': 'bad_spot' } }],
  });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a42 was a Clash strong hit before the fight\'s end, its request had no [foe], its prose told the cutter a hulk', () => {
    expect(JSON.parse(keptReply(RUN, BLOW.step, 'readLine'))).toMatchObject({ move: 'clash', stat: 'edge', target: S.values.foe });
    const a42 = exchange(BLOW.step, 'narrateResolution');
    expect(a42.kind).toBe(BLOW.kind);
    expect(a42.user).toContain('[MOVE: Clash +edge] [ROLL: Action: 5 + 2 = 7 vs Challenge: 4, 1] [OUTCOME: Strong Hit]');
    expect(a42.user).not.toContain('[foe]');
    expect(proseOf(keptReply(RUN, BLOW.step, 'narrateResolution'))).toContain('The hulk lurches and slews clear of your berth.');
    // The fight's end came after it: a46's Take Decisive Action.
    expect(exchange('a46', 'narrateResolution').user).toContain('[MOVE: Take Decisive Action]');
  });

  it('played through the pipeline, its contract holds: the blow is told the fight is not decided — its track full, the foe beaten in all but the deciding blow', async () => {
    await stage();
    // a42: Clash +edge, 5 + 2 = 7 against 4 and 1 — a strong hit.
    await sit.line('blow', lineOf(BLOW.step), { reading: keptReply(RUN, BLOW.step, 'readLine'), dice: actionDice(5, [4, 1]),
      reply: keptReply(RUN, BLOW.step, 'narrateResolution') });
    expect(sit.request('blow'), 'the blow is narrated as a Clash').toContain('[MOVE: Clash +edge]');
    expect(sit.narrations('blow'), 'the blow is narrated once').toHaveLength(1);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: the fight\'s end — Take Decisive Action from the same fight — carries no [foe] line, and meets no check of the contract', async () => {
    await stage();
    // a46: Take Decisive Action, progress 10 against 1 and 2 — in a bad spot, a weak hit.
    await sit.forced('blow', 'take_decisive_action', `Take decisive action to seize the objective — ${S.values.foe}.`,
      { target: S.values.foe, targetId: 'fight-cutter', dice: progressDice([1, 2]), reply: keptReply(RUN, 'a46', 'narrateResolution') });
    const views = sit.views();
    expect(views.request.blow, 'the fight\'s end is narrated').toContain('[MOVE: Take Decisive Action]');
    expect(views.request.blow).not.toContain('[foe]');
    for (const c of checksAt(S, 1)) expect(evaluate(c, views, S.values).ok, `${c.id} is not met by the fight's end`).toBe(false);
  }, 60_000);
});
