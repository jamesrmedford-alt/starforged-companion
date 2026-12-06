/**
 * EXTR01.1 · RENAME-PLACEHOLDER-STALE-LIST — fifteenth bug audit probe
 * (INCOMPLETE-FIX of AB09 MAKE-CONNECTION-DUPLICATE-NPC)
 *
 * Scenario: a pending draft "Unknown Suited Figure" is confirmed by the GM
 * while a move is resolving. The connection is listed in the store's
 * connectionIds but not in the move's pre-lock campaignState copy. The
 * narration reveals the name "Vex"; the detector returns a rename
 * "Unknown Suited Figure" -> "Vex" (and lists Vex as an entity as well).
 *
 * Correct: the rename lands on the confirmed placeholder card, and "Vex" is
 *   not drafted again as a new connection.
 * Today:   findPlaceholderConnection reads only the move's stale copy
 *   (campaignState.connectionIds), finds nothing, so renameTargets omits
 *   "vex" ("Vex" stays in entities) and applyEntityRenames skips the rename:
 *   a second NPC card is drafted beside the placeholder.
 *
 * Real path: parseDetectionResponse, applyEntityRenames (narrator.js capture).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { parseDetectionResponse, applyEntityRenames } from '../../../src/entities/entityExtractor.js';

const MODULE_ID = 'starforged-companion';
const PLACEHOLDER = 'Unknown Suited Figure';
const ID = 'actor-figure';

let saved;
function installStore(storedState) {
  const rec = { id: ID, name: PLACEHOLDER, entityType: 'connection' };
  const doc = { id: ID, name: PLACEHOLDER, getFlag: (_m, key) => (key === 'connection' ? rec : null) };
  const origGet = globalThis.game.settings?.get;
  saved = { settings: globalThis.game.settings, actors: globalThis.game.actors };
  globalThis.game.settings = { ...(globalThis.game.settings ?? {}),
    get: (m, k) => (m === MODULE_ID && k === 'campaignState' ? storedState : origGet?.call(globalThis.game.settings, m, k)) };
  globalThis.game.actors = { get: (id) => (id === ID ? doc : null), contents: [doc], find: () => undefined, filter: () => [] };
}
afterEach(() => { if (saved) { globalThis.game.settings = saved.settings; globalThis.game.actors = saved.actors; saved = null; } });

const reply = JSON.stringify({
  entities: [{ type: 'connection', name: 'Vex', description: 'A suited stranger.', confidence: 'high' }],
  renames: [{ from: PLACEHOLDER, to: 'Vex' }],
});

describe('rename onto a placeholder confirmed mid-move', () => {
  beforeEach(() => { saved = null; });

  it('control: when the move copy lists the placeholder, Vex is not drafted again', () => {
    const state = { connectionIds: [ID] };
    installStore({ connectionIds: [ID] });
    const out = parseDetectionResponse(reply, state);
    expect(out.entities.map(e => e.name)).toEqual([]);
    expect(out.renames.length).toBe(1);
  });

  it('parse: Vex is not drafted when the store (not the move copy) lists the placeholder', () => {
    const state = { connectionIds: [] };
    installStore({ connectionIds: [ID] });
    const out = parseDetectionResponse(reply, state);
    expect(out.entities.map(e => e.name)).toEqual([]);
  });

  it('apply: the rename lands on the store-listed placeholder', async () => {
    const state = { connectionIds: [] };
    installStore({ connectionIds: [ID] });
    const updates = [];
    const applied = await applyEntityRenames([{ from: PLACEHOLDER, to: 'Vex' }], state,
      { isGM: true, updateConn: async (id, patch) => { updates.push([id, patch]); return patch; }, entityExists: () => false });
    expect(applied.length).toBe(1);
  });
});
