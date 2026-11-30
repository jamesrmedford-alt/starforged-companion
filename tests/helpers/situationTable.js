/**
 * STARFORGED COMPANION
 * tests/helpers/situationTable.js — depth 1 of the situations (issue #405)
 *
 * A situation (test/ci/playwright/situations/list.json) is played here as a
 * table plays it: a booted table (multiClient.js), the module's real
 * pipeline, and Claude and the dice answered at their boundaries — the
 * narrator with the reply a kept run recorded for the beat, the move's dice
 * with the faces the beat rolled. Nothing in src/ is mocked: a typed line goes
 * through the reader and the router, a card's button posts its move, the GM
 * accepts the move's confirmation, and the narration's reply is applied as
 * the pipeline applies it.
 *
 * What a beat leaves is read through the views the list's contracts name
 * (lib/situations.mjs): each beat's narrator request, the record after it,
 * and the recap's source — what `!recap` sends.
 *
 *   const sit = new SituationTable(table);
 *   await sit.stage({ state, actors, tracks });
 *   await sit.forced('tda', 'take_decisive_action', words, { dice, reply });
 *   await sit.line('next', 'I wait by the hatch.', { reading, reply });
 *   await sit.recap();
 *   expectContract(situation('S5'), sit.views(), { depth: 1 });
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from './multiClient.js';
import { scriptClaude, isReaderCall, readerReply } from './faults.js';
import { installMoveDice, installSeededRandom, uniformFor } from './scriptedDice.js';
import { parseHTML } from './cardDom.js';
import { withLiveDocuments } from './liveDocuments.js';
import { CampaignStateSchema } from '../../src/schemas.js';
import { checksAt, evaluate, askedBeats, recordText, AFTER_ALL, premisesAt, showsKnown } from '../../test/ci/playwright/lib/situations.mjs';
import { requestHash } from '../../test/ci/playwright/lib/judges.mjs';

export { MODULE_ID };
export const GM = 'gm-1';
export const PLAYER = 'pl-1';
const NARRATION_MODEL = 'claude-sonnet-5-5';

const EXPLORATIONS = fileURLToPath(new URL('../../test/ci/playwright/explorations/', import.meta.url));
const REQUESTS = fileURLToPath(new URL('../../test/ci/playwright/situations/requests/', import.meta.url));
const recordings = new Map();

/** A kept run's recording (replay.json), read once. */
export function keptRun(dir) {
  if (!recordings.has(dir)) recordings.set(dir, JSON.parse(readFileSync(`${EXPLORATIONS}${dir}/replay.json`, 'utf8')).recording);
  return recordings.get(dir);
}

/** The text a kept exchange's reply held. */
function replyText(exchange) {
  const r = exchange?.response;
  return typeof r === 'object' ? (r?.content ?? []).map(c => c.text ?? '').join('') : String(r ?? '');
}

/**
 * The reply a kept run recorded for a step's call of a kind (the kind's
 * last segment, e.g. "narrateResolution" or "readLine").
 */
export function keptReply(dir, step, kind) {
  const exchange = keptRun(dir).exchanges.find(e => e.step === step && new RegExp(`(^|>)${kind}$`).test(e.kind ?? ''));
  if (!exchange) throw new Error(`situationTable: ${dir} has no ${kind} at ${step}`);
  return replyText(exchange);
}

/** Whether a Claude call is the narrator's (its system prompt opens on the narrator's role). */
const isNarratorCall = (call) => call?.model === NARRATION_MODEL && !isReaderCall(call)
  && String(call?.system ?? '').startsWith('## NARRATOR ROLE AND VOICE');

/** Whether a narrator call is the campaign recap's. */
const isRecapCall = (call) => isNarratorCall(call) && /Write a campaign recap of/.test(call?.userText ?? '');

/** Whether a Claude call is the consistency audit's (consistencyCheck.js buildAuditPrompt opens so). */
const isAuditCall = (call) => /^You are auditing an Ironsworn: Starforged narrator response\b/.test(call?.system ?? '');


