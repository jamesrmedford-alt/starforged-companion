/**
 * MOVX03.1 · SHIPMAP-DUPLICATE-SCENE-RACE — fifteenth bug audit probe
 *
 * Scenario: the GM's command vehicle has no deck plan yet. `!shipmap` (or the
 * quickstart seed with shipMapEnabled on) starts generateShipMapForActor; the
 * OpenRouter art call takes many seconds. Before it finishes, a second run
 * starts for the same ship (a second `!shipmap`, or the seed overlapping it).
 *
 * Correct: one Deck Plan Scene per ship — the second run waits for, or shares,
 *   the first (a per-ship in-flight guard released in a finally).
 * Today:   the findShipMapScene idempotency check runs before the slow art
 *   await, so both runs see no Scene, and each calls Scene.create: two Scenes
 *   carry the same shipActorId flag; findShipMapScene finds only one.
 *
 * Real path: generateShipMapForActor (src/moves/shipMapScene.js), reached from
 *   handleShipMapCommand (src/index.js) and seedStarshipActor ->
 *   maybeCreateShipMapScene. Only the art provider and Scene.create are stubbed.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

let artDelay = 20;
vi.mock('../../../src/moves/shipMapArt.js', () => ({
  generateShipMapBackground: vi.fn(async () => {
    await new Promise(r => setTimeout(r, artDelay));
    return { path: 'art/deck.png', b64: null };
  }),
}));

import { generateShipMapForActor, findShipMapScene } from '../../../src/moves/shipMapScene.js';

const MODULE_ID = 'starforged-companion';
let scenes, savedGame, savedScene;

beforeEach(() => {
  scenes = [];
  savedGame = globalThis.game; savedScene = globalThis.Scene;
  globalThis.game = {
    ...savedGame,
    scenes: { contents: scenes },
    settings: { get: (mod, key) => (key === 'shipMapArtEnabled' ? true : key === 'shipMapVisionEnabled' ? false : undefined) },
  };
  globalThis.Scene = {
    create: vi.fn(async (data) => {
      await new Promise(r => setTimeout(r, 5));
      const scene = {
        id: `scene-${scenes.length}`, uuid: `Scene.${scenes.length}`, ...data,
        createEmbeddedDocuments: async () => [], update: async () => scene,
      };
      scenes.push(scene);
      return scene;
    }),
  };
});
afterEach(() => { globalThis.game = savedGame; globalThis.Scene = savedScene; });

const actor = () => ({ id: 'ship-actor', name: 'Kestrel', type: 'starship', flags: { [MODULE_ID]: { ship: {} } }, items: [] });

describe('MOVX03.1 deck-plan generation is once per ship', () => {
  it('control: a second run after the first finished reuses the Scene', async () => {
    const a = await generateShipMapForActor(actor(), {}, {}, { force: false });
    const b = await generateShipMapForActor(actor(), {}, {}, { force: false });
    expect(globalThis.Scene.create).toHaveBeenCalledTimes(1);
    expect(b).toBe(a);
    expect(findShipMapScene('ship-actor')).toBe(a);
  });

  it('two overlapping runs for the same ship create one Scene', async () => {
    const p1 = generateShipMapForActor(actor(), {}, {}, { force: false });
    const p2 = generateShipMapForActor(actor(), {}, {}, { force: false });
    await Promise.all([p1, p2]);
    const forShip = scenes.filter(s => s.flags?.[MODULE_ID]?.shipActorId === 'ship-actor');
    expect(forShip).toHaveLength(1);
  });
});
