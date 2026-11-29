/**
 * STARFORGED COMPANION
 * src/moves/combatThreshold.js — "Enter the Fray, or take a way out" (#241)
 *
 * Combat is a choice, not a forced consequence. When a move's fiction reaches a
 * fight, the pipeline posts this threshold decision card instead of silently
 * creating the combat track: the player picks Enter the Fray (committing to the
 * fight at a narrator-suggested, adjustable rank, optionally linked to the vow
 * it serves, with an objective) or a way out (flee / talk down / buy your way
 * clear). The combat track is created only on Enter the Fray.
 *
 * This module is the pure card builder + constants, and the finder for a
 * posted card (by the Enter the Fray's resolution id) with its position
 * stash; the click wiring and the GM-gated track creation live in index.js,
 * where the combat-track/tracker helpers already are.
 */

import { COMBAT_RANKS, normalizeCombatRank } from "./combat.js";

/**
 * The threshold card's button that makes the fight's track. It was "⚔ Enter
 * the Fray", the name of the move whose roll had just posted the card, and a
 * player took the roll for the fight begun (FIGHT-COMMIT-CARD-AFTER-THE-ROLL).
 */
export const BEGIN_FIGHT_LABEL = "⚔ Begin the fight";

export const WAY_OUT_PROMPT =
  "You look for a way out — slip away, talk them down, or buy your way clear. "
  + "Take the move that fits (Face Danger, Compel, or Secure an Advantage); the "
  + "fight only begins if you choose to Enter the Fray.";

/**
 * The off-ramp moves a way-out click offers, one button each. The narration
 * strings clear isPlayerNarration's 10-char floor and give the interpreter
 * usable fiction when the forced move resolves.
 */
export const WAY_OUT_MOVES = [
  { moveId: "face_danger",         label: "🏃 Slip away (Face Danger)",
    narration: "I look for a way out of this fight — slipping away before it starts." },
  { moveId: "compel",              label: "🗣 Talk them down (Compel)",
    narration: "I look for a way out of this fight — talking them down before iron is drawn." },
  { moveId: "secure_an_advantage", label: "🪙 Buy your way clear (Secure an Advantage)",
    narration: "I look for a way out of this fight — buying my way clear of it." },
];

/**
 * Build the way-out card: the advisory prompt plus one forced-move button per
 * off-ramp, so choosing an exit rolls the move instead of leaving the player
 * to retype it. Pure — no Foundry calls.
 *
 * @returns {string}
 */
