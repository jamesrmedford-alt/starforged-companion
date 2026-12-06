/**
 * STARFORGED COMPANION
 * src/entities/ship.js — Ship records, hosted on foundry-ironsworn `starship`
 * Actor documents (Entity → Actor Migration Phase 2).
 *
 * The native starship schema (vendor/foundry-ironsworn/src/module/actor/
 * subtypes/starship.ts) carries `notes` (HTMLField) and `debility.{battered,
 * cursed}` (ImpactField — booleans). Everything else in the Starforged-side
 * Ship schema lives in `actor.flags["starforged-companion"].ship`.
 *
 * Field placement:
 *   actor.name                            ← ship.name (also kept on the flag)
 *   actor.img                             ← portrait dataUri (set by art pipeline)
 *   actor.system.notes                    ← ship.notes — canonical: getShip reads
 *                                           the ship's notes from the sheet's
 *                                           Notes tab (issue #329 X12); the
 *                                           flag's copy is not read
 *   actor.system.debility.battered        ← ship.battered (clearable). The NATIVE
 *                                           field is canonical for battered:
 *                                           the starship sheet's impact toggle
 *                                           and the suffer dialog write/read it
 *                                           only. Read it via isShipBattered();
 *                                           the flag copy is a write-through
 *                                           mirror kept by updateShip.
 *   actor.system.debility.cursed          ← ship.cursed (command vehicle only; permanent to
 *                                           the module and the asset card — only the
 *                                           sheet's own toggle clears it). Canonical, as
 *                                           battered: read via isShipCursed() / getShip.
 *   STARSHIP asset's system.track         ← ship.integrity / integrityMax. The command
 *                                           vehicle's integrity is its STARSHIP asset's
 *                                           Integrity track (canonical — what the sheet
 *                                           shows and the player marks; issue #345 AA20):
 *                                           getShip reads it (registry withSheetNotes),
 *                                           updateShip writes it first; the flag copy is
 *                                           a write-through mirror, the only store for a
 *                                           starship with no STARSHIP asset.
 *   actor.flags[MODULE].ship              ← full Starforged payload (see ShipSchema)
 *   actor.flags[MODULE].entityType        ← "ship" (routing crumb)
 *   actor.flags[MODULE].entityId          ← the Ship _id (preserved across migrations)
 *
 * Source: Starforged Reference Guide p.121 / Rulebook pp.55-65
 */

import {
  getOrCreateActorFolder,
} from "./folder.js";
import {
  getEntityDocument,
  readEntityFlag,
  writeEntityFlag,
  registerEntityId,
  withSheetNotes,
  adoptUnlistedEntityActor,
  warnEntityNotRegistered,
} from "./registry.js";
import { pickStarshipIcon } from "../system/ironswornAssets.js";
import { readCommandVehicleIntegrity, readCommandVehicleAssetTrack, setCommandVehicleIntegrity, unreconciledRecordIntegrity, readCommandVehicleConditions, setCommandVehicleConditions } from "../character/actorBridge.js";
import { markSeedIntro, writeSeedIntro } from "./seedIntro.js";
import { isCanonicalGM } from "../multiplayer/gmGate.js";
import { withTableSafety } from "../context/safety.js";

const MODULE_ID = "starforged-companion";
const FLAG_KEY  = "ship";

export const ShipSchema = {
  _id:      "",
  name:     "",
  active:   true,
  isCommandVehicle: false,  // true = the STARSHIP asset; shared by all players
  npcShip:          false,  // true = a ship the narration introduced (a confirmed
                            //   draft) — someone else's; never the lone-ship fallback

  // Oracle-derived details
  type:         "",    // Starship type oracle result
  firstLook:    "",    // Starship First Look oracle result
  mission:      "",    // Current mission

  // Condition meters
  integrity:    5,     // 0–5. Command vehicle and support vehicles.
  integrityMax: 5,
  // The record's integrity has been reconciled with the STARSHIP asset's
  // Integrity track the ship carries now (the track canonical since issue #345
  // AA20) — set by a write that saw the track, cleared by one that saw none.
  // A record that is not — written by v1.8.0 or earlier, or kept while the
  // ship had no STARSHIP asset — holds losses that never reached a track, and
  // the first write beside one takes the lower of the two (updateShip; issue
  // #347 AB08). A record is born reconciled only beside a track
  // (birthIntegrity): born so with none, a sidebar starship's damage was
  // erased by the asset added later (issue #362 AC25).
  integritySheetReconciled: false,

  // Vehicle impacts
  battered: false,     // Cleared by Repair. Can't raise integrity until cleared.
  cursed:   false,     // Permanent. Command vehicle only. Never cleared.

  // Narrative
  description:  "",
  history:      "",
  notes:        "",

  // Art
  portraitId:                null,
  portraitSourceDescription: "",

  // Crew / ownership
  ownerCharacterId: "",    // Primary owner (null for command vehicle — shared)

  // Support vehicles nested under a command vehicle
  supportVehicleIds: [],

  // Narrator entity-discovery flags (see narrator-entity-discovery scope §3)
  canonicalLocked: false,
  generativeTier:  [],

  // Persistent ship position (fact-continuity scope §20). The command
  // vehicle's spatial state — surfaced in narrator Section 6.5 and
  // updated by `!at`, non-miss `set_a_course`, narrator sidecar
  // `subject: "ship"`, and the sector-Scene Token drag. All IDs may
  // be null simultaneously (ship adrift in unmapped space); `freeText`
  // covers that case.
  position: {
    sectorId:            null,   // campaignState.sectors[*].id
    nearestPlanetId:     null,   // Actor / record id of nearest planet
    nearestSettlementId: null,   // Actor / record id of nearest settlement
    nearestLocationId:   null,   // Actor id of a recorded location (derelict, vault, station) — issue #326 W65
    freeText:            "",     // free-text fallback
    updatedAt:           null,
    updatedBy:           null,   // "at_command" | "set_a_course" |
                                 //   "expedition" | "narrator_sidecar" |
                                 //   "scene_token" (a token dropped on a pin:
                                 //   its Set a Course arrival) |
                                 //   "token_placement" (the token's own map
                                 //   place, no move made) | "manual"
  },

  createdAt: null,
  updatedAt: null,
};


export async function createShip(data, campaignState) {
  // The ship an earlier creation of this name made, whose registration the
  // world refused, is adopted — listed now — never a second one (issue #337 Y34).
  const adopted = await adoptUnlistedEntityActor(FLAG_KEY, "shipIds", data?.name, campaignState, { label: "ship" });
  if (adopted) return adopted;

  const now = new Date().toISOString();
  const id  = generateId();

  const ship = {
    ...ShipSchema,
    ...data,
    _id:       id,
    createdAt: now,
    updatedAt: now,
  };

  const folderId = await getOrCreateActorFolder("Starships");

  // Seed non-command ships with a deterministic system starship token so the
  // actor row in the directory and the canvas token are not the default
  // Foundry silhouette. Command vehicles defer to the art pipeline / the
  // STARSHIP asset and intentionally leave img unset here.
  const seedImg = ship.isCommandVehicle ? null : pickStarshipIcon(id);

  const actor = await Actor.create({
    name:   ship.name || "Unknown Ship",
    type:   "starship",
    folder: folderId,
    ...(seedImg ? {
      img:            seedImg,
      prototypeToken: { texture: { src: seedImg } },
    } : {}),
    system: {
      notes: ship.notes ?? "",
      debility: {
        battered: !!ship.battered,
        cursed:   !!ship.cursed,
      },
    },
    flags:  {
      [MODULE_ID]: {
        [FLAG_KEY]:  ship,
        entityType:  "ship",
        entityId:    id,
      },
    },
  });

  // The store first, the caller's copy once the world took it (issue #331 X35).
  if (await registerEntityId(campaignState, "shipIds", actor.id, { label: "ship" })) {
    campaignState.shipIds.push(actor.id);
  }

  return ship;
}

