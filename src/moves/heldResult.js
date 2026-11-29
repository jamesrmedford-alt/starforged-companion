/**
 * STARFORGED COMPANION
 * src/moves/heldResult.js — a free-flow result held for Burn / Improve / Keep
 *
 * Issue #354 P2-10 (decided, maintainer 2026-11-13): in free-flow play a
 * result whose card offers Burn Momentum or Improve Result is asked about
 * BEFORE its Pay the Price is paid and before it is narrated, as a Batch Mode
 * round asks before its narration. The price used to land first and the
 * narration post at once: a burn then undid a price already on the table and
 * struck through a narration the table had already read.
 *
 * The roll stage holds such a result (movePipeline.js rollMove,
 * `holdForUpgrade`): it posts the move card with a **Keep the result** button
 * beside Burn / Improve, pays no price and returns `held`; the pipeline
 * records the move and does not narrate it. What the wait needs is on the
 * card (`flags.awaitingUpgrade`: the resolution, the price not yet paid, the
 * narration's context), so it survives a reload and any GM's client can
 * settle it. A held result is settled exactly once, on the canonical GM:
 *
 *   - **Keep** (the button — gmRelay "move.keepResult") or an automatic keep:
 *     the held price is paid, the result is narrated, and the card's Burn /
 *     Improve close (`kept`). Who goes on keeps it (issue #362 D5, decided A):
 *     the roller's own player's next line (actsAsRoller — a GM's line kept
 *     another player's held result while they were still choosing), any move
 *     rolled for the roller (movePipeline.js rollMove — a move closes the
 *     card's upgrades, issue #326 D4, so it is kept first), the roller's sheet
 *     roll, `!ptp` or `!oracle` (index.js, oracleFollowup.js), a consequence
 *     chosen on the outcome's choice card; and every held result is kept when
 *     the session ends — End a Session, or the mint that closes out a session
 *     nobody ended (four idle hours; lifecycle.js rollSessionIfDue,
 *     HELD-RESULT-IDLE-SESSION) — and when Batch Mode is switched on
 *     (keepEveryHeldResult) — a round's line is table talk, which kept none.
 *   - **Burn / Improve**: the upgrade's own handler applies it; where it
 *     re-narrates (index.js narrateUpgradedResolution) this module narrates
 *     the upgraded result as the move's one narration — with the player's own
 *     line — after paying the held price if the upgraded result pays one too.
 *
 * A Batch Mode round rolls without `holdForUpgrade` and narrates its own
 * entries; a result held before its roller's entry (a non-participant's card
 * move run as free-flow) is kept before the round rolls (batch/driver.js
 * rollRound).
 */

import { isCanonicalGM } from "../multiplayer/gmGate.js";
import { refusePress } from "../multiplayer/gmRelay.js";
import { messageAuthorId } from "../multiplayer/speaker.js";
import { withPayThePriceSeed } from "./resolver.js";
import { requesterOwnsActor, claimResultUpgrade, releaseResultUpgrade } from "./burnMomentum.js";
import { dropUpgradeHints } from "./resultUpgrade.js";
import { recordEvent } from "../record/record.js";

const MODULE_ID = "starforged-companion";

/** The world setting: free-flow asks before paying and narrating a result that can be upgraded (default on). */
export const HOLD_SETTING = "holdResultForUpgrade";

/** Whether free-flow results are held for Burn / Improve / Keep. Fail-open: on (an unregistered setting — a unit test — is on). */
export function holdForUpgradeEnabled() {
  try {
    return globalThis.game?.settings?.get?.(MODULE_ID, HOLD_SETTING) !== false;
  } catch {
    return true;
  }
}

// How a held result was settled, as its card records it
// (`awaitingUpgrade.resolvedBy`): "keep" (the button), "later" (the roller's
// next line or move), "choice" (a consequence chosen), "session-end" (End a
// Session, or the mint closing out a session nobody ended —
// HELD-RESULT-IDLE-SESSION), "batch-mode" (Batch Mode switched on — issue #362 D5), "burn",
// "improve". The settled card says what kept it (index.js
// wireKeepResultButton — issue #362 AC82: the stamp had no reader).