/**
 * The record as a list of lines, the `record` view's text: each player
 * character's sheet ("sheet Mira Kestrel: health 5, spirit 5, supply 5,
 * momentum 2"), each standing scene truth with its basis ("truth [dice] The
 * Ashen Wake — You prevail…"), the scene's frame with the pronouns it
 * carries, and each hidden plan by what play has shown of it — never its
 * text, which is no record of play.
 *
 * @param {Object} state — campaignState
 * @param {Array<Object>} [plans] — the Secrets journal's plan records
 * @param {Array<Object>} [pcs] — the player characters' actors
 * @returns {string}
 */
function recordLines(state, plans = [], pcs = [], nameOf = null, drafts = []) {
  return recordText({
    nameOf,
    drafts,
    pcs: pcs.map(pc => ({ name: pc?.name, health: pc?.system?.health?.value, spirit: pc?.system?.spirit?.value, supply: pc?.system?.supply?.value, momentum: pc?.system?.momentum?.value })),
    truths: state?.sceneTruths ?? [],
    frame: state?.sceneFrame ?? null,
    plans,
  });
}

/**
 * Serve `faces` (d100 faces, in order) to the oracle roller's reads and to
 * nothing else, until restore() — told by the stack, as installMoveDice
 * tells a move's dice: a campaign clock's Ask the Oracle at Begin a Session,
 * an `!oracle` question. Every other caller, and the roller once the queue
 * is empty, gets the Math.random in place before.
 *
 * @param {number[]} faces — mutated in place
 * @returns {{ restore(): void }}
 */
function installOracleDice(faces) {
  const before = Math.random;
  const dice = () => {
    if (faces.length && /[\\/]src[\\/]oracles[\\/]roller\.js/.test(new Error('who rolls').stack ?? '')) return uniformFor(faces.shift(), 100);
    return before();
  };
  Math.random = dice;
  return { restore() { if (Math.random === dice) Math.random = before; } };
}

/**
 * Serve crypto.randomUUID from a counter, until restore(): a narration's id
 * (newNarrationId), a truth's and a scene's are minted from it, and a vow's
 * plan is named for its narration's id — so a request that names one would
 * differ on every run, and its kept copy (expectKeptRequests) never match.
 * Counted from 1 at each staging, the seed in the second group.
 *
 * @param {number} seed
 * @returns {{ restore(): void }}
 */
function installSeededIds(seed) {
  const crypto = globalThis.crypto;
  if (!crypto) return { restore() {} };
  let n = 0;
  const uuid = () => {
    n += 1;
    return `${n.toString(16).padStart(8, '0')}-${(seed & 0xffff).toString(16).padStart(4, '0')}-4000-8000-000000000000`;
  };
  crypto.randomUUID = uuid;
  return { restore() { if (crypto.randomUUID === uuid) delete crypto.randomUUID; } };
}

/**
 * A booted table for a situation file: the GM (with a Claude key once
 * staged) and Pat, who plays the situation's character. Its journals and
 * Items are live documents (liveDocuments.js): the session record, the
 * Secrets journal and the progress tracks are written as Foundry writes them.
 */
export const bootSituationTable = async () => withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));

export class SituationTable {
  static #random = null;

  /** Put Math.random and crypto.randomUUID back (the test file's afterEach). */
  static release() {
    SituationTable.#random?.restore();
    SituationTable.#random = null;
  }

  constructor(table) {
    this.table = table;
    this.dice = [];           // Math.random reads for the module's next dice (installMoveDice)
    this.oracle = [];         // d100 faces for the oracle roller's next reads (installOracleDice)
    this.beats = new Map();   // beat id → { calls, record }
    this.recapCall = null;
    this.reading = null;      // the reader's reply for the beat under way
    this.reply = null;        // the narrator's reply for the beat under way
  }

