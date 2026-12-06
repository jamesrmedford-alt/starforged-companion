/* global makeTestActor */
/**
 * CONT05.2 · REPAIR-DOUBLE-APPLY-NO-SPENT-CHECK — fifteenth bug audit probe
 *
 * Scenario: a Repair card (flags.repairPoints) whose points were already spent
 * (the GM stamped it repairSpent). A second "repair.apply" naming the same
 * sourceMessageId arrives (a double click, or a second client whose dialog was
 * opened before the first Apply landed; the click-time guard in index.js only
 * reads repairSpent at click time).
 *
 * Correct: the GM-side handler refuses a card that is already spent: nothing
 * is applied, integrity is unchanged, no second card is posted.
 * Today:   applyRepairSpends never reads repairSpent; it re-derives earned
 *   from the payload and applies the spends again (+integrity again).
 *
 * Real path: index.js wireRepairSpendButton click -> openRepairDialog ->
 * requestGmAction("repair.apply") -> gmRelay GM_ACTIONS -> applyRepairSpends.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { applyRepairSpends } from '../../../src/moves/repair.js';
import { getShip } from '../../../src/entities/ship.js';

const MODULE_ID = 'starforged-companion';
const GM_CTX = { requesterId: 'gm-1', requester: { id: 'gm-1', isGM: true }, requesterIsGM: true, local: true };

function installShip(integrity) {
  const ship = makeTestActor({
    id: 'ship-1', type: 'starship', name: 'Wayfarer',
    system: { debility: { battered: false } },
    flags: { [MODULE_ID]: { entityType: 'ship',
      ship: { _id: 'ship-guid', name: 'Wayfarer', integrity, integrityMax: 5, battered: false, isCommandVehicle: true } } },
  });
  game.actors._set('ship-1', ship);
  game.settings._store.set(`${MODULE_ID}.campaignState`, { shipIds: ['ship-1'], characterIds: [] });
}

function installCard(flagsExtra = {}) {
  const card = {
    id: 'card-1',
    flags: { [MODULE_ID]: { repairPoints: { outcome: 'strong' }, ...flagsExtra } },
    async update(data) {
      if (data[`flags.${MODULE_ID}.repairSpent`]) this.flags[MODULE_ID].repairSpent = true;
      return this;
    },
  };
  game.messages = { get: (id) => (id === 'card-1' ? card : undefined) };
  return card;
}

const payload = () => ({
  situation: 'field', outcome: 'strong', earned: 3, extra: 0,
  spends: { integrity: 1, clear_battered: 0, companion_health: 0, fix_module: 0, other_device: 0, other_device_cx: 0 },
  actorId: null, sourceMessageId: 'card-1',
});

describe('REPAIR-DOUBLE-APPLY — a spent Repair card cannot be spent again', () => {
  beforeEach(() => {
    game.actors._reset();
    game.settings._store.clear();
    ChatMessage._reset();
  });

  it('control: an unspent card applies once and is stamped spent', async () => {
    installShip(2);
    const card = installCard();
    const r = await applyRepairSpends(payload(), GM_CTX);
    expect(r.applied).toBe(true);
    expect(getShip('ship-1').integrity).toBe(3);
    expect(card.flags[MODULE_ID].repairSpent).toBe(true);
  });

  it('a second apply for the same card is refused (integrity not raised twice)', async () => {
    installShip(2);
    installCard();
    await applyRepairSpends(payload(), GM_CTX);
    const second = await applyRepairSpends(payload(), GM_CTX);
    expect(second.applied).toBe(false);
    expect(getShip('ship-1').integrity).toBe(3);
  });
});