// A keep takes the card's result-upgrade claim (burnMomentum.js
// claimResultUpgrade — the one a burn and an improvement share) for as long
// as it runs: a second keep, or a Burn / Improve pressed meanwhile, is
// refused, and a keep that arrives while an upgrade is being applied leaves
// the result to that upgrade, whose own narration settles it.

const allMessages = () => globalThis.game?.messages?.contents ?? [];
const flagsOf = (message) => {
  const live = message?.id ? (globalThis.game?.messages?.get?.(message.id) ?? message) : message;
  return live?.flags?.[MODULE_ID] ?? null;
};

/** Whether a move card is still waiting for its roller's Burn / Improve / Keep. */
export function isAwaitingUpgrade(message) {
  const f = flagsOf(message);
  return f?.moveResolution === true && f.awaitingUpgrade?.open === true;
}

/** The move card of a resolution that is held, or null. */
export function heldCardFor(resolutionId) {
  if (!resolutionId) return null;
  return allMessages().find(m => m?.flags?.[MODULE_ID]?.resolutionId === resolutionId && isAwaitingUpgrade(m)) ?? null;
}

/** The held move cards a PC rolled, oldest first. */
export function heldCardsOf(actorId) {
  if (!actorId) return [];
  return allMessages().filter(m => isAwaitingUpgrade(m)
    && (m.flags[MODULE_ID].actorId ?? m.flags[MODULE_ID].awaitingUpgrade?.speakerActorId ?? null) === actorId);
}

/**
 * Close a held card's wait — the claim, made before anything is paid or
 * narrated. A keep also closes the card's Burn / Improve (`kept`: the result
 * was kept, so its price and narration follow — burnMomentum.js
 * resultUpgradeBlocker). False when the card is not waiting, or the world
 * refused the write: nothing is then paid or narrated, and the card still asks.
 *
 * @param {ChatMessage} message
 * @param {"keep"|"later"|"choice"|"session-end"|"batch-mode"|"burn"|"improve"} by
 * @returns {Promise<boolean>}
 */
async function closeWait(message, by) {
  const f = flagsOf(message);
  if (!f?.awaitingUpgrade?.open) return false;
  const update = {
    [`flags.${MODULE_ID}.awaitingUpgrade.open`]:       false,
    [`flags.${MODULE_ID}.awaitingUpgrade.resolvedBy`]: by,
  };
  if (by !== "burn" && by !== "improve") {
    for (const kind of ["burn", "improve"]) {
      if (f[kind] && !f[kind].consumed) update[`flags.${MODULE_ID}.${kind}.kept`] = true;
    }
  }
  try {
    await message.update(update);
    return true;
  } catch (err) {
    console.warn(`${MODULE_ID} | held result: the world did not save the choice on card ${message?.id ?? "?"} — it still asks:`, err?.message ?? err);
    return false;
  }
}

/**
 * Pay the price a held result did not pay at its roll — the stated miss or
 * the table, through the pipeline's own poster (suffer routes, clocks, the
 * card) — and seed `resolution` with it, so its narration depicts it. No
 * upgrade is offered on its cards: the result is settled. Null when the card
 * held no price.
 *
 * The stated miss is a miss's price only (issue #362 AC01): a held miss
 * burned or improved to a weak hit that pays a price too (Battle, Clash)
 * pays the table's, as that weak hit rolled would — nothing was paid yet, and
 * its narration is told to deliver the hit.
 *
 * @param {Object} held — the card's `awaitingUpgrade`
 * @param {Object} resolution — the resolution about to be narrated (mutated: its oracleSeeds)
 * @param {string|null} actorId — the roller
 * @returns {Promise<Object|null>} the poster's result
 */
