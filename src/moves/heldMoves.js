/**
 * STARFORGED COMPANION
 * src/moves/heldMoves.js — what holds a held move, stamped on its message
 *
 * FORCED-MOVE-HOLD-RELOAD (issue #407). A forced move a claimed card button
 * posted waits on the canonical GM's page while another move holds the lock
 * or before a session has begun (index.js deferForcedMove), and in Batch Mode
 * for the next round or for the resolving round to close — a participant's
 * sheet roll's narration too (batch/driver.js holdForNextRound). Each wait was
 * page memory alone: a GM's reload lost it — the card stayed claimed, its
 * button read taken, and the move was never rolled (a held sheet roll's
 * narration was never told) — and a GM taking over never had it.
 *
 * Each hold is now stamped on the held message (`flags.heldFor`, one of
 * HELD_FOR): the one store a reloaded page, or the GM taking over, reads the
 * holds back from. A page's queue is only its working order. The stamp comes
 * off before the move runs, so a reload after that never runs it twice; a
 * reload between the clear and the roll loses that one move, as a reload
 * loses any move in flight.
 *
 * A client's writes of one message's stamp run one after another (a clear
 * never overtakes the stamp it clears), and a page runs a hold only while its
 * message still says it is held (takeHeldFor, heldStateOf): a hold another
 * GM's page took since is not run again. A hold whose own stamp the world
 * refused is this page's alone, as every hold was before, and still runs.
 *
 * Every wait is bounded (multiplayer/settleWithin.js — issue #347 AB05): a
 * write that never answers (a dropped connection) counts as refused after
 * WORLD_WRITE_WAIT_MS, and the next write of the message goes ahead, so no
 * caller — the held-move drain, a round's opening — waits on it for good. A
 * clear that lands after it was given up leaves the hold this page's alone
 * ("memory"): it is run, never lost.
 */

import { settledWithin, WORLD_WRITE_WAIT_MS } from "../multiplayer/settleWithin.js";

const MODULE_ID = "starforged-companion";

/** What holds a message — the values of its `flags.heldFor`. */
export const HELD_FOR = Object.freeze({
  /** Free-flow: another move holds the move lock (index.js). */
  LOCK:        "lock",
  /** Free-flow: no session is in play (index.js, the session gate). */
  SESSION:     "session",
  /** Batch Mode: the next round (driver.js holdForNextRound). */
  ROUND:       "round",
  /** Batch Mode: free-flow, once the round being resolved has closed (driver.js). */
  AFTER_ROUND: "after-round",
});

const KINDS = new Set(Object.values(HELD_FOR));

// This client's stamp writes, one chain per message id.
const _chains = new Map();
// This client's own stamps, by message id: { kind, landed } — landed false
// when the world refused it. Forgotten once this client clears or takes it.
const _own = new Map();

function liveMessage(messageOrId) {
  const id = typeof messageOrId === "string" ? messageOrId : (messageOrId?.id ?? null);
  const live = id ? (globalThis.game?.messages?.get?.(id) ?? null) : null;
  return live ?? (typeof messageOrId === "string" ? null : messageOrId ?? null);
}

/**
 * What holds a message now, as its live flags say.
 *
 * @param {ChatMessage|string|null} messageOrId
 * @returns {string|null} a HELD_FOR value, or null
 */
export function heldForOf(messageOrId) {
  const kind = liveMessage(messageOrId)?.flags?.[MODULE_ID]?.heldFor ?? null;
  return KINDS.has(kind) ? kind : null;
}

/**
 * Run `task` after this client's earlier stamp work for the message — waited
 * for a bounded time only (a write that never answers held every later one).
 * Never rejects.
 */
function onChain(id, task, fallback) {
  const prev = _chains.get(id) ?? null;
  const next = (prev ? settledWithin(prev, WORLD_WRITE_WAIT_MS, `held move: message ${id}'s earlier stamp`) : Promise.resolve())
    .then(task)
    .catch(err => {
      console.warn(`${MODULE_ID} | held move: message ${id}'s stamp:`, err?.message ?? err);
      return fallback;
    });
  _chains.set(id, next);
  next.then(() => { if (_chains.get(id) === next) _chains.delete(id); });
  return next;
}

