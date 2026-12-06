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
import { ownShotIn, obligationsFor } from '../../src/moves/contracts/obligations.js';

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

describe('AD03 — the parts of a clause that are still the player\'s', () => {
  it.each([
    'I duck behind the crates, line up the cutter and fire back.',
    'I use the crate as cover and fire back.',
    'I hold until she turns, then I open fire.',
    'I run for the turret while firing at the cutter.',
    'I brace as we return fire.',
    'I drop low, my pistol firing at the hatch.',
    'Mira waits as Mira fires back.',
    // A verb joined on after another's clause, in a form only "I" takes (the fix's own review).
    'I wait until the cutter drifts close and attack.',
    'I wait until the cutter drifts close then I attack.',
    'I wait until the cutter drifts close, then attack.',
    'I slip past as Kestrel turns and strike from behind.',
    'I hail them and Kael and I open fire.',
    'I steady myself and then quickly fire.',
    // A clause the line waits out: what is joined on after it is the player's again.
    'I wait until the guards drift close and attack.',
    'I wait until the lights go out and attack.',
    'I wait until the doors open and fire.',
    "I wait until the cutter's guns go quiet and fire.",
    // One other, past whose it is.
    "I hide as the guard's back is turned and attack.",
    // Fire returned is the one fired on's.
    'I take cover as the pirates shoot and return fire.',
    // A thing joined on is no one's clause.
    'I grab the rifle and the grenades and fire at the cutter.',
    "I draw my pistol and the guard's keys and shoot the lock.",
    'I grab my rifle and two grenades and fire.',
  ])('own shot: %s', (line) => { expect(ownShotIn(line, PC)).toBe(true); });

  it.each([
    'I dive behind the crates, the cutter firing on my berth.',
    'I keep my head down when Vance attacks the guard.',
    'I wait, and the raider opens fire on the dock.',
    'I hold the line before their gunners shoot.',
    // "and" joins another's doing on as a comma does.
    'I move in and the cutter strikes.',
    'I take cover as the cutter closes and fires.',
    'I duck as the raiders close in and attack.',
    'I duck before the cutter can turn and fire.',
    'I patch the hull but fire control is down.',
    'I duck and two raiders shoot at the door.',
    'I step back and one of them shoots at the door.',
    'I duck and nobody shoots.',
    'I wait until the guard drifts close and attacks.',
    'I run until the drones stop shooting.',
  ])('another\'s shot: %s', (line) => { expect(ownShotIn(line, PC)).toBe(false); });
});