async function payHeldPrice(held, resolution, actorId) {
  const price = held?.heldPrice;
  if (!price) return null;
  const { postMovePayThePriceCard } = await import("../index.js");
  const ptp = await postMovePayThePriceCard(actorId, price.moveName ?? resolution.moveName ?? null, resolution._id ?? null, {
    upgradeOffered: false,
    skipClockIds:   Array.isArray(price.skipClockIds) ? price.skipClockIds : [],
    stated:         resolution.outcome === "miss" ? (price.stated ?? null) : null,
  }).catch(err => {
    console.warn(`${MODULE_ID} | held result: ${resolution.moveName ?? "the move"}'s Pay the Price failed:`, err?.message ?? err);
    return null;
  });
  resolution.oracleSeeds = withPayThePriceSeed(resolution.oracleSeeds, resolution.moveId, ptp?.price ?? null);
  return ptp;
}

/**
 * A held Swear an Iron Vow has been told — kept, or burned / improved and
 * narrated: the Sojourn its vow was sworn to answer (a miss's "Community
 * needs help", sojournNeed.js) is resolved as a strong hit now, after the
 * oath's own narration. The pipeline's finishMove resolves it for a swear
 * narrated at its roll and leaves a held one to this (issue #364
 * SOJOURN-HELD-SWEAR-ORDER: the refuge was narrated while the swear still
 * waited for its roller's choice). The vow is the one the card held
 * (`awaitingUpgrade.swornVowId`, movePipeline.js rollMove). Never throws.
 *
 * @param {Object} held — the card's `awaitingUpgrade`
 * @returns {Promise<void>}
 */
async function resolveNeedsOfToldSwear(held) {
  if (held?.resolution?.moveId !== "swear_an_iron_vow") return;
  const vowId = typeof held.swornVowId === "string" && held.swornVowId ? held.swornVowId : null;
  if (!vowId) return;
  await import("./sojournNeed.js")
    .then(({ resolveSojournNeedsForVow }) => resolveSojournNeedsForVow(vowId))
    .catch(err => console.warn(`${MODULE_ID} | held result: the Sojourn a sworn vow answers could not be resolved:`, err?.message ?? err));
}

/**
 * A kept Sojourn's own narration is written and its card's claim released
 * (keepHeldResult): a vow's swear told meanwhile found that claim held here
 * and its resolve was refused — "This Sojourn's own narration is still being
 * written" (sojournNeed.js resolveSojournNeed, `narration-in-flight`) — and
 * waited for the next round's close or the canonical GM's load. The vows
 * whose swear is told have their Sojourns resolved now
 * (resolveToldSojournNeeds — once, by each need card's claim; issue #364
 * SOJOURN-NARRATION-IN-FLIGHT-NO-RETRY). A no-op for any other move. Never
 * throws.
 *
 * @param {string|null} moveId — the kept result's move
 * @returns {Promise<void>}
 */
async function resolveNeedsAfterSojournKept(moveId) {
  if (moveId !== "sojourn") return;
  await import("./sojournNeed.js")
    .then(({ resolveToldSojournNeeds }) => resolveToldSojournNeeds())
    .catch(err => console.warn(`${MODULE_ID} | held result: the Sojourns of the vows sworn while its narration was written could not be resolved:`, err?.message ?? err));
}

/** A working copy of the stored campaign state: the narration starts a scene and applies its sidecar on it. */
function workingState() {
  const stored = globalThis.game?.settings?.get?.(MODULE_ID, "campaignState") ?? {};
  return globalThis.foundry?.utils?.deepClone ? globalThis.foundry.utils.deepClone(stored) : JSON.parse(JSON.stringify(stored));
}

/**
 * Keep a held result: close its wait (and its Burn / Improve), pay the price
 * it held, and narrate it — once. Canonical GM. Never throws.
 *
 * @param {ChatMessage} message — the held move card
 * @param {"keep"|"later"|"choice"|"session-end"|"batch-mode"} [by] — the button, the roller's next line or
 *   move, a chosen consequence, the session's end, Batch Mode switched on
 * @returns {Promise<{ applied: boolean, reason?: string }>}
 */