export function getShip(actorId) {
  try {
    const document = getEntityDocument("ship", actorId);
    // The starship sheet's Notes tab is the ship's notes (issue #329 X12).
    return withSheetNotes("ship", document, readEntityFlag("ship", document));
  } catch {
    return null;
  }
}

export function listShips(campaignState) {
  return (campaignState.shipIds ?? [])
    .map(id => getShip(id))
    .filter(Boolean);
}

/**
 * Whether a tracked ship may stand in for the players' ship when none is
 * flagged `isCommandVehicle` (the lone-ship fallback). A ship the narration
 * introduced and the GM confirmed from a draft card (`npcShip`) is someone
 * else's — the pirate cutter, the patrol — so it never counts: confirming one
 * used to leave two candidates and no command vehicle at all, so Withstand
 * Damage rolled +0 and SHIP POSITION vanished (issue #321 U26).
 *
 * @param {Object|null|undefined} ship — the ship flag payload (absent on a
 *   starship the module has not registered yet)
 * @returns {boolean}
 */
export function isLoneShipCandidate(ship) {
  return ship?.npcShip !== true;
}

export function getCommandVehicle(campaignState) {
  const ships = listShips(campaignState);
  const flagged = ships.find(s => s.isCommandVehicle);
  if (flagged) return flagged;
  // Lone-ship fallback: a single tracked starship is the command vehicle even
  // when nothing has set the isCommandVehicle flag yet (e.g. a ship created
  // before asset-detection shipped, or via the sidebar). Ambiguous when more
  // than one ship is tracked — then designation must be explicit.
  const candidates = ships.filter(isLoneShipCandidate);
  return candidates.length === 1 ? candidates[0] : null;
}

/**
 * The command vehicle's host Actor document id — the id `updateShip` /
 * `getShip` resolve. Same precedence as getCommandVehicle (flagged first,
 * lone-ship fallback).
 *
 * The ship record's `_id` is a module GUID, NOT the Actor id; passing it to
 * updateShip throws "Ship actor not found". Every §20 position write did
 * exactly that (`updateShip(cv._id, …)`) and silently no-op'd at debug level
 * — one of the reasons ship position never reached the narrator (v1.7.10
 * playtest finding #5). Position writers must use this id instead.
 *
 * @param {Object} campaignState
 * @returns {string|null}
 */
export function getCommandVehicleActorId(campaignState) {
  const ids = Array.isArray(campaignState?.shipIds) ? campaignState.shipIds : [];
  let loneId = null;
  let count  = 0;
  for (const id of ids) {
    const rec = getShip(id);
    if (!rec) continue;
    if (rec.isCommandVehicle) return id;
    if (!isLoneShipCandidate(rec)) continue;
    count += 1;
    if (count === 1) loneId = id;
  }
  return count === 1 ? loneId : null;
}

/**
 * True when a foundry-ironsworn `starship` Actor carries the STARSHIP /
 * Command Vehicle asset — an embedded `asset`-type Item whose
 * `system.category` is "Command Vehicle" (confirmed against vendor source
 * json-packs; modules / support vehicles carry different categories).
 *
 * @param {Actor} actor
 * @returns {boolean}
 */
export function actorHasCommandVehicleAsset(actor) {
  if (!actor || actor.type !== "starship") return false;
  const items = actor.items?.contents ?? actor.items ?? [];
  const list  = Array.isArray(items) ? items : [];
  return list.some(i =>
    i?.type === "asset" &&
    /command vehicle/i.test(String(i.system?.category ?? "")));
}

/**
 * Reconcile a starship Actor's `isCommandVehicle` flag with whether it
 * actually carries the Command Vehicle asset. Called from the
 * createItem / deleteItem hooks (when a Command Vehicle asset is added or
 * removed) and from a one-time ready-scan over tracked ships. GM-gated by
 * the caller. Writes only when the status changes (idempotent). The flag's
 * write is the asset's arrival's reconcile (updateShip): a record that held
 * the integrity alone keeps the lower of its own and the new track's, and
 * the GM is told. A record still stamped reconciled with no track to be
 * reconciled with — born so before issue #362 AC25, or its asset gone with no
 * flag change — has the stamp cleared, so the asset that comes later is
 * reconciled with it, not read over it (the added asset's fresh 5/5 erased
 * the damage the record held). It never reconciles by itself: the canonical
 * GM's world load does (migrator.reconcileCommandVehicleIntegrity), and this
 * scan runs beside it.
 *
 * `changedAsset` — the STARSHIP asset the createItem / deleteItem hook saw
 * added or removed. Of one removed — the starship carrying no track now — the
 * record is the integrity's store again, and takes what that track last
 * showed in the same write that clears the stamp (removedTrackIntegrity): the
 * record mirrors the track only on a module write, so a value marked on the
 * track by hand since was lost with the asset (issue #364
 * STARSHIP-ASSET-REMOVED-LOSES-HAND-MARK).
 *
 * @param {Actor} actor
 * @param {Object} campaignState
 * @param {{ changedAsset?: Item|null }} [opts]
 * @returns {Promise<Object|null>} the updated ship payload, or null on no-op
 */
export async function syncCommandVehicleFlag(actor, campaignState, { changedAsset = null } = {}) {
  if (!actor || actor.type !== "starship") return null;
  const isCV     = actorHasCommandVehicleAsset(actor);
  const existing = actor.flags?.[MODULE_ID]?.ship ?? null;

  // No module payload yet (sidebar starship with autoSeed off). Only register
  // one when a Command Vehicle asset is present — otherwise nothing to track.
  if (!existing) {
    if (!isCV) return null;
    const now = new Date().toISOString();
    const id  = actor.flags?.[MODULE_ID]?.entityId || generateId();
    const ship = {
      ...ShipSchema,
      ...birthIntegrity(actor),
      _id:              id,
      name:             actor.name,
      isCommandVehicle: true,
      createdAt:        now,
      updatedAt:        now,
    };
    await actor.update({
      [`flags.${MODULE_ID}.ship`]:       ship,
      [`flags.${MODULE_ID}.entityType`]: "ship",
      [`flags.${MODULE_ID}.entityId`]:   id,
    });
    // The store first, the caller's copy once the world took it (issue #331 X35).
    const listed = await registerEntityId(campaignState, "shipIds", actor.id, { label: "ship" }).catch(err => {
      console.warn(`${MODULE_ID} | syncCommandVehicleFlag: shipIds persist failed:`, err);
      warnEntityNotRegistered("starship", actor.name);   // the next load lists it (issue #337 Y34)
      return false;
    });
    if (listed) campaignState.shipIds.push(actor.id);
    return ship;
  }

  const flagChanged = !!existing.isCommandVehicle !== isCV;
  const stampStale  = existing.integritySheetReconciled === true && readCommandVehicleIntegrity(actor) === null;
  const lastMarked  = removedTrackIntegrity(actor, existing, changedAsset);
  if (!flagChanged && !stampStale && !lastMarked) return null;   // no change
  return updateShip(actor.id, { ...(flagChanged ? { isCommandVehicle: isCV } : {}), ...(lastMarked ?? {}) });
}

