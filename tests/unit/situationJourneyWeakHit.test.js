/**
 * STARFORGED COMPANION
 * tests/unit/situationJourneyWeakHit.test.js
 *
 * Situation S6, "A journey's weak hit with a cost to choose", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a26 (WEAK-HIT-FILED-AS-CLEAN): a Set a Course weak hit, a
 * complication chosen, was filed as the dice's with the hit line "You reach
 * Bleakhold Station along the plotted route without trouble", and the recap
 * repeated "without trouble". Played here: the player types a26's line, the
 * reader answers with a26's recorded reading, the dice give a26's weak hit
 * and the narrator a26's reply; the cost card is answered with a
 * complication at the destination; then `!recap`.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S6');
const COURSE = S.beats.find(b => b.id === 'course').kept;
const LINE = "I plot the route from the hauler's wreck to Bleakhold Station and take the Kobayashi IV there.";

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a26 was a weak hit, its stakes\' hit line the clean one', () => {
    const a26 = keptRun(COURSE.run).exchanges.find(e => e.step === COURSE.step && e.kind === COURSE.kind);
    expect(a26.user).toContain('[OUTCOME: Weak Hit]');
    expect(a26.user).toContain(`On a hit: ${S.values.hit} ${S.values.clean}.`);
    expect(keptReply(COURSE.run, COURSE.step, 'readLine')).toContain('"move": "set_a_course"');
  });

  it('played through the pipeline, its contract holds: the weak hit is filed and recapped at a cost, never clean', async () => {
    await sit.stage({
      state: { settlementIds: ['act-bleak'], sceneFrame: { location: 'alongside the hauler\'s wreck', present: ['Mira Kestrel'], situation: 'The wreck is quiet' } },
      actors: [{ id: 'act-bleak', name: 'Bleakhold Station', type: 'location',
        flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } }],
    });
    // a26's roll: 5 + supply 5 = 10 against 1 and 10.
    await sit.line('course', LINE, { reading: keptReply(COURSE.run, COURSE.step, 'readLine'), dice: actionDice(5, [1, 10]),
      reply: keptReply(COURSE.run, COURSE.step, 'narrateResolution') });
    const offer = table.cards(f => f.sufferCard && !f.resolved).at(-1);
    expect(offer?.content, 'the cost is left to the player, on a card').toMatch(/Complication at destination/);
    await sit.press('choose', f => f.sufferCard, '[data-action="sf-suffer-pick"]', { index: 2 });
    expect(table.cards(f => f.sufferCard).at(-1).flags[MODULE_ID].resolved, 'the card is answered').toBe(true);
    await sit.recap();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