export async function keepHeldResult(message, by = "keep") {
  if (!isCanonicalGM()) return { applied: false, reason: "not-canonical-gm" };
  const id = message?.id ?? null;
  if (!id || !isAwaitingUpgrade(message)) return { applied: false, reason: "not-awaiting" };
  // Burned or improved already — its upgrade's narration closes the wait.
  if (flagsOf(message).burn?.consumed || flagsOf(message).improve?.consumed) return { applied: false, reason: "upgraded" };
  if (!claimResultUpgrade(id)) return { applied: false, reason: "in-flight" };
  const keptMove = flagsOf(message).awaitingUpgrade?.resolution?.moveId ?? null;
  try {
    const held = flagsOf(message).awaitingUpgrade;
    const actorId = flagsOf(message).actorId ?? held.speakerActorId ?? null;
    if (!held.resolution || typeof held.resolution !== "object") {
      console.warn(`${MODULE_ID} | held result: card ${id} carries no resolution — closed without a narration.`);
      await closeWait(message, by);
      return { applied: false, reason: "no-resolution" };
    }
    if (!(await closeWait(message, by))) return { applied: false, reason: "claim-refused" };
    const resolution = JSON.parse(JSON.stringify(held.resolution));
    // The held result stands as rolled: on the session record (issue #382).
    recordEvent("move.kept", { who: { user: game.user?.id ?? null, actor: actorId }, ref: { res: resolution._id ?? null }, d: { by } });
    try {
      if (resolution.consequences?.routePayThePrice) await payHeldPrice(held, resolution, actorId);
      // Its still-open choice cards no longer say to burn or improve first.
      await dropUpgradeHints(resolution._id ?? null);
      const { narrateResolution } = await import("../narration/narrator.js");
      await narrateResolution(resolution, workingState(), {
        ...(held.relevance ? { relevance: { ...held.relevance, needsClarification: false } } : {}),
        speakerActorId: held.speakerActorId ?? null,
        moveTarget:     held.moveTarget ?? null,
      });
    } catch (err) {
      console.warn(`${MODULE_ID} | held result: ${resolution.moveName ?? "the move"} was kept, but its narration could not be posted:`, err?.message ?? err);
      globalThis.ui?.notifications?.warn?.("Starforged Companion: the result was kept, but its narration could not be posted to chat.");
    }
    // A kept swear is told now: the Sojourn its vow answers follows it.
    await resolveNeedsOfToldSwear(held);
    return { applied: true };
  } finally {
    releaseResultUpgrade(id);
    // A kept Sojourn: a swear told while its narration was written follows it now.
    await resolveNeedsAfterSojournKept(keptMove);
  }
}

/**
 * Keep every result a PC's player left waiting — they have gone on: their
 * next line or move is here ("an upgrade belongs to the move being made",
 * issue #326 D4). Each is paid and narrated before that line is read, so the
 * story stays in order. Canonical GM; a no-op for anyone with nothing held.
 *
 * @param {string|null} actorId — the PC whose line or move arrived
 * @param {{ except?: string|null }} [opts] — a resolution to leave waiting (the move being made itself)
 * @returns {Promise<number>} how many were kept
 */
export async function keepHeldResultsOf(actorId, { except = null } = {}) {
  if (!actorId || !isCanonicalGM()) return 0;
  return keepCards(heldCardsOf(actorId), "later", except);
}

