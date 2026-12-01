/**
 * STARFORGED COMPANION
 * tests/unit/issue410MeasuredCuts.test.js
 *
 * Issue #410 D2: a narrator prompt line that only restates what its request
 * says elsewhere stays only if a live with-and-without measure shows it lowers
 * the fault rate. Four kinds of obligation line were measured on rounds 11 to
 * 13's kept requests, moved nothing, and were cut; two wordings were changed
 * on their measures (D5). Each has its reading under
 * test/ci/playwright/measures/<name>/reading.md. Pinned here, in one place:
 *
 *   - TELL [scene] (measures/scene-line), NOT SO [place] (place-line), TELL and
 *     NOT SO [oracle] (oracle-line, oracle-against-scene) and NOT SO [dice]
 *     (dice-line, dice-contradicted) are no rows of OBLIGATION_KINDS, and no
 *     line of them can be built;
 *   - a stated hit that "names where …" promises no person, so it owes a
 *     who-vow's plan no name — TELL [named] made one up in fifteen askings of
 *     fifteen on such stakes, and none without (named-line);
 *   - a connection's rank is said for what it is — the rank of the
 *     relationship's track, no word for the person: `@scene` answers called
 *     her dangerous in 14 of 45 askings as sent, 1 of 45 in the words the
 *     module writes (bond-rank).
 *
 * What each cut leaves in the request is held where it is built:
 * sceneTurnsInPlay and onePlace (the scene block's head and Ship line),
 * oracleAnswerBindsNarration (the follow-up's result line and the mode's
 * role), lineCannotOverruleTheDice and oracleTelling (the owed answers).
 */

import { describe, it, expect } from 'vitest';

import { OBLIGATION_KINDS, obligationLine } from '../../src/moves/contracts/obligations.js';
import { stakesPromiseAName } from '../../src/moves/stakes.js';
import { connectionRankSaid } from '../../src/moves/situation.js';
import { formatEntityCard } from '../../src/narration/narratorPrompt.js';

const RANK_SAID = 'dangerous (how long the tie takes to build, not what the person is like)';

describe('the four kinds cut on their measures (issue #410 D2)', () => {
  it('OBLIGATION_KINDS has no [scene], [place], [oracle] or [dice] row, and no line of one can be built', () => {
    for (const kind of ['scene', 'place', 'oracle', 'dice']) {
      expect(Object.keys(OBLIGATION_KINDS), kind).not.toContain(kind);
      expect(() => obligationLine(kind, {}), kind).toThrow(`no obligation kind "${kind}"`);
    }
    // The kinds that stood beside them still are: what play let go, the owed answer, a complication's place.
    for (const kind of ['letgo', 'answered', 'here', 'apparatus', 'person']) expect(OBLIGATION_KINDS[kind], kind).toBeTruthy();
  });
});

describe('a stated hit that "names where …" promises no person (issue #410 D5; measures/named-line)', () => {
  // Every "- On a hit:" line of the kept runs (test/ci/playwright/explorations)
  // that says "names where / when / what / which / how / whether" and no other
  // "name" — six of the seventeen kept stakes lines that say "name". Each is a
  // search for where the raiders were last seen; the verb tells a place or a time.
  const NAMES_NO_PERSON = [
    'A dock hand names where and when the raiders were last seen.',               // long-haul-live-20261125-164201, a11
    'A crew names where and when the raiders were last seen.',                    // long-haul-live-20261126-030646, a9
    'A hauler names where the raiders were last seen and what they took.',        // long-haul-live-20261126-184225, a9
    'A dockhand names where the raiders were last seen and which way they ran.',  // long-haul-live-20261127-041734, a9
    'A berth-keeper names where the raiders were last seen.',                     // long-haul-live-20261128-052235, a9
    'A hauler or stevedore names where and when the raiders were last seen.',     // long-haul-live-20261129-160011, a9 — round 13, sent [named]
  ];

  it('the six kept stakes lines of that form promise no name', () => {
    expect(NAMES_NO_PERSON).toHaveLength(6);
    for (const hit of NAMES_NO_PERSON) expect(stakesPromiseAName({ hit }), hit).toBe(false);
  });

  it('stakes that promise a name still do — the two the measure asked, and a line that says both', () => {
    expect(stakesPromiseAName({ hit: 'You find a name or trail showing who sent the Cinder Wren.' })).toBe(true);               // long-haul-live-20261128-052235, a75
    expect(stakesPromiseAName({ hit: 'You find the filing and the name of whoever sent the Cinder Wren out.' })).toBe(true);    // long-haul-live-20261128-234159, a71
    // The verb is taken out, not the line: another "name" in it is still a promise.
    expect(stakesPromiseAName({ hit: 'A hauler names where the raiders were last seen, and gives up the name of their pilot.' })).toBe(true);
    expect(stakesPromiseAName({ hit: 'You make it across.' })).toBe(false);
    expect(stakesPromiseAName(null)).toBe(false);
  });
});

describe('a connection\'s rank said for what it is (issue #410 D5, BOND-DOWNPLAYED-IN-AN-ANSWER; measures/bond-rank)', () => {
  it('connectionRankSaid: the rank, and that it is how long the tie takes to build — null with no rank', () => {
    expect(connectionRankSaid('dangerous')).toBe(RANK_SAID);
    expect(connectionRankSaid('  formidable ')).toBe('formidable (how long the tie takes to build, not what the person is like)');
    for (const none of ['', '   ', null, undefined]) expect(connectionRankSaid(none), JSON.stringify(none)).toBeNull();
  });

  it('a connection\'s entity card says "Rank of the relationship\'s track: …", never a bare "Rank: dangerous"; with no rank it says nothing of one', () => {
    const card = formatEntityCard({ name: 'Sable', role: 'Pilot', rank: 'dangerous' }, 'connection');
    expect(card).toContain(`  Rank of the relationship's track: ${RANK_SAID}`);
    expect(card).not.toContain('Rank: dangerous');
    expect(card).not.toMatch(/^\s*Rank:/m);
    expect(formatEntityCard({ name: 'Sable', role: 'Pilot' }, 'connection')).not.toMatch(/Rank/);
  });
});
