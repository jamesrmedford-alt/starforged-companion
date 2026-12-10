/**
 * STARFORGED COMPANION
 * src/entities/location.js — Location-of-interest records (derelicts, vaults,
 * stations, anomalies, ruins), hosted on foundry-ironsworn `location` Actor
 * documents with `system.subtype` carrying our custom type discriminator
 * (Phase 3 of the Entity → Actor Migration).
 *
 * Native location-actor schema (vendor/foundry-ironsworn/src/module/actor/
 * subtypes/location.ts) carries `subtype`, `klass`, `description` only. Our
 * `type` (derelict / vault / station / anomaly / ruin / other) maps to
 * `system.subtype`. Everything else lives in flags.
 *
 * Field placement (per issue #228 (Entity → Actor Migration) §3.2):
 *   actor.system.subtype  = location.type
 *   actor.system.klass    = data.klass (a site's rolled class), else null
 *   actor.system.description ← location.description
 *   actor.flags[MODULE].location  ← full Starforged payload
 *   actor.flags[MODULE].entityType ← "location"
 *   actor.flags[MODULE].entityId   ← preserved _id
 */

import { getOrCreateSectorActorFolder } from "./folder.js";
import {
  getEntityDocument,
  readEntityFlag,
  writeEntityFlag,
  registerEntityId,
  adoptUnlistedEntityActor,
} from "./registry.js";

const MODULE_ID = "starforged-companion";
const FLAG_KEY  = "location";

export const LocationSchema = {
  _id:    "",
  name:   "",
  active: true,

  type:    "",  // "derelict" | "vault" | "station" | "anomaly" | "ruin" | "other"
  region:  "",  // sector/region label
  status:  "",  // "unexplored" | "visited" | "cleared" | "destroyed" | "unknown"

  firstLook:   "",
  feature:     "",
  peril:       "",
  opportunity: "",

  description: "",
  history:     "",
  notes:       "",

  // Art
  portraitId:                null,
  portraitSourceDescription: "",

  // Context injection
  narratorNotes:  "",

  // Optional parent links — sectorId drives per-sector folder placement
  sectorId:     null,
  // The settlement this place is within (issue #393 D3): a stall, a cantina,
  // a records office — a walk from the settlement and from its other places,
  // no journey's move. Written when a narration's draft of it is confirmed
  // (entityExtractor.js confirmDraft) and by the GM's `!within`; read by
  // settlementOfPlace, below. Null for a place of its own (a derelict, a vault).
  settlementId: null,

  // Narrator entity-discovery flags
  canonicalLocked: false,
  generativeTier:  [],

  createdAt: null,
  updatedAt: null,
};


