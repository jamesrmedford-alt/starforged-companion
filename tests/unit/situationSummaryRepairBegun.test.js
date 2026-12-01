/**
 * STARFORGED COMPANION
 * tests/unit/situationSummaryRepairBegun.test.js
 *
 * Situation S20, "The session summary after a Repair's weak hit", at depth 1
 * (issue #405): played on a booted table through the module's pipeline, its
 * contract read from test/ci/playwright/situations/list.json.
 *
 * Round 11's session 3 (REPAIR-TOLD-DONE-BY-THE-SUMMARY, fixed in #404): a59's
 * line set about the hull and the systems "the cutter's fire damaged", and its
 * narration offered a Repair; a60 rolled it from the offer, a weak hit, and
 * its narration told the work begun (R2 held). The points were never spent.
 * The summary at End a Session (a92) was written from the record's line for
 * it, "Mira Kestrel — Repair (+wits), weak hit" — no ship, nothing begun —
 * and said "Mira repaired the cutter's damaged plating and power run by hand":
 * done, and on the wrong ship; a92's closing and a94's clock and opening were
 * given it. Played here as round 11 played session 3's first four beats —
 * a56's question about the cutter, a58's night aboard (a new scene), a59's
 * line and the Repair it offers, a60's Repair rolled from that offer, each
 * with its recorded reading, dice and reply — then `!end-session` through its
 * dialog, the summary made there answered with a92's recorded reply.
 *
 * The summary is not a narrator call (it is the continuity scribe's, on the
 * summary's own model), and SituationTable#narrations reads narrator calls
 * only: this file's table (SummaryTable, a local subclass — the harness is
 * unchanged) reads the summary's first asking, from the End's calls, as the
 * beat "summary"'s — its `request` view, what the summary is written from, and
 * the request depth 2 asks. What the summary's reply says is the summariser's,
 * measured at depth 2.
 *
 * The control reads the same line as Face Danger, a hit whose effect waits on
 * no spend: the summary's source tells it with neither the work begun nor
 * points to spend, so the contract's checks can fail on this table.
 *
 * Issue #407 (SUMMARY-PUTS-THE-REPAIR-ON-THE-CUTTER): all five live summaries
 * of depth 2 put the work on the raider's cutter, folding the player's "the
 * systems the cutter's fire damaged" into "the cutter's fire-damaged hull",
 * and three read the Kobayashi IV as a place. Nothing in the request said the
 * Kobayashi IV was hers: it now names the characters' own ship, as the
 * session's scenes began with it.
 *
 * Issue #410 (the Repair pilot): the request was right in round 13 and the
 * summary still told the work done ("the patch held and the amber board came
 * back to light"), following the narration's words. What the summary says is
 * now read in code: a sentence that cites the Repair's beat and tells it done
 * sends the reply back once, with the record's line; a sentence that tells it
 * done again is replaced by that line. a92's recorded reply is such a
 * sentence, so this table asks twice.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { situation, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, MODULE_ID } from '../helpers/situationTable.js';
import { actionDice } from '../helpers/scriptedDice.js';

const S = situation('S20');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('repair').run;
const SUMMARY = kept('summary');
const at = (step, kind) => keptRun(RUN).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(at(step, 'readLine')?.user ?? ''))?.[1] ?? '';
const offered = (f) => f.pacedNarrative && f.offerReading;

/**
 * The session summary's first asking (narrator.js getRollingSessionSummary): its system prompt is the
 * continuity scribe's, its user message the session's record — "asked again" ones add a line after it.
 */
const isSummary = (call) => /^You are the continuity scribe\b/.test(call?.system ?? '')
  && /Write the summary of this session now, as the JSON list asked for\.$/.test(call?.userText ?? '');

/**
 * The table, reading the session summary's call as the beat "summary"'s: SituationTable#narrations reads
 * narrator calls, and the summary is the continuity scribe's — a local reading, the harness unchanged. The
 * beat is named at End a Session (`calls: { summary }`); its request (views()) and the one depth 2 asks
 * (expectKeptRequests) are then the summary's first asking.
 */
class SummaryTable extends SituationTable {
  narrations(id) {
    if (id !== 'summary') return super.narrations(id);
    return (this.beats.get('end')?.calls ?? []).filter(isSummary).slice(0, 1);
  }
}

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SummaryTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** The summary's call, made at End a Session. */
const summaryCall = () => sit.narrations('summary')[0] ?? null;
/** Every asking of the summary End a Session made, the first and any sent back. */
const isScribe = (call) => /^You are the continuity scribe\b/.test(call?.system ?? '');
const summaryAskings = () => (sit.beats.get('end')?.calls ?? []).filter(isScribe);
/** A summary sent back for telling work done whose points are unspent (recapView.js spendToldDoneNote). */
const isSentBack = (call) => isScribe(call) && /tells \[\d+\] as done/.test(call?.userText ?? '');
/** The summary as stored on the session's page. */
const storedSummary = () => (table.journal.contents ?? []).flatMap(j => j.pages?.contents ?? [])
  .map(p => p.flags?.[MODULE_ID]?.sessionRecord?.views?.summary?.text).filter(Boolean).at(-1) ?? '';