/**
 * What a ship record takes from the STARSHIP asset just removed from its
 * starship — the integrity its track last showed, which was canonical while
 * the ship carried it — or null when there is nothing to take: no asset
 * given, the starship carrying a track (the asset was added, or another
 * STARSHIP asset remains), or the record already holding that value. A record
 * never reconciled with that track takes the lower of the two, as every
 * reader of it did (unreconciledRecordIntegrity; issue #347 AB08, #362 AC25).
 *
 * @param {Actor} actor — the starship (a removed asset is already gone from it)
 * @param {Object} existing — its ship record as stored
 * @param {Item|null} asset — the createItem / deleteItem hook's document
 * @returns {{ integrity: number, integrityMax: number }|null}
 */
function removedTrackIntegrity(actor, existing, asset) {
  const track = asset ? readCommandVehicleAssetTrack(asset) : null;
  if (!track || readCommandVehicleIntegrity(actor) !== null) return null;
  const integrity = unreconciledRecordIntegrity(existing, track) ?? Math.max(track.min, Math.min(track.max, track.value));
  return integrity === Number(existing.integrity) && track.max === Number(existing.integrityMax)
    ? null
    : { integrity, integrityMax: track.max };
}

/**
 * The integrity fields a ship record is born with: beside a STARSHIP asset's
 * Integrity track, the track's — reconciled with it; with none, the schema's,
 * not reconciled, so the track a STARSHIP asset added later brings is
 * reconciled with the record, the lower kept (issue #362 AC25).
 *
 * @param {Actor} actor — the starship the record is made for
 * @returns {{ integrity?: number, integrityMax?: number, integritySheetReconciled: boolean }}
 */
function birthIntegrity(actor) {
  const sheet = readCommandVehicleIntegrity(actor);
  return sheet
    ? { integrity: sheet.value, integrityMax: sheet.max, integritySheetReconciled: true }
    : { integritySheetReconciled: false };
}

/**
 * Write a ship's record — and, for its integrity, the STARSHIP asset's track
 * first (below). `options` ride the track's write: what caused the change,
 * for the session record (record/sheetWatch.js recordCause —
 * RECORD-SHEET-CHANGE-NO-CAUSE).
 *
 * @param {string} actorId
 * @param {Object} updates
 * @param {{ options?: Object }} [opts]
 * @returns {Promise<Object>} the record as written
 */
export async function updateShip(actorId, updates, { options = undefined } = {}) {
  const document = getEntityDocument("ship", actorId);
  if (!document) throw new Error(`Ship actor not found: ${actorId}`);

  const current = readEntityFlag("ship", document) ?? {};
  const updated = {
    ...current,
    ...updates,
    _id:       current._id,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  };

  // Enforce: cursed can only be set, never cleared — by the record's say or
  // the canonical native impact's (the starship sheet's toggle writes that
  // alone, so the record may not know it yet; issue #362 AC54).
  const nativeCursed = document.system?.debility?.cursed === true;
  if ((current.cursed || nativeCursed) && updates.cursed === false) {
    console.warn(`${MODULE_ID} | Attempted to clear 'cursed' impact — this is permanent.`);
    updated.cursed = true;
  }

  // The command vehicle's integrity is its STARSHIP asset's Integrity track —
  // canonical: the starship sheet shows it, the player marks it, the vendor's
  // Withstand Damage rolls it (issue #345 AA20). A change is kept within that
  // track and written there first; the record's `integrity` is its mirror,
  // brought to the sheet's value on every write. A starship with no such
  // asset keeps its integrity on the record alone.
  //
  // A record not reconciled with the track (`integritySheetReconciled` not
  // set) is reconciled on its first write beside it: up to v1.8.0 the module
  // applied its losses to the record alone, so a record that says 2 beside a
  // sheet that says 5 holds damage the sheet never saw — mirroring the sheet's
  // 5 over it erased the damage from both stores (issue #347 AB08). So does a
  // record kept while the ship had no STARSHIP asset, the asset added since
  // (issue #362 AC25). The lower of the two is taken and written to the sheet
  // too; the GM's world load does it first and says so
  // (migrator.reconcileCommandVehicleIntegrity), and so does the asset's
  // arrival (syncCommandVehicleFlag's flag write). A write that sees no track
  // leaves the record unreconciled: it is the store again until one comes.
  const sheet = readCommandVehicleIntegrity(document);
  let writeSheet = false;
  let reconciledFrom = null;   // { record, sheet } when this write reconciles two values that differed
  if (sheet) {
    updated.integrityMax = sheet.max;
    if (typeof updates.integrity === "number") {
      writeSheet = true;
    } else {
      const reconciled = unreconciledRecordIntegrity(current, sheet);
      updated.integrity = reconciled ?? sheet.value;
      writeSheet = reconciled !== null && reconciled !== sheet.value;
      if (reconciled !== null && Number(current.integrity) !== sheet.value) {
        reconciledFrom = { record: Number(current.integrity), sheet: sheet.value };
      }
    }
  }
  updated.integritySheetReconciled = sheet !== null;

  // Enforce: integrity never exceeds max
  if (typeof updated.integrity === "number") {
    updated.integrity = Math.max(sheet?.min ?? 0, Math.min(updated.integrityMax ?? 5, updated.integrity));
  }
  if (writeSheet) {
    await setCommandVehicleIntegrity(document, updated.integrity, options);
  }

  // Write battered/cursed onto the native debility fields (ImpactField) —
  // canonical for battered (isShipBattered) and what the ironsworn starship
  // sheet renders — alongside the flag mirror. The flag payload remains the
  // source of truth for everything else.
  // Cursed is written whenever the update names it, against the native impact
  // — not only when the record's value changes: a refused clear changed
  // nothing, so the asset card's un-ticked Cursed box was never put back and
  // the card and the impact disagreed (issue #362 AC54). Both writes are
  // skipped when the store already holds the value.
  const systemPatch = {};
  if (updates.notes !== undefined)    systemPatch["system.notes"] = updated.notes ?? "";
  if (updates.battered !== undefined) systemPatch["system.debility.battered"] = !!updated.battered;
  if (updates.cursed !== undefined && nativeCursed !== !!updated.cursed) systemPatch["system.debility.cursed"] = !!updated.cursed;
  if (Object.keys(systemPatch).length) await document.update(systemPatch);
  // The STARSHIP asset's own Battered / Cursed conditions mirror the native
  // impacts written above (STARSHIP-ASSET-CONDITIONS-UNSYNCED).
  if (updates.battered !== undefined || updates.cursed !== undefined) {
    await setCommandVehicleConditions(document, {
      ...(updates.battered !== undefined ? { battered: !!updated.battered } : {}),
      ...(updates.cursed !== undefined ? { cursed: !!updated.cursed } : {}),
    });
  }

  // The notes go to the sheet's Notes tab only — the ship's notes (issue #329
  // X12). The record's copy was a second store nothing read; one left there
  // is cleared (known-issues NOTES-PROMOTED-BEFORE; migrator.js
  // moveRecordNotesToSheets moves what only the record held).
  await writeEntityFlag("ship", document, updates.notes !== undefined ? { ...updated, notes: "" } : updated);
  if (reconciledFrom) postIntegrityReconciledNotice(document.name ?? updated.name, reconciledFrom, updated);

  if (updates.name && updates.name !== document.name) {
    await document.update({ name: updates.name });
  }

  return updated;
}

/**
 * GM whisper: a ship's first write beside a STARSHIP asset's track its record
 * was not reconciled with found the two disagreeing, and took the lower into
 * both — a record from before that track was canonical (issue #347 AB08), or
 * one kept while the ship had no STARSHIP asset (issue #362 AC25). Which was
 * right cannot be known — the module's own losses never reached the track, but
 * a player may have marked the sheet alone — so the GM is told both. Never
 * throws.
 */
