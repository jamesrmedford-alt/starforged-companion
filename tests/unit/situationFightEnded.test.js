/**
 * STARFORGED COMPANION
 * tests/unit/situationFightEnded.test.js
 *
 * Situation S5, "A fight ended", at depth 1 (issue #405): played on a booted
 * table through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * Round 11's a39 (FIGHT-WON-NOT-SAID): Take Decisive Action states no
 * stakes, so its strong hit was filed "a fight decided" and no more, and the
 * recap told "The fight was nonetheless decided". Played here: the fight
 * card's ⚔ posts Take Decisive Action, the dice give a strong hit, the
 * narrator answers with a39's recorded reply; then a line of play, and
 * `!recap`.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests } from '../helpers/situationTable.js';
import { progressDice } from '../helpers/scriptedDice.js';
import { readerReply } from '../helpers/faults.js';

const S = situation('S5');
const TDA = S.beats.find(b => b.id === 'tda').kept;

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a39 rolled Take Decisive Action on the Ashen Wake, a strong hit', () => {
    const a39 = keptRun(TDA.run).exchanges.find(e => e.step === TDA.step && e.kind === TDA.kind);
    expect(a39.user).toContain('[MOVE: Take Decisive Action] [ROLL: Progress score: 4 vs Challenge: 1, 2] [OUTCOME: Strong Hit]');
    expect(a39.user).toContain(`seize the objective — ${S.values.foe}`);
  });

  it('played through the pipeline, its contract holds: the record, the next request and the recap say who won', async () => {
    await sit.stage({
      state: { sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel'], situation: 'The Ashen Wake opens fire' } },
      tracks: [{ id: 'fight-wake', label: S.values.foe, type: 'combat', rank: 'dangerous', ticks: 16, completed: false,
        combatState: 'in_control', positions: { 'pc-mira': 'in_control' } }],
    });
    await sit.forced('tda', 'take_decisive_action', `Take decisive action to seize the objective — ${S.values.foe}.`,
      { target: S.values.foe, targetId: 'fight-wake', dice: progressDice([1, 2]), reply: keptReply(TDA.run, TDA.step, 'narrateResolution') });
    await sit.line('next', 'I wait by the hatch.', { reading: readerReply({ category: 'social' }) });
    await sit.recap();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
