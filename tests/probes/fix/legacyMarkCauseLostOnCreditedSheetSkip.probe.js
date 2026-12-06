/* global makeTestActor */
/**
 * FIX09.1 · LEGACY-MARK-CAUSE-LOST-ON-CREDITED-SHEET-SKIP-OR-REFUSAL — fifteenth bug audit probe
 * (INCOMPLETE-FIX of LEGACY-MARK-REACHES-NO-VIEW)
 *
 * Scenario: two PCs. Kira's Make a Discovery pays a legacy mark: payLegacyMark
 *   calls mirrorLegacyToSheets with the move's cause and creditedTo = Kira.
 *   (a) Kira's sheet write is refused; (b) Kira's sheet already holds the new
 *   value so writeSheetLegacy writes nothing.
 * Correct: the move's cause rides on the next sheet write that actually lands,
 *   so the session record tells the mark once, as the move's.
 * Today:   the carrier is picked once up front (the credited sheet). If its
 *   write throws or is a no-op, every landed write is tagged a plain mirror
 *   and no view of the record tells the mark.
 *
 * Real path: index.js payLegacyMark / writeLegacyTicks -> mirrorLegacyToSheets
 *   -> actorBridge.writeSheetLegacy.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { mirrorLegacyToSheets } from '../../../src/multiplayer/sharedLegacies.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const cause = { [MODULE_ID]: { moveCause: 1 } };

function pc(id, name, discoveries = 0) {
  const a = makeTestActor({ id, name, type: 'character', system: { legacies: { quests: 0, bonds: 0, discoveries } } });
  a.calls = [];
  const orig = a.update.bind(a);
  a.update = async (changes, options) => { a.calls.push({ changes, options }); return orig(changes, options); };
  return a;
}
const carriers = (...actors) => actors.flatMap(a => a.calls).filter(c => c.options?.[MODULE_ID]?.moveCause);

beforeEach(() => {
  game.actors._reset();
  game.settings._store.set(KEY, { legacyTracks: { discoveries: { ticks: 2, cycles: 0 } } });
});

describe('FIX09.1 — a move\'s legacy cause survives the credited sheet being refused or a no-op', () => {
  it('control: the credited sheet lands the write and carries the cause', async () => {
    const kira = pc('pc-kira', 'Kira'), ren = pc('pc-ren', 'Ren');
    game.actors._setAll([kira, ren]);
    await mirrorLegacyToSheets('discoveries', { cause, creditedTo: 'pc-kira' });
    expect(kira.calls).toHaveLength(1);
    expect(carriers(kira, ren)).toHaveLength(1);
    expect(carriers(kira)).toHaveLength(1);
  });

  it('(a) credited sheet refused: the next sheet that lands carries the cause', async () => {
    const kira = pc('pc-kira', 'Kira'), ren = pc('pc-ren', 'Ren');
    kira.update = async () => { throw new Error('refused'); };
    game.actors._setAll([kira, ren]);
    const res = await mirrorLegacyToSheets('discoveries', { cause, creditedTo: 'pc-kira' });
    expect(res.written).toEqual([ren]);
    expect(carriers(ren), 'Ren\'s landed write carries the move\'s cause').toHaveLength(1);
  });

  it('(b) credited sheet already at the value (no write): the next sheet that lands carries the cause', async () => {
    const kira = pc('pc-kira', 'Kira', 2), ren = pc('pc-ren', 'Ren');
    game.actors._setAll([kira, ren]);
    await mirrorLegacyToSheets('discoveries', { cause, creditedTo: 'pc-kira' });
    expect(kira.calls).toHaveLength(0);
    expect(ren.calls).toHaveLength(1);
    expect(carriers(ren), 'Ren\'s landed write carries the move\'s cause').toHaveLength(1);
  });
});
