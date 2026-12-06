/**
 * EXTR04.2 · PERSON-SAID-IN-FILLER-PART-WORD — fifteenth bug audit probe
 *
 * Scenario: a recorded person is named "Tam the Fence" or "Tarn of the Spire".
 * A narration that never mentions them ("The corridor was quiet, and the
 * lights hummed.") is checked with the non-exact matcher recorded people use.
 *
 * Correct: only a distinctive word of the name ("Tam", "Fence") counts as
 *   saying the person; the article/preposition words "the", "and", "of" do not.
 * Today:   personSaidIn splits the name and keeps every word of 3+ letters,
 *   so "the" is a part word and ' the ' is in nearly every narration: the
 *   person is "said", and lastSeenWith / [here] place them in every scene.
 *
 * Real path: nameMatch.js personSaidIn <- whereabouts.js nameSaidIn
 *   (lastSeenWith, hereOf, elsewhereOf), checks.js, sceneLifecycle.js.
 */
import { describe, it, expect } from 'vitest';
import { personSaidIn } from '../../../src/entities/nameMatch.js';
import { nameSaidIn } from '../../../src/factContinuity/whereabouts.js';

describe('EXTR04.2 — filler words of a name do not say the person', () => {
  it('control: a distinctive word of the name says the person; unrelated text does not', () => {
    expect(personSaidIn('Tamsin Okoro waits.', 'Tamsin Okoro')).toBe(true);
    expect(personSaidIn('Okoro waits at the dock.', 'Tamsin Okoro')).toBe(true);
    expect(personSaidIn('The corridor was quiet.', 'Tamsin Okoro')).toBe(false);
  });

  it('"Tam the Fence" is not said by narration that only says "the"', () => {
    expect(personSaidIn('The corridor was quiet.', 'Tam the Fence')).toBe(false);
  });

  it('"Tarn of the Spire" is not said by narration that only says "the"', () => {
    expect(personSaidIn('Lights hummed along the corridor.', 'Tarn of the Spire')).toBe(false);
  });

  it('the whereabouts reader (nameSaidIn) agrees', () => {
    expect(nameSaidIn('The corridor was quiet.', 'Tam the Fence')).toBe(false);
  });
});