  /**
   * Reset the table to a situation's start: the world's settings and
   * campaignState over a session begun a moment ago (session s-1, scene
   * sc-1), the character Pat plays, any other actors, and the open progress
   * tracks. Ids (Math.random's and crypto.randomUUID's) and oracle rolls
   * come from a fixed seed; the move's dice from the beat.
   *
   * @param {{ state?: Object, settings?: Object, pc?: Object, actors?: Array<Object>, tracks?: Array<Object>|null, seed?: number }} [opts]
   */
  async stage({ state = {}, settings = {}, pc = {}, actors = [], tracks = null, seed = 405 } = {}) {
    SituationTable.release();
    this.dice.length = 0;
    this.oracle.length = 0;
    this.beats.clear();
    this.recapCall = null;
    const now = new Date().toISOString();
    await this.table.reset({ world: { settings: {
      chronicleAutoEntry: false, autoSeedConnection: false, narratorSessionSummary: false, sessionLogAutoWrite: false, ...settings,
      campaignState: {
        ...CampaignStateSchema,
        sessionActive: true, currentSessionId: 's-1', sessionStartedId: 's-1', sessionNumber: 1,
        sessionActiveStartedAt: now, lastSessionTimestamp: now, currentSceneId: 'sc-1',
        sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-1' }, recentOracles: [], clocks: [],
        ...state,
      },
    } } });
    const stream = installSeededRandom(seed);
    const ids = installSeededIds(seed);
    const dice = installMoveDice(this.dice);
    const oracle = installOracleDice(this.oracle);
    SituationTable.#random = { restore() { oracle.restore(); dice.restore(); ids.restore(); stream.restore(); } };
    await this.table.setClaudeKey(GM, 'sk-ant-situation');
    // Mira Kestrel as round 11 played her (its requests' CHARACTER block).
    this.table.addActor({ id: 'pc-mira', name: 'Mira Kestrel', ownership: { [PLAYER]: 3 }, ...pc,
      system: { edge: 2, heart: 2, iron: 1, shadow: 1, wits: 3, supply: { value: 5 }, momentum: { value: 5 }, ...(pc.system ?? {}) } });
    for (const a of actors) this.table.addActor(a);
    if (tracks) {
      await this.client(GM).run(() => JournalEntry.create({ name: 'Starforged Progress Tracks', ownership: { default: 0 }, flags: { [MODULE_ID]: { tracks } } }));
    }
    this.script = scriptClaude(this.table, { fallback: (call) => this.#answer(call) });
    await this.quiet();
  }

  /** Put Math.random back (the test file's afterEach). */
  unstage() {
    SituationTable.release();
  }

  #answer(call) {
    if (isReaderCall(call)) return this.reading ?? readerReply({ category: 'social' });
    if (call.model !== NARRATION_MODEL) return '{}';
    if (isRecapCall(call)) return '{}';
    const reply = typeof this.reply === 'function' ? this.reply(call) : this.reply;
    return reply ?? 'The station hums. Nothing moves.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
  }

  client(id) { return this.table.client(id); }

  /** The campaignState as the world holds it. */
  state() { return this.table.world.campaignState(); }

  /** The record as it stands (recordLines): Pat's character's sheet, the scene, the plans, the drafts pending. */
  record() {
    // An entity subject is named by its card: the actor that hosts it, by its id or its record's.
    const nameOf = (id) => this.table.actors.contents.find(a => a.id === id || a.flags?.[MODULE_ID]?.entityId === id)?.name ?? null;
    // The people drafted and still pending: each draft card's rows not yet confirmed or dismissed.
    const drafts = this.table.cards(f => f.draftEntityCard).flatMap(m => m.flags[MODULE_ID].drafts ?? []).filter(d => d?.status === 'pending' && d?.name).map(d => d.name);
    return recordLines(this.state(), this.plans(), [this.table.actors.get('pc-mira')].filter(Boolean), nameOf, drafts);
  }

  /** Every plan record in the Secrets journal, as stored. */
  plans() {
    const journal = this.client(GM).run(() => game.journal.find(j => j.flags?.[MODULE_ID]?.worldJournalCategory === 'secrets')) ?? null;
    return (journal?.pages?.contents ?? []).map(p => p.flags?.[MODULE_ID]?.secretEntry).filter(Boolean);
  }

  /**
   * Until nothing is in flight: every hook delivered, every handler settled.
   * A move stops at its confirmation on the GM's page; the GM accepts it as
   * it stands, and the move goes on (tests/helpers/sequence/world.js).
   */
  async quiet() {
    for (let round = 0; round < 10; round += 1) {
      await this.table.settle();
      if (!(await this.#acceptConfirmation())) break;
    }
    await this.table.drain();
    const record = await this.client(GM).import('../../src/record/record.js');
    await this.client(GM).run(() => record.recordSettled());
    await this.table.settle();
  }

  async #acceptConfirmation() {
    const gm = this.client(GM);
    const panel = await gm.import('../../src/ui/settingsPanel.js');
    const dialog = panel.MoveConfirmDialog.pending;
    if (!dialog) return false;
    dialog.element = parseHTML('');
    await gm.run(() => panel.MoveConfirmDialog.DEFAULT_OPTIONS.actions.accept.call(dialog));
    return true;
  }

  /**
   * Run `work` as beat `id`: the Claude calls made while it plays are the
   * beat's. `reply` is the narrator's reply — or, for a beat that narrates
   * more than once (Begin a Session's clock, then its opening), a function of
   * the call; `calls` names a beat's narrations by a test of the call, each
   * then a beat of its own for the request view.
   */
  async #beat(id, { reading = null, reply = null, dice = [], oracle = [], calls = null } = {}, work) {
    this.reading = reading;
    this.reply = reply;
    this.dice.push(...dice);
    this.oracle.push(...oracle);
    const from = this.table.claude.calls.length;
    await work();
    await this.quiet();
    this.beats.set(id, { calls: this.table.claude.calls.slice(from), record: this.record() });
    for (const [name, test] of Object.entries(calls ?? {})) {
      this.beats.set(name, { calls: this.beats.get(id).calls.filter(c => isNarratorCall(c) && test(c)), record: this.beats.get(id).record });
    }
    this.reading = null;
    this.reply = null;
    return this.beats.get(id);
  }

  /**
   * Pat types a line of play as the character. `reading` is the reader's
   * reply (a kept run's, or faults.js readerReply), `reply` the narrator's,
   * `dice` the move's Math.random reads if the line rolls one.
   */
  line(id, text, opts = {}) {
    return this.#beat(id, opts, () => this.client(PLAYER).chat(text, { speaker: { actor: 'pc-mira', alias: 'Mira Kestrel' } }));
  }

  /**
   * A move as a card's button posts it: forced, spoken as the character, by
   * Pat — its words the card's, not the player's (`madeLine`, as
   * cardActions.js posts a button's move: issue #388 #10).
   */
  forced(id, moveId, text, { target = null, targetId = null, madeLine = true, ...opts } = {}) {
    return this.#beat(id, opts, () => this.client(PLAYER).chat(text, {
      speaker: { actor: 'pc-mira', alias: 'Mira Kestrel' },
      flags: { [MODULE_ID]: {
        bypassPacing: true, forcedMoveId: moveId, deferWhileBusy: true, ...(madeLine ? { madeLine: true } : {}),
        ...(target ? { forcedMoveTarget: target } : {}),
        ...(targetId ? { forcedMoveTargetId: targetId } : {}),
      } },
    }));
  }

  /** A button on the newest card whose module flags satisfy `pred` — the `index`th of `selector` — pressed by `by`. */
  press(id, pred, selector, { by = PLAYER, index = 0, ...opts } = {}) {
    return this.#beat(id, opts, async () => {
      const card = this.table.cards(pred).at(-1);
      if (!card) throw new Error(`situationTable: no card for beat ${id}`);
      this.client(by).click(card._id ?? card.id, selector, { index });
    });
  }

  /** A chat command typed by `by`, its dialog answered with `values` if it opens one. */
  command(id, text, { by = GM, dialog = null, ...opts } = {}) {
    return this.#beat(id, opts, async () => {
      if (dialog) this.client(by).answerDialogs(d => d.submit(dialog));
      await this.client(by).chat(text);
    });
  }

  /** `!recap`, as the GM types it: the recap's request is its source. */
  async recap() {
    const beat = await this.command('recap', '!recap');
    this.recapCall = beat.calls.find(isRecapCall) ?? null;
    return this.recapCall;
  }

  /** A beat's narrator calls (not the recap's), in order. */
  narrations(id) {
    return (this.beats.get(id)?.calls ?? []).filter(c => isNarratorCall(c) && !isRecapCall(c));
  }

  /** The request a beat's first narration sent: its system prompt, then its user message. */
  request(id) {
    const call = this.narrations(id)[0];
    return call ? `${call.system ?? ''}\n\n${call.userText ?? ''}` : null;
  }

  /** The request the consistency audit sent after a beat's narration (its first): its system prompt, then its user message. */
  audit(id) {
    const call = (this.beats.get(id)?.calls ?? []).find(isAuditCall);
    return call ? `${call.system ?? ''}\n\n${call.userText ?? ''}` : null;
  }

  /**
   * The views a contract's checks read at depth 1 (lib/situations.mjs
   * VIEWS): `request` and `audit` by beat, `record` after each beat and as
   * the world stands now, `recap` as `!recap` sent it.
   */
  views() {
    const request = {};
    const audit = {};
    const record = { [AFTER_ALL]: this.record() };
    for (const [id, beat] of this.beats) {
      const text = this.request(id);
      if (text !== null) request[id] = text;
      const audited = this.audit(id);
      if (audited !== null) audit[id] = audited;
      record[id] = beat.record;
    }
    return { request, audit, record, recap: this.recapCall ? String(this.recapCall.userText ?? '') : null };
  }
}

