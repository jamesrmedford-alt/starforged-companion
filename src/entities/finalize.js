/**
 * STARFORGED COMPANION
 * src/entities/finalize.js — entity finalize lifecycle (T1)
 *
 * A "finalize" step generates a richer, Actor-grounded narrator description for
 * an entity and (first-time only) a portrait, then marks the record finalized.
 * It is invoked explicitly — from the entity panel's Finalize button, or its
 * Regenerate-flavour button (force) — never automatically (decisions.md → entity
 * finalize lifecycle: D1 hybrid trigger, D2 leave-and-manual-regen).
 *
 * Scope: the five Actor-hosted types (`supportsFinalize`). A settlement,
 * planet or location gets the flavour pass below. A ship or a connection (an
 * NPC card) — created blank (FOLDER-002 finalize-first) and populated on
 * demand — runs its oracle / module / art seed instead (`finalizeViaSeed`:
 * seedStarshipActor / seedConnectionActor), under the same completion
 * contract. faction / creature live on journals and stay out of this
 * affordance.
 *
 * Generation is grounded ONLY in the entity's stored fields (the migration's
 * flag payload). Art respects the generate-once / locked rule: a portrait is
 * triggered only when the entity has none, so a flavour regeneration never
 * clobbers or re-bills an existing portrait (art has its own one-time regen).
 *
 * All Anthropic traffic goes through src/api-proxy.js per the CLAUDE.md
 * architecture constraint; image generation goes through generatePortrait,
 * which routes to src/art/openRouterImage.js.
 */

import { apiPost } from "../api-proxy.js";
import { withTableSafety } from "../context/safety.js";
import { generatePortrait } from "../art/generator.js";
import { getShip,       updateShip }       from "./ship.js";
import { getSettlement, updateSettlement } from "./settlement.js";
import { getPlanet,     updatePlanet }     from "./planet.js";
import { getLocation,   updateLocation }   from "./location.js";
import { getConnection }                   from "./connection.js";

const MODULE_ID     = "starforged-companion";
const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = "claude-sonnet-5-5";
const MAX_TOKENS    = 310;   // was 240 — Haiku 5.5 counts the same text as about 30% more tokens than Haiku 4.5 (the narration model may be Haiku)

const GETTERS = {
  ship:       getShip,
  settlement: getSettlement,
  planet:     getPlanet,
  location:   getLocation,
  connection: getConnection,
};

// Types whose ✦ Finalise runs the full oracle/module/art SEED (FOLDER-002
// finalize-first), rather than the generic single-field flavour pass. These
// are created blank and populated on demand.
const SEED_FINALIZE_TYPES = new Set(["ship", "connection"]);

const UPDATERS = {
  ship:       updateShip,
  settlement: updateSettlement,
  planet:     updatePlanet,
  location:   updateLocation,
};

const TYPE_LABELS = {
  ship:       "starship",
  settlement: "settlement",
  planet:     "planet",
  location:   "location",
};

// Salient, grounded fields per type — fed to the narrator so the description
// stays anchored to what the oracles / detector already established.
const FLAVOR_FIELDS = {
  ship:       ["type", "firstLook", "mission"],
  settlement: ["location", "population", "authority", "trouble", "projects"],
  planet:     ["type", "atmosphere", "life", "observedFromSpace"],
  location:   ["type", "region", "status", "firstLook", "feature", "peril", "opportunity"],
};

/** @returns {boolean} whether a typeKey is eligible for the finalize affordance. */
export function supportsFinalize(typeKey) {
  return Object.prototype.hasOwnProperty.call(GETTERS, typeKey);
}

/**
 * Build the grounded flavour prompt. Pure — no Foundry/IO — so it's unit
 * testable. Returns `{ system, user }`.
 *
 * @param {string} typeKey
 * @param {Object} record   the entity flag payload
 * @param {string} [tone]
 */
export function buildEntityFlavorPrompt(typeKey, record, tone = "wry") {
  const label = TYPE_LABELS[typeKey] ?? "location";
  const system =
    `You are the narrator for an Ironsworn: Starforged solo campaign. ` +
    `Tone: ${tone}. Write a vivid but spare ${label} description in 2-4 ` +
    `sentences of plain prose — no headings, lists, or markdown. Ground it ` +
    `ONLY in the details provided; do not invent proper nouns, characters, ` +
    `factions, or plot beyond what those details imply.`;

  const fieldLines = (FLAVOR_FIELDS[typeKey] ?? [])
    .map(k => [k, record?.[k]])
    .filter(([, v]) => v !== undefined && v !== null && v !== "" &&
                       !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `- ${k}: ${Array.isArray(v) ? v.join(", ") : v}`);

  const titleLabel = label.charAt(0).toUpperCase() + label.slice(1);
  const user = [
    `${titleLabel}: ${record?.name ?? "Unknown"}`,
    fieldLines.length ? `Known details:\n${fieldLines.join("\n")}` : null,
    record?.description ? `Current notes: ${stripTags(record.description)}` : null,
  ].filter(Boolean).join("\n\n");

  return { system, user };
}

