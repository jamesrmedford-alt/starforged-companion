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

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from './multiClient.js';
import { scriptClaude, isReaderCall, readerReply } from './faults.js';
import { installMoveDice, installSeededRandom, uniformFor } from './scriptedDice.js';
import { parseHTML } from './cardDom.js';
import { withLiveDocuments } from './liveDocuments.js';
import { CampaignStateSchema } from '../../src/schemas.js';
import { checksAt, evaluate, AFTER_ALL } from '../../test/ci/playwright/lib/situations.mjs';

export { MODULE_ID };
export const GM = 'gm-1';
const PLAYER = 'pl-1';
const NARRATION_MODEL = 'claude-sonnet-5-5';

const EXPLORATIONS = fileURLToPath(new URL('../../test/ci/playwright/explorations/', import.meta.url));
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

const BASIS_TAG = (basis) => `[${basis ?? 'none'}]`;
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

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
function recordLines(state, plans = [], pcs = []) {
  const lines = [];
  for (const pc of pcs) {
    const meter = (k) => pc?.system?.[k]?.value ?? '?';
    lines.push(`sheet ${clean(pc?.name)}: health ${meter('health')}, spirit ${meter('spirit')}, supply ${meter('supply')}, momentum ${meter('momentum')}`);
  }
  for (const t of state?.sceneTruths ?? []) {
    if (t?.retracted) continue;
    const subject = clean(typeof t.subject === 'object' ? (t.subject?.name ?? t.subject?.text) : t.subject);
    lines.push(`truth ${BASIS_TAG(t.basis)} ${subject ? `${subject} — ` : ''}${clean(t.fact)}`);
  }
  const frame = state?.sceneFrame;
  if (frame && typeof frame === 'object') {
    const pronounOf = new Map((frame.pronouns ?? []).map(p => [clean(p?.name).toLowerCase(), clean(p?.pronouns)]));
    const present = (frame.present ?? []).map(n => { const p = pronounOf.get(clean(n).toLowerCase()); return p ? `${clean(n)} (${p})` : clean(n); });
    lines.push(`frame present: ${present.join(', ') || 'no one'}; location: ${clean(frame.location) || 'unsaid'}`);
  }
  for (const p of plans) {
    const shown = [p.truthRevealed ? 'truth revealed' : 'truth hidden', ...(p.clues ?? []).filter(c => c?.revealed).map(c => `clue ${c.id} shown`)];
    lines.push(`plan ${p.kind ?? '?'} ${clean(p.subject?.name ?? p.subject?.type)}: ${shown.join(', ')}`);
  }
  return lines.join('\n');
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
 * A booted table for a situation file: the GM (with a Claude key once
 * staged) and Pat, who plays the situation's character. Its journals and
 * Items are live documents (liveDocuments.js): the session record, the
 * Secrets journal and the progress tracks are written as Foundry writes them.
 */
export const bootSituationTable = async () => withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1] }));

export class SituationTable {
  static #random = null;

  /** Put Math.random back (the test file's afterEach). */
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
   * tracks. Ids and oracle rolls come from a fixed seed; the move's dice from
   * the beat.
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
    const dice = installMoveDice(this.dice);
    const oracle = installOracleDice(this.oracle);
    SituationTable.#random = { restore() { oracle.restore(); dice.restore(); stream.restore(); } };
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

  /** The record as it stands (recordLines): Pat's character's sheet, the scene, the plans. */
  record() {
    return recordLines(this.state(), this.plans(), [this.table.actors.get('pc-mira')].filter(Boolean));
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

  /** A move as a card's button posts it: forced, spoken as the character, by Pat. */
  forced(id, moveId, text, { target = null, targetId = null, ...opts } = {}) {
    return this.#beat(id, opts, () => this.client(PLAYER).chat(text, {
      speaker: { actor: 'pc-mira', alias: 'Mira Kestrel' },
      flags: { [MODULE_ID]: {
        bypassPacing: true, forcedMoveId: moveId, deferWhileBusy: true,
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

  /**
   * The views a contract's checks read at depth 1 (lib/situations.mjs
   * VIEWS): `request` by beat, `record` after each beat and as the world
   * stands now, `recap` as `!recap` sent it.
   */
  views() {
    const request = {};
    const record = { [AFTER_ALL]: this.record() };
    for (const [id, beat] of this.beats) {
      const text = this.request(id);
      if (text !== null) request[id] = text;
      record[id] = beat.record;
    }
    return { request, record, recap: this.recapCall ? String(this.recapCall.userText ?? '') : null };
  }
}

/**
 * Assert every check of a situation's contract that a depth can see, against
 * the views a depth's vehicle read. A check whose view the vehicle did not
 * produce fails: a situation is played to every view its contract names.
 *
 * @param {Object} situation — one of the list's
 * @param {Object} views
 * @param {{ depth: number }} opts
 */
export function expectContract(situation, views, { depth }) {
  const checks = checksAt(situation, depth);
  expect(checks.length, `${situation.id} has checks at depth ${depth}`).toBeGreaterThan(0);
  for (const check of checks) {
    const result = evaluate(check, views, situation.values);
    expect(result.ok, `${check.id} — ${check.why}${result.detail ? `: ${result.detail}` : ''}`).toBe(true);
  }
}
