/**
 * NARP03.1 · DECIDE-NOW-IDS-VS-BLOCK-VOW-ENDING-MISMATCH — fifteenth bug audit probe
 *
 * Scenario: a vow plan filed with its rolls alone (no truth yet) whose vow
 * this beat's move fulfils (its id is in endingTrackIds), and whose subject
 * name does not ask "who" ("Protect the convoy").
 *
 * Correct: the beat either tells the narrator to decide-and-tell it (THIS BEAT
 *   ENDS A VOW — DECIDE IT AND TELL IT) or, failing that, the last-paragraph
 *   reminder (decideNowIds) names it. decideNowIds' own doc says it leaves out
 *   an ending vow's plan because "that one is decided and told in the narration".
 * Today:   formatUnrevealedBlock only tells a plan when vowAsksWho(name); this
 *   one is listed under DECIDE NOW as "decide but show none of it" while
 *   decideNowIds drops it for any ending vow. Nothing tells it, and the final
 *   reminder omits it.
 *
 * Real path: narratorPrompt.js formatUnrevealedBlock (line ~3478) vs decideNowIds (line ~4135).
 */
import { describe, it, expect } from 'vitest';
import { decideNowIds, formatUnrevealedBlock } from '../../../src/narration/narratorPrompt.js';

const plan = (name) => ({ id: 'p1', kind: 'vow', subject: { id: 'v1', name }, oracleSeeds: ['Fear', 'Trap'] });

function outcome(name) {
  const extras = { unrevealed: [plan(name)], endingTrackIds: ['v1'] };
  const block = formatUnrevealedBlock(extras.unrevealed, { endingSubjectIds: ['v1'] });
  return {
    listedUnderDecideNow: /^- id p1:/m.test(block),
    told: block.includes('DECIDE IT AND TELL IT') && /id p1/.test(block.split('DECIDE IT AND TELL IT')[1] ?? ''),
    reminded: decideNowIds(extras).includes('p1'),
  };
}

describe('NARP03.1 — an ending vow plan is told or reminded, never only "shown none of"', () => {
  it('control: a who-vow plan that this beat ends is decided and told', () => {
    const o = outcome('Who sold out the convoy');
    expect(o.listedUnderDecideNow).toBe(true);
    expect(o.told).toBe(true);
  });

  it('control: a non-ending vow plan is listed and reminded', () => {
    const extras = { unrevealed: [plan('Protect the convoy')], endingTrackIds: [] };
    expect(decideNowIds(extras)).toEqual(['p1']);
  });

  it('a non-who vow plan this beat ends is told or reminded', () => {
    const o = outcome('Protect the convoy');
    expect(o.listedUnderDecideNow, 'listed under DECIDE NOW (setup)').toBe(true);
    // Fails today: told false, reminded false
    expect({ told: o.told, reminded: o.reminded }.told || o.reminded).toBe(true);
  });
});
