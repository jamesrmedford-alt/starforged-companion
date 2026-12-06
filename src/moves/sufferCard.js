/**
 * STARFORGED COMPANION
 * src/moves/sufferCard.js — Non-blocking suffer-choice chat card.
 *
 * Replaces the blocking SufferChoiceDialog (sufferDialog.js) in the move
 * pipeline. The dialog was awaited INSIDE the move-concurrency lock, so if it
 * failed to render or never settled it wedged `pendingMove` and every later
 * move reported "a move is already being resolved" (playtest lock-up).
 *
 * This card is posted fire-and-forget: the pipeline continues and releases the
 * lock immediately, so a suffer choice can never hang it again. The player taps
 * a button on the card to apply the choice. The apply logic
 * (`resolveSufferSelection` + `runSufferResolution`) and the `requires`
 * filtering (`isOptionAvailable`) are reused unchanged from sufferDialog.js, so
 * meters stay exactly as correct as the dialog — nothing is auto-applied or
 * guessed.
 *
 * A pick is applied on the canonical GM ("suffer.pick", gmRelay.js), once per
 * card, behind an in-flight guard — the card-button pattern of cardActions.js.
 * The clicker's own client used to apply it, so a second tap, or the player
 * and the GM both tapping, applied two suffer moves (issue #302).
 */

import {
  resolveSufferSelection,
  runSufferResolution,
  isOptionAvailable,
  isRetryableSufferCall,
} from "./sufferDialog.js";
import { isUnprepared } from "./sufferExecutor.js";
import { getActor, readCompanionHealth, readVehicleAssetBattered, listCompanionAssets, getCompanionAsset, companionGivenName, listSupportVehicleAssets } from "../character/actorBridge.js";
import { getShip, getCommandVehicleActorId, isShipBattered, isShipCursed } from "../entities/ship.js";
import { onChatMessageRender } from "../system/chatHooks.js";
import { localizeMeter, localizeDebility, moveDisplayName } from "../system/i18n.js";
import { relayCardAction, applyWaypointOraclePick } from "./cardActions.js";
import { requesterOwnsActor, resultUpgradeSettled } from "./burnMomentum.js";
import { refusePress } from "../multiplayer/gmRelay.js";
import { retireChoiceCard, closeUpgradesForChoice, upgradeKindFor, reopenUpgradesForUndoneChoice, moveCardFor } from "./resultUpgrade.js";

const MODULE_ID = "starforged-companion";

// The six suffer moves a B1 "any" prompt ("make a suffer move (-N)") offers.
// Mirrors renderAnyPicker in sufferDialog.js.
const ANY_SUFFER_MOVES = [
  { id: "endure_harm",           label: "Endure Harm" },
  { id: "endure_stress",         label: "Endure Stress" },
  { id: "lose_momentum",         label: "Lose Momentum" },
  { id: "sacrifice_resources",   label: "Sacrifice Resources" },
  { id: "withstand_damage",      label: "Withstand Damage" },
  { id: "companion_takes_a_hit", label: "Companion Takes a Hit" },
];

// What a suffer move's sizes are called — Endure Harm / Stress: "suffer -1
// health for minor harm, -2 for serious harm, or -3 for major harm".
const SUFFER_SIZES = { 1: "Minor", 2: "Serious", 3: "Major" };
const SUFFER_NOUNS = { endure_harm: "harm", endure_stress: "stress" };

/**
 * The follow-up card for an option the player sizes (amountPick, issue #330
 * D7): one pick of the suffer move at each amount — "Minor stress (-1)",
 * "Serious stress (-2)", "Major stress (-3)".
 *
 * @param {string} sufferId
 * @param {number[]} amounts
 * @returns {Object} an enumerated sufferPrompt
 */
