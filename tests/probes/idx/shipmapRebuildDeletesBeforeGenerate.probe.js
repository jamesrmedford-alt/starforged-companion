/**
 * IDX06.1 · SHIPMAP-REBUILD-DELETES-BEFORE-GENERATE — fifteenth bug audit probe
 *
 * Scenario: the GM's command vehicle has a working deck-plan Scene. The GM
 * types `!shipmap rebuild`; the world refuses to create the replacement Scene
 * (Scene.create rejects), so generateShipMapForActor returns null.
 *
 * Correct: generate first, delete the old Scene only once the new one exists;
 *   a failed rebuild leaves the previous deck plan (with its pinned stations)
 *   in place.
 * Today:   handleShipMapCommand awaits existing.delete() before calling
 *   generateShipMapForActor, so the old Scene is gone and the GM is told
 *   "generation failed" with no deck plan at all.
 *
 * Real path: !shipmap chat route (CHAT_COMMAND_ROUTES -> handleShipMapCommand,
 *   src/index.js), findShipMapScene / generateShipMapForActor / createShipMapScene.
 */
/* global expectConsoleError */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CHAT_COMMAND_ROUTES } from '../../../src/index.js';

const MODULE_ID = 'starforged-companion';
let scenes, oldScene, createImpl, cards;

function install() {
  const ship = { _id: 'ship-1', isCommandVehicle: true, name: 'Kestrel' };
  const actor = { id: 'ship-actor', name: 'Kestrel', type: 'starship', flags: { [MODULE_ID]: { ship } }, items: [] };
  oldScene = {
    id: 'old-scene', uuid: 'Scene.old-scene', name: 'Kestrel — Deck Plan',
    flags: { [MODULE_ID]: { shipMapScene: true, shipActorId: 'ship-actor' } },
    delete: vi.fn(async () => { scenes.splice(scenes.indexOf(oldScene), 1); }),
  };
  scenes = [oldScene];
  cards = [];
  globalThis.game = {
    user: { id: 'gm-1', isGM: true },
    actors: { get: (id) => (id === 'ship-actor' ? actor : undefined), contents: [actor] },
    scenes: { contents: scenes, get: (id) => scenes.find(s => s.id === id) },
    settings: {
      get: (mod, key) => {
        if (key === 'campaignState') return { shipIds: ['ship-actor'] };
        if (key === 'shipMapArtEnabled') return false;
        return undefined;
      },
    },
  };
  globalThis.Scene = { create: vi.fn((...a) => createImpl(...a)) };
  globalThis.ChatMessage.create = vi.fn(async (d) => { cards.push(d); return d; });
}

const run = (content) =>
  CHAT_COMMAND_ROUTES.find(r => r.name === '!shipmap').run({ content, author: { id: 'gm-1' } });

beforeEach(() => { install(); });
afterEach(() => { delete globalThis.Scene; });

describe('IDX06.1 !shipmap rebuild', () => {
  it('control: a plain !shipmap with an existing plan reports it and deletes nothing', async () => {
    createImpl = async () => { throw new Error('should not be called'); };
    await run('!shipmap');
    expect(oldScene.delete).not.toHaveBeenCalled();
    expect(scenes).toContain(oldScene);
    expect(cards.at(-1).content).toContain('already has a deck plan');
  });

  it('a failed rebuild keeps the previous deck-plan Scene', async () => {
    expectConsoleError(/scene creation failed/);
    createImpl = async () => { throw new Error('scene creation refused'); };
    await run('!shipmap rebuild');
    expect(cards.at(-1).content).toContain('generation failed');
    expect(oldScene.delete).not.toHaveBeenCalled();
    expect(scenes).toContain(oldScene);
  });
});
