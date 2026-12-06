/**
 * REC01.3 · DID-DEDUPE-KEY-TOO-COARSE — fifteenth bug audit probe
 *
 * Scenario: one PC's vow track is marked to 24 ticks, a recommit then lowers
 * it to 8, and it is marked to 24 again — three separate sheet changes of the
 * same vow by the same actor, at three different times.
 *
 * Correct: the read keeps all three progress.marked changes (the dedupe is
 *   meant to collapse the copies a shared vow's sheets each record of ONE
 *   change, not a later change that happens to land on the same value).
 * Today:   didKey is kind + vow + to + how + connectionName, with no actor,
 *   time or res, so the second `to: 24` shares the first's key for the whole
 *   read and is dropped: the Session Log and recap omit it.
 *
 * Real path: readRecord (src/record/read.js) -> didKey / seenDid in the
 * 'progress.marked' case; events as sheetWatch.js records them.
 */
import { describe, it, expect } from 'vitest';
import { readRecord } from '../../../src/record/read.js';

const S1 = 'sess-1';
let n = 0;
const ev = (k, { at, actor = 'pc-mira', ref = {}, d = {} } = {}) => {
  n += 1;
  return { id: `e${n}`, k, at, seq: n, s: S1, scene: 'sc-1', who: { user: null, actor }, ref, d };
};
const read = (events) => readRecord({ session: S1 }, {
  pages: [{ pageId: 'p1', sessionId: S1, number: 1, name: 'Session 1', createdAt: 1, story: '',
    record: { v: 1, sessionId: S1, seq: events.length, events: Object.fromEntries(events.map(e => [e.id, e])) } }],
  currentSessionId: S1, nameOf: () => 'Mira', otherNames: [],
});
const marks = (events) => read(events).sessions[0].beats
  .flatMap(b => b.did).filter(x => x.kind === 'progress.marked');

describe('REC01.3 did dedupe key', () => {
  it('control: a mark to a different value is kept alongside the first', () => {
    const got = marks([
      ev('progress.marked', { at: 1000, ref: { vow: 'v1' }, d: { label: 'Vow', from: 0, to: 24 } }),
      ev('progress.marked', { at: 2000, ref: { vow: 'v1' }, d: { label: 'Vow', from: 24, to: 8 } }),
    ]);
    expect(got).toHaveLength(2);
  });

  it('a later, separate mark of the same vow to the same value is kept', () => {
    const got = marks([
      ev('progress.marked', { at: 1000, ref: { vow: 'v1' }, d: { label: 'Vow', from: 0, to: 24 } }),
      ev('progress.marked', { at: 2000, ref: { vow: 'v1' }, d: { label: 'Vow', from: 24, to: 8 } }),
      ev('progress.marked', { at: 3000, ref: { vow: 'v1' }, d: { label: 'Vow', from: 8, to: 24 } }),
    ]);
    expect(got).toHaveLength(3);
  });
});
