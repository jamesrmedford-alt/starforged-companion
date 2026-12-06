/**
 * SKEL02.2 · WHO-VOW-RELATIVE-PRONOUN-FALSE-POSITIVE — fifteenth bug audit probe
 *
 * Scenario: a player swears "Protect the miners who work Kessan Deep" or
 * "Escort the pilgrim whose ship was lost". The "who"/"whose" is a relative
 * pronoun; the vow asks nothing hidden.
 *
 * Correct: vowAsksWho is false and whoVowPlan is false, so the oath gets its
 *   ordinary plan request. Only an interrogative vow ("Find who...", "Learn
 *   whose...") is a who-vow.
 * Today:   vowAsksWho tests /\b(?:who|whom|whose)\b/ over the whole name, so
 *   any vow containing the word is a who-vow: its oath plan is skipped
 *   (narrator.js narrateAndPostVowSwearing) and deferred to the first
 *   milestone, and its truth is held to naming a person.
 *
 * Real path: tellingWords.vowAsksWho <- skeletons.whoVowPlan <- narrator.js
 *   (oath, buildNarratorExtras) and secrets.js.
 */
import { describe, it, expect } from 'vitest';
import { vowAsksWho } from '../../../src/world/tellingWords.js';
import { whoVowPlan } from '../../../src/world/skeletons.js';

const plan = (name) => ({ kind: 'vow', subject: { name } });

describe('who-vow detection ignores relative pronouns', () => {
  it('control: an interrogative vow is a who-vow', () => {
    expect(vowAsksWho('Find who is raiding the Cinder Expanse lanes')).toBe(true);
    expect(whoVowPlan(plan('Learn whose hand signed the tasking'))).toBe(true);
  });

  it('control: a vow with no who-word is not', () => {
    expect(vowAsksWho('Protect the miners of Kessan Deep')).toBe(false);
  });

  it('vowAsksWho is false for a relative "who"', () => {
    expect(vowAsksWho('Protect the miners who work Kessan Deep')).toBe(false);
  });

  it('whoVowPlan is false for a relative "whose"', () => {
    expect(whoVowPlan(plan('Escort the pilgrim whose ship was lost'))).toBe(false);
  });
});