/** Whether an Actor's Notes tab holds any text (an embedded portrait alone is none). */
function notesHaveText(actor) {
  const notes = actor?.system?.notes;
  return typeof notes === "string" && !!notes.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

/**
 * Whether a ship's seed has already run: an identity rolled (type, first look
 * or mission) and Notes that hold text — the Auto-Seed's introduction. A ship
 * made by hand has no identity, whatever its Notes hold: they are the GM's.
 */
function shipAlreadySeeded(actor, record) {
  const rolled = ["type", "firstLook", "mission"].some(key => String(record?.[key] ?? "").trim());
  return rolled && notesHaveText(actor);
}

/**
 * Run the oracle/module/art seed for a ship or connection Actor as its Finalise
 * action, under the generic path's completion contract: a finalized record is
 * left untouched unless `force` (Regenerate) is set, and a successful seed
 * stamps `finalizedAt` in the record it writes. A ship's Finalise re-ran its
 * seed on every press — a fresh introduction written over Notes the GM had
 * edited, and another narrator call — and stamped nothing, so the Entity Panel
 * kept offering Finalise instead of Regenerate (issue #311 P07). Never throws.
 */
async function finalizeViaSeed(typeKey, hostId, campaignState, force) {
  const actor = globalThis.game?.actors?.get?.(hostId) ?? null;
  if (!actor) return { ok: false, reason: "not-found" };
  const existing = actor.flags?.[MODULE_ID]?.[typeKey] ?? null;
  if (existing?.finalizedAt && !force) {
    return { ok: true, reason: "already-finalized", record: existing };
  }
  const finalizedAt = new Date().toISOString();
  try {
    if (typeKey === "ship") {
      const { seedStarshipActor } = await import("./ship.js");
      // A ship the Auto-Seed already populated is stamped by its first
      // Finalise, nothing else: the connection contract (issue #311 P07,
      // `seeded`) — re-seeding it asked the narrator again (issue #331 X34).
      // The seed keeps the rest of the Notes tab now, so a ship made by hand
      // — no rolled identity, its Notes the GM's own — is seeded by its
      // Finalise, its Notes kept (issue #338 D4: the stamp left ↻ Regenerate
      // the only way to its type / first look / mission). A ship with empty
      // Notes is seeded, its rolled type kept; ↻ Regenerate (`force`) stays
      // the re-write path.
      if (!force && shipAlreadySeeded(actor, existing)) {
        try {
          await actor.update({ [`flags.${MODULE_ID}.ship.finalizedAt`]: finalizedAt });
        } catch (err) {
          console.warn(`${MODULE_ID} | finalizeEntity(ship): finalise stamp failed:`, err?.message ?? err);
          return { ok: false, reason: "seed-failed" };
        }
        return { ok: true, reason: "finalized", record: { ...(actor.flags?.[MODULE_ID]?.ship ?? existing ?? {}), finalizedAt }, artTriggered: false };
      }
      const ship = await seedStarshipActor(actor, campaignState ?? {}, { finalizedAt });
      return ship
        ? { ok: true, reason: force ? "regenerated" : "finalized", record: ship, artTriggered: true }
        : { ok: false, reason: "seed-failed" };
    }
    // connection
    const { seedConnectionActor } = await import("./connection.js");
    const conn = await seedConnectionActor(actor, campaignState ?? {}, { force, finalizedAt });
    return conn
      ? { ok: true, reason: force ? "regenerated" : "finalized", record: conn, artTriggered: true }
      : { ok: false, reason: "seed-failed" };
  } catch (err) {
    console.warn(`${MODULE_ID} | finalizeEntity(${typeKey}): seed failed:`, err?.message ?? err);
    return { ok: false, reason: "seed-failed" };
  }
}

/**
 * Finalize an entity: generate grounded flavour, write it to the record
 * (description + portraitSourceDescription + finalizedAt), and trigger a
 * first-time portrait when the entity has none.
 *
 * Idempotent: a finalized record is left untouched unless `force` is set (the
 * Regenerate-flavour path). Returns a result object — never throws.
 *
 * @param {string} typeKey
 * @param {string} hostId        the host document id (Actor id for these types)
 * @param {Object} campaignState
 * @param {{ force?: boolean }} [opts]
 * @returns {Promise<{ ok: boolean, reason: string, record?: Object, artTriggered?: boolean }>}
 */
export async function finalizeEntity(typeKey, hostId, campaignState, { force = false } = {}) {
  // Ship + connection are populated by their oracle/module/art seed (oracles →
  // Notes/Characteristics, modules, narrator flavour, portrait + token) rather
  // than the generic single-field flavour pass. The ✦ Finalise button runs it.
  if (SEED_FINALIZE_TYPES.has(typeKey)) {
    return finalizeViaSeed(typeKey, hostId, campaignState, force);
  }

  const getter  = GETTERS[typeKey];
  const updater = UPDATERS[typeKey];
  if (!getter || !updater) return { ok: false, reason: "unsupported-type" };

  let record;
  try { record = getter(hostId); }
  catch { record = null; }
  if (!record) return { ok: false, reason: "not-found" };

  if (record.finalizedAt && !force) {
    return { ok: true, reason: "already-finalized", record };
  }

  const flavor = await generateEntityFlavor(typeKey, record).catch(err => {
    console.warn(`${MODULE_ID} | finalizeEntity: flavour generation failed:`, err?.message ?? err);
    return null;
  });
  if (!flavor) return { ok: false, reason: "no-flavor" };

  let updated;
  try {
    updated = await updater(hostId, {
      description:               flavor,
      portraitSourceDescription: record.portraitSourceDescription || flavor,
      finalizedAt:               new Date().toISOString(),
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | finalizeEntity: write failed:`, err?.message ?? err);
    return { ok: false, reason: "write-failed" };
  }

  // First-time portrait only — never clobber or re-bill an existing/locked
  // portrait (decisions.md: art is generate-once/locked; flavour regen leaves
  // art alone — the panel has a separate one-time portrait regen).
  let artTriggered = false;
  if (!record.portraitId) {
    try {
      const asset = await generatePortrait(hostId, typeKey, updated ?? record, campaignState);
      artTriggered = !!asset;
    } catch (err) {
      console.warn(`${MODULE_ID} | finalizeEntity: portrait generation failed:`, err?.message ?? err);
    }
  }

  return { ok: true, reason: force ? "regenerated" : "finalized", record: updated, artTriggered };
}

/**
 * Stamp an entity as finalized and trigger a first-time portrait, using the
 * entity's existing description (or a caller-provided source) as the portrait
 * prompt source. Unlike `finalizeEntity`, this skips the Claude flavour call —
 * for callers that have already produced rich entity prose (e.g. the sector
 * creator's narrator stubs) and just need the portrait + finalize stamp without
 * paying for a second LLM round-trip or clobbering the existing description.
 *
 * Resolves `portraitSourceDescription` in this order:
 *   1. explicit `opts.portraitSourceDescription`
 *   2. existing `record.portraitSourceDescription`
 *   3. plain-text strip of `record.description`
 * If all three are empty, returns `no-source` without writing or billing art.
 *
 * Idempotent on `finalizedAt`: a record already stamped is a no-op.
 *
 * @param {string} typeKey
 * @param {string} hostId
 * @param {Object} campaignState
 * @param {{ portraitSourceDescription?: string|null }} [opts]
 * @returns {Promise<{ ok: boolean, reason: string, record?: Object, artTriggered?: boolean }>}
 */
export async function finalizeEntityArtOnly(typeKey, hostId, campaignState, opts = {}) {
  const { portraitSourceDescription = null } = opts;
  const getter  = GETTERS[typeKey];
  const updater = UPDATERS[typeKey];
  if (!getter || !updater) return { ok: false, reason: "unsupported-type" };

  let record;
  try { record = getter(hostId); }
  catch { record = null; }
  if (!record) return { ok: false, reason: "not-found" };

  if (record.finalizedAt) {
    return { ok: true, reason: "already-finalized", record };
  }

  const source = portraitSourceDescription
              || record.portraitSourceDescription
              || stripTags(record.description ?? "")
              || null;
  if (!source) return { ok: false, reason: "no-source" };

  let updated;
  try {
    updated = await updater(hostId, {
      portraitSourceDescription: source,
      finalizedAt:               new Date().toISOString(),
    });
  } catch (err) {
    console.warn(`${MODULE_ID} | finalizeEntityArtOnly: write failed:`, err?.message ?? err);
    return { ok: false, reason: "write-failed" };
  }

  let artTriggered = false;
  if (!record.portraitId) {
    try {
      const asset = await generatePortrait(hostId, typeKey, updated ?? record, campaignState);
      artTriggered = !!asset;
    } catch (err) {
      console.warn(`${MODULE_ID} | finalizeEntityArtOnly: portrait generation failed:`, err?.message ?? err);
    }
  }

  return { ok: true, reason: "finalized", record: updated, artTriggered };
}


// ─────────────────────────────────────────────────────────────────────────────
// Internal
// ─────────────────────────────────────────────────────────────────────────────

async function generateEntityFlavor(typeKey, record) {
  const apiKey = readSetting("claudeApiKey");
  if (!apiKey) return null;

  const model = readSetting("narrationModel") || DEFAULT_MODEL;
  const tone  = readSetting("narrationTone")  || "wry";
  const { system, user } = buildEntityFlavorPrompt(typeKey, record, tone);

  const body = {
    model,
    max_tokens: MAX_TOKENS,
    system:   [{ type: "text", text: system }],
    messages: [{ role: "user", content: user }],
  };
  const headers = {
    "Content-Type":      "application/json",
    "x-api-key":         apiKey,
    "anthropic-version": "2023-06-01",
  };

  const data = await apiPost(ANTHROPIC_URL, headers, withTableSafety(body), { label: "entityFlavor" });
  const text = (data?.content ?? [])
    .filter(b => b.type === "text")
    .map(b => b.text)
    .join("")
    .trim();
  return text || null;
}

function readSetting(key) {
  try { return globalThis.game?.settings?.get?.(MODULE_ID, key); }
  catch { return undefined; }
}

function stripTags(s) {
  return String(s ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
