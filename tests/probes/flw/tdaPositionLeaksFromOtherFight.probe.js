/* global structuredClone, silenceConsoleErrors -- tests/setup.js */
/**
 * FLW02.1 · TDA-POSITION-LEAKS-FROM-OTHER-FIGHT — fifteenth bug audit probe
 *
 * Scenario: two fights are open. Mira is in a bad spot in fight A (positions
 * and combatState both say so). Fight B records no position for her and has no
 * combatState. She makes a Take Decisive Action aimed at B (moveTargetId
 * 'fight-b', as the Progress Tracks panel Roll or a stamped button does) with
 * a progress of 4 against challenge dice 1 and 2: a strong hit.
 *
 * Correct: B holds no position for her, so no bad-spot downgrade applies (play
 *   kit p. 5; decisions.md "Combat position is per character": the scored
 *   fight's position is the one that counts). Strong Hit.
 * Today:   enrichProgressTicks scores B and returns combatState null;
 *   rollAndApply tests it for truthiness and falls back to
 *   getActiveCombatPosition(mira), which collects her positions over ALL open
 *   fights and returns A's bad_spot. resolveMove downgrades B's strong hit to a
 *   weak hit.
 *
 * Real path: chat line -> onMessage -> rollMove/rollAndApply (movePipeline.js
 * `resolvedPosition`) -> enrichProgressTicks (statEnrichment.js) ->
 * combatPositionFor (combat.js), getActiveCombatPosition (ui/progressTracks.js)
 * -> resolveMove.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';

const control = vi.hoisted(() => ({ dice: [], interpretation: null }));
vi.mock('../../../src/pacing/router.js', async (importOriginal) => ({
  ...(await importOriginal()),
  routePacedInput: vi.fn(async () => ({ runMove: true, decision: 'MOVE', suggestedMove: null })),
}));
vi.mock('../../../src/moves/interpreter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  interpretMove: vi.fn(async (narration) => ({
    ...control.interpretation, playerNarration: narration, inputMethod: 'chat',
  })),
}));
vi.mock('../../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()),
  scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmInterpretation: vi.fn(async () => true),
}));
vi.mock('../../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    resolveMove: vi.fn((...args) => {
      const dice = vi.spyOn(Math, 'random');
      for (const r of control.dice) dice.mockReturnValueOnce(r);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { scriptClaude } from '../../helpers/faults.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const REPLY = 'The comm hisses.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
let table, tracksStore;

function seat() {
  table.addActor({
    id: 'pc-mira', name: 'Mira Kestrel', ownership: { 'pl-1': 3 },
    system: { wits: 3, iron: 1, edge: 2, momentum: { value: 2 } },
    items: { contents: [] },
  });
}

function fight(t) {
  tracksStore[`${MODULE_ID}.tracks`].push({
    type: 'combat', rank: 'dangerous', completed: false, createdAt: 1, ...t,
  });
}

async function decisiveActionOnB() {
  control.interpretation = {
    adds: 0, rationale: 'test', mischiefApplied: false, statUsed: null,
    moveId: 'take_decisive_action', moveName: 'Take Decisive Action', isProgressMove: true,
    moveTarget: 'Drones', moveTargetId: 'fight-b',
  };
  control.dice = [0.05, 0.15]; // challenge 1 and 2 against progress 4
  await table.client('pl-1').chat('Take decisive action against the drones.', { speaker: { actor: 'pc-mira' } });
  await table.settle();
  await table.drain();
}
const rollCard = () => table.cards(f => f.moveResolution === true)[0];
const outcomeText = () => String(rollCard()?.content ?? '');

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false, combatTrackerEnabled: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: 's1', sessionNumber: 1, currentSceneId: 'sc', sceneTruths: [] },
  } } });
  await table.setClaudeKey('gm-1', 'sk-ant-test');
  scriptClaude(table, { fallback: () => REPLY });
  tracksStore = { [`${MODULE_ID}.tracks`]: [] };
  table.journal._set({
    id: 'tracks-journal', name: 'Starforged Progress Tracks',
    getFlag: (mod, key) => tracksStore[`${mod}.${key}`],
    setFlag: async (mod, key, value) => { tracksStore[`${mod}.${key}`] = structuredClone(value); },
  });
  seat();
  silenceConsoleErrors();
});

const FIGHT_A = { id: 'fight-a', label: 'Corsairs', ticks: 8, combatState: 'bad_spot', positions: { 'pc-mira': 'bad_spot' } };

describe('Take Decisive Action aimed at a fight where the roller holds no position', () => {
  it('control: the roller in a bad spot in the scored fight itself is downgraded to a weak hit', async () => {
    fight(FIGHT_A);
    fight({ id: 'fight-b', label: 'Drones', ticks: 16, combatState: 'bad_spot', positions: { 'pc-mira': 'bad_spot' } });
    await decisiveActionOnB();
    expect(outcomeText()).toMatch(/Take Decisive Action[\s\S]*Weak Hit/);
  }, 30_000);

  it('control: in control in the scored fight, a bad spot in the other fight does not downgrade', async () => {
    fight(FIGHT_A);
    fight({ id: 'fight-b', label: 'Drones', ticks: 16, combatState: 'in_control', positions: { 'pc-mira': 'in_control' } });
    await decisiveActionOnB();
    expect(outcomeText()).toMatch(/Take Decisive Action[\s\S]*Strong Hit/);
  }, 30_000);

  it("a bad spot in fight A does not downgrade a strong hit scored against fight B, where the roller has none", async () => {
    fight(FIGHT_A);
    fight({ id: 'fight-b', label: 'Drones', ticks: 16, positions: {}, combatState: null });
    await decisiveActionOnB();
    expect(outcomeText()).toMatch(/Take Decisive Action[\s\S]*Strong Hit/);
  }, 30_000);
});
