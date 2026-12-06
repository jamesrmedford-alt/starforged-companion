/**
 * CONT01.1 · OWNSHOT-READS-ANOTHERS-SHOT — fifteenth bug audit probe
 *
 * Scenario: no fight is open (tracks.fights empty). The player types
 *   "I take cover behind the crates as the cutter strikes."
 *   (also "I brace while the cutter fires back", "I hide as they attack the hull").
 * Correct: the shot or blow is the cutter's, not the player's, so no [made]
 *   line is emitted (ownShotIn is false), as it already is for
 *   "I throw the shields up as the cutter opens fire on my berth."
 * Today:   SHOT's strike/attack/"fires back" alternatives have no subject
 *   check, so another's verb after the "I" matches; ownShotIn is true and
 *   obligationsFor tells the narration to fire the player's guns.
 *
 * Real path: obligationsFor (mode 'paced') -> shotBeforeAFight -> ownShotIn.
 */
import { describe, it, expect } from 'vitest';
import { ownShotIn, obligationsFor } from '../../../src/moves/contracts/obligations.js';

const PC = 'Mira Kestrel';
const situation = { roller: { name: PC }, tracks: { fights: [] } };

describe('another\'s shot after the player\'s "I"', () => {
  it('control: the same line with the foe\'s opens-fire form is not the player\'s shot', () => {
    expect(ownShotIn('I throw the shields up as the cutter opens fire on my berth.', PC)).toBe(false);
  });
  it('control: the player\'s own shot is read', () => {
    expect(ownShotIn('I draw my pistol and shoot.', PC)).toBe(true);
  });
  for (const line of [
    'I take cover behind the crates as the cutter strikes.',
    'I brace while the cutter fires back.',
    'I hide as they attack the hull.',
  ]) {
    it(`not own shot: ${line}`, () => {
      expect(ownShotIn(line, PC)).toBe(false);
    });
  }
  it('no [made] obligation for a foe\'s blow', () => {
    const out = obligationsFor({ mode: 'paced', line: 'I take cover behind the crates as the cutter strikes.', situation });
    const kinds = (Array.isArray(out) ? out : out?.lines ?? []).map(o => o?.kind ?? '');
    expect(JSON.stringify(out)).not.toMatch(/A shot or a blow the player's own line makes is made/);
    expect(kinds).not.toContain('made');
  });
});
