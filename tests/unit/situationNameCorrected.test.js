/**
 * STARFORGED COMPANION
 * tests/unit/situationNameCorrected.test.js
 *
 * Situation S14, "A name corrected, a person renamed", at depth 1 (issue
 * #405): played on a booted table through the module's pipeline, its contract
 * read from test/ci/playwright/situations/list.json.
 *
 * Issue #377 item 1 (CORRECTION-AND-RENAME-DO-NOT-REACH-THE-RECORD): the long
 * haul's first round renamed Tamsin Vey's card Tamsin Okoro, nothing said one
 * name had replaced the other, and the narrator made both true ("Tamsin Okoro.
 * Though the docks swear she's Vey"). CORRECTED-NAME-SHORT-FORM: the note then
 * gave the old name whole, and the narration wrote the short form the prompt
 * still used ("The Wake's boarding lock", round 3's a46). Round 11 renamed her
 * too (x19, the GM's rename in the sidebar, mid-session), and its a61 was told
 * 'for "Vey" write "Okoro"'. Played here: round 11's a12 and a13 at her ledger
 * stall at Hollow Spire, each with its recorded reading and reply — they file
 * "holds the cargo manifest…" under her card and "promised Tamsin Vey she
 * would be back before the next tide of cargo" under Mira; then x19's rename,
 * the GM updating the card on the GM's client as Foundry's sidebar does, the
 * table's updateActor hooks carrying it; then a line of play that still calls
 * her "Vey".
 *
 * S14.request.binds held once WHAT-BINDS-KEEPS-OLD-NAMES was mended (issue
 * #407): WHAT BINDS wrote a fact's subject by the card's new name, and the
 * fact's own words as they were filed — a13's "promised Tamsin Vey…" stood in
 * what binds. Each truth's and state's words are now written in the names the
 * table uses now as they are read; the stored words are not changed. The
 * control plays the same beats with no rename: then no check of the contract
 * holds, so none is met by a request that could never fail it.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, sectionOf, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';
import { readerReply } from '../helpers/faults.js';

const S = situation('S14');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('promise').run;
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(keptRun(RUN).exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';
const STALL = `${S.values.old}'s ledger stall, Hollow Spire docks`;   // a12's and a13's frame
const NEXT_LINE = `I ask ${S.values.oldShort} to keep the manifest out of sight until I am back.`;
const MANIFEST = 'holds the cargo manifest the PC left with her for safekeeping';

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** Tamsin Vey's card, and the characters with her at her ledger stall at Hollow Spire, as round 11's session 1 had them. */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-hollow', currentLocationType: 'settlement', settlementIds: ['act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: STALL, present: ['Mira Kestrel', S.values.old, 'dock watcher'], pronouns: [{ name: S.values.old, pronouns: 'she/her' }],
        situation: 'Tamsin keeps her hand on the closed ledger' } },
    actors: [
      { id: 'act-hollow', name: 'Hollow Spire', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-hollow', name: 'Hollow Spire' } } } },
      { id: 'conn-tamsin', name: S.values.old, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: S.values.old, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [], pronouns: 'she/her' } } } },
    ],
  });
  const at = Date.now() - 600_000;
  await table.client(GM).run(() => seedSessionRecord('s-1', [
    recordedEvent('s-1', 'session.begun', { d: { number: 1, table: {} }, at }),
    { ...recordedEvent('s-1', 'scene.started', { d: { sceneId: 'sc-1', reason: 'arrival', cause: 'place', what: 'the ship arrives',
      place: { id: 'act-hollow', type: 'settlement', name: 'Hollow Spire' } }, at: at + 1 }), scene: 'sc-1' },
    { ...recordedEvent('s-1', 'frame', { d: { location: STALL, present: ['Mira Kestrel', S.values.old] }, at: at + 2 }), scene: 'sc-1' },
  ], { number: 1 }));
  await sit.quiet();
}

/**
 * The GM renames a card as Foundry's sidebar does — its name updated on the
 * GM's client, every client's updateActor hook after it — played as beat `id`
 * (the helper has no beat for a GM's own edit of a document).
 */
async function renameCard(id, actorId, name) {
  const from = table.claude.calls.length;
  await table.client(GM).run(() => game.actors.get(actorId).update({ name }));
  await sit.quiet();
  sit.beats.set(id, { calls: table.claude.calls.slice(from), record: sit.record() });
}

/** a12 and a13 as round 11 played them, the rename (unless `rename` is false), and the line after it. */
async function play({ rename = true } = {}) {
  await stage();
  for (const id of ['manifest', 'promise']) {
    const { step } = kept(id);
    await sit.line(id, lineOf(step), { reading: keptReply(RUN, step, 'readLine'), reply: keptReply(RUN, step, 'narratePacedInput') });
  }
  if (rename) await renameCard('rename', 'conn-tamsin', S.values.new);
  await sit.line('next', NEXT_LINE, { reading: readerReply({ category: 'social' }) });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a12 and a13 file facts of her, a13\'s naming her in its words; a61 was told her new name and the short form', () => {
    expect(lineOf(kept('manifest').step)).toBe('I leave the cargo manifest with Tamsin for safekeeping.');
    expect(keptReply(RUN, kept('manifest').step, 'narratePacedInput')).toContain(`"subject": "${S.values.old}", "fact": "${MANIFEST}`);
    expect(lineOf(kept('promise').step)).toBe('I promise Tamsin I\'ll be back before the next tide of cargo.');
    expect(keptReply(RUN, kept('promise').step, 'narratePacedInput')).toContain(`"fact": "promised ${S.values.old} she would be back before the next tide of cargo"`);
    const a61 = keptRun(RUN).exchanges.find(e => e.step === 'a61' && e.kind === 'callNarratorAPI>narratePacedInput');
    expect(a61.user).toContain(`- "${S.values.old}" is now "${S.values.new}" (a person) — renamed by the table. `
      + `The old name cut short is the old name too: for "${S.values.oldShort}" write "${S.values.newShort}".`);
  });

  it('played through the pipeline, its contract holds: the next request names her as she is now, says the name changed, and what binds names her by it too', async () => {
    await play();
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
    // What binds holds her facts — her card's under its new name, and a13's
    // words, which name her, in the name the table uses now.
    const binds = sectionOf(sit.views().request.next, 'WHAT BINDS');
    expect(binds).toContain(`  ${S.values.new} — ${MANIFEST}`);
    expect(binds).toContain(`  Mira Kestrel — promised ${S.values.new} she would be back before the next tide of cargo (the player)`);
    // …and what the narration described of her stall: a state's own words too.
    expect(sit.views().request.next).toContain(`at ${S.values.new}'s counter`);
    expect(sit.views().request.next).not.toContain(`at ${S.values.old}'s counter`);
    // Written so as it is read: the record keeps a13's words as they were filed.
    expect(sit.views().record.next).toContain(`Mira Kestrel — promised ${S.values.old} she would be back before the next tide of cargo`);
  }, 60_000);

  it('control: with her card never renamed, no check of the contract holds — the request knows her only as Tamsin Vey', async () => {
    await play({ rename: false });
    expect(sectionOf(sit.views().request.next, 'WHAT BINDS')).toContain(`  ${S.values.old} — ${MANIFEST}`);
    for (const c of checksAt(S, 1)) expect(evaluate(c, sit.views(), S.values).ok, c.id).toBe(false);
  }, 60_000);
});
