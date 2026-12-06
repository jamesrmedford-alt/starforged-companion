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
import { personSaidIn } from '../../src/entities/nameMatch.js';
import { nameSaidIn } from '../../src/factContinuity/whereabouts.js';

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

describe('AD01 — the words of a name that are the person\'s (nameMatch.js)', () => {
  it('prose: the title a name leads with does not say the person; a bare-title name keeps its title', async () => {
    const { personSaidIn: said } = await import('../../src/entities/nameMatch.js');
    expect(said('The captain nodded once.', 'Captain Reyes')).toBe(false);
    expect(said('Reyes nodded once.', 'Captain Reyes')).toBe(true);
    expect(said('Dr. Chen looked up.', 'Dr. Chen')).toBe(true);
    expect(said('The captain nodded once.', 'the Captain')).toBe(true);
    expect(said('The Warden waits at the lock.', 'Warden of the Gate')).toBe(true);
    expect(said('Okoro\'s stall is shuttered.', 'Tamsin Okoro')).toBe(true);
    expect(said('The station clerk waved.', 'Station Clerk', { exact: true })).toBe(true);
    expect(said('A clerk waved.', 'Station Clerk', { exact: true })).toBe(false);
  });

  it('a label: names the person by their whole name or part of it, never by a word another name shares', async () => {
    const { personNamedBy } = await import('../../src/entities/nameMatch.js');
    expect(personNamedBy('Tamsin', 'Tamsin Okoro')).toBe(true);
    expect(personNamedBy('Okoro', 'Tamsin Okoro')).toBe(true);
    expect(personNamedBy('Tamsin Okoro (she/her)', 'Tamsin Okoro')).toBe(true);
    expect(personNamedBy('Tamsin Okoro', 'Tamsin')).toBe(true);
    expect(personNamedBy('the clerk', 'Dock Clerk')).toBe(true);
    expect(personNamedBy('Mira Kestrel', 'Ilse Kestrel')).toBe(false);
    expect(personNamedBy('Tamsin Vey', 'Tamsin Okoro')).toBe(false);
    expect(personNamedBy('Captain Vance', 'Captain Reyes')).toBe(false);
    expect(personNamedBy('the Captain', 'Captain Reyes')).toBe(false);
    expect(personNamedBy('Captain Reyes', 'Captain Reyes')).toBe(true);
    expect(personNamedBy('Reyes', 'Captain Reyes')).toBe(true);
    expect(personNamedBy("Tamsin's bodyguard", 'Tamsin Okoro')).toBe(false);
    expect(personNamedBy('customs clerk', 'Dock Clerk')).toBe(false);
    expect(personNamedBy('', 'Tamsin Okoro')).toBe(false);
    // A person not yet on record: the whole name only.
    expect(personNamedBy('Station Clerk (they/them)', 'Station Clerk', { exact: true })).toBe(true);
    expect(personNamedBy('the clerk', 'Station Clerk', { exact: true })).toBe(false);
  });
});
