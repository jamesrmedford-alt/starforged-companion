/**
 * CONT01.2 · STATE-NAMEDIN-GENERIC-WORD — fifteenth bug audit probe
 *
 * Scenario: the roller has an unbonded connection named "The Broker". The
 * player's line ("I check the cargo manifest.") names nobody.
 *
 * Correct: no [state] line about The Broker; only a connection the line, the
 *   target or the cast actually names is touched.
 * Today:   namedIn splits "the broker" into ["the broker","the","broker"] and
 *   matches " the " in the line, so [state] says "The Broker is Mira's
 *   connection, not a bond: no bond is forged."
 *
 * Real path: obligationsFor (paced mode) -> stateFacts -> namedIn.
 */
import { describe, it, expect } from 'vitest';
import { obligationsFor } from '../../../src/moves/contracts/obligations.js';

const situation = (name) => ({
  roller: { name: 'Mira', connections: [{ name, bonded: false, ticks: 0 }] },
  tracks: { fights: [{}] },
});
const stateLines = (line, name) =>
  obligationsFor({ mode: 'paced', line, situation: situation(name) }).filter(o => o.kind === 'state');

describe('CONT01.2 state namedIn', () => {
  it('a line that names nobody touches no connection called "The Broker"', () => {
    expect(stateLines('I check the cargo manifest.', 'The Broker')).toEqual([]);
  });
  it('a line that names nobody touches no connection called "Old Vey"', () => {
    expect(stateLines('I check the old cargo manifest.', 'Old Vey')).toEqual([]);
  });
  it('control: a line naming the connection touches it', () => {
    const r = stateLines('I ask Broker about the cargo.', 'The Broker');
    expect(r.length).toBe(1);
    expect(r[0].text).toContain('The Broker');
  });
  it('control: unrelated name is not touched', () => {
    expect(stateLines('I check the cargo manifest.', 'Captain Rho')).toEqual([]);
  });
});
