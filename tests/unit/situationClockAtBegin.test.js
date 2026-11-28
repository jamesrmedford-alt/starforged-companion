/**
 * STARFORGED COMPANION
 * tests/unit/situationClockAtBegin.test.js
 *
 * Situation S10, "A session begun with a clock to advance and a person
 * present", at depth 1 (issue #405): played on a booted table through the
 * module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json. Issue #405 left open whether a
 * booted table can stage a session's opening and a clock's advance; this
 * file is the answer: `!end-session`, then `!begin-session`, each through its
 * dialog, a campaign clock rolled at Begin and advanced, and the opening
 * after it — no part of src/ mocked.
 *
 * Round 11's a94 (CLOCK-VIGNETTE-NOT-GIVEN-THE-SCENE): the clock vignette
 * opened session 4's scene with no one in it, and wrote the customs clerk as
 * "berth clerk (she/her)"; the opening, told "With them at the end: Clerk
 * (he/him)", was shown her. Played here: session 1 at Bleakhold Station on
 * record, the clerk with the characters at its end, his pronouns in the
 * frame; End, then Begin, the clock's oracle roll a yes, and the narrator
 * answering the clock and the opening with a94's recorded replies.
 *
 * At depth 1 the replies are round 11's own, written without the scene: what
 * the clock's reply did with the clerk is a narrator's question, measured at
 * depths 2 and 3 (the contract's facts and record checks).
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S10');
const CLOCK = S.beats.find(b => b.id === 'clock').kept;
const OPENING = S.beats.find(b => b.id === 'opening').kept;
const isClock = (call) => /^The clock "/.test(call.userText ?? '');
const isOpening = (call) => /^OPENING VIGNETTE/.test(call.userText ?? '');

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a94\'s clock narrated first, then the opening', () => {
    const steps = keptRun(CLOCK.run).exchanges.filter(e => e.step === CLOCK.step && /callNarratorAPI>/.test(e.kind)).map(e => e.kind);
    expect(steps).toEqual([CLOCK.kind, OPENING.kind]);
  });

  it('played through End and Begin, its contract holds: the clock\'s request holds the scene\'s people', async () => {
    await sit.stage({
      state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'],
        sceneFrame: { location: 'Bleakhold Station dock ring', present: ['Mira Kestrel', S.values.person], pronouns: [{ name: S.values.person, pronouns: S.values.pronouns }], situation: 'The clerk reads the berth log' },
        clocks: [{ _id: 'clk-raiders', name: 'Cinder Expanse lane raiders', type: 'campaign', segments: 6, filled: 1, advanceOdds: 'likely', active: true, createdAt: new Date().toISOString() }] },
      actors: [{ id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } }],
    });
    // Session 1 as the record holds it: the scene at Bleakhold Station, the clerk with the characters at its end.
    const at = Date.now() - 60_000;
    await table.client(GM).run(() => seedSessionRecord('s-1', [
      recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
      { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-1', reason: 'arrival', cause: 'place', what: 'the ship arrives',
        place: { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' } }, at: at + 1 }), scene: 'sc-1' },
      { ...recordedEvent('s-1', 'frame', { d: { location: 'Bleakhold Station dock ring', present: ['Mira Kestrel', S.values.person],
        pronouns: [{ name: S.values.person, pronouns: S.values.pronouns }] }, at: at + 2 }), scene: 'sc-1' },
    ], { number: 1 }));
    await sit.quiet();

    await sit.command('end', '!end-session', { dialog: { 'input[name="questFocus"]': '', 'input[name="connectionFocus"]': '' } });
    const clockReply = keptReply(CLOCK.run, CLOCK.step, 'narrateClockAdvancement');
    const openingReply = keptReply(OPENING.run, OPENING.step, 'narrateSessionVignette');
    await sit.command('begin', '!begin-session', {
      dialog: { 'input[name="vignette"]': false, 'input[name="galleyVignette"]': true },
      oracle: [7],   // the clock's Ask the Oracle: a yes
      reply: (call) => (isClock(call) ? clockReply : openingReply),
      calls: { clock: isClock, opening: isOpening },
    });
    expect(sit.state().sessionNumber, 'session 2 is begun').toBe(2);
    expect(sit.state().clocks[0].filled, 'the clock advanced').toBe(2);
    expect(sit.narrations('begin').map(c => (isClock(c) ? 'clock' : isOpening(c) ? 'opening' : 'other')), 'the clock narrates first').toEqual(['clock', 'opening']);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
