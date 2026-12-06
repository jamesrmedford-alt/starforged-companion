/* global makeTestActor, game */
/**
 * IDX03.2 · RENAME-BOND-ITEM-OLD-NAME-LOST — fifteenth bug audit probe
 * (INCOMPLETE-FIX of BOND-ITEM-NAME-STALE)
 *
 * Scenario: a PC holds a bond Item "Sable" seeded before the connectionId key
 * existed (no flag). The GM renames the connection's NPC card to "Vex" in the
 * sidebar; Foundry has applied the name and fires updateActor.
 *
 * Correct: the unkeyed bond Item is found by the OLD name and renamed "Vex"
 *   (BOND-ITEM-NAME-STALE: "an unkeyed Item by the old name").
 * Today:   syncEntityRecordNameOnUpdate captures oldName but then calls
 *   renameBondItems(record, newName) after actor.update has written the new
 *   name onto the same record object, so renameBondItems reads record.name ===
 *   "Vex", the name fallback finds nothing, and the Item stays "Sable".
 *
 * Real path: updateActor hook -> syncEntityRecordNameOnUpdate (index.js) ->
 * connection.renameBondItems -> actorBridge.setBondItemName / bondItemsFor.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../../src/moves/interpreter.js', () => ({ interpretMove: vi.fn() }));
vi.mock('../../../src/pacing/router.js', () => ({ routePacedInput: vi.fn() }));

import { syncEntityRecordNameOnUpdate } from '../../../src/index.js';

const MODULE_ID = 'starforged-companion';

function bondItem(id, name, connectionId) {
  const item = {
    id, name, type: 'progress',
    system: { subtype: 'bond', rank: 'dangerous', current: 8, completed: false },
    flags: { [MODULE_ID]: connectionId ? { connectionId } : {} },
    async update(changes) {
      for (const [k, v] of Object.entries(changes)) {
        const parts = k.split('.');
        let at = item;
        for (const p of parts.slice(0, -1)) at = (at[p] ??= {});
        at[parts.at(-1)] = v;
      }
      return item;
    },
  };
  return item;
}

function npcCard(id, name) {
  const actor = makeTestActor({
    id, name, type: 'character',
    flags: { [MODULE_ID]: { entityType: 'connection', connection: { _id: `rec-${id}`, name, rank: 'dangerous', active: true, history: [] } } },
  });
  game.actors._set(id, actor);
  return actor;
}

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); await new Promise(r => setTimeout(r, 0)); };

let keyed, unkeyed;
beforeEach(() => {
  game.actors._reset();
  game.user = { isGM: true, id: 'test-user-gm' };
  game.users._set([{ id: 'test-user-gm', isGM: true, active: true }]);
  npcCard('npc-sable', 'Sable');
  keyed   = bondItem('b-kira', 'Sable', 'rec-npc-sable');
  unkeyed = bondItem('b-ren', 'Sable', null);
  game.actors._set('pc-kira', makeTestActor({ id: 'pc-kira', name: 'Kira', items: { contents: [keyed] } }));
  game.actors._set('pc-ren',  makeTestActor({ id: 'pc-ren',  name: 'Ren',  items: { contents: [unkeyed] } }));
});

describe('sidebar rename of an NPC card reaches unkeyed bond Items', () => {
  it('control: the Item keyed to the record takes the new name', async () => {
    const card = game.actors.get('npc-sable');
    card.name = 'Vex';
    syncEntityRecordNameOnUpdate(card, { name: 'Vex' }, {}, 'test-user-gm');
    await flush();
    expect(card.flags[MODULE_ID].connection.name).toBe('Vex');
    expect(keyed.name).toBe('Vex');
  });

  it('an unkeyed bond Item of the old name takes the new name', async () => {
    const card = game.actors.get('npc-sable');
    card.name = 'Vex';
    syncEntityRecordNameOnUpdate(card, { name: 'Vex' }, {}, 'test-user-gm');
    await flush();
    expect(unkeyed.name).toBe('Vex');
  });
});