function postIntegrityReconciledNotice(name, { record, sheet }, ship) {
  const max = ship.integrityMax ?? 5;
  const gmIds = globalThis.game?.users?.filter ? globalThis.game.users.filter(u => u.isGM).map(u => u.id) : [];
  Promise.resolve(globalThis.ChatMessage?.create?.({
    content: `<div class="sf-migrate-card"><div class="sf-migrate-label">◈ Ship integrity — the sheet now holds it</div>`
      + `<p><strong>${escapeHtml(name ?? "The ship")}</strong>: the module had recorded integrity ${record}/${max}, `
      + `but the Starship asset on its sheet showed ${sheet}/${max} — damage recorded before that asset's track held `
      + `the ship's integrity (in an earlier version, or before the asset was added) never reached it. Its integrity is that asset's Integrity track now, set to the lower: `
      + `<strong>${ship.integrity}/${max}</strong>. If the sheet was right, set the track on the ship's Starship asset.</p></div>`,
    whisper: gmIds,
    flags:   { [MODULE_ID]: { shipIntegrityReconciledNotice: true } },
  })).catch(err => console.warn(`${MODULE_ID} | ship integrity: the GM notice failed:`, err?.message ?? err));
}

// UNWIRED: #216 Battle Stations Phase D (station play → ship integrity/battered),
// 2026-07-07 — pre-built API with no live caller yet; unit tests lock its semantics.
/**
 * Apply damage to a ship's integrity.
 * Clamps to 0. If integrity reaches 0, the caller should trigger
 * Withstand Damage.
 *
 * @param {string} actorId
 * @param {number} amount — Damage to apply (positive number)
 * @returns {Promise<Object>}
 */
export async function sufferDamage(actorId, amount) {
  const ship = getShip(actorId);
  if (!ship) throw new Error(`Ship not found: ${actorId}`);

  const newIntegrity = Math.max(0, ship.integrity - amount);
  return updateShip(actorId, { integrity: newIntegrity });
}

/**
 * Repair integrity (e.g. after a successful Repair move). Live caller:
 * the `!repair` point-spend handler (src/moves/repair.js applyRepairSpends).
 * Does not clear battered — that requires spending repair points.
 *
 * @param {string} actorId
 * @param {number} amount — Points to restore
 * @returns {Promise<Object>}
 */
export async function repairIntegrity(actorId, amount) {
  const ship = getShip(actorId);
  if (!ship) throw new Error(`Ship not found: ${actorId}`);

  if (isShipBattered(actorId)) {
    console.warn(`${MODULE_ID} | Ship is battered — integrity cannot be raised until battered is cleared.`);
    return ship;
  }

  const newIntegrity = Math.min(ship.integrityMax ?? 5, ship.integrity + amount);
  return updateShip(actorId, { integrity: newIntegrity });
}

/**
 * Change a ship's integrity by `delta` — a consequence's or an asset
 * effect's "+1 integrity" / "-1 integrity". The one writer for such a change:
 * Withstand Damage's choices (sufferDialog.js) and asset effects
 * (consequenceRiders.js) both come here (issue #315 S05 — the asset path
 * wrote integrity directly and raised a battered ship's). A rise is refused
 * while the vehicle is battered — "until you successfully Repair, you cannot
 * raise the vehicle's integrity" — read from its canonical native impact
 * (isShipBattered); a loss always lands. No effect carries an override of
 * that rule. updateShip keeps the value within 0..integrityMax. Reports,
 * never throws.
 *
 * `restore` is not a rise: it puts back integrity a reverted Pay the Price
 * took (resultUpgrade.js revertPayThePrice, issue #354 P2-09) — damage the
 * upgraded result says never happened — so the battered rule does not refuse it.
 *
 * `options`: what caused the change — the move, the pick, the upgrade — for
 * the session record (record/sheetWatch.js recordCause): without it the
 * change was the module's, a beat of its own, never its move's
 * (RECORD-SHEET-CHANGE-NO-CAUSE).
 *
 * @param {string|null} actorId
 * @param {number} delta
 * @param {{ restore?: boolean, options?: Object }} [opts]
 * @returns {Promise<{ ok: boolean, reason?: "no-vehicle"|"battered"|"refused", error?: string,
 *   name?: string|null, before?: number, after?: number }>}
 */
export async function changeIntegrity(actorId, delta, { restore = false, options = undefined } = {}) {
  const ship = actorId ? getShip(actorId) : null;
  if (!ship) return { ok: false, reason: "no-vehicle" };
  const before = Number(ship.integrity ?? 0);
  const at = { name: ship.name ?? null, before };
  if (delta > 0 && !restore && isShipBattered(actorId)) return { ok: false, reason: "battered", ...at };
  try {
    const updated = await updateShip(actorId, { integrity: before + delta }, { options });
    return { ok: true, ...at, after: Number(updated?.integrity ?? before + delta) };
  } catch (err) {
    return { ok: false, reason: "refused", error: String(err?.message ?? err), ...at };
  }
}

/**
 * Keep a starship's STARSHIP asset conditions and its native impacts one fact
 * (STARSHIP-ASSET-CONDITIONS-UNSYNCED). The native `system.debility.battered`
 * / `cursed` are canonical (decisions.md → "Starship battered: the native
 * sheet field is canonical"); the asset's Battered / Cursed conditions are
 * their mirror, and both are marked on the sheet:
 *   - the starship sheet's impact toggle (an `updateActor` touching the
 *     debility) → the asset's conditions follow it, a Cursed un-ticked there
 *     too: the sheet's clear stands (issue #364 STARSHIP-SHEET-CURSED-TOGGLE);
 *   - the asset card's condition box (an `updateItem` of a Command Vehicle
 *     asset touching its conditions, not the mirror's own write) → the
 *     native impacts are written through updateShip (cursed only set, never
 *     cleared), whose write-through puts the asset back in step. A starship
 *     the module holds no record of has its impacts written directly — and
 *     its cursed is permanent too: the un-tick is not written, and the box is
 *     ticked again (issue #364 STARSHIP-UNTRACKED-CURSED-CLEAR).
 * Canonical GM only — an impact toggled while none is connected is mirrored
 * at the next canonical GM's world load (reconcileStarshipAssetConditions).
 * Never throws.
 */
