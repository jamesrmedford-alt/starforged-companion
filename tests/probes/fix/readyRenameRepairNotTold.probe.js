/* global makeTestActor */
/**
 * FIX10.1 · READY-RENAME-REPAIR-NOT-TOLD — fifteenth bug audit probe
 * (INCOMPLETE-FIX of CORRECTION-AND-RENAME-DO-NOT-REACH-THE-RECORD)
 *
 * Scenario: a player who owns an NPC card renames "Tamsin Vey" to "Tamsin
 * Okoro" while no canonical GM is connected (the live updateActor hook is
 * canonical-GM gated, so nothing runs). At the next ready the canonical GM
 * runs syncEntityRecordNames, which reconciles the record to the Actor's name.
 *
 * Correct: the repair does what the live hook does: the change is recorded in
 *   campaignState.nameChanges ({from:'Tamsin Vey', to:'Tamsin Okoro'}) so the
 *   narrator is told the old name is not an alias.
 * Today:   the record's name is rewritten and nothing is recorded; nameChanges
 *   stays empty and the old name reaches the narrator untold.
 *
 * Real path: index.js ready (isCanonicalGM) -> syncEntityRecordNames (migrator.js);
 * control: syncEntityRecordNameOnUpdate (the live hook) on the same rename.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { syncEntityRecordNames } from '../../../src/entities/migrator.js';
import { syncEntityRecordNameOnUpdate } from '../../../src/index.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise(r => setTimeout(r, 0)); };

function npcCard(id, recordName) {
  const actor = makeTestActor({
    id, name: recordName, type: 'character',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: `rec-${id}`, name: recordName, rank: 'dangerous', active: true, history: [] } } },
  });
  actor.getFlag = (mod, key) => actor.flags[mod]?.[key];
  actor.setFlag = async (mod, key, value) => { (actor.flags[mod] ??= {})[key] = value; };
  game.actors._set(id, actor);
  return actor;
}

describe('a rename repaired at ready is told like a live rename', () => {
  beforeEach(() => {
    game.actors._reset();
    game.user = { isGM: true, id: 'test-user-gm' };
    game.users._set([{ id: 'test-user-gm', isGM: true, active: true }]);
    game.settings._store.set(KEY, { currentSessionId: 'sess-2', connectionIds: ['npc-tamsin'] });
  });
  afterEach(() => game.settings._store.delete(KEY));

  it('control: the live hook records the rename', async () => {
    const card = npcCard('npc-tamsin', 'Tamsin Vey');
    card.name = 'Tamsin Okoro';
    syncEntityRecordNameOnUpdate(card, { name: 'Tamsin Okoro' }, {}, 'test-user-gm');
    await flush();
    expect(game.settings.get(MODULE_ID, 'campaignState').nameChanges)
      .toEqual([expect.objectContaining({ from: 'Tamsin Vey', to: 'Tamsin Okoro', kind: 'renamed' })]);
  });

  it('control: the repair rewrites the record name', async () => {
    const card = npcCard('npc-tamsin', 'Tamsin Vey');
    card.name = 'Tamsin Okoro';           // renamed with no hook running
    const summary = await syncEntityRecordNames(game.settings.get(MODULE_ID, 'campaignState'));
    expect(summary.synced).toBe(1);
    expect(card.flags[MODULE_ID].connection.name).toBe('Tamsin Okoro');
  });

  it('the repair at ready records the rename in nameChanges', async () => {
    const card = npcCard('npc-tamsin', 'Tamsin Vey');
    card.name = 'Tamsin Okoro';
    await syncEntityRecordNames(game.settings.get(MODULE_ID, 'campaignState'));
    await flush();
    expect(game.settings.get(MODULE_ID, 'campaignState').nameChanges ?? [])
      .toEqual([expect.objectContaining({ from: 'Tamsin Vey', to: 'Tamsin Okoro', kind: 'renamed' })]);
  });
});
