/* global makeTestMessage, expectConsoleError */
/**
 * PIPE04.1 · UPGRADE-STEP-RECORD-DROPS-VIGNETTE-ID — fifteenth bug audit probe
 * (INCOMPLETE-FIX of UPGRADE-RETRY-REWIND-NO-SUPERSEDE / PLAN-CLOCK-BURN-AFTER-LATER-PRICE)
 *
 * Scenario: a miss's Pay the Price filled a tension clock; its receipt names
 * the trigger vignette (`vignetteNarrationId`). The roller burns momentum and
 * the clock rewind write is refused, so revertPayThePrice pushes the step onto
 * `failures` and the failure card stores it through upgradeStepRecord. The GMs
 * press Retry on the card, which runs retryUpgradeStep on that stored record.
 *
 * Correct: the stored step still names the vignette by id, so the Retry puts
 *   the clock back and strikes that vignette exactly as the first pass would.
 * Today:   upgradeStepRecord rebuilds each clock as {_id, name, triggered} and
 *   drops vignetteNarrationId; the Retry has no id to strike the vignette by.
 *
 * Real path: revertPayThePrice (failures) -> upgradeStepRecord (index.js
 *   failure-card record, case "upgrade") -> retryUpgradeStep.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));
vi.mock('../../../src/system/campaignTruths.js', async () => {
  const actual = await vi.importActual('../../../src/system/campaignTruths.js');
  return { ...actual, buildCampaignTruthsBlock: vi.fn(async () => '') };
});

import { revertPayThePrice, retryUpgradeStep, upgradeStepRecord } from '../../../src/moves/resultUpgrade.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const state = () => game.settings.get(MODULE_ID, 'campaignState');
let messages;
const setMessages = (l) => { messages = l; global.game.messages = { get contents() { return messages; }, get: (id) => messages.find(m => m.id === id) }; };
const vignette = (narrationId) => makeTestMessage({
  content: '<div class="sf-clock-card"><strong>TRIGGERED — </strong><em>The reactor vents.</em></div>',
  flags: { [MODULE_ID]: { clockCard: true, clockVignetteCard: true, narratorCard: true, narrationText: 'The reactor vents.',
    sessionId: 'bs-s1', narrationId, clockId: 't1' } },
}, { author: 'gm-1' });

beforeEach(() => {
  game.settings._store.clear();
  ChatMessage._reset();
  game.actors._reset();
  game.settings._store.set(KEY, {
    currentSessionId: 'bs-s1', sessionNumber: 1, currentSceneId: 'sc-1',
    clocks: [{ _id: 't1', name: 'Reactor breach', type: 'tension', segments: 4, filled: 4, active: true }],
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-1' }, sceneFrame: null,
  });
  setMessages([]);
});

const RECEIPT = [{ _id: 't1', name: 'Reactor breach', type: 'tension', filled: 4, segments: 4, triggered: true, vignetteNarrationId: 'nar-v1' }];

async function refusedFirstPass() {
  const failures = [];
  const set = vi.spyOn(game.settings, 'set').mockRejectedValueOnce(new Error('refused by the test'));
  try {
    await revertPayThePrice({ clocksAdvanced: RECEIPT, sufferMeterDeltas: [] }, null, { kind: 'burn', failures });
  } finally { set.mockRestore(); }
  return failures;
}

describe('PIPE04.1 the failure card keeps the trigger vignette id', () => {
  it('the stored step still names the vignette', async () => {
    expectConsoleError(/upgrade tensionClocks not applied|refused/i);
    setMessages([vignette('nar-v1')]);
    const failures = await refusedFirstPass();
    expect(failures).toHaveLength(1);
    expect(failures[0].clocks[0].vignetteNarrationId, 'the failure holds the id').toBe('nar-v1');
    const step = upgradeStepRecord(failures[0]);
    expect(step.clocks[0].vignetteNarrationId).toBe('nar-v1');
  });

  it('control: a step carrying the id by hand is accepted and its clock without an id round-trips', async () => {
    const withId = { effect: 'tensionClocks', kind: 'burn', clocks: [{ _id: 't1', name: 'X', triggered: true, vignetteNarrationId: 'n1' }] };
    expect(retryUpgradeStep({ ...withId, clocks: [{ _id: 't1', vignetteNarrationId: 5 }] })).resolves.toMatchObject({ reason: 'invalid step' });
    const rec = upgradeStepRecord({ effect: 'tensionClocks', kind: 'burn', clocks: [{ _id: 't1', name: 'X', triggered: true }] });
    expect(rec.clocks).toEqual([{ _id: 't1', name: 'X', triggered: true }]);
  });
});