/**
 * Keep every held result at the table, whoever rolled it: the session is
 * ending (End a Session — a result held across it was paid and narrated by
 * its roller's first line of the next session, into that session's story;
 * and the mint that closes out a session nobody ended, which went idle for
 * four hours and so never got End a Session — lifecycle.js rollSessionIfDue,
 * HELD-RESULT-IDLE-SESSION),
 * or Batch Mode is switched on (a round's line is table talk, so nothing kept
 * a result held before it, and the round told the next beat with the miss
 * unpaid) — issue #362 D5, decided A (AC32). Each is paid and narrated, in
 * the order rolled. Canonical GM; never throws.
 *
 * @param {"session-end"|"batch-mode"} by
 * @returns {Promise<number>} how many were kept
 */
export async function keepEveryHeldResult(by) {
  if (!isCanonicalGM()) return 0;
  try {
    return await keepCards(allMessages().filter(isAwaitingUpgrade), by, null);
  } catch (err) {
    console.warn(`${MODULE_ID} | held result: the held results were not all kept (${by}):`, err?.message ?? err);
    return 0;
  }
}

/** Keep each card, oldest first — but not one still being recorded by its pipeline (the stamp recordMove leaves). */
async function keepCards(cards, by, except) {
  let kept = 0;
  for (const card of cards) {
    const f = card.flags?.[MODULE_ID] ?? {};
    if (except && f.resolutionId === except) continue;
    // Not while its own pipeline is still recording it: it stays held, and
    // the next line — or its button — keeps it.
    if (!recordedCard(card)) continue;
    if ((await keepHeldResult(card, by)).applied) kept += 1;
  }
  return kept;
}

/**
 * Whether a held move card's pipeline has recorded its original outcome: the
 * stamp that opens its Burn / Improve (`originalApplied`, recordMove), or —
 * the world refusing that stamp twice — the GMs' Retry card that names it on
 * an `upgradeOpen` step (resultUpgrade.js reportUnopenedUpgrades, issue #344
 * A02), posted only once the record is done. Such a card was kept by its Keep
 * button alone, or once the Retry opened it: the roller's next line, End a
 * Session and Batch Mode switched on passed it over as one still being
 * recorded (HELD-RESULT-UNOPENED-CARD). Only a GM's Retry card counts. A
 * Batch Mode round's recovery asks it too of a card rolled on a page that is
 * gone (batch/driver.js rollEntry — ROUND-RECEIPTS-PAGE-ONLY).
 *
 * @param {ChatMessage} card — a move card
 * @returns {boolean}
 */
export function recordedCard(card) {
  const f = card?.flags?.[MODULE_ID] ?? {};
  if (f.burn?.originalApplied === true || f.improve?.originalApplied === true) return true;
  const id = card?.id ?? null;
  return !!id && allMessages().some(m => {
    const pf = m?.flags?.[MODULE_ID];
    return pf?.payoffFailureCard === true && m.author?.isGM === true
      && Array.isArray(pf.steps) && pf.steps.some(s => s?.step === "upgradeOpen" && s.messageId === id);
  });
}

/**
 * Whether a chat line or an action keeps `actorId`'s held results — the
 * roller's own going on (issue #362 D5, decided A): spoken as the roller (the
 * message's speaker — a selected token, the author's own character, the PC's
 * sheet), or written by the roller's own player: a player who owns the PC, or
 * a GM when no player does (a GM-run PC, solo play). A GM's typed line is read
 * as the first PC's (speaker.js — a GM owns every PC), and at a table where
 * that PC is a player's it paid that player's held price and narrated it
 * while they were still choosing Burn or Keep.
 *
 * @param {ChatMessage|{ author?: User|string|null, speaker?: { actor?: string|null } }|null} message
 * @param {string|null} actorId — the PC whose held results would be kept
 * @returns {boolean}
 */
export function actsAsRoller(message, actorId) {
  if (!actorId) return false;
  if (message?.speaker?.actor === actorId) return true;
  const game = globalThis.game;
  const actor = game?.actors?.get?.(actorId) ?? null;
  const author = (message?.author && typeof message.author === "object") ? message.author
    : (game?.users?.get?.(messageAuthorId(message)) ?? null);
  if (!actor || !author) return false;
  const charId = typeof author.character === "string" ? author.character : author.character?.id;
  if (charId === actorId) return true;
  const players = Array.from(game?.users ?? []).filter(u => u && !u.isGM && ownsActor(actor, u));
  return author.isGM ? players.length === 0 : players.some(u => u.id === author.id);
}

