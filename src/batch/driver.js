/**
 * STARFORGED COMPANION
 * src/batch/driver.js — Batch Mode's round driver (issue #340)
 *
 * Batch Mode is an opt-in turn structure a GM switches on from the Companion
 * toolbar. Each round, every participant's Round window asks for their
 * character's action; a player writes one or passes. When every connected
 * participant is ready, or a GM presses Send now, the canonical GM rolls every
 * move for its roller and the narrator tells the whole round as one scene.
 *
 * This module is the round's one writer and its engine, on the canonical GM
 * (isCanonicalGM — single emitter):
 *
 *   - Settings: `batchMode.enabled` (world), `batchMode.round` (world — the
 *     open round, src/batch/round.js), `batchMode.upgradeReceipts` (world —
 *     a committed upgrade the round and its card both refused to save, until
 *     the round decides it), `batchMode.draft` (client — the unsent
 *     draft, which never leaves its browser). Their onChange tells this
 *     client's listeners (the toolbar, the Round window).
 *   - queueRoundWrite: every round write is a pure transition applied to the
 *     latest stored value with no await between the read and the set, through
 *     one write chain on this client. The GM relay queue alone does not cover
 *     the driver, which runs outside it.
 *   - Opening: get-or-create by session and round number — when the mode
 *     turns on, a session begins, a round closes, and on `ready`.
 *   - Readings: readAction (src/moves/movePipeline.js) for each submission,
 *     outside the relay queue, on this client's key; a reading lands only
 *     while its submission is still the entry's.
 *   - Resolution (advanceRound): the move lock (`pendingMove`) is claimed for
 *     the rolls and records, and again for the narration, each released in a
 *     `finally` through the lock's own paths (a refused release retried once,
 *     then told) — never held across the wait for an upgrade decision. Each
 *     acting entry is rolled (rollMove) and recorded
 *     (recordMove) in confirm order; then the upgrades, the one narration
 *     (narrateRound), the close and the next round — and, off the advance
 *     pass, finishMove for each entry (a GM's rider prompt holds no round).
 *   - Recovery (rules/reachability.md §7): a round left rolling, upgrading or
 *     narrating is resumed on the canonical GM's `ready` and when the GM
 *     resolving it leaves; a collecting round's lost readings are started
 *     again then, and when a GM leaves it. A recorded entry is never rolled
 *     again; one with a result card but no record is reported to the GMs as
 *     possibly incomplete.
 *   - In the chat pipeline (handleBatchModeLine): a typed line is table talk;
 *     a card button's move becomes its roller's entry, or waits for the next
 *     round while one resolves. A participant's vow or bond progress roll
 *     made on the system sheet (index.js registerNativeProgressRollHook) is
 *     narrated with the round: its outcome becomes the roller's entry, ready
 *     (takeSheetRoll), or waits for the next round the same way.
 */

import { isCanonicalGM, hasKeyedActiveGM, onGmStoodDown, gmPageCanAct } from "../multiplayer/gmGate.js";
import { pageIsStale, connectionDrops } from "../multiplayer/connectionWatch.js";
import { getPlayerActors, isPlayerCharacterActor } from "../character/actorBridge.js";
import { sessionInPlay, touchSessionActivity } from "../session/lifecycle.js";
import { messageAuthorId, resolveSpeakerActorId } from "../multiplayer/speaker.js";
import { stripHtml } from "../narration/narratorPrompt.js";
import { isXCardActive, narrateRound, narrateResolution } from "../narration/narrator.js";
import {
  readAction,
  interpretationForRoll,
  defaultChoices,
  rollMove,
  recordMove,
  finishMove,
  narrationInputFrom,
} from "../moves/movePipeline.js";
import { resultUpgradeBlocker, resultUpgradeRunningHere } from "../moves/burnMomentum.js";
import { consequenceChosen, laterMoveFollows, openRecordedUpgrades, closeRoundCard } from "../moves/resultUpgrade.js";
import { keepHeldResultsOf, keepEveryHeldResult, recordedCard } from "../moves/heldResult.js";
import { listProgressTracks } from "../ui/progressTracks.js";
import { readMoveSituation } from "../moves/situation.js";
import { checkMove, refusalOf } from "../moves/contracts/gate.js";
import { refusalNote } from "../moves/contracts/obligations.js";
import { resolveRelevance } from "../context/relevanceResolver.js";
import { selectSceneChallengeTrack, moveOutsideSceneChallenge, SCENE_CHALLENGE_VARIANTS } from "../moves/sceneChallenge.js";
import { moveDisplayName } from "../system/i18n.js";
import { checkedTokenDragCourse } from "../sectors/sectorSceneHooks.js";
import { getMischiefDial } from "../ui/settingsPanel.js";
import { recordEvent } from "../record/record.js";
import { recordedSessionNumber } from "../record/summaryView.js";
import {
  ROUND_PHASE,
  ENTRY_STATUS,
  ENTRY_ERROR,
  READING_KIND,
  RoundRefusal,
  storedRound,
  roundIsOpen,
  isResolving,
  entryFor,
  participantsFrom,
  createRound,
  addParticipant,
  closeRound,
  nextRoundNumber,
  offerForcedMove,
  enterSheetRoll,
  isSheetRollEntry,
  takeCardMoves,
  recordReading,
  readingFailed,
  readyToResolve,
  readingsInFlight,
  beginResolution,
  takeOverResolution,
  handBackResolution,
  fixActing,
  markRolling,
  rollBegun,
  markRolled,
  markRecorded,
  markRefused,
  allSettled,
  upgradeStampOwed,
  beginUpgrades,
  decideUpgrade,
  keepUndecidedUpgrades,
  upgradesSettled,
  undecidedUpgrades,
  UPGRADE_IN_FLIGHT_GRACE_MS,
  UPGRADE_IN_FLIGHT_MAX_MS,
  beginNarration,
  claimNarration,
  recoveryPlan,
  markModeOffAfter,
} from "./round.js";
import { lineOf } from "../moves/offerLine.js";
import { HELD_FOR, heldForOf, markHeldFor, heldStateOf, takeHeldFor } from "../moves/heldMoves.js";

const MODULE_ID = "starforged-companion";

export const BATCH_ENABLED_SETTING = "batchMode.enabled";
export const BATCH_ROUND_SETTING   = "batchMode.round";
export const BATCH_DRAFT_SETTING   = "batchMode.draft";
// The receipts of upgrades the round did not save whose result card refused
// them too (keepUpgradeReceipt): world, GM-only, never shown.
const BATCH_RECEIPTS_SETTING = "batchMode.upgradeReceipts";

/** What a typed line's author is told, once per round, while the mode is on. */
export const TABLE_TALK_NOTICE =
  "Batch Mode is on: chat is table talk, so this line wasn't narrated. Write your action in your Round window — it has this line as a draft.";

// ─────────────────────────────────────────────────────────────────────────────
// Settings and this client's listeners
// ─────────────────────────────────────────────────────────────────────────────

const _toggleListeners = new Set();
const _roundListeners  = new Set();
const _draftListeners  = new Set();

function notify(listeners, value, what) {
  for (const fn of listeners) {
    try { fn(value); }
    catch (err) { console.warn(`${MODULE_ID} | Batch Mode ${what} listener failed:`, err?.message ?? err); }
  }
}

/** Call `fn(enabled)` when the Batch Mode switch changes on this client. @returns {() => void} unsubscribe */
export function onBatchModeToggled(fn) {
  _toggleListeners.add(fn);
  return () => _toggleListeners.delete(fn);
}

/** Call `fn(round)` when the stored round changes on this client. @returns {() => void} unsubscribe */
export function onRoundChanged(fn) {
  _roundListeners.add(fn);
  return () => _roundListeners.delete(fn);
}

/** Call `fn(draft)` when this client's unsent draft changes outside its window. @returns {() => void} unsubscribe */
export function onRoundDraftChanged(fn) {
  _draftListeners.add(fn);
  return () => _draftListeners.delete(fn);
}

/**
 * Register Batch Mode's settings. Call from `init`. The switch and the round
 * are world settings only a GM writes (the round on the canonical GM alone);
 * their onChange runs on every client.
 */
export function registerBatchModeSettings() {
  game.settings.register(MODULE_ID, BATCH_ENABLED_SETTING, {
    name:    "Batch Mode",
    hint:    "Gather every player's action into a round, then narrate the round once. A GM switches it on and off from the Companion toolbar.",
    scope:   "world",
    config:  false,
    type:    Boolean,
    default: false,
    onChange: (value) => {
      const enabled = value === true;
      notify(_toggleListeners, enabled, "switch");
      onBatchModeSwitched(enabled);
    },
  });
  game.settings.register(MODULE_ID, BATCH_ROUND_SETTING, {
    name:    "Batch Mode round",
    scope:   "world",
    config:  false,
    type:    Object,
    default: null,
    onChange: (value) => notify(_roundListeners, storedRound(value), "round"),
  });
  // { [roundId]: { [userId]: receipt } } — one round's at most (the latest
  // written), one receipt per entry, cleared once the round decides it
  // (forgetSettledReceipts — ROUND-RECEIPTS-PAGE-ONLY).
  game.settings.register(MODULE_ID, BATCH_RECEIPTS_SETTING, {
    name:    "Batch Mode unsaved upgrades",
    scope:   "world",
    config:  false,
    type:    Object,
    default: {},
  });
  game.settings.register(MODULE_ID, BATCH_DRAFT_SETTING, {
    name:    "Batch Mode draft",
    scope:   "client",
    config:  false,
    type:    String,
    default: "",
  });
}

/** @returns {boolean} whether Batch Mode is on (default off). */
export function isBatchModeEnabled() {
  try { return game.settings.get(MODULE_ID, BATCH_ENABLED_SETTING) === true; }
  catch { return false; }
}

/** @returns {Object|null} the stored round (src/batch/round.js), or null. */
export function getStoredRound() {
  try { return storedRound(game.settings.get(MODULE_ID, BATCH_ROUND_SETTING)); }
  catch { return null; }
}

/** @returns {string} this client's unsent draft. */
export function getRoundDraft() {
  try { return String(game.settings.get(MODULE_ID, BATCH_DRAFT_SETTING) ?? ""); }
  catch { return ""; }
}

/**
 * Keep this client's unsent draft (a client setting: nothing a player hasn't
 * submitted leaves their browser).
 *
 * @param {string} text
 * @param {{ fromOutside?: boolean }} [opts] — written by something other than the window (its listeners re-render)
 * @returns {Promise<void>}
 */
export async function setRoundDraft(text, { fromOutside = false } = {}) {
  try { await game.settings.set(MODULE_ID, BATCH_DRAFT_SETTING, String(text ?? "")); }
  catch (err) { console.warn(`${MODULE_ID} | Batch Mode: the draft could not be kept:`, err?.message ?? err); }
  if (fromOutside) notify(_draftListeners, String(text ?? ""), "draft");
}

// ─────────────────────────────────────────────────────────────────────────────
// The host's helpers (src/index.js)
// ─────────────────────────────────────────────────────────────────────────────

let _host = null;
let _freeFlowRunner = null;

/**
 * Hand the driver src/index.js's move-lock paths. Called once at load.
 *
 * @param {{ claimMoveLock: () => Promise<{ claim: string|null, busy?: boolean, refused?: boolean }>,
 *   releaseMoveLock: (claim: string|null) => Promise<boolean>,
 *   moveLockFree: () => boolean }} host — `moveLockFree`: the lock free in
 *   this client's store, and no claim of this client's on its way
 */
export function configureBatchDriver(host) {
  for (const name of ["claimMoveLock", "releaseMoveLock", "moveLockFree"]) {
    if (typeof host?.[name] !== "function") throw new Error(`batch driver: the host lacks ${name}`);
  }
  _host = { claimMoveLock: host.claimMoveLock, releaseMoveLock: host.releaseMoveLock, moveLockFree: host.moveLockFree };
}

/**
 * The free-flow pipeline, for a non-participant's forced move a resolving
 * round held: it runs once the round has closed. Set by registerChatHook.
 *
 * @param {(message: ChatMessage) => Promise<void>} fn
 */
export function setBatchFreeFlowRunner(fn) {
  _freeFlowRunner = typeof fn === "function" ? fn : null;
}

// What src/index.js lends the driver to rebuild its holds from their
// messages (rebuildHeldMoves; FORCED-MOVE-HOLD-RELOAD).
let _heldMoveHost = { readSheetRoll: null, notRebuilt: null };

/**
 * Lend the driver what rebuilding a hold a reload lost needs from the
 * pipeline (FORCED-MOVE-HOLD-RELOAD): `readSheetRoll(message)` — a held sheet
 * roll's outcome read again from the system's roll card, as its narration
 * takes it (`{ resolution, actorId }`, or null when the card no longer reads
 * as one); `notRebuilt(message)` — a held message that cannot be read back as
 * a hold: its stamp taken off and the table told (a card's claim handed back,
 * "Not rolled"). Set by registerChatHook.
 *
 * @param {{ readSheetRoll?: (message: ChatMessage) => ({ resolution: Object, actorId: string }|null),
 *   notRebuilt?: (message: ChatMessage) => Promise<void> }} host
 */
export function setBatchHeldMoveHost({ readSheetRoll = null, notRebuilt = null } = {}) {
  _heldMoveHost = {
    readSheetRoll: typeof readSheetRoll === "function" ? readSheetRoll : null,
    notRebuilt:    typeof notRebuilt === "function" ? notRebuilt : null,
  };
}

function host() {
  if (!_host) throw new Error("batch driver: no host configured — src/index.js calls configureBatchDriver at load");
  return _host;
}

// ─────────────────────────────────────────────────────────────────────────────
// Small reads
// ─────────────────────────────────────────────────────────────────────────────

const nowIso = () => new Date().toISOString();
const randomId = () => foundry.utils.randomID();

function campaignStateNow() {
  try { return game.settings.get(MODULE_ID, "campaignState") ?? {}; }
  catch { return {}; }
}

/** A working copy of campaignState — never the cached value (rules/foundry-api.md). */
const workingCopy = () => foundry.utils.deepClone(campaignStateNow());

function connectedUserIds() {
  return Array.from(game.users ?? []).filter(u => u?.active).map(u => u.id);
}

const gmIds = () => Array.from(game.users ?? []).filter(u => u?.isGM).map(u => u.id);

function ownsActor(actor, user) {
  if (!actor || !user) return false;
  if (typeof actor.testUserPermission === "function") return !!actor.testUserPermission(user, "OWNER");
  const own = actor.ownership ?? {};
  return own[user.id] === 3 || own.default === 3;
}

/**
 * Who takes part in a round now: every connected user with a PC of their own
 * (round.js participantsFrom) — the table's PCs, NPC cards and the ship left
 * out (getPlayerActors).
 *
 * @returns {Array<Object>}
 */
export function currentParticipants() {
  const users = Array.from(game.users ?? []).map(u => ({
    id: u.id, name: u.name, isGM: !!u.isGM, active: !!u.active,
    characterId: (typeof u.character === "string" ? u.character : u.character?.id) ?? null,
  }));
  const players = Array.from(game.users ?? []).filter(u => u && !u.isGM);
  const pcs = getPlayerActors().map(a => ({
    id: a.id, name: a.name, ownerIds: players.filter(u => ownsActor(a, u)).map(u => u.id),
  }));
  return participantsFrom({ users, pcs });
}