export function buildWayOutHtml() {
  const buttons = WAY_OUT_MOVES
    .map(m => `<button type="button" class="entity-btn" data-action="sf-way-out-move" data-move-id="${m.moveId}">${m.label}</button>`)
    .join(" ");
  return `<div class="sf-card sf-way-out"><div class="sf-card-body">`
    + `<p>🚪 <em>${esc(WAY_OUT_PROMPT)}</em></p>`
    + `<p>${buttons}</p>`
    + `</div></div>`;
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * The threshold card's opening-position line — Enter the Fray's own outcome
 * position, applied to the track at creation; "" when none. Rebuilt on a
 * waiting card when an upgrade of that Enter the Fray changes the position
 * (stashPositionOnThresholdCard, below).
 *
 * @param {('in_control'|'bad_spot'|null)} position
 * @returns {string}
 */
export function thresholdPositionLine(position) {
  return position === "in_control"
    ? `<p>⚑ If you enter this fight, you begin <strong>in control</strong>.</p>`
    : position === "bad_spot"
      ? `<p>⚑ If you enter this fight, you begin <strong>in a bad spot</strong>.</p>`
      : "";
}

const MODULE_ID = "starforged-companion";

/**
 * The threshold card an Enter the Fray posted, found by that resolution's id
 * (the card's `resolutionId`); null when none — a card from before cards
 * carried it, or a deleted one.
 *
 * @param {string|null} resolutionId
 * @returns {ChatMessage|null}
 */
export function findThresholdCard(resolutionId) {
  if (!resolutionId) return null;
  return (globalThis.game?.messages?.contents ?? []).find(m =>
    m?.flags?.[MODULE_ID]?.combatThresholdCard === true && m.flags[MODULE_ID].resolutionId === resolutionId) ?? null;
}

/**
 * Put an opening position on the threshold card an Enter the Fray posted
 * while it still waits — its flag, which createCombatTrackFromThreshold
 * applies at track creation, and its line — in place of the one it carries:
 * an upgrade of that Enter the Fray's result (index.js applyOutcomeEffects),
 * or its weak hit's choice (sufferDialog's combat-position executor —
 * DELAYED-CHOICE-IDENTITY). The card is the one the resolution posted
 * (`resolutionId`); a card from before cards carried it is not found.
 *
 * @param {string|null} resolutionId — the Enter the Fray's (the original's, for an upgrade)
 * @param {"in_control"|"bad_spot"} position
 * @returns {Promise<boolean>} whether a card was updated
 */
export async function stashPositionOnThresholdCard(resolutionId, position) {
  const card = findThresholdCard(resolutionId);
  if (!card) return false;
  const line    = thresholdPositionLine(position);
  const content = String(card.content ?? "");
  const current = /<p>⚑ [^<]*<strong>[^<]*<\/strong>\.<\/p>/;
  const updated = current.test(content)
    ? content.replace(current, line)
    : content.replace("</p>", `</p>${line}`);
  await card.update({ [`flags.${MODULE_ID}.position`]: position, content: updated });
  return true;
}

/**
 * Build the threshold decision card HTML. Pure — no Foundry calls.
 *
 * Each vow the fight may serve is offered by its id across copies (the
 * option's value) with its name (`data-vow-name`, and the option's text):
 * Begin the fight links the fight to the vow by its id, as an expedition's
 * and a scene challenge's link is (known-issues
 * SCENE-VOW-THRESHOLD-LINK-BY-NAME — a link by name alone lost its vow when
 * two open vows shared the name, or the vow was renamed after the link).
 *
 * @param {{ label?: string, suggestedRank?: string, vows?: Array<{ id: string, name: string }>,
 *           position?: ('in_control'|'bad_spot'|null) }} opts
 *   vows — the roller's open vows (each its `vowId`, else its Item id);
 *   position — Enter the Fray's own outcome position, applied to the track at
 *   creation; shown here so the player sees it before committing.
 * @returns {string}
 */
export function buildCombatThresholdHtml({ label, suggestedRank, vows = [], position = null } = {}) {
  const foe  = esc(label || "the enemy");
  const rank = normalizeCombatRank(suggestedRank);
  const rankOpts = COMBAT_RANKS
    .map(r => `<option value="${r}"${r === rank ? " selected" : ""}>${r}</option>`)
    .join("");
  const vowOpts = ['<option value="">(not tied to a vow)</option>']
    .concat((Array.isArray(vows) ? vows : [])
      .filter(v => typeof v?.id === "string" && v.id && typeof v?.name === "string" && v.name.trim())
      .map(v => `<option value="${esc(v.id)}" data-vow-name="${esc(v.name.trim())}">${esc(v.name.trim())}</option>`))
    .join("");
  const positionLine = thresholdPositionLine(position);
  // The card follows the Enter the Fray roll that posted it, and says so
  // (known-issues FIGHT-COMMIT-CARD-AFTER-THE-ROLL): its button was labelled
  // "⚔ Enter the Fray", the move just rolled, and the long haul's second live
  // run read the roll as the fight begun — the vow chosen, the button never
  // pressed, no fight's track, five beats lost. The fight's track is still
  // made only here (decisions.md "Combat is offered, not forced").
  return `<div class="sf-card sf-combat-threshold" data-suggested-rank="${rank}">`
    + `<div class="sf-card-header">⚔ A fight looms — ${foe}</div>`
    + `<div class="sf-card-body">`
    + `<p>Your Enter the Fray is rolled, but the fight's track is not made yet: set it up here and press <strong>${esc(BEGIN_FIGHT_LABEL)}</strong> to begin it — or look for a way out instead. The narrator suggests this is a <strong>${rank}</strong> fight.</p>`
    + positionLine
    + `<p><label>Difficulty: <select class="sf-threshold-rank">${rankOpts}</select></label></p>`
    + `<p><label>This fight serves: <select class="sf-threshold-vow">${vowOpts}</select></label></p>`
    + `<p><label>Objective: <input type="text" class="sf-threshold-objective" maxlength="120" placeholder="e.g. free the hostages" /></label></p>`
    + `<p>`
    + `<button type="button" class="entity-btn" data-action="sf-enter-fray">${esc(BEGIN_FIGHT_LABEL)}</button> `
    + `<button type="button" class="entity-btn" data-action="sf-way-out">🚪 Find another way</button>`
    + `</p>`
    + `</div></div>`;
}