export async function createLocation(data, campaignState, { persist = true } = {}) {
  // The location an earlier creation of this name made in this sector, whose
  // registration the world refused, is adopted, never a second one (issue #337 Y34).
  const adopted = await adoptUnlistedEntityActor(FLAG_KEY, "locationIds", data?.name, campaignState,
    { sectorId: data?.sectorId ?? campaignState?.activeSectorId ?? null, persist, label: "location" });
  if (adopted) return adopted;

  const now = new Date().toISOString();
  const id  = generateId();
  // The location's class (planetside / orbital / deep space) is the native
  // sheet's `system.klass`, not a record field: a generated vault's or
  // derelict's rolled class was dropped, so the sheet showed a blank class
  // and its derelict Type oracle was disabled (issue #326 W74).
  const { klass = null, ...fields } = data ?? {};

  const location = {
    ...LocationSchema,
    ...fields,
    _id:       id,
    sectorId:  data.sectorId ?? campaignState?.activeSectorId ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const folderId = await getOrCreateSectorActorFolder(location.sectorId, campaignState);

  const actor = await Actor.create({
    name:   location.name || "Unknown Location",
    type:   "location",
    folder: folderId,
    system: {
      subtype:     location.type || "other",
      klass:       typeof klass === "string" && klass.trim() ? klass.trim() : null,
      description: location.description ?? "",
    },
    flags:  {
      [MODULE_ID]: {
        [FLAG_KEY]:  location,
        entityType:  "location",
        entityId:    id,
      },
    },
  });

  // The store first, the caller's copy once the world took it (issue #331 X35).
  if (await registerEntityId(campaignState, "locationIds", actor.id, { label: "location", persist })) {
    campaignState.locationIds.push(actor.id);
  }

  return location;
}

export function getLocation(actorId) {
  try {
    return readEntityFlag("location", getEntityDocument("location", actorId));
  } catch {
    return null;
  }
}

/**
 * When the campaign's current location is a precursor vault or derelict,
 * return `{ kind, name, status }` (kind: "vault" | "derelict") — else null.
 * Used to make explore_a_waypoint's oracle seeds site-aware
 * (SITE-WAYPOINT-BLIND fix, 2026-07). Never throws.
 *
 * @param {Object} campaignState
 * @returns {{ kind: string, name: string, status: string } | null}
 */
export function getCurrentSiteKind(campaignState) {
  try {
    if (campaignState?.currentLocationType !== "location") return null;
    const loc = getLocation(campaignState.currentLocationId);
    if (!loc) return null;
    const kind = String(loc.type ?? "").toLowerCase();
    if (kind !== "vault" && kind !== "derelict") return null;
    return { kind, name: loc.name ?? "", status: loc.status ?? "" };
  } catch {
    return null;
  }
}

const listed = (ids, id) => Array.isArray(ids) && ids.includes(id);

/**
 * The settlement a recorded place is within (issue #393 D3): a settlement is
 * its own; a location's is its record's `settlementId`, while that settlement
 * is still on record (a deleted settlement holds nothing). Null for a planet,
 * a location of its own, and anything unrecorded. The one read of "within the
 * settlement": the walk, the whereabouts and the frame's guard all ask here.
 * Never throws.
 *
 * @param {string|null} placeId — a place's host document id (as `currentLocationId` holds one)
 * @param {Object} campaignState
 * @returns {string|null} the settlement's id
 */
export function settlementOfPlace(placeId, campaignState) {
  try {
    if (typeof placeId !== "string" || !placeId || !campaignState) return null;
    if (listed(campaignState.settlementIds, placeId)) return placeId;
    if (!listed(campaignState.locationIds, placeId)) return null;
    const within = getLocation(placeId)?.settlementId;
    return typeof within === "string" && within && listed(campaignState.settlementIds, within) ? within : null;
  } catch {
    return null;
  }
}

/**
 * The recorded locations within a settlement (settlementOfPlace's read, the
 * other way): `{ id, name }` of each, by its host document id. Never throws.
 *
 * @param {string|null} settlementId
 * @param {Object} campaignState
 * @returns {Array<{ id: string, name: string }>}
 */
export function locationsWithin(settlementId, campaignState) {
  try {
    if (typeof settlementId !== "string" || !settlementId || !listed(campaignState?.settlementIds, settlementId)) return [];
    const out = [];
    for (const id of campaignState.locationIds ?? []) {
      const record = getLocation(id);
      const name = String(record?.name ?? "").replace(/\s+/g, " ").trim();
      if (record?.settlementId === settlementId && name) out.push({ id, name });
    }
    return out;
  } catch {
    return [];
  }
}

export function listLocations(campaignState) {
  return (campaignState.locationIds ?? [])
    .map(id => getLocation(id))
    .filter(Boolean);
}

export async function updateLocation(actorId, updates) {
  const document = getEntityDocument("location", actorId);
  if (!document) throw new Error(`Location actor not found: ${actorId}`);

  const current = readEntityFlag("location", document) ?? {};
  const updated = {
    ...current,
    ...updates,
    _id:       current._id,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  };

  const systemPatch = {};
  if (updates.type !== undefined)        systemPatch["system.subtype"]     = updated.type || "other";
  if (updates.description !== undefined) systemPatch["system.description"] = updated.description ?? "";
  if (Object.keys(systemPatch).length) await document.update(systemPatch);

  await writeEntityFlag("location", document, updated);

  if (updates.name && updates.name !== document.name) {
    await document.update({ name: updates.name });
  }

  return updated;
}

function generateId() {
  try { return foundry.utils.randomID(); }
  catch { return Math.random().toString(36).slice(2, 10); }
}
