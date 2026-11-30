/**
 * STARFORGED COMPANION
 * tests/unit/situationQuietPlanElsewhere.test.js
 *
 * Situation S11, "A quiet plan whose subject is somewhere else", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's a29–a32 (QUIET-THREAD-BROUGHT-BACK-ELSEWHERE, with
 * CONNECTION-WITH-NO-PLACE): A THREAD GONE QUIET asked the narration to bring
 * back Tamsin's agenda through a clue that needs her there ("She will not let
 * the ledger leave her thumb.") while she was at Hollow Spire — her card's
 * last-known spot, "at her ledger stall", named no place, so nothing held her
 * there — and a32 put her at the next berth. Played here: her agenda filed
 * and quiet for three scenes, the record last having her at Hollow Spire, the
 * characters at Bleakhold Station; a29's line, its recorded reading and reply.
 * Her card says where she is too (S11.request.cardPlace): depth 2's second
 * asking set "Tamsin Vey's stall" at Bleakhold while her card, the snapshot's,
 * said only "location: at her ledger stall (Session 1)" — it is given Hollow
 * Spire now (LAST-KNOWN-SPOT-WITH-NO-PLACE).
 * The control puts her at Bleakhold Station: the same plan is then brought
 * back — the contract's "lacks" is not met by a request that could never ask.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';

const S = situation('S11');
const LINE = S.beats.find(b => b.id === 'line').kept;
const A29_LINE = 'Alarms hammer along the ring as the Ashen Wake slides in and opens fire on the Kobayashi IV; from her berth I swing the point guns round and fire back at the cutter.';
const QUIET = '### A THREAD GONE QUIET';

const place = (id, name) => ({ id, name, type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: `rec-${id}`, name } } } });

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/**
 * Tamsin's agenda, quiet for three scenes, and the record's last scene with
 * her in it — at Hollow Spire, or (`withHer`) the scene at Bleakhold Station
 * the characters are in now.
 */
async function stage({ withHer = false } = {}) {
  await sit.stage({
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak', 'act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel', 'customs clerk'], situation: 'The berth is quiet' } },
    actors: [place('act-bleak', 'Bleakhold Station'), place('act-hollow', 'Hollow Spire'),
      { id: 'conn-tamsin', name: S.values.person, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: S.values.person, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [],
        lastKnown: { location: { value: 'at her ledger stall', sessionNum: 1 } } } } } }],
  });
  const at = Date.now() - 600_000;
  const scene = (id, placeId, name, step) => ({ ...recordedEvent('s-1', 'scene.started', { d: { sceneId: id, reason: 'arrival', cause: 'place', what: 'the ship arrives',
    place: { id: placeId, type: 'settlement', name } }, at: at + step }), scene: id });
  const frame = (id, present, step) => ({ ...recordedEvent('s-1', 'frame', { d: { location: 'the docks', present }, at: at + step }), scene: id });
  await table.client(GM).run(() => seedSessionRecord('s-1', [
    recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
    scene('sc-hollow', 'act-hollow', 'Hollow Spire', 1),
    frame('sc-hollow', ['Mira Kestrel', S.values.person], 2),
    { ...recordedEvent('s-1', 'scene.ended', { d: { sceneId: 'sc-hollow' }, at: at + 3 }), scene: 'sc-hollow' },
    scene('sc-1', 'act-bleak', 'Bleakhold Station', 4),
    frame('sc-1', withHer ? ['Mira Kestrel', S.values.person] : ['Mira Kestrel', 'customs clerk'], 5),
  ], { number: 1 }));
  const { createSkeleton } = await table.client(GM).import('../../src/world/secrets.js');
  const plan = await table.client(GM).run(() => createSkeleton({ kind: 'npcAgenda', subject: { type: 'connection', name: S.values.person },
    truth: 'Tamsin keeps a second ledger of the schedules she brokered.', clues: [{ id: 'c1', text: S.values.clue }], sceneId: 'sc-hollow', sessionId: 's-1' }, { byGm: true }));
  // Three scenes narrated since the plan was made, and none showed it.
  for (const [i, sc] of ['sc-hollow', 'sc-wreck', 'sc-1'].entries()) {
    await table.client(GM).run(() => ChatMessage.create({ content: '<p>…</p>', timestamp: Date.now() + 10 + i, flags: { [MODULE_ID]: { narrationId: `nar-before-${i}`, sceneId: sc } } }));
  }
  await sit.quiet();
  return plan;
}

const playA29 = () => sit.line('line', A29_LINE, { reading: keptReply(LINE.run, LINE.step, 'readLine'), reply: keptReply(LINE.run, LINE.step, 'narratePacedInput') });

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a29 was asked to bring back her plan through that clue', () => {
    const a29 = keptRun(LINE.run).exchanges.find(e => e.step === LINE.step && e.kind === LINE.kind);
    const system = a29.system.map(id => keptRun(LINE.run).systemSections[id]).join('\n');
    expect(sectionOf(system, QUIET)).toContain(`"${S.values.clue}"`);
    expect(sectionOf(system, QUIET)).toContain(S.values.person);
  });

  it('played through the pipeline, its contract holds: no instruction to show a clue that needs her here', async () => {
    await stage();
    await playA29();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: with her at Bleakhold Station, the same quiet plan is brought back through its clue', async () => {
    const plan = await stage({ withHer: true });
    await playA29();
    const quiet = sectionOf(sit.views().request.line, QUIET);
    expect(quiet).toContain(`${S.values.person} (id ${plan.id}) has not come up for 3 scenes`);
    expect(quiet).toContain(`"${S.values.clue}"`);
  }, 60_000);
});
