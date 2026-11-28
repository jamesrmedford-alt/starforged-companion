/**
 * STARFORGED COMPANION
 * tests/unit/revealToldBinds.test.js
 *
 * Issue #404, on round 11's recording — what the record files of an outcome:
 *
 * - REVEAL-FACTS-NOT-FILED (finding 1). a79's fulfilment told the culprit
 *   ("The man who signs for the empty crates is Foreman…"), and its fact
 *   block gave two truths about him with no `from` tag. D1 made them the
 *   narrator's colour, shown back to no later call, and both recaps lost the
 *   vow's answer. A fact a reveal's narration gives about whom the revealed
 *   truth names now binds, as the GM's; the plan's own text stays out
 *   (#402's change 1b).
 * - WEAK-HIT-FILED-AS-CLEAN (finding 8). a26's Set a Course weak hit was
 *   filed with the strong hit's words, "…without trouble".
 * - FIGHT-WON-NOT-SAID (finding 9). a39's Take Decisive Action states no
 *   stakes; the record said only "a fight decided".
 * - REPAIR-TOLD-DONE-BY-THE-SUMMARY (finding 17). The record's line for a
 *   Repair's hit says the work begun, its points still to spend.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { simulateTable, USERS } from '../helpers/multiClient.js';
import { MODULE_ID, resetSkeletonTable, gmOf, plansOf, onGm, narrateMoveOn, moveResolution } from '../helpers/skeletonTable.js';
import { decidedOfMove, atACost } from '../../src/factContinuity/provenance.js';
import { moveText } from '../../src/record/phrasing.js';

const RUN = fileURLToPath(new URL('../../test/ci/playwright/explorations/long-haul-live-20261128-052235/replay.json', import.meta.url));
const R11 = JSON.parse(readFileSync(RUN, 'utf8')).recording;
const textOf = (e) => (e?.response?.content ?? []).map(c => c.text ?? '').join('');
const systemOf = (e) => (e?.system ?? []).map(id => R11.systemSections[id] ?? '').join('\n');
const at = (step, kind) => R11.exchanges.find(e => e.step === step && kind.test(e.kind));

const VOW = 'Find who is raiding the Cinder Expanse lanes';
const VOW_ID = 'vow-lanes-r11';
const A79 = textOf(at('a79', /callNarratorAPI>narrateResolution$/));
const A79_PROSE = A79.slice(0, A79.indexOf('```json')).trim();
const A79_BLOCK = JSON.parse(A79.slice(A79.indexOf('```json') + 7, A79.lastIndexOf('```')));
// The vow plan's truth as a79's request carried it.
const PLAN_TRUTH = (/Truth: (The raids are run by Foreman[^\n]+)/.exec(systemOf(at('a79', /callNarratorAPI>narrateResolution$/))) ?? [])[1] ?? '';
// What the plan says that the prose never told.
const UNTOLD = 'He has been quietly feeding the pirates routes and schedules for years';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const stored = () => gmOf(table).run(() => game.settings.get(MODULE_ID, 'campaignState'));

describe('round 11\'s a79: what a reveal\'s narration told binds (issue #404, REVEAL-FACTS-NOT-FILED)', () => {
  it('reads the kept run (setup)', () => {
    expect(A79_PROSE).toMatch(/^"The man who signs for the empty crates is Foreman," the clerk says/);
    expect(A79_BLOCK.reveals).toEqual([{ id: 'sk-Iv3nk1L8Je2nUVfH', revealed: ['truth'], resolved: true }]);
    expect(A79_BLOCK.newTruths.map(t => [t.subject, t.from ?? null])).toEqual([['Foreman', null], ['Foreman', null]]);
    expect(PLAN_TRUTH).toMatch(/^The raids are run by Foreman, the old hold-boss/);
    expect(A79_PROSE).not.toContain(UNTOLD);
  });

  it('the block\'s truths about whom the revealed truth names bind as the GM\'s; the plan\'s untold text is no scene fact', async () => {
    const { createSkeleton } = await gmOf(table).import('../../src/world/secrets.js');
    const plan = await onGm(table, () => createSkeleton({
      kind: 'vow', subject: { type: 'vow', id: VOW_ID, name: VOW }, truth: PLAN_TRUTH, sceneId: 'sc-earlier', sessionId: 's-1',
    }, { byGm: true }));
    const sidecar = { ...A79_BLOCK, reveals: A79_BLOCK.reveals.map(r => ({ ...r, id: plan.id })) };
    table.replies = () => ({ prose: A79_PROSE, sidecar });
    await narrateMoveOn(table, moveResolution({
      moveId: 'fulfill_your_vow', moveName: 'Fulfill Your Vow', outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
      playerNarration: 'Attempt to fulfill your vow.', endingTrackIds: [VOW_ID],
    }));
    expect(plansOf(table).find(p => p.id === plan.id)).toMatchObject({ truthRevealed: true });
    const truths = (stored().sceneTruths ?? []).filter(t => !t.retracted);
    const foreman = truths.filter(t => A79_BLOCK.newTruths.some(n => n.fact === t.fact));
    expect(foreman.map(t => t.basis), 'both bind, as the GM\'s').toEqual(['gm', 'gm']);
    // Each marked with its plan: the scene's end files neither to Lore beside the plan's own pending entry (AC37).
    expect(foreman.map(t => t.fromReveal)).toEqual([plan.id, plan.id]);
    expect(truths.filter(t => String(t.fact).includes(UNTOLD)), 'the plan\'s own text is still no scene fact').toEqual([]);
  }, 60_000);

  it('control: a fact the narration gives about anyone the truth does not name stays colour', async () => {
    const { createSkeleton } = await gmOf(table).import('../../src/world/secrets.js');
    const plan = await onGm(table, () => createSkeleton({
      kind: 'vow', subject: { type: 'vow', id: VOW_ID, name: VOW }, truth: PLAN_TRUTH, sceneId: 'sc-earlier', sessionId: 's-1',
    }, { byGm: true }));
    const sidecar = { ...A79_BLOCK, newTruths: [{ subject: 'Clerk', fact: 'speaks low, his thumb off the call-button' }],
      reveals: A79_BLOCK.reveals.map(r => ({ ...r, id: plan.id })) };
    table.replies = () => ({ prose: A79_PROSE, sidecar });
    await narrateMoveOn(table, moveResolution({
      moveId: 'fulfill_your_vow', moveName: 'Fulfill Your Vow', outcome: 'strong_hit', outcomeLabel: 'Strong Hit',
      playerNarration: 'Attempt to fulfill your vow.', endingTrackIds: [VOW_ID],
    }));
    const clerk = (stored().sceneTruths ?? []).find(t => t.fact === 'speaks low, his thumb off the call-button');
    expect(clerk?.basis).toBe('narrator');
    expect(clerk?.fromReveal).toBeUndefined();
  }, 60_000);
});

describe('what the dice decided, filed in the outcome\'s own words (issue #404)', () => {
  // The stakes' hit line a26 filed, as its consistency check was given it.
  const A26_HIT = 'You reach Bleakhold Station along the plotted route without trouble.';
  it('reads the kept run (setup): a26 filed the strong hit\'s words for a weak hit', () => {
    expect(`${systemOf(at('a26', /runConsistencyCheck/))}\n${at('a26', /runConsistencyCheck/).user}`).toContain(`Bleakhold Station — ${A26_HIT}`);
    expect(at('a26', /callNarratorAPI>narrateResolution$/).user).toContain('[OUTCOME: Weak Hit]');
  });

  it('WEAK-HIT-FILED-AS-CLEAN: a weak hit files the goal reached, its claim of a clean success out, and the cost said', () => {
    const filed = decidedOfMove({ moveId: 'set_a_course', outcome: 'weak_hit', actionScore: 10, challengeDice: [1, 10], stakes: { hit: A26_HIT } });
    expect(filed).toEqual(['You reach Bleakhold Station along the plotted route — though not cleanly: a cost or a complication comes with it.']);
    expect(filed[0]).not.toMatch(/without trouble/);
    // A strong hit files the hit line as stated.
    expect(decidedOfMove({ moveId: 'set_a_course', outcome: 'strong_hit', actionScore: 10, challengeDice: [1, 2], stakes: { hit: A26_HIT } })).toEqual([A26_HIT]);
    expect(atACost('You slip past the patrol cleanly and unseen.')).toBe('You slip past the patrol and unseen — though not cleanly: a cost or a complication comes with it.');
  });

  it('FIGHT-WON-NOT-SAID: Take Decisive Action, with no stakes, files the fight\'s end', () => {
    const tda = (outcome) => decidedOfMove({ moveId: 'take_decisive_action', outcome, rollType: 'progress', progressScore: 4, challengeDice: [1, 2] });
    expect(tda('strong_hit')).toEqual(['You prevail: the fight is won.']);
    expect(tda('weak_hit')).toEqual(['You prevail, at a cost: the fight is won, but not cleanly.']);
    expect(tda('miss')).toEqual(['The fight is lost: you do not prevail.']);
  });

  it('REPAIR-TOLD-DONE-BY-THE-SUMMARY: the record\'s line for a Repair\'s hit says the work begun', () => {
    expect(moveText({ moveId: 'repair', name: 'Repair', stat: 'wits', outcome: 'weak_hit' })).toBe('Repair (+wits), weak hit — the work begun, its repair points still to spend');
    expect(moveText({ moveId: 'repair', name: 'Repair', stat: 'wits', outcome: 'miss' })).toBe('Repair (+wits), miss');
  });
});