/** OWNER permission on an actor — the vendor's test, else the ownership map (test stubs). */
function ownsActor(actor, user) {
  if (typeof actor?.testUserPermission === "function") return !!actor.testUserPermission(user, "OWNER");
  const own = actor?.ownership ?? {};
  return own[user?.id] === 3 || own.default === 3;
}

/**
 * A consequence was chosen on a held result's choice card: the result is
 * kept — what the choice applied stands, so its Burn / Improve closed
 * (resultUpgrade.js closeUpgradesForChoice) and its narration follows now.
 * Canonical GM; a no-op for a resolution that is not held.
 *
 * @param {string|null} resolutionId
 * @returns {Promise<{ applied: boolean, reason?: string }>}
 */
export async function keepHeldResultForChoice(resolutionId) {
  const card = heldCardFor(resolutionId);
  return card ? keepHeldResult(card, "choice") : { applied: false, reason: "not-awaiting" };
}

/**
 * Close the wait of a held card whose Burn Momentum or Improve Result was
 * applied while the world refused that close (narrateHeldUpgrade) — the GMs'
 * Retry of that step (index.js runPayoffStep "heldWait"). The close alone:
 * the upgraded result was paid and narrated when it was applied, so nothing
 * is paid or narrated again. Done when the card waits no longer; a card that
 * was not burned or improved is not this step's to close (its keep pays and
 * narrates it). Canonical GM (the Retry's handler).
 *
 * @param {ChatMessage} message — the held move card
 * @param {"burn"|"improve"} by — the upgrade that settled it
 * @returns {Promise<{ ok: boolean, reason?: string }>}
 */
export async function closeUpgradedWait(message, by) {
  if (by !== "burn" && by !== "improve") return { ok: false, reason: "invalid step" };
  if (!isAwaitingUpgrade(message)) return { ok: true };
  const f = flagsOf(message);
  if (!f?.burn?.consumed && !f?.improve?.consumed) return { ok: false, reason: "invalid step" };
  return (await closeWait(message, by)) ? { ok: true } : { ok: false, reason: "refused" };
}

/** The GMs' "Retry these steps" card for a held card's wait its upgrade could not close (closeUpgradedWait). Never throws. */
async function reportUnclosedWait(card, by, { actorId = null, moveName = null } = {}) {
  try {
    const { postPayoffFailureCard } = await import("../index.js");
    await postPayoffFailureCard({ source: "upgrade", actorId, failures: [{
      step: "heldWait", messageId: card?.id ?? null, by, moveName, reason: "refused",
    }] });
  } catch (err) {
    console.warn(`${MODULE_ID} | held result: the wait card ${card?.id ?? "?"} could not close was not reported:`, err?.message ?? err);
  }
}

/**
 * A Burn Momentum or Improve Result of a held result re-narrates: the
 * upgraded result is the move's one narration. The wait closes, the price the
 * card held is paid if the upgraded result pays one too (a Battle or Clash
 * burned to a weak hit — the table's, never a miss stated before the roll:
 * payHeldPrice), and the narration is told the player's own line —
 * there is no earlier narration for it to replace. Returns undefined when the
 * resolution upgraded is not a held one: the caller narrates as before.
 *
 * A wait the world would not let close (closeWait refused) settles the
 * upgraded result all the same — paid, narrated with the player's line, and
 * the Sojourn a burned or improved swear's vow answers resolved after it —
 * and the close goes to the GMs' "Retry these steps" card, whose Retry only
 * closes it (closeUpgradedWait). The card used to stay open, still offering
 * Keep the result (which answered "upgraded"), and the held price the
 * upgraded result pays was never paid: it was paid only once the wait closed
 * (issue #364 HELD-CARD-WAIT-NOT-CLOSED-STAYS-OPEN). Handed back to the
 * caller, a burned or improved swear was told with nothing after it, and
 * the Sojourn its vow answers was never resolved (finishMove had left the
 * held swear to this module; issue #364 SOJOURN-HELD-SWEAR-CLOSEWAIT-REFUSED).
 *
 * @param {string|null} upgradeOf — the original resolution's id
 * @param {Object} resolution — the upgraded outcome's (mutated: its line and seeds)
 * @param {Object} campaignState — the upgrade's working copy
 * @param {{ speakerActorId?: string|null, kind?: string }} [options]
 * @returns {Promise<string|null|undefined>}
 */
