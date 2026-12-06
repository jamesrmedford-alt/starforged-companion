/**
 * SKEL02.3 · SAMEQUESTION-SUBSTRING-MERGES-DISTINCT-MYSTERIES — fifteenth bug audit probe
 *
 * Scenario: a scene already holds the mystery "Who is she hiding from?". The
 * sidecar poses a new open question "Who is she?". (Likewise "Who is she?"
 * against "Who is Shelby?", a character prefix that is not a word.)
 *
 * Correct: different questions are different mysteries, so the new one is
 *   filed (secrets.js applyPlanSideData) and resolves to its own plan
 *   (oracleConsult.js).
 * Today:   sameQuestion tests raw character substrings of the joined words,
 *   so a short question "is the same" as any longer one that contains it,
 *   and even a word prefix ("who is she" inside "who is shelby").
 *
 * Real path: sameQuestion (skeletons.js) called from secrets.js
 * applyPlanSideData's open-question loop and oracleConsult.js plan lookup.
 */
import { describe, it, expect } from 'vitest';
import { sameQuestion } from '../../../src/world/skeletons.js';

describe('sameQuestion', () => {
  it('control: the same question worded alike is the same; unrelated ones are not', () => {
    expect(sameQuestion('Which name are we here to meet?', 'which name are we here to meet')).toBe(true);
    expect(sameQuestion('Which name?', 'Who sent the escort?')).toBe(false);
  });

  it('a short question is not the same as a longer, different one that contains it', () => {
    expect(sameQuestion('Who is she?', 'Who is she hiding from?')).toBe(false);
  });

  it('a substring that does not fall on word boundaries is not a match', () => {
    expect(sameQuestion('Who is she?', 'Who is Shelby?')).toBe(false);
  });
});