/**
 * Session 3 as round 11 began it: the Kobayashi IV docked at Bleakhold Station, damaged — her STARSHIP
 * asset's Integrity 4 of 5 — Mira at the berth's forward glass with the customs clerk and two dockhands.
 */
async function stage() {
  await sit.stage({
    settings: { narratorSessionSummary: true },
    state: { currentLocationId: 'act-bleak', currentLocationType: 'settlement', settlementIds: ['act-bleak'], shipIds: ['ship-k4'],
      sectors: [{ id: 'sec-cinder', name: 'Cinder Expanse' }], activeSectorId: 'sec-cinder',
      sceneFrame: { location: 'Bleakhold Station berth', present: ['Mira Kestrel', 'customs clerk', 'two dockhands'],
        pronouns: [{ name: 'customs clerk', pronouns: 'he/him' }],
        situation: 'Mira stands at the berth\'s forward glass, keeping to herself while the clerk fidgets and the cutter lies dark in the ring' } },
    actors: [
      { id: 'act-bleak', name: 'Bleakhold Station', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-bleak', name: 'Bleakhold Station' } } } },
      { id: 'ship-k4', name: S.values.ship, type: 'starship', system: { debility: { battered: false, cursed: false } },
        flags: { [MODULE_ID]: { entityType: 'ship', ship: { _id: 'rec-k4', name: S.values.ship, isCommandVehicle: true, integrity: 4, integrityMax: 5,
          battered: false, integritySheetReconciled: true, position: { freeText: 'docked at Bleakhold Station (Cinder Expanse)' } } } } },
    ],
  });
  table.addItem('ship-k4', { id: 'asset-k4', name: 'Starship', type: 'asset', system: { category: 'Command Vehicle',
    track: { enabled: true, name: 'Integrity', max: 5, min: 0, value: 4 },
    conditions: [{ name: 'Battered', ticked: false }, { name: 'Cursed', ticked: false }] } });
  await sit.quiet();
}

/**
 * a56 and a58 as recorded; a59's line — read as recorded, or as `move` (its narration's hint of a Repair
 * taken out, or the hint would point the card back at it) — and the move rolled from its offer with a60's
 * dice and reply; then End a Session, the summary answered with a92's reply.
 */
async function playSessionThree(move = null) {
  for (const step of ['a56', 'a58']) {
    await sit.line(step, lineOf(step), { reading: keptReply(RUN, step, 'readLine'), reply: keptReply(RUN, step, 'narratePacedInput') });
  }
  const reading = move ? JSON.stringify({ ...JSON.parse(keptReply(RUN, 'a59', 'readLine')), move }) : keptReply(RUN, 'a59', 'readLine');
  const told = keptReply(RUN, 'a59', 'narratePacedInput');
  const reply = move ? told.replace('\n\n*Seeing the hull sound again would be a Repair.*', '') : told;
  expect(reply === told, 'a59\'s reply as recorded, or with its hint taken out').toBe(!move);
  await sit.line('offer', lineOf('a59'), { reading, reply });
  expect(table.cards(offered).at(-1)?.flags[MODULE_ID].suggestedMove, 'a59 offers the move').toBe(move ?? 'repair');
  // a60: 6 + wits 3 = 9 against 8 and 10, a weak hit.
  await sit.press('repair', offered, '[data-action="sf-paced-roll"]', { dice: actionDice(6, [8, 10]), reply: keptReply(RUN, 'a60', 'narrateResolution') });
  sit.script.when(isSummary, keptReply(SUMMARY.run, SUMMARY.step, 'getRollingSessionSummary'));
  await sit.command('end', '!end-session', { dialog: { 'input[name="questFocus"]': '', 'input[name="connectionFocus"]': '' }, calls: { summary: isSummary } });
  expect(sit.state().sessionActive, 'the session is ended').toBe(false);
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept run (setup): a60 was the Repair\'s weak hit, and a92\'s summary told it done, on the cutter, from a line that said neither', () => {
    expect(at('a60', 'narrateResolution').user).toContain('[MOVE: Repair +wits] [ROLL: Action: 6 + 3 = 9 vs Challenge: 8, 10] [OUTCOME: Weak Hit]');
    const a92 = keptRun(SUMMARY.run).exchanges.find(e => e.step === SUMMARY.step && e.kind === SUMMARY.kind);
    expect(a92.user).toContain('[4] Mira Kestrel — Repair (+wits), weak hit\nTOLD AS:');
    expect(a92.user).not.toContain(S.values.begun);
    expect(keptReply(SUMMARY.run, SUMMARY.step, 'getRollingSessionSummary')).toContain('Mira repaired the cutter\'s damaged plating and power run by hand');
    expect(['a56', 'a58', 'a59'].map(lineOf)).toEqual(['What is the raider cutter called?', 'I rest aboard until the next morning.',
      'I see to the hull and the systems the cutter\'s fire damaged, patching the plating and rerouting power where the berth took hits.']);
  });

  it('played through session 3\'s first beats and End a Session, its contract holds: the summary is written from the Repair begun, its points unspent, on the Kobayashi IV', async () => {
    await stage();
    await playSessionThree();
    expect(table.cards(f => f.moveResolution && f.repairPoints).at(-1)?.flags[MODULE_ID].repairPoints, 'the weak hit\'s card offers its points, unspent').toEqual({ outcome: 'weak' });
    const call = summaryCall();
    expect(call, 'End a Session made the summary').toBeTruthy();
    expect(call.model, 'the summary is the continuity scribe\'s, not the narrator\'s').not.toBe('claude-sonnet-5-5');
    // The Kobayashi IV is the characters' own ship, said before the session's beats (issue #407).
    expect(sit.views().request.summary).toMatch(/^## THE CHARACTERS' SHIP — their own: [^\n]*\n\n- Kobayashi IV docked at Bleakhold Station \(Cinder Expanse\)$/m);
    expectContract(S, sit.views(), { depth: 1 });
    expectKeptRequests(S, sit);
  }, 60_000);

  it('control: the same line read as Face Danger — a hit that waits on no spend — is told to the summary with nothing begun and nothing to spend', async () => {
    await stage();
    await playSessionThree('face_danger');
    const checks = S.contract.filter(c => c.view === 'request' && c.beat === 'summary');
    expect(checks.length, 'the contract reads the summary\'s request').toBeGreaterThan(0);
    expect(sit.views().request.summary, 'the summary is made').toMatch(/\[\d+\] Mira Kestrel — Face Danger \(\+wits\), weak hit/);
    expect(checks.filter(c => evaluate(c, sit.views(), S.values).ok).map(c => c.id), 'none of the summary checks holds for a hit that spends nothing').toEqual([]);
  }, 60_000);
  it('a summary that tells the Repair done is sent back once, with the record\'s line, and the summary kept is the one that tells it begun (issue #410)', async () => {
    await stage();
    sit.script.when(isSentBack, (call) => {
      const id = /tells \[(\d+)\] as done/.exec(call.userText)[1];
      return JSON.stringify([{ text: 'Mira began repairing the Kobayashi IV\'s hull and power run, and the work is not yet finished.', because: [id] }]);
    });
    await playSessionThree();
    const askings = summaryAskings();
    expect(askings.length, 'the first asking, and one sent back').toBe(2);
    expect(askings[1].userText).toContain('Your sentence "Mira repaired the cutter\'s damaged plating and power run by hand');
    expect(askings[1].userText).toContain(`Repair (+wits) on “${S.values.ship}”, weak hit — ${S.values.begun}, ${S.values.unspent}.`);
    expect(askings[1].userText).toContain('the work is begun, not finished');
    expect(storedSummary()).toContain('Mira began repairing the Kobayashi IV');
    expect(storedSummary(), 'nothing told as repaired').not.toMatch(/repaired/i);
  }, 60_000);

  it('…and a summary that tells it done again is kept with the record\'s own line in that sentence\'s place', async () => {
    await stage();
    sit.script.when(isSentBack, keptReply(SUMMARY.run, SUMMARY.step, 'getRollingSessionSummary'));
    await playSessionThree();
    expect(summaryAskings().length, 'asked again once, never a third time').toBe(2);
    expect(storedSummary()).toContain(`Mira Kestrel — Repair (+wits) on “${S.values.ship}”, weak hit — ${S.values.begun}, ${S.values.unspent}.`);
    expect(storedSummary(), 'nothing told as repaired').not.toMatch(/repaired/i);
  }, 60_000);

  it('control: a hit that waits on no spend may be told done — the summary is asked once', async () => {
    await stage();
    await playSessionThree('face_danger');
    expect(summaryAskings().length).toBe(1);
  }, 60_000);
});
