/**
 * STARFORGED COMPANION
 * tests/unit/situationMissCostsHealth.test.js
 *
 * Situation S16, "A miss that costs health", at depth 1 (issue #405):
 * played on a booted table through the module's pipeline, its contract read
 * from test/ci/playwright/situations/list.json.
 *
 * Round 8's a40–a46 (#399 D9, the harm check; HARM-TOLD-WITHOUT-A-COST):
 * through the fight with the Ashen Wake cutter the prose burned Mira on every
 * price, and only a41's and a45's fell on her health. Played here: a45 —
 * Clash in a bad spot, the fight's track full, a miss whose stated price is
 * Endure Harm −1 — its line, its recorded reading, dice and reply, from full
 * health and with momentum too low for a burn (round 8's was 2), so nothing
 * holds the result. The sheet loses the health, and the harm the reply tells
 * is the harm the sheet took: the harm check asks nothing again. The control
 * plays a44 instead — Gain Ground in control, a miss whose stated price is
 * Withstand Damage on the Kobayashi IV, told "heat rakes your ribs": the
 * sheet keeps its health, so the contract is not met, and the harm check
 * asks the narration again — the fault #399 D9 fixed.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S16');
// The beat's kept step, round 8's a45 — the list's `kept` once its entry names one.
const MISS = S.beats.find(b => b.id === 'miss').kept ?? { run: 'long-haul-live-20261126-184225', step: 'a45', kind: 'callNarratorAPI>narrateResolution' };
const RUN = MISS.run;
const exchange = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(exchange(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const proseOf = (text) => String(text ?? '').split('```json')[0].trim();
const REASKED = 'the sheet took no health on this beat: tell no harm done to you';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * Mira at full health in the turret seat at her berth, the fight with the
 * Ashen Wake cutter open with its track full (round 8's x13 read it at 40
 * ticks): in a bad spot for a45's Clash, in control for a44's Gain Ground.
 */
function stage(position) {
  return sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'gun turret seat aboard Kobayashi IV at her berth', present: ['Mira Kestrel'], remote: ['unknown voice'],
        situation: 'Pinned in the turret under the second raider\'s angle while the berth vents vapor' } },
    pc: { system: { health: { value: 5 }, spirit: { value: 5 }, momentum: { value: 2 } } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: 'Kobayashi IV', type: 'starship', system: { debility: {} },
        flags: { [MODULE_ID]: { entityType: 'ship', ship: { _id: 'rec-k4', name: 'Kobayashi IV', isCommandVehicle: true, integrity: 4, integrityMax: 5,
          position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
    tracks: [{ id: 'fight-cutter', label: 'the Ashen Wake cutter', type: 'combat', rank: 'dangerous', ticks: 40, completed: false,
      combatState: position, positions: { 'pc-mira': position } }],
  });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a45 missed and paid Endure Harm, told; a44 missed and paid the ship, told as harm to "you"', () => {
    expect(JSON.parse(keptReply(RUN, MISS.step, 'readLine'))).toMatchObject({ move: 'clash', stakes: { missSuffer: { move: 'endure_harm', amount: 1 } } });
    const a45 = exchange(MISS.step, 'narrateResolution');
    expect(a45.kind).toBe(MISS.kind);
    expect(a45.user).toContain('[MOVE: Clash +edge] [ROLL: Action: 2 + 2 = 4 vs Challenge: 5, 4] [OUTCOME: Miss]');
    expect(a45.user).toContain('On a miss: The cutter\'s return fire rakes the berth and the vapor gets worse. (Endure Harm −1)');
    expect(proseOf(keptReply(RUN, MISS.step, 'narrateResolution'))).toContain('heat rakes your arm');
    expect(JSON.parse(keptReply(RUN, 'a44', 'readLine'))).toMatchObject({ move: 'gain_ground', stakes: { missSuffer: { move: 'withstand_damage', amount: 1 } } });
    expect(exchange('a44', 'narrateResolution').user).toContain('[MOVE: Gain Ground +iron] [ROLL: Action: 4 + 1 = 5 vs Challenge: 10, 8] [OUTCOME: Miss]');
    expect(proseOf(keptReply(RUN, 'a44', 'narrateResolution'))).toContain('heat rakes your ribs');
  });

  it('played through the pipeline, its contract holds: the sheet loses the health, and the harm told is not asked again', async () => {
    await stage('bad_spot');
    expect(sit.record(), 'the character starts at full health').toMatch(/^sheet Mira Kestrel: health 5,/m);
    // a45: Clash +edge, 2 + 2 = 4 against 5 and 4 — a miss; momentum 2 burns nothing.
    await sit.line('miss', lineOf(MISS.step), { reading: keptReply(RUN, MISS.step, 'readLine'), dice: actionDice(2, [5, 4]),
      reply: keptReply(RUN, MISS.step, 'narrateResolution') });
    expect(table.cards(f => f.sufferCard && f.suffer === 'endure_harm').at(-1)?.flags[MODULE_ID], 'the stated price is paid as Endure Harm')
      .toMatchObject({ amount: 1, before: 5, after: 4 });
    expect(sit.narrations('miss'), 'the harm told is the harm the sheet took: the harm check asks nothing again').toHaveLength(1);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: a miss whose price falls on the ship keeps the sheet\'s health, meets no check of the contract, and its harm is asked again', async () => {
    await stage('in_control');
    // a44: Gain Ground +iron, 4 + 1 = 5 against 10 and 8 — a miss; its price is the ship's.
    await sit.line('miss', lineOf('a44'), { reading: keptReply(RUN, 'a44', 'readLine'), dice: actionDice(4, [10, 8]),
      reply: keptReply(RUN, 'a44', 'narrateResolution') });
    const views = sit.views();
    expect(views.record.miss, 'the sheet keeps its health').toMatch(/^sheet Mira Kestrel: health 5,/m);
    expect(table.actors.get('ship-k4')?.flags?.[MODULE_ID]?.ship?.integrity, 'the Kobayashi IV takes the damage').toBe(3);
    for (const check of checksAt(S, 1)) expect(evaluate(check, views, S.values).ok, `${check.id} is not met by a miss whose price falls on the ship`).toBe(false);
    const [first, again] = sit.narrations('miss');
    expect(first, 'the beat is narrated').toBeTruthy();
    expect(again?.userText ?? '', 'the harm told where the sheet took none is asked again (#399 D9)').toContain(REASKED);
  }, 60_000);
});
