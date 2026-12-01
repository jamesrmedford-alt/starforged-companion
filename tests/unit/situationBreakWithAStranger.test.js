/**
 * STARFORGED COMPANION
 * tests/unit/situationBreakWithAStranger.test.js
 *
 * Situation S9, "A session break with an unnamed person present", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Issue #402, change 2 (NPC-PRONOUN-NOT-KEPT): round 10's customs clerk was
 * "her" before the session break and "he" after it — a pronoun lived only on
 * a card, the clerk had none, and a47's opening was told "With them at the
 * end: customs clerk", and nothing more. A pronoun now rides on the frame, the
 * stop carries it, and the next session's first scene at that place opens
 * with the person (D2). Round 11's a94 opening was told "With them at the end:
 * Clerk (he/him)". Played here: session 1 at Bleakhold Station on record, the
 * clerk with the characters at its end — no card, his pronouns in the frame
 * alone; `!end-session`, then `!begin-session`, each through its dialog, with
 * no clock to advance (S10 plays the clock) — and the narrator answering the
 * opening with a94's recorded reply.
 *
 * Both of the contract's checks at depth 1 read the opening's request — its
 * stop, and THE SCENE the opening opens — so neither can pass with nothing
 * to read; what the opening's reply then does with him is a narrator's
 * question, measured at depths 2 and 3 (the contract's facts check).
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S9');
const OPENING = S.beats.find(b => b.id === 'opening').kept;
const isOpening = (call) => /^OPENING VIGNETTE/.test(call.userText ?? '');
// Where round 11's session 3 stopped: a90's frame, the clerk with the characters.
const WHERE = "the berth clerk's desk on the dock at Bleakhold Station";
const PRONOUNS = [{ name: S.values.person, pronouns: S.values.pronouns }];

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a94\'s opening was told the clerk with his pronouns, and its reply wrote them', () => {
    const a94 = keptRun(OPENING.run).exchanges.find(e => e.step === OPENING.step && e.kind === OPENING.kind);
    expect(a94.user).toContain(`  With them at the end: ${S.values.person} (${S.values.pronouns}).`);
    expect(keptReply(OPENING.run, OPENING.step, 'narrateSessionVignette')).toContain(`"clerk (${S.values.pronouns})"`);
  });

  it('played through End and Begin, its contract holds: the stop and the session\'s first scene carry his pronoun', async () => {
    await sit.stage({
      state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'],
        sceneFrame: { location: WHERE, present: ['Mira Kestrel', S.values.person], pronouns: PRONOUNS,
          situation: 'The clerk waits at the hatch while Mira checks the berth log' } },
      actors: [{ id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } }],
    });
    // Session 1 as the record holds it: the scene at Bleakhold Station, the clerk with the characters at its end.
    const at = Date.now() - 60_000;
    await table.client(GM).run(() => seedSessionRecord('s-1', [
      recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
      { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-1', reason: 'arrival', cause: 'place', what: 'the ship arrives',
        place: { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' } }, at: at + 1 }), scene: 'sc-1' },
      { ...recordedEvent('s-1', 'frame', { d: { location: WHERE, present: ['Mira Kestrel', S.values.person], pronouns: PRONOUNS }, at: at + 2 }), scene: 'sc-1' },
    ], { number: 1 }));
    await sit.quiet();
    // No card holds him: what carries his pronoun is the frame alone.
    expect(table.actors.some(a => String(a?.name ?? '').toLowerCase() === S.values.person.toLowerCase()), 'the clerk has no card').toBe(false);

    await sit.command('end', '!end-session', { dialog: { 'input[name="questFocus"]': '', 'input[name="connectionFocus"]': '' } });
    await sit.command('opening', '!begin-session', {
      dialog: { 'input[name="vignette"]': false, 'input[name="galleyVignette"]': true },
      reply: keptReply(OPENING.run, OPENING.step, 'narrateSessionVignette'),
      calls: { opening: isOpening },
    });
    expect(sit.state().sessionNumber, 'session 2 is begun').toBe(2);
    expect(sit.state().clocks ?? [], 'no clock to advance: the opening is the session\'s first narration').toEqual([]);
    // The opening is the scene's first narration, and its head says so. It read "THE SCENE — began when the session
    // begins.": a scene's first beat was read as a scene with no beat count (SCENE-FIRST-BEAT-UNCOUNTED, issue #410).
    expect(sectionOf(sit.views().request.opening, 'THE SCENE'), 'the opening opens the session\'s scene').toMatch(/^THE SCENE — begins with this beat: the session begins\./);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
