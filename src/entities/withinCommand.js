/**
 * STARFORGED COMPANION
 * src/entities/withinCommand.js — `!within`, the GM's word on which
 * settlement a location is within (issue #393 D3).
 *
 *   !within <location>                 — within the settlement the characters are at
 *   !within <location> = <settlement>  — within that settlement
 *   !within <location> = none          — within no settlement: a place of its own
 *
 * A location's `settlementId` (location.js LocationSchema) is what makes it a
 * walk from the settlement and from the settlement's other places
 * (whereabouts.js placeWalkedTo, withinReachOf), and never "another place".
 * A narration's draft, confirmed, records the settlement of the scene that
 * introduced it (entityExtractor.js confirmDraft); this command is the GM's
 * hand on the same field — for a place the narration only spoke of from
 * afar, one made before the field had a writer, or one a sector generated.
 *
 * GM-only: it writes the location's Actor.
 */

import { getLocation, updateLocation, settlementOfPlace } from "./location.js";
import { getSettlement } from "./settlement.js";

const MODULE_ID = "starforged-companion";

/** The words after `=` that take a location out of its settlement. */
const NO_SETTLEMENT = new Set(["none", "nowhere", "nothing", "no settlement", "-"]);

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Whether a chat message is a `!within` command (never its own card). */
export function isWithinCommand(message) {
  if (message?.flags?.[MODULE_ID]?.withinCommandCard) return false;
  return /^!within(\s|$)/i.test(message?.content?.trim() ?? "");
}

/**
 * The command's two names. Pure.
 *
 * @param {string} text — the message's content
 * @returns {{ location: string, settlement: string|null, clear: boolean }} — `settlement`: null when none was typed
 *   (the characters' own is meant); `clear`: `= none`
 */
export function parseWithinCommand(text) {
  const arg = clean(String(text ?? "").trim().replace(/^!within/i, ""));
  const at = arg.indexOf("=");
  if (at < 0) return { location: arg, settlement: null, clear: false };
  const settlement = clean(arg.slice(at + 1));
  const clear = !settlement || NO_SETTLEMENT.has(settlement.toLowerCase());
  return { location: clean(arg.slice(0, at)), settlement: clear ? null : settlement, clear };
}

/**
 * The recorded places a typed name fits: the one with exactly that name, else
 * every one whose name holds it as whole words. A name that fits several
 * names none of them — the caller says so. Pure over its records.
 *
 * @param {string} typed
 * @param {Array<{ id: string, name: string }>} records
 * @returns {Array<{ id: string, name: string }>}
 */
export function placesNamed(typed, records) {
  const target = clean(typed).toLowerCase();
  if (!target) return [];
  const exact = records.filter(r => clean(r.name).toLowerCase() === target);
  if (exact.length) return exact;
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const whole = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u");
  return records.filter(r => whole.test(clean(r.name).toLowerCase()));
}

/** A campaign's recorded places of one kind, the active sector's first. */
function recordsOf(ids, getter, campaignState) {
  const active = campaignState?.activeSectorId ?? null;
  const records = [];
  for (const id of Array.isArray(ids) ? ids : []) {
    const data = getter(id);
    if (clean(data?.name)) records.push({ id, name: clean(data.name), here: !!active && data.sectorId === active });
  }
  return [...records.filter(r => r.here), ...records.filter(r => !r.here)];
}

/** One of the places a name fits: the only one, or the only one in the active sector. */
const onlyOne = (fits) => (fits.length === 1 ? fits[0] : (fits.filter(f => f.here).length === 1 ? fits.find(f => f.here) : null));

/**
 * What the command would write, and what stands in its way. Reads only.
 *
 * @param {string} text — the message's content
 * @param {Object} campaignState
 * @returns {{ ok: true, location: { id: string, name: string }, settlement: { id: string, name: string }|null }
 *   | { ok: false, reason: string }}
 */
export function resolveWithinCommand(text, campaignState) {
  const parsed = parseWithinCommand(text);
  if (!parsed.location) {
    return { ok: false, reason: "name a location: !within <location>, !within <location> = <settlement>, or !within <location> = none." };
  }
  const locations = placesNamed(parsed.location, recordsOf(campaignState?.locationIds, getLocation, campaignState));
  const location = onlyOne(locations);
  if (!location) {
    return { ok: false, reason: locations.length
      ? `"${parsed.location}" fits ${locations.length} locations (${locations.map(l => l.name).join(", ")}) — type more of the name.`
      : `no location named "${parsed.location}" is on record.` };
  }
  if (parsed.clear) return { ok: true, location, settlement: null };
  if (parsed.settlement) {
    const settlements = placesNamed(parsed.settlement, recordsOf(campaignState?.settlementIds, getSettlement, campaignState));
    const settlement = onlyOne(settlements);
    if (!settlement) {
      return { ok: false, reason: settlements.length
        ? `"${parsed.settlement}" fits ${settlements.length} settlements (${settlements.map(s => s.name).join(", ")}) — type more of the name.`
        : `no settlement named "${parsed.settlement}" is on record.` };
    }
    return { ok: true, location, settlement: { id: settlement.id, name: settlement.name } };
  }
  // No settlement typed: the one the characters are within.
  const hereWithin = settlementOfPlace(campaignState?.currentLocationId ?? null, campaignState);
  const name = hereWithin ? clean(getSettlement(hereWithin)?.name) : "";
  if (!hereWithin || !name) {
    return { ok: false, reason: `the characters are within no settlement — name one: !within ${location.name} = <settlement>.` };
  }
  return { ok: true, location, settlement: { id: hereWithin, name } };
}

/**
 * Handle `!within`: write the location's settlement and post what was set.
 * Nothing is written for a name that fits no location, or several.
 *
 * @param {ChatMessage} message
 * @returns {Promise<void>}
 */
export async function handleWithinCommand(message) {
  if (!game.user?.isGM) {
    ui.notifications?.warn("!within is GM-only (writes the location's record).");
    return;
  }
  const campaignState = game.settings.get(MODULE_ID, "campaignState") ?? {};
  const resolved = resolveWithinCommand(message?.content ?? "", campaignState);
  if (!resolved.ok) {
    ui.notifications?.warn(`Starforged Companion: ${resolved.reason} Nothing was changed.`);
    return;
  }
  const { location, settlement } = resolved;
  try {
    await updateLocation(location.id, { settlementId: settlement?.id ?? null });
  } catch (err) {
    console.warn(`${MODULE_ID} | !within: the location's record was not written:`, err?.message ?? err);
    ui.notifications?.warn(`Starforged Companion: ${location.name}'s record could not be written. Nothing was changed.`);
    return;
  }
  await ChatMessage.create({
    content: settlement
      ? `<p><strong>${escapeHtml(location.name)}</strong> is within <strong>${escapeHtml(settlement.name)}</strong>: a walk from it and from its other places, no journey.</p>`
      : `<p><strong>${escapeHtml(location.name)}</strong> is within no settlement: a place of its own, reached by a journey.</p>`,
    flags: { [MODULE_ID]: { withinCommandCard: true } },
  });
}
