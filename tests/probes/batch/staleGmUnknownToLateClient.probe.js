/**
 * BATCH04.1 · STALE-GM-UNKNOWN-TO-LATE-CLIENT — fifteenth bug audit probe
 *
 * Scenario: a sole-GM table. The GM's socket drops and reconnects on the same
 * page, so that page is stale (it stands down and handles no relay) and
 * announces GM_PAGE_STALE_KIND once. Player pl-1 then reloads and misses that
 * broadcast. The player presses a card button / the X-Card:
 * requestGmAction('xcard.activate').
 *
 * Correct: the player is refused honestly ({ ok:false, reason:'no-gm' }) with
 *   the "GM must be reloaded" notice, as a player who was present for the
 *   broadcast is.
 * Today:   the late page's _gmLoad has no entry for the GM, so hasActiveGM()
 *   is true; the relay is emitted and { ok:true, relayed:true } returned, the
 *   stale GM page stands down, and nobody acts and nobody is told.
 *
 * Real path: requestGmAction / hasActiveGM / gmPageCanAct (gmRelay.js,
 * gmGate.js), table.leave + table.join (a drop and reconnect), table.reload.
 */

/* global silenceConsoleErrors */
import { describe, it, expect, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';

let table;
afterEach(() => { table?.teardown(); });

async function seat() {
  table = await simulateTable({ users: [USERS.GM, USERS.P1], world: { settings: {} } });
  silenceConsoleErrors();
}

async function ask(client) {
  const relay = await client.import('../../src/multiplayer/gmRelay.js');
  return client.run(() => relay.requestGmAction('xcard.activate', {}));
}

describe('a stood-down sole GM and a player who loads after the announcement', () => {
  it('control: a player present for the stale announcement is refused with the reload notice', async () => {
    await seat();
    await table.leave('gm-1');
    await table.join('gm-1');
    await table.settle();
    const pl = table.client('pl-1');
    const out = await ask(pl);
    expect(out.ok).toBe(false);
    expect(out.reason).toBe('no-gm');
  }, 30_000);

  it('a player who reloaded after the GM page went stale is refused too, not told ok', async () => {
    await seat();
    await table.leave('gm-1');
    await table.join('gm-1');
    await table.settle();
    const fresh = await table.reload('pl-1');
    await table.settle();
    const out = await ask(fresh);
    expect(out).toMatchObject({ ok: false, reason: 'no-gm' });
  }, 30_000);
});
