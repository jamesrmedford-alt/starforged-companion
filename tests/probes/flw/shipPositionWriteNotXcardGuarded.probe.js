/* global makeTestActor */
/**
 * FLW23.1 · SHIP-POSITION-WRITE-NOT-XCARD-GUARDED — fifteenth bug audit probe
 *
 * Scenario: a move narration's sidecar carries a ship/position change to
 * Krell's Den. applySidecarSideData fires applyShipPositionChanges without
 * awaiting it; its write (updateShip) is still in flight when the X-Card is
 * played on that narration and finishXCardRemoval calls
 * restoreShipPositionAfterXCard. The record carries no narrationId yet, so
 * the restore finds nothing to undo and returns false. Then the write lands.
 *
 * Correct: the removed narration's destination does not stay as SHIP POSITION
 *   (the write is refused, or undone once it lands).
 * Today:   the write lands stamped with the removed narrationId and nothing
 *   re-runs the restore: the ship stays at Krell's Den.
 *
 * Real path: applyNarratorSidecar -> applySidecarSideData ->
 * applyShipPositionChanges (narrator.js, fire-and-forget) vs
 * restoreShipPositionAfterXCard (safety.js finishXCardRemoval).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { restoreShipPositionAfterXCard } from '../../../src/narration/narrator.js';
import { applyAsTheTable } from '../../helpers/tableFacts.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;
const stored = () => game.settings.get(MODULE_ID, 'campaignState');
const shipActor = () => game.actors.get('actor-ship');
const shipPosition = () => shipActor().flags[MODULE_ID].ship.position;

function settlement(id, name) {
  game.actors._set(id, makeTestActor({
    id, name, type: 'location',
    flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } },
  }));
}

/** Hold the ship actor's next write on a gate (a stub of Foundry's async document write). */
function gateShipWrites() {
  const actor = shipActor();
  let release; const gate = new Promise(r => { release = r; });
  let reached; const reachedP = new Promise(r => { reached = r; });
  let armed = true;
  for (const name of ['setFlag', 'update']) {
    const orig = actor[name].bind(actor);
    actor[name] = async (...args) => {
      if (armed) { armed = false; reached(); await gate; }
      return orig(...args);
    };
  }
  return { release, reachedP };
}

beforeEach(() => {
  ChatMessage._reset();
  game.settings._store.clear();
  game.actors._reset();
  global.game.messages = { contents: [] };
  global.game.users = Object.assign([{ id: 'gm-1', isGM: true, active: true }], {
    get: (id) => (id === 'gm-1' ? { id: 'gm-1', isGM: true, active: true } : null),
  });
  global.game.user = global.game.users[0];
  settlement('act-first', 'Firstlight');
  settlement('act-krell', "Krell's Den");
  game.actors._set('actor-ship', makeTestActor({
    id: 'actor-ship', type: 'starship', name: 'Wayfinder',
    flags: { [MODULE_ID]: { entityType: 'ship', ship: {
      _id: 'rec-ship', name: 'Wayfinder', isCommandVehicle: true,
      position: { nearestSettlementId: 'act-first', nearestPlanetId: null, sectorId: null, freeText: '', updatedBy: 'at_command' },
    } } },
  }));
  game.settings._store.set(KEY, {
    currentSessionId: 'sess-7', sessionNumber: 3, currentSceneId: 'sc-1',
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-1' }, sceneFrame: null,
    shipIds: ['actor-ship'], settlementIds: ['act-first', 'act-krell'],
    xCardActive: false, xCardPlays: 0,
  });
});

const RAW = `The Wayfinder noses into Krell's Den.\n\`\`\`json\n${JSON.stringify({
  newTruths: [],
  stateChanges: [{ subject: 'ship', attribute: 'position', value: "Krell's Den", from: 'line' }],
})}\n\`\`\``;

describe('the ship-position write of a narration the X-Card removes', () => {
  it('control: X-Card after the write landed puts the ship back at Firstlight', async () => {
    applyAsTheTable(RAW, stored(), { narrationId: 'nar-krell', mode: 'move_resolution' });
    await vi.waitFor(() => expect(shipPosition().nearestSettlementId).toBe('act-krell'));
    game.settings._store.set(KEY, { ...stored(), xCardedNarrationIds: ['nar-krell'] });
    expect(await restoreShipPositionAfterXCard(['nar-krell'], stored())).toBe(true);
    expect(shipPosition().nearestSettlementId).toBe('act-first');
  });

  it('X-Card landing while the write is in flight does not leave the removed destination', async () => {
    const { release, reachedP } = gateShipWrites();
    applyAsTheTable(RAW, stored(), { narrationId: 'nar-krell', mode: 'move_resolution' });
    await Promise.race([reachedP, new Promise(r => setTimeout(r, 200))]);
    // The X-Card finish runs now: the record is not stamped yet.
    game.settings._store.set(KEY, { ...stored(), xCardedNarrationIds: ['nar-krell'] });
    await restoreShipPositionAfterXCard(['nar-krell'], stored());
    release();
    await new Promise(r => setTimeout(r, 100));
    expect(shipPosition().nearestSettlementId).not.toBe('act-krell');
    expect(shipPosition().nearestSettlementId).toBe('act-first');
  });
});
