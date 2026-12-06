/**
 * CONT02.1 · UNSAID-QUOTE-SPLIT-BEFORE-BLANK — fifteenth bug audit probe
 *
 * Scenario: a move pressed on a card carries an [unsaid] line. The narrator
 * writes an NPC's quote of two sentences: "Don't lie to me. You tell me
 * nothing," Vance says.
 *
 * Correct: no violation. The speaker is Vance; the doc comment says quoted
 *   speech is blanked before the told reading so an NPC's speech is not read
 *   as the PC's.
 * Today:   unsaidViolations splits into sentences first, so the quote is cut
 *   at "me." and the second piece `You tell me nothing," Vance says.` has an
 *   unbalanced quote that the blanking regex cannot pair. SPEECH_TOLD matches
 *   "You tell" and an [unsaid] violation is returned (certain, so re-asked).
 *
 * Real path: narrateKeepingObligations -> codeChecks -> certainViolations ->
 *   CERTAIN_CHECKS.unsaid -> unsaidViolations.
 */
import { describe, it, expect } from 'vitest';
import { unsaidViolations, certainViolations } from '../../../src/moves/contracts/checks.js';

describe('CONT02.1 — a multi-sentence NPC quote is not the character speaking', () => {
  it('control: a one-sentence quote of "You tell me" by an NPC is no violation', () => {
    expect(unsaidViolations('"You tell me nothing," Vance says.')).toEqual([]);
  });

  it('control: certainViolations flags the character speaking on an [unsaid] line', () => {
    expect(certainViolations('You tell Tamsin plainly that the vault is open.', [{ kind: 'unsaid' }]).map(x => x.tag)).toContain('unsaid');
  });

  it('control: the character speaking is still caught', () => {
    expect(unsaidViolations('You tell Tamsin plainly that the vault is open.')).toHaveLength(1);
  });

  it('a two-sentence quote by an NPC containing "You tell" is no violation', () => {
    expect(unsaidViolations('"Don\'t lie to me. You tell me nothing," Vance says.')).toEqual([]);
  });

  it('certainViolations does not mark the narration broken for it', () => {
    const v = certainViolations('"Don\'t lie to me. You tell me nothing," Vance says.', [{ kind: 'unsaid' }]);
    expect(v.map(x => x.tag)).not.toContain('unsaid');
  });
});