/**
 * Write a message's stamp, waiting a bounded time. "landed", "refused", or
 * "late" — no answer in time: counted as refused, and `onLate` runs if it
 * lands after all.
 */
async function writeStamp(live, id, want, onLate) {
  const write = Promise.resolve().then(() => live.update({ [`flags.${MODULE_ID}.heldFor`]: want }));
  if (!(await settledWithin(write, WORLD_WRITE_WAIT_MS, `held move: message ${id}'s stamp`))) {
    write.then(onLate, () => {});
    return "late";
  }
  try {
    await write;
    return "landed";
  } catch (err) {
    console.warn(`${MODULE_ID} | held move: ${want ? `marking message ${id} held (${want})` : `clearing message ${id}'s hold`} failed:`, err?.message ?? err);
    return "refused";
  }
}

/**
 * Stamp what holds a message — or, with null, clear it — after this client's
 * earlier stamp writes for it. Never rejects.
 *
 * @param {ChatMessage} message
 * @param {string|null} kind — a HELD_FOR value, or null to clear
 * @returns {Promise<boolean>} whether the message says so now
 */
export function markHeldFor(message, kind) {
  const id = message?.id ?? null;
  if (!id) return Promise.resolve(false);
  const want = KINDS.has(kind) ? kind : null;
  const landed = () => {
    if (want) _own.set(id, { kind: want, landed: true });
    else _own.delete(id);
  };
  return onChain(id, async () => {
    const live = liveMessage(message);
    if (heldForOf(live) === want) {
      landed();
      return true;
    }
    const wrote = await writeStamp(live, id, want, landed);
    if (wrote === "landed") {
      landed();
      return true;
    }
    if (want) _own.set(id, { kind: want, landed: false });
    return false;
  }, false);
}

function stateNow(id, kinds) {
  if (kinds.includes(heldForOf(id))) return "held";
  const own = _own.get(id);
  return own && !own.landed && kinds.includes(own.kind) ? "memory" : "elsewhere";
}

/**
 * Where a hold stands for a page about to act on it, once this client's stamp
 * writes for it have landed: "held" — its message says it is held for one of
 * `kinds`; "memory" — it does not, and this page's own stamp of one of them
 * never landed (a hold this page alone keeps); "elsewhere" — it does not,
 * though it was stamped (this page's stamp landed, or the page read it off
 * the message): another GM's page took it since, or it ran.
 *
 * @param {ChatMessage} message
 * @param {string[]} kinds — HELD_FOR values
 * @returns {Promise<"held"|"memory"|"elsewhere">}
 */
export function heldStateOf(message, kinds) {
  const id = message?.id ?? null;
  if (!id) return Promise.resolve("elsewhere");
  return onChain(id, async () => stateNow(id, kinds), "elsewhere");
}

/**
 * Take a hold to run it: its stamp comes off first, so a reload after this
 * never runs it again. "taken" — it was held for one of `kinds` and the clear
 * landed; "refused" — the world refused the clear, so it is still held (run
 * now, a reload would run it a second time); "memory" / "elsewhere" — not held
 * for them, as heldStateOf says: a hold this page alone keeps (run it), or one
 * taken elsewhere (do not).
 *
 * @param {ChatMessage} message
 * @param {string[]} kinds — HELD_FOR values
 * @returns {Promise<"taken"|"refused"|"memory"|"elsewhere">}
 */
export function takeHeldFor(message, kinds) {
  const id = message?.id ?? null;
  if (!id) return Promise.resolve("elsewhere");
  return onChain(id, async () => {
    const state = stateNow(id, kinds);
    if (state !== "held") {
      if (state === "memory") _own.delete(id);
      return state;
    }
    const kind = heldForOf(id);
    // A clear given up on that lands after all: the hold is off its message
    // and on this page alone — run when it is taken next, never lost.
    const wrote = await writeStamp(liveMessage(message), id, null, () => _own.set(id, { kind, landed: false }));
    if (wrote !== "landed") {
      console.warn(`${MODULE_ID} | held move: message ${id}'s hold did not come off before it ran — it stays held.`);
      return "refused";
    }
    _own.delete(id);
    return "taken";
  }, "refused");
}
