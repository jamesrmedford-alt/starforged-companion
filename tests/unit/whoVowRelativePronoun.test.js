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
import { vowAsksWho } from '../../src/world/tellingWords.js';
import { whoVowPlan } from '../../src/world/skeletons.js';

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

describe('AD05 — which "who" asks who', () => {
  it.each([
    'Who killed Mara Voss?',
    'Find out who sold us to the Compact',
    'Get to the bottom of who is behind the raids',
    'Find the man who killed my father',
    'Punish the one who sold us out',
    "Learn who's raiding the lanes",
    'Unmask the broker selling lane schedules',
    // A finding-out word that is not the vow's first (the fix's own review).
    'Avenge Kael by finding who killed him',
    'Avenge Kael, find who killed him',
    'Solve the murder of Kael and learn who did it',
    'Swear to find out who did this',
    'I must find out who is behind the raids',
    'Help me find out who is behind the raids',
    'Look into who owns the Cinder Wren',
    'Ask around about who hired the raiders',
    'Make Vex tell me who hired him',
    'Free the prisoners and learn whose orders held them',
    // A who-word asks unless it plainly follows the people it tells of (the fix's second review).
    'Compel the prisoner to name who sent him',
    'Make Vex spill who hired her',
    'Convince him to disclose who the buyer is',
    'Ask the council who authorized the strike',
    'Interview the survivors about who attacked them',
    "Make Vex say 'who sent you'",
    'Wait and see who comes for the crate',
    'Make Vex cough up who hired her',
    'Stop the saboteur who is poisoning the wells',
    'Beat the truth out of the smuggler: who hired them',
    'Protect those who cannot protect themselves',
  ])('asks who: %s', (name) => { expect(vowAsksWho(name)).toBe(true); });

  it.each([
    'Protect the miners who work Kessan Deep',
    'Escort the pilgrim whose ship was lost',
    'Deliver the medicine to the settlers who need it',
    "Find the lost colony ship Verity's Hope",
    'Kill the pirate who killed my crew',
    'Repay Captain Reyes, who saved my life',
    'Rescue the crew whose ship went dark',
    'Look after the children who lost their parents',
    'Tell the settlers who lost their homes that help is coming',
    'Help anyone who asks',
    'Protect miners who work the Deep',
    'Avenge Kael who died for me',
    'Protect the miners, many of whom are sick',
    'Avenge the friend to whom I owe my life',
    'Take revenge on the clan who betrayed me',
    '',
  ])('does not: %s', (name) => { expect(vowAsksWho(name)).toBe(false); });
});
