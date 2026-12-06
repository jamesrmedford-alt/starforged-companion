/* global makeTestActor */
/**
 * FIX05.1 · REPAIR-CARD-SPEND-NOT-IDEMPOTENT — fifteenth bug audit probe
 *
 * Scenario: a strong-hit Repair card (flags.repairPoints) carries the "Spend
 * repair points" button. Two clients (or one player twice) open the dialog
 * before either Apply lands; each Apply sends repair.apply with the same
 * sourceMessageId. The click-time guard in index.js only reads repairSpent
 * when the button is pressed.
 *
 * Correct: the second apply for a card already stamped repairSpent is refused
 *   ({ applied: false }), integrity rises once (+2) and one Repair card posts,
 *   as applyMilestonePick is idempotent per card.
 * Today:   applyRepairSpends never reads card.flags.repairSpent; it re-derives
 *   the points from the payload and applies the spends again (+4 integrity,
 *   two Repair cards).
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
      ship: { _id: 'ship-guid', name: 'Wayfarer', integrity, integrityMax: 10, battered: false, isCommandVehicle: true } } },
  });
  game.actors._set('ship-1', ship);
  game.settings._store.set(`${MODULE_ID}.campaignState`, { shipIds: ['ship-1'], characterIds: [] });
}

function installCard() {
  const card = {
    id: 'card-1',
    flags: { [MODULE_ID]: { repairPoints: { outcome: 'strong' } } },
    async update(data) {
      if (data[`flags.${MODULE_ID}.repairSpent`]) this.flags[MODULE_ID].repairSpent = true;
      return this;
    },
  };
  game.messages = { get: (id) => (id === 'card-1' ? card : undefined) };
  return card;
}

const payload = () => ({
  situation: 'facility', outcome: 'strong', earned: 5, extra: 0,
  spends: { integrity: 2, clear_battered: 0, companion_health: 0, fix_module: 0, other_device: 0, other_device_cx: 0 },
  actorId: null, sourceMessageId: 'card-1',
});

describe('REPAIR-CARD-SPEND-NOT-IDEMPOTENT — one Repair roll spends its points once', () => {
  beforeEach(() => {
    game.actors._reset();
    game.settings._store.clear();
    ChatMessage._reset();
  });

  it('control: a first apply raises integrity by the spend and stamps the card', async () => {
    installShip(3);
    const card = installCard();
    const r = await applyRepairSpends(payload(), GM_CTX);
    expect(r.applied).toBe(true);
    expect(getShip('ship-1').integrity).toBe(5);
    expect(card.flags[MODULE_ID].repairSpent).toBe(true);
  });

  it('a second apply naming the same card is refused and integrity rises only +2', async () => {
    installShip(3);
    installCard();
    await applyRepairSpends(payload(), GM_CTX);
    const second = await applyRepairSpends(payload(), GM_CTX);
    // Fails today: integrity 7 (+4), second.applied true.
    expect({ applied: second.applied, integrity: getShip('ship-1').integrity }).toEqual({ applied: false, integrity: 5 });
  });
});
