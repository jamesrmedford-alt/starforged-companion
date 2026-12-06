/**
 * FLW04.3 · BATCH-MILESTONE-LOSES-MOVETARGET — fifteenth bug audit probe
 *
 * Scenario: a PC holds two open who-vows (a quest vow and a background vow),
 * neither with a plan yet. Her Reach a Milestone names the background vow
 * (resolution.moveTarget, movePipeline.js, which is the vow the move marks).
 * It is narrated as one entry of a Batch Mode round.
 *
 * Correct: the round's narration is asked to DECIDE NOW the plan of the vow
 *   the milestone named, as a single move's narration is.
 * Today:   narrationInputFrom keeps no moveTarget, so roundWhoVowDecisions
 *   calls vowPlanOwedFor with no target; selectMilestoneVow(vows, null) is
 *   ambiguous and two vows are owed, so no vow is chosen and no plan is
 *   asked for. The vow is marked but its first milestone decides nothing.
 *
 * Real path: narrationInputFrom (movePipeline.js) -> narrateRound ->
 *   roundWhoVowDecisions -> vowPlanOwedFor (narrator.js).
 *   control: narrateResolution with options.moveTarget, same vows.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, onGm, narrationCallsOf } from '../../helpers/skeletonTable.js';

const QUEST = 'Find who is raiding the Cinder Expanse lanes';
const BG = 'Learn who sold out the Verity\'s Hope colonists';

describe('FLW04.3 — a round milestone keeps the vow it named', () => {
  let table;
  let restore;
  beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
  afterAll(() => table?.teardown());
  beforeEach(async () => {
    restore = await resetSkeletonTable(table);
    const items = table.actors.get('pc-kira').items.contents;
    items.push({ id: 'vow-q', type: 'progress', name: QUEST, flags: { [MODULE_ID]: { vowId: 'vid-q' } },
      system: { subtype: 'vow', rank: 'dangerous', current: 2, completed: false } });
    items.push({ id: 'vow-bg', type: 'progress', name: BG, flags: { [MODULE_ID]: { vowId: 'vid-bg' } },
      system: { subtype: 'vow', rank: 'epic', current: 0, completed: false } });
  });
  afterEach(() => restore?.());

  const stateNow = () => foundry.utils.deepClone(game.settings.get(MODULE_ID, 'campaignState'));
  const MILESTONE = { _id: 'res-pl-1', moveId: 'reach_a_milestone', moveName: 'Reach a Milestone', outcome: null, outcomeLabel: null,
    loremasterContext: '[MOVE: Reach a Milestone]', oracleSeeds: null, playerNarration: '' };

  async function narrateRoundOf() {
    const { narrationInputFrom } = await gmOf(table).import('../../src/moves/movePipeline.js');
    const { narrateRound } = await gmOf(table).import('../../src/narration/narrator.js');
    const input = narrationInputFrom({ ...MILESTONE, moveTarget: BG },
      { resolvedClass: 'interaction', entityIds: [], entityTypes: [] });
    const round = { id: 'round-1', number: 1, phase: 'narrating', acting: ['pl-1'], entries: { 'pl-1': {
      userId: 'pl-1', actorId: 'pc-kira', actorName: 'Kira', userName: 'Pat', text: 'I follow the colonists\' trail.',
      rolled: { narrationInput: input } } } };
    return onGm(table, () => narrateRound({ round, campaignState: stateNow() }));
  }

  it('control: a single-move milestone naming the background vow is asked to decide that vow\'s plan', async () => {
    const { narrateResolution } = await gmOf(table).import('../../src/narration/narrator.js');
    await onGm(table, () => narrateResolution({ ...MILESTONE }, stateNow(), { speakerActorId: 'pc-kira', moveTarget: BG }));
    const asked = narrationCallsOf(table).at(-1).system;
    expect(asked).toContain('DECIDE NOW');
    expect(asked).toContain(BG);
  }, 60_000);

  it('the round\'s milestone entry is asked to decide the named vow\'s plan', async () => {
    const res = await narrateRoundOf();
    expect(res.posted, 'the round narrated (setup)').toBe('card');
    const asked = narrationCallsOf(table).at(-1).system;
    expect(asked).toContain('DECIDE NOW');
    expect(asked).toContain(BG);
  }, 60_000);
});