const escapeHtml = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Whisper a short Batch Mode notice. Never throws. */
async function whisper(userIds, title, body, flags = {}) {
  const to = [...new Set((userIds ?? []).filter(Boolean))];
  if (!to.length) return;
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card sf-batch-notice"><strong>${escapeHtml(title)}</strong><p>${body}</p></div>`,
      whisper: to,
      flags:   { [MODULE_ID]: { batchNotice: true, ...flags } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: a notice could not be posted:`, err?.message ?? err);
  }
}

// A page whose connection dropped has been told to reload and stands down:
// what it would say about a round another GM has taken over is stale too
// (issue #347 AB19-STALE-CACHE-WRITES).
const tellGms = (title, body, flags) => (pageIsStale()
  ? Promise.resolve(console.debug(`${MODULE_ID} | Batch Mode: this page lost its connection — "${title}" not posted.`))
  : whisper(gmIds(), title, body, flags));

// ─────────────────────────────────────────────────────────────────────────────
// One writer, one chain
// ─────────────────────────────────────────────────────────────────────────────

let _roundWrites = Promise.resolve();

/**
 * Apply a round transition to the latest stored round and write it — the
 * round's one write path, on the canonical GM. `transition(latest)` is pure
 * and synchronous (src/batch/round.js), so nothing awaits between the read
 * and the set; it may throw a RoundRefusal, which the caller is given and
 * nothing is written. A refused write rejects the same way and leaves the
 * stored round — and this client's cache — as they were.
 *
 * @param {(latest: Object|null) => Object|null|undefined} transition
 * @returns {Promise<Object|null>} the round as written (or unchanged)
 */
export function queueRoundWrite(transition) {
  const run = _roundWrites.then(async () => {
    // A page whose connection dropped writes no round: its copy may lack
    // what another GM wrote meanwhile (issue #347 AB19-STALE-CACHE-WRITES).
    if (pageIsStale()) throw new Error("the round was not written — this page lost its connection to the server; reload it");
    const latest = getStoredRound();
    const next = transition(latest);
    if (next === undefined || next === latest) return latest;
    await game.settings.set(MODULE_ID, BATCH_ROUND_SETTING, next);
    return next;
  });
  _roundWrites = run.then(() => undefined, () => undefined);
  return run;
}

const isRefusal = (err) => err instanceof RoundRefusal || err?.name === "RoundRefusal";

/** Whether this client holds a Claude key — the readings and the narration run on it. */
function claudeKeyHere() {
  try { return !!game.settings.get(MODULE_ID, "claudeApiKey"); } catch { return false; }
}

/**
 * Whether a round's narration waits for a GM with a Claude key instead of
 * running here: this GM has none, and the table has one — a GM the keyed-GM
 * registry lists, connected or not (the keyed GM reloading, a keyless co-GM
 * canonical for those seconds). A keyless takeover posted "narration
 * unavailable" and closed the round, its narration gone for good though the
 * keyed GM was back within a page load (issue #347 D3 — the maintainer's
 * option A: it waits, as the readings and Send now do). With no keyed GM at
 * all the narration falls back as before (issue #345 D1). It waits only while
 * the round's session lasts (`roundSessionOver`): End a Session closes it
 * unnarrated (narrateTheRound — ROUND-WAITS-FOR-ABSENT-KEYED-GM).
 */
function narrationWaitsForKey() {
  if (claudeKeyHere()) return false;
  let keyed = [];
  try { keyed = game.settings.get(MODULE_ID, "keyedGmUserIds") ?? []; } catch { keyed = []; }
  return Array.isArray(keyed) && keyed.some(id => id && id !== game.user?.id && game.users?.get?.(id)?.isGM === true);
}

/**
 * Whether a round's session is over: another one current, or the stored one
 * not in play — ended, being replaced, or over by End a Session's mark or
 * four idle hours (lifecycle.js sessionInPlay, the chat gate's question). A
 * round read only the session-active flag, so one still opened, collected and
 * waited in a session the Session panel read as "Over" (issue #362 D14).
 */
function roundSessionOver(round, cs = campaignStateNow()) {
  return !sessionInPlay(cs) || round?.sessionId !== (cs.currentSessionId ?? null);
}

/**
 * The number of a round's session: the one the round opened with, else — a
 * round opened before rounds kept it — the one that session's narrator cards
 * carry, else the one the session record gives it (issue #382). Null when
 * nothing names it: unknown, never another session's.
 *
 * @param {Object} round
 * @returns {number|null}
 */
function roundSessionNumber(round) {
  const numbered = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? Number(n) : null);
  if (numbered(round?.sessionNumber)) return numbered(round.sessionNumber);
  const card = (game.messages?.contents ?? []).findLast?.((m) => {
    const f = m?.flags?.[MODULE_ID];
    return f?.narratorCard === true && f.sessionId === round.sessionId && numbered(f.sessionNumber) !== null;
  });
  if (card) return numbered(card.flags[MODULE_ID].sessionNumber);
  // The session record numbers every session a table began (issue #382).
  return numbered(recordedSessionNumber(round.sessionId));
}

/**
 * The working copy of campaignState a round is narrated from: the store as
 * it stands, in the round's own session. A round whose session is over can be
 * narrated after the world load has minted the next one — by the re-check of
 * an upgrade in flight (recheckWhenInFlightLapses), or a GM's Send now — and
 * the store's current session is then the minted one: its card, the facts
 * its narration recorded and the story it was told from were the next
 * session's, where the pass that runs during the load itself (before the
 * mint is stored) keeps the round's own. So the copy names the round's
 * session and its number whichever pass narrates it; everything narrateRound
 * files by session reads them from the copy, and nothing writes the copy's
 * session back (each of its writes is its own fields onto the latest store).
 * A round with no session of its own, or narrated in its session, takes the
 * copy as it is (issue #364 ROUND-CARD-SESSION-ID-AFTER-MINT).
 *
 * @param {Object} round
 * @returns {Object}
 */
function roundNarrationState(round) {
  const cs = workingCopy();
  const own = round?.sessionId ?? null;
  if (!own || (cs.currentSessionId ?? null) === own) return cs;
  const sessionNumber = roundSessionNumber(round);
  cs.currentSessionId = own;
  cs.sessionNumber = sessionNumber;
  return cs;
}

// ─────────────────────────────────────────────────────────────────────────────
// Opening and closing rounds
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Open the next round when one is due: Batch Mode on, a session active, and
 * no round open in this session — get-or-create, so a reload or a second
 * call never opens two. A collecting round left from an ended session is
 * replaced; one still resolving finishes first. Then the card-button moves
 * held for the next round join it.
 *
 * @param {string} [reason]
 * @returns {Promise<Object|null>} the open round
 */
export async function openRoundIfDue(reason = "due") {
  if (!isCanonicalGM() || !isBatchModeEnabled()) return null;
  const cs = campaignStateNow();
  // Only into a session in play: not one over by four idle hours, which the
  // chat gate treats as not begun (issue #362 D14).
  if (!sessionInPlay(cs)) return null;
  const sessionId = cs.currentSessionId ?? null;
  let opened = null;
  try {
    opened = await queueRoundWrite((latest) => {
      if (roundIsOpen(latest) && (latest.sessionId === sessionId || isResolving(latest))) return latest;
      return createRound({
        id: randomId(), number: nextRoundNumber(latest, sessionId), sessionId,
        sessionNumber: cs.sessionNumber ?? null,
        now: nowIso(), participants: currentParticipants(),
      });
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: a round could not be opened (${reason}):`, err?.message ?? err);
    await tellGms("Batch Mode — the round did not open",
      "The world did not save the new round. Turn Batch Mode off and on again, or begin the session again, to retry.");
    return null;
  }
  if (roundIsOpen(opened) && opened.phase === ROUND_PHASE.COLLECTING) {
    await joinHeldMoves();
  }
  return opened;
}

/**
 * Close a collecting round no one will resolve — End a Session, Discard, the
 * mode off. Submitted entries are not rolled; their authors are told, and
 * each window keeps the text as a draft (src/ui/roundWindow.js, on the
 * close it sees). A card button's move — an entry, or an offer beside one —
 * is held for the next round instead (takeCardMoves): its card is claimed.
 *
 * @param {string} reason — "session-ended" | "discarded" | "mode-off"
 * @returns {Promise<Object|null>} the closed round, or null when none was closed
 */
