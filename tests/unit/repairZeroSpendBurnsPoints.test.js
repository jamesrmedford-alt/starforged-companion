/* global makeTestActor */
/**
 * CONT05.1 · REPAIR-ZERO-SPEND-BURNS-POINTS — fifteenth bug audit probe
 *
 * Scenario: a player rolls Repair (strong hit); the card offers "Spend repair
 * points". They press it and Apply with every spend field at 0 (the dialog's
 * default), or allocate only +integrity while the ship is battered (the spend
 * cannot land). Nothing was repaired.
 *
 * Correct: the roll's points are not spent, so the card is not stamped
 *   repairSpent and its button stays usable to try again.
 * Today:   applyRepairSpends posts "No spends allocated." / "integrity not
 *   raised" and still calls stampRepairSpent, returning applied:true: the
 *   button becomes "Repair points spent" and the roll's points are gone.
 *
 * Real path: index.js wireRepairSpendButton -> openRepairDialog ->
 *   requestGmAction('repair.apply') -> applyRepairSpends -> stampRepairSpent.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { applyRepairSpends } from '../../src/moves/repair.js';

const MODULE_ID = 'starforged-companion';
const GM_CTX = { requesterId: 'gm-1', requester: { id: 'gm-1', isGM: true }, requesterIsGM: true, local: true };
const NONE = { integrity: 0, clear_battered: 0, companion_health: 0, fix_module: 0, other_device: 0, other_device_cx: 0 };

let updates, savedMessages;
function installCard() {
  updates = [];
  const card = {
    id: 'card-1',
    flags: { [MODULE_ID]: { repairPoints: { outcome: 'strong' } } },
    update: async (changes) => { updates.push(changes); return card; },
  };
  game.messages = { get: (id) => (id === 'card-1' ? card : undefined) };
}
function installShip({ integrity = 2, battered = false } = {}) {
  const ship = makeTestActor({
    id: 'ship-1', type: 'starship', name: 'Wayfarer',
    system: { debility: { battered } },
    flags: { [MODULE_ID]: { entityType: 'ship',
      ship: { _id: 'ship-guid', name: 'Wayfarer', integrity, integrityMax: 5, battered, isCommandVehicle: true } } },
  });
  game.actors._set('ship-1', ship);
  game.settings._store.set(`${MODULE_ID}.campaignState`, { shipIds: ['ship-1'], characterIds: [] });
}
const payload = (spends) => ({ situation: 'field', outcome: 'strong', earned: 3, extra: 0,
  spends: { ...NONE, ...spends }, actorId: null, sourceMessageId: 'card-1' });
const stamped = () => updates.some(u => u[`flags.${MODULE_ID}.repairSpent`] === true);

beforeEach(() => {
  savedMessages = game.messages;
  game.actors._reset();
  game.settings._store.clear();
  ChatMessage._reset();
  installCard();
});

describe('CONT05.1 — a Repair card is stamped spent only when something was spent', () => {
  it('control: a spend that lands (+1 integrity) stamps the card spent', async () => {
    installShip({ integrity: 2 });
    const res = await applyRepairSpends(payload({ integrity: 1 }), GM_CTX);
    expect(res).toEqual({ applied: true });
    expect(stamped()).toBe(true);
  });

  it('nothing allocated: the card is not stamped spent', async () => {
    installShip({ integrity: 2 });
    await applyRepairSpends(payload({}), GM_CTX);
    expect(ChatMessage._created.at(-1).content, 'setup: card said nothing was spent').toContain('Nothing was spent');
    expect(stamped()).toBe(false);
  });

  it('a trade with nothing allocated: no supply is asked for and the card is not stamped spent', async () => {
    installShip({ integrity: 2 });
    // No payer is named: a payment tried would answer "unpaid".
    const res = await applyRepairSpends({ ...payload({}), extra: 3 }, GM_CTX);
    expect(res).toEqual({ applied: false, reason: 'nothing' });
    expect(ChatMessage._created.at(-1).content).toContain('Nothing was spent');
    expect(stamped()).toBe(false);
  });

  it('only +integrity on a battered ship (cannot land): the card is not stamped spent', async () => {
    installShip({ integrity: 1, battered: true });
    await applyRepairSpends(payload({ integrity: 2 }), GM_CTX);
    expect(ChatMessage._created.at(-1).content, 'setup: integrity not raised').toMatch(/integrity not raised/);
    expect(stamped()).toBe(false);
  });
});
