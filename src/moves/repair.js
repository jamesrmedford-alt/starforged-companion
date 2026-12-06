/**
 * STARFORGED COMPANION
 * src/moves/repair.js
 *
 * Vehicle Repair point-spend dialog per play kit p. 7.
 *
 * Repair earns points per situation × outcome:
 *   At a facility: 5 (strong) / 3 (weak)
 *   In the field:  3 (strong) / 1 (weak)
 *   Under fire:    2 (strong) / 0 (weak)
 *
 * Optionally trade -1 supply for +1 extra point (max 3).
 *
 * Spend table:
 *   Clear battered impact on vehicle:        2 points
 *   Fix one broken module:                   2 points
 *   Take +1 integrity on a vehicle:          1 point
 *   Take +1 health for a mechanical comp.:   1 point
 *   Repair any other device:                 3 points
 *   Repair any other device with complication: 2 points
 *
 * This module is the follow-up affordance to the normal Repair move:
 * once a player has rolled Repair and seen the result, they invoke
 * `!repair` to allocate points. The integrity / battered spends mutate the
 * command vehicle through src/entities/ship.js — battered is read from the
 * canonical native system.debility.battered (isShipBattered) and cleared on
 * both stores (clearBattered); integrity lives on the ship flag record
 * (repairIntegrity clamps to integrityMax); the supply trade debits
 * the repairing player's PC — Sacrifice Resources, so its last supply
 * marks unprepared (sufferExecutor.js markUnprepared), and an unprepared PC
 * has no supply to trade (a loss of resources while unprepared goes to
 * another suffer move — sufferExecutor.js isUnprepared). Companion health,
 * "broken module" and "other device" rows record the spend on the chat card
 * only (no schema yet).
 *
 * Multiplayer: the dialog runs on the typing player's client (`!repair` is
 * routed to its author), but ship / other-actor writes need GM authority,
 * so Apply relays the allocation to the canonical GM via
 * requestGmAction("repair.apply") — applyRepairSpends is that handler, and
 * the card it posts reports what actually landed.
 */

import { applyMeterChanges, getActor, readCharacterSnapshot, invalidateActorCache } from "../character/actorBridge.js";
import { getCommandVehicleActorId, getShip, clearBattered, repairIntegrity, isShipBattered } from "../entities/ship.js";
import { requestGmAction }         from "../multiplayer/gmRelay.js";
import { resolveSpeakerActorId }   from "../multiplayer/speaker.js";
import { requesterOwnsActor }      from "./burnMomentum.js";
import { markUnprepared, crewUnpreparedNote, isUnprepared } from "./sufferExecutor.js";

const MODULE_ID = "starforged-companion";

// Earned-points matrix: [situation][outcome]
const POINTS_TABLE = {
  facility:   { strong: 5, weak: 3 },
  field:      { strong: 3, weak: 1 },
  under_fire: { strong: 2, weak: 0 },
};

// Cost per spend kind.
const SPEND_COST = {
  clear_battered:   2,
  fix_module:       2,
  integrity:        1,
  companion_health: 1,
  other_device:     3,
  other_device_cx:  2,
};

// Max allocations per spend kind (the dialog's input bounds; re-enforced on
// the GM when the relayed allocation is applied).
const SPEND_MAX = {
  integrity:        6,
  clear_battered:   1,
  companion_health: 5,
  fix_module:       4,
  other_device:     4,
  other_device_cx:  4,
};

const MAX_EXTRA = 3;


// ─────────────────────────────────────────────────────────────────────────────
// Chat command dispatch
// ─────────────────────────────────────────────────────────────────────────────

export function isRepairCommand(message) {
  const text = message.content?.trim() ?? "";
  if (message.flags?.[MODULE_ID]?.repairCard) return false;
  return /^!repair(\s|$)/i.test(text);
}

export async function handleRepairCommand(message) {
  return openRepairDialog(message);
}

/**
 * The PC whose supply pays for Sacrifice Resources — the repairing player's
 * own character. Runs on the authoring client, so `game.user` IS the player
 * who typed `!repair`: honour a selected PC token (message.speaker), then the
 * user's bound character, then a PC they own (src/multiplayer/speaker.js).
 * Falls back to the campaign's first PC only when none of those resolve.
 *
 * @param {ChatMessage|Object|null} message the `!repair` message, if any
 * @returns {string|null} Actor id
 */
