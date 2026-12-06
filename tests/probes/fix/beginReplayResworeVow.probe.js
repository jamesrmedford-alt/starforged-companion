/**
 * FIX07.2 · BEGIN-REPLAY-RESWEARS-VOW — fifteenth bug audit probe
 * (INCOMPLETE-FIX of VOW-SWORN-UNNAMED-IN-THE-RECORD)
 *
 * Scenario: a player writes a vow in Begin a Session's dialog and presses
 * Begin. The relay has no ack, so the player presses again (or a second
 * client with a stale cache does). The canonical GM gets two session.begin
 * relays with the same payload.vow {actorId, name, rank}.
 *
 * Correct: the session starts once and the vow is sworn once: one vow Item of
 *   that name on the character, one vow.sworn.
 * Today:   the second Begin reaches the already-begun branch of
 *   beginSessionOnce, posts the already-begun card, then calls
 *   swearBeginVow(payload.vow) unconditionally; createCharacterVowItem has no
 *   vowId to dedupe on, so a second same-named vow Item is made.
 *
 * Real path: applyBeginSession (the session.begin relay handler on the
 * canonical GM) -> beginSessionOnce -> swearBeginVow -> createCharacterVowItem.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { withLiveDocuments } from '../../helpers/liveDocuments.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const VOW = 'Find who is raiding the Cinder Expanse lanes';
let table;

beforeAll(async () => {
  table = withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));
}, 30_000);
afterAll(() => table?.teardown());

async function seat() {
  await table.reset({ world: { settings: { campaignState: { ...CampaignStateSchema,
    currentSessionId: '', sessionNumber: 0, sessionStartedId: null, sessionActive: false } } } });
  return table.addActor({ id: 'pc-mira', name: 'Mira Kestrel', type: 'character', ownership: { 'pl-1': 3 }, items: [] });
}

async function begin(payload) {
  const gm = table.client('gm-1');
  const { applyBeginSession } = await gm.import('../../src/safety/sessionLifecycleDialogs.js');
  await gm.run(() => applyBeginSession(payload, { requesterId: 'pl-1', requester: USERS.P1, requesterIsGM: false }));
  await table.drain(5000);
  await table.settle();
}

const vowsOf = (actor, name) => actor.items.contents.filter(i => i.name === name && i.system?.subtype === 'vow');

describe('Begin a Session replayed for the same session', () => {
  it('control: one Begin swears the dialog\'s vow once and begins the session', async () => {
    const mira = await seat();
    await begin({ vow: { actorId: 'pc-mira', name: VOW, rank: 'dangerous' } });
    const cs = table.world.campaignState();
    expect(cs.sessionStartedId).toBe(cs.currentSessionId);
    expect(vowsOf(mira, VOW)).toHaveLength(1);
  });

  it('a second identical Begin does not swear the same vow again', async () => {
    const mira = await seat();
    const payload = { vow: { actorId: 'pc-mira', name: VOW, rank: 'dangerous' } };
    await begin(payload);
    const id = table.world.campaignState().currentSessionId;
    await begin(payload);
    expect(table.world.campaignState().currentSessionId).toBe(id);
    expect(vowsOf(mira, VOW)).toHaveLength(1);
  });
});
