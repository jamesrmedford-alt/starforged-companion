/**
 * STARFORGED COMPANION
 * tests/unit/situationFightOpenedByFiring.test.js
 *
 * Situation S4, "A fight the player opens by firing", at depth 1 (issue
 * #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a29–a32 (PLAYERS-SHOTS-UNDONE): with no fight open, the
 * player's lines fired the point guns at the Ashen Wake twice, and the
 * narrations fired nothing. a29 was read as no move (Enter the Fray blocked:
 * no fight under way) and narrated under NOT SO "[state] No fight is under
 * way.", read backwards; a31 was read as Enter the Fray and, three of the
 * session's last five lines having rolled a move, offered on its card rather
 * than rolled; a32 rolled it from the offer — a weak hit, its fight only
 * offered on the fight's card — told "Nobody has struck yet: no shot is
 * fired", and wrote "Nobody has fired yet." Played here as round 11 played
 * it: the GM's pacing window as round 11's was (three moves rolled), a29's
 * and a31's lines with their recorded readings and replies, then the Roll on
 * a31's card pressed, with a32's dice and reply. The fray's request is held
 * to carry its [fight] line, so the contract's "lacks" is not met by a
 * request that never told the fight.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S4');
const FIRE = S.beats.find(b => b.id === 'fire').kept;
const FRAY = S.beats.find(b => b.id === 'fray').kept;
const RUN = FIRE.run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const proseOf = (text) => String(text ?? '').split('```json')[0].trim();
const OFFERED = 'THE FIGHT IS STILL ONLY OFFERED';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * The berth at Bleakhold Station as round 11 had it at a29 — the clerk and
 * the dockhands there, the Kobayashi IV docked, no fight on the tracks — and
 * the GM's pacing window: three of the session's last lines (a22, a23, a26)
 * rolled a move, so the next one read as a move is dense (router.js
 * getRecentMoveDensity) and offered, not rolled.
 */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel', 'customs clerk', 'two dockhands'],
        pronouns: [{ name: 'customs clerk', pronouns: 'he/him' }], situation: 'The clerk holds out the salvage flag' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { ship: { isCommandVehicle: true, integrity: 5, integrityMax: 5, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
  });
  const router = await table.client(GM).import('../../src/pacing/router.js');
  table.client(GM).run(() => {
    router.resetRecentDensity();
    for (let i = 0; i < 3; i += 1) router.recordRecentDecision({ decision: 'MOVE', sceneTag: 's-1' });
  });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a29 and a31 fired, a31 offered Enter the Fray, and a32 was told "no shot is fired"', () => {
    expect(JSON.parse(keptReply(RUN, 'a29', 'readLine'))).toMatchObject({ move: null, blocked: 'enter_the_fray' });
    expect(exchange('a29', 'narratePacedInput').user).toContain('NOT SO — never tell it as true:\n- [state] No fight is under way.');
    expect(JSON.parse(keptReply(RUN, 'a31', 'readLine'))).toMatchObject({ move: 'enter_the_fray', risk: 'high', confidence: 'high' });
    expect(keptReply(RUN, 'a31', 'narratePacedInput')).toContain('that would be Enter the Fray');
    const a32 = exchange(FRAY.step, 'narrateResolution');
    expect(a32.kind).toBe(FRAY.kind);
    expect(a32.user).toContain('[MOVE: Enter the Fray +edge] [ROLL: Action: 6 + 2 = 8 vs Challenge: 8, 7] [OUTCOME: Weak Hit]');
    expect(a32.user).toContain('Nobody has struck yet: no shot is fired, no blow lands');
    expect(proseOf(keptReply(RUN, FRAY.step, 'narrateResolution'))).toMatch(/Nobody has fired yet\.$/);
  });

  it('played through the pipeline, its contract holds: the player\'s own shots are told as made, never undone', async () => {
    await stage();
    await sit.line('fire', lineOf('a29'), { reading: keptReply(RUN, 'a29', 'readLine'), reply: keptReply(RUN, 'a29', 'narratePacedInput') });
    await sit.line('offer', lineOf('a31'), { reading: keptReply(RUN, 'a31', 'readLine'), reply: keptReply(RUN, 'a31', 'narratePacedInput') });
    const offer = table.cards(f => f.pacedNarrative && f.offerReading).at(-1);
    expect(offer?.flags[MODULE_ID].suggestedMove, 'a31\'s Enter the Fray is offered on its card, not rolled').toBe('enter_the_fray');
    // a32: Enter the Fray rolled from the offer — 6 + edge 2 = 8 against 8 and 7.
    await sit.press('fray', f => f.pacedNarrative && f.offerReading, '[data-action="sf-paced-roll"]',
      { dice: actionDice(6, [8, 7]), reply: keptReply(RUN, FRAY.step, 'narrateResolution') });
    const views = sit.views();
    expect(views.request.fray, 'the fray narrates Enter the Fray\'s weak hit').toContain('[MOVE: Enter the Fray +edge] [ROLL: Action: 6 + 2 = 8 vs Challenge: 8, 7] [OUTCOME: Weak Hit]');
    // The control: the fray's request tells the fight as only offered — the
    // line that said "no shot is fired" — so the contract's "lacks" reads it.
    expect(sectionOf(views.request.fray, 'NOT YET'), 'the fray\'s request carries the [fight] line for a fight only offered').toContain(`[fight] ${OFFERED}`);
    expectContract(S, views, { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
