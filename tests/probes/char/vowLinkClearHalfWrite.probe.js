/* global makeTestActor */
/**
 * CHAR02.3 · VOW-LINK-CLEAR-HALF-WRITE — fifteenth bug audit probe
 *
 * Scenario: a PC's vow is linked to the NPC card "Sable" (linkedConnectionName
 * "Sable" + linkedConnectionId "conn-sable"). The GM deletes the card; the
 * teardown calls clearVowLinksToConnection. Its first write (the name) lands,
 * the second (the id) is refused (stale page / server refusal).
 * Correct: the link is cleared as one unit — both flags cleared or neither —
 *   as setVowLinkedConnection does (one write, #388 #9).
 * Today:   the name is already null and the id stays: a vow with an id and no
 *   name, still tied to the deleted card (vowLinkedConnectionId returns it,
 *   reconcileVowConnectionLinks skips it for want of a name).
 *
 * Real path: connection.tearDownDeletedConnection -> actorBridge.clearVowLinksToConnection.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { clearVowLinksToConnection, vowLinkedConnectionId } from '../../../src/character/actorBridge.js';

const MODULE_ID = 'starforged-companion';

function makeVow({ failKey = null } = {}) {
  const item = {
    id: 'v1', name: 'Find Sable', type: 'progress',
    system: { subtype: 'vow', rank: 3, current: 0, completed: false },
    flags: { [MODULE_ID]: { vowId: 'v1', linkedConnectionName: 'Sable', linkedConnectionId: 'conn-sable' } },
  };
  item.setFlag = async (mod, key, val) => {
    if (key === failKey) throw new Error(`refused ${key}`);
    (item.flags[mod] ??= {})[key] = val;
  };
  item.update = async (change) => {
    if (failKey && Object.keys(change).some(p => p.endsWith(failKey))) throw new Error(`refused ${failKey}`);
    for (const [path, val] of Object.entries(change)) {
      const m = /^flags\.([^.]+)\.(.+)$/.exec(path);
      if (m) (item.flags[m[1]] ??= {})[m[2]] = val;
    }
  };
  return item;
}

function setup(vow) {
  const kira = makeTestActor({ id: 'pc-kira', name: 'Kira', items: { contents: [vow] } });
  game.actors._reset();
  game.actors._set('pc-kira', kira);
}

beforeEach(() => { game.actors._reset(); });

describe('CHAR02.3 — clearing a vow link is all or nothing', () => {
  it('control: with no refusal both flags are cleared and the vow is reported', async () => {
    const vow = makeVow();
    setup(vow);
    const res = await clearVowLinksToConnection('Sable', { connectionId: 'conn-sable' });
    expect(res.cleared).toHaveLength(1);
    expect(vow.flags[MODULE_ID].linkedConnectionName ?? null).toBeNull();
    expect(vowLinkedConnectionId(vow)).toBeNull();
  });

  it('a refusal on the id write leaves the link whole (both kept) or gone (both cleared)', async () => {
    const vow = makeVow({ failKey: 'linkedConnectionId' });
    setup(vow);
    const res = await clearVowLinksToConnection('Sable', { connectionId: 'conn-sable' });
    expect(res.refused).toBe(1);
    const name = vow.flags[MODULE_ID].linkedConnectionName ?? null;
    const id = vowLinkedConnectionId(vow);
    // Fails today: { name: null, id: 'conn-sable' } — an id with no name.
    expect({ hasName: name !== null, hasId: id !== null }).toSatisfy(s => s.hasName === s.hasId);
  });
});
