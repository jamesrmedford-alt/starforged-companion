/**
 * ENTS01.1 · CONNECTION-UPDATE-STALE-WHOLE-RECORD — fifteenth bug audit probe
 *
 * Scenario: a connection card takes two writes in one round trip: a Develop
 * Your Relationship mark (markRelationshipProgress -> relationshipTicks) and a
 * history line (addHistoryEntry -> history), e.g. the move pipeline's mark
 * while another writer logs an entry. Foundry's setFlag resolves after a
 * server round trip, so both calls read the record before either write lands.
 *
 * Correct: the stored record carries both the new ticks and the new history entry.
 * Today:   updateConnection merges its updates over the record it read and
 *   writes that whole snapshot with setFlag; the second write carries the
 *   first call's stale field, so one of the two changes is reverted.
 *
 * Real path: markRelationshipProgress, addHistoryEntry -> updateConnection ->
 *   writeEntityFlag -> actor.setFlag (src/entities/connection.js:199-231).
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { markRelationshipProgress, addHistoryEntry, getConnection } from '../../../src/entities/connection.js';

const MODULE = 'starforged-companion';

function card() {
  const actor = global.makeTestActor({
    id: 'npc-1', type: 'character', name: 'Maren Vix',
    flags: { [MODULE]: { entityType: 'connection', entityId: 'c1', connection: {
      _id: 'c1', name: 'Maren Vix', rank: 'dangerous', relationshipTicks: 0, history: [],
    } } },
  });
  // A setFlag that lands after a round trip, as Foundry's does.
  const inner = actor.setFlag;
  actor.setFlag = async (...args) => { await new Promise(r => setTimeout(r, 15)); return inner(...args); };
  global.game.actors._set('npc-1', actor);
  return actor;
}

beforeEach(() => { global.game.actors._reset(); });

describe('ENTS01.1 — overlapping connection updates keep both fields', () => {
  it('control: the two updates one after the other keep both', async () => {
    card();
    await markRelationshipProgress('npc-1', 1);
    await addHistoryEntry('npc-1', 'x');
    const c = getConnection('npc-1');
    expect(c.relationshipTicks).toBeGreaterThan(0);
    expect(c.history.map(h => h.entry)).toEqual(['x']);
  });

  it('a tick mark and a history line in the same round trip both land', async () => {
    card();
    await Promise.all([markRelationshipProgress('npc-1', 1), addHistoryEntry('npc-1', 'x')]);
    const c = getConnection('npc-1');
    expect({ ticks: c.relationshipTicks > 0, history: (c.history ?? []).map(h => h.entry) })
      .toEqual({ ticks: true, history: ['x'] });
  });
});
