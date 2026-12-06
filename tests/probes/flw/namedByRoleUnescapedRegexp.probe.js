/* global makeTestActor */
/**
 * FLW25.1 · NAMEDBYROLE-UNESCAPED-REGEXP — fifteenth bug audit probe
 *
 * Scenario: a pending person draft has no `named` reading (a card from before
 * the reading, or one offered by hand) and a name with a regex metacharacter
 * — "Vex (the medic)" or "Kell) Voss". A second pending draft, "Foreman",
 * carries named:false (no one's name).
 *
 * Correct: the name is matched literally. namedByRole never throws, and
 * storyPeople sorts every pending draft: "Foreman" lands in notNames.
 * Today:   namedByRole builds `new RegExp(word.toLowerCase(), 'u')` from the
 *   unescaped word; "(the" / "medic)" is a SyntaxError under the u flag. It
 *   escapes into storyPeople's try around the whole pendingPeopleOf loop, so
 *   the loop stops and later drafts are never sorted.
 *
 * Real path: narrator.js buildNarratorExtras -> storyPeople -> namedByRole
 * (per pending draft whose `named` is not a boolean).
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { storyPeople, namedByRole } from '../../../src/world/storyPeople.js';

const MODULE = 'starforged-companion';
const CS = () => ({
  currentSessionId: 'sess-1', sessionNumber: 1, dismissedEntities: [], sectors: [],
  connectionIds: [], factionIds: [], settlementIds: [], locationIds: [], planetIds: [], shipIds: [], creatureIds: [],
});
const row = (index, name, description, named) => ({
  index, type: 'connection', name, description, pronouns: '', status: 'pending',
  ...(named === undefined ? {} : { named }),
});
const cardOf = (drafts) => ({ id: 'card-1', timestamp: 1_000, flags: { [MODULE]: { draftEntityCard: true, drafts } } });

beforeEach(() => { game.actors._reset(); });

describe('FLW25.1 — a regex metacharacter in a draft name does not abort the draft sort', () => {
  it('control: a plain name without a reading is read by its words', () => {
    expect(namedByRole('Foreman', 'a foreman on the freighter')).toBe(true);
    expect(namedByRole('Kell Voss', 'a foreman on the freighter')).toBe(false);
  });

  it('control: with plain names storyPeople sorts both drafts', () => {
    game.messages = { contents: [cardOf([row(0, 'Kell Voss', 'a tall woman', undefined), row(1, 'Foreman', 'a foreman', false)])], get: () => null };
    const story = storyPeople(CS());
    expect(story.drafts).toEqual(['Kell Voss']);
    expect(story.notNames).toContain('Foreman');
  });

  it('namedByRole matches a name with a metacharacter literally, without throwing', () => {
    expect(() => namedByRole('Vex (the medic)', 'a medic who patches the crew')).not.toThrow();
    expect(() => namedByRole('Medic) Vex', 'a medic')).not.toThrow();
  });

  it('storyPeople still sorts every draft when one name holds a metacharacter', () => {
    // pendingPeopleOf walks the card's rows newest-first, so the bad name is read before "Foreman".
    const drafts = [row(0, 'Foreman', 'a foreman on the freighter', false), row(1, 'Kell) Voss', 'a tall woman', undefined)];
    game.messages = { contents: [cardOf(drafts)], get: () => null };
    const story = storyPeople(CS());
    expect(story.notNames).toContain('Foreman');
    expect(story.drafts).toEqual(['Kell) Voss']);
  });
});
