/**
 * LEAD-01 · STORY-PEOPLE-ROLE-REGEX-UNESCAPED — fifteenth bug audit probe
 *
 * Scenario: the detector drafts a person whose name carries a bracket — a
 * role with a gloss ("Dockmaster (Bleakhold ring)"), a stray bracket
 * ("Rook) Vance"). The words are tested in order and the test stops at the
 * first that is not in the description, so the bracketed word is reached
 * when it is first or when every word before it is in the description — a
 * role, which is what this test exists to read. The draft has no reading of whether its narration named it
 * (`named` absent: a card from before issue #404's reading, a person offered
 * by hand, or a name read only at the start of a sentence), so storyPeople
 * reads it by its words (namedByRole).
 *
 * Correct: namedByRole answers true or false for any name; storyPeople lists
 *   every pending person as a draft or as not-a-name.
 * Today:   namedByRole builds one RegExp per word from the raw word
 *   (storyPeople.js:70 — no escape): "(the" is an unterminated group,
 *   the constructor throws, and storyPeople's try/catch abandons the loop —
 *   that person and every pending person after them in the list are in
 *   neither `drafts` nor `notNames`, with a console.debug line only.
 *
 * Real path: storyPeople.js namedByRole (called by storyPeople for every
 * pending draft with no `named` reading), read by the who-vow's culprit offer
 * and the reveal checks (narrator.js, secrets.js).
 */

import { describe, it, expect } from 'vitest';
import { namedByRole } from '../../../src/world/storyPeople.js';

describe('LEAD-01 — the role test reads any name', () => {
  it('a role with a bracketed gloss is read as a role, not thrown on', () => {
    let read;
    expect(() => { read = namedByRole('Dockmaster (Bleakhold ring)', 'The dockmaster of the Bleakhold ring.'); }).not.toThrow();
    expect(read).toBe(true);
  });

  it('a name ending in a stray bracket is read, not thrown on', () => {
    expect(() => namedByRole('Rook) Vance', 'A pilot who flies the Bleakhold run.')).not.toThrow();
  });


  it('control: a role named by its description is still a role', () => {
    expect(namedByRole('Foreman', 'A foreman on the freighter Cinder Wren.')).toBe(true);
  });

  it('control: a given name is not a role', () => {
    expect(namedByRole('Tamsin Vey', 'A broker on Bleakhold who deals in lane charts.')).toBe(false);
  });
});
