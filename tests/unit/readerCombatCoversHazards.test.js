/**
 * STARFORGED COMPANION
 * tests/unit/readerCombatCoversHazards.test.js
 *
 * The dial category "combat" covers any immediate physical danger, not only a
 * fight (issue #374 A9, decided for v1.8.4): a fire, a hull breach or a collapse
 * takes combat's dial, while a danger with no foe in it is still Face Danger.
 * `classifierCombatCoversHazards.test.js` held the rule over the pacing
 * classifier's prompt until overhaul 1's switch (9911661d) deleted both; the
 * rule moved to the one reader's prompt and no test held it (issue #407,
 * TABLE-ASKS-THE-GM-OFTEN's citation). This holds it there.
 */

import { describe, it, expect } from 'vitest';
import { buildReaderSystemPrompt } from '../../src/moves/reader.js';

describe('the one reader\'s combat category covers any immediate physical danger (issue #374 A9)', () => {
  const prompt = buildReaderSystemPrompt();

  it('a fire, a hull breach or a collapse takes combat\'s dial', () => {
    expect(prompt).toMatch(/- combat: fighting or under direct attack right now — and acting against any other immediate physical danger as it happens \(a fire, a hull breach, a collapse\)\./);
  });

  it('the category sets the dial only: a danger with no foe in it is still Face Danger', () => {
    expect(prompt).toContain('The category sets the dial only: a danger with no foe in it is still face_danger, not a combat move');
  });
});
