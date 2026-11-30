/**
 * STARFORGED COMPANION
 * tests/unit/situationMilestoneClue.test.js
 *
 * Situation S2, "A milestone on a vow with a plan", at depth 1 (issue #405):
 * played on a booted table through the module's pipeline, its contract read
 * from test/ci/playwright/situations/list.json.
 *
 * A milestone on a vow with a plan tells the plan's next clue not yet shown
 * (issue #402, change 4 — round 10's a72 told only "the headway"), and it
 * reaches the vow two ways. Round 11's a40 (FIRST-MILESTONE-UNTOLD): the won
 * fight's victory card marked the milestone with its ⚑, which narrates
 * nothing, so no clue was asked for — a39's winning blow, the narration
 * before it, was told none. Round 11's a76 held the other way: a Reach a
 * Milestone pressed from a move card told the clue. Played here: the vow's
 * plan filed as a3's oath decided it, its first clue shown (round 11's a26);
 * the fight against the Ashen Wake serving the vow, the character in
 * control. Take Decisive Action as the fight card's ⚔ posts it — a39's
 * strong hit and reply; the victory card's ⚑ (a40); then a Gather
 * Information card's ⚑ Mark Progress on Vow, which Pat presses as at a76,
 * the narrator answering with a76's reply (its reveal pointed at this
 * table's plan). Every check is a "holds": none can pass on a request that
 * never asks.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { progressDice } from '../helpers/scriptedDice.js';

const S = situation('S2');
const WON = S.beats.find(b => b.id === 'won')?.kept ?? {};
const MILESTONE = S.beats.find(b => b.id === 'milestone')?.kept ?? {};
const RUN = 'long-haul-live-20261128-052235';   // round 11's, both kept beats'
const R11 = keptRun(RUN);
const at = (step, kind) => R11.exchanges.find(e => e.step === step && e.kind === kind);
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
const sidecarOf = (text) => JSON.parse(/```json\s*([\s\S]*?)```/.exec(text)?.[1] ?? '{}');

const VOW = 'Find who is raiding the Cinder Expanse lanes';
const FOE = 'The Ashen Wake';
// The vow's plan as a3's oath decided it; a76's reply, and the plan id it revealed.
const PLAN = sidecarOf(keptReply(RUN, 'a3', 'call')).plans?.[0] ?? {};
const A76 = MILESTONE.step ? keptReply(RUN, MILESTONE.step, 'narrateResolution') : '';
const KEPT_PLAN = sidecarOf(A76).reveals?.[0]?.id ?? '';
const CLUE_LINE = '[clue] THE HEADWAY TURNS SOMETHING UP.';

const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });
const vowItem = (id, name, rank) => ({ id, name, type: 'progress', system: { subtype: 'vow', rank, current: 0, completed: false },
  flags: { [MODULE_ID]: { vowId: id, vowSetupOffered: true } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a39 won the vow\'s fight told no clue, a40\'s milestone narrated nothing, a76\'s milestone told the next', () => {
    expect([WON.run, MILESTONE.run]).toEqual([RUN, RUN]);
    const a39 = at(WON.step, WON.kind);
    expect(a39.user).toContain('[MOVE: Take Decisive Action]');
    expect(a39.user).toContain('[OUTCOME: Strong Hit]');
    expect(a39.user).not.toContain('[clue]');
    expect(systemOf(a39)).toContain(`[c1] ${PLAN.clues[0]} (shown); [c2] ${S.values.wonClue};`);
    expect(R11.exchanges.filter(e => e.step === 'a40'), 'the victory card\'s ⚑ asked Claude nothing').toEqual([]);
    const a76 = at(MILESTONE.step, MILESTONE.kind);
    expect(a76.user).toContain('[MOVE: Reach a Milestone]');
    expect(a76.user).toContain(`- ${CLUE_LINE} Show this in the beat — seen, found, heard or let slip — in the fiction, never explained: "${S.values.clue}"`);
    expect(sidecarOf(A76).reveals).toEqual([{ id: KEPT_PLAN, revealed: [S.values.clueId] }]);
    // The situation's clues are the oath's plan's own, in its order.
    expect([PLAN.clues[1], PLAN.clues[2]]).toEqual([S.values.wonClue, S.values.clue]);
    expect([S.values.wonClueId, S.values.clueId]).toEqual(['c2', 'c3']);
  });

  it('played through the pipeline, its contract holds: the winning blow and the milestone each tell the next clue, recorded shown', async () => {
    await sit.stage({
      state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'],
        sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel'], situation: 'The Ashen Wake opens fire' } },
      actors: [place('act-bleak', 'Bleakhold Station')],
      tracks: [{ id: 'fight-wake', label: FOE, type: 'combat', rank: 'dangerous', ticks: 16, completed: false,
        combatState: 'in_control', positions: { 'pc-mira': 'in_control' }, linkedVowId: 'vow-lanes', linkedVowName: VOW }],
    });
    // Mira's background vow beside the quest's, as round 11 had them.
    table.addItem('pc-mira', vowItem('vow-bg', 'Find the lost colony ship Verity\'s Hope', 5));
    table.addItem('pc-mira', vowItem('vow-lanes', VOW, 2));
    const { createSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
    const plan = await table.client(GM).run(() => createSkeleton({
      kind: 'vow', subject: { type: 'vow', id: 'vow-lanes', name: VOW }, truth: PLAN.truth, wants: PLAN.wants, knows: PLAN.knows,
      escalation: PLAN.escalation, resolutions: PLAN.resolutions,
      clues: PLAN.clues.map((text, i) => ({ id: `c${i + 1}`, text, revealed: i === 0 })), sceneId: 'sc-0', sessionId: 's-1',
    }, { byGm: true }));
    expect(plan?.id, 'the vow\'s plan is filed').toBeTruthy();
    await sit.quiet();

    // a39: the fight that serves the vow, won.
    await sit.forced('won', 'take_decisive_action', `Take decisive action to seize the objective — ${FOE}.`,
      { target: FOE, targetId: 'fight-wake', dice: progressDice([1, 2]), reply: keptReply(RUN, WON.step, 'narrateResolution') });
    expect(table.cards(f => f.fightVowCard).length, 'the victory card offers the milestone').toBe(1);

    // a40: its ⚑ marks the vow and narrates nothing.
    await sit.press('mark', f => f.fightVowCard, '[data-action="sf-mark-milestone"]');
    expect(sit.narrations('mark'), 'the victory card\'s milestone is not narrated').toEqual([]);
    expect(table.actors.get('pc-mira').items.get('vow-lanes').system.current, 'the vow is marked: two boxes, a dangerous vow\'s milestone').toBe(8);

    // a76: a Gather Information card's ⚑ Mark Progress on Vow (round 11's a75), pressed.
    await table.client(GM).run(() => ChatMessage.create({
      content: '<div class="sf-move-result sf-weak-hit"><div class="sf-move-name">Gather Information</div>'
        + '<div class="sf-milestone-suggest-row"><button type="button" class="sf-followup-btn" data-action="sf-reach-milestone">⚑ Mark Progress on Vow</button>'
        + '<button type="button" class="sf-followup-btn" data-action="sf-attempt-fulfill-vow">🏁 Attempt to Fulfill Vow</button></div></div>',
      flags: { [MODULE_ID]: { moveResolution: true, resolutionId: 'res-a75', actorId: 'pc-mira', milestoneSuggestion: { eligible: true, vowCount: 2 } } },
    }));
    await sit.quiet();
    await sit.press('milestone', f => f.milestoneSuggestion?.eligible, '[data-action="sf-reach-milestone"]', { reply: A76.replace(KEPT_PLAN, plan.id) });
    expect(sit.views().request.milestone, 'the milestone is the card\'s, as a76\'s was: the player wrote no line').toContain('THE MOVE — made from a button or the map; the player wrote no line');
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