export function resolveRepairActorId(message = null) {
  let campaignState = null;
  try { campaignState = game.settings.get(MODULE_ID, "campaignState") ?? null; }
  catch (err) { console.debug?.(`${MODULE_ID} | repair: campaignState read failed:`, err?.message ?? err); }
  return resolveSpeakerActorId(
    { speaker: message?.speaker ?? null, author: game.user ?? null },
    campaignState,
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// Dialog
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The repair dialog. Opened by `!repair`, or by a Repair card's "🔧 Spend
 * repair points" (index.js wireRepairSpendButton), which passes the roll's
 * outcome to start from and the card to stamp once its points are spent
 * (issue #389 #5, REPAIR-POINTS-UNREACHABLE).
 *
 * @param {ChatMessage|Object|null} [message] — the `!repair` message, or the Repair card
 * @param {{ outcome?: "strong"|"weak"|null, sourceMessageId?: string|null }} [opts]
 */
export async function openRepairDialog(message = null, { outcome = null, sourceMessageId = null } = {}) {
  const { DialogV2 } = foundry.applications.api;

  // The trade is Sacrifice Resources: an unprepared PC has no supply to give
  // for points ("when you suffer a loss of resources while unprepared, …
  // apply the cost to a different suffer move"), so the field is greyed and
  // says why (REPAIR-TRADE-WHILE-UNPREPARED; the impact is the key — issue
  // #338 D3). Apply and the GM re-check it.
  const repairerId = resolveRepairActorId(message);
  const repairer   = repairerId ? getActor(repairerId) : null;
  const noTrade    = repairer && isUnprepared(repairer) ? unpreparedTradeReason(repairer.name) : null;

  const content = `
    <form class="sf-repair-form">
      <p class="hint">Allocate Repair points per play kit p. 7. Points are
      earned by situation × outcome (see below); each spend has a fixed cost.</p>

      <fieldset>
        <legend>Roll context</legend>
        <label>
          <span>Situation</span>
          <select name="situation">
            <option value="facility">At a facility (5 / 3)</option>
            <option value="field" selected>In the field (3 / 1)</option>
            <option value="under_fire">Under fire (2 / 0)</option>
          </select>
        </label>
        <label>
          <span>Outcome</span>
          <select name="outcome">
            <option value="strong"${outcome === "weak" ? "" : " selected"}>Strong hit</option>
            <option value="weak"${outcome === "weak" ? " selected" : ""}>Weak hit</option>
          </select>
        </label>
        <label>
          <span>Extra points from Sacrifice Resources (−1 supply each, max 3)</span>
          <input type="number" name="extra" min="0" max="3" step="1" value="0"${noTrade ? " disabled" : ""}>
        </label>
        ${noTrade ? `<p class="hint">Unavailable: ${escapeHtml(noTrade)}.</p>` : ""}
      </fieldset>

      <fieldset>
        <legend>Spends</legend>
        ${spendRow("integrity",        "+1 integrity on the command vehicle")}
        ${spendRow("clear_battered",   "Clear battered impact on the command vehicle")}
        ${spendRow("companion_health", "+1 health on a mechanical companion")}
        ${spendRow("fix_module",       "Fix one broken module (recorded only)")}
        ${spendRow("other_device",     "Repair any other device (recorded only)")}
        ${spendRow("other_device_cx",  "Repair other device with complication (recorded only)")}
      </fieldset>

      <p class="hint"><em>Points budget will be validated on Apply.</em></p>
    </form>
  `;

  await DialogV2.prompt({
    window:  { title: "Vehicle Repair — Allocate Points" },
    content,
    ok: {
      label:    "Apply",
      callback: async (_event, button) => {
        const form = button.form;
        if (!form) return;

        const spends = {};
        for (const kind of Object.keys(SPEND_COST)) {
          spends[kind] = intVal(form, `input[name="${kind}"]`);
        }
        const alloc = normaliseAllocation({
          situation: form.querySelector('select[name="situation"]')?.value,
          outcome:   form.querySelector('select[name="outcome"]')?.value,
          extra:     intVal(form, 'input[name="extra"]'),
          spends,
        });
        if (!alloc.ok) {
          ui.notifications?.warn(`Repair: ${alloc.reason}`);
          return;
        }

        const actorId = alloc.extra > 0 ? resolveRepairActorId(message) : null;
        // Traded points need the supply to pay for them (the GM re-checks):
        // say so here rather than relay a repair that cannot be paid — and an
        // unprepared PC has none to trade, whatever the meter reads.
        const payer = actorId ? getActor(actorId) : null;
        if (payer && isUnprepared(payer)) {
          ui.notifications?.warn(`Repair: ${unpreparedTradeReason(payer.name)}. Apply without the trade.`);
          return;
        }
        const supply = payer ? currentSupply(payer) : null;
        if (supply !== null && supply < alloc.extra) {
          ui.notifications?.warn(`Repair: only ${supply} supply to trade — the ${alloc.extra} extra points need ${alloc.extra}.`);
          return;
        }
        await requestGmAction("repair.apply", {
          situation: alloc.situation,
          outcome:   alloc.outcome,
          earned:    alloc.earned,
          extra:     alloc.extra,
          spends:    alloc.spends,
          actorId,
          ...(typeof sourceMessageId === "string" && sourceMessageId ? { sourceMessageId } : {}),
        });
      },
    },
  });
}


// ─────────────────────────────────────────────────────────────────────────────
// Spend application
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validate and normalise a Repair allocation. Shared by the dialog (to warn
 * the player before sending) and the GM-side handler (which never trusts a
 * relayed payload): clamps every count to its bounds, re-derives the earned
 * points from the table, and rejects an over-budget allocation.
 *
 * @param {{ situation, outcome, extra, spends }} raw
 * @returns {{ ok: true, situation, outcome, extra, spends, earned, totalCost }
 *          | { ok: false, reason: string }}
 */
export function normaliseAllocation({ situation, outcome, extra, spends } = {}) {
  const base = POINTS_TABLE[situation]?.[outcome];
  if (base === undefined) {
    return { ok: false, reason: `unknown situation/outcome "${situation}" / "${outcome}".` };
  }
  const extraN = clamp(toInt(extra), 0, MAX_EXTRA);
  const clean  = {};
  let totalCost = 0;
  for (const kind of Object.keys(SPEND_COST)) {
    const n = clamp(toInt(spends?.[kind]), 0, SPEND_MAX[kind]);
    clean[kind] = n;
    totalCost  += n * SPEND_COST[kind];
  }
  const earned = base + extraN;
  if (totalCost > earned) {
    return {
      ok: false,
      reason: `${totalCost} points allocated but only ${earned} earned (${base} from situation + ${extraN} traded). Reduce spends or earn more supply.`,
    };
  }
  return { ok: true, situation, outcome, extra: extraN, spends: clean, earned, totalCost };
}

/**
 * gmRelay handler for "repair.apply" — runs on the canonical GM (locally when
 * the GM typed `!repair`, via the socket relay otherwise). Applies every
 * spend to its canonical store and posts the Repair card describing what
 * actually landed — never what was merely allocated.
 *
 * Order matters: battered is cleared BEFORE integrity, because a battered
 * vehicle cannot gain integrity (repairIntegrity refuses).
 *
 * A press that spends nothing leaves the roll's points unspent (bug audit 15,
 * AD15 REPAIR-ZERO-SPEND-BURNS-POINTS): nothing allocated, or only
 * command-vehicle spends none of which could land (integrity on a battered
 * ship, battered cleared on one that is not, no command vehicle). The card
 * says so, the roll's card keeps its button, and no choice is recorded.
 *
 * @param {{ situation, outcome, earned, extra, spends, actorId, sourceMessageId? }} payload
 * @param {{ requester?: User|null, requesterIsGM?: boolean }} [ctx]
 * @returns {Promise<{ applied: boolean, reason?: "rejected"|"unpaid"|"nothing" }>} — nothing applied: no choice is recorded
 */
export async function applyRepairSpends(payload = {}, ctx = {}) {
  const alloc = normaliseAllocation(payload);
  if (!alloc.ok) {
    console.warn(`${MODULE_ID} | repair: rejected relayed allocation — ${alloc.reason}`);
    return { applied: false, reason: "rejected" };
  }
  const { extra, spends } = alloc;
  const actions = [];
  // What the press spent: a trade paid, a repair that landed, or a spend the
  // card records for the table to apply by hand.
  let spent = 0;

  // A press that allocates no spend spends nothing — and pays for no trade:
  // the supply would buy points this press leaves unspent (bug audit 15, AD15).
  if (!Object.values(spends).some(n => n > 0)) {
    await postRepairCard(alloc, ["Nothing was spent — the repair points are still there to spend."]);
    return { applied: false, reason: "nothing" };
  }

  // 1. Sacrifice Resources — debit the repairing player's PC (payload.actorId,
  //    resolved on their own client), never the GM's game.user.character.
  //    The traded points exist only once their supply is paid, so the payment
  //    settles before any repair lands: a missing payer, another player's PC,
  //    an unprepared payer, too little supply or a failed debit repairs
  //    nothing (issue #300 F04 — the full allocation used to apply with a
  //    warning on the card).
  if (extra > 0) {
    const payment = await paySupplyTrade(payload.actorId, extra, ctx);
    if (!payment.paid) {
      await postRepairCard(alloc, [payment.line, payment.retry ?? "No repairs were applied — Repair again with a trade the supply covers."]);
      return { applied: false, reason: "unpaid" };
    }
    actions.push(payment.line);
    spent += 1;   // supply is paid: the points it bought are this press's
  }

  // 2 + 3. Command-vehicle spends — through the canonical ship record.
  if (spends.clear_battered > 0 || spends.integrity > 0) {
    const vehicle = await applyVehicleSpends(spends);
    actions.push(...vehicle.lines);
    spent += vehicle.landed;
  }

  // 4. Companion +health. We don't have a picker; surface the spend
  //    as advisory so the player can manually apply via the Companion
  //    asset's track. Future enhancement: enumerate companions and let
  //    the player pick.
  spent += spends.companion_health + spends.fix_module + spends.other_device + spends.other_device_cx;
  if (spends.companion_health > 0) {
    actions.push(`+${spends.companion_health} health on a mechanical companion (apply manually via the Companion asset's track).`);
  }

  // 5. Modules / other devices — no schema; record only.
  if (spends.fix_module > 0) {
    actions.push(`Fixed ${spends.fix_module} broken module${spends.fix_module === 1 ? "" : "s"} (recorded only — no module schema yet).`);
  }
  if (spends.other_device > 0) {
    actions.push(`Repaired ${spends.other_device} other device${spends.other_device === 1 ? "" : "s"} (clean repair, recorded only).`);
  }
  if (spends.other_device_cx > 0) {
    actions.push(`Repaired ${spends.other_device_cx} other device${spends.other_device_cx === 1 ? "" : "s"} with complication (recorded only).`);
  }

  if (spent === 0) {
    actions.push("Nothing was spent — the repair points are still there to spend.");
    await postRepairCard(alloc, actions);
    return { applied: false, reason: "nothing" };
  }
  await postRepairCard(alloc, actions);
  // The roll's points are spent: its card's button says so, and is spent
  // once (issue #389 #5). Bookkeeping — a refused stamp is warned, not fatal.
  await stampRepairSpent(payload.sourceMessageId);
  // Spent: the relay records the press as a choice on the Repair's card
  // (gmRelay.js recordChoice), and the record tells the move's points spent
  // (read.js, phrasing.js — issue #407, REPAIR-SPENT-TOLD-UNSPENT).
  return { applied: true };
}

/** Mark the Repair card whose points were just spent (its "🔧 Spend repair points"). */
async function stampRepairSpent(messageId) {
  if (typeof messageId !== "string" || !messageId) return;
  const card = game.messages?.get?.(messageId);
  if (!card?.flags?.[MODULE_ID]?.repairPoints || typeof card.update !== "function") return;
  await card.update({ [`flags.${MODULE_ID}.repairSpent`]: true }).catch(err =>
    console.warn(`${MODULE_ID} | repair: the card's spent stamp was refused:`, err?.message ?? err));
}

/** The Repair card — what actually happened, never what was merely allocated. */
async function postRepairCard({ situation, outcome, totalCost, earned }, actions) {
  const lines = [
    `<strong>Repair</strong> — ${situation.replace("_", " ")} / ${outcome} hit · ${totalCost} of ${earned} points allocated`,
    `<ul>${actions.map(a => `<li>${a}</li>`).join("")}</ul>`,
  ];
  await ChatMessage.create({
    content: `<div class="sf-repair-card">${lines.join("")}</div>`,
    flags:   { [MODULE_ID]: { repairCard: true } },
  });
}

/** A PC's supply as the sheet holds it now (the snapshot cache dropped first). */
function currentSupply(actor) {
  if (!actor) return null;
  invalidateActorCache(actor.id);
  return readCharacterSnapshot(actor)?.meters?.supply ?? 0;
}

/**
 * Why an unprepared PC cannot trade: the trade is Sacrifice Resources, and
 * "when you suffer a loss of resources while unprepared, … apply the cost to
 * a different suffer move" — there is no supply to give for points.
 *
 * @param {string} name — the PC's name (plain text)
 * @returns {string} plain text
 */
function unpreparedTradeReason(name) {
  return `${name} is unprepared — a loss of resources goes to another suffer move, so there is no supply to trade for points`;
}

/**
 * Pay `extra` supply from the repairing PC, in full or not at all. Permission
 * is the REQUESTER's (ctx), not this GM client's: a player may only spend
 * their own PC's supply. An unprepared PC pays nothing: a loss of resources
 * while unprepared goes to another suffer move, at any supply (issue #338 D3's
 * rule — REPAIR-TRADE-WHILE-UNPREPARED).
 *
 * @returns {Promise<{ paid: boolean, line: string, retry?: string }>} whether
 *   the whole trade was paid, the card line describing what happened, and —
 *   when it was not paid and a retry with less supply would not help — what
 *   to do instead
 */
async function paySupplyTrade(actorId, extra, ctx) {
  const pts   = `${extra} repair point${extra === 1 ? "" : "s"}`;
  const actor = actorId ? getActor(actorId) : null;
  if (!actor) {
    console.warn(`${MODULE_ID} | repair: no character resolved to pay ${extra} supply (actorId=${actorId ?? "none"}).`);
    return { paid: false, line: `<em>No character found to pay ${extra} supply for +${pts}.</em>` };
  }
  const name = escapeHtml(actor.name);
  if (!requesterOwnsActor(actor, ctx)) {
    console.warn(`${MODULE_ID} | repair: requester ${ctx?.requesterId ?? "unknown"} does not own ${actor.name}; supply not debited.`);
    return { paid: false, line: `<em>${name}'s supply was not debited (not your character).</em>` };
  }
  if (isUnprepared(actor)) {
    return {
      paid:  false,
      line:  `<strong>${name}</strong> is <strong>unprepared</strong> — a loss of resources goes to another suffer move, so no supply can be traded for points; nothing was spent.`,
      retry: "No repairs were applied — Repair again without the trade.",
    };
  }
  const before = currentSupply(actor);
  if (before < extra) {
    return { paid: false, line: `<strong>${name}</strong> has only ${before} supply — the +${pts} traded need ${extra}; nothing was spent.` };
  }
  try {
    await applyMeterChanges(actor, { supply: -extra });
  } catch (err) {
    console.error(`${MODULE_ID} | repair: supply trade failed:`, err);
    return { paid: false, line: `<em>Supply trade failed for ${name} — see console; nothing was spent.</em>` };
  }
  const after = currentSupply(actor);
  const paid  = Math.max(0, before - after);
  if (paid < extra) {
    // The supply changed between the check and the debit: hand back what was taken.
    if (paid > 0) {
      await applyMeterChanges(actor, { supply: paid }).catch(err =>
        console.warn(`${MODULE_ID} | repair: refunding a partial supply payment failed:`, err?.message ?? err));
    }
    return { paid: false, line: `<em>${name}'s supply changed during the trade — nothing was spent.</em>` };
  }
  const line = `Sacrificed ${extra} supply from <strong>${name}</strong> (supply now ${after}) → +${pts}.`;
  if (after > 0) return { paid: true, line };
  // Paid in full, and to 0: the trade is Sacrifice Resources, so the last
  // supply marks unprepared (issue #315 S04) — with the allies sharing it
  // (S07) — after the pay-in-full check, so a refunded payment never leaves
  // it marked. The payment stands either way.
  try {
    const marks = await markUnprepared(actor);
    const crew  = crewUnpreparedNote(marks);
    return { paid: true, line: `${line}${marks.unpreparedMarked ? " Out of supply — marked <strong>unprepared</strong>." : ""}${crew ? ` ${crew}.` : ""}` };
  } catch (err) {
    console.warn(`${MODULE_ID} | repair: marking ${actor.name} unprepared failed:`, err?.message ?? err);
    return { paid: true, line: `${line} <em>Out of supply, but unprepared could not be marked — mark it on the sheet.</em>` };
  }
}

/**
 * Apply the clear-battered and integrity spends to the command vehicle.
 * Battered is read from the native system.debility.battered (canonical — the
 * starship sheet's toggle writes only it) and cleared on the native field and
 * the flag mirror together (clearBattered → updateShip); integrity is on the
 * ship flag record. Clear-battered first: a battered vehicle cannot gain
 * integrity.
 *
 * @returns {Promise<string[]>} card lines
 */
async function applyVehicleSpends(spends) {
  const out = [];
  let landed = 0;
  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const vehicleId     = getCommandVehicleActorId(campaignState);
  const ship          = vehicleId ? getShip(vehicleId) : null;
  if (!ship) {
    console.warn(`${MODULE_ID} | repair: no command vehicle record found — vehicle spends recorded only.`);
    if (spends.clear_battered > 0) out.push(`<em>No command vehicle found — battered-clear not applied.</em>`);
    if (spends.integrity > 0)      out.push(`<em>No command vehicle found — +${spends.integrity} integrity not applied.</em>`);
    return { lines: out, landed };
  }
  const name = `<strong>${escapeHtml(ship.name ?? "the command vehicle")}</strong>`;
  // The native system.debility.battered is canonical (the starship sheet's
  // toggle writes only it) — never the flag mirror alone.
  let battered = isShipBattered(vehicleId);

  if (spends.clear_battered > 0) {
    if (!battered) {
      out.push(`${name} was not battered — nothing to clear.`);
    } else {
      try {
        await clearBattered(vehicleId);
        battered = false;
        landed += 1;
        out.push(`Cleared <strong>battered</strong> on ${name}.`);
      } catch (err) {
        console.error(`${MODULE_ID} | repair: clear-battered failed:`, err);
        out.push(`<em>Clearing battered on ${name} failed — see console.</em>`);
      }
    }
  }

  if (spends.integrity > 0) {
    if (battered) {
      // Rules: integrity can't be raised while battered. Skip the call so the
      // card states the reason rather than repairIntegrity warning silently.
      out.push(`${name} is battered — integrity not raised (clear battered first).`);
    } else {
      try {
        const before  = Number(getShip(vehicleId)?.integrity ?? 0);
        const updated = await repairIntegrity(vehicleId, spends.integrity);
        const after   = Number(updated?.integrity ?? before);
        const max     = Number(updated?.integrityMax ?? ship.integrityMax ?? 5);
        const gained  = after - before;
        if (gained > 0) landed += 1;
        if (gained < spends.integrity) {
          out.push(`+${gained} integrity on ${name} — integrity capped at ${max} (now ${after}).`);
        } else {
          out.push(`+${gained} integrity on ${name} (now ${after}/${max}).`);
        }
      } catch (err) {
        console.error(`${MODULE_ID} | repair: integrity update failed:`, err);
        out.push(`<em>Integrity update on ${name} failed — see console.</em>`);
      }
    }
  }
  return { lines: out, landed };
}


// ─────────────────────────────────────────────────────────────────────────────
// Templating helpers
// ─────────────────────────────────────────────────────────────────────────────

function spendRow(name, label) {
  const cost = SPEND_COST[name];
  const max  = SPEND_MAX[name];
  return `
    <label class="row">
      <span>${escapeHtml(label)} <em>(${cost} pt)</em></span>
      <input type="number" name="${name}" min="0" max="${max}" step="1" value="0">
    </label>
  `;
}

function intVal(form, sel) {
  return toInt(form.querySelector(sel)?.value);
}

function toInt(v) {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? 0 : n;
}

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Exported for unit testing.
export const _internal = { POINTS_TABLE, SPEND_COST, SPEND_MAX };
