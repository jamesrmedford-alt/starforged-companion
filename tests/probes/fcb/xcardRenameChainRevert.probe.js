/* global makeTestActor */
/**
 * FCB02.2 · XCARD-RENAME-CHAIN-REVERT — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #335 Y02)
 *
 * Scenario: a placeholder card "Unknown Suited Figure" is renamed "The Captain"
 *   (itself a placeholder name: isPlaceholderName takes a leading "The") by
 *   narration n1's capture, then "The Captain" is renamed "Sable Ortiz" by
 *   narration n2's capture. The table X-Cards both narrations.
 * Correct: both removed captures' renames are undone: the figure is
 *   "Unknown Suited Figure" again.
 * Today:   applyEntityRenames overwrites the single renamedBy stamp, so only
 *   n2's {from:'The Captain', to:'Sable Ortiz'} is left; revertNarrationRenames
 *   puts back "The Captain", a name only the removed n1 prose gave.
 *
 * Real path: applyEntityRenames (entityExtractor.js) -> retractNarrationCapture
 *   -> revertNarrationRenames (retractions.js), run by the X-Card on the GM.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { applyEntityRenames } from '../../../src/entities/entityExtractor.js';
import { retractNarrationCapture } from '../../../src/factContinuity/retractions.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const stored = () => game.settings.get(MODULE_ID, 'campaignState');

let figure;
beforeEach(() => {
  game.settings._store.clear();
  game.actors._reset();
  global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  global.game.user = global.game.users[0];
  figure = makeTestActor({ id: 'npc-fig', name: 'Unknown Suited Figure', type: 'character', hasPlayerOwner: false,
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: 'rec-fig', name: 'Unknown Suited Figure', generativeTier: [] } } } });
  game.actors._set(figure.id, figure);
  game.settings._store.set(KEY, {
    currentSessionId: 's1', sessionNumber: 1, dismissedEntities: [], xCardedNarrationIds: [],
    connectionIds: ['npc-fig'], factionIds: [], settlementIds: [], locationIds: [], planetIds: [], shipIds: [], creatureIds: [],
  });
});

describe('X-Card of a chain of renames', () => {
  it('control: one rename by one removed narration is undone', async () => {
    await applyEntityRenames([{ from: 'Unknown Suited Figure', to: 'The Captain' }], stored(), { narrationId: 'n1' });
    expect(figure.name).toBe('The Captain');
    await retractNarrationCapture(['n1']);
    expect(figure.name).toBe('Unknown Suited Figure');
  });

  it('two chained renames, both narrations X-Carded, put the original placeholder back', async () => {
    await applyEntityRenames([{ from: 'Unknown Suited Figure', to: 'The Captain' }], stored(), { narrationId: 'n1' });
    await applyEntityRenames([{ from: 'The Captain', to: 'Sable Ortiz' }], stored(), { narrationId: 'n2' });
    expect(figure.name).toBe('Sable Ortiz');
    await retractNarrationCapture(['n1', 'n2']);
    expect(figure.name).toBe('Unknown Suited Figure');
  });
});
