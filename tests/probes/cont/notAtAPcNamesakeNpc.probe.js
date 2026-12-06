/**
 * CONT03.1 · NOT-AT-A-PC-FIRSTNAME-NPC — fifteenth bug audit probe
 *
 * Scenario: PCs 'Rhea Cole' (roller) and 'Jon Voss'. The table has a recorded
 * NPC card 'Marta Voss' (hostId npc1). The player Compels / Makes a Connection
 * with Voss: the reading names the target 'Voss' AND carries the NPC
 * card's id (moveTargetId = npc1).
 *
 * Correct: the card's id decides before any name guess; the target is an NPC,
 *   so the gate passes (ok: true).
 * Today:   NOT_AT_A_PC runs byName over the other PCs first; the whole-word
 *   rung matches 'Jon Voss', so it refuses, hard, 'the line is spoken to a
 *   fellow player character' - even a GM override cannot roll it.
 *
 * Real path: movePipeline.gateReadingOf (target + targetId) -> checkMove ->
 *   contracts/predicates.js NOT_AT_A_PC.
 */
import { describe, it, expect } from 'vitest';
import { checkMove } from '../../../src/moves/contracts/gate.js';

const situation = () => ({
  roller: { actorId: 'a', name: 'Rhea Cole', connections: [], vows: [] },
  party: [{ actorId: 'b', name: 'Jon Voss', connections: [], vows: [] }],
  people: [{ name: 'Marta Voss', hostId: 'npc1' }],
  tracks: { fights: [] },
  table: { pcCount: 2 },
});

describe('NOT_AT_A_PC with a PC namesake of an NPC card', () => {
  it('control: a target with no overlap with any PC passes', () => {
    const v = checkMove('compel', situation(), { target: 'Marta Voss', targetId: 'npc1', line: '' }, { stage: 'roll' });
    expect(v.ok).toBe(true);
  });

  it('control: a target that is the fellow PC by id is refused', () => {
    const v = checkMove('compel', situation(), { target: 'Jon Voss', targetId: 'b', line: '' }, { stage: 'roll' });
    expect(v).toMatchObject({ ok: false, code: 'not-at-a-pc' });
  });

  it("Compel on NPC card npc1 named 'Voss' is not refused as a PC", () => {
    const v = checkMove('compel', situation(), { target: 'Voss', targetId: 'npc1', line: '' }, { stage: 'roll' });
    expect(v.ok).toBe(true);
  });

  it("Make a Connection with NPC card npc1 named 'Voss' is not refused as a PC", () => {
    const v = checkMove('make_a_connection', situation(), { target: 'Voss', targetId: 'npc1', line: '' }, { stage: 'roll' });
    expect(v.ok).toBe(true);
  });
});
