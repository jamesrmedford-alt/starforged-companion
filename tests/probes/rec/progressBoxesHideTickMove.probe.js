/**
 * REC03.3 · PROGRESS-BOXES-HIDE-TICK-MOVE — fifteenth bug audit probe
 *
 * Scenario: a progress mark that moves the track by less than a box (an
 * extreme or epic vow mark of 1 or 2 ticks; a troublesome mark of 1 tick):
 * the record's progress.marked event carries raw ticks, from 4 to 5.
 * Correct: the line the session log and recap read says the mark moved
 *   something (ticks, or boxes with the part-box), never "1 → 1 boxes".
 * Today:   phrasing.js boxes() floors ticks/4 on both ends, so the line reads
 *   "progress on “V” 1 → 1 boxes": a mark that appears to have changed
 *   nothing. connection.developed has the same flaw.
 *
 * Real path: trackDiff.js:55 / sheetWatch.js:208 emit progress.marked with
 * ticks; read.js feeds didText; sessionLogView and recapView print it.
 */
import { describe, it, expect } from 'vitest';
import { didText } from '../../../src/record/phrasing.js';

const same = (s) => {
  const m = /(\d+) → (\d+) boxes/.exec(s);
  return !!m && m[1] === m[2];
};

describe('didText: a mark of less than a box', () => {
  it('control: a mark that crosses a box reads as a move', () => {
    const t = didText({ kind: 'progress.marked', label: 'V', from: 4, to: 8 });
    expect(t).toContain('1 → 2 boxes');
  });

  it('progress.marked 4 -> 5 ticks is not worded as no move', () => {
    const t = didText({ kind: 'progress.marked', label: 'V', from: 4, to: 5 });
    expect(same(t), t).toBe(false);
  });

  it('connection.developed 4 -> 6 ticks is not worded as no move', () => {
    const t = didText({ kind: 'connection.developed', name: 'Tam', ticks: { from: 4, to: 6 } });
    expect(same(t), t).toBe(false);
  });
});