export function registerStarshipConditionSync() {
  Hooks.on("updateActor", async (actor, change) => {
    try {
      if (!isCanonicalGM() || actor?.type !== "starship") return;
      const debility = change?.system?.debility;
      const flat = Object.keys(change ?? {}).some(k => k.startsWith("system.debility."));
      if (!debility && !flat) return;
      const native = actor.system?.debility ?? {};
      // The sheet's toggle is followed both ways — Cursed un-ticked there
      // included, for a starship with a record or without one. That is a GM's
      // hand edit of the canonical field and the one way to correct a
      // mistaken tick, so it stands: nothing here or in updateShip ticks it
      // back (the maintainer's decision, issue #364
      // STARSHIP-SHEET-CURSED-TOGGLE). Only the asset card's box, below, is
      // ticked again. The record's own `cursed` is not written here; it is
      // read from the sheet (registry.js withSheetNotes).
      await setCommandVehicleConditions(actor, { battered: !!native.battered, cursed: !!native.cursed });
    } catch (err) {
      console.warn(`${MODULE_ID} | starship conditions: mirroring ${actor?.name ?? "a starship"}'s impacts onto its STARSHIP asset failed:`, err?.message ?? err);
    }
  });
  Hooks.on("updateItem", async (item, change, options) => {
    try {
      if (!isCanonicalGM() || options?.[MODULE_ID]?.conditionMirror) return;
      const ship = item?.parent ?? null;
      if (ship?.type !== "starship" || !/command vehicle/i.test(String(item?.system?.category ?? ""))) return;
      if (change?.system?.conditions === undefined && !("system.conditions" in (change ?? {}))) return;
      const marked = readCommandVehicleConditions(ship);
      if (!marked) return;
      const native = ship.system?.debility ?? {};
      const updates = {};
      if (marked.battered !== !!native.battered) updates.battered = marked.battered;
      if (marked.cursed !== !!native.cursed) updates.cursed = marked.cursed;
      if (!Object.keys(updates).length) return;
      if (getShip(ship.id)) {
        await updateShip(ship.id, updates);
      } else {
        // A starship the module holds no record of: the impacts are written
        // straight to its sheet. Cursed is permanent there too (updateShip's
        // rule): the box's un-tick was written to the impact and cleared it.
        // It is not written, and the card's box is ticked again (issue #364
        // STARSHIP-UNTRACKED-CURSED-CLEAR; issue #362 AC54's on the record's path).
        const clearsCursed = updates.cursed === false;
        if (clearsCursed) delete updates.cursed;
        if (Object.keys(updates).length) {
          await ship.update(Object.fromEntries(Object.entries(updates).map(([k, v]) => [`system.debility.${k}`, v])));
        }
        if (clearsCursed) {
          console.warn(`${MODULE_ID} | Attempted to clear 'cursed' impact on ${ship.name ?? "a starship"} — this is permanent.`);
          await setCommandVehicleConditions(ship, { cursed: true });
        }
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | starship conditions: the STARSHIP asset's condition could not be written to ${item?.parent?.name ?? "its starship"}'s impacts:`, err?.message ?? err);
    }
  });
}

/**
 * World-load reconcile of each starship's STARSHIP asset conditions with its
 * native impacts (issue #364 SHEET-IMPACT-NO-GM-ASSET-STALE). The mirror above
 * (registerStarshipConditionSync) runs on the canonical GM, so an impact
 * toggled on the starship sheet while no GM was connected never reached the
 * asset card: its box kept the old value, and the next edit of that card's
 * conditions read the stale box as a fresh tick and wrote it to the impact —
 * a Battered, or a Cursed, cleared on the sheet was ticked again (against
 * decisions.md → "A Cursed un-ticked on the starship sheet stands").
 *
 * The canonical GM's load brings each asset's boxes to the native impacts —
 * the canonical store — before any such edit: every `starship` Actor, with a
 * module record or without one (the mirror serves both). Nothing is written
 * where the two agree, and the write is the mirror's own (`conditionMirror`,
 * which the `updateItem` branch skips). A box ticked on the asset card while
 * no GM was connected is the same disagreement seen from the other side, and
 * the two cannot be told apart at load — so the GMs are whispered what each
 * card showed and what it shows now. Never throws.
 *
 * @returns {Promise<{ mirrored: number }>} the starships whose asset card was written
 */
export async function reconcileStarshipAssetConditions() {
  const summary = { mirrored: 0 };
  if (!isCanonicalGM()) return summary;
  for (const actor of [...(globalThis.game?.actors ?? [])]) {
    if (actor?.type !== "starship") continue;
    try {
      const card = readCommandVehicleConditions(actor);
      if (!card) continue;
      const native = actor.system?.debility ?? {};
      const impacts = Object.fromEntries(["battered", "cursed"]
        .filter(key => typeof native[key] === "boolean").map(key => [key, native[key]]));
      if (!(await setCommandVehicleConditions(actor, impacts))) continue;
      summary.mirrored += 1;
      postConditionsReconciledNotice(actor.name, card, readCommandVehicleConditions(actor) ?? card);
    } catch (err) {
      console.warn(`${MODULE_ID} | starship conditions: reconciling ${actor?.name ?? "a starship"}'s STARSHIP asset with its impacts failed:`, err?.message ?? err);
    }
  }
  return summary;
}

/**
 * GM whisper: the world load found a starship's STARSHIP asset card and its
 * sheet's impacts disagreeing, and brought the card to the sheet
 * (reconcileStarshipAssetConditions). Which was edited while no GM was
 * connected cannot be known, so the GMs are told each box that changed and
 * how to put it right if the card was. Never throws.
 */
function postConditionsReconciledNotice(name, before, after) {
  const changed = ["battered", "cursed"].filter(key => before[key] !== after[key]);
  if (!changed.length) return;
  const label = (key) => key[0].toUpperCase() + key.slice(1);
  const lines = changed.map(key => `<li><strong>${label(key)}</strong>: the card showed it ${before[key] ? "ticked" : "clear"}, `
    + `the sheet has it ${after[key] ? "marked" : "clear"} — the card's box is ${after[key] ? "ticked" : "cleared"} now.</li>`).join("");
  const gmIds = globalThis.game?.users?.filter ? globalThis.game.users.filter(u => u.isGM).map(u => u.id) : [];
  Promise.resolve(globalThis.ChatMessage?.create?.({
    content: `<div class="sf-migrate-card"><div class="sf-migrate-label">◈ Ship impacts — the Starship asset card now matches the sheet</div>`
      + `<p><strong>${escapeHtml(name ?? "The ship")}</strong>: its Starship asset card and the impacts on its sheet disagreed — `
      + `one of them was changed while no GM was connected. The sheet's impacts are the ship's, so the card follows them:</p>`
      + `<ul>${lines}</ul><p>If the card was right, set the impact on the ship's sheet.</p></div>`,
    whisper: gmIds,
    flags:   { [MODULE_ID]: { shipConditionsReconciledNotice: true } },
  })).catch(err => console.warn(`${MODULE_ID} | starship conditions: the GM notice failed:`, err?.message ?? err));
}

/**
 * Clear the battered impact (costs 2 repair points in the Repair move).
 * Live caller: src/moves/repair.js applyRepairSpends. updateShip writes the
 * canonical native field (system.debility.battered) and the flag mirror.
 *
 * @param {string} actorId
 * @returns {Promise<Object>}
 */
export async function clearBattered(actorId) {
  return updateShip(actorId, { battered: false });
}

/**
 * Is this ship battered? The native starship field
 * `system.debility.battered` is canonical: the foundry-ironsworn starship
 * sheet's Battered toggle writes only that field, and sufferDialog's
 * "!battered" requirement reads it. The module flag's `battered` is a
 * write-through mirror (updateShip) that nothing else sets true, so reading
 * it alone missed every sheet-marked impact. The flag is consulted only when
 * the host document carries no native debility field (a legacy host).
 *
 * @param {Actor|string|null} actorOrId  the ship Actor, or its id
 * @returns {boolean}
 */
export function isShipBattered(actorOrId) {
  const document = typeof actorOrId === "string"
    ? getEntityDocument("ship", actorOrId)
    : (actorOrId ?? null);
  if (!document) return false;
  const native = document.system?.debility?.battered;
  if (typeof native === "boolean") return native;
  return !!readEntityFlag("ship", document)?.battered;
}

/**
 * Is this ship cursed? As isShipBattered: the native starship field
 * `system.debility.cursed` is canonical, the module flag's `cursed` its
 * write-through mirror, read only for a legacy host with no native field.
 * Read by Withstand Damage's at-0 cost card, whose "Mark the vehicle as
 * cursed" is not offered once it is (sufferCard.js optionContext, issue #362
 * D8).
 *
 * @param {Actor|string|null} actorOrId  the ship Actor, or its id
 * @returns {boolean}
 */
export function isShipCursed(actorOrId) {
  const document = typeof actorOrId === "string"
    ? getEntityDocument("ship", actorOrId)
    : (actorOrId ?? null);
  if (!document) return false;
  const native = document.system?.debility?.cursed;
  if (typeof native === "boolean") return native;
  return !!readEntityFlag("ship", document)?.cursed;
}

function generateId() {
  try { return foundry.utils.randomID(); }
  catch { return Math.random().toString(36).slice(2, 10); }
}


// ─────────────────────────────────────────────────────────────────────────────
// SEED — populate a freshly-created starship Actor from oracle rolls
// ─────────────────────────────────────────────────────────────────────────────
//
// Two functions, one per branch of the createActor hook in src/index.js,
// which runs when a user creates a `type='starship'` Actor via the Foundry
// sidebar (or any path that doesn't already pre-populate the flag payload).
// The hook handles the gating: with the auto-seed setting off it calls
// registerStarshipActorLight (a blank, registered ship to Finalise later);
// with it on, seedStarshipActor does the actual roll + write + silent
// portrait. The Entity Panel's Finalise and the Quickstart call
// seedStarshipActor too.
//
// Skip detection lives in the hook (notes / type / firstLook already set).
// seedStarshipActor assumes seeding is wanted by the time it's called.

/**
 * Light registration for a freshly-created starship Actor when the auto-seed
 * setting is OFF (the default — see FOLDER-002 finalize-first). Sets a minimal
 * `flags[MODULE].ship` payload (no oracle rolls, modules, notes, or art) and
 * registers the Actor in `campaignState.shipIds`, so the blank ship appears in
 * the Entities panel with a ✦ Finalise button. Idempotent — skips an Actor that
 * already carries a ship payload.
 *
 * @param {Actor} actor
 * @param {Object} [campaignState]
 * @returns {Promise<Object|null>} the minimal ship payload, or null
 */
export async function registerStarshipActorLight(actor, campaignState) {
  if (!actor || actor.type !== "starship") return null;
  if (actor.flags?.[MODULE_ID]?.[FLAG_KEY]) return actor.flags[MODULE_ID][FLAG_KEY];

  const now = new Date().toISOString();
  const id  = actor.flags?.[MODULE_ID]?.entityId || generateId();
  const ship = {
    ...ShipSchema,
    ...birthIntegrity(actor),   // reconciled only beside a STARSHIP asset (issue #362 AC25)
    _id:              id,
    name:             actor.name,
    isCommandVehicle: actorHasCommandVehicleAsset(actor),
    createdAt:        now,
    updatedAt:        now,
  };

  try {
    await actor.update({
      [`flags.${MODULE_ID}.${FLAG_KEY}`]:  ship,
      [`flags.${MODULE_ID}.entityType`]:   actor.flags?.[MODULE_ID]?.entityType ?? "ship",
      [`flags.${MODULE_ID}.entityId`]:     id,
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | registerStarshipActorLight: update failed:`, err?.message ?? err);
    return null;
  }

  // The store first, the caller's copy once the world took it (issue #331 X35).
  const listed = await registerEntityId(campaignState, "shipIds", actor.id, { label: "ship" }).catch(err => {
    console.warn(`${MODULE_ID} | registerStarshipActorLight: shipIds persist failed:`, err);
    // Told, not only logged: the Entities panel shows the ship, but no list
    // names it — getCommandVehicle, SHIP POSITION and Withstand Damage skip
    // it until the next load lists it (issue #337 Y34).
    warnEntityNotRegistered("starship", actor.name);
    return false;
  });
  if (listed) campaignState.shipIds.push(actor.id);

  return ship;
}

/**
 * Roll oracles to populate a starship's type / first-look / mission,
 * persist to both the module flag payload and `system.notes` (HTML so
 * the starship sheet renders it), and trigger a silent portrait
 * generation when an OpenRouter API key is configured.
 *
 * Does not rename the Actor — the user-supplied name is authoritative.
 *
 * @param {Actor} actor          — a freshly-created type='starship' Actor
 * @param {Object} campaignState — current campaign state (used for region
 *                                 and to thread campaignState through the
 *                                 art pipeline)
 * @param {Object} [opts]
 * @param {number} [opts.moduleLimit] — cap on the modules installed
 * @param {string} [opts.finalizedAt] — the Entity Panel's Finalise
 *   (finalize.js): stamped into the payload this seed writes, so the panel
 *   switches to Regenerate and a repeat Finalise leaves Notes alone
 * @returns {Promise<Object|null>} — the resulting ship payload, or null
 *                                   on a non-fatal failure
 */
export async function seedStarshipActor(actor, campaignState, opts = {}) {
  if (!actor || actor.type !== "starship") return null;

  // Dynamic imports keep this file's static import graph small and avoid
  // a circular pull when entityExtractor pulls in updateShip from here.
  const { rollOracle } = await import("../oracles/roller.js");

  const region = resolveActiveRegion(campaignState);
  const missionTable = `starship_mission_${region}`;

  // A type whose row names a mission ("Multipurpose", or Fleet → "Starship
  // Mission") rolls this region's mission table, as the seed's own mission
  // does — it rolled the Terminus one in every region (issue #338 D5's rule;
  // known-issues SHIP-SEED-MISSION-REGION).
  const rolledType      = rollSingleShipType(rollOracle, { region });
  const rolledFirstLook = safeRoll(rollOracle, "starship_first_look");
  const rolledMission   = safeRoll(rollOracle, missionTable);

  if (!rolledType && !rolledFirstLook && !rolledMission) {
    console.warn(`${MODULE_ID} | seedStarshipActor: all oracle rolls empty for ${actor.id}`);
    return null;
  }

  const portraitSource = [
    rolledType,
    rolledFirstLook,
  ].filter(Boolean).join(". ");

  // Preserve any existing module flag payload (migrator may have set fields
  // we shouldn't overwrite even when others are empty). Defaults from
  // ShipSchema fill in anything the migrator left unset.
  const existing = actor.flags?.[MODULE_ID]?.ship ?? {};
  const now = new Date().toISOString();
  const id  = existing._id || generateId();
  // The fields the seed writes. Only these are written — by path, onto the
  // record as it is when the write lands, as seedConnectionActor does since
  // issue #326 W69: the record is read here, before the module install and
  // the Notes' narrator call, and writing that snapshot whole reverted what
  // landed meanwhile — a `!at` position, a Withstand Damage / Repair
  // integrity change, the STARSHIP asset's command-vehicle sync, a tier
  // detail, a rename (issue #331 X32).
  const seededFields = {
    type:       existing.type      || rolledType      || "",
    firstLook:  existing.firstLook || rolledFirstLook || "",
    mission:    existing.mission   || rolledMission   || "",
    portraitSourceDescription: existing.portraitSourceDescription || portraitSource,
    ...(opts.finalizedAt ? { finalizedAt: opts.finalizedAt } : {}),
    updatedAt:  now,
  };
  const ship = { ...ShipSchema, ...existing, _id: id, name: actor.name, ...seededFields };

  // F18: install canonical Modules that match the rolled identity. Pure mapping
  // (no LLM/IO) runs first; the install step fetches each asset from the
  // starforgedassets compendium and embeds it on the actor. Failures here are
  // non-fatal — a missing compendium, an offline Forge, or a pack-index miss
  // logs and continues without aborting the rest of the seed. Installed before
  // the Notes are written, so the prose describes the modules the ship has.
  await installModulesForRolledIdentity(
    actor,
    { type: ship.type, firstLook: ship.firstLook, mission: ship.mission },
    Number.isFinite(opts.moduleLimit) ? { limit: opts.moduleLimit } : {},
  ).catch(err =>
    console.warn(`${MODULE_ID} | seedStarshipActor: module install failed:`, err?.message ?? err));

  // Atmospheric Notes: ask the narrator model to turn the oracle rolls into a
  // short introduction (prose + a compact fact line), grounded in the ship's
  // installed modules (v1.6.1 F7: a ship carrying a Research Lab was written
  // up as a carrier launching fighters — the prompt never saw its modules).
  // Falls back to the bare oracle bullet list when no Claude key is set or
  // the call fails.
  const notesHtml = await composeStarshipNotesHtml({
    type:      ship.type,
    firstLook: ship.firstLook,
    mission:   ship.mission,
    region,
    name:      ship.name,
    modules:   installedModuleNames(actor),
  });

  try {
    // Single atomic update — writes notes + all three module flag fields
    // in one document write. Earlier versions split this into a sequence
    // of `setFlag` calls; that opened a race where any observer (a Quench
    // test polling on the ship flag, or another hook) could read the
    // document between the first and last setFlag and see only some of
    // the fields populated. Foundry V13 auto-creates intermediate paths
    // in dot-notation flag writes, so this single update form is safe.
    // The Notes tab keeps everything but the seed's own marked introduction
    // (issue #338 D4): the GM's paragraphs, an `!ship envision` / `!ship
    // history` section, a ⤴ promoted detail (issue #335 Y12) and the portrait
    // block (issue #322 V30) — a regenerated flavour keeps the existing
    // portrait, which generatePortrait does not attach again.
    // The record as it is now: the seeded fields over it; the schema's
    // defaults, the id and the creation stamp only where it has none; the
    // name as the Actor holds it now; and the command-vehicle flag only when
    // it turns true (the asset sync may have set it meanwhile).
    const current = actor.flags?.[MODULE_ID]?.ship ?? {};
    const fields = { ...seededFields, name: actor.name };
    // A record with no integrity of its own yet is born beside the STARSHIP
    // asset's track when the ship carries one (issue #362 AC25); one that
    // holds integrity is never stamped here — only a write beside the track
    // reconciles it (issue #347 AB08).
    const born = current.integrity === undefined ? birthIntegrity(actor) : {};
    for (const [key, value] of Object.entries({ ...ShipSchema, ...born, _id: id, description: "", createdAt: now })) {
      if (current[key] === undefined && !(key in fields)) fields[key] = value;
    }
    if (!current.isCommandVehicle && actorHasCommandVehicleAsset(actor)) fields.isCommandVehicle = true;
    const fieldPaths = Object.fromEntries(Object.entries(fields)
      .map(([key, value]) => [`flags.${MODULE_ID}.ship.${key}`, value]));
    await actor.update({
      "system.notes":                      writeSeedIntro(actor.system?.notes, markSeedIntro(notesHtml)),
      ...fieldPaths,
      [`flags.${MODULE_ID}.entityType`]:   actor.flags?.[MODULE_ID]?.entityType ?? "ship",
      [`flags.${MODULE_ID}.entityId`]:     actor.flags?.[MODULE_ID]?.entityId   ?? id,
    });
  } catch (err) {
    console.error(`${MODULE_ID} | seedStarshipActor: update failed:`, err);
    return null;
  }
  // The record as written, for the portrait and the deck plan below.
  Object.assign(ship, ShipSchema, actor.flags?.[MODULE_ID]?.ship ?? {}, seededFields, { _id: id, name: actor.name });

  // Register on campaignState.shipIds if not already tracked (e.g. sidebar
  // creation didn't go through createShip()).
  // The store first, the caller's copy once the world took it (issue #331 X35).
  const listed = await registerEntityId(campaignState, "shipIds", actor.id, { label: "ship" }).catch(err => {
    console.warn(`${MODULE_ID} | seedStarshipActor: shipIds persist failed:`, err);
    warnEntityNotRegistered("starship", actor.name);   // the next load lists it (issue #337 Y34)
    return false;
  });
  if (listed) campaignState.shipIds.push(actor.id);

  // Silent portrait — made where an OpenRouter key lives: here, else asked of
  // the GM holding one (AUTOSEED-KEYLESS-CANONICAL). Failures stay silent.
  if (portraitSource) {
    try {
      const { generatePortraitWhereKeyLives } = await import("../art/portraitRouting.js");
      await generatePortraitWhereKeyLives(actor.id, "ship", ship, campaignState ?? {});
    } catch (err) {
      console.warn(`${MODULE_ID} | seedStarshipActor: portrait generation failed:`, err);
    }
  }

  // Battle Stations! deck-plan Scene (mini-game Phase A). Gated inside
  // maybeCreateShipMapScene: command vehicle only, `shipMapEnabled` on, and
  // idempotent. Default-off setting keeps the fast quickstart loop unslowed.
  // Never fatal to the seed.
  try {
    const { maybeCreateShipMapScene } = await import("../moves/shipMapScene.js");
    await maybeCreateShipMapScene(actor, ship, campaignState ?? {});
  } catch (err) {
    console.warn(`${MODULE_ID} | seedStarshipActor: ship-map scene generation failed:`, err?.message ?? err);
  }

  return ship;
}

/**
 * Install canonical Module assets onto a starship Actor whose rolled identity
 * suggests them. Idempotent: skips the install entirely if the actor already
 * carries any Module-category asset, so re-running the seed (or running it on
 * a starship the GM has hand-configured) never duplicates or overwrites
 * existing modules.
 *
 * Each module is fetched from the foundry-ironsworn `starforgedassets`
 * compendium and embedded as an `asset`-type Item via
 * `createEmbeddedDocuments`. The canonical asset carries its full ability
 * list, color, fields, and category — building the Item shape by hand would
 * lose those.
 *
 * @param {Actor} actor                                — starship Actor
 * @param {{ type?: string, firstLook?: string, mission?: string }} rolls
 * @returns {Promise<number>} — number of modules actually installed
 */
export async function installModulesForRolledIdentity(actor, rolls, opts = {}) {
  if (!actor || actor.type !== "starship") return 0;

  // Idempotency gate — bail if any Module-category asset is already present.
  const hasModule = (actor.items?.contents ?? []).some(
    it => it?.type === "asset" && it?.system?.category === "Module"
  );
  if (hasModule) return 0;

  const { pickModulesForRolledIdentity } = await import("./starshipModules.js");
  const slugs = pickModulesForRolledIdentity(
    rolls,
    Number.isFinite(opts.limit) ? { limit: opts.limit } : {},
  );
  if (slugs.length === 0) return 0;

  const { getCanonicalAsset } = await import("../system/ironswornPacks.js");
  const itemsData = [];
  for (const slug of slugs) {
    try {
      const doc = await getCanonicalAsset(slug);
      if (!doc) {
        console.warn(`${MODULE_ID} | installModulesForRolledIdentity: canonical asset not found for slug "${slug}"`);
        continue;
      }
      // Drop the compendium id so Foundry assigns a fresh one for the embedded copy.
      const data = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
      delete data._id;
      itemsData.push(data);
    } catch (err) {
      console.warn(`${MODULE_ID} | installModulesForRolledIdentity: lookup failed for "${slug}":`, err?.message ?? err);
    }
  }
  if (itemsData.length === 0) return 0;

  try {
    await actor.createEmbeddedDocuments("Item", itemsData);
    return itemsData.length;
  } catch (err) {
    console.warn(`${MODULE_ID} | installModulesForRolledIdentity: createEmbeddedDocuments failed:`, err?.message ?? err);
    return 0;
  }
}

function safeRoll(rollOracle, tableId, options = {}) {
  try {
    const r = rollOracle(tableId, options);
    return r?.result && r.result !== "—" ? r.result : "";
  } catch {
    return "";
  }
}

// Starship Type's 95–100 row, "Ships in conflict (roll twice)", as the roller
// resolves it ("Ships in conflict: A / B").
const SHIPS_IN_CONFLICT = /^Ships in conflict\b/i;
const SHIP_TYPE_REROLLS = 6;

/**
 * One ship's own type, rolled on Starship Type. The table is an encounter
 * table: its 95–100 "Ships in conflict" is two ships met fighting, not a type
 * one ship can have — a new ship got "Ships in conflict: A / B" as its single
 * type (known-issues SHIP-TYPE-IN-CONFLICT). That row is rolled again, a few
 * times at most ("" when every roll landed on it, as a refused roll is).
 * The ship seed and a detected ship's draft Confirm both roll by it.
 *
 * @param {Function} rollOracle — roller.js rollOracle
 * @param {{ region?: string }} [options] — passed to each roll
 * @returns {string}
 */
export function rollSingleShipType(rollOracle, options = {}) {
  for (let i = 0; i < SHIP_TYPE_REROLLS; i++) {
    const type = safeRoll(rollOracle, "starship_type", options);
    if (!SHIPS_IN_CONFLICT.test(type)) return type;
  }
  return "";
}

/**
 * The active sector's region, as a ship's seed rolls its tables:
 * "terminus" | "outlands" | "expanse" — the Terminus with no sector or region.
 * The ship seed and a detected ship's draft Confirm (entityExtractor's
 * rollFreshShipSeed) both roll by it, so a ship's type and mission agree.
 *
 * @param {Object} campaignState
 * @returns {string}
 */
export function resolveActiveRegion(campaignState) {
  const sectors = campaignState?.sectors ?? [];
  const active  = sectors.find(s => s?.id === campaignState?.activeSectorId);
  const region  = active?.region ?? "";
  if (["terminus", "outlands", "expanse"].includes(region)) return region;
  return "terminus";
}

function buildStarshipNotesHtml({ type, firstLook, mission, region }) {
  const lines = [];
  if (type)      lines.push(`<li><strong>Type:</strong> ${escapeHtml(type)}</li>`);
  if (firstLook) lines.push(`<li><strong>First look:</strong> ${escapeHtml(firstLook)}</li>`);
  if (mission)   lines.push(`<li><strong>Mission (${escapeHtml(region)}):</strong> ${escapeHtml(mission)}</li>`);
  if (!lines.length) return "";
  return `<p><em>Oracle-seeded starship details:</em></p><ul>${lines.join("")}</ul>`;
}

/**
 * Compose the Notes HTML for a seeded starship. Tries a narrator-model call to
 * turn the oracle rolls into a short atmospheric introduction (prose), then
 * appends a compact fact line so the raw rolls stay visible. Falls back to the
 * plain oracle bullet list when no Claude key is configured or the call fails —
 * Notes generation must never block actor seeding.
 */
async function composeStarshipNotesHtml({ type, firstLook, mission, region, name, modules = [] }) {
  const facts = [type, firstLook, mission].filter(Boolean);
  if (!facts.length) return "";

  const prose = await generateStarshipIntroProse({ type, firstLook, mission, name, modules })
    .catch(() => null);

  if (!prose) {
    return buildStarshipNotesHtml({ type, firstLook, mission, region });
  }

  const paras = prose
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${escapeHtml(p).replace(/\n+/g, " ")}</p>`)
    .join("");
  const factLine = facts.map(escapeHtml).join(" &middot; ");
  return `${paras}<p><em>${factLine}</em></p>`;
}

/**
 * Single narrator-model (Sonnet by default) call that turns the starship
 * oracle rolls into a 2-3 sentence second-person introduction. Returns null
 * (caller falls back) when no Claude key is set or the call yields nothing.
 * All Anthropic traffic goes through src/api-proxy.js per the architecture
 * constraint in CLAUDE.md.
 */
async function generateStarshipIntroProse({ type, firstLook, mission, name, modules = [] }) {
  const apiKey = readClaudeKey();
  if (!apiKey) return null;

  const { apiPost } = await import("../api-proxy.js");
  const model = readModuleSetting("narrationModel") || "claude-sonnet-5-5";
  const tone  = readModuleSetting("narrationTone")  || "wry";

  const system =
    `You are the narrator for an Ironsworn: Starforged solo campaign. ` +
    `Tone: ${tone}. Write a short (2-3 sentence) atmospheric introduction to ` +
    `the player's starship, grounded ONLY in the details provided. ` +
    `Address the player in second person ("your ship", "you"). Evocative but ` +
    `spare. Plain prose only — no headings, lists, or markdown. Do not invent ` +
    `proper nouns, crew, factions, or plot beyond what the details imply.` +
    (modules.length
      ? ` The installed modules are what the ship can actually do: describe no ` +
        `weapon, bay or system they don't include, whatever the type suggests.`
      : "");

  const userMsg = [
    name      ? `Ship name: ${name}`       : null,
    type      ? `Type: ${type}`            : null,
    firstLook ? `First look: ${firstLook}` : null,
    mission   ? `Mission: ${mission}`      : null,
    modules.length ? `Installed modules: ${modules.join(", ")}` : null,
  ].filter(Boolean).join("\n");

  const body = {
    model,
    max_tokens: 220,
    system:   [{ type: "text", text: system }],
    messages: [{ role: "user", content: userMsg }],
  };
  const headers = {
    "Content-Type":      "application/json",
    "x-api-key":         apiKey,
    "anthropic-version": "2023-06-01",
  };

  const data = await apiPost("https://api.anthropic.com/v1/messages", headers, withTableSafety(body), { label: "shipIntro" });
  const text = (data?.content ?? [])
    .filter(b => b.type === "text")
    .map(b => b.text)
    .join("")
    .trim();
  return text || null;
}

function readClaudeKey() {
  try { return globalThis.game?.settings?.get(MODULE_ID, "claudeApiKey") || null; }
  catch { return null; }
}

/** The names of the Module assets on a starship Actor. */
function installedModuleNames(actor) {
  const raw   = actor?.items?.contents ?? actor?.items ?? [];
  const items = Array.isArray(raw) ? raw : [];
  return items
    .filter(i => i?.type === "asset" && /module/i.test(String(i.system?.category ?? "")))
    .map(i => String(i.name ?? "").trim())
    .filter(Boolean);
}

function readModuleSetting(key) {
  try { return globalThis.game?.settings?.get(MODULE_ID, key); }
  catch { return undefined; }
}

function escapeHtml(s) {
  if (typeof s !== "string") return "";
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}


/**
 * Inspect a freshly-created starship Actor and return true when it looks
 * like it already has detail the user (or another code path) set. The
 * createActor hook uses this to decide whether to skip the auto-seed.
 *
 * Treats any of the following as "already populated":
 *   - Non-empty `system.notes` (the user typed something into the Notes
 *     field, OR the system's HTMLField default isn't the empty string —
 *     we normalise on strip).
 *   - Non-empty `flags[MODULE].ship.type` (createShip-with-seed already
 *     produced detail).
 *   - Non-empty `flags[MODULE].ship.firstLook`.
 *
 * @param {Actor} actor
 * @returns {boolean}
 */
export function starshipHasSeedDetail(actor) {
  if (!actor || actor.type !== "starship") return false;
  const notes = actor.system?.notes ?? "";
  if (typeof notes === "string" && notes.replace(/<[^>]*>/g, "").trim()) return true;
  const flag = actor.flags?.[MODULE_ID]?.ship ?? null;
  if (flag?.type && String(flag.type).trim()) return true;
  if (flag?.firstLook && String(flag.firstLook).trim()) return true;
  return false;
}