export async function narrateHeldUpgrade(upgradeOf, resolution, campaignState, options = {}) {
  const card = heldCardFor(upgradeOf);
  if (!card) return undefined;
  const held = flagsOf(card).awaitingUpgrade;
  const by = options.kind === "improve" ? "improve" : "burn";
  const actorId = flagsOf(card).actorId ?? held.speakerActorId ?? options.speakerActorId ?? null;
  if (!(await closeWait(card, by))) {
    await reportUnclosedWait(card, by, { actorId, moveName: resolution.moveName ?? held.resolution?.moveName ?? null });
  }
  // The move's first narration: the line the player wrote, not the marker an
  // upgrade's re-narration carries in its place.
  if (typeof held.resolution?.playerNarration === "string" && held.resolution.playerNarration.trim()) {
    resolution.playerNarration = held.resolution.playerNarration;
    resolution.inputMethod = held.resolution.inputMethod ?? "chat";
  }
  // Paid here, once: nothing later pays a held price of a burned or improved card (keepHeldResult answers "upgraded", the Retry only closes).
  if (resolution.consequences?.routePayThePrice) await payHeldPrice(held, resolution, actorId);
  const narration = {
    speakerActorId: options.speakerActorId ?? held.speakerActorId ?? null,
    moveTarget:     held.moveTarget ?? null,
  };
  const { narrateResolution } = await import("../narration/narrator.js");
  try {
    return await narrateResolution(resolution, campaignState, narration);
  } finally {
    // A burned or improved swear is told by this narration — its wait closed
    // or not: the Sojourn its vow answers follows it, whatever became of the
    // narration's own post.
    await resolveNeedsOfToldSwear(held);
  }
}

/**
 * gmRelay handler for "move.keepResult" — the move card's **Keep the result**
 * button, on the canonical GM. The roller's player or a GM may keep it.
 *
 * @param {{ messageId?: string }} payload
 * @param {{ requesterId?: string|null, requester?: User|null, requesterIsGM?: boolean }} [ctx]
 * @returns {Promise<{ applied: boolean, reason?: string }>}
 */
export async function applyKeepResultFromRelay(payload = {}, ctx = {}) {
  const messageId = typeof payload.messageId === "string" ? payload.messageId : null;
  const message   = messageId ? (globalThis.game?.messages?.get?.(messageId) ?? null) : null;
  if (!message || !isAwaitingUpgrade(message)) return { applied: false, reason: "not-awaiting" };
  const f = flagsOf(message);
  const actorId = f.actorId ?? f.awaitingUpgrade?.speakerActorId ?? null;
  const actor = actorId ? (globalThis.game?.actors?.get?.(actorId) ?? null) : null;
  // The roller's player or a GM — as a burn of the same card is checked.
  if (actor ? !requesterOwnsActor(actor, ctx) : !ctx?.requesterIsGM) {
    console.warn(`${MODULE_ID} | held result: user ${ctx?.requesterId ?? "?"} may not keep ${actor?.name ?? "this"} result — refused.`);
    refusePress(ctx, "not-owner", actor);
    return { applied: false, reason: "not-owner" };
  }
  return keepHeldResult(message, "keep");
}
