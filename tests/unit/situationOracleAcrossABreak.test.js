/**
 * STARFORGED COMPANION
 * tests/unit/situationOracleAcrossABreak.test.js
 *
 * Situation S8, "An oracle's yes or no, then a session break", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 10's a43–a47 (ORACLE-YES-LEFT-BEHIND; #402 change 1a): the table
 * asked "Is anyone left alive aboard the Cinder Wren?" — likely, d100 3, YES —
 * and the follow-up showed a survivor in the cutter's open lock. Nothing bound
 * the answer: session 3's opening (a47) was told "What binds: raider cutter —
 * is named the Cinder Wren", kept the open lock and dropped the person. Played
 * here: a session under way at Bleakhold Station's dock ring, the clerk there;
 * Pat types a43's `!oracle yes likely …`, the oracle's d100 is a43's 3, and the
 * narrator answers the follow-up with a43's recorded reply; then
 * `!end-session` and `!begin-session`, each through its dialog, the opening
 * answered with a47's recorded reply.
 *
 * At depth 1 the replies are round 10's own: whether the follow-up's prose
 * tells the answer (ORACLE-NO-NARRATED-AS-YES) and the opening keeps the
 * survivor is the narrator's, measured at depths 2 and 3. What the code files
 * and what it gives the follow-up and the opening is this file's.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID, PLAYER } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S8');
const ORACLE = S.beats.find(b => b.id === 'oracle').kept;
// a47, the next session's opening in the kept run.
const OPENING = S.beats.find(b => b.id === 'opening').kept;
const STOPPED = 'WHERE THE LAST SESSION STOPPED';
const isOpening = (call) => /^OPENING VIGNETTE/.test(call.userText ?? '');
const exchangeAt = ({ run, step, kind }) => keptRun(run).exchanges.find(e => e.step === step && e.kind === kind);

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a43 asked the oracle and was answered YES; a47\'s opening was given no answer', () => {
    const a43 = exchangeAt(ORACLE);
    expect(a43.user).toContain(`Question or context: ${S.values.question}`);
    expect(a43.user).toContain(`Mechanical result: d100 = 3 → ${S.values.answer}`);
    const a47 = exchangeAt(OPENING);
    expect(a47.user).toMatch(/^OPENING VIGNETTE — begin-session\./);
    expect(sectionOf(a47.user, STOPPED)).toContain('What binds: raider cutter — is named the Cinder Wren (the player).');
    expect(sectionOf(a47.user, STOPPED)).not.toContain(S.values.question);
  });

  it('played through the oracle, End and Begin, its contract holds: the answer binds as the dice\'s, and the opening is given it', async () => {
    await sit.stage({
      state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'],
        sceneFrame: { location: 'Bleakhold Station dock ring', present: ['Mira Kestrel', 'customs clerk'], situation: 'The Cinder Wren drifts off the ring.' } },
      actors: [{ id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } }],
    });
    // Session 1 as the record holds it: begun, its scene at Bleakhold Station.
    const at = Date.now() - 60_000;
    await table.client(GM).run(() => seedSessionRecord('s-1', [
      recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
      { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-1', reason: 'arrival', cause: 'place', what: 'the ship arrives',
        place: { id: 'act-bleak', type: 'settlement', name: 'Bleakhold Station' } }, at: at + 1 }), scene: 'sc-1' },
    ], { number: 1 }));
    await sit.quiet();

    // a43: Pat asks; the d100 is 3, a yes at likely odds.
    await sit.command('oracle', `!oracle yes likely ${S.values.question}`, { by: PLAYER, oracle: [3],
      reply: keptReply(ORACLE.run, ORACLE.step, 'narrateOracleFollowup') });
    expect(table.cards(f => f.oracleCommandCard).at(-1)?.content, 'the oracle answers YES').toMatch(/d100 = <strong>3<\/strong> → <strong>YES<\/strong>/);
    expect(sit.narrations('oracle'), 'the follow-up is narrated once').toHaveLength(1);

    await sit.command('end', '!end-session', { dialog: { 'input[name="questFocus"]': '', 'input[name="connectionFocus"]': '' } });
    expect(sit.state().sessionActive, 'session 1 is ended').toBe(false);
    await sit.command('opening', '!begin-session', {
      dialog: { 'input[name="vignette"]': false, 'input[name="galleyVignette"]': true },
      reply: keptReply(OPENING.run, OPENING.step, 'narrateSessionVignette'),
      calls: { opening: isOpening },
    });
    expect(sit.state().sessionNumber, 'session 2 is begun').toBe(2);
    expect(sit.narrations('opening'), 'the opening is narrated').toHaveLength(1);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);
});