/**
 * Assert every check of a situation's contract that a depth can see, against
 * the views a depth's vehicle read. A check whose view the vehicle did not
 * produce fails: a situation is played to every view its contract names. A
 * check marked `known` (a known-issues id) is an open fault the situation
 * found: it is asserted to fail still, so the fix that mends it must take
 * the mark off — the list says what is broken as plainly as what holds.
 *
 * @param {Object} situation — one of the list's
 * @param {Object} views
 * @param {{ depth: number }} opts
 */
export function expectContract(situation, views, { depth }) {
  // The situation is staged as its premises say (lib/situations.mjs premisesAt): its checks mean something.
  for (const premise of premisesAt(situation, depth)) {
    const result = evaluate(premise, views, situation.values);
    expect(result.ok, `${premise.id} — the situation is not staged: ${premise.why}${result.detail ? `: ${result.detail}` : ''}`).toBe(true);
  }
  const checks = checksAt(situation, depth);
  expect(checks.length, `${situation.id} has checks at depth ${depth}`).toBeGreaterThan(0);
  for (const check of checks) {
    const result = evaluate(check, views, situation.values);
    if (check.known) {
      expect(result.ok, `${check.id} is marked known (${check.known}) and now holds — the fault is mended: take the mark off`).toBe(false);
      // …and fails as its fault does, not because a view is missing or another text broke it.
      expect(showsKnown(check, result, situation.values), `${check.id} fails, but not as ${check.known} shows ("${check.knownShows}"): ${result.detail}`).toBe(true);
      continue;
    }
    expect(result.ok, `${check.id} — ${check.why}${result.detail ? `: ${result.detail}` : ''}`).toBe(true);
  }
}

