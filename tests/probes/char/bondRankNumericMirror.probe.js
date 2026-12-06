/* global makeTestActor, game */
/**
 * CHAR02.1 · BOND-RANK-NUMERIC-MIRROR — fifteenth bug audit probe
 * (INCOMPLETE-FIX of W01 / U62 VOW-RANK-NUMERIC)
 *
 * Scenario: a PC's bond Item was made on the sheet, so its system.rank is the
 * vendor's ChallengeRank number (formidable = 3). The connection record's
 * rank is raised and !bond / develop-match call setBondItemRank(keys, rank).
 *
 * Correct: the rank is written the way the Item holds it, as the number
 *   (raise from 2 to formidable patches { 'system.rank': 3 }), and an Item
 *   that already holds 3 for 'formidable' is left alone (0 updated).
 * Today:   `item.system?.rank === rank` compares 3 to 'formidable' (never
 *   equal), so the Item is rewritten every call and the patch carries the
 *   string 'formidable' into a numeric field. setVowItemTrack handles both
 *   forms; this writer does not.
 *
 * Real path: setBondItemRank (actorBridge.js), called from bondCommand.js,
 * movePipeline.js and index.js after a rank raise.
 */
import { describe, it, expect } from 'vitest';
import { setBondItemRank } from '../../../src/character/actorBridge.js';

function bondItem(rank) {
  const item = {
    id: 'rb1', type: 'progress', name: 'Ash Barlowe',
    system: { subtype: 'bond', current: 0, rank },
    flags: { 'starforged-companion': { connectionId: 'conn-1' } },
    patches: [],
    update: async (c) => { item.patches.push(c); },
  };
  return item;
}
function setup(rank, id) {
  const item = bondItem(rank);
  game.actors._setAll([makeTestActor({ id, items: { contents: [item] } })]);
  return item;
}

describe('setBondItemRank with a numeric vendor rank', () => {
  it('control: a string-ranked bond Item is raised by name and then left alone', async () => {
    const item = setup('dangerous', 'pc-bnm-0');
    expect(await setBondItemRank({ connectionId: 'conn-1' }, 'formidable')).toBe(1);
    expect(item.patches).toEqual([{ 'system.rank': 'formidable' }]);
    item.system.rank = 'formidable';
    expect(await setBondItemRank({ connectionId: 'conn-1' }, 'formidable')).toBe(0);
  });

  it('writes the ChallengeRank number when the Item holds a number', async () => {
    const item = setup(2, 'pc-bnm-1');
    await setBondItemRank({ connectionId: 'conn-1' }, 'formidable');
    expect(item.patches).toEqual([{ 'system.rank': 3 }]);
  });

  it('does not rewrite an Item whose number already means that rank', async () => {
    const item = setup(3, 'pc-bnm-2');
    const n = await setBondItemRank({ connectionId: 'conn-1' }, 'formidable');
    expect(n).toBe(0);
    expect(item.patches).toEqual([]);
  });
});
