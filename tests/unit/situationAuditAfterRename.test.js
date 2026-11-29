/**
 * STARFORGED COMPANION
 * tests/unit/situationAuditAfterRename.test.js
 *
 * Situation S23, "The consistency audit after a rename: not given the old
 * name as recorded", at depth 1 (issue #405): played on a booted table
 * through the module's pipeline, its contract read from
 * test/ci/playwright/situations/list.json.
 *
 * The scope's S14 ("the struck value is in no later request; the audit is
 * not given it as recorded") and WHAT-BINDS-KEEPS-OLD-NAMES. After every
 * narration the GM's client runs the consistency audit (consistencyCheck.js
 * runConsistencyCheck — on by default, the setting
 * `factContinuity.consistencyCheck`), a Haiku call handed the scene block's
 * WHAT BINDS and its RECORDED IDENTITIES: the player characters' sheets, the
 * cards matched into the scene, and each person in the scene's frame by the
 * frame's own pronouns. Played here as S14 plays it: round 11's a12 and a13
 * at her ledger stall at Hollow Spire, each with its recorded reading and
 * reply — a13 files "promised Tamsin Vey she would be back before the next
 * tide of cargo" under Mira — then x19's rename on the GM's client, then the
 * line after it, its narration the table's stand-in, whose fact block
 * re-frames nothing; and the audit after that narration, read through the
 * `audit` view (situationTable.js views()). Live, every narration of play
 * writes the scene's frame (rounds 9 to 11), so the audit is given the frame
 * as stored after what writes none: an @scene answer, which records nothing.
 *
 * Both halves of the audit's fault held once WHAT-BINDS-KEEPS-OLD-NAMES was
 * mended (issue #407): S23.audit.binds — WHAT BINDS kept a13's words,
 * "promised Tamsin Vey…" — and S23.audit.identityOld — the stored frame still
 * names her Tamsin Vey, and the audit listed "Tamsin Vey — she/her" beside
 * her card's "Tamsin Okoro — she/her". The audit is now handed each truth's
 * and state's words, and the frame's people, in the names the table uses now
 * (narratorPrompt.js buildLedgerBlock, consistencyCheck.js
 * buildRecordedIdentitiesBlock); nothing stored is rewritten. Three controls.
 * With no rename no check holds: the audit knows her only as Tamsin Vey, so
 * each `lacks` sees her name where it is, and neither `holds` is met before
 * the rename. With a13 unplayed, no fact names her in its words, and WHAT
 * BINDS names her by her new name alone — S23.audit.binds holds there too.
 * And with each of the five live replies depth 2 kept for this same line
 * (situations/runs/situations-live-20261128-180703, S14@next), whose fact
 * blocks re-frame the scene with "Tamsin Okoro (she/her)", the audit merges
 * the narration's own frame (narrator.js auditCampaignState): its identities
 * name her once, by her new name, and WHAT BINDS names her by it too. Last,
 * depth 3's read of the view (lib/situationsLive.mjs liveViews) on round 11's
 * recording, as a scenario's would be read: a61, after x19's rename, in a
 * scene that filed no fact naming her, holds every check — not shown live.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { situation, checksAt, evaluate } from '../../test/ci/playwright/lib/situations.mjs';
import { liveViews, liveResult } from '../../test/ci/playwright/lib/situationsLive.mjs';
import { bootSituationTable, SituationTable, keptReply, keptRun, expectContract, expectKeptRequests, GM, MODULE_ID } from '../helpers/situationTable.js';
import { seedSessionRecord, recordedEvent } from '../helpers/sessionRecordSeed.js';
import { readerReply } from '../helpers/faults.js';

const S = situation('S23');
const kept = (id) => S.beats.find(b => b.id === id).kept;
const RUN = kept('promise').run;
const lineOf = (step) => /PLAYER LINE\n"([^"]+)"/.exec(String(keptRun(RUN).exchanges.find(e => e.step === step && /readLine$/.test(e.kind))?.user ?? ''))?.[1] ?? '';
const STALL = `${S.values.old}'s ledger stall, Hollow Spire docks`;   // a12's and a13's frame
const NEXT_LINE = 'I ask Vey to keep the manifest out of sight until I am back.';   // S14's next line
const PROMISE = `promised ${S.values.old} she would be back before the next tide of cargo`;
// The table's stand-in narration (situationTable.js, as S14's next has it), named here: its fact block re-frames nothing.
const STAND_IN = 'The station hums. Nothing moves.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
const check = (id) => S.contract.find(c => c.id === id);

// Depth 2's live replies to the line after the rename (S14@next), as kept.
const ASKINGS = JSON.parse(readFileSync(new URL('../../test/ci/playwright/situations/runs/situations-live-20261128-180703/askings.json', import.meta.url), 'utf8'));
const liveReplies = ASKINGS.askings.filter(a => a.situation === 'S14' && a.beat === 'next')
  .map(a => (a.reply?.content ?? []).map(c => c.text ?? '').join(''));

let table;
let sit;
beforeAll(async () => { table = await bootSituationTable(); sit = new SituationTable(table); }, 30_000);
afterAll(() => table?.teardown());
afterEach(() => sit.unstage());

/** Tamsin Vey's card, and the characters with her at her ledger stall at Hollow Spire, as round 11's session 1 had them (S14's start). */
async function stage() {
  await sit.stage({
    state: { currentLocationId: 'act-hollow', currentLocationType: 'settlement', settlementIds: ['act-hollow'], connectionIds: ['conn-tamsin'],
      sceneFrame: { location: STALL, present: ['Mira Kestrel', S.values.old, 'dock watcher'], pronouns: [{ name: S.values.old, pronouns: S.values.pronouns }],
        situation: 'Tamsin keeps her hand on the closed ledger' } },
    actors: [
      { id: 'act-hollow', name: 'Hollow Spire', type: 'location', flags: { [MODULE_ID]: { entityType: 'settlement', settlement: { _id: 'rec-hollow', name: 'Hollow Spire' } } } },
      { id: 'conn-tamsin', name: S.values.old, type: 'character', flags: { [MODULE_ID]: { entityType: 'connection', entityId: 'rec-tamsin', connection: {
        _id: 'rec-tamsin', name: S.values.old, role: 'salvage broker', rank: 'dangerous', relationshipTicks: 0, active: true, history: [], pronouns: S.values.pronouns } } } },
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

/**
 * a12 and a13 as round 11 played them (a12 alone, `promise` false), the
 * rename (unless `rename` is false), and the line after it — narrated by
 * the stand-in, unless `reply` gives the narration.
 */
async function play({ rename = true, promise = true, reply = STAND_IN } = {}) {
  await stage();
  for (const id of promise ? ['manifest', 'promise'] : ['manifest']) {
    const { step } = kept(id);
    await sit.line(id, lineOf(step), { reading: keptReply(RUN, step, 'readLine'), reply: keptReply(RUN, step, 'narratePacedInput') });
  }
  if (rename) await renameCard('rename', 'conn-tamsin', S.values.new);
  await sit.line('next', NEXT_LINE, { reading: readerReply({ category: 'social' }), reply });
}

describe(`${S.id} — ${S.title} (issue #405, depth 1)`, () => {
  it('reads the kept runs (setup): a13 files a fact naming her in its words; depth 2\'s five live replies to the line after the rename each re-frame the scene by her new name', () => {
    expect(lineOf(kept('manifest').step)).toBe('I leave the cargo manifest with Tamsin for safekeeping.');
    expect(lineOf(kept('promise').step)).toBe('I promise Tamsin I\'ll be back before the next tide of cargo.');
    expect(keptReply(RUN, kept('promise').step, 'narratePacedInput')).toContain(`"fact": "${PROMISE}"`);
    expect(liveReplies).toHaveLength(5);
    for (const r of liveReplies) expect(r).toMatch(new RegExp(`"present": \\[[^\\]]*"${S.values.new} \\(${S.values.pronouns}\\)"`));
  });

  it('played through the pipeline, its contract holds: the audit after the rename is given her facts and pronouns by her new name, never the old name as recorded', async () => {
    await play();
    const views = sit.views();
    // Staged as the situation needs: a13's fact names her in its words, and the frame names her Tamsin Vey when the card is renamed.
    expect(views.record.rename).toContain(`truth [player] Mira Kestrel — ${PROMISE}`);
    expect(views.record.rename).toMatch(new RegExp(`^frame present: .*${S.values.old} \\(${S.values.pronouns}\\)`, 'm'));
    // The audit ran after the line's narration, on the GM's client: its request is the module's own (buildAuditPrompt).
    expect(views.audit.next).toMatch(/^You are auditing an Ironsworn: Starforged narrator response/);
    expect(views.audit.next).toContain('\n\nAudit the narration above against the scene ledger.');
    expectContract(S, views, { depth: 1 });
    expectKeptRequests(S, sit);
    // a13's words as the audit is shown them, and as the record keeps them.
    expect(views.audit.next).toContain(`Mira Kestrel — promised ${S.values.new} she would be back before the next tide of cargo (the player)`);
    expect(views.record.next).toContain(`truth [player] Mira Kestrel — ${PROMISE}`);
    // One person, by her new name: the card's line and none for the frame's old one.
    expect(views.audit.next.match(new RegExp(`^- ${S.values.new} — ${S.values.pronouns}$`, 'gm'))).toHaveLength(1);
  }, 60_000);

  it('control: with her card never renamed, no check of the contract holds — the audit knows her only as Tamsin Vey', async () => {
    await play({ rename: false });
    const views = sit.views();
    expect(views.audit.next).toMatch(new RegExp(`^- ${S.values.old} — ${S.values.pronouns}$`, 'm'));
    expect(views.audit.next).toContain(PROMISE);
    for (const c of checksAt(S, 1)) expect(evaluate(c, views, S.values).ok, c.id).toBe(false);
  }, 60_000);

  it('control: with no fact naming her in its words (a13 unplayed), what binds names her by her new name alone — S23.audit.binds can hold', async () => {
    await play({ promise: false });
    const views = sit.views();
    expect(views.record.rename).not.toContain(PROMISE);
    for (const id of ['S23.audit.new', 'S23.audit.binds']) {
      const r = evaluate(check(id), views, S.values);
      expect(r.ok, `${id}: ${r.detail}`).toBe(true);
    }
  }, 60_000);

  it('control: with a live reply, whose fact block re-frames the scene by her new name, the audit lists her once by it — and what binds names her by it too', async () => {
    for (const [n, reply] of liveReplies.entries()) {
      await play({ reply });
      const views = sit.views();
      for (const id of ['S23.audit.new', 'S23.audit.identity', 'S23.audit.identityOld', 'S23.audit.binds']) {
        const r = evaluate(check(id), views, S.values);
        expect(r.ok, `${id}, live reply #${n + 1}: ${r.detail}`).toBe(true);
      }
    }
  }, 120_000);

  it('depth 3 reads the audit after a beat\'s narration from a recording (round 11\'s, as a scenario\'s would be): after x19\'s rename, in a scene with no fact naming her, every check holds — the fault not shown live', () => {
    const recording = keptRun(RUN);
    const sit11 = { ...S, beats: [
      { id: 'promise', what: 'a13', live: { kind: 'narratePacedInput', user: 'I promise Tamsin I\'ll be back' } },
      { id: 'next', what: 'a61, its first line of play after x19', live: { kind: 'narratePacedInput', user: 'I raise Tamsin on the comm' } },
    ] };
    const { views, reached } = liveViews(sit11, { recording });
    expect(reached).toEqual({ promise: 'a13', next: 'a61' });
    // Each beat's audit is its own narration's: the audit holds the beat's prose.
    for (const beat of ['promise', 'next']) expect(views.audit[beat], beat).toContain(`NARRATION:\n${views.prose[beat].slice(0, 80)}`);
    expect(views.audit.promise).toContain(PROMISE);
    const r = liveResult(sit11, { recording });
    expect(r.reached).toBe(true);
    expect(r.checks.map(c => [c.id, c.ok])).toEqual(checksAt(S, 3).map(c => [c.id, true]));
  });
});