/**
 * The narrator requests a situation's depth 2 asks again (lib/situations.mjs
 * askedBeats), as this table built them. With SITUATIONS_EXPORT set they are
 * written to test/ci/playwright/situations/requests/<id>.json (or, with a
 * directory for its value, there); otherwise each is held to the one kept
 * there: a request changed since it was exported is a stale depth-2 measure,
 * as a changed judge prompt is (judgeMeasure.test.js) — export it again, then
 * ask it again live (test/ci/playwright/situations.mjs).
 *
 * @param {Object} situation
 * @param {SituationTable} sit
 */
export function expectKeptRequests(situation, sit) {
  const built = {};
  for (const id of askedBeats(situation)) {
    const call = sit.narrations(id)[0];
    expect(call, `${situation.id}: beat "${id}" is asked at depth 2, and it narrated nothing`).toBeTruthy();
    built[id] = { hash: requestHash(call.body), body: call.body };
  }
  const exportTo = process.env.SITUATIONS_EXPORT;
  if (exportTo) {
    const dir = exportTo === '1' ? REQUESTS : exportTo;
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, `${situation.id}.json`), `${JSON.stringify({ situation: situation.id, beats: built }, null, 1)}\n`);
    return;
  }
  const file = path.join(REQUESTS, `${situation.id}.json`);
  expect(existsSync(file), `${situation.id}: no kept requests — export them: SITUATIONS_EXPORT=1 npx vitest run ${situation.depths['1']}`).toBe(true);
  const kept = JSON.parse(readFileSync(file, 'utf8'));
  for (const [id, b] of Object.entries(built)) {
    expect(b.hash, `${situation.id}@${id}: its request changed since it was exported and asked — export it again (SITUATIONS_EXPORT=1 npx vitest run ${situation.depths['1']}) and ask it again live (test/ci/playwright/situations.mjs)`).toBe(kept.beats?.[id]?.hash);
  }
  expect(Object.keys(kept.beats ?? {}).sort(), `${situation.id}: the kept requests are the beats depth 2 asks`).toEqual(Object.keys(built).sort());
}
