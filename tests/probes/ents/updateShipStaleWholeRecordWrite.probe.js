/* global makeTestActor */
/**
 * ENTS02.1 · UPDATESHIP-STALE-WHOLE-RECORD-WRITE — fifteenth bug audit probe
 *
 * Scenario: the command vehicle has a STARSHIP asset. A Pay the Price integrity
 * loss (changeIntegrity -> updateShip {integrity}) snapshots the ship record,
 * then awaits the asset track write. While that write is pending, the narrator
 * / `!at` writes the ship's position through updateShip and lands.
 *
 * Correct: both writes survive — the position is the new one and the integrity
 *   is the lowered one (each call writes only the fields it was given, or the
 *   calls are serialised per actor).
 * Today:   the integrity call writes the whole record back from its pre-await
 *   snapshot, so the position it held (the OLD one) overwrites the new one.
 *
 * Real path: updateShip (src/entities/ship.js), getShip; callers narrator.js
 *   position writes, index.js `!at`, changeIntegrity.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { updateShip, getShip } from '../../../src/entities/ship.js';

const MODULE_ID = 'starforged-companion';

function starshipAsset(value, gate) {
  const item = {
    id: 'asset-starship', type: 'asset', name: 'Starship',
    system: { category: 'Command Vehicle', track: { enabled: true, name: 'Integrity', max: 5, min: 0, value } },
    flags: {},
    async update(changes) {
      if (gate) await gate.promise;
      for (const [path, val] of Object.entries(changes)) {
        const parts = path.split('.');
        let target = item;
        for (let i = 0; i < parts.length - 1; i++) target = (target[parts[i]] ??= {});
        target[parts.at(-1)] = val;
      }
      return item;
    },
  };
  return item;
}

function install(gate) {
  const asset = starshipAsset(5, gate);
  const ship = makeTestActor({
    id: 'ship-1', type: 'starship', name: 'Wayfarer',
    system: { debility: { battered: false, cursed: false }, notes: '' },
    items: { contents: [asset] },
    flags: {
      [MODULE_ID]: {
        entityType: 'ship', entityId: 'ship-guid',
        ship: {
          _id: 'ship-guid', name: 'Wayfarer', integrity: 5, integrityMax: 5, integritySheetReconciled: true,
          battered: false, isCommandVehicle: true, position: { freeText: 'Old Port' },
        },
      },
    },
  });
  game.actors._set('ship-1', ship);
  game.settings._store.set(`${MODULE_ID}.campaignState`, { shipIds: ['ship-1'], characterIds: [] });
  return { ship, asset };
}

beforeEach(() => {
  game.actors._reset();
  game.settings._store.clear();
});

describe('ENTS02.1 — updateShip does not revert a concurrent write', () => {
  it('control: sequential integrity then position writes both stick', async () => {
    const { asset } = install(null);
    await updateShip('ship-1', { integrity: 3 });
    await updateShip('ship-1', { position: { freeText: 'X' } });
    expect(getShip('ship-1').position.freeText).toBe('X');
    expect(asset.system.track.value).toBe(3);
  });

  it('a position write that lands while an integrity write awaits the sheet is kept', async () => {
    let release;
    const gate = { promise: new Promise(r => { release = r; }) };
    const { asset } = install(gate);

    const p1 = updateShip('ship-1', { integrity: 3 });
    await Promise.resolve();
    // the position write does not touch the asset track, so it is not gated
    await updateShip('ship-1', { position: { freeText: 'X' } });
    expect(getShip('ship-1').position.freeText, 'position landed (setup)').toBe('X');

    release();
    await p1;
    expect(asset.system.track.value, 'the integrity landed').toBe(3);
    expect(getShip('ship-1').position.freeText).toBe('X');
  });
});
