/**
 * ENTS04.1 · SHIP-HISTORY-TRAILING-NUMBER-NAME — fifteenth bug audit probe
 *
 * Scenario: a tracked starship is named "Kestrel 7". The player types
 * `!ship history Kestrel 7`.
 *
 * Correct: the whole tail is tried as a ship name when the stripped target
 *   resolves to nothing; the actor resolves and beats defaults to 3.
 * Today:   the trailing-number regex takes 7 as the beat count, the target
 *   becomes "Kestrel", no ship matches, and the player gets an error.
 *
 * Real path: parseShipHistoryCommand -> parseShipCommand -> resolveShipActor
 *   (handleShipHistoryCommand calls it, src/entities/shipEnvision.js).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { parseShipHistoryCommand } from '../../../src/entities/shipEnvision.js';

const MODULE_ID = 'starforged-companion';

function addShip(name, id) {
  const actor = global.makeTestActor({
    type: 'starship', name,
    flags: { [MODULE_ID]: { ship: { _id: id, name }, entityType: 'ship', entityId: id } },
  });
  global.game.actors._set(actor.id, actor);
  return actor;
}

beforeEach(() => { global.game.actors._reset(); });

describe('!ship history with a ship name ending in a number', () => {
  it('control: a plain name plus a beat count resolves the ship', () => {
    const solo = addShip('Solo', 'a');
    const other = addShip('Other', 'b');
    const out = parseShipHistoryCommand('!ship history Solo 5', { shipIds: [solo.id, other.id] });
    expect(out.actor?.id).toBe(solo.id);
    expect(out.beats).toBe(5);
  });

  it('control: a name ending in a number resolves when a beat count follows', () => {
    const k = addShip('Kestrel 7', 'a');
    const other = addShip('Other', 'b');
    const out = parseShipHistoryCommand('!ship history Kestrel 7 4', { shipIds: [k.id, other.id] });
    expect(out.actor?.id).toBe(k.id);
    expect(out.beats).toBe(4);
  });

  it('finding: "!ship history Kestrel 7" addresses the ship named "Kestrel 7"', () => {
    const k = addShip('Kestrel 7', 'a');
    const other = addShip('Other', 'b');
    const out = parseShipHistoryCommand('!ship history Kestrel 7', { shipIds: [k.id, other.id] });
    expect(out.error).toBeUndefined();
    expect(out.actor?.id).toBe(k.id);
    expect(out.beats).toBe(3);
  });
});
