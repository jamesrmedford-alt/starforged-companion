/**
 * STARFORGED COMPANION
 * tests/unit/situationRepairUnspent.test.js
 *
 * Situation S7, "A Repair's weak hit, its points unspent, then spent", at
 * depth 1 (issue #405): played on a booted table through the module's
 * pipeline, its contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a59–a60 (REPAIR-TOLD-DONE-BY-THE-SUMMARY; #402 change 3's R2):
 * a59's line set about the hull, and its narration offered a Repair; a60
 * rolled it from that offer, a weak hit — 6 + wits 3 = 9 against 8 and 10 —
 * and its narration told the work begun (R2 held). The points were never
 * spent, yet session 3's summary said "Mira repaired the cutter's damaged
 * plating and power run by hand". Played here as round 11 played it: the
 * Kobayashi IV docked at Bleakhold Station, damaged (integrity 4 of its
 * STARSHIP asset's 5); a59's line with its recorded reading and reply, a60's
 * Repair rolled from the offer with its dice and recorded reply; then what
 * round 11 never reached — the points spent from the card's 🔧, one point of
 * field repair on +1 integrity — and `!recap`.
 *
 * The control reads the same line as Face Danger, a hit whose effect waits on
 * no spend: its hit is filed as the dice's, naming the Kobayashi IV, so the
 * contract's "lacks" is not met by a record that could never hold it.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID, PLAYER } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S7');
const REPAIR = S.beats.find(b => b.id === 'repair').kept;
const RUN = REPAIR.run;
// a59, the line whose narration offered the Repair.
const OFFER = S.beats.find(b => b.id === 'offer').kept;
const SHIP = 'Kobayashi IV';
const at = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(at(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const offered = (f) => f.pacedNarrative && f.offerReading;
const repairCard = (f) => f.moveResolution && f.repairPoints;
// A truth the dice decided that names the ship: what S7.record.unspent lacks.
const FILED = new RegExp(`^truth \\[dice\\] .*${SHIP}`, 'm');
// The ship's integrity where it is canonical: her STARSHIP asset's Integrity track.
const integrity = () => table.actors.get('ship-k4')?.items?.contents?.find(i => i.id === 'asset-k4')?.system?.track?.value;

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** The Kobayashi IV at Bleakhold Station, damaged: her STARSHIP asset's Integrity track at 4 of 5. */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sceneFrame: { location: 'aboard the Kobayashi IV, docked at Bleakhold Station', present: ['Mira Kestrel', 'customs clerk'],
        pronouns: [{ name: 'customs clerk', pronouns: 'he/him' }], situation: 'The clerk waits at the outer hatch' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: SHIP, type: 'starship', system: { debility: { battered: false, cursed: false } },
        flags: { [MODULE_ID]: { entityType: 'ship', ship: { _id: 'rec-k4', name: SHIP, isCommandVehicle: true, integrity: 4, integrityMax: 5,
          battered: false, integritySheetReconciled: true, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
  });
  table.addItem('ship-k4', { id: 'asset-k4', name: 'Starship', type: 'asset', system: { category: 'Command Vehicle',
    track: { enabled: true, name: 'Integrity', max: 5, min: 0, value: 4 },
    conditions: [{ name: 'Battered', ticked: false }, { name: 'Cursed', ticked: false }] } });
  await sit.quiet();
}

/**
 * a59's line — read as recorded, or as `move` (its narration's hint of a
 * Repair taken out, or the hint would point the card back at it) — and the
 * move rolled from its offer with a60's dice and reply.
 */
async function playA59ThenRoll(move = null) {
  const reading = move ? JSON.stringify({ ...JSON.parse(keptReply(RUN, OFFER.step, 'readLine')), move }) : keptReply(RUN, OFFER.step, 'readLine');
  const told = keptReply(RUN, OFFER.step, 'narratePacedInput');
  const reply = move ? told.replace('\n\n*Seeing the hull sound again would be a Repair.*', '') : told;
  expect(reply === told, 'a59\'s reply as recorded, or with its hint taken out').toBe(!move);
  await sit.line('offer', lineOf(OFFER.step), { reading, reply });
  expect(table.cards(offered).at(-1)?.flags[MODULE_ID].suggestedMove, 'a59 offers the move').toBe(move ?? 'repair');
  // a60: 6 + wits 3 = 9 against 8 and 10, a weak hit.
  await sit.press('repair', offered, '[data-action="sf-paced-roll"]', { dice: actionDice(6, [8, 10]), reply: keptReply(RUN, 'a60', 'narrateResolution') });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a59 offered the Repair on the Kobayashi IV; a60 rolled it, a weak hit, its points unspent', () => {
    expect(JSON.parse(keptReply(RUN, OFFER.step, 'readLine'))).toMatchObject({ move: 'repair', risk: 'slight', target: SHIP,
      stakes: { hit: 'The plating holds and power runs clean, restoring the Kobayashi IV\'s integrity.' } });
    expect(at(OFFER.step, 'narratePacedInput').kind).toBe(OFFER.kind);
    const a60 = at(REPAIR.step, 'narrateResolution');
    expect(a60.kind).toBe(REPAIR.kind);
    expect(a60.user).toContain('[MOVE: Repair +wits] [ROLL: Action: 6 + 3 = 9 vs Challenge: 8, 10] [OUTCOME: Weak Hit]');
    expect(a60.user).toContain('[spend] REPAIR POINTS ARE NOT SPENT YET.');
  });

  it('played through the pipeline, its contract holds: nothing is mended on record until the points are spent, and the recap tells the work begun', async () => {
    await stage();
    await playA59ThenRoll();
    const card = table.cards(repairCard).at(-1);
    expect(card?.flags[MODULE_ID].repairPoints, 'the weak hit\'s card offers its points').toEqual({ outcome: 'weak' });
    expect(integrity(), 'unspent, the ship is as she was').toBe(4);

    // The points spent from the card's 🔧: in the field, a weak hit's one point on +1 integrity.
    let shown = null;
    table.client(PLAYER).answerDialogs((d) => { shown = d; return d.submit({ 'select[name="situation"]': 'field', 'input[name="integrity"]': '1' }); });
    await sit.press('spend', repairCard, '[data-action="sf-repair-spend"]');
    expect(shown?.form.querySelector('select[name="outcome"]').value, 'the dialog opens on the roll\'s weak hit').toBe('weak');
    expect(integrity(), 'spent, the point lands').toBe(5);
    expect(table.cards(repairCard).at(-1).flags[MODULE_ID].repairSpent, 'the card\'s points are spent once').toBe(true);

    await sit.recap();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: the same line read as Face Danger — a hit that waits on no spend — is filed as the dice\'s, naming the Kobayashi IV', async () => {
    await stage();
    await playA59ThenRoll('face_danger');
    expect(sit.views().record.repair).toMatch(FILED);
  }, 60_000);
});
