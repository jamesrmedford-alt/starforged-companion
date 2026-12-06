/**
 * EXTR04.1 · PERSON-SAID-IN-NAME-NOT-NORMALISED — fifteenth bug audit probe
 *
 * Scenario: a person whose name carries punctuation ("Dr. Chen", "St. Elmo",
 * "Mara's Rest") is said in the narration by that very name; the text is
 * matched with exact:true for a pending draft (whereabouts.js pendingPeopleOf).
 *
 * Correct: the whole name is found in the text that says it.
 * Today:   personSaidIn turns punctuation in the TEXT into spaces ("dr chen")
 *   and drops "'s", but only lower-cases the NAME ("dr. chen"), so
 *   ' dr chen ' never includes ' dr. chen ' and the person is never placed.
 *
 * Real path: nameMatch.js personSaidIn <- whereabouts.js nameSaidIn
 *   (lastSeenWith, hereOf, elsewhereOf), checks.js, sceneLifecycle.js.
 */
import { describe, it, expect } from 'vitest';
import { personSaidIn } from '../../../src/entities/nameMatch.js';
import { nameSaidIn } from '../../../src/factContinuity/whereabouts.js';

describe('EXTR04.1 — a punctuated person name is found by its whole name', () => {
  it('control: a plain name is found whole, exact mode', () => {
    expect(personSaidIn('Tamsin Okoro waits at the med bay.', 'Tamsin Okoro', { exact: true })).toBe(true);
    expect(personSaidIn('Nobody waits at the med bay.', 'Tamsin Okoro', { exact: true })).toBe(false);
  });

  it('"Dr. Chen" is found in narration that says "Dr. Chen" (exact)', () => {
    expect(personSaidIn('Dr. Chen waits at the med bay.', 'Dr. Chen', { exact: true })).toBe(true);
  });

  it('"Mara\'s Rest" is found in narration that says it (exact)', () => {
    expect(personSaidIn("Mara's Rest stood dark.", "Mara's Rest", { exact: true })).toBe(true);
  });

  it('whereabouts nameSaidIn finds "St. Elmo" for a pending draft (exact)', () => {
    expect(nameSaidIn('St. Elmo steps out of the airlock.', 'St. Elmo', { exact: true })).toBe(true);
  });
});
