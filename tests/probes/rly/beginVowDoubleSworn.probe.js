/**
 * RLY01.2 · BEGIN-VOW-DOUBLE-SWORN — fifteenth bug audit probe
 *
 * Scenario: a player with no vow in play presses Begin with a vow
 * {actorId, name, rank} in the dialog. The canonical GM begins the session and
 * swears the vow. The same session.begin arrives again (a re-send, a second
 * press before the dialog refreshes) for the session now begun.
 *
 * Correct: the vow is on the sheet once. A repeated Begin repeats no start
 *   effect and swears no vow the character already holds under that name.
 * Today:   the already-begun branch posts "already begun" and then calls
 *   swearBeginVow unconditionally; swearBeginVow -> createCharacterVowItem
 *   passes no vowId, so actorBridge's idempotency check never applies, and a
 *   second identical vow item is created.
 *
 * Real path: applyBeginSession (session.begin relay handler) ->
 *   beginSessionOnce -> swearBeginVow -> createCharacterVowItem.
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
    currentSessionId: 'sess-1', sessionNumber: 1, sessionStartedId: null, sessionActive: false, lastSessionTimestamp: new Date().toISOString() } } } });
  return table.addActor({ id: 'pc-mira', name: 'Mira Kestrel', type: 'character', ownership: { 'pl-1': 3 }, items: [] });
}

async function beginOnGm(vow) {
  const gm = table.client('gm-1');
  const { applyBeginSession } = await gm.import('../../src/safety/sessionLifecycleDialogs.js');
  await gm.run(() => applyBeginSession({ includeGalley: false, vow }, { requesterIsGM: true, requesterId: 'gm-1' }));
  await table.drain(5000);
  await table.settle();
}

const held = (mira) => mira.items.contents.filter(i => i.name === VOW);

describe('a repeated Begin does not swear the dialog vow twice', () => {
  it('control: the first Begin swears the vow once and begins the session', async () => {
    const mira = await seat();
    await beginOnGm({ actorId: 'pc-mira', name: VOW, rank: 'dangerous' });
    expect(table.world.campaignState().sessionStartedId).toBe('sess-1');
    expect(held(mira)).toHaveLength(1);
  }, 30_000);

  it('the same Begin sent again for the begun session leaves exactly one vow', async () => {
    const mira = await seat();
    const vow = { actorId: 'pc-mira', name: VOW, rank: 'dangerous' };
    await beginOnGm(vow);
    await beginOnGm(vow);
    expect(held(mira)).toHaveLength(1);
  }, 30_000);
});
