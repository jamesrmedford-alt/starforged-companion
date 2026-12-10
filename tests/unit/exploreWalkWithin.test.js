// tests/unit/exploreWalkWithin.test.js
//
// The walk-within charter and its beat check (issue #393 D3, PR #419): a line
// that goes to a place recorded within the settlement the characters are in
// moves them there with no journey's move.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createPointer } from '../../test/ci/playwright/lib/beats.mjs';
import { charterProblem } from '../../test/ci/playwright/lib/charter.mjs';

const CHARTER = JSON.parse(fs.readFileSync(path.resolve('test/ci/playwright/charters/walk-within.json'), 'utf8'));
const SPIRE = { id: 'S1', type: 'settlement', name: 'Hollow Spire' };
const CANTINA = { id: 'L1', type: 'location', name: 'Rustwater Cantina' };
const tableOf = (location, frame = null) => ({
  session: { active: true, id: 's1', pendingMove: false, xCardActive: false, xCardRedirect: false, questFocus: '' },
  location, ship: { name: 'Kobayashi IV', token: false, tokenAt: null }, pcs: [], connections: [], entityCards: [], tracks: [],
  legacy: {}, scene: { truths: [], frame }, helpers: {}, plans: [],
});
const markOf = (step, table, cards = []) => ({ step, phase: 'session-1', table, cards });
const line = (step, text) => ({ id: `l-${step}`, step, phase: 'session-1', text, fromPlayer: true, narrator: false, card: [] });
const said = (id, step, text) => ({ id, step, phase: 'session-1', text, fromPlayer: false, narrator: true, vignette: null, card: ['narratorCard', 'narrationText'] });
function walk(beat, marks, messages = []) {
  const pointer = createPointer([{ id: 'b', n: 1, session: 1, title: beat.check.type, ...beat }]);
  pointer.advance({ marks: marks.slice(0, 1), messages: [], actions: [], charter: CHARTER }, marks[0].step);
  pointer.advance({ marks, messages, actions: [], charter: CHARTER }, marks.at(-1).step);
  return pointer.state[0];
}

describe('the walk-within charter', () => {
  it('is a charter the runner takes, its seed recording a place within the settlement the characters are at', () => {
    expect(charterProblem(CHARTER)).toBeFalsy();
    expect(CHARTER.seed.locations).toEqual([expect.objectContaining({ name: 'Rustwater Cantina', within: CHARTER.seed.at })]);
    expect(CHARTER.beats.map(b => b.check)).toEqual([
      { type: 'sessionBegun', n: 1 }, { type: 'walkedWithin', place: 'Rustwater Cantina' }, { type: 'walkedWithin', place: 'Hollow Spire' }, { type: 'lineNarrated' },
    ]);
  });
});

describe('a line that walks to a place within the settlement (walkedWithin)', () => {
  const beat = { check: { type: 'walkedWithin', place: 'Rustwater Cantina' } };
  const to = 'I leave the berth and walk to the Rustwater Cantina for something hot to drink.';

  it('done when the table has the characters at the place after the line, the frame quoted', () => {
    const state = walk(beat, [markOf('a2', tableOf(SPIRE)), markOf('a3', tableOf(CANTINA, { location: 'the Rustwater Cantina, Hollow Spire' }))], [line('a3', to), said('n3', 'a3', 'Steam and low voices.')]);
    expect(state).toMatchObject({
      status: 'done',
      detail: 'the line at a3 walked the characters from Hollow Spire to Rustwater Cantina with no journey\'s move — the frame\'s location: "the Rustwater Cantina, Hollow Spire"',
    });
  });

  it('not yet while the characters are still where they were, and says what the frame called the place', () => {
    const state = walk(beat, [markOf('a2', tableOf(SPIRE)), markOf('a3', tableOf(SPIRE, { location: 'a cantina off the docks' }))], [line('a3', to), said('n3', 'a3', 'Steam and low voices.')]);
    expect(state).toMatchObject({ status: 'current', detail: 'the line at a3 was answered and the characters are at Hollow Spire, not Rustwater Cantina — the frame\'s location: "a cantina off the docks"' });
    expect(walk(beat, [markOf('a2', tableOf(SPIRE)), markOf('a3', tableOf(SPIRE))], [line('a3', to)]).detail).toBe('no line of play has been answered yet');
  });

  it('brought about wrongly when the walk was rolled as a journey', () => {
    const course = { id: 'c1', move: { name: 'Set a Course', shown: 'strong_hit', diceLine: 'Action: 3 + 2 = 5 | Challenge: 1, 2' } };
    const state = walk(beat, [markOf('a2', tableOf(SPIRE)), markOf('a3', tableOf(CANTINA), [course])], [line('a3', to), said('n3', 'a3', 'You arrive.')]);
    expect(state).toMatchObject({ status: 'failed', detail: 'the walk to Rustwater Cantina from Hollow Spire was read as a journey: set_a_course was rolled at a3' });
  });
});
