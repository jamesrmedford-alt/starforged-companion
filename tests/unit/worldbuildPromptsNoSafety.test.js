/**
 * FLW10.1 · WORLDBUILD-PROMPTS-NO-SAFETY — fifteenth bug audit probe
 *
 * Scenario: the table has set a Line ("spiders") and a Veil ("torture") in
 * campaignState.safety. A GM runs `!ship envision`; the narrator writes 2-3
 * sentences about the ship's captain/crew, which are filed in the ship's Notes
 * as canon the table reads.
 *
 * Correct: the request carries the safety configuration (formatNarratorSafetyContext,
 * "SAFETY CONFIGURATION ... absolute ... apply to all narration"), so the model
 * is told the Line and the Veil.
 * Today:   generateProse builds `system` from tone + ship identity + oracle
 *   seeds only; neither the system nor the user text mentions the Line or Veil.
 *
 * Real path: envisionShip (src/entities/shipEnvision.js) -> generateProse -> apiPost.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/api-proxy.js', () => ({
  apiPost: vi.fn(async () => ({ content: [{ type: 'text', text: 'Stub prose.' }] })),
}));
vi.mock('../../src/oracles/roller.js', async (importOriginal) => {
  const orig = await importOriginal();
  return { ...orig, rollOracle: vi.fn((id) => ({ tableId: id, result: `result_${id}` })) };
});

import { apiPost } from '../../src/api-proxy.js';
import { envisionShip } from '../../src/entities/shipEnvision.js';

const MODULE_ID = 'starforged-companion';

function shipActor() {
  const actor = global.makeTestActor({
    type: 'starship', name: 'Ironfold', system: { notes: '' },
    flags: { [MODULE_ID]: { ship: { _id: 'ship-1', name: 'Ironfold', type: 'Stalker-class hunter' },
      entityType: 'ship', entityId: 'ship-1' } },
  });
  global.game.actors._set(actor.id, actor);
  return actor;
}

const requestText = () => {
  const body = apiPost.mock.calls[0][2];
  return JSON.stringify([body.system, body.messages]);
};

beforeEach(() => {
  global.game.actors._reset();
  global.game.settings._store.clear();
  global.game.user.isGM = true;
  global.game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  global.game.settings._store.set(`${MODULE_ID}.narrationTone`, 'wry');
  global.game.settings._store.set(`${MODULE_ID}.campaignState`, {
    safety: { lines: ['spiders'], veils: ['torture'], privateLines: [] },
  });
  apiPost.mockClear();
  ChatMessage._reset?.();
});

describe('FLW10.1 — !ship envision request carries the table safety configuration', () => {
  it('control: the narrator request is sent and carries the ship identity', async () => {
    await envisionShip(shipActor(), { facet: 'captain' });
    expect(apiPost).toHaveBeenCalledTimes(1);
    expect(requestText()).toContain('Ironfold');
  });

  it('the request tells the model the table\'s Line', async () => {
    await envisionShip(shipActor(), { facet: 'captain' });
    expect(requestText()).toContain('spiders');
  });

  it('the request tells the model the table\'s Veil', async () => {
    await envisionShip(shipActor(), { facet: 'captain' });
    expect(requestText()).toContain('torture');
  });
});

describe('AD06 — a proposed reward\'s request carries the table safety configuration', () => {
  it('the request tells the model the table\'s Line and Veil, ahead of the reward prompt', async () => {
    const { proposeRewards } = await import('../../src/moves/rewards.js');
    apiPost.mockResolvedValueOnce({ content: [{ type: 'text', text: '[]' }] });
    await proposeRewards({ kind: 'vow', target: 'Find the Ironfold', context: '', apiKey: 'sk-ant-test' });
    expect(apiPost).toHaveBeenCalledTimes(1);
    const body = apiPost.mock.calls[0][2];
    expect(body.system[0].text).toContain('spiders');
    expect(body.system[0].text).toContain('torture');
    expect(JSON.stringify(body.messages)).toContain('Find the Ironfold');
  });
});

describe('AD06 — withTableSafety puts the table\'s safety block first in any request', () => {
  it('leads a system given as blocks, as a string, or not at all, and keeps the rest of the request', async () => {
    const { withTableSafety } = await import('../../src/context/safety.js');
    const state = { safety: { lines: ['spiders'], veils: ['torture'], privateLines: [] } };
    const blocks = withTableSafety({ model: 'm', system: [{ type: 'text', text: 'Write a ship.' }], messages: [{ role: 'user', content: 'x' }] }, state);
    expect(blocks.system).toHaveLength(2);
    expect(blocks.system[0].text).toContain('SAFETY CONFIGURATION');
    expect(blocks.system[0].text).toContain('spiders');
    expect(blocks.system[0].text).toContain('torture');
    expect(blocks.system[1]).toEqual({ type: 'text', text: 'Write a ship.' });
    expect(blocks.model).toBe('m');
    expect(blocks.messages).toEqual([{ role: 'user', content: 'x' }]);

    const string = withTableSafety({ system: 'Summarise.', messages: [] }, state);
    expect(string.system.map(b => b.text)).toEqual([expect.stringContaining('spiders'), 'Summarise.']);

    const none = withTableSafety({ messages: [] }, state);
    expect(none.system).toHaveLength(1);
    expect(none.system[0].text).toContain('spiders');
  });

  it('reads the stored campaign state when the caller holds none', async () => {
    const { withTableSafety } = await import('../../src/context/safety.js');
    expect(withTableSafety({ messages: [] }).system[0].text).toContain('spiders');
  });

  it('a player\'s own client sends the table\'s Lines and no other player\'s private Line', async () => {
    const { withTableSafety } = await import('../../src/context/safety.js');
    global.game.user.isGM = false;
    const state = { safety: { lines: ['spiders'], veils: [], privateLines: [{ playerId: 'someone-else', lines: ['drowning'] }] } };
    const text = withTableSafety({ messages: [] }, state).system[0].text;
    expect(text).toContain('spiders');
    expect(text).not.toContain('drowning');
    global.game.user.isGM = true;
  });
});