export async function closeCollectingRound(reason) {
  if (!isCanonicalGM()) return null;
  let closed = null;
  let held = [];
  const before = getStoredRound();
  try {
    closed = await queueRoundWrite((latest) => {
      if (!roundIsOpen(latest) || latest.phase !== ROUND_PHASE.COLLECTING) return latest;
      const taken = takeCardMoves(latest);
      held = taken.held;
      return closeRound(taken.round, { reason, now: nowIso() });
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: the round could not be closed (${reason}):`, err?.message ?? err);
    return null;
  }
  if (!closed || closed === before || closed.phase !== ROUND_PHASE.CLOSED) return null;
  holdCardMoves(held, before);
  // A card's move held for the next round is not its author's draft.
  const authors = Object.values(before?.entries ?? {})
    .filter(e => [ENTRY_STATUS.SUBMITTED, ENTRY_STATUS.READ, ENTRY_STATUS.READY].includes(e.status) && !e.readAs?.messageId)
    .map(e => e.userId);
  if (authors.length) {
    const why = reason === "session-ended" ? "The session ended before the round was resolved"
      : reason === "discarded" ? "A GM discarded the round"
      : "Batch Mode was turned off before the round was resolved";
    await whisper(authors, "Round not resolved", `${why}, so your action wasn't rolled. Your Round window keeps it as a draft.`,
      { batchRoundClosedNotice: true });
  }
  return closed;
}

/**
 * The switch changed (every client): the canonical GM opens a round, or
 * closes a collecting one. Switched on, every free-flow result still held for
 * its roller's Burn / Improve / Keep is kept first — paid and narrated — as
 * the mode begins (issue #362 D5, decided A): a round's line is table talk,
 * which keeps nothing, so the round told the next beat with the miss unpaid,
 * un-narrated and still burnable (AC32).
 */
function onBatchModeSwitched(enabled) {
  if (!isCanonicalGM()) return;
  const work = enabled
    ? keepEveryHeldResult("batch-mode").then(() => openRoundIfDue("mode-on"))
    : turnedOff();
  Promise.resolve(work).catch(err => console.warn(`${MODULE_ID} | Batch Mode switch:`, err?.message ?? err));
}

/**
 * The mode is off: a collecting round closes, and the card-button moves held
 * for the next round — there is none now — run as free-flow, as a forced
 * move whose roller isn't in a round does. A claimed card's move is held,
 * never dropped (issue #325 W02): with the mode switched off they were lost,
 * their buttons still reading taken (issue #342 Z29).
 */
async function turnedOff() {
  await closeCollectingRound("mode-off");
  if (!_heldForRound.length) return;
  for (const id of _heldForRound.splice(0)) holdForFreeFlow(id);
  runHeldMovesSoon();
}

// ─────────────────────────────────────────────────────────────────────────────
// Readings
// ─────────────────────────────────────────────────────────────────────────────

// userId → { submissionId, promise } — the readings running on this client.
const _readings = new Map();

/** True while a round entry's character is still a player character in the game. */
function entryCharacterPresent(entry) {
  return isPlayerCharacterActor(game.actors?.get?.(entry?.actorId) ?? null);
}

/** The combat moves whose fight a round checks is still open before rolling. */
const ROUND_FIGHT_MOVES = new Set(["strike", "clash", "gain_ground", "react_under_fire", "take_decisive_action", "battle"]);

/**
 * Read an entry's submission (readAction), on this client's key, outside the
 * relay queue. The reading lands only while its submission is still the
 * entry's (recordReading); a failed reading leaves the entry submitted with
 * the error its window shows. With no key here the entry waits: it is read
 * once a keyed GM is canonical (recoverRound).
 *
 * @param {string} userId
 * @returns {Promise<void>|null} the reading, or null when there is nothing to read
 */
export function startReading(userId) {
  if (!isCanonicalGM()) return null;
  const entry = entryFor(getStoredRound(), userId);
  if (!entry || entry.status !== ENTRY_STATUS.SUBMITTED || entry.error) return null;
  const submissionId = entry.submissionId;
  // Read as its own PC or not at all: with the PC gone, the reading (and its
  // ability scan) fell back to the first PC — another player's (issue #342 Z35).
  if (!entryCharacterPresent(entry)) {
    console.warn(`${MODULE_ID} | Batch Mode: ${entry.actorName}'s character is no longer in the game — the action is not read.`);
    queueRoundWrite(r => readingFailed(r, { userId, submissionId, error: ENTRY_ERROR.CHARACTER_GONE }))
      .catch(e => console.warn(`${MODULE_ID} | Batch Mode: the unread action could not be recorded:`, e?.message ?? e));
    return null;
  }
  const running = _readings.get(userId);
  if (running?.submissionId === submissionId) return running.promise;
  const apiKey = (() => { try { return game.settings.get(MODULE_ID, "claudeApiKey") || null; } catch { return null; } })();
  if (!apiKey) {
    console.debug(`${MODULE_ID} | Batch Mode: no Claude key on this GM — ${entry.actorName}'s action waits to be read.`);
    return null;
  }
  const promise = (async () => {
    // No chat message marks a round's activity: a submission keeps the session alive.
    touchSessionActivity().catch(err => console.warn(`${MODULE_ID} | session activity stamp failed:`, err?.message ?? err));
    try {
      const reading = await readAction({
        text: entry.text, speakerActorId: entry.actorId, campaignState: workingCopy(),
        apiKey, dial: getMischiefDial(), readAs: entry.readAs ?? null,
      });
      await noteReadTrack(reading);
      // A reading lands only while its submission is still the entry's.
      await queueRoundWrite(r => recordReading(r, { userId, submissionId, reading }));
    } catch (err) {
      console.warn(`${MODULE_ID} | Batch Mode: ${entry.actorName}'s action could not be read:`, err?.message ?? err);
      await queueRoundWrite(r => readingFailed(r, { userId, submissionId, error: String(err?.message ?? err ?? "unread") }))
        .catch(e => console.warn(`${MODULE_ID} | Batch Mode: the failed reading could not be recorded:`, e?.message ?? e));
    } finally {
      if (_readings.get(userId)?.submissionId === submissionId) _readings.delete(userId);
      advanceRound("reading");
    }
  })();
  _readings.set(userId, { submissionId, promise });
  return promise;
}

/**
 * The fight, expedition or scene challenge a combat, expedition or Finish the
 * Scene move acts on, as read — its id, so the roll can tell when it ended
 * earlier in the round (a round entry is rolled later than it was read): a
 * second Finish the Scene is refused, not rolled against an ended scene
 * (issue #342 Z07). A scene-challenge variant's challenge is noted apart
 * (`variantChallengeId`): rolled after that one ended, the variant is the
 * ordinary move (rollEntry), not refused — whatever else is open
 * (ROUND-VARIANT-TWO-CHALLENGES).
 *
 * @param {Object} reading
 */
async function noteReadTrack(reading) {
  if (reading?.kind !== READING_KIND.MOVE) return;
  const moveId = reading.moveId;
  const variant = Object.prototype.hasOwnProperty.call(SCENE_CHALLENGE_VARIANTS, moveId);
  const type = ROUND_FIGHT_MOVES.has(moveId) ? "combat"
    : (moveId === "undertake_an_expedition" || moveId === "finish_an_expedition") ? "expedition"
    : (moveId === "finish_the_scene" || variant) ? "scene_challenge" : null;
  if (!type) return;
  const all = await listProgressTracks().catch(() => []);
  const open = all.filter(t => t.type === type && !t.completed);
  const named = reading.interpretation?.moveTargetId ?? null;
  const target = String(reading.interpretation?.moveTarget ?? "").trim().toLowerCase();
  // A scene challenge resolves as the roll resolves it (by id, the name, else the sole open one).
  const track = type === "scene_challenge"
    ? selectSceneChallengeTrack(all, reading.interpretation?.moveTarget ?? null, { trackId: named })
    : named ? open.find(t => t.id === named)
      : (target ? open.find(t => String(t.label ?? "").trim().toLowerCase() === target) : null)
        ?? (open.length === 1 ? open[0] : null);
  if (track && variant) {
    reading.variantChallengeId = track.id;
  } else if (track) {
    reading.trackId = track.id;
    reading.trackLabel = track.label ?? null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Resolution — one pass at a time on this client
// ─────────────────────────────────────────────────────────────────────────────

let _advancing = null;
let _advanceAgain = false;
let _waitingForLock = false;
// A GM's Send now, waiting for the advance pass to start the resolution: the
// id of the round it was pressed for. One that waited on a busy lock is not
// the next round's when its own closed another way meanwhile (a Discard, End
// a Session): it resolved that round at once, rolling a reading its player
// had not confirmed (issue #345 AA38).
let _sendNowRoundId = null;
// A resolution this GM is starting: its lock claim is out and its begin not
// yet written — requestDiscardThenOff treats the round as resolving.
let _startingResolution = false;
let _narratingRoundId = null;
// The rolled stage results of the round this client rolls, by user id
// (finishMove), and the users whose record (recordMove) ran here.
const _rolledHere = new Map();
const _recordedHere = new Set();
let _rolledHereRoundId = null;

function forgetRolledHere() {
  _rolledHere.clear();
  _recordedHere.clear();
  _rolledHereRoundId = null;
}

function noteRolledHere(roundId, userId, rolled) {
  if (_rolledHereRoundId !== roundId) forgetRolledHere();
  _rolledHereRoundId = roundId;
  _rolledHere.set(userId, rolled);
}

/** This client's own roll of a round's entry, or null (rolled elsewhere, or before a reload). */
const rolledHere = (roundId, userId) => (_rolledHereRoundId === roundId ? _rolledHere.get(userId) ?? null : null);

/**
 * Move the open round on as far as it can go now — resolve it once every
 * connected participant is ready, roll and record its entries, wait for the
 * upgrades, narrate it, close it and open the next. One pass at a time on the
 * canonical GM; a call while one runs asks for another pass after it.
 *
 * @param {string} [reason]
 * @returns {Promise<void>}
 */
export function advanceRound(reason = "advance") {
  if (!isCanonicalGM()) return Promise.resolve();
  if (_advancing) { _advanceAgain = true; return _advancing; }
  _advancing = (async () => {
    try {
      let guard = 0;
      do {
        _advanceAgain = false;
        const moved = await advanceOnce(reason);
        if (moved) _advanceAgain = true;
        guard += 1;
      } while (_advanceAgain && guard < 50);
    } catch (err) {
      console.error(`${MODULE_ID} | Batch Mode: the round could not go on:`, err);
      tellRoundStopped();
    } finally {
      _advancing = null;
    }
  })();
  return _advancing;
}

/**
 * The advance pass stopped while the round was being resolved — a step the
 * world did not save: the GMs are told, with the way on (Send now runs the
 * pass again; a recorded entry is never rolled again, a posted round card
 * never narrated again). It used to say nothing, and nothing re-entered the
 * pass short of a reload (issue #342 Z18). Never throws.
 */
function tellRoundStopped() {
  if (!isResolving(getStoredRound())) return;
  tellGms("Batch Mode — the round stopped",
    "The round stopped while it was being resolved: the world did not save a step of it. Press Send now in the Round window to try again.",
    { batchRoundStoppedNotice: true });
}

/** One step. @returns {Promise<boolean>} whether the round moved (another pass is due) */
async function advanceOnce() {
  const round = getStoredRound();
  if (!roundIsOpen(round)) return false;
  switch (round.phase) {
    case ROUND_PHASE.COLLECTING: {
      if (isXCardActive(null)) return false;
      if (_sendNowRoundId !== null && _sendNowRoundId !== round.id) _sendNowRoundId = null;
      const sendNow = _sendNowRoundId === round.id;
      if (!sendNow && !readyToResolve(round, { connectedUserIds: connectedUserIds() })) return false;
      return startResolution({ sendNow });
    }
    case ROUND_PHASE.ROLLING:
      return rollRound(null);
    case ROUND_PHASE.UPGRADING:
      // An upgrade the round did not save decides its entry from its receipt
      // (issue #344 A01).
      if (await applyUpgradeReceipts()) return true;
      await keepUndecidable(round);
      // Once its session is over the round waits for no roller: Keep for
      // everyone still deciding, as a GM's Send now applies it — an upgrade
      // in flight still decides its own entry (keepUpgrades). It kept
      // waiting through End a Session, and was narrated whenever its roller
      // came back to the card — after the session, into the next one's chat
      // (issue #364 ROUND-UPGRADE-STEP-AT-SESSION-END).
      if (!upgradesSettled(getStoredRound()) && roundSessionOver(getStoredRound())) await keepUpgrades(null);
      if (!upgradesSettled(getStoredRound())) {
        // Over, and still waiting: only for an upgrade in flight within its
        // wait. Nothing else is due to run a pass then, so this one asks for
        // one more when that wait lapses.
        recheckWhenInFlightLapses(getStoredRound());
        return false;
      }
      // The X-Card stops a round resolving: decided, it waits for a GM to
      // resume (the lift runs this pass again), as a collecting round does —
      // it went on to its narration, and closed behind the paused notice,
      // its moves never narrated (issue #345 AA43). While its session lasts:
      // once that is over it waits for no resume, and goes on to the
      // narrating phase, whose close under the X-Card posts the paused
      // notice and tells the GMs (narrateTheRound's closingUnnarrated). Held
      // here, End a Session left it "being resolved", unannounced, until the
      // next load closed it unseen (issue #362 AC57).
      if (isXCardActive(null) && !roundSessionOver(getStoredRound())) return false;
      await queueRoundWrite(r => beginNarration(r));
      return true;
    case ROUND_PHASE.NARRATING:
      return narrateTheRound();
    default:
      return false;
  }
}

/**
 * A GM pressed Send now: resolve the round at once, with whoever acted.
 * Anyone who hasn't submitted is simply not in it; a reading still running
 * is waited for, and a reading not yet confirmed is used as read. During the
 * upgrade step it means Keep for everyone still deciding; while the round
 * rolls or narrates it runs the advance pass again, for a round a refused
 * step stopped (issue #342 Z18). The resolution itself runs on the advance
 * pass, never inside the relay handler that asked (its rolls and narration
 * must not hold the GM relay queue). A Send now waiting on a busy move lock
 * is this round's alone: a round closed meanwhile takes it with it.
 *
 * With `modeOffAfter` (the toolbar's switch, or its "Send now, then turn off"
 * for a collecting round), Batch Mode turns off once the round is done. A
 * round already resolving is only marked: it finishes as it would — a roller
 * deciding Burn / Improve / Keep still decides — and only a GM's own Send now
 * keeps for them (issue #342 Z04: the switch forced Keep on every roller
 * still deciding, and closed their card's Burn and Improve). A collecting
 * round is marked only once its send is accepted: one the X-Card (or no key
 * for its readings) refused kept the mark, and resolving later the ordinary
 * way it switched Batch Mode off — a change the GM was told had not happened
 * (issue #345 AA39).
 *
 * @param {{ modeOffAfter?: boolean }} [opts]
 * @returns {Promise<{ ok: boolean, reason?: string }>}
 */
export async function requestSendNow({ modeOffAfter = false } = {}) {
  if (!isCanonicalGM()) return { ok: false, reason: "not-canonical" };
  const round = getStoredRound();
  if (!roundIsOpen(round)) return { ok: false, reason: "no-round" };
  if (modeOffAfter && isResolving(round)) {
    await markRoundModeOffAfter(round.id);
    return { ok: true, reason: "mode-off-after" };
  }
  if (round.phase === ROUND_PHASE.UPGRADING) {
    // The X-Card first: Send now applies Keep for everyone, a decision the
    // window's disabled button never offers under the card — a stale or
    // forged relay reached it (ROUND-SEND-NOW-KEEPS-UNDER-XCARD).
    if (isXCardActive(null)) return { ok: false, reason: "x-card" };
    await keepUpgrades(null);
    advanceRound("send-now");
    return { ok: true };
  }
  // A narration that waits for a GM with a Claude key is not sent from a
  // keyless one: the key is what it waits for (issue #347 D3) — while its
  // session lasts. After it, Send now runs the pass that closes the round
  // unnarrated, as End a Session does (ROUND-WAITS-FOR-ABSENT-KEYED-GM).
  if (round.phase === ROUND_PHASE.NARRATING && narrationWaitsForKey() && !roundSessionOver(round)) return { ok: false, reason: "narration-no-key" };
  if (round.phase !== ROUND_PHASE.COLLECTING) {
    // Rolling or narrating: the round goes on — a pass a refused step stopped
    // runs again (a pass already running just goes round once more).
    advanceRound("send-now");
    return { ok: true, reason: "resolving" };
  }
  if (isXCardActive(null)) return { ok: false, reason: "x-card" };
  const unread = readingsInFlight(round);
  if (unread.length && !claudeKeyHere()) return { ok: false, reason: "no-key" };
  if (modeOffAfter) await markRoundModeOffAfter(round.id);
  _sendNowRoundId = round.id;
  advanceRound("send-now");
  return { ok: true };
}

/**
 * The toolbar switch's "Discard the round" (relayed `batch.discardThenOff`),
 * decided here on the canonical GM's own round chain rather than from the
 * toggling GM's cached round (BATCH-OFF-DIALOG-HANDOVER-WINDOW): a confirm
 * whose resolution this GM began — or is beginning, its lock claimed and its
 * start not yet written — within the mode-off write's round trip was switched
 * off under it (issue #345 AA36's residual). A round resolving, or starting
 * to, is only marked: it finishes, then the mode turns off (Z04). Otherwise
 * Batch Mode turns off — the canonical GM then closes the collecting round,
 * its authors keeping their drafts — and a resolution about to start sees the
 * mode off and does not begin (startResolution).
 *
 * @returns {Promise<{ ok: boolean, reason?: string }>}
 */
export async function requestDiscardThenOff() {
  if (!isCanonicalGM()) return { ok: false, reason: "not-canonical" };
  let resolving = false;
  await queueRoundWrite(r => {
    if (!roundIsOpen(r) || (!isResolving(r) && !_startingResolution)) return r;
    resolving = true;
    return markModeOffAfter(r);
  });
  if (resolving) return { ok: true, reason: "mode-off-after" };
  await game.settings.set(MODULE_ID, BATCH_ENABLED_SETTING, false);
  return { ok: true };
}

/** Mark the round a Send now was asked for to turn Batch Mode off once it is done. Never throws. */
function markRoundModeOffAfter(roundId) {
  return queueRoundWrite(r => (r?.id === roundId ? markModeOffAfter(r) : r))
    .catch(err => console.warn(`${MODULE_ID} | Batch Mode: mode-off-after not saved:`, err?.message ?? err));
}

// Claims of this client's whose release the world refused, retry included:
// the round's next claim takes the lock back from them, where it would wait
// on itself (issue #342 Z19).
const _unreleasedClaims = new Set();

/**
 * Claim the move lock for the round (index.js claimPendingMoveLock) — or take
 * back this client's own claim whose release the world refused: the store
 * still holds it, and a round waiting for it to free waited forever. Not an
 * async function: the claim's answer comes back as soon as the host's does.
 *
 * @returns {Promise<{ claim: string|null, busy?: boolean, refused?: boolean }>}
 */
function claimRoundLock() {
  const cs = campaignStateNow();
  const held = cs.pendingMove ? (cs.pendingMoveClaim ?? null) : null;
  for (const c of _unreleasedClaims) if (c !== held) _unreleasedClaims.delete(c);
  if (held && cs.pendingMoveBy === game.user?.id && _unreleasedClaims.has(held)) {
    _unreleasedClaims.delete(held);
    return Promise.resolve({ claim: held });
  }
  return host().claimMoveLock();
}

/**
 * The round's claim met a busy lock: wait for the campaignState write that
 * frees it (onCampaignStateChanged runs the pass again). The wait is marked
 * once the claim's answer is back, so a release that landed between the
 * claim's read and this mark was heard with nothing waiting, and no later
 * write woke the round (ROUND-LOCK-WAIT-MARKED-LATE). The lock is read again
 * once the wait is marked — as this client knows it, a free-flow claim still
 * on its way counting as taken (its write and then its release wake the
 * round): free already, the pass goes round again.
 */
function waitForLock() {
  _waitingForLock = true;
  if (!host().moveLockFree()) return;
  _waitingForLock = false;
  advanceRound("lock-free");
}

/**
 * A claim the advance pass made for a round already resolving — its rolls
 * re-entered, or its narration — came back without the lock: a busy lock is
 * waited for; one the world refused stops the round, and the GMs are told
 * (Send now claims it again). Only a busy lock was handled: refused, the
 * round sat rolling or narrating with no one told and nothing waiting to wake
 * it, every window saying "The round is being resolved…" (issue #345 AA40).
 *
 * @param {{ busy?: boolean, refused?: boolean }} lock — claimRoundLock's answer, with no claim
 */
function lockNotClaimed(lock) {
  if (lock.busy) waitForLock();
  else tellRoundStopped();
}

/**
 * The move lock is free again with no campaignState write to say so: a claim
 * on its way was refused (index.js claimPendingMoveLock). A round waiting for
 * the lock goes on, as the write that frees it would let it — waiting behind
 * a free-flow claim the world refused, it sat collecting, ready, until
 * someone acted again (ROUND-WAIT-AFTER-REFUSED-CLAIM).
 */
export function noteMoveLockFreed() {
  if (!_waitingForLock || !host().moveLockFree()) return;
  _waitingForLock = false;
  advanceRound("lock-free");
}

/**
 * Release the round's claim (index.js releasePendingMoveLock). A release the
 * world refuses is tried once more, as free-flow's `finally` retries its own
 * (issue #315 S01); refused again, the GMs are told and the round's next
 * claim takes it back. The round dropped the refusal: its own narration then
 * waited on the lock it still held, the table stopped (issue #342 Z19).
 *
 * @param {string|null} claim
 * @returns {Promise<boolean>} whether the lock is free (or no longer this claim's)
 */
async function releaseRoundLock(claim) {
  if (!claim) return true;
  if (await host().releaseMoveLock(claim)) return true;
  if (await host().releaseMoveLock(claim)) return true;
  _unreleasedClaims.add(claim);
  await tellGms("Batch Mode — the move lock was not released",
    `The world did not save the move lock's release. The round goes on, but a move outside it may be refused ("A move is already being resolved") until the lock is freed — reloading ${escapeHtml(game.user?.name ?? "the resolving GM")}'s browser frees it.`,
    { batchLockNotice: true });
  return false;
}

/**
 * Collecting → rolling, with the move lock claimed first: a refused claim
 * leaves the round collecting, and the GMs are told; a busy lock (another
 * move resolving) is waited for. Then the round is rolled under the claim.
 *
 * @param {{ sendNow: boolean }} opts
 * @returns {Promise<boolean>}
 */
async function startResolution({ sendNow }) {
  _startingResolution = true;
  try {
    return await startResolutionClaimed({ sendNow });
  } finally {
    _startingResolution = false;
  }
}

/** startResolution's body: claim the lock, begin the round, roll it. */
async function startResolutionClaimed({ sendNow }) {
  const lock = await claimRoundLock();
  // Batch Mode switched off while the claim was out (requestDiscardThenOff):
  // the round is not begun — the mode-off closes it (BATCH-OFF-DIALOG-HANDOVER-WINDOW).
  if (lock.claim && !isBatchModeEnabled()) {
    _sendNowRoundId = null;
    await releaseRoundLock(lock.claim);
    return false;
  }
  if (!lock.claim) {
    if (lock.busy) {
      waitForLock();
      console.debug(`${MODULE_ID} | Batch Mode: a move holds the lock — the round resolves once it is free.`);
      return false;
    }
    _sendNowRoundId = null;
    await tellGms("Batch Mode — the round did not start",
      "The world did not save the move lock, so the round is still collecting. Press Send now to try again.");
    return false;
  }
  _waitingForLock = false;
  let begun = false;
  try {
    try {
      await queueRoundWrite(r => beginResolution(r, { resolverId: game.user.id, now: nowIso(), sendNow }));
    } finally {
      // Begun, or refused: either way this Send now is spent (a busy lock above keeps it).
      _sendNowRoundId = null;
    }
    begun = true;
    await rollRound(lock.claim);
    return true;
  } catch (err) {
    if (!begun) {
      console.warn(`${MODULE_ID} | Batch Mode: the round could not start:`, err?.message ?? err);
      if (!isRefusal(err)) {
        await tellGms("Batch Mode — the round did not start",
          "The world did not save the round, so it is still collecting. Press Send now to try again.");
      }
      return false;
    }
    throw err;
  } finally {
    await releaseRoundLock(lock.claim);
  }
}

/**
 * Roll and record every acting entry, in order, under the move lock — this
 * call's claim, or `claim` when the caller holds it. Recovery-safe: a
 * recorded entry is skipped, and one whose result card is up without a record
 * is reported to the GMs and not rolled again.
 *
 * @param {string|null} claim — the lock claim the caller holds, or null to claim it here
 * @returns {Promise<boolean>}
 */
async function rollRound(claim) {
  let own = null;
  if (!claim) {
    const lock = await claimRoundLock();
    if (!lock.claim) {
      lockNotClaimed(lock);
      return false;
    }
    own = lock.claim;
  }
  try {
    let round = getStoredRound();
    if (round?.phase !== ROUND_PHASE.ROLLING) return false;

    // The readings Send now waits for — this client's, or one a reload lost.
    // Who acts is fixed then; the card moves the round does not take — an
    // offer not chosen, a card move not confirmed — are held for the next.
    if (!Array.isArray(round.acting)) {
      for (const id of readingsInFlight(round)) startReading(id);
      await Promise.allSettled([..._readings.values()].map(r => r.promise));
      const before = round;
      let held = [];
      round = await queueRoundWrite((r) => {
        if (r?.phase !== ROUND_PHASE.ROLLING || Array.isArray(r.acting)) return fixActing(r);
        const fixed = fixActing(r);
        const taken = takeCardMoves(fixed, { acting: fixed.acting });
        held = taken.held;
        return taken.round;
      });
      holdCardMoves(held, before);
    }
    if (!round.acting.length) {
      await finishRound(round, "nobody-acted");
      return true;
    }

    // An acting player's free-flow result still held for Burn / Improve /
    // Keep — a card move of theirs run as free-flow while they sat a round
    // out — is kept before the round takes their next action, whatever its
    // reading (issue #362 AC32, D5): kept by the later move's record, after
    // the fact and un-awaited, it was narrated after the round; a narrative
    // entry kept nothing.
    for (const userId of round.acting) {
      await keepHeldResultsOf(round.entries?.[userId]?.actorId ?? null).catch(err =>
        console.warn(`${MODULE_ID} | Batch Mode: a held result was not kept before the round:`, err?.message ?? err));
    }

    for (const userId of round.acting) {
      round = getStoredRound();
      const entry = round?.entries?.[userId];
      if (!entry || entry.status === ENTRY_STATUS.RECORDED || entry.status === ENTRY_STATUS.REFUSED) continue;
      // The acting player's line goes on the session record as the round
      // takes it (issue #382) — rolled or told with no roll alike. Not again
      // for an entry whose roll had begun before the round stopped.
      if (!rollBegun(entry) && !entry.rolled?.cardId && typeof entry.text === "string" && entry.text.trim()) {
        recordEvent("line", {
          ...(round.sessionId ? { session: round.sessionId } : {}),
          who:  { user: userId, actor: entry.actorId ?? null },
          ref:  { round: round.id },
          d:    { via: "round" },
          text: entry.text,
        });
      }
      await rollEntry(round, entry);
    }

    round = getStoredRound();
    if (!allSettled(round)) return false;
    await openOwedStamps(round);
    await queueRoundWrite(r => beginUpgrades(r, { offers: upgradeOffers(r) }));
    return true;
  } finally {
    if (own) await releaseRoundLock(own);
  }
}

/** The result card a round entry's roll posted, found by its round and player. */
function roundResultCard(roundId, userId) {
  return (game.messages?.contents ?? []).find(m => {
    const f = m?.flags?.[MODULE_ID];
    return f?.moveResolution === true && f.roundId === roundId && f.roundUserId === userId;
  }) ?? null;
}

/**
 * Roll one acting entry and record it (rollMove → recordMove), as a typed
 * move is rolled — credited to its own PC — stamping `rolled` and its record
 * as it goes. A narrative entry is recorded as it is, and a move rolled on
 * the character sheet with the outcome it was rolled with. An entry the roll
 * stage cannot roll (its track ended earlier in the round, a vow already
 * fulfilled, no target picked) is refused: its card says why, and it is
 * narrated as an action with no roll.
 */
async function rollEntry(round, entry) {
  const userId = entry.userId;
  const reading = entry.reading;

  // Rolled already — or its roll begun — its record not known to the round:
  // never rolled again. A roll this client made and recorded (the round's own
  // write of it refused) takes its record as made; one from before a reload
  // is reported, and so is one whose result card never posted (the page
  // died, or the world refused the card), its effects perhaps partly applied
  // (issue #347 AB20).
  const card = entry.rolled?.cardId ? game.messages?.get?.(entry.rolled.cardId) : roundResultCard(round.id, userId);
  if (rollBegun(entry) || card) {
    const here = rolledHere(round.id, userId);
    if (!here || !_recordedHere.has(userId)) {
      await tellGms("Batch Mode — a move may be incomplete", card
        ? `${escapeHtml(entry.actorName)}'s move was rolled before the round stopped, and its result may not have been recorded. Check its card; the round goes on without rolling it again.`
        : `${escapeHtml(entry.actorName)}'s move was being rolled when the round stopped, and its result card was never posted: its effects may be partly applied. Check ${escapeHtml(entry.actorName)}'s sheet; the round goes on without rolling it again and narrates it as an action with no roll.`,
        { batchIncompleteNotice: true });
    }
    const rolledInfo = here ? rolledInfoFrom(here) : null;
    // Whether its record ran: this page recorded it, or its card shows it —
    // its Burn / Improve stamp, or the GMs' Retry card a refused stamp
    // posted once the record was done (heldResult.js recordedCard). Else the
    // round marks the record unknown, and owes its card no stamp
    // (round.js upgradeStampOwed): a page that died before the record must
    // not open a Burn on an original never applied (issue #300 F02).
    const recordKnown = (!!here && _recordedHere.has(userId)) || (!!card && recordedCard(card));
    await queueRoundWrite(r => markRecorded(rolledInfo ? markRolled(r, { userId, rolled: rolledInfo }) : r, {
      userId, recordedAt: nowIso(), narrationInput: rolledInfo?.narrationInput ?? entry.rolled?.narrationInput ?? { kind: "narrative" },
      recordUnknown: !recordKnown,
    }));
    return;
  }

  // Rolled on the character sheet, and paid there (issue #345 D1): the round
  // narrates it with that outcome and rolls nothing — so nothing is rolled as
  // another PC either, whoever its character is now.
  if (reading?.kind === READING_KIND.SHEET_ROLL) {
    const input = reading.narrationInput ?? { kind: "narrative" };
    await queueRoundWrite(r => markRecorded(markRolled(r, {
      userId, rolled: { moveId: input.moveId ?? null, outcome: input.outcome ?? null, narrationInput: input },
    }), { userId, recordedAt: nowIso() }));
    _sheetRolls.delete(entry.readAs?.messageId);
    return;
  }

  // Its PC was deleted (or is no PC now) since the round opened: not rolled.
  // rollMove and the record would fall back to the first PC — another
  // player's stats, momentum and Pay the Price (issue #342 Z35; free-flow's
  // no-PC rule, issue #326 D8: credit the roller, never the first PC).
  if (!entryCharacterPresent(entry)) {
    const reason = "Its character is no longer in the game.";
    await postRefusedCard(round, entry, reading ?? {}, reason);
    await queueRoundWrite(r => markRefused(r, {
      userId, reason, recordedAt: nowIso(),
      narrationInput: { kind: "refused", moveId: reading?.moveId ?? null, moveName: reading?.moveName ?? null, reason },
    }));
    return;
  }

  if (!reading || reading.kind !== READING_KIND.MOVE) {
    // A move the line was read as that could not be made (the move gate, at
    // Submit): the round's narration is told its premise is not so.
    const refused = reading?.refused?.premise
      ? { refusal: { moveId: reading.refused.moveId, why: reading.refused.why, premise: reading.refused.premise } } : {};
    await queueRoundWrite(r => markRecorded(r, { userId, recordedAt: nowIso(), narrationInput: { kind: "narrative", ...refused } }));
    return;
  }

  const choices = entry.status === ENTRY_STATUS.READY && entry.choices ? entry.choices : defaultChoices(reading);
  const refused = await refusalFor(reading, choices, { actorId: entry.actorId ?? null });
  if (refused) {
    await postRefusedCard(round, entry, reading, refused.reason);
    await queueRoundWrite(r => markRefused(r, {
      userId, reason: refused.reason, recordedAt: nowIso(),
      narrationInput: { kind: "refused", moveId: reading.moveId, moveName: reading.moveName, reason: refused.reason,
        ...(refused.refusal?.premise ? { refusal: { moveId: refused.refusal.moveId, why: refused.refusal.why, premise: refused.refusal.premise } } : {}) },
    }));
    return;
  }

  const campaignState = workingCopy();
  const interpretation = interpretationForRoll(reading, choices);
  // A scene-challenge variant whose own challenge ended before its roll (an
  // earlier entry's Finish the Scene) is the ordinary move, though another
  // challenge stays open: rollMove's rule looks for any open one (Z39), and
  // the scoring took that other one (ROUND-VARIANT-TWO-CHALLENGES).
  if (reading.variantChallengeId) {
    const ordinary = moveOutsideSceneChallenge(interpretation.moveId, await listProgressTracks().catch(() => []),
      { trackId: reading.variantChallengeId });
    if (ordinary !== interpretation.moveId) {
      console.debug(`${MODULE_ID} | Batch Mode: ${entry.actorName}'s ${interpretation.moveId} — its scene challenge ended earlier in the round; rolled as ${ordinary}.`);
      interpretation.moveId   = ordinary;
      interpretation.moveName = moveDisplayName(ordinary);
    }
  }
  // The round says the roll has begun once its dice are rolled — before
  // anything is applied — under the id it will carry: a recovery, or Send now
  // after a result card the world refused, reports it rather than rolling it
  // again (issue #347 AB20). Stamped from rollMove's `onDiceRolled`, which it
  // awaits: a roll that fails before its dice (an enrichment, a +1's claim)
  // has rolled nothing and applied nothing, and is rolled again on recovery —
  // stamped before the call, it was reported "may be incomplete" and narrated
  // as an action with no roll (ROUND-ENTRY-THROW-BEFORE-DICE). A refused
  // stamp stops the move there, with nothing applied: Send now tries again.
  const resolutionId = foundry.utils.randomID();
  const rolled = await rollMove({
    interpretation, campaignState, speakerActorId: entry.actorId, narration: entry.text,
    tokenDragSetCourse:     reading.forced?.tokenDragSetCourse ?? null,
    incitingSwearMessageId: reading.forced?.incitingSwearMessageId ?? null,
    // The round by its id: the result card's round number had no reader
    // (known-issues NARRATOR-CARD-MOVE-FLAGS-RUNNER-ONLY).
    cardFlags: { roundId: round.id, roundUserId: userId },
    resolutionId,
    onDiceRolled: () => queueRoundWrite(r => markRolling(r, { userId, resolutionId, now: nowIso() })),
  });
  if (rolled.refused) {
    // The move gate at the dice refused it (overhaul 4) — an earlier entry
    // ended its track, healed its patient, bonded its connection: its refused
    // card says why, in the gate's words, and the round's narration is told
    // its premise is not so (obligations.js NOT SO [premise]).
    const refusal = rolled.refusal ?? null;
    const reason = refusal ? refusalNote(refusal) : (rolled.refusedReason ?? "It could not be rolled.");
    await postRefusedCard(round, entry, reading, reason);
    await queueRoundWrite(r => markRefused(r, {
      userId, reason, recordedAt: nowIso(),
      narrationInput: { kind: "refused", moveId: reading.moveId, moveName: reading.moveName, reason,
        ...(refusal?.premise ? { refusal: { moveId: refusal.moveId, why: refusal.why, premise: refusal.premise } } : {}) },
    }));
    return;
  }
  const rolledInfo = rolledInfoFrom(rolled);
  noteRolledHere(round.id, userId, rolled);
  // The round's bookkeeping never gates the move's own record: a refused
  // "rolled" stamp is carried by the "recorded" one. It used to throw before
  // recordMove — the move's meters and record lost, the round stuck rolling
  // (issue #342 Z18).
  await queueRoundWrite(r => markRolled(r, { userId, rolled: rolledInfo })).catch(err =>
    console.warn(`${MODULE_ID} | Batch Mode: ${entry.actorName}'s roll was not saved on the round — recording the move all the same:`, err?.message ?? err));
  await recordMove(rolled, campaignState);
  // Its card's Burn / Improve the world would not open, its original recorded:
  // the round owes the stamp from its record and the card alone, and offers
  // the upgrade all the same (round.js upgradeStampOwed — issue #344 A02). A
  // copy of the owed kinds on the entry and this page was lost to a recovery
  // on a fresh page (ROUND-RECEIPTS-PAGE-ONLY).
  _recordedHere.add(userId);
  await queueRoundWrite(r => markRecorded(markRolled(r, { userId, rolled: rolledInfo }), { userId, recordedAt: nowIso() }));
}

/**
 * What the round keeps of a rolled move (markRolled): its card, outcome and
 * narration input. (The match rides the narration input: a copy beside it was
 * read by nothing — issue #342 Z37.)
 */
function rolledInfoFrom({ resolution, relevance, moveResultMessage }) {
  return {
    resolutionId: resolution?._id ?? null, cardId: moveResultMessage?.id ?? null,
    moveId: resolution?.moveId ?? null, outcome: resolution?.outcome ?? null,
    narrationInput: narrationInputFrom(resolution, relevance),
  };
}

/**
 * Open, before the upgrade step, the result cards the round recorded whose
 * stamp the world refused (round.js upgradeStampOwed — issue #344 A02): their
 * Burn / Improve buttons go live. Refused again, the round offers the upgrade
 * from its own record, and the handler opens the card when it is pressed
 * (resultUpgrade.js openOwedUpgrade). Never throws.
 *
 * @param {Object} round — every acting entry settled
 */
async function openOwedStamps(round) {
  for (const userId of round?.acting ?? []) {
    const cardId = round.entries?.[userId]?.rolled?.cardId ?? null;
    const card = cardId ? (game.messages?.get?.(cardId) ?? null) : null;
    const owed = ["burn", "improve"].filter(kind => upgradeStampOwed(round, cardId, kind, card?.flags?.[MODULE_ID]));
    if (card && owed.length) await openRecordedUpgrades(card, owed);
  }
}

/**
 * Why an entry can't be rolled as read, or null: a reading the roll could not
 * use (a vow already fulfilled), a target pick a reading not confirmed never
 * made — the round's own half — or the fight, expedition or scene challenge
 * it acts on ended earlier in the round: the move gate's (contracts/gate.js
 * checkMove), in its words, with the refusal the round's narration is told
 * (`refusal`). rollMove asks the gate again at the dice.
 *
 * @param {Object} reading
 * @param {Object|null} choices
 * @param {{ actorId?: string|null }} [opts] — the entry's roller
 * @returns {Promise<{ reason: string, refusal: Object|null }|null>}
 */
async function refusalFor(reading, choices, { actorId = null } = {}) {
  if (reading.blocked === "vow-gone") return { reason: "The vow it named is already fulfilled.", refusal: null };
  if (reading.blocked === "vow-forsaken") return { reason: "The vow it named was forsaken.", refusal: null };
  const options = reading.targetChoices?.options ?? [];
  if (options.length && !choices?.targetId) {
    return { reason: `${reading.targetChoices.prompt ?? "Which one?"} — nothing was chosen before the round was sent.`, refusal: null };
  }
  const trackId = (reading.targetChoices?.kind === "track" && choices?.targetId) ? choices.targetId : (reading.trackId ?? null);
  if (!trackId) return null;
  const tracks = await listProgressTracks().catch(() => []);
  const track = tracks.find(t => t.id === trackId) ?? null;
  // The contract's half, the move gate's (overhaul 4): the fight, expedition
  // or scene challenge it was read against, by id — ended earlier in the
  // round, it has nothing to act on.
  const label = track?.label ?? reading.trackLabel ?? null;
  const situation = await readMoveSituation(actorId, { campaignState: workingCopy() }).catch(() => null);
  const verdict = checkMove(reading.moveId, situation, { targetId: trackId, target: label }, { stage: "roll" });
  if (!verdict.ok) return { reason: refusalNote(verdict), refusal: refusalOf(verdict) };
  // The round's own half: a move whose contract names no such track (an
  // Undertake an Expedition continuing the one it was read against).
  if (track && !track.completed) return null;
  return { reason: `${label ?? "Its track"} ended earlier in this round.`, refusal: null };
}

/** The card an entry the roll stage refused gets instead of a result card. */
async function postRefusedCard(round, entry, reading, reason) {
  try {
    await ChatMessage.create({
      content: `<div class="sf-ptp-card sf-round-refused"><strong>${escapeHtml(entry.actorName)} — ${escapeHtml(reading.moveName ?? "the move")}: not rolled</strong>`
        + `<p>${escapeHtml(reason)} Nothing was rolled; the round narrates it as an action with no roll.</p></div>`,
      flags: { [MODULE_ID]: { roundRefusedCard: true, roundId: round.id, roundUserId: entry.userId } },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: the not-rolled card could not be posted:`, err?.message ?? err);
  }
}

/**
 * The Burn Momentum / Improve Result offers the round's result cards make —
 * by roller, with the upgraded outcome — for the rollers who have not
 * decided: only an upgrade its card would still take (upgradeOpen). A card
 * whose consequence was chosen on its choice card offers nothing — the round
 * waited on a Burn the card refused (issue #342 Z27).
 *
 * A card already burned or improved whose entry the upgrade has not decided
 * is an upgrade in flight: pressed while the round still rolled, its GM
 * handler claimed the card and has not yet handed the round the upgraded
 * outcome (acceptRoundUpgrade). It is offered as such (`inFlight`, no
 * buttons), so the upgrade step waits for it. It was skipped: the round went
 * on to its narration — or refused the late upgrade "no-upgrade" while
 * another roller decided — and told the result as rolled while the card said
 * burned (issue #347 AB13).
 *
 * @param {Object} round
 * @returns {Object<string, { burn: Object|null, improve: Object|null, cardId: string, inFlight?: "burn"|"improve", inFlightSince?: string }>}
 */
function upgradeOffers(round) {
  const offers = {};
  for (const userId of round?.acting ?? []) {
    const e = round.entries[userId];
    if (e?.status !== ENTRY_STATUS.RECORDED || !e.rolled?.cardId || e.upgrade?.decided) continue;
    const card = game.messages?.get?.(e.rolled.cardId) ?? null;
    const f = card?.flags?.[MODULE_ID];
    if (!f) continue;
    if (f.burn?.consumed || f.improve?.consumed) {
      offers[userId] = inFlightOffer(e.rolled.cardId, f.burn?.consumed ? "burn" : "improve");
      continue;
    }
    const burn = upgradeOpen(card, "burn", round) ? { momentum: f.burn.momentum ?? null, previewOutcome: f.burn.previewOutcome ?? null } : null;
    const improve = upgradeOpen(card, "improve", round) ? { previewOutcome: f.improve.improveTo ?? "strong_hit", label: f.improve.assetName || null } : null;
    if (burn || improve) offers[userId] = { burn, improve, cardId: e.rolled.cardId };
  }
  return offers;
}

/**
 * An upgrade in flight as the round stores it (upgradeOffers): no buttons,
 * which upgrade is on its way, and since when — a GM's Send now keeps it only
 * once its grace has passed (round.js UPGRADE_IN_FLIGHT_GRACE_MS, issue #347
 * AB13).
 *
 * @param {string} cardId
 * @param {"burn"|"improve"} kind
 * @returns {{ burn: null, improve: null, cardId: string, inFlight: string, inFlightSince: string }}
 */
function inFlightOffer(cardId, kind) {
  return { burn: null, improve: null, cardId, inFlight: kind, inFlightSince: nowIso() };
}

/**
 * Whether a move card's Burn Momentum ("burn") or Improve Result ("improve")
 * can still be pressed — what its GM handler checks (burnMomentum.js
 * applyBurnFromRelay, improveResult.js applyImproveFromRelay): offered, not
 * used, not closed (resultUpgradeBlocker: a chosen consequence, a later move,
 * the round's own close), no later move of the roller's, no choice made on
 * the outcome's choice card. A card the round recorded whose stamp the world
 * refused is open on the round's record (round.js upgradeStampOwed): the
 * handler opens the card when it is pressed. Read as no upgrade, the round
 * closed it — a legal Burn lost though nobody chose Keep (issue #344 A02).
 *
 * @param {ChatMessage|null} card
 * @param {"burn"|"improve"} kind
 * @param {Object|null} [round] — the round the card's entry is in
 * @returns {boolean}
 */
function upgradeOpen(card, kind, round = null) {
  const f = card?.flags?.[MODULE_ID];
  const state = f?.[kind];
  if (!(kind === "burn" ? state?.canBurn : state?.canImprove) || state.consumed) return false;
  const recorded = state.originalApplied === true || upgradeStampOwed(round, card.id, kind, f);
  if (resultUpgradeBlocker({ ...state, originalApplied: recorded }, f[kind === "burn" ? "improve" : "burn"])) return false;
  if (laterMoveFollows(card)) return false;
  return !consequenceChosen(state.resolutionId ?? f.resolutionId ?? null);
}

/**
 * Close the Burn Momentum / Improve Result on round result cards — decided
 * before the round was narrated (`roundClosed`; burnMomentum.js
 * resultUpgradeBlocker). For the users named, or every acting entry. The
 * card's flag mirrors the round's own record, which the GM handlers judge by
 * as well (resultUpgrade.js closedByRound): a refused write is tried again
 * once, and a press the round refuses writes it again — it was a warning, and
 * the card took a Burn after the round was narrated (issue #344 A03).
 *
 * @param {Object} round
 * @param {string[]|null} userIds
 */
async function closeCardUpgrades(round, userIds = null) {
  for (const userId of round?.acting ?? []) {
    if (userIds && !userIds.includes(userId)) continue;
    const card = round.entries[userId]?.rolled?.cardId ? game.messages?.get?.(round.entries[userId].rolled.cardId) : null;
    if (!card?.flags?.[MODULE_ID]) continue;
    if (!(await closeRoundCard(card)).ok) await closeRoundCard(card);
  }
}

/**
 * Keep the result for every roller still deciding (Send now during the
 * upgrade step), or for those named (they left).
 *
 * @param {string[]|null} userIds
 */
async function keepUpgrades(userIds) {
  // An upgrade the round did not save is decided from its receipt first, and
  // is never kept as the result it replaced — refused again, it waits for the
  // next pass (issue #344 A01).
  await applyUpgradeReceipts();
  const before = getStoredRound();
  const receipted = new Set(undecidedUpgrades(before).filter(id => upgradeReceiptOf(before, id)));
  if (receipted.size) userIds = (userIds ?? undecidedUpgrades(before)).filter(id => !receipted.has(id));
  // The upgrades in flight whose handler is still applying them — on this
  // page, or on another GM's page that is still connected (the GM its card's
  // claim names): waited for longer than the grace for one that died with
  // another page (UPGRADE-IN-FLIGHT-GRACE, UPGRADE-WAIT-OTHER-GM).
  const runningHere = Object.values(before?.entries ?? {})
    .map(e => e?.upgrade?.inFlight ? e.upgrade.cardId : null)
    .filter(id => id && upgradeHandlerLive(id));
  const after = await queueRoundWrite(r => keepUndecidedUpgrades(r, { now: nowIso(), userIds, runningHere }))
    .catch(err => { console.warn(`${MODULE_ID} | Batch Mode: keep not saved:`, err?.message ?? err); return null; });
  if (after && after !== before) {
    const kept = Object.values(after.entries).filter(e => e.upgrade?.decided === "keep" && !before?.entries?.[e.userId]?.upgrade?.decided).map(e => e.userId);
    await closeCardUpgrades(after, kept);
  }
}

/**
 * Whether a card's upgrade in flight still has a handler applying it: on this
 * page (resultUpgradeRunningHere), or on the page of another GM its claim
 * names (`<kind>.consumedBy`, resultUpgrade.js claimUpgradeCard) who is
 * connected and whose page can act. The five-minute wait covered only an
 * upgrade running on the resolving GM's page, so on another GM's page Send now
 * kept the rolled result after 60 s (UPGRADE-WAIT-OTHER-GM).
 *
 * @param {string} cardId
 * @returns {boolean}
 */
function upgradeHandlerLive(cardId) {
  if (resultUpgradeRunningHere(cardId)) return true;
  const f = game.messages?.get?.(cardId)?.flags?.[MODULE_ID];
  const by = f?.burn?.consumed ? f.burn.consumedBy : f?.improve?.consumed ? f.improve.consumedBy : null;
  if (typeof by !== "string" || !by || by === game.user?.id) return false;
  const user = game.users?.get?.(by) ?? null;
  return !!(user?.isGM && user.active && gmPageCanAct(by));
}

// The one re-check pending for an over session's round that waits on an
// upgrade in flight (recheckWhenInFlightLapses): its round, and its timer.
let _inFlightRecheck = null;
// Past the lapse, so the pass the timer runs reads the upgrade as lapsed.
const IN_FLIGHT_RECHECK_MARGIN_MS = 250;

/**
 * An over session's round left at its upgrade step by the pass waits only
 * for upgrades in flight — the pass kept every other — each until its wait
 * lapses (round.js keepUndecidedUpgrades: UPGRADE_IN_FLIGHT_GRACE_MS, or
 * UPGRADE_IN_FLIGHT_MAX_MS while its handler still runs). A handler that
 * runs decides its entry and runs a pass itself (acceptRoundUpgrade); one
 * that died with its page never will, and once the session is over nothing
 * else is due to run one. So a load into an over session less than the grace
 * after the step began left the round "being resolved" until something
 * unrelated ran a pass — a GM's Send now, a user joining (issue #364
 * ROUND-UPGRADE-STEP-IDLE-NO-TRIGGER, its second half). The pass runs once
 * more when the earliest wait lapses: one timer a round, and only for a
 * lapse still ahead — an upgrade past its wait that the pass could not keep
 * (the world refused the write) is the GMs' Send now, never a loop here.
 *
 * Not a round whose session is in play: there an upgrade in flight past its
 * grace is kept by a GM's Send now alone. And not the four idle hours
 * themselves, which get no timer (the maintainer's decision): this waits out
 * only a wait already running.
 *
 * @param {Object|null} round — as stored, after the pass
 */
function recheckWhenInFlightLapses(round) {
  if (round?.phase !== ROUND_PHASE.UPGRADING || !roundSessionOver(round)) return;
  if (_inFlightRecheck?.roundId === round.id) return;
  const now = Date.now();
  const waits = undecidedUpgrades(round).map(id => round.entries[id]?.upgrade).filter(u => u?.inFlight)
    .map(u => Date.parse(u.inFlightSince ?? "")
      + (upgradeHandlerLive(u.cardId) ? UPGRADE_IN_FLIGHT_MAX_MS : UPGRADE_IN_FLIGHT_GRACE_MS) - now)
    .filter(ms => Number.isFinite(ms) && ms > 0);
  if (!waits.length) return;
  if (_inFlightRecheck) clearTimeout(_inFlightRecheck.timer);
  const roundId = round.id;
  const timer = setTimeout(() => {
    if (_inFlightRecheck?.roundId === roundId) _inFlightRecheck = null;
    const latest = getStoredRound();
    if (latest?.id !== roundId || latest.phase !== ROUND_PHASE.UPGRADING) return;
    advanceRound("in-flight-lapsed").catch(err =>
      console.warn(`${MODULE_ID} | Batch Mode: the re-check of an upgrade in flight:`, err?.message ?? err));
  }, Math.min(...waits) + IN_FLIGHT_RECHECK_MARGIN_MS);
  _inFlightRecheck = { roundId, timer };
}

/**
 * The upgrade offers no one can answer are kept, as the round's lifecycle
 * keeps them ("the roller left = Keep", round.js): a roller who isn't
 * connected — gone before the step began, or since. Only a leave during the
 * step was kept, so a roller who confirmed and dropped before it kept the
 * round waiting until a GM pressed Send now (issue #342 Z26). Silent, as a
 * pass is. So is an offer its card closed since it was made — the roller
 * chose the consequence on its choice card, which closes Burn and Improve
 * (issue #311 P03): that choice is the roller's Keep (Z27). A card being
 * burned or improved is not one: its upgrade decides the entry itself
 * (acceptRoundUpgrade).
 *
 * @param {Object} round — upgrading
 */
async function keepUndecidable(round) {
  const connected = new Set(connectedUserIds());
  // An upgrade in flight decides itself — its GM handler is applying it,
  // whoever is connected (issue #347 AB13).
  const moot = undecidedUpgrades(round).filter(id => !round.entries[id]?.upgrade?.inFlight
    && (!connected.has(id) || !offerAnswerable(round, round.entries[id])));
  if (moot.length) await keepUpgrades(moot);
}

/** Whether an undecided offer can still be decided on its card: an upgrade still open, or one landing now. */
function offerAnswerable(round, entry) {
  const card = game.messages?.get?.(entry?.upgrade?.cardId ?? entry?.rolled?.cardId) ?? null;
  const f = card?.flags?.[MODULE_ID];
  if (!f) return false;
  if (f.burn?.consumed || f.improve?.consumed) return true;
  return (!!entry.upgrade.burn && upgradeOpen(card, "burn", round)) || (!!entry.upgrade.improve && upgradeOpen(card, "improve", round));
}

/**
 * A roller keeps their result (the window's Keep, relayed as batch.keep).
 *
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function keepUpgrade(userId) {
  const round = await queueRoundWrite(r => decideUpgrade(r, { userId, decision: "keep", now: nowIso() }));
  await closeCardUpgrades(round, [userId]);
  advanceRound("keep");
}

/**
 * Burn Momentum / Improve Result upgraded a round entry's result before the
 * round was narrated: the round takes the upgraded resolution — keyed by the
 * original resolution's id — instead of a narration of its own (src/index.js
 * hands it here from the upgrade's re-narration). True when the round took it.
 *
 * @param {string|null} upgradeOf — the original resolution's id
 * @param {Object} resolution — the upgraded outcome's
 * @param {"burn"|"improve"} kind
 * @returns {Promise<boolean>}
 */
export async function acceptRoundUpgrade(upgradeOf, resolution, kind) {
  if (!upgradeOf || !isCanonicalGM()) return false;
  const round = getStoredRound();
  if (!isResolving(round)) return false;
  const userId = (round.acting ?? []).find(id => round.entries[id]?.rolled?.resolutionId === upgradeOf) ?? null;
  if (!userId) return false;
  // Too late for the narration already being written: its card's buttons were
  // closed when it began; the round tells the result it began with.
  if (round.phase === ROUND_PHASE.NARRATING) return true;
  const relevance = round.entries[userId].rolled?.narrationInput?.relevance ?? null;
  // `upgradeOf`: the entry's cards are the upgraded outcome's from here on —
  // its open cost choice, or the cost chosen on it, is read by that mark
  // (obligations.js choiceCardsOf; bug audit 15, AD12: without it the round
  // looked for the original's card, found none, and told no choice).
  const narrationInput = { ...narrationInputFrom(resolution, null), relevance, resolutionId: upgradeOf, upgradeOf };
  const decision = kind === "improve" ? "improve" : "burn";
  try {
    await queueRoundWrite(r => decideUpgrade(r, { userId, decision, narrationInput, now: nowIso() }));
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: the upgrade could not be saved on the round:`, err?.message ?? err);
    // The upgrade itself is committed — its momentum spent, its card upgraded
    // — so the round must still tell it: a receipt the next pass and Send now
    // decide the entry from. It sat undecided, its card "in flight", and Send
    // now kept the result the burn replaced (issue #344 A01).
    await keepUpgradeReceipt(round, userId, decision, narrationInput);
  }
  advanceRound("upgrade");
  return true;
}

/**
 * Upgrades the round did not save, by result card id: this page's copy of
 * the receipt, for when every write of it is refused. A reload loses it; the
 * card's copy, or the world setting's, outlives one.
 */
const _upgradeReceipts = new Map();

/**
 * A committed Burn / Improve whose round write was refused (issue #344 A01):
 * its decision and upgraded narration input are kept on the entry's result
 * card (`roundUpgradeReceipt` — the narration input is narrationInputFrom's,
 * without hidden rolls) and on this page, and the GMs are told. A card that
 * refuses it too has it kept on the world setting `batchMode.upgradeReceipts`
 * by round (keepReceiptOnWorld): a reload of this page, or the GM taking the
 * round over, read the result as kept though the GMs were told the burn
 * stands (ROUND-RECEIPTS-PAGE-ONLY). The round decides the entry from it
 * (applyUpgradeReceipts) — never Keep on the result the upgrade replaced.
 * Never throws.
 *
 * @param {Object} round — the stored round the upgrade was for
 * @param {string} userId — the roller's user
 * @param {"burn"|"improve"} decision
 * @param {Object} narrationInput — the upgraded result's
 */
async function keepUpgradeReceipt(round, userId, decision, narrationInput) {
  const entry = round?.entries?.[userId];
  const cardId = entry?.rolled?.cardId ?? null;
  if (!cardId) return;
  const receipt = { roundId: round.id, userId, decision, narrationInput, at: nowIso() };
  _upgradeReceipts.set(cardId, receipt);
  const onCard = await Promise.resolve(game.messages?.get?.(cardId)?.update?.({ [`flags.${MODULE_ID}.roundUpgradeReceipt`]: receipt }))
    .then(() => true, err => {
      console.warn(`${MODULE_ID} | Batch Mode: the upgrade's receipt could not be kept on its card:`, err?.message ?? err);
      return false;
    });
  if (!onCard) await keepReceiptOnWorld(receipt);
  const what = decision === "improve" ? "Improve Result" : "Burn Momentum";
  await tellGms(`Batch Mode — ${what} not saved on the round`,
    `${escapeHtml(entry.actorName ?? "A character")}'s ${what} was applied, but the world did not save it on the round. `
      + "The round still narrates the upgraded result; if it does not go on, press Send now in the Round window.",
    { batchUpgradeUnsavedNotice: true });
}

// The receipts' world writes, one at a time on this client: each is computed
// from the latest stored value, so a keep and a clear never drop each other.
let _receiptWrites = Promise.resolve();

/** The receipts the world setting keeps, as stored (`{ [roundId]: { [userId]: receipt } }`). */
function storedReceipts() {
  try {
    const value = game.settings.get(MODULE_ID, BATCH_RECEIPTS_SETTING);
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

/**
 * Write the receipts setting from `change(latest)` — a copy, or the latest
 * itself for nothing to write. Canonical GM (a world write; single emitter),
 * never from a page whose connection dropped. Never throws.
 *
 * @param {(latest: Object) => Object} change
 * @returns {Promise<void>}
 */
function writeReceipts(change) {
  const run = _receiptWrites.then(async () => {
    if (!isCanonicalGM() || pageIsStale()) return;
    const latest = storedReceipts();
    const next = change(latest);
    if (next === latest) return;
    await game.settings.set(MODULE_ID, BATCH_RECEIPTS_SETTING, next);
  }).catch(err => console.warn(`${MODULE_ID} | Batch Mode: the unsaved upgrades could not be kept on the world:`, err?.message ?? err));
  _receiptWrites = run;
  return run;
}

/**
 * Keep a receipt its card refused on the world setting, under its round —
 * dropping any other round's (ROUND-RECEIPTS-PAGE-ONLY).
 *
 * @param {{ roundId: string, userId: string }} receipt
 */
function keepReceiptOnWorld(receipt) {
  return writeReceipts(latest => ({ [receipt.roundId]: { ...(latest[receipt.roundId] ?? {}), [receipt.userId]: receipt } }));
}

/**
 * Clear the world's receipts the round no longer needs: another round's, a
 * round no longer resolving, and an entry the round has decided — on every
 * round write the canonical GM hears (onRoundWritten), and after the round
 * decides entries from them (applyUpgradeReceipts). Writes nothing when none
 * is due.
 */
function forgetSettledReceipts() {
  if (!isCanonicalGM()) return Promise.resolve();
  const stale = (latest, round) => Object.keys(latest).some(roundId => roundId !== round?.id || !isResolving(round)
    || Object.keys(latest[roundId] ?? {}).some(userId => !round.entries?.[userId] || !!round.entries[userId].upgrade?.decided));
  if (!stale(storedReceipts(), getStoredRound())) return Promise.resolve();
  return writeReceipts(latest => {
    const round = getStoredRound();
    if (!stale(latest, round)) return latest;
    const kept = Object.fromEntries(Object.entries(latest[round?.id] ?? {})
      .filter(([userId]) => isResolving(round) && round.entries?.[userId] && !round.entries[userId].upgrade?.decided));
    return Object.keys(kept).length ? { [round.id]: kept } : {};
  });
}

/** The world setting's receipt of a round entry's upgrade, or null. */
function storedReceiptOf(roundId, userId) {
  return storedReceipts()[roundId]?.[userId] ?? null;
}

/**
 * The receipt of an entry's upgrade the round did not save — this page's
 * copy, else its result card's, else the world setting's (a card that refused
 * it) — or null. Only for an undecided entry of this round whose card the
 * upgrade consumed.
 *
 * @param {Object} round
 * @param {string} userId
 * @returns {{ decision: "burn"|"improve", narrationInput: Object }|null}
 */
function upgradeReceiptOf(round, userId) {
  const entry = round?.entries?.[userId];
  const cardId = entry?.rolled?.cardId ?? null;
  if (!cardId || !entry.upgrade || entry.upgrade.decided) return null;
  const f = game.messages?.get?.(cardId)?.flags?.[MODULE_ID];
  if (!f || !(f.burn?.consumed || f.improve?.consumed)) return null;
  const receipt = _upgradeReceipts.get(cardId) ?? f.roundUpgradeReceipt ?? storedReceiptOf(round.id, userId);
  if (!receipt || receipt.roundId !== round.id || receipt.userId !== userId) return null;
  if (!["burn", "improve"].includes(receipt.decision) || !receipt.narrationInput) return null;
  return receipt;
}

/**
 * Decide the round's entries from the receipts of upgrades it did not save
 * (issue #344 A01) — on the upgrade step's pass, and before Send now keeps
 * anyone. True when one was decided. Never throws: a write refused again
 * leaves the receipt for the next pass.
 *
 * @returns {Promise<boolean>}
 */
async function applyUpgradeReceipts() {
  const round = getStoredRound();
  if (round?.phase !== ROUND_PHASE.UPGRADING) return false;
  const owed = undecidedUpgrades(round).filter(userId => upgradeReceiptOf(round, userId));
  if (!owed.length) return false;
  try {
    await queueRoundWrite(r => owed.reduce((acc, userId) => {
      const receipt = upgradeReceiptOf(acc, userId);
      return receipt
        ? decideUpgrade(acc, { userId, decision: receipt.decision, narrationInput: receipt.narrationInput, now: nowIso() })
        : acc;
    }, r));
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: an unsaved upgrade could not be put on the round yet:`, err?.message ?? err);
    return false;
  }
  for (const userId of owed) _upgradeReceipts.delete(round.entries[userId]?.rolled?.cardId);
  await forgetSettledReceipts();
  return true;
}

/**
 * Narrate the round once, under the move lock (claimed again here): close
 * the result cards' upgrades, claim the narration on the round, narrate
 * (narrateRound — its card, its fallback, or the X-Card's paused notice when
 * the X-Card is played while it is written), then finish the round. While
 * the X-Card is in play it is not begun. A claim a departed GM left, with no
 * card posted, is taken over.
 *
 * @returns {Promise<boolean>}
 */
async function narrateTheRound() {
  let round = getStoredRound();
  if (round?.phase !== ROUND_PHASE.NARRATING) return false;
  if (_narratingRoundId === round.id) return false;
  if (round.narrationClaim && roundNarrationPosted(round.id)) {
    await finishRound(round, "resolved");
    return true;
  }
  // Not begun while the X-Card is in play: the round waits for a GM to resume
  // (the lift runs the pass again). Played once the narration is written,
  // narrateRound discards the reply and posts the paused notice instead. Once
  // the session is over it waits for no resume: it closes with the paused
  // notice, the GMs told — the next load's recovery closed it unseen
  // (ROUND-CLOSED-UNNARRATED-WORDING).
  const xCardHeld = isXCardActive(null);
  if (xCardHeld && !roundSessionOver(round)) return false;
  // Not narrated without a Claude key while the table has a keyed GM: the
  // round waits for them, handed back so their recovery (their load, a keyed
  // GM joining) narrates it (issue #347 D3) — while its session lasts. Once
  // the session is over it is closed as a table with no keyed GM closes one:
  // the "narration unavailable" card, the GMs told. It stayed narrating
  // until the next load's recovery closed it unseen (issue #347
  // ROUND-WAITS-FOR-ABSENT-KEYED-GM).
  const closingUnnarrated = (xCardHeld || narrationWaitsForKey()) && roundSessionOver(round);
  if (narrationWaitsForKey() && !closingUnnarrated) {
    await waitForKeyedNarrator(round);
    return false;
  }
  const lock = await claimRoundLock();
  if (!lock.claim) {
    lockNotClaimed(lock);
    return false;
  }
  _narratingRoundId = round.id;
  const dropsAtClaim = connectionDrops();
  let superseded = false;
  let posted = null;
  try {
    round = await queueRoundWrite(r => claimNarration(r, {
      narrationClaim: lock.claim, now: nowIso(), takeOver: !!r?.narrationClaim, resolverId: game.user.id,
    }));
    await closeCardUpgrades(round, null);
    const narrated = round;
    const told = await narrateRound({
      round: narrated, campaignState: roundNarrationState(narrated),
      stillNarrating: () => narrationStillOurs(narrated.id, lock.claim, dropsAtClaim),
      // Its card says why it closed unnarrated, not "no key on this game"
      // (ROUND-CLOSED-UNNARRATED-WORDING).
      noKeyReason: closingUnnarrated ? ROUND_CLOSED_FOR_KEY_REASON : null,
    }).catch((err) => {
      console.error(`${MODULE_ID} | Batch Mode: the round's narration failed:`, err);
      tellNarrationUnposted();
      return null;
    });
    superseded = told?.superseded === true;
    posted = told?.posted ?? null;
  } finally {
    _narratingRoundId = null;
    // A page that lost its connection while its narration was out, with
    // another GM connected, writes nothing more: its view of the world may
    // be stale, and the release writes campaignState whole — it would put
    // back what the other GM changed meanwhile. The lock it held was released
    // by the GM it handed over to (W25), or is freed by its reload.
    if (!(superseded && droppedSince(dropsAtClaim))) await releaseRoundLock(lock.claim);
  }
  // Another GM narrated it, took it over, or closed it meanwhile: the round
  // is theirs to finish. A late finisher closed the round in its cache —
  // after a drop, a round the table had already closed and replaced, with
  // the actions players had written for the next (issue #347 AB17).
  if (superseded) {
    if (droppedSince(dropsAtClaim)) tellStalePage();
    return false;
  }
  const finished = await finishRound(getStoredRound() ?? round, "resolved");
  if (finished && closingUnnarrated) await tellClosedUnnarrated(round, posted, { xCard: xCardHeld });
  return true;
}

/** The closed round's card, when it closed waiting for a keyed GM (ROUND-CLOSED-UNNARRATED-WORDING). */
const ROUND_CLOSED_FOR_KEY_REASON =
  "the session ended while the round waited for a GM with a Claude key to narrate it";

/**
 * The session ended while the round waited for a GM with a Claude key, and
 * it closed without its narration (ROUND-WAITS-FOR-ABSENT-KEYED-GM): the
 * GMs are told why, and that its moves stand. Never throws.
 *
 * @param {Object} round
 * @param {string|null} posted — what narrateRound posted ("fallback" when its card is up)
 */
async function tellClosedUnnarrated(round, posted, { xCard = false } = {}) {
  const waited = xCard ? "was held by the X-Card" : "waited for a GM with a Claude key to narrate it";
  const listed = posted === "fallback" || posted === "paused";
  await tellGms("Batch Mode — the round closed without its narration",
    `The session ended while round ${round.number} ${waited}, so it closed without its narration. Its moves stand${listed ? ", and its card lists each result" : ""}.`,
    { batchRoundUnnarratedNotice: true });
}

/** Whether another GM is connected — one who may have taken a round over while this page was away. */
function otherGmConnected() {
  return Array.from(game.users ?? []).some(u => u?.isGM && u.active && u.id !== game.user?.id);
}

/** Whether this page has lost its connection since `drops` was read, with another GM connected now. */
function droppedSince(drops) {
  return connectionDrops() !== drops && otherGmConnected();
}

/**
 * Whether this client's narration of a round is still the round's — asked
 * by narrateRound once its reply is in, before anything is applied or posted
 * (issue #347 AB17). Not when the stored round is another one, no longer
 * narrating, or narrated under another claim (a co-GM took it over); not
 * once a narration of it is in chat; and not when this page lost its
 * connection while the call was out and another GM is connected — a short
 * drop reloads nothing, and the round's takeover, its card and its close may
 * be writes this page never heard.
 *
 * @param {string} roundId
 * @param {string} claim — the narration's lock claim
 * @param {number} dropsAtClaim — the socket drops counted when it was claimed
 * @returns {boolean}
 */
function narrationStillOurs(roundId, claim, dropsAtClaim) {
  if (droppedSince(dropsAtClaim)) return false;
  const r = getStoredRound();
  if (r?.id !== roundId || r.phase !== ROUND_PHASE.NARRATING || r.narrationClaim !== claim) return false;
  return !roundNarrationPosted(roundId);
}

/**
 * This page lost its connection while it narrated a round, and its reply was
 * not posted: told by a notification (a whisper is a write this page should
 * not make) that its view may be out of date and a reload catches it up.
 * Never throws.
 */
function tellStalePage() {
  globalThis.ui?.notifications?.warn?.("Starforged Companion: your connection to the server dropped while this browser was narrating the Batch Mode round, so its narration was not posted — this browser may have missed what changed meanwhile, another GM taking the round over included. Reload (F5) to catch up; the round is finished by a GM who can.", { permanent: true });
}

/**
 * The round's narration could not be posted — its card and its fallback both
 * refused: the moves stand, and the GMs are told, as free-flow tells them
 * (issue #322 V09). It was a console line only (issue #342 Z21). This GM by a
 * notification — a whisper can be refused as the cards were — the others by
 * a whisper. Never throws.
 */
function tellNarrationUnposted() {
  globalThis.ui?.notifications?.warn?.("Starforged Companion: the round's narration could not be posted to chat; its moves' results were still applied.");
  whisper(gmIds().filter(id => id !== game.user?.id), "Batch Mode — the round's narration was not posted",
    "The round's narration could not be posted to chat. Its moves' results were still applied — their result cards show them.",
    { batchNarrationUnpostedNotice: true });
}

// Round ids whose wait for a keyed narrator this client has told the GMs of.
const _toldNarrationWaits = new Set();

/**
 * The round waits for a GM with a Claude key to narrate it (issue #347 D3):
 * handed back when it names this GM as its resolver — a keyless GM that took
 * over its rolls — so the keyed GM's recovery resumes it rather than leaving
 * it to this one; the GMs told once. Never throws.
 *
 * @param {Object} round — narrating
 */
async function waitForKeyedNarrator(round) {
  if (round.resolverId === game.user?.id) {
    await queueRoundWrite(r => (r?.id === round.id ? handBackResolution(r, { resolverId: game.user.id }) : r))
      .catch(err => console.warn(`${MODULE_ID} | Batch Mode: round ${round.number} could not be handed back for a keyed GM:`, err?.message ?? err));
  }
  if (_toldNarrationWaits.has(round.id)) return;
  _toldNarrationWaits.add(round.id);
  console.debug(`${MODULE_ID} | Batch Mode: no Claude key on this GM — round ${round.number} waits for a keyed GM to narrate it.`);
  await tellGms("Batch Mode — the round waits for a GM with a Claude key",
    "The round's moves are rolled and recorded. Its narration needs a GM with a Claude key: it is narrated as soon as one is connected.",
    { batchNarrationWaitsNotice: true });
}

/** True once a round's narration — its card, fallback or paused notice — is in chat. */
function roundNarrationPosted(roundId) {
  return (game.messages?.contents ?? []).some(m => {
    const f = m?.flags?.[MODULE_ID];
    return f?.roundId === roundId && (f.narratorCard === true || f.narrationPaused === true);
  });
}

/**
 * The round is done: close it, open the next (or turn Batch Mode off when a
 * GM asked for that once it finished), then each entry's finishMove — the
 * asset riders, a GM prompt included, after the narration with the lock free
 * — and the non-participants' forced moves it held run as free-flow.
 *
 * Only the call whose close ends the round does the rest: a round another
 * call already closed is that call's, so its riders pay once (a refused close
 * used to run them, then the advance pass's retry ran them again — issue #342
 * Z20). The riders and the held moves run off the advance pass: an
 * unanswered "✦ Apply asset effects" prompt, or a held move's own prompts,
 * held every later round — Send now included — until the GM answered it
 * (Z03). Free-flow runs its riders with the move lock released for the same
 * reason (PLAYTEST-1712 M/N).
 *
 * @param {Object} round
 * @param {string} reason
 * @returns {Promise<boolean>} whether this call closed the round
 */
async function finishRound(round, reason) {
  const closed = await closeRoundHere(round, reason);
  if (!closed) {
    forgetRolledHere();
    return false;
  }
  if (closed.modeOffAfter) {
    await game.settings.set(MODULE_ID, BATCH_ENABLED_SETTING, false).catch(err =>
      console.warn(`${MODULE_ID} | Batch Mode: could not be turned off after the round:`, err?.message ?? err));
  } else {
    await openRoundIfDue("next-round");
  }
  const cs = workingCopy();
  const moves = (closed.acting ?? []).map(id => rolledFor(closed.id, closed.entries[id])).filter(Boolean);
  forgetRolledHere();
  afterTheRound(async () => {
    // Before the riders: their prompt can wait on the GM.
    await resolveToldNeeds();
    for (const rolled of moves) {
      await finishMove(rolled, cs).catch(err => console.warn(`${MODULE_ID} | Batch Mode: consequence riders failed:`, err?.message ?? err));
    }
  });
  runHeldMovesSoon();
  return true;
}

/**
 * Close the round as this call's own close: the round as written, or null
 * when it was already closed (another call finished it). A close the world
 * refuses is tried once more; refused again, it throws — the advance pass
 * stops with the round as it was.
 *
 * @param {Object} round
 * @param {string} reason
 * @returns {Promise<Object|null>}
 */
async function closeRoundHere(round, reason) {
  for (let attempt = 0; ; attempt += 1) {
    let closing = false;
    try {
      const written = await queueRoundWrite((r) => {
        closing = r?.id === round.id && r.phase !== ROUND_PHASE.CLOSED;
        return closing ? closeRound(r, { reason, now: nowIso() }) : r;
      });
      return closing ? written : null;
    } catch (err) {
      if (attempt >= 1) throw err;
      console.warn(`${MODULE_ID} | Batch Mode: the round's close was not saved — trying again:`, err?.message ?? err);
    }
  }
}

// What finished rounds leave to run — each round's consequence riders, one
// round after another, never on the advance pass (finishRound).
let _afterRounds = Promise.resolve();

function afterTheRound(work) {
  _afterRounds = _afterRounds.then(work).catch(err =>
    console.warn(`${MODULE_ID} | Batch Mode: after the round:`, err?.message ?? err));
}

/**
 * A round is narrated and closed: the Sojourns whose vow's Swear an Iron Vow
 * was told while it was being resolved are resolved now — a participant's
 * free-flow swear the round kept before it rolled (rollRound), or one told
 * beside it. A round being resolved refuses that resolve: it tells its
 * entries once, and the refuge is narrated after it (moves/sojournNeed.js
 * resolveToldSojournNeeds — what the vows on the sheets say; issue #364
 * SOJOURN-VOW-SWORN-WHILE-ROUND-RESOLVING). Never throws.
 *
 * @returns {Promise<void>}
 */
async function resolveToldNeeds() {
  await import("../moves/sojournNeed.js")
    .then(({ resolveToldSojournNeeds }) => resolveToldSojournNeeds())
    .catch(err => console.warn(`${MODULE_ID} | Batch Mode: the Sojourns of the vows sworn during the round could not be resolved:`, err?.message ?? err));
}

/** The forced moves a resolving round held, run as free-flow off the advance pass. */
function runHeldMovesSoon() {
  Promise.resolve().then(runHeldFreeFlowMoves).catch(err =>
    console.warn(`${MODULE_ID} | Batch Mode: the held moves:`, err?.message ?? err));
}

/**
 * What finishMove takes for an entry: this client's own roll when it rolled
 * it, else one rebuilt from the round — the final outcome (after an upgrade)
 * and the reading's riders — so a round resumed after a reload still finishes
 * its moves. Not a move rolled on the character sheet: the round only
 * narrates it, as the sheet's own narration ran no riders (issue #345 D1).
 *
 * Rebuilt, it is the interpretation the roll took (interpretationForRoll):
 * the reading's riders and abilities with the abilities the entry's choices
 * checked — the confirm's, or the defaults a Send now rolled an unconfirmed
 * reading with (rollEntry). With the riders alone, a "choose one (before
 * rolling)" an ability's add decided was not settled after a reload, and its
 * options were offered again (CHOICE-UNSETTLED-AFTER-RELOAD; issue #345 AA12).
 */
function rolledFor(roundId, entry) {
  if (entry?.status !== ENTRY_STATUS.RECORDED) return null;
  if (entry.reading?.kind === READING_KIND.SHEET_ROLL) return null;
  const input = entry.rolled?.narrationInput;
  if (input?.kind !== "move") return null;
  const here = rolledHere(roundId, entry.userId);
  const resolution = { ...(here?.resolution ?? {}), _id: entry.rolled.resolutionId ?? here?.resolution?._id ?? null,
    moveId: input.moveId, outcome: input.outcome, isMatch: input.isMatch === true };
  const interpretation = here?.interpretation ?? rebuiltInterpretation(entry);
  const rollerActor = game.actors?.get?.(entry.actorId) ?? null;
  return { resolution, interpretation, rollerActor };
}

/** The interpretation a recorded entry was rolled with, from what the round stores (rolledFor). */
function rebuiltInterpretation(entry) {
  const reading = entry?.reading ?? null;
  if (reading?.kind !== READING_KIND.MOVE) return { extractedRiders: reading?.interpretation?.extractedRiders ?? [] };
  const interpretation = interpretationForRoll(reading, entry.choices ?? defaultChoices(reading));
  if (!Array.isArray(interpretation.extractedRiders)) interpretation.extractedRiders = [];
  return interpretation;
}

// ─────────────────────────────────────────────────────────────────────────────
// Card-button moves, and lines typed while the mode is on
// ─────────────────────────────────────────────────────────────────────────────

// Message ids, oldest first: a participant's card-button move (or sheet
// roll) held for the next round, and a non-participant's held until the
// resolving round closes. This page's working order only: each is stamped on
// its message (`heldFor` "round" or "after-round" — moves/heldMoves.js),
// which this page after a reload, or the GM who takes over, reads back
// (rebuildHeldMoves; FORCED-MOVE-HOLD-RELOAD). A reload lost every one.
const _heldForRound = [];
const _heldForFreeFlow = [];
// The held ids this page is joining to a round or running as free-flow — out
// of both lists, not yet off their stamps' hold: a rebuild meanwhile leaves them.
const _heldInHand = new Set();
// Round ids whose table-talk notice this client's user has had.
const _toldTableTalk = new Set();
// The sheet rolls the round took or holds, by their roll card's id: the
// parsed outcome as a resolution, and its roller — for the round's entry, or
// its own narration when no round takes it after all (takeSheetRoll — issue
// #345 D1). Rebuilt from the system's roll card after a reload (rebuildHeldMoves).
const _sheetRolls = new Map();

/**
 * Hold a card's move or a sheet roll to run as free-flow once the round being
 * resolved has closed — stamped `heldFor: "after-round"` on its message, the
 * store a reload reads back (FORCED-MOVE-HOLD-RELOAD).
 *
 * @param {string} id — the held message's id
 */
function holdForFreeFlow(id) {
  if (!id || _heldForFreeFlow.includes(id)) return;
  _heldForFreeFlow.push(id);
  const message = game.messages?.get?.(id) ?? null;
  if (message) void markHeldFor(message, HELD_FOR.AFTER_ROUND);
}

/**
 * Whether the open round carries a message as something it will still roll
 * or hand back — an entry's action, an offer or a card move parked beside one
 * (the test incitingSwearTaken makes for "this very post again") — and, once
 * the round has fixed who acts, an acting entry's action only: the card moves
 * it took out then are held. The round is then that message's record, and
 * its hold's stamp comes off (FORCED-MOVE-HOLD-RELOAD).
 *
 * @param {Object|null} round
 * @param {string} messageId
 * @returns {boolean}
 */
function roundCarries(round, messageId) {
  if (!messageId || !roundIsOpen(round)) return false;
  const acting = Array.isArray(round.acting) ? round.acting : null;
  return Object.values(round.entries ?? {}).some(e => {
    if (acting && !acting.includes(e.userId)) return false;
    const parked = Array.isArray(e.parked) ? e.parked : [];
    return e.readAs?.messageId === messageId || e.offer?.messageId === messageId
      || parked.some(p => p?.messageId === messageId);
  });
}

/**
 * The round written carries the message it took: its hold's stamp comes off —
 * the round is its record now. After this page's earlier stamp writes for it
 * (a clear never overtakes them); nothing is written when it bears none.
 */
function unstampOnceCarried(round, message) {
  if (message?.id && roundCarries(round, message.id)) void markHeldFor(message, null);
}

/**
 * The chat pipeline's Batch Mode step (src/index.js onMessage), on every
 * client, for a line that is player narration. A typed line is table talk: it
 * is not narrated, its author is told once per round, and their window keeps
 * it as a draft when the box is empty. A card button's move (a forced move)
 * becomes its roller's entry on the canonical GM — or waits for the next
 * round while one resolves. True when the round took the line; false lets a
 * non-participant's forced move run as free-flow now.
 *
 * @param {ChatMessage} message
 * @returns {Promise<boolean>}
 */
export async function handleBatchModeLine(message) {
  const f = message?.flags?.[MODULE_ID] ?? {};
  const forced = f.bypassPacing === true || typeof f.forcedMoveId === "string";
  if (forced) {
    if (!isCanonicalGM()) return true;
    return takeForcedMove(message);
  }
  if (messageAuthorId(message) === game.user?.id) await keepTableTalk(message);
  return true;
}

/** The author's client: tell them once per round, and keep the line as a draft. */
async function keepTableTalk(message) {
  const round = getStoredRound();
  const key = roundIsOpen(round) ? round.id : "none";
  if (!_toldTableTalk.has(key)) {
    _toldTableTalk.add(key);
    ui.notifications?.info?.(`Starforged Companion: ${TABLE_TALK_NOTICE}`);
  }
  const text = stripHtml(String(message?.content ?? "")).trim();
  if (text && !getRoundDraft().trim()) await setRoundDraft(text, { fromOutside: true });
}

/**
 * A card button's move on the canonical GM. Its roller is the card's
 * (resolveSpeakerActorId). A participant's becomes their entry — or an offer
 * beside an entry already submitted, the window asking which to keep — while
 * the round collects; while it resolves (or before a session or round), it
 * waits for the next round. A non-participant's runs as free-flow: now while
 * the round collects, after it while it resolves.
 */
async function takeForcedMove(message) {
  const cs = campaignStateNow();
  // The inciting vow is sworn once for the crew: a second press is not rolled.
  const taken = incitingSwearTaken(message);
  if (taken) {
    await tellSwearNotRolled(message, taken);
    return true;
  }
  const actorId = resolveSpeakerActorId(message, cs);
  const participant = currentParticipants().find(p => p.actorId === actorId) ?? null;
  const round = getStoredRound();
  if (!participant) {
    if (!isResolving(round)) return false;
    holdForFreeFlow(message.id);
    return true;
  }
  if (!roundIsOpen(round) || round.phase !== ROUND_PHASE.COLLECTING || !entryFor(round, participant.userId)) {
    holdForNextRound(message, participant);
    return true;
  }
  await joinRound(message, participant.userId);
  return true;
}

// The statuses of an entry whose action is still the round's to roll, or rolled.
const SWEARING = new Set([ENTRY_STATUS.SUBMITTED, ENTRY_STATUS.READ, ENTRY_STATUS.READY, ENTRY_STATUS.ROLLED, ENTRY_STATUS.RECORDED]);

/**
 * An inciting card's ⚔ Swear this vow is the crew's one swear (the shared
 * founding vow: one swear, its roll the clicker's), and the card is not
 * claimed — every client may press it, and a press held per presser would
 * roll the swear once per press (issue #337 Y36). So in Batch Mode a press is
 * not rolled when the card is sworn already, or when its swear is already
 * some participant's entry, an offer beside one, or held for the next round
 * (issue #342 Z30). Null when the press is the card's first.
 *
 * @param {ChatMessage} message — a forced post
 * @returns {{ sworn: true }|{ by: string }|null}
 */
function incitingSwearTaken(message) {
  const cardId = message?.flags?.[MODULE_ID]?.incitingSwearMessageId;
  if (typeof cardId !== "string" || !cardId) return null;
  if (game.messages?.get?.(cardId)?.flags?.[MODULE_ID]?.vowSworn === true) return { sworn: true };
  const swears = (forced) => forced?.incitingSwearMessageId === cardId;
  const round = getStoredRound();
  if (roundIsOpen(round)) {
    for (const e of Object.values(round.entries ?? {})) {
      // The card moves parked beside an offer count as offers (ROUND-ONE-OFFER-SLOT).
      const parked = Array.isArray(e.parked) ? e.parked : [];
      if (e.readAs?.messageId === message.id || e.offer?.messageId === message.id
        || parked.some(p => p?.messageId === message.id)) continue;   // this very post again
      if ((SWEARING.has(e.status) && swears(e.readAs?.forced)) || swears(e.offer?.forced)
        || parked.some(p => swears(p?.forced))) return { by: e.actorName ?? "" };
    }
  }
  for (const id of _heldForRound) {
    if (id === message.id) continue;
    const held = game.messages?.get?.(id) ?? null;
    if (held?.flags?.[MODULE_ID]?.incitingSwearMessageId !== cardId) continue;
    const actorId = resolveSpeakerActorId(held, campaignStateNow());
    return { by: game.actors?.get?.(actorId)?.name ?? "" };
  }
  return null;
}

/**
 * Tell the presser — and the GMs — that their ⚔ press was not rolled, and
 * why. The notice names the post (`gatedMessageId`), so the presser's own
 * client re-arms its button (swearVow.js rearmSwearOnGateRefusal), as the
 * session gate's notice does.
 */
async function tellSwearNotRolled(message, taken) {
  const author = messageAuthorId(message);
  const body = taken.sworn
    ? "This vow has already been sworn — the crew swears it once, so this press was not rolled."
    : `${taken.by ? `${escapeHtml(taken.by)} is` : "Someone is"} already swearing this vow for the crew this round — it is sworn once, so this press was not rolled.`;
  await whisper([author, ...gmIds()], "Swear this vow", body, { swearPressDropped: true, gatedMessageId: message?.id ?? null });
}

function forcedFromFlags(f) {
  return {
    moveId:                 typeof f.forcedMoveId === "string" ? f.forcedMoveId : null,
    moveTarget:             typeof f.forcedMoveTarget === "string" ? f.forcedMoveTarget : null,
    moveTargetId:           typeof f.forcedMoveTargetId === "string" ? f.forcedMoveTargetId : null,
    swearToConnection:      typeof f.swearToConnection === "string" ? f.swearToConnection : null,
    // Only what a ship-token drop could have produced — a sector map, the
    // command vehicle's token, a settlement pin — checked as free-flow checks
    // it (issue #347 AB23): a hand-made entry's payload moved any token on any
    // Scene on a hit (issue #362 AC62). Refused, the Set a Course is still rolled.
    tokenDragSetCourse:     checkedTokenDragCourse(f.tokenDragSetCourse ?? null),
    incitingSwearMessageId: typeof f.incitingSwearMessageId === "string" ? f.incitingSwearMessageId : null,
    // A move the card owes (the resist roll at 0): the roller's entry, never an offer (issue #342 D2).
    ...(f.owedMove === true ? { owed: true } : {}),
    // Made from a waypoint card's 🔭 / 🌀 alternative — what the move gate asks
    // of a discovery or a chaos (overhaul 4's FROM_A_WAYPOINT).
    ...(f.fromWaypoint === true ? { fromWaypoint: true } : {}),
  };
}

/**
 * Make a forced move its roller's entry (or an offer beside theirs). A move
 * the card owes takes the entry even beside one written (round.js
 * offerForcedMove); a card move it displaces — or a second owed move — is
 * held for the next round.
 */
async function joinRound(message, userId) {
  const f = message?.flags?.[MODULE_ID] ?? {};
  const forced = forcedFromFlags(f);
  let read = false;
  let held = [];
  let written = null;
  try {
    written = await queueRoundWrite((latest) => {
      const res = offerForcedMove(latest, {
        userId, text: stripHtml(lineOf(message)), forced, submissionId: randomId(), now: nowIso(),
        messageId: message?.id ?? null,
      });
      read = res.read;
      held = res.held ?? [];
      return res.round;
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: a card's move could not join the round:`, err?.message ?? err);
    const participant = currentParticipants().find(p => p.userId === userId);
    if (participant) holdForNextRound(message, participant);
    return;
  }
  holdCardMoves(held, written);
  unstampOnceCarried(written, message);
  if (read) startReading(userId);
}

/**
 * The card moves a round left behind (round.js takeCardMoves) wait for the
 * next round, as one pressed while a round resolves does — each roller told.
 *
 * @param {Array<{ userId: string, messageId: string }>} held
 * @param {Object|null} round — the round they were taken from (for the roller's name)
 */
function holdCardMoves(held, round) {
  for (const { userId, messageId } of held ?? []) {
    const message = game.messages?.get?.(messageId) ?? null;
    if (!message) continue;
    const entry = round?.entries?.[userId] ?? null;
    if (isSheetRollEntry(entry) && entry.readAs?.messageId === messageId && !_sheetRolls.has(messageId)) {
      _sheetRolls.set(messageId, sheetRollFromEntry(entry));
    }
    holdForNextRound(message, { userId, actorName: entry?.actorName ?? "" });
  }
}

/**
 * Hold a card's move or a sheet roll for the next round, its roller told —
 * stamped `heldFor: "round"` on its message, the store a reload, or the GM
 * who takes over, reads back (rebuildHeldMoves; FORCED-MOVE-HOLD-RELOAD).
 *
 * @param {ChatMessage} message
 * @param {{ userId: string, actorName?: string }} participant
 */
function holdForNextRound(message, participant) {
  if (!message?.id || _heldForRound.includes(message.id)) return;
  _heldForRound.push(message.id);
  void markHeldFor(message, HELD_FOR.ROUND);
  const owners = Array.from(game.users ?? []).filter(u => !u.isGM && u.id === participant.userId).map(u => u.id);
  const what = _sheetRolls.has(message.id) ? "roll on the character sheet is narrated with" : "move from the card joins";
  whisper([...owners, ...gmIds()], "Held for the next round",
    `${escapeHtml(participant.actorName)}'s ${what} the next round, in the Round window.`,
    { batchHeldMoveNotice: true }).catch(err => console.warn(`${MODULE_ID} | Batch Mode: held-move notice failed:`, err?.message ?? err));
}

/**
 * Whether a vow or bond progress roll made on the system sheet is narrated
 * with a Batch Mode round (issue #345 D1): the mode on, a GM with a Claude key
 * connected to narrate the round, and its roller — the roll card's speaker — a
 * participant's character. Every client reaches the same answer from shared
 * data, so the others stand down while the canonical GM takes it
 * (takeSheetRoll). Anyone else's sheet roll is narrated at once, as a
 * non-participant's card move runs as free-flow — and so is every sheet roll
 * while no keyed GM is connected: the round could not narrate it until one
 * joins (it waits for a listed keyed GM — issue #347 D3), so it is narrated
 * where a key lives, the roller's own, as before Batch Mode
 * (SHEET-ROLL-KEYLESS-ROUND).
 *
 * @param {ChatMessage} message — a chat message (any: cheap when the mode is off)
 * @returns {boolean}
 */
export function sheetRollJoinsRound(message) {
  if (!isBatchModeEnabled()) return false;
  if (!batchModeKeyedGm()) return false;
  const actorId = typeof message?.speaker?.actor === "string" ? message.speaker.actor : null;
  return !!actorId && currentParticipants().some(p => p.actorId === actorId);
}

/**
 * A participant's vow or bond progress roll made on the system sheet, on the
 * canonical GM (src/index.js registerNativeProgressRollHook; issue #345 D1 —
 * the maintainer's option A). The system rolled it and the module's payoff
 * hook paid it, as it always does — fulfilment, legacy, a miss's recommit
 * offer; the round takes only its narration. While the round collects it
 * becomes the roller's entry, ready, carrying the parsed outcome
 * (joinSheetRoll); with no round collecting — one resolving, none open before
 * a session, the roller not in it yet — it is held for the next round, as a
 * card's move is, and with the mode turned off before one opens it gets its
 * own narration (narrateSheetRoll), as before Batch Mode.
 *
 * @param {ChatMessage} message — the system's roll card
 * @param {Object} resolution — its outcome, as the sheet's own narration takes it
 * @returns {Promise<boolean>} true when the round took or holds it; false —
 *   narrate it now (its roller is no participant)
 */
export async function takeSheetRoll(message, resolution) {
  if (!isCanonicalGM() || !isBatchModeEnabled() || !message?.id || !resolution) return false;
  const actorId = typeof message?.speaker?.actor === "string" ? message.speaker.actor : null;
  const participant = currentParticipants().find(p => p.actorId === actorId) ?? null;
  if (!participant) return false;
  _sheetRolls.set(message.id, { resolution, actorId });
  const round = getStoredRound();
  if (!roundIsOpen(round) || round.phase !== ROUND_PHASE.COLLECTING || !entryFor(round, participant.userId)) {
    holdForNextRound(message, participant);
    return true;
  }
  await joinSheetRoll(message, participant.userId);
  return true;
}

/**
 * Make a sheet roll its roller's entry (round.js enterSheetRoll): ready, with
 * the narration input its outcome gives — the relevance its narration would
 * have resolved, as the sheet's own narration did. A card move it displaces,
 * or the sheet roll itself beside an owed roll or another sheet roll, is held
 * for the next round; a join the world refused is too.
 */
async function joinSheetRoll(message, userId) {
  const sheet = _sheetRolls.get(message?.id);
  if (!sheet) return;
  const { resolution } = sheet;
  const relevance = await resolveRelevance(resolution.playerNarration ?? "", resolution.moveId, resolution.outcome, workingCopy())
    .catch((err) => {
      console.warn(`${MODULE_ID} | Batch Mode: the sheet roll's relevance failed; narrated at embellishment:`, err?.message ?? err);
      return null;
    });
  const narrationInput = narrationInputFrom(resolution, relevance);
  let held = [];
  let written = null;
  try {
    written = await queueRoundWrite((latest) => {
      const res = enterSheetRoll(latest, {
        userId, text: resolution.playerNarration ?? "", narrationInput, submissionId: randomId(), now: nowIso(),
        messageId: message.id,
      });
      held = res.held;
      return res.round;
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: a sheet roll could not join the round:`, err?.message ?? err);
    const participant = currentParticipants().find(p => p.userId === userId);
    if (participant) holdForNextRound(message, participant);
    return;
  }
  holdCardMoves(held, written);
  unstampOnceCarried(written, message);
  advanceRound("sheet-roll");
}

/**
 * A sheet roll no round took, narrated on its own as before Batch Mode —
 * the sheet narration's call (narrateResolution) on a working copy taken now,
 * as its roller. Never throws.
 */
async function narrateSheetRoll(sheet) {
  try {
    await narrateResolution(sheet.resolution, workingCopy(), { speakerActorId: sheet.actorId ?? null });
  } catch (err) {
    console.warn(`${MODULE_ID} | Batch Mode: a held sheet roll's narration failed:`, err?.message ?? err);
  }
}

/**
 * A sheet roll as a stored entry keeps it — for one this client did not take
 * (another GM's game took it before leaving, or this page reloaded since)
 * that a round hands back: its outcome rebuilt from the entry's narration
 * input, so it joins the next round as a sheet roll, never as a card's move
 * to read and roll.
 *
 * @param {Object} entry — isSheetRollEntry
 * @returns {{ resolution: Object, actorId: string|null }}
 */
function sheetRollFromEntry(entry) {
  const input = entry.reading?.narrationInput ?? {};
  return {
    actorId: entry.actorId ?? null,
    resolution: {
      _id: input.resolutionId ?? null, moveId: input.moveId ?? null, moveName: input.moveName ?? null,
      outcome: input.outcome ?? null, outcomeLabel: input.outcomeLabel ?? null, isMatch: input.isMatch === true,
      isProgressMove: true, statUsed: null, loremasterContext: input.loremasterContext ?? "",
      oracleSeeds: input.oracleSeeds ?? null, playerNarration: entry.text ?? "",
    },
  };
}

// The round the held moves last joined: they join a round once. Its opening
// is heard twice (the closer's own open and the close's onRoundWritten), and
// a second drain took again what the first one's round had handed back.
let _heldJoinedRoundId = null;

/**
 * The card-button moves held for the next round join it, oldest first — the
 * ones held as it opens. A move the round hands back (round.js
 * offerForcedMove: a second owed roll beside an owed entry, or a card move
 * an owed roll displaced) or a join the world refused is held again for the
 * round after. Taken again in the same drain, a second owed roll looped
 * forever, whispering "Held for the next round" and stopping the canonical
 * GM's page (issue #345 AA08).
 *
 * A hold whose stamp another GM's page has taken since — it rebuilt the hold
 * from its message while it was canonical and joined it to a round of its
 * own — is not joined a second time (FORCED-MOVE-HOLD-RELOAD); its stamp
 * comes off once the round written carries it (joinRound, joinSheetRoll).
 */
async function joinHeldMoves() {
  const round = getStoredRound();
  if (round?.phase !== ROUND_PHASE.COLLECTING || round.id === _heldJoinedRoundId) return;
  _heldJoinedRoundId = round.id;
  for (const id of [..._heldForRound]) {
    // Each id leaves the list as it is taken, so a press meanwhile still sees
    // the ones waiting (incitingSwearTaken); one gone meanwhile went free-flow
    // with the mode turned off (turnedOff).
    const at = _heldForRound.indexOf(id);
    if (at === -1) continue;
    _heldForRound.splice(at, 1);
    const message = game.messages?.get?.(id) ?? null;
    if (!message) {
      _sheetRolls.delete(id);
      continue;
    }
    _heldInHand.add(id);
    try {
      if (await heldStateOf(message, [HELD_FOR.ROUND]) === "elsewhere") {
        _sheetRolls.delete(id);
        console.debug(`${MODULE_ID} | Batch Mode: a held move another GM's page has taken since — not joined again here.`);
        continue;
      }
      // An inciting swear sworn while it was held is not rolled again.
      const taken = incitingSwearTaken(message);
      if (taken) {
        void markHeldFor(message, null);
        await tellSwearNotRolled(message, taken);
        continue;
      }
      const actorId = resolveSpeakerActorId(message, campaignStateNow());
      const entry = Object.values(getStoredRound()?.entries ?? {}).find(e => e.actorId === actorId) ?? null;
      if (!entry) {
        // Its roller is not in this round (they left): free-flow, as today.
        holdForFreeFlow(id);
        continue;
      }
      if (_sheetRolls.has(id)) await joinSheetRoll(message, entry.userId);
      else await joinRound(message, entry.userId);
    } finally {
      _heldInHand.delete(id);
    }
  }
}

// True while runHeldFreeFlowMoves is draining: one drain at a time, oldest first.
let _runningHeld = false;

/**
 * A non-participant's forced move a resolving round held runs now, as
 * free-flow — and a sheet roll no round took gets the narration it had
 * before Batch Mode (narrateSheetRoll).
 *
 * Each hold's stamp comes off before it runs (moves/heldMoves.js
 * takeHeldFor), so a reload after that never runs it twice
 * (FORCED-MOVE-HOLD-RELOAD): one the world will not clear is not run — it
 * stays first, for the next pass or a reload's — and one another GM's page
 * took since is dropped.
 */
async function runHeldFreeFlowMoves() {
  if (_runningHeld || isResolving(getStoredRound())) return;
  _runningHeld = true;
  try {
    while (_heldForFreeFlow.length) {
      const id = _heldForFreeFlow.shift();
      const message = game.messages?.get?.(id) ?? null;
      if (!message) {
        _sheetRolls.delete(id);
        continue;
      }
      _heldInHand.add(id);
      try {
        const taken = await takeHeldFor(message, [HELD_FOR.AFTER_ROUND]);
        if (taken === "refused") {
          _heldForFreeFlow.unshift(id);
          console.warn(`${MODULE_ID} | Batch Mode: a held move's mark could not be cleared — it is not run until it is (the next round's end, or the next load).`);
          break;
        }
        if (taken === "elsewhere") {
          _sheetRolls.delete(id);
          continue;
        }
        const sheet = _sheetRolls.get(id);
        if (sheet) {
          _sheetRolls.delete(id);
          await narrateSheetRoll(sheet);
          continue;
        }
        if (!_freeFlowRunner) continue;
        await Promise.resolve(_freeFlowRunner(message)).catch(err =>
          console.warn(`${MODULE_ID} | Batch Mode: a held move failed:`, err?.message ?? err));
      } finally {
        _heldInHand.delete(id);
      }
    }
  } finally {
    _runningHeld = false;
  }
}

/**
 * The holds a Batch Mode round kept that this page does not hold — stamped on
 * their messages by this page before a reload, or by another GM's page before
 * it left (FORCED-MOVE-HOLD-RELOAD): every one lived in the canonical GM's
 * page memory alone, so a reload — or a GM taking over — lost it, the card
 * left claimed and a held sheet roll's narration never told. Read back in
 * chat order, on the canonical GM, at the top of every recovery (recoverRound)
 * and at its load with the mode off (registerBatchModeDriver):
 *
 *   - one the open round carries is the round's now: its stamp comes off;
 *   - a card's move (`heldFor` "round") waits for the next round again, and
 *     one to run as free-flow ("after-round") runs once no round is being
 *     resolved — with the mode off, both run as free-flow, as the mode's
 *     switch-off runs them (turnedOff);
 *   - a sheet roll's outcome is read again from the system's roll card (the
 *     pipeline's reader, setBatchHeldMoveHost) — the narration it is owed;
 *   - one that cannot be read back is handed back: its stamp comes off and the
 *     table is told — a card's claim released, "Not rolled", or a sheet
 *     roll's narration lost (index.js heldMoveNotRebuilt). A held move holds
 *     no move lock.
 *
 * @param {{ modeOff?: boolean }} [opts]
 */
function rebuildHeldMoves({ modeOff = false } = {}) {
  if (!isCanonicalGM()) return;
  const round = getStoredRound();
  let freeFlow = false;
  for (const message of game.messages?.contents ?? []) {
    const kind = heldForOf(message);
    if (kind !== HELD_FOR.ROUND && kind !== HELD_FOR.AFTER_ROUND) continue;
    const id = message.id;
    if (_heldForRound.includes(id) || _heldForFreeFlow.includes(id) || _heldInHand.has(id)) continue;
    if (roundCarries(round, id)) {
      void markHeldFor(message, null);
      continue;
    }
    const f = message.flags?.[MODULE_ID] ?? {};
    const forced = f.bypassPacing === true || typeof f.forcedMoveId === "string";
    if (!forced && !_sheetRolls.has(id)) {
      let sheet = null;
      try { sheet = _heldMoveHost.readSheetRoll?.(message) ?? null; }
      catch (err) { console.warn(`${MODULE_ID} | Batch Mode: a held sheet roll could not be read again:`, err?.message ?? err); }
      if (!sheet?.resolution) {
        Promise.resolve(_heldMoveHost.notRebuilt?.(message)).catch(err =>
          console.warn(`${MODULE_ID} | Batch Mode: a held message that could not be read again was not handed back:`, err?.message ?? err));
        continue;
      }
      _sheetRolls.set(id, { resolution: sheet.resolution, actorId: sheet.actorId ?? null });
    }
    if (kind === HELD_FOR.ROUND && !modeOff) {
      _heldForRound.push(id);
    } else {
      holdForFreeFlow(id);
      freeFlow = true;
    }
  }
  if (freeFlow) runHeldMovesSoon();
}

// ─────────────────────────────────────────────────────────────────────────────
// Recovery, and the canonical GM's hooks
// ─────────────────────────────────────────────────────────────────────────────

// The session this load is replacing (session/lifecycle.js
// sessionBeingReplaced, noted by the canonical GM's `ready` before its mint):
// until the mint lands the stored session still reads live (its gate open,
// its id current), and the recovery at load read last session's submissions
// again on the GM's key and advanced its round (issue #342 Z24). Its rounds
// are over: none reads, resolves or opens until a new session is current.

// The recoveries issue #340 names ("Recovery"): the canonical GM's `ready`,
// and the GM resolving a round leaving. On these a round still resolving from
// an ended session is closed; on any other (a user joining, a GM entering a
// key) it finishes first, as End a Session lets it — those closed it, its
// narration and riders never run (issue #342 Z23).
//
// Not a round at its upgrade step: nothing of it was under way on the page
// that is gone — its moves are rolled and recorded, and it waits only for a
// roller's Burn / Improve / Keep. It goes on instead, as on any other
// recovery: the advance pass keeps for everyone still deciding once the
// session is over and narrates it (advanceOnce — or closes it behind the
// X-Card's paused notice or the "narration unavailable" card, the GMs told,
// where narrateTheRound closes one unnarrated). Closed here, a round the GM
// left waiting on a player overnight was gone at the next load with its moves
// never narrated and nobody told: four idle hours run no pass of their own,
// so the load was the first thing to act on it (issue #364
// ROUND-UPGRADE-STEP-RECOVERED-AT-LOAD).
const CLOSES_RESOLVING_ROUND = new Set(["ready", "resolver-left"]);

/**
 * On the canonical GM's `ready`, when it becomes canonical (the resolving GM
 * left; a GM left while the round collects), when a user joins and when a
 * keyed GM joins: a collecting round from an ended session is closed, and a
 * resolving one too on `ready` or when its GM left (CLOSES_RESOLVING_ROUND) —
 * unless it is at its upgrade step, which keeps and is narrated (issue #364
 * ROUND-UPGRADE-STEP-RECOVERED-AT-LOAD) —
 * otherwise it finishes first; one left resolving whose GM is gone is
 * resumed; a collecting one has its lost readings started again and gains
 * the participants who joined. Then a round opens when one is due.
 *
 * @param {string} [reason]
 * @returns {Promise<void>}
 */
export async function recoverRound(reason = "recovery") {
  if (!isCanonicalGM()) return;
  // The holds a reload lost, or a departed GM's page kept, read back from
  // their messages first (FORCED-MOVE-HOLD-RELOAD): the round's close below
  // and the next round's opening then find them held.
  rebuildHeldMoves();
  const round = getStoredRound();
  const cs = campaignStateNow();
  if (roundIsOpen(round)) {
    const sessionOver = roundSessionOver(round, cs);
    if (sessionOver && !isResolving(round)) {
      await closeCollectingRound("session-ended");
    } else if (sessionOver && CLOSES_RESOLVING_ROUND.has(reason) && round.phase !== ROUND_PHASE.UPGRADING) {
      await queueRoundWrite(r => (r?.id === round.id ? closeRound(r, { reason: "session-ended", now: nowIso() }) : r))
        .catch(err => console.warn(`${MODULE_ID} | Batch Mode: an ended session's round could not be closed:`, err?.message ?? err));
      // No finishRound for this close: what waited for the round follows it here.
      afterTheRound(resolveToldNeeds);
    } else if (isResolving(round)) {
      const resolver = round.resolverId && round.resolverId !== game.user.id ? game.users?.get?.(round.resolverId) : null;
      if (resolver?.active) return;   // that GM is resolving it
      // This GM takes it over, and the round says so: the GM who began it,
      // back on a fresh page and canonical again, leaves it to this one. The
      // takeover kept the first GM's id, so that GM's recovery read the round
      // as its own and resumed it beside this one — both closed it, and every
      // asset rider paid twice (issue #347 AB18). A refused stamp still lets
      // the round go on. Not a narration this keyless GM leaves to a keyed
      // one (issue #347 D3): the keyed GM's own recovery then finds no
      // resolver to leave it to.
      if (!(round.phase === ROUND_PHASE.NARRATING && narrationWaitsForKey())) {
        await queueRoundWrite(r => (r?.id === round.id ? takeOverResolution(r, { resolverId: game.user.id }) : r))
          .catch(err => console.warn(`${MODULE_ID} | Batch Mode: the takeover of round ${round.number} was not saved:`, err?.message ?? err));
      }
      const plan = recoveryPlan(round);
      console.log(`${MODULE_ID} | Batch Mode: resuming round ${round.number} (${reason}) — ${plan.recorded.length} recorded, ${plan.unrecorded.length} unrecorded, ${plan.toRoll.length} to roll.`);
      advanceRound("recovery");
      return;
    } else {
      for (const p of currentParticipants()) {
        if (!round.entries[p.userId]) await queueRoundWrite(r => addParticipant(r, p)).catch(() => null);
      }
      for (const id of readingsInFlight(getStoredRound())) startReading(id);
      advanceRound("recovery");
      return;
    }
  }
  await openRoundIfDue(reason);
}

let _xCardWas = false;

/**
 * campaignState changed (the canonical GM acts; every client keeps its X-Card
 * memory, so a GM who becomes canonical later starts from the truth): a
 * collecting round that belongs to no session in play — End a Session, four
 * idle hours (issue #362 D14), a session re-minted — is closed, and a round opens when
 * none is (Begin a Session; get-or-create, so a repeat opens nothing). Read
 * from the state as it is, never from a remembered "last session", which a
 * client that was not canonical then could hold stale. The X-Card lifting and
 * the move lock freeing let a waiting round go on.
 */
function onCampaignStateChanged(setting) {
  if (setting?.key !== `${MODULE_ID}.campaignState`) return;
  const cs = campaignStateNow();
  const xCard = !!cs.xCardActive;
  const lifted = _xCardWas && !xCard;
  _xCardWas = xCard;
  if (!isCanonicalGM()) return;
  if (isBatchModeEnabled()) {
    // In play, as the chat gate reads it: an over session — four idle hours —
    // closes its collecting round and opens none (issue #362 D14).
    const active = sessionInPlay(cs);
    const sessionId = cs.currentSessionId ?? null;
    const round = getStoredRound();
    const work = (async () => {
      if (roundIsOpen(round) && round.phase === ROUND_PHASE.COLLECTING && (!active || round.sessionId !== sessionId)) {
        await closeCollectingRound("session-ended");
      }
      // A round whose narration waits for a keyed GM, or for a GM to resume
      // from the X-Card — narrating, or decided at its upgrade step, where
      // the X-Card holds it too (issue #345 AA43): the session ending closes
      // it, unnarrated (narrateTheRound — ROUND-WAITS-FOR-ABSENT-KEYED-GM,
      // ROUND-CLOSED-UNNARRATED-WORDING; the upgrade step, issue #362 AC57).
      // And a round at its upgrade step that waits for a roller's Burn /
      // Improve / Keep: the session ending keeps for everyone still deciding
      // (advanceOnce), and the round goes on to its narration now — it
      // waited, and was narrated after the session whenever the roller came
      // back (issue #364 ROUND-UPGRADE-STEP-AT-SESSION-END).
      const heldNarrating = round?.phase === ROUND_PHASE.NARRATING && (narrationWaitsForKey() || xCard);
      const heldUpgrading = round?.phase === ROUND_PHASE.UPGRADING;
      if (roundIsOpen(round) && (heldNarrating || heldUpgrading) && roundSessionOver(round, cs)) {
        await advanceRound("session-ended");
      }
      if (active && (!roundIsOpen(getStoredRound()) || getStoredRound()?.sessionId !== sessionId)) {
        await openRoundIfDue("session-began");
      }
    })();
    work.catch(err => console.warn(`${MODULE_ID} | Batch Mode: the session change:`, err?.message ?? err));
  }
  if (lifted) advanceRound("x-card-lifted");
  if (_waitingForLock && !cs.pendingMove) {
    _waitingForLock = false;
    advanceRound("lock-free");
  }
}

/**
 * A world setting was written (every client hears it; the canonical GM acts).
 * The keyed-GM registry: a GM with a Claude key is canonical now, and reads
 * the submissions a keyless GM could not (and resumes a round left
 * resolving). The round: a closed one is followed by the next
 * (onRoundWritten). campaignState: onCampaignStateChanged.
 *
 * @param {{ key?: string }} setting
 */
function onBatchSettingWrite(setting) {
  if (setting?.key === `${MODULE_ID}.keyedGmUserIds`) {
    if (!isCanonicalGM() || !isBatchModeEnabled()) return;
    recoverRound("keyed-gm").catch(err => console.warn(`${MODULE_ID} | Batch Mode: recovery for a keyed GM:`, err?.message ?? err));
    return;
  }
  if (setting?.key === `${MODULE_ID}.${BATCH_ROUND_SETTING}`) {
    onRoundWritten();
    return;
  }
  // Every client keeps its X-Card memory; only the canonical GM acts on it.
  if (setting?.key !== `${MODULE_ID}.campaignState`) return;
  onCampaignStateChanged(setting);
}

/**
 * The round was written (every client hears it; the canonical GM acts): once
 * it is closed — whoever closed it — the next one opens. A GM who stopped
 * being canonical while narrating a round (a lower-id GM entered a Claude
 * key) closes it but cannot open the next, and the new canonical GM heard
 * nothing it acted on: the table was left with no round (issue #342 Z22).
 * Get-or-create, so the closer's own open makes this a repeat; a round that
 * turns the mode off when it finishes opens nothing.
 */
function onRoundWritten() {
  if (!isCanonicalGM()) return;
  // A receipt the round has decided, or a round gone, is cleared
  // (ROUND-RECEIPTS-PAGE-ONLY).
  forgetSettledReceipts();
  if (!isBatchModeEnabled()) return;
  const round = getStoredRound();
  if (!round || roundIsOpen(round) || round.modeOffAfter) return;
  openRoundIfDue("round-closed").catch(err =>
    console.warn(`${MODULE_ID} | Batch Mode: the next round after a close:`, err?.message ?? err));
}

/**
 * A chat card changed (every client hears it; the canonical GM acts): while
 * the round waits on upgrades, a change to an offer's move card or to its
 * outcome's choice card — the consequence chosen there closes the card's
 * Burn and Improve — moves the round on (keepUndecidable, on the advance
 * pass). The round kept waiting on the Burn the card refused (issue #342
 * Z27).
 *
 * @param {ChatMessage} message
 */
function onChatCardUpdated(message) {
  if (!isCanonicalGM()) return;
  const round = getStoredRound();
  if (round?.phase !== ROUND_PHASE.UPGRADING) return;
  const f = message?.flags?.[MODULE_ID];
  if (!f || !message?.id) return;
  const concerned = undecidedUpgrades(round).map(id => round.entries[id]).some(e =>
    e?.upgrade?.cardId === message.id || e?.rolled?.cardId === message.id
    || (f.sufferCard === true && !!f.resolutionId && f.resolutionId === e?.rolled?.resolutionId));
  if (concerned) advanceRound("card-changed");
}

/** A user joined or left (canonical GM). */
async function onUserConnected(user, connected) {
  if (!isBatchModeEnabled()) return;
  if (!isCanonicalGM()) return;
  const round = getStoredRound();
  if (connected) {
    const p = currentParticipants().find(x => x.userId === user?.id);
    if (p && roundIsOpen(round) && round.phase === ROUND_PHASE.COLLECTING && !round.entries[p.userId]) {
      await queueRoundWrite(r => addParticipant(r, p)).catch(err =>
        console.warn(`${MODULE_ID} | Batch Mode: a joining player could not be added:`, err?.message ?? err));
    }
    // A keyed GM who joined is canonical now: the submissions waiting are read here.
    await recoverRound("user-joined");
    return;
  }
  if (round?.phase === ROUND_PHASE.UPGRADING && round.entries[user?.id]?.upgrade && !round.entries[user.id].upgrade.decided) {
    await keepUpgrades([user.id]);
  }
  if (round?.resolverId === user?.id && isResolving(round)) {
    await recoverRound("resolver-left");
    return;
  }
  // A GM leaving may leave this GM canonical: the readings that GM's game ran
  // died with its browser, and nothing read them again — the player's window
  // said "Reading your action…" for good and the round could not resolve by
  // itself (issue #345 AA42). recoverRound starts them again here, as on a
  // load or a keyed GM joining; a reading this client runs is left to run.
  if (user?.isGM && roundIsOpen(round) && round.phase === ROUND_PHASE.COLLECTING) {
    await recoverRound("gm-left");
    return;
  }
  advanceRound("user-left");
}

/**
 * Install the driver's hooks (every client registers; the canonical GM acts).
 * Call from `ready`, after the chat hook.
 */
export function registerBatchModeDriver() {
  _xCardWas = !!campaignStateNow().xCardActive;
  // A setting's first write is a createSetting, every later one an updateSetting.
  Hooks.on("createSetting", onBatchSettingWrite);
  Hooks.on("updateSetting", onBatchSettingWrite);
  Hooks.on("updateChatMessage", onChatCardUpdated);
  Hooks.on("userConnected", (user, connected) => {
    onUserConnected(user, connected).catch(err =>
      console.warn(`${MODULE_ID} | Batch Mode: a connection change:`, err?.message ?? err));
  });
  // A GM whose page stood down — its connection dropped, and it writes no
  // round until it reloads — is taken over as a GM who left (issue #347
  // AB19-STALE-CACHE-WRITES).
  onGmStoodDown(user => onUserConnected(user, false));
  if (isCanonicalGM() && isBatchModeEnabled()) {
    recoverRound("ready").catch(err => console.warn(`${MODULE_ID} | Batch Mode: recovery on ready:`, err?.message ?? err));
  } else if (isCanonicalGM()) {
    // The mode is off: a hold its rounds left on a message — the page went
    // before it ran — runs as free-flow, as the switch-off runs them
    // (FORCED-MOVE-HOLD-RELOAD).
    rebuildHeldMoves({ modeOff: true });
  }
}

/** Whether a keyed GM is connected (the readings and the narration run there). */
export function batchModeKeyedGm() {
  try { return hasKeyedActiveGM(); }
  catch { return false; }
}
