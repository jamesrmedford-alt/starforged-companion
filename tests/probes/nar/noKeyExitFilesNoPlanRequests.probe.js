/**
 * NAR02.1 · NO-KEY-EXIT-FILES-NO-PLAN-REQUESTS — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #364 XCARD-PAUSED-NARRATION-PLAN-REQUESTS)
 *
 * Scenario: skeletons are on (the default), narration is on, and the GM has no
 * Claude key. A Face Danger miss pays "A new enemy is revealed" (the price's
 * new enemy), and the move is narrated.
 *
 * Correct: every exit that writes no narration files the plan requests the move
 *   owes, with their rolls alone (the X-Card exit, the empty-reply exit and the
 *   failed-call exit do). The no-key exit posts its fallback card and the
 *   enemy's plan is filed undecided, for the next narration to decide.
 * Today:   the no-key exit returns before movePlanRequests runs and files
 *   nothing: the enemy has no plan and its rolls exist nowhere.
 *
 * Real path: narrateResolution (src/narration/narrator.js, `if (!apiKey)`),
 * movePlanRequests, fileUnansweredPlanRequests, listSkeletons via plansOf.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import {
  resetSkeletonTable, plansOf, narrateMoveOn, moveResolution, playXCard,
} from '../../helpers/skeletonTable.js';
import { withPayThePriceSeed } from '../../../src/moves/resolver.js';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1, USERS.P2] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const fallbackCards = () => table.cards(f => f.narrationFallback === true);
const pausedCards = () => table.cards(f => f.narrationPaused === true);
const newEnemyMiss = () => moveResolution({ oracleSeeds: withPayThePriceSeed(null, 'face_danger', 'A new enemy is revealed') });

describe('NAR02.1 — a narration that cannot be made for want of a key still files the plans its move owes', () => {
  it('control: the X-Card exit files the price\'s new enemy as a plan', async () => {
    await playXCard(table);
    expect(await narrateMoveOn(table, newEnemyMiss())).toBeNull();
    expect(pausedCards()).toHaveLength(1);
    expect(plansOf(table).map(p => p.kind)).toEqual(['threat']);
  }, 60_000);

  it('control: with no key, a move that owes no plan posts the fallback card and files none', async () => {
    await table.setClaudeKey('gm-1', '');
    expect(await narrateMoveOn(table, moveResolution())).toBeNull();
    expect(fallbackCards()).toHaveLength(1);
    expect(plansOf(table)).toEqual([]);
  }, 60_000);

  it('no key: the fallback card is posted and the price\'s new enemy is filed as a plan', async () => {
    await table.setClaudeKey('gm-1', '');
    expect(await narrateMoveOn(table, newEnemyMiss())).toBeNull();
    expect(fallbackCards(), 'the no-key exit ran (setup)').toHaveLength(1);
    // Fails today: [] — the exit never builds the plan requests.
    expect(plansOf(table).map(p => p.kind)).toEqual(['threat']);
  }, 60_000);
});