function amountPickPrompt(sufferId, amounts) {
  const noun = SUFFER_NOUNS[sufferId] ? ` ${SUFFER_NOUNS[sufferId]}` : "";
  return {
    kind: "enumerated",
    options: amounts.map(a => ({ label: `${SUFFER_SIZES[a] ?? labelForSuffer(sufferId)}${noun} (-${a})`, suffer: sufferId, amount: a })),
  };
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * How many picks a prompt takes.
 *   kind "any"       → its `count` — "two suffer moves (-1 each)" is two
 *                      picks, one suffer move each (issue #325 W15)
 *   multi === true   → any number (capped at the option count)
 *   multi === number → that many
 *   otherwise        → 1 (single-select)
 *
 * @param {Object} prompt
 * @returns {number}
 */
export function sufferMultiCap(prompt) {
  if (prompt?.kind === "any") return Math.max(1, Number(prompt.count) || 1);
  if (prompt?.kind !== "enumerated") return 1;
  if (prompt.multi === true) return Math.max(1, prompt.options?.length ?? 1);
  if (typeof prompt.multi === "number") return Math.max(1, prompt.multi);
  return 1;
}

/**
 * What an option's `requires` is checked against (isOptionAvailable): the PC;
 * the companion's health — the companion the move was rolled for (the card's
 * `executorOpts.companionItemId`), else the PC's only companion, 0 with none;
 * and whether the vehicle is battered — the PC's support vehicle the move was
 * rolled for (`executorOpts.vehicleItemId`, its own Battered condition — issue
 * #342 Z53), else the vehicle the move was rolled against
 * (`executorOpts.vehicleActorId`), else the command vehicle; null when there
 * is none, so a "+1 integrity" with no vehicle to raise is unavailable.
 * Companion health was never supplied, so "companion health > 0" always read
 * 0 (issue #309 N03); the PC's own impacts stood in for the vehicle's (N02).
 * Also the companions a Companion Takes a Hit pick could hit
 * (`companionCount`, and `companionTarget` — the move's, else the only one;
 * null with none, or several and none named), which the "any" card reads
 * (issue #362 AC28).
 *
 * @param {Actor|null} actor
 * @param {Object} [executorOpts] — the card's
 * @returns {{ actor: Actor|null, companionHealth: number, vehicleBattered: boolean|null,
 *   companionCount: number, companionTarget: Item|null }}
 */
function optionContext(actor, executorOpts = {}) {
  const companions = { ...companionsOf(actor, executorOpts), ...vehicleChoicesOf(actor, executorOpts) };
  const companionHealth = readCompanionHealth(actor, executorOpts?.companionItemId ?? null) ?? 0;
  // Heal's patient: the "wounded" options read their impacts (issue #325 W04).
  const patientId = typeof executorOpts?.patientActorId === "string" && executorOpts.patientActorId
    ? executorOpts.patientActorId : null;
  const patient = patientId ? (globalThis.game?.actors?.get?.(patientId) ?? null) : null;
  const patientCompanion = !!executorOpts?.patientCompanionItemId;
  if (executorOpts?.vehicleItemId) {
    // A support vehicle is never cursed (the command vehicle's impact).
    return { actor, companionHealth, patient, patientCompanion, ...companions, vehicleCursed: null,
      vehicleBattered: readVehicleAssetBattered(actor, executorOpts.vehicleItemId) };
  }
  let vehicleBattered = null;
  // Withstand Damage's at-0 cost "Mark the vehicle as … cursed" (issue #362 D8).
  let vehicleCursed = null;
  try {
    const vehicleId = executorOpts?.vehicleActorId
      ?? getCommandVehicleActorId(globalThis.game?.settings?.get?.(MODULE_ID, "campaignState") ?? {});
    if (vehicleId && getShip(vehicleId)) {
      vehicleBattered = isShipBattered(vehicleId);
      vehicleCursed   = isShipCursed(vehicleId);
    }
  } catch (err) {
    console.debug(`${MODULE_ID} | sufferCard: vehicle lookup failed:`, err?.message ?? err);
  }
  return { actor, companionHealth, vehicleBattered, vehicleCursed, patient, patientCompanion, ...companions };
}

/**
 * The companions a Companion Takes a Hit pick on this card could hit (the
 * executor's rule — sufferExecutor.companionTakesAHit): the move's companion
 * when the card names one (`executorOpts.companionItemId`; none when it is
 * gone), else the PC's only companion — none with several, which the player
 * is asked to choose among (issue #362 AC28).
 *
 * @param {Actor|null} actor
 * @param {Object} [executorOpts]
 * @returns {{ companionCount: number, companionTarget: Item|null }}
 */
function companionsOf(actor, executorOpts = {}) {
  const named = typeof executorOpts?.companionItemId === "string" && executorOpts.companionItemId ? executorOpts.companionItemId : null;
  const target = getCompanionAsset(actor, named);
  return { companionCount: named ? (target ? 1 : 0) : listCompanionAssets(actor).length, companionTarget: target };
}

/**
 * The vehicles a Withstand Damage pick on this card could damage (issue #364
 * ANY-SUFFER-SUPPORT-VEHICLE). A card that names its vehicle has that one:
 * the support vehicle the move was rolled for (`executorOpts.vehicleItemId`;
 * none once it is gone) or the vehicle it was rolled against
 * (`vehicleActorId`). A card that names none — a "make a suffer move" picker
 * — could damage the command vehicle or any of the PC's support vehicles
 * (`vehicleChoices`, the command vehicle first, `itemId: null`): only the
 * command vehicle was counted, so a PC with a Hoverbike and no starship found
 * Withstand Damage greyed out, and one with both could never choose the bike.
 * One choice is taken; several are asked about (whichVehiclePrompt).
 *
 * @param {Actor|null} actor
 * @param {Object} [executorOpts] — the card's
 * @returns {{ vehicleCount: number, vehicleChoices: Array<{ name: string, itemId: string|null }> }}
 */
export function vehicleChoicesOf(actor, executorOpts = {}) {
  const id = (v) => (typeof v === "string" && v ? v : null);
  const support = listSupportVehicleAssets(actor);
  const namedItem = id(executorOpts?.vehicleItemId);
  if (namedItem) return { vehicleCount: support.some(i => i?.id === namedItem) ? 1 : 0, vehicleChoices: [] };
  const namedActor = id(executorOpts?.vehicleActorId);
  let command = null;
  try {
    const shipId = namedActor ?? getCommandVehicleActorId(globalThis.game?.settings?.get?.(MODULE_ID, "campaignState") ?? {});
    const ship = shipId ? getShip(shipId) : null;
    if (ship) command = { name: String(ship.name ?? "").trim() || "The ship", itemId: null };
  } catch (err) {
    console.debug(`${MODULE_ID} | sufferCard: vehicle lookup failed:`, err?.message ?? err);
  }
  if (namedActor) return { vehicleCount: command ? 1 : 0, vehicleChoices: [] };
  const vehicleChoices = [...(command ? [command] : []),
    ...support.filter(i => i?.id).map(i => ({ name: String(i.name ?? "").trim() || "A vehicle", itemId: i.id }))];
  return { vehicleCount: vehicleChoices.length, vehicleChoices };
}

/** The tracks an "any" card offers to clear progress on (a momentum loss at the minimum). */
function clearTracksOf(prompt) {
  return (Array.isArray(prompt?.clearTracks) ? prompt.clearTracks : []).filter(t => typeof t?.id === "string" && t.id);
}

/**
 * True when an "any" card cannot take this suffer move: one the prompt
 * excludes (a redirected loss — sufferExecutor.sacrificeResources),
 * Sacrifice Resources while the PC is unprepared, at any supply, whose loss
 * goes to a different suffer move (issue #325 W16; issue #338 D3), or a
 * Companion Takes a Hit / Withstand Damage with no companion / vehicle to
 * take it (issue #362 AC28).
 */
function anySufferBlocked(prompt, sufferId, ctx) {
  if (Array.isArray(prompt?.exclude) && prompt.exclude.includes(sufferId)) return true;
  // A suffer move with nothing to suffer it pays nothing: no companion (or
  // the move's companion gone), no vehicle the move names nor a command
  // vehicle. Pressed, it closed the card — the cost gone, the move's Burn /
  // Improve closed — with "Not applied: … no companion to change" (issue
  // #362 AC28). Several companions, none named, ask which (handleSufferPick).
  if (sufferId === "companion_takes_a_hit") return !(ctx?.companionCount > 0);
  // …a vehicle: the one the card names, else the command vehicle or one of
  // the PC's support vehicles (issue #364 ANY-SUFFER-SUPPORT-VEHICLE — only
  // the command vehicle counted). Several, none named, ask which.
  if (sufferId === "withstand_damage") return !(ctx?.vehicleCount > 0);
  return sufferId === "sacrifice_resources" && isUnprepared(ctx?.actor ?? null);
}

/**
 * Whether a resolution's narration card is on the table already: its own, or
 * the Batch Mode round's that told it — a round's one card carries no
 * resolution of its own, and names each entry's under `roundEntries`
 * (narrator.js roundEntriesFlag). Read by the card's own id alone, a cost
 * picked after its round was narrated was never stamped, so no later beat
 * told it (bug audit 15, AD13 BATCH-ROUND-PICK-NEVER-TOLD).
 */
function narratedAlready(resolutionId) {
  if (typeof resolutionId !== "string" || !resolutionId) return false;
  return (globalThis.game?.messages?.contents ?? []).some((m) => {
    const f = m?.flags?.[MODULE_ID];
    if (f?.narratorCard !== true || f.xCarded === true) return false;
    return f.resolutionId === resolutionId
      || (Array.isArray(f.roundEntries) && f.roundEntries.some(e => e?.resolutionId === resolutionId));
  });
}

/**
 * Render the choice-card HTML for the current state. `pickedIndices` tracks
 * already-applied options for a multi-select prompt so they render as
 * done/disabled; `notApplied` lists what an earlier pick could not apply.
 * Availability reads `ctx` — the card's optionContext (the companion's health,
 * the vehicle's impacts) unless given.
 *
 * @param {Object} prompt
 * @param {Actor|null} actor          — for requires-filtering
 * @param {number[]} [pickedIndices]
 * @param {Object} [ctx]              — isOptionAvailable's context
 * @param {string[]} [notApplied]
 * @returns {string}
 */
export function renderSufferCard(prompt, actor, pickedIndices = [], ctx = optionContext(actor), notApplied = [], pickedSuffers = []) {
  const picked = new Set(pickedIndices);
  let header, buttons;

  if (prompt.kind === "any") {
    const n   = prompt.count ?? 1;
    const amt = prompt.amount ?? 1;
    const made = Array.isArray(pickedSuffers) ? pickedSuffers : [];
    header  = `Make a suffer move (${n > 1 ? `${n} × ` : ""}-${amt}):`
      + (made.length ? ` ${made.length} of ${n} made (${made.map(labelForSuffer).join(", ")}).` : "");
    buttons = ANY_SUFFER_MOVES.map(s => {
      const blocked = anySufferBlocked(prompt, s.id, ctx);
      return `<button type="button" class="sf-suffer-card-btn" data-action="sf-suffer-pick" ` +
        `data-pick-kind="any" data-suffer-id="${s.id}" ${blocked ? "disabled" : ""}>` +
        `${escapeHtml(s.label)} (-${amt})${blocked ? " (unavailable)" : ""}</button>`;
    }).join("")
      // A momentum loss the minimum refused may clear progress instead — one
      // rank's mark on an open track (MOMENTUM-MIN-REDIRECT-MANUAL).
      + clearTracksOf(prompt).map(t =>
        `<button type="button" class="sf-suffer-card-btn" data-action="sf-suffer-pick" ` +
        `data-pick-kind="clear" data-track-id="${escapeHtml(t.id)}">Clear progress: ${escapeHtml(t.label ?? "a track")}</button>`).join("");
  } else {
    const cap = sufferMultiCap(prompt);
    header = cap > 1
      ? `Choose ${prompt.multi === true ? "any combination" : cap}:`
      : "Choose one:";
    buttons = (prompt.options ?? []).map((opt, i) => {
      const avail    = isOptionAvailable(opt, ctx);
      const isPicked = picked.has(i);
      const disabled = !avail || isPicked;
      const mark     = isPicked ? "✓ " : "";
      const tail     = avail ? "" : " (unavailable)";
      return `<button type="button" class="sf-suffer-card-btn" data-action="sf-suffer-pick" ` +
        `data-pick-kind="enum" data-option-index="${i}" ${disabled ? "disabled" : ""}>` +
        `${mark}${escapeHtml(opt.label)}${tail}</button>`;
    }).join("");
  }

  const notes = notApplied.length
    ? `<p class="sf-card-hint">${escapeHtml(`Not applied: ${notApplied.join("; ")}`)}</p>`
    : "";
  // A prompt's own hint — the resist card's "burn or improve first" while the
  // move whose price it is still offers one (issue #336 Y18).
  const hint = typeof prompt.hint === "string" && prompt.hint
    ? `<p class="sf-card-hint">${escapeHtml(prompt.hint)}</p>`
    : "";
  return `<div class="sf-card sf-suffer-choice-card">` +
    `<div class="sf-card-header">◈ Resolve consequence</div>` +
    `<div class="sf-card-body"><p>${escapeHtml(header)}</p>` +
    `<div class="sf-suffer-card-buttons">${buttons}</div>${hint}${notes}</div></div>`;
}

function renderResolvedCard(summary) {
  return `<div class="sf-card sf-suffer-choice-card sf-suffer-resolved">` +
    `<div class="sf-card-header">◈ Consequence resolved</div>` +
    `<div class="sf-card-body"><p>${escapeHtml(summary)}</p></div></div>`;
}

/**
 * Human-readable summary of the writes a set of resolved calls performed.
 * Only the directly-applied effects (meter/suffer/mark/clear/progress) — the
 * route/complication/next-bonus calls post their own deferred cards. With
 * `results` (runSufferResolution's, one per call), a vehicle's or companion's
 * loss past 0 reads as what it cost: "integrity 0 → 0 — 1 more as momentum:
 * 2 → 1" (issue #345 AA15).
 *
 * @param {Array<Object>} calls
 * @param {Array<Object>} [results]
 * @returns {string}
 */
export function summarizeSufferCalls(calls, results = []) {
  const parts = [];
  for (const [i, c] of (calls ?? []).entries()) {
    switch (c.kind) {
      case "suffer":              parts.push(`${labelForSuffer(c.sufferId)} (-${c.amount})`); break;
      case "meter":               parts.push(results?.[i]?.momentumLoss
        ? lossPastZeroLabel(c, results[i])
        : `${meterLabel(c.meterKey)} ${c.delta >= 0 ? "+" : ""}${c.delta}`); break;
      case "mark":                parts.push(`marked ${localizeDebility(c.debility)}`); break;
      case "clear-impact":        parts.push(`cleared ${localizeDebility(c.debility)}`); break;
      case "combat-progress":     parts.push(`combat progress ×${c.count ?? 1}`); break;
      case "clear-progress":      parts.push(`cleared progress on ${c.label ?? "a track"}`); break;
      case "expedition-progress": parts.push(`expedition progress ×${c.count ?? 1}`); break;
      case "combat-position":     parts.push(c.skipped
        ? "combat position not applied"
        : (c.position === "in_control" ? "you are in control" : "you are in a bad spot")); break;
      case "next-bonus":          parts.push(`+${c.amount} next move`); break;
      case "roll-table":          parts.push(`rolled the ${IMPACT_TABLE_NAMES[c.table] ?? "mortal-wound"} table`); break;
      case "resist":              parts.push(`${labelForSuffer(c.moveId)} rolled to resist`); break;
      case "mark-vehicle":        parts.push(`marked the vehicle ${c.impact}`); break;
      case "vehicle-cost":        parts.push(c.cost === "module_destroyed"
        ? "a broken module destroyed (on the starship sheet)"
        : "a module marked broken (on the starship sheet)"); break;
      case "route":               parts.push(c.route === "pay_the_price" && c.price
        ? "the price paid (see its card)"
        : c.resolvesAs === "strong_hit"
          ? "the community's need taken on (answer it on its card)"
          : `see "Trigger: ${c.route}"`); break;
      case "complication":        parts.push("a complication (see its card)"); break;
      default: break;
    }
  }
  return parts.length ? parts.join(", ") : "no change";
}

// What summarizeSufferCalls calls an at-0 table (issue #329 X03; Withstand
// Damage's, issue #362 D8).
const IMPACT_TABLE_NAMES = { mortal_wound: "mortal-wound", desolation: "desolation", vehicle_damage: "vehicle-damage" };

/**
 * A vehicle's or companion's loss its track could not take, taken as
 * momentum (sufferDialog's `momentumLoss`) — the Endure Harm card's own words
 * for harm past 0 health (sufferExecutor overflowLine, issue #314 Q02).
 */
function lossPastZeroLabel(call, result) {
  const m = result.momentumLoss;
  let text = `${meterLabel(call.meterKey)} ${result.before} → ${result.after ?? result.before}` +
    ` — ${m.amount} more as momentum: ${m.before} → ${m.after}`;
  if (m.remaining > 0) text += ` (at minimum; ${m.remaining} not taken — ${m.redirected === true
    ? "make another suffer move or clear progress: choose it on its card"
    : "redirect it to another suffer move or clear progress"})`;
  return text;
}

// A suffer move's call that found nothing to suffer it (issue #362 AC28).
const NO_TARGET = new Set(["no-companion", "no-vehicle"]);

/**
 * The follow-up card for a Companion Takes a Hit picked with several
 * companions and none named (issue #362 AC28): one pick per companion, by the
 * name the player gave it where it has one, each the move against that asset.
 *
 * @param {Actor} actor
 * @param {number} amount
 * @returns {Object} an enumerated sufferPrompt
 */
export function whichCompanionPrompt(actor, amount) {
  return {
    kind: "enumerated",
    options: listCompanionAssets(actor).map(c => {
      const given = companionGivenName(c);
      const name  = given && given !== c.name ? `${given} (${c.name})` : (c.name ?? "A companion");
      return { label: `${name} takes the hit (-${amount})`, suffer: "companion_takes_a_hit", amount, itemId: c.id };
    }),
  };
}

/**
 * The follow-up card for a Withstand Damage picked with several vehicles that
 * could take it and none named (issue #364 ANY-SUFFER-SUPPORT-VEHICLE — the
 * command vehicle took it unasked): one pick per vehicle, each the move
 * against that one — a support vehicle by its asset's id, the command vehicle
 * by none (the executor's default).
 *
 * @param {Array<{ name: string, itemId: string|null }>} choices — vehicleChoicesOf's
 * @param {number} amount
 * @returns {Object} an enumerated sufferPrompt
 */
export function whichVehiclePrompt(choices, amount) {
  return {
    kind: "enumerated",
    options: (choices ?? []).map(v => ({ label: `${v.name} takes the damage (-${amount})`, suffer: "withstand_damage", amount,
      ...(v.itemId ? { itemId: v.itemId } : {}) })),
  };
}

// Why a call's write did not land (a runSufferResolution result with
// `ok: false`) — said on the resolved card.
const NOT_APPLIED = {
  "no-vehicle":   "no vehicle to change",
  "battered":     "the vehicle is battered",
  "no-companion": "no companion to change",
  "no-fight":     "no open fight was named",
  "fight-gone":   "its fight is gone",
  "fight-over":   "its fight is over",
  "way-out":      "you found another way — no fight was begun",
  "expedition-gone": "its expedition is gone",
  "expedition-over": "its expedition is over",
  // No expedition under way: a waypoint's progress begins none (overhaul 4, D6).
  "no-expedition": "no expedition is under way",
  "ambiguous":    "more than one is open — mark it in the Progress Tracks panel",
  "refused":      "the world did not save it",
  "no-table":     "no such table",
  "track-gone":   "its track is gone",
  "track-done":   "its track is finished",
  // Aid Your Ally's ally or a Heal's patient, deleted since the move: nobody
  // takes it (issue #364 AID-ALLY-GONE-BENEFIT-TO-ROLLER).
  "no-pc":        "the character it was for is no longer in the world",
  // A support vehicle's asset with no Battered condition (issue #364
  // BATTERED-NO-CONDITION-LOOP — the code was printed).
  "no-condition": "the vehicle has no Battered condition to mark",
};

/**
 * "… — why" for each call whose write did not land (a runSufferResolution
 * result with `ok: false`).
 *
 * @param {Array<Object>} calls
 * @param {Array<Object>} results — runSufferResolution's, one per call
 * @returns {string[]}
 */
function notAppliedLines(calls, results) {
  return (calls ?? []).flatMap((c, i) => {
    const r = results?.[i];
    // A call whose meter landed and whose second write did not names that
    // write alone (`retryCall` — SUFFER-RETRY-WHOLE-AFTER-METER).
    return r?.ok === false ? [`${summarizeSufferCalls([r.retryCall ?? c])} — ${NOT_APPLIED[r.reason] ?? r.reason ?? "it failed"}`] : [];
  });
}

/**
 * The resolved card's text: "Applied: …" for the calls whose writes landed and
 * "Not applied: … — why" for each that did not. The card summarised the calls
 * it asked for, so a change that was dropped read as applied (issue #309 N02).
 *
 * @param {Array<Object>} calls
 * @param {Array<Object>} results — runSufferResolution's, one per call
 * @returns {string}
 */
function summarizeSufferResults(calls, results) {
  // A call whose meter landed before its second write was refused
  // (`retryCall`) is applied, and that write listed as not.
  const landed = (calls ?? []).flatMap((c, i) => (results?.[i]?.ok !== false || results?.[i]?.retryCall ? [i] : []));
  const missed = notAppliedLines(calls, results);
  return withNotApplied(landed.length || !missed.length
    ? `Applied: ${summarizeSufferCalls(landed.map(i => calls[i]), landed.map(i => results?.[i]))}` : "", missed);
}

/** `text`, then "Not applied: …" for `missed`. */
function withNotApplied(text, missed) {
  return [text, missed.length ? `Not applied: ${missed.join("; ")}` : ""].filter(Boolean).join(". ");
}

// The four PC meters the system localises. An option's numeric field can name
// something else (e.g. a companion/vehicle value) — those keep their raw key
// (companion health spelled out) rather than tripping i18n's unknown-slug
// warning.
const LOCALIZED_METERS = new Set(["health", "spirit", "supply", "momentum"]);
const OTHER_METER_LABELS = { companionHealth: "companion health" };

/** System-localised meter label ("Momentum", "Élan", …); raw key otherwise. */
function meterLabel(key) {
  if (LOCALIZED_METERS.has(key)) return localizeMeter(key);
  return OTHER_METER_LABELS[key] ?? String(key ?? "");
}

function labelForSuffer(id) {
  const m = ANY_SUFFER_MOVES.find(s => s.id === id);
  return m ? m.label : (id ?? "suffer");
}

/**
 * Post the non-blocking suffer-choice card. Returns the created message (or
 * null). Safe to call fire-and-forget from the move pipeline.
 *
 * `resolutionId` binds the card to its move's outcome, which a Burn Momentum or
 * Improve Result can replace: the card of the superseded outcome is retired
 * and refuses picks, and `upgraded` marks the upgraded outcome's own card
 * (resultUpgrade.js — issue #311 P03). A card posted in a move's Pay the
 * Price — its executor opts carry `priceCard` (index.js
 * dispatchPayThePriceSufferRoute): the resist roll its harm owes, the picker
 * of a loss it redirected — is stamped `priceCard`, so an upgrade that keeps
 * the price keeps it too (resultUpgrade.js reconcileChoices, issue #335 Y09).
 * A card posted from a kept price card's executor opts (`upgraded` in them —
 * resultUpgrade.js keepPriceCard) is the upgraded outcome's too (issue #342
 * Z47).
 *
 * @param {{ sufferPrompt: Object, actor: Actor, executorOpts?: Object, moveId?: string|null,
 *   resolutionId?: string|null, upgraded?: boolean }} args
 */
export async function postSufferChoiceCard({ sufferPrompt, actor, executorOpts = {}, moveId = null, resolutionId = null, upgraded = false }) {
  if (!sufferPrompt) return null;
  try {
    return await globalThis.ChatMessage?.create?.({
      content: renderSufferCard(sufferPrompt, actor, [], optionContext(actor, executorOpts)),
      flags: {
        [MODULE_ID]: {
          sufferCard:    true,
          sufferPrompt,
          executorOpts,
          actorId:       actor?.id ?? null,
          moveId,
          resolutionId,
          ...(upgraded || executorOpts?.upgraded === true ? { upgraded: true } : {}),
          ...(executorOpts?.priceCard === true ? { priceCard: true } : {}),
          pickedIndices: [],
          resolved:      false,
        },
      },
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | postSufferChoiceCard: post failed:`, err?.message ?? err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Click handling
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wire the suffer-card buttons on render. Idempotent across re-renders (clones
 * each button to drop stale listeners, like the burn-momentum hook). A click
 * disables the card's buttons and relays the pick to the canonical GM; they
 * re-arm when the pick did not resolve the card (refused, not delivered, or a
 * multi-select pick with more to choose).
 */
export function registerSufferCardHook() {
  onChatMessageRender((message, root) => {
    const f = message?.flags?.[MODULE_ID];
    if (!f?.sufferCard || f.resolved) return;

    const stale = root.querySelectorAll('[data-action="sf-suffer-pick"]');
    stale.forEach(btn => btn.replaceWith(btn.cloneNode(true)));

    const buttons = [...root.querySelectorAll('[data-action="sf-suffer-pick"]')];
    for (const btn of buttons) {
      if (btn.disabled) continue;
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const enabled = buttons.filter(b => !b.disabled);
        for (const b of enabled) b.disabled = true;
        await relayCardAction({
          kind:    "suffer.pick",
          payload: {
            messageId:   message?.id ?? null,
            pickKind:    btn.dataset.pickKind ?? null,
            sufferId:    btn.dataset.sufferId ?? null,
            optionIndex: btn.dataset.optionIndex ?? null,
            trackId:     btn.dataset.trackId ?? null,
          },
          isResolved: () => !!(globalThis.game?.messages?.get?.(message?.id) ?? message)?.flags?.[MODULE_ID]?.resolved,
          restore:    () => { for (const b of enabled) b.disabled = false; },
        });
      });
    }
  });
}

// Suffer cards this (the canonical GM's) client is applying a pick from: a
// second pick must not apply while the first is between its meter writes and
// the card's resolved stamp.
const _picksInFlight = new Set();

/**
 * gmRelay handler for "suffer.pick" — runs on the canonical GM (issue #302).
 * Applies one pick from a suffer card, once. The card decides what a pick
 * does: the payload only names the button, and it must be one the card offers
 * (an "any" suffer move, or an available, unpicked option). The requester must
 * own the card's PC or be a GM. A pick that arrives while another is being
 * applied, or after the card resolved, applies nothing.
 *
 * @param {{ messageId?: string, pickKind?: string, sufferId?: string, optionIndex?: string|number }} payload
 * @param {Object} ctx — relay context (requesterIsGM / requester)
 * @returns {Promise<{ applied: boolean, reason?: string }>}
 */
export async function applySufferPickFromRelay(payload = {}, ctx = {}) {
  const messageId = typeof payload.messageId === "string" ? payload.messageId : null;
  const message   = messageId ? (globalThis.game?.messages?.get?.(messageId) ?? null) : null;
  if (!message) {
    console.warn(`${MODULE_ID} | sufferCard: card ${messageId ?? "?"} not found — pick not applied.`);
    return { applied: false, reason: "no-message" };
  }
  const f = message.flags?.[MODULE_ID] ?? {};
  if (!f.sufferCard || f.resolved || _picksInFlight.has(messageId)) {
    console.debug(`${MODULE_ID} | sufferCard: card ${messageId} already resolved — ignoring the pick.`);
    return { applied: false, reason: "already-resolved" };
  }
  // Its move's result was upgraded since: this choice belongs to the
  // superseded outcome (issue #311 P03 — a Face Danger burned to a strong hit
  // still charged its weak hit's cost). Refused even when the upgrade could
  // not retire the card.
  const upgradedBy = f.resolutionId && f.upgraded !== true ? upgradeKindFor(f.resolutionId) : null;
  if (upgradedBy) {
    console.warn(`${MODULE_ID} | sufferCard: card ${messageId} — its move's result was upgraded (${upgradedBy}); the pick is refused.`);
    await retireChoiceCard(message, upgradedBy);
    return { applied: false, reason: "superseded" };
  }
  // The card's own PC, by its id. One deleted since the card was posted is
  // gone for good: the pick fell back to the world's first PC — another
  // player's character, applied unchecked (issue #336 Y20). A player is
  // refused; a GM's press applies nothing and the card says why.
  const actor = cardActor(f);
  if (!actor) {
    if (!ctx?.requesterIsGM) {
      console.warn(`${MODULE_ID} | sufferCard: card ${messageId}'s character is gone — user ${ctx?.requesterId ?? "?"}'s pick refused.`);
      refusePress(ctx, "no-actor");
      return { applied: false, reason: "no-actor" };
    }
    _picksInFlight.add(messageId);
    try {
      await retireGoneActorCard(message);
    } finally {
      _picksInFlight.delete(messageId);
    }
    return { applied: false, reason: "no-actor" };
  }
  const pick  = offeredPick(f, payload, actor);
  if (!pick) {
    console.warn(`${MODULE_ID} | sufferCard: card ${messageId} offers no such pick — ignoring.`);
    return { applied: false, reason: "not-offered" };
  }
  if (!requesterOwnsActor(actor, ctx)) {
    console.warn(`${MODULE_ID} | sufferCard: user ${ctx?.requesterId ?? "?"} does not own ${actor.name} — pick refused.`);
    refusePress(ctx, "not-owner", actor);
    return { applied: false, reason: "not-owner" };
  }
  _picksInFlight.add(messageId);
  try {
    const alternative = waypointAlternativeOption(f, pick);
    if (alternative) return await takeWaypointAlternative(message, ctx);
    return await handleSufferPick(message, pick);
  } finally {
    _picksInFlight.delete(messageId);
  }
}

/**
 * The picked option when it is an Explore a Waypoint match's alternative —
 * "Confront Chaos instead" on a miss's price choice (`waypointOracle`,
 * resolver.js; issue #364 EXPLORE-WAYPOINT-MATCH-MISS-ADVISORY) — else null.
 */
function waypointAlternativeOption(flags, pick) {
  if (pick?.pickKind !== "enum") return null;
  const option = flags?.sufferPrompt?.options?.[Number(pick.optionIndex)] ?? null;
  return typeof option?.waypointOracle === "string" && option.waypointOracle ? option : null;
}

/**
 * A choice card's "Confront Chaos instead": the move card's 🌀 button, pressed
 * from here (cardActions.js applyWaypointOraclePick, on this — the canonical
 * GM's — client) — one claim on the move card, the forced follow-up posted as
 * the roller, and this card retired by it, as a press of the button retires
 * it: "instead", never as well. Nothing is claimed on this card first — a
 * resolved choice card is the outcome's choice made, which refuses the
 * alternative — so a press the move card refuses (already claimed, the
 * result upgraded, the card gone) leaves it as it was, its price still to
 * pay, and an alternative that is then not rolled brings it back live.
 *
 * @param {ChatMessage} message — the choice card
 * @param {Object} ctx — the relay's (the requester)
 * @returns {Promise<{ applied: boolean, reason?: string }>}
 */
async function takeWaypointAlternative(message, ctx) {
  const resolutionId = message?.flags?.[MODULE_ID]?.resolutionId ?? null;
  const moveCard = moveCardFor(resolutionId);
  if (!moveCard) {
    console.warn(`${MODULE_ID} | sufferCard: card ${message?.id ?? "?"} — its move card is gone; the match's alternative cannot be taken from here.`);
    return { applied: false, reason: "no-move-card" };
  }
  const taken = await applyWaypointOraclePick({ messageId: moveCard.id }, ctx);
  return taken?.posted ? { applied: true } : { applied: false, reason: taken?.reason ?? "not-taken" };
}

/** A suffer card's PC — the one it names (`actorId`), never another: null when it names none or that Actor is gone. */
function cardActor(flags) {
  return typeof flags?.actorId === "string" && flags.actorId ? (getActor(flags.actorId) ?? null) : null;
}

/**
 * A card whose PC is gone can apply nothing: resolved, its buttons gone, and
 * it says why — a GM's press on it (issue #336 Y20). Best effort.
 *
 * @param {ChatMessage} message
 */
async function retireGoneActorCard(message) {
  console.warn(`${MODULE_ID} | sufferCard: card ${message?.id ?? "?"}'s character is gone — nothing applied.`);
  await message.update({
    [`flags.${MODULE_ID}.resolved`]: true,
    content: `<div class="sf-card sf-suffer-choice-card sf-suffer-resolved">`
      + `<div class="sf-card-header">◈ Consequence not applied</div>`
      + `<div class="sf-card-body"><p>The character this card was for is no longer in the world — nothing on it was applied.</p></div></div>`,
  }).catch(err => console.warn(`${MODULE_ID} | sufferCard: card ${message?.id ?? "?"} could not say its character is gone:`, err?.message ?? err));
}

/** The pick a relayed click names, shaped like its button's dataset — or null when the card offers no such pick. */
function offeredPick(flags, payload, actor) {
  const prompt = flags.sufferPrompt;
  if (!prompt) return null;
  if (payload.pickKind === "any") {
    return prompt.kind === "any" && ANY_SUFFER_MOVES.some(s => s.id === payload.sufferId)
      && !anySufferBlocked(prompt, payload.sufferId, optionContext(actor, flags.executorOpts))
      ? { pickKind: "any", sufferId: payload.sufferId }
      : null;
  }
  if (payload.pickKind === "clear") {
    return prompt.kind === "any" && clearTracksOf(prompt).some(t => t.id === payload.trackId)
      ? { pickKind: "clear", trackId: payload.trackId }
      : null;
  }
  if (payload.pickKind === "enum" && prompt.kind !== "any") {
    const raw    = payload.optionIndex;
    const i      = raw === null || raw === undefined || raw === "" ? NaN : Number(raw);
    const option = Number.isInteger(i) ? prompt.options?.[i] : null;
    const picked = Array.isArray(flags.pickedIndices) ? flags.pickedIndices : [];
    return option && isOptionAvailable(option, optionContext(actor, flags.executorOpts)) && !picked.includes(i)
      ? { pickKind: "enum", optionIndex: String(i) }
      : null;
  }
  return null;
}

async function handleSufferPick(message, dataset) {
  const f = message?.flags?.[MODULE_ID] ?? {};
  const prompt = f.sufferPrompt;
  if (!f.sufferCard || f.resolved || !prompt) return { applied: false, reason: "already-resolved" };
  // The card always carries its PC: never the world's first PC in its place
  // (issue #336 Y20 — applySufferPickFromRelay answers a gone one first).
  const actor = cardActor(f);
  if (!actor) {
    console.warn(`${MODULE_ID} | sufferCard: no actor to apply suffer against`);
    return { applied: false, reason: "no-actor" };
  }
  const executorOpts = f.executorOpts ?? {};

  // Build the selection from the clicked button. anyChoice is supplied
  // defensively so an enumerated option that is itself a nested "any" sub-prompt
  // resolves rather than emitting needs-any.
  let selection, idx = null;
  if (dataset.pickKind === "clear") {
    selection = { clearTrackId: dataset.trackId };
  } else if (dataset.pickKind === "any") {
    // Withstand Damage with one vehicle that could take it, a support
    // vehicle (no command vehicle): that one, by its id — the executor's
    // default is the command vehicle (issue #364 ANY-SUFFER-SUPPORT-VEHICLE).
    const vehicles = dataset.sufferId === "withstand_damage" ? vehicleChoicesOf(actor, executorOpts).vehicleChoices : [];
    selection = { anyChoice: dataset.sufferId, ...(vehicles.length === 1 && vehicles[0].itemId ? { itemId: vehicles[0].itemId } : {}) };
  } else {
    idx = Number(dataset.optionIndex);
    selection = { optionIndices: [idx], anyChoice: null };
  }

  const calls = resolveSufferSelection(prompt, selection);
  // A nested "any" sub-prompt (e.g. set_a_course's "One suffer move (-2)"):
  // a fresh B1 picker card follows rather than a default being applied. An
  // option the player sizes (amountPick — Forsake Your Vow's Endure Stress,
  // issue #330 D7) is followed by its minor / serious / major card.
  const needsAny    = calls.find(c => c.kind === "needs-any");
  const needsAmount = calls.find(c => c.kind === "needs-amount");
  // Companion Takes a Hit with several companions and none named on the card
  // asks which: the executor hits none, and the card closed with the cost
  // unpaid — "apply it on the sheet" (issue #362 AC28).
  const pickCtx       = optionContext(actor, executorOpts);
  const whichCompanion = dataset.pickKind === "any" && dataset.sufferId === "companion_takes_a_hit"
    && !pickCtx.companionTarget && pickCtx.companionCount > 1
    ? whichCompanionPrompt(actor, prompt.amount ?? 1) : null;
  // Withstand Damage with several vehicles that could take it and none named
  // on the card asks which (issue #364 ANY-SUFFER-SUPPORT-VEHICLE).
  const whichVehicle = dataset.pickKind === "any" && dataset.sufferId === "withstand_damage" && pickCtx.vehicleChoices.length > 1
    ? whichVehiclePrompt(pickCtx.vehicleChoices, prompt.amount ?? 1) : null;
  const followUpPrompt = needsAny
    ? { kind: "any", amount: needsAny.amount, count: needsAny.count }
    : (needsAmount ? amountPickPrompt(needsAmount.sufferId, needsAmount.amounts) : (whichCompanion ?? whichVehicle));

  // Multi-select: accumulate picks until the cap is reached, then resolve.
  // An "any" prompt of `count` > 1 takes one suffer move per pick (issue
  // #325 W15); the same move twice only when it is picked twice.
  const cap      = sufferMultiCap(prompt);
  const multiAny = prompt.kind === "any" && cap > 1;
  const multi    = (prompt.kind === "enumerated" && cap > 1 && idx != null) || multiAny;
  const madeAny  = multiAny ? [...(Array.isArray(f.pickedSuffers) ? f.pickedSuffers : []), dataset.sufferId] : [];
  const picked   = multi && !multiAny ? [...(Array.isArray(f.pickedIndices) ? f.pickedIndices : []), idx] : null;
  const done     = !multi || (multiAny ? madeAny.length : picked.length) >= cap;
  const notes  = Array.isArray(f.notApplied) ? f.notApplied : [];
  const ctx    = optionContext(actor, executorOpts);
  const doneText = needsAny ? "Suffer move chosen — resolve it on the follow-up card."
    : needsAmount ? `${labelForSuffer(needsAmount.sufferId)} chosen — choose how much on the follow-up card.`
    : whichCompanion ? "Companion Takes a Hit chosen — choose which companion on the follow-up card."
    : whichVehicle ? "Withstand Damage chosen — choose which vehicle on the follow-up card."
    : multi ? "Applied your selections."
    : `Applied: ${summarizeSufferCalls(calls)}`;

  // The pick is claimed — the card resolved, or this option marked picked —
  // before any effect runs (issue #309 N07). The stamp used to follow the
  // effects, its refusal swallowed: the card stayed live and a second press
  // applied the same cost again. A refused claim applies nothing and the
  // buttons re-arm (relayCardAction).
  const claim = done
    ? { [`flags.${MODULE_ID}.resolved`]: true, content: renderResolvedCard(withNotApplied(doneText, notes)) }
    : { content: renderSufferCard(prompt, actor, picked ?? [], ctx, notes, madeAny) };
  if (multi && !multiAny) claim[`flags.${MODULE_ID}.pickedIndices`] = picked;
  if (multiAny) claim[`flags.${MODULE_ID}.pickedSuffers`] = madeAny;
  // The option a single pick resolved the card by. A card that offers a price
  // beside another way (Sojourn's miss: the vow, or "No relief") is resolved
  // by either, and a narration written after the pick must be told which: it
  // was told the price was "what this miss costs" when the vow was picked
  // (resultUpgrade.js priceChoiceStatus — issue #364
  // SOJOURN-MISS-PRICE-NARRATED-BEFORE-CHOICE). Cleared when the card re-opens.
  if (done && !multi && idx != null) claim[`flags.${MODULE_ID}.chosenIndex`] = idx;
  // Picked after its result was narrated (the free-flow case: the card posts
  // after the narration): the next narration that is a beat of play tells the
  // cost, once (overhaul 4, D10 — CHOSEN-COST-NEVER-TOLD: two Endure Stress
  // costs, spirit 5 → 1, were chosen after their narration and never told).
  if (done && narratedAlready(f.resolutionId)) claim[`flags.${MODULE_ID}.pickedAfterNarration`] = true;
  try {
    await message.update(claim);
  } catch (err) {
    console.warn(`${MODULE_ID} | sufferCard: card ${message.id} could not be claimed — nothing applied:`, err?.message ?? err);
    return { applied: false, reason: "claim-refused" };
  }
  // The consequence is chosen: its move's Burn Momentum / Improve Result close
  // (resultUpgrade.js consequenceChosen) — once the choice stands.
  const closeUpgrades = () => (f.resolutionId && f.upgraded !== true ? closeUpgradesForChoice(f.resolutionId) : null);

  if (followUpPrompt) {
    const followUp = await postSufferChoiceCard({
      sufferPrompt: followUpPrompt,
      actor, executorOpts, moveId: f.moveId,
    });
    if (followUp) {
      await closeUpgrades();
      return { applied: true };
    }
    // No picker to make the choice on: nothing was applied, so the card
    // re-opens for the pick to be made again.
    await message.update({
      [`flags.${MODULE_ID}.resolved`]: false,
      [`flags.${MODULE_ID}.chosenIndex`]: null,
      ...(multi ? { [`flags.${MODULE_ID}.pickedIndices`]: f.pickedIndices ?? [] } : {}),
      content: renderSufferCard(prompt, actor, f.pickedIndices ?? [], ctx, notes),
    }).catch(err => console.warn(`${MODULE_ID} | sufferCard: card ${message.id} could not re-open:`, err?.message ?? err));
    return { applied: false, reason: "no-follow-up" };
  }

  const closed = await closeUpgrades();
  // Sojourn's "Community needs help" is answered on a card of its own — a vow
  // sworn on it answers the trouble the miss tells — so that card waits for
  // the narration of the held miss this pick kept: posted at once, the vow
  // could be sworn and told before the miss was, the oath before the trouble
  // it answers (issue #364 SOJOURN-OATH-NARRATED-BEFORE-MISS). A miss that was
  // not held has nothing to wait for; any other pick applies at once. A keep
  // of that miss already being told — its roller's next line kept it, so
  // this pick kept nothing — is waited for the same way (issue #364
  // SOJOURN-NEED-CARD-DURING-OTHER-KEEP).
  if (answeredOnItsOwnCard(calls)) {
    if (closed?.keeping) await closed.keeping;
    await resultUpgradeSettled(moveCardFor(f.resolutionId ?? null)?.id ?? null);
  }
  // The card's id goes with the calls: a resist roll it owes is posted as a
  // forced move that names this card, so a roll that is then not made
  // re-opens it (cardActions.js releaseSourceCard — issue #347 AB06).
  // `recordRes`: the move this pick pays for, as the session record groups
  // its sheet changes (issue #382) — a key of the record's alone; and
  // `recordMove`, that move's id, for the `by` of a track it marks (D12,
  // RECORD-BY-GAPS).
  const results = await runSufferResolution(calls, actor, { ...executorOpts, sufferCardId: message.id ?? null, recordRes: f.resolutionId ?? null,
    recordMove: typeof f.moveId === "string" && f.moveId ? f.moveId : null });
  // A resist roll whose post the world refused rolled nothing: the card is
  // handed back, and its move's Burn / Improve with it, as when a posted roll
  // is then not made (cardActions.js releaseSourceCard, issue #347 AB06). It
  // stayed resolved — "Not applied: … post-failed" — and the owed roll could
  // be made from no card (issue #362 AC60).
  if (calls.length && calls.every(c => c.kind === "resist") && results.some(r => r?.kind === "resist" && r.reason === "post-failed")) {
    const reopened = await reopenSufferCard(message, { note: RESIST_UNPOSTED_NOTE });
    if (reopened && f.resolutionId && f.upgraded !== true) await reopenUpgradesForUndoneChoice(f.resolutionId);
    return { applied: false, reason: "post-failed" };
  }
  // The community's need (Sojourn's miss) is answered on a card of its own:
  // one the world refused leaves nothing to answer it on, so the pick is
  // handed back, as a resist roll's refused post hands its card back (issue
  // #364 SOJOURN-VOW-OPTION-REMINDER-ONLY).
  if (!multi && calls.length === 1 && calls[0].kind === "route" && results[0]?.ok === false && results[0].reason === "post-failed") {
    const reopened = await reopenSufferCard(message, { note: NEED_UNPOSTED_NOTE });
    if (reopened && f.resolutionId && f.upgraded !== true) await reopenUpgradesForUndoneChoice(f.resolutionId);
    return { applied: false, reason: "post-failed" };
  }
  // A single pick that found nothing to suffer it — the companion or the
  // vehicle gone since the card was drawn — paid nothing: the card stays the
  // cost's, open for another pick (issue #362 AC28), and its move's Burn /
  // Improve with it.
  // A resist card whose vehicle or companion is gone owes no roll: it
  // resolves, saying so (below).
  if (!multi && !prompt.resist && results.length && results.every(r => r?.ok === false && NO_TARGET.has(r.reason))) {
    const why = notAppliedLines(calls, results).join("; ");
    const reopened = await reopenSufferCard(message, { note: `Not applied: ${why}. Choose another.` });
    if (reopened && f.resolutionId && f.upgraded !== true) await reopenUpgradesForUndoneChoice(f.resolutionId);
    return { applied: false, reason: "no-target" };
  }
  const missed  = notAppliedLines(calls, results);
  // A loss past a vehicle's or companion's 0 was taken as momentum: the
  // resolved card says so, not the "-1" nothing took (issue #345 AA15).
  const pastZero = done && !multi && results.some(r => r?.momentumLoss);
  if (missed.length || pastZero) {
    // The card says what did not land; a write the world refused goes to the
    // GMs, with a Retry.
    const update = done
      ? { content: renderResolvedCard(multi ? withNotApplied(doneText, [...notes, ...missed]) : summarizeSufferResults(calls, results)) }
      : { [`flags.${MODULE_ID}.notApplied`]: [...notes, ...missed], content: renderSufferCard(prompt, actor, picked ?? [], ctx, [...notes, ...missed], madeAny) };
    await message.update(update).catch(err =>
      console.warn(`${MODULE_ID} | sufferCard: card ${message.id} note failed:`, err?.message ?? err));
    if (missed.length) await reportRefusedCalls(actor, calls, results, executorOpts);
  }
  return { applied: true };
}

/**
 * Whether a pick's calls are answered on a card of their own: one route call
 * that resolves its move as another outcome (Sojourn's "Community needs help"
 * — `resolvesAs`, sufferDialog.js; its executor posts the community's need
 * card, sojournNeed.js).
 *
 * @param {Array<Object>} calls — resolveSufferSelection's
 * @returns {boolean}
 */
function answeredOnItsOwnCard(calls) {
  return calls.length === 1 && calls[0]?.kind === "route" && calls[0].resolvesAs === "strong_hit";
}

// What a resist card handed back after the world refused its roll's post says
// (issue #362 AC60) — on its content only: the next press re-renders it.
const RESIST_UNPOSTED_NOTE = "The roll could not be posted — the world did not save it. Press it again.";

// What a choice card says when the card its pick is answered on (Sojourn's
// community's need — sojournNeed.js) could not be posted. Content only, as above.
const NEED_UNPOSTED_NOTE = "The card to answer it on could not be posted — the world did not save it. Press it again.";

/**
 * The costs still owed: every cost card in the chat nobody has answered —
 * live, not retired by an upgraded result, not removed by the X-Card. The
 * card does not hold play for its answer (see the top of this file), so a
 * cost can be typed past and left; End a Session names what is owed before a
 * session closes on it (issue #374 A10 — a live test run ended two sessions
 * with two weak hits' costs unpaid, and nothing had said so).
 *
 * A cost card is one that asks for a choice: it carries its `sufferPrompt`
 * (postSufferChoiceCard — a weak hit's cost, the at-0 choice, the picker of a
 * loss redirected). `sufferCard` alone is not enough: the cards that REPORT a
 * cost applied carry it too (sufferExecutor.js postSufferCard — "Endure Harm:
 * -1 health"), with no prompt and nothing to answer, and counted, a paid
 * price read as a cost owed.
 *
 * @returns {Array<{ messageId: string|null, actorId: string|null, actorName: string, moveId: string|null, moveName: string }>}
 */
export function costsLeftOwed() {
  const messages = globalThis.game?.messages?.contents ?? [];
  const owed = [];
  for (const message of messages) {
    const f = message?.flags?.[MODULE_ID];
    if (f?.sufferCard !== true || !f.sufferPrompt || f.resolved === true || f.xCarded === true) continue;
    const moveId = typeof f.moveId === "string" && f.moveId ? f.moveId : null;
    owed.push({
      messageId: message.id ?? null,
      actorId:   f.actorId ?? null,
      actorName: String(getActor(f.actorId)?.name ?? "").trim() || "Someone",
      moveId,
      moveName:  moveId ? moveDisplayName(moveId) : "a cost to choose",
    });
  }
  return owed;
}

/**
 * One plain sentence naming the costs still owed, by character and move —
 * "2 costs are still owed — Mira Kestrel: Face Danger ×2. Each waits on its
 * card in the chat." '' when nothing is owed.
 *
 * @param {ReturnType<typeof costsLeftOwed>} [owed]
 * @returns {string}
 */
export function costsOwedSentence(owed = costsLeftOwed()) {
  if (!owed.length) return "";
  const byActor = new Map();
  for (const o of owed) {
    const moves = byActor.get(o.actorName) ?? new Map();
    moves.set(o.moveName, (moves.get(o.moveName) ?? 0) + 1);
    byActor.set(o.actorName, moves);
  }
  const who = [...byActor].map(([name, moves]) =>
    `${name}: ${[...moves].map(([move, n]) => (n > 1 ? `${move} ×${n}` : move)).join(", ")}`).join("; ");
  const count = owed.length === 1 ? "1 cost is still owed" : `${owed.length} costs are still owed`;
  return `${count} — ${who}. ${owed.length === 1 ? "It waits" : "Each waits"} on its card in the chat.`;
}

/**
 * Re-open a suffer choice card — not resolved, not superseded, its buttons
 * rendered again with the picks it already has — when its pick posted a roll
 * that was then not made: the resist roll a harm or stress at 0 owes
 * (sufferDialog.js "resist"), whose confirm was closed or whose start or
 * reading failed (cardActions.js releaseSourceCard), or whose post the world
 * refused (handleSufferPick, issue #362 AC60), or when the waypoint
 * alternative that retired it was not rolled. The pick was claimed
 * (`resolved`, "Applied: … rolled to resist") before the roll was posted, so
 * the card said the roll was made and its button was gone for good (issue
 * #347 AB06). Runs on the canonical GM (the move pipeline's client). A card
 * whose character is gone, or one live already, stays as it is.
 *
 * @param {string|ChatMessage} messageOrId
 * @param {{ note?: string|null }} [opts] — a line the re-opened card shows
 *   (its content only, never its flags: the next press re-renders it)
 * @returns {Promise<boolean>} whether the card is open again
 */
export async function reopenSufferCard(messageOrId, { note = null } = {}) {
  const message = typeof messageOrId === "string"
    ? (globalThis.game?.messages?.get?.(messageOrId) ?? null)
    : (messageOrId ?? null);
  const f = message?.flags?.[MODULE_ID] ?? {};
  const prompt = f.sufferPrompt;
  // Live already — not resolved and not retired — there is nothing to re-open.
  if (!f.sufferCard || !prompt || (!f.resolved && !f.superseded)) return false;
  const actor = cardActor(f);
  if (!actor) return false;
  const picked  = Array.isArray(f.pickedIndices) ? f.pickedIndices : [];
  const madeAny = Array.isArray(f.pickedSuffers) ? f.pickedSuffers : [];
  const notes   = Array.isArray(f.notApplied) ? f.notApplied : [];
  const shown   = typeof note === "string" && note ? { ...prompt, hint: [note, prompt.hint].filter(Boolean).join(" ") } : prompt;
  try {
    await message.update({
      [`flags.${MODULE_ID}.resolved`]:   false,
      [`flags.${MODULE_ID}.superseded`]: false,
      [`flags.${MODULE_ID}.retiredBy`]:  null,
      // The pick that resolved it is undone with it (handleSufferPick).
      [`flags.${MODULE_ID}.chosenIndex`]: null,
      content: renderSufferCard(shown, actor, picked, optionContext(actor, f.executorOpts ?? {}), notes, madeAny),
    });
    return true;
  } catch (err) {
    console.warn(`${MODULE_ID} | sufferCard: card ${message?.id ?? "?"} could not re-open:`, err?.message ?? err);
    return false;
  }
}

/**
 * A pick's writes the world refused, on the GMs' payoff failure card — each
 * a `suffer` step its Retry applies once (index.js runPayoffStep). Claimed
 * before its effects, the pick cannot be pressed again (issue #309 N07).
 */
async function reportRefusedCalls(actor, calls, results, executorOpts) {
  const failures = calls.flatMap((call, i) => {
    const r = results[i];
    // The Retry applies what was refused: a call's second write alone when
    // its meter landed (`retryCall` — SUFFER-RETRY-WHOLE-AFTER-METER: the
    // whole call's Retry took the meter again).
    const owed = r?.retryCall ?? call;
    return r?.ok === false && r.reason === "refused" && isRetryableSufferCall(owed)
      ? [{ step: "suffer", call: owed, opts: executorOpts, reason: "refused", error: r.error ?? null }]
      : [];
  });
  if (!failures.length) return;
  try {
    const { postPayoffFailureCard } = await import("../index.js");
    await postPayoffFailureCard({ source: "suffer", actorId: actor?.id ?? null, failures });
  } catch (err) {
    console.warn(`${MODULE_ID} | sufferCard: failure card failed:`, err?.message ?? err);
  }
}
