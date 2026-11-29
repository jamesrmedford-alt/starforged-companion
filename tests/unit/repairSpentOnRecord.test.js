/**
 * STARFORGED COMPANION
 * tests/unit/repairSpentOnRecord.test.js
 *
 * Issue #407, REPAIR-SPENT-TOLD-UNSPENT (situation S7's S7.recap.stale). A
 * Repair's hit is filed "the work begun, its repair points still to spend"
 * (issue #404) — from the move alone. Once its points were spent from the
 * card's 🔧 the record held what they mended, and the recap's source still
 * said them to spend beside it. The spend is a choice on the Repair's card
 * now (gmRelay.js `repair.apply`, `record: true`, by the card the dialog
 * names), and the read marks the move whose card it was spent (`move.spent`):
 * every view says "its repair points spent".
 */

import { describe, it, expect } from 'vitest';
import { readRecord } from '../../src/record/read.js';
import { moveText } from '../../src/record/phrasing.js';
import { beatFacts } from '../../src/record/recapView.js';
import { GM_ACTIONS } from '../../src/multiplayer/gmRelay.js';

const S1 = 'sess-1';
let n = 0;
const ev = (k, { who = {}, ref = {}, d = {}, text } = {}) => {
  n += 1;
  return {
    id: `e${String(n).padStart(4, '0')}`, k, at: n * 1000, seq: n, s: S1, scene: 'sc-1',
    who: { user: who.user ?? null, actor: who.actor ?? null }, ref, d, ...(text !== undefined ? { text } : {}),
  };
};
const page = (events) => ({
  pageId: `p-${S1}`, sessionId: S1, number: 1, name: 'Session 1', createdAt: 1, story: '',
  record: { v: 1, sessionId: S1, seq: n, events: Object.fromEntries(events.map(e => [e.id, e])), views: {} },
});
const read = (events) => readRecord({ session: S1 }, { pages: [page(events)], currentSessionId: S1,
  nameOf: (id) => (id === 'pc-mira' ? 'Mira Kestrel' : null), otherNames: ['Mira Kestrel'] }).sessions[0];
const repair = (res, outcome = 'weak_hit') => ev('move.resolved', { who: { actor: 'pc-mira' }, ref: { res },
  d: { moveId: 'repair', moveName: 'Repair', statUsed: 'wits', outcome, actionScore: 9, actionDie: 6, challengeDice: [8, 10], target: { name: 'Kobayashi IV', id: null } } });
// The relay's record of a press (gmRelay.js recordChoice): the card, and the move its resolution names.
const choice = (action, res, card = 'card-repair') => ev('choice', { ref: { card, res }, d: { action, picked: null } });
const moveOf = (session) => session.beats.find(b => b.move?.moveId === 'repair')?.move;

describe('REPAIR-SPENT-TOLD-UNSPENT — a Repair whose points are spent is told spent (issue #407)', () => {
  it('the spend of a Repair\'s points is a choice on its card, on the record', () => {
    expect(GM_ACTIONS['repair.apply']).toMatchObject({ fn: 'applyRepairSpends', record: true });
  });

  it('unspent, the line says the points still to spend; once the card\'s spend is on record, spent', () => {
    expect(moveText(moveOf(read([repair('r1')])))).toBe('Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points still to spend');
    const spent = read([repair('r1'), choice('repair.apply', 'r1')]);
    expect(moveOf(spent).spent).toBe(true);
    expect(moveText(moveOf(spent))).toBe('Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points spent');
    expect(beatFacts(spent.beats.find(b => b.move))).toBe('Mira Kestrel — Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points spent');
  });

  it('only that move\'s spend: another card\'s press, or another Repair\'s spend, leaves it unspent', () => {
    const other = read([repair('r1'), choice('milestone.suggestion', 'r1'), repair('r2'), choice('repair.apply', 'r2', 'card-2')]);
    const [first, second] = other.beats.filter(b => b.move?.moveId === 'repair').map(b => b.move);
    expect(first.spent).toBeUndefined();
    expect(moveText(first)).toContain('its repair points still to spend');
    expect(second.spent).toBe(true);
    // A miss gains no points: nothing is said of them, spent or not.
    expect(moveText(moveOf(read([repair('r3', 'miss'), choice('repair.apply', 'r3')])))).toBe('Repair (+wits) on “Kobayashi IV”, miss');
  });
});
