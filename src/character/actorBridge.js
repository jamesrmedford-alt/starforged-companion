// src/character/actorBridge.js
// Single module responsible for all Ironsworn Actor reads and writes.
// No other module accesses the Actor directly — everything goes through here.
// This isolates the foundry-ironsworn API surface so system changes only require
// updates in one place.

import { rankName } from "../schemas.js";
import { pageIsStale } from "../multiplayer/connectionWatch.js";
import { decodeHtmlEntities } from "../system/htmlEntities.js";

const MODULE_ID = "starforged-companion";

/**
 * A page whose connection to the server dropped writes no actor until it
 * reloads (STALE-PAGE-ACTOR-WRITES, the actor side of issue #347
 * AB19-STALE-CACHE-WRITES). A meter change is applied to the value this
 * client caches, and a stale cache may lack a change made meanwhile — a move
 * in flight on the page wrote its roller's sheet from it. Thrown where the
 * write would be made, so each writer's own refused-write path takes it
 * (persistResolution's meter failures and their Retry, a `{ ok: false,
 * reason: "refused" }`, a warned count).
 *
 * @param {string} label — the writer, for the error
 */
function refuseStaleActorWrite(label) {
  if (!pageIsStale()) return;
  throw new Error(`actorBridge | ${label}: not written — this page lost its connection to the server and may have missed what changed meanwhile; reload it to save changes`);
}

/** Run `write()` unless this page is stale — then a rejection (refuseStaleActorWrite). */
async function staleChecked(label, write) {
  refuseStaleActorWrite(label);
  return write();
}

// Hard floor for momentum during regular play. Matches the Starforged play kit
// ("MOMENTUM: -6 TO +10") and the vendor system's `MomentumField.MIN`. Note
// this is distinct from `momentumReset` — reset is the value momentum is set
// to when burned (starts at +2, drops with impacts) and is NOT a clamp floor.
const MOMENTUM_MIN = -6;

// All debility keys that count as "impacts" for momentum bounds.
// Per foundry-ironsworn source (#impactCount getter) and the Starforged play kit
// (p.1 "MAX MOMENTUM: STARTS AT +10 / REDUCE BY 1 FOR EACH IMPACT"), every marked
// impact reduces momentumMax by 1 and shifts momentumReset toward 0.
// First 10 are the Starforged play-kit list; the next 3 are Ironsworn-classic
// extras the vendor system also tracks; the last 2 are the sheet's custom
// impacts (the vendor's `custom1` / `custom2` ImpactFields, named by
// `custom1name` / `custom2name`), which its #impactCount counts like any other
// (READDEBILITIES-CUSTOM-COMMENT).
const IMPACT_KEYS = [
  'wounded', 'shaken', 'unprepared',                  // misfortunes
  'permanentlyharmed', 'traumatized',                 // lasting effects
  'doomed', 'tormented', 'indebted',                  // burdens
  'battered', 'cursed',                               // current vehicle
  'corrupted', 'encumbered', 'maimed',                // vendor extras (Ironsworn classic)
  'custom1', 'custom2',                               // the sheet's custom impacts
];

// In-memory cache of character snapshots, invalidated by the updateActor hook.
const _snapshotCache = new Map();


// ─────────────────────────────────────────────────────────────────────────────
// MODULE WRITES — said by the system, not the PC
// ─────────────────────────────────────────────────────────────────────────────

// The Actors this client is writing to right now through this bridge (id →
// writes in flight). The ironsworn system's change log ("log-changes": its
// preUpdateActor / preUpdateItem hooks post "+1 momentum (now 5)" as an emote
// spoken by the Actor) is created while the write that caused it is in
// flight, on the writing client: one posted for an Actor here is the module's
// change, not the player speaking (issue #348 PT14).
const _moduleWritesInFlight = new Map();
let _systemNoteAttributionRegistered = false;

/**
 * Write a document through the bridge: `doc.update(changes, options)`, with
 * the Actor it belongs to (itself, or an Item's parent) marked as written by
 * the module until the write settles (reattributeSystemNote).
 *
 * @param {ClientDocument} doc — an Actor, or an Item owned by one
 * @param {Object} changes
 * @param {Object} [options]
 * @returns {Promise<*>}
 */
async function moduleUpdate(doc, changes, options) {
  const owner = doc?.documentName === "Actor" ? doc : (doc?.parent ?? doc);
  const id    = typeof owner?.id === "string" ? owner.id : null;
  if (id) _moduleWritesInFlight.set(id, (_moduleWritesInFlight.get(id) ?? 0) + 1);
  try {
    return await (options === undefined ? doc.update(changes) : doc.update(changes, options));
  } finally {
    if (id) {
      const left = (_moduleWritesInFlight.get(id) ?? 1) - 1;
      if (left > 0) _moduleWritesInFlight.set(id, left);
      else _moduleWritesInFlight.delete(id);
    }
  }
}

/**
 * Run a write the module makes on an Actor's own documents — an Item it
 * creates there — with the Actor marked as written by the module until it
 * settles, as moduleUpdate marks an update (reattributeSystemNote). The
 * system's "Added The Escort" for a bond Item a draft's Confirm made was
 * posted as the PC speaking (issue #354 P2-16): the `suppressLog` the create
 * passes is read by the system's preCreateItem hook from the wrong argument
 * (the creation data, vendor chat-alert.ts), so the note is always posted.
 *
 * @param {Actor|null} actor
 * @param {() => Promise<*>} write
 * @returns {Promise<*>}
 */
async function moduleWriteOn(actor, write) {
  const id = typeof actor?.id === "string" ? actor.id : null;
  if (id) _moduleWritesInFlight.set(id, (_moduleWritesInFlight.get(id) ?? 0) + 1);
  try {
    return await write();
  } finally {
    if (id) {
      const left = (_moduleWritesInFlight.get(id) ?? 1) - 1;
      if (left > 0) _moduleWritesInFlight.set(id, left);
      else _moduleWritesInFlight.delete(id);
    }
  }
}

/**
 * Register the hook that has the ironsworn system's change log, for a change
 * the module made, said by the system rather than the PC: the emote "+1
 * momentum (now 5)" spoken by the PC read as the player speaking (issue #348
 * PT14). Once, at load (index.js).
 */
export function registerSystemNoteAttribution() {
  if (_systemNoteAttributionRegistered || typeof Hooks === "undefined") return;
  _systemNoteAttributionRegistered = true;
  Hooks.on("preCreateChatMessage", (message, data) => {
    // A change the module shows on a card of its own: the system's note for
    // it is not posted at all (withoutSystemNotes) — false cancels the create.
    if (_quietNotes > 0 && systemNoteOfModuleWrite(data) !== null) return false;
    // A change whose note follows a card still to be posted: held for the
    // caller, who posts it then (holdingSystemNotes) — the create is cancelled.
    const holder = _noteHolders.at(-1);
    const held = holder ? heldNoteData(data) : null;
    if (held) { holder.push(held); return false; }
    reattributeSystemNote(message, data);
    return undefined;
  });
}

let _quietNotes = 0;

// The lists system notes are being held in, the newest span last (holdingSystemNotes).
const _noteHolders = [];

/**
 * Run a module write with the ironsworn system's change notes for it held
 * rather than posted, and return them with the write's result — for a change
 * whose note belongs after a card that is not on the table yet. A fulfilled
 * vow's "… marked completed" is written before the Fulfill Your Vow's own roll
 * card is posted, and stood above it as if it were the cause (the long haul's
 * third live run, a64). The caller posts the notes once that card is up
 * (postSystemNotes); each is re-spoken as a posted one is (the system's line,
 * said by no Actor, the PC's name leading it). Only notes for Actors this
 * client's bridge is writing are held, as withoutSystemNotes drops them. A
 * write that throws has what it logged before then posted at once — a held
 * note is never lost with its span — and the error goes on to the caller.
 *
 * @param {() => Promise<*>} write
 * @returns {Promise<{ result: *, notes: Object[] }>} `notes`: ChatMessage creation data, in the order logged
 */
export async function holdingSystemNotes(write) {
  const notes = [];
  _noteHolders.push(notes);
  const release = () => {
    const at = _noteHolders.indexOf(notes);
    if (at >= 0) _noteHolders.splice(at, 1);
  };
  try {
    const result = await write();
    release();
    return { result, notes };
  } catch (err) {
    release();
    await postSystemNotes(notes);
    throw err;
  }
}

/**
 * Post the system notes a write's span held (holdingSystemNotes), in the order
 * they were logged. Never throws: a note the world refuses is logged.
 *
 * @param {Object[]} notes
 * @returns {Promise<void>}
 */
export async function postSystemNotes(notes) {
  for (const data of Array.isArray(notes) ? notes : []) {
    try {
      await ChatMessage.create(data);
    } catch (err) {
      console.warn(`${MODULE_ID} | actorBridge: a held system note could not be posted:`, err?.message ?? err);
    }
  }
}

/**
 * Run a module write whose change the module reports on a card of its own,
 * with the ironsworn system's change note for it not posted. One −1 integrity
 * made three cards — Pay the Price, the system's "ISV Savela: Starship -1
 * Integrity (now 4)", and the module's "Withstand Damage (-1) ISV Savela:
 * 5 → 4" (issue #354 P2-13): the second says what the third says. Only notes
 * for Actors this client's bridge is writing are dropped (a player's own
 * sheet edit made meanwhile keeps its note). Keep the span to the write
 * itself: a note for any module write that lands inside it is dropped too.
 *
 * @param {() => Promise<*>} write
 * @returns {Promise<*>}
 */
export async function withoutSystemNotes(write) {
  _quietNotes += 1;
  try {
    return await write();
  } finally {
    _quietNotes -= 1;
  }
}

/**
 * The text of the ironsworn system's change-log line — an emote whose whole
 * content is one `<em>` line, spoken by an Actor — when it is for a change
 * this client's bridge is making to that Actor; null for anything else (the
 * module's own cards, which carry its flags; a player's own sheet edit).
 *
 * @param {Object} data — a ChatMessage's creation data
 * @returns {string|null}
 */
function systemNoteOfModuleWrite(data) {
  const actorId = data?.speaker?.actor;
  if (typeof actorId !== "string" || !_moduleWritesInFlight.has(actorId)) return null;
  if (data?.flags?.[MODULE_ID]) return null;
  const emote = globalThis.CONST?.CHAT_MESSAGE_STYLES?.EMOTE ?? 3;
  if (Number(data?.style) !== emote) return null;
  const line = /^<em>([\s\S]*)<\/em>$/.exec(String(data?.content ?? "").trim());
  return line ? line[1].trim() : null;
}

/**
 * What re-speaks the system's change-log line for a module write (see
 * reattributeSystemNote): its content with the Actor's name leading, no Actor
 * speaking, the module's `systemNote` flag. Null for anything else.
 *
 * @param {Object} data — a ChatMessage's creation data
 * @returns {{ content: string, style: number, speaker: Object, flags: Object }|null}
 */
function respokenNoteFields(data) {
  const note = systemNoteOfModuleWrite(data);
  if (note === null) return null;
  const name = globalThis.game?.actors?.get?.(data.speaker.actor)?.name ?? data.speaker.alias ?? "";
  const escaped = String(name).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return {
    content: `<em>${escaped ? `${escaped}: ` : ""}${note}</em>`,
    style:   globalThis.CONST?.CHAT_MESSAGE_STYLES?.OTHER ?? 0,
    speaker: { actor: null, token: null, scene: null, alias: null },
    // A module flag: no longer an emote, the note would otherwise read as a
    // player's line to the move pipeline (index.js isPlayerNarration skips
    // any module-flagged message) and run a move of its own.
    flags:   { [MODULE_ID]: { systemNote: true } },
  };
}

/**
 * A system note for a module write, as creation data of its own: what the
 * system was about to post, re-spoken (respokenNoteFields) — for a held note,
 * posted later by its caller (holdingSystemNotes). Null for anything else.
 *
 * @param {Object} data — a ChatMessage's creation data
 * @returns {Object|null}
 */
function heldNoteData(data) {
  const respoken = respokenNoteFields(data);
  if (respoken === null) return null;
  return { ...data, ...respoken, flags: { ...(data.flags ?? {}), ...respoken.flags } };
}

/**
 * The ironsworn system's change-log line (an emote whose whole content is one
 * `<em>` line, spoken by an Actor) posted while this client's bridge is
 * writing that Actor: re-spoken by no Actor — the author's (the writing
 * client's user) — with the Actor's name leading the line, so the chat reads
 * "Isaac Sutton: +1 momentum (now 5)" as a note, not as Isaac speaking. The
 * module's own cards (they carry its flags) and a player's own sheet edit
 * (no module write in flight) are left alone.
 *
 * @param {ChatMessage} message — the document about to be created
 * @param {Object} data — its creation data
 * @returns {boolean} whether it was re-spoken
 */
function reattributeSystemNote(message, data) {
  const respoken = respokenNoteFields(data);
  if (respoken === null) return false;
  try {
    message?.updateSource?.(respoken);
    return true;
  } catch (err) {
    console.warn(`${MODULE_ID} | actorBridge: re-speaking the system's change note failed:`, err?.message ?? err);
    return false;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get all player character Actors in the world.
 *
 * Returns every `character`-type Actor that is NOT a Companion NPC/connection
 * card (distinguished by the module `entityType` flag under FOLDER-002).
 * Includes characters regardless of whether they are assigned to a player user
 * or only to the GM — a PC played by the GM is still a PC and must appear in
 * CHARACTER STATE, the recap pipeline, and momentum grants.
 *
 * Previous versions filtered by `hasPlayerOwner === true` in multi-user games,
 * which excluded GM-assigned PCs and caused the narrator to treat them as
 * unknown connections in 3-player sessions.
 *
 * @returns {Actor[]}
 */
export function getPlayerActors() {
  return game.actors?.filter(isPlayerCharacterActor) ?? [];
}

/**
 * True when an Actor is a real player character: a `character`-type Actor that
 * is NOT one of the Companion's NPC/connection cards. NPC cards are `character`
 * actors too (FOLDER-002), tagged with a module `entityType` flag; PCs carry no
 * such flag. Use this anywhere a "this is a PC" decision is made so NPC cards
 * stay out of PC-only logic.
 *
 * @param {Actor} actor
 * @returns {boolean}
 */
export function isPlayerCharacterActor(actor) {
  return actor?.type === 'character' && !actor?.flags?.[MODULE_ID]?.entityType;
}

/**
 * Every Actor's name in the world — player characters, NPC cards, ships —
 * for the session record's read (record/pages.js recordSource): a word of a
 * name in play is never taken for a changed name's short form. [] when the
 * actors cannot be read.
 *
 * @returns {string[]}
 */
export function actorNames() {
  try {
    return Array.from(game.actors ?? []).map(a => a?.name).filter(n => typeof n === 'string' && n);
  } catch {
    return [];
  }
}

/**
 * Get a single Actor. Uses game.user.character by default; pass an explicit
 * actorId to override.
 * @param {string} [actorId]
 * @returns {Actor|null}
 */
export function getActor(actorId) {
  if (actorId) return game.actors?.get(actorId) ?? null;
  return game.user?.character ?? null;
}

/**
 * The Pronouns field on a `character` Actor's sheet (`system.pronouns`),
 * trimmed — '' when it is empty. A PC's ride its snapshot
 * (readCharacterSnapshot); an NPC card's are read here by the entity registry,
 * whose getter takes them over the connection record's, and by the seed
 * (issue #335 Y13).
 *
 * @param {Actor|null} actor
 * @returns {string}
 */
export function readSheetPronouns(actor) {
  const value = actor?.system?.pronouns;
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Read a character's current stat and meter values as a flat snapshot.
 * Safe to pass to interpreter and assembler — no Foundry document references.
 * @param {Actor} actor
 * @returns {Object}
 */
export function readCharacterSnapshot(actor) {
  if (!actor) return null;

  const cached = _snapshotCache.get(actor.id);
  if (cached) return cached;

  const sys  = actor.system ?? {};
  const debs = readDebilities(actor);
  const impactCount = countImpacts(sys.debility);
  const { max: momentumMax, reset: momentumReset } = momentumBounds(sys, impactCount);

  const snapshot = {
    name:    actor.name,
    actorId: actor.id,
    stats: {
      edge:   sys.edge   ?? 0,
      heart:  sys.heart  ?? 0,
      iron:   sys.iron   ?? 0,
      shadow: sys.shadow ?? 0,
      wits:   sys.wits   ?? 0,
    },
    meters: {
      health:   meterValue(sys.health),
      spirit:   meterValue(sys.spirit),
      supply:   meterValue(sys.supply),
      momentum: meterValue(sys.momentum),
    },
    momentumMax,
    momentumReset,
    debilities: debs,
    // The XP the Starforged sheet shows — from its legacies (issue #326 D3).
    xp: sheetXp(sys),
    assets:      readAssets(actor),
    vows:        readVows(actor),
    connections: readConnections(actor),
    grantedRewards: readGrantedRewards(actor),
    notes:       stripHtml(sys.notes ?? ''),
    biography:   stripHtml(sys.biography ?? ''),
    callsign:    String(sys.callsign ?? '').trim(),
    pronouns:    String(sys.pronouns ?? '').trim(),
  };

  _snapshotCache.set(actor.id, snapshot);
  return snapshot;
}

/**
 * What a PC's sheet holds that the session record keeps the changes of — its
 * meters, its impacts, its legacy tracks and the XP the sheet shows — read
 * live, never from the cached snapshot: the record's sheet watch reads it
 * before and after a write and records what moved (record/sheetWatch.js). The
 * sheet's field paths stay in this file.
 *
 * @param {Actor|null} actor
 * @returns {{ health: number, spirit: number, supply: number, momentum: number, xp: number,
 *   impacts: Object<string, boolean>, legacies: Object<string, number> }|null}
 */
export function readSheetFacts(actor) {
  if (!actor) return null;
  const sys = actor.system ?? {};
  const legacies = {};
  for (const track of SHEET_LEGACY_TRACKS) legacies[track] = readSheetLegacy(actor, track);
  return {
    health:   meterValue(sys.health),
    spirit:   meterValue(sys.spirit),
    supply:   meterValue(sys.supply),
    momentum: meterValue(sys.momentum),
    xp:       sheetXp(sys).value,
    impacts:  readDebilities(actor),
    legacies,
  };
}

/**
 * The condition track of an asset Item the session record keeps the changes
 * of: a companion's health, or a vehicle's integrity (the command vehicle's
 * asset on its starship, a support vehicle's on its PC). Null for any other
 * Item, and for a track that is switched off.
 *
 * @param {Item|null} item
 * @returns {{ what: "companion-health"|"integrity", value: number }|null}
 */
export function readAssetTrackFact(item) {
  if (item?.type !== 'asset') return null;
  const track = item.system?.track;
  if (!track || track.enabled === false) return null;
  const value = Number(track.value ?? 0);
  if (!Number.isFinite(value)) return null;
  if (String(item.system?.category ?? '').toLowerCase().includes('companion')) return { what: 'companion-health', value };
  if (String(track.name ?? '').trim().toLowerCase() === 'integrity') return { what: 'integrity', value };
  return null;
}

/**
 * A vow Item's facts the session record keeps the changes of — its name,
 * rank, ticks, whether it is closed (and forsaken), the connection it is tied
 * to, its stable id across copies — or null for an Item that is no vow
 * (record/sheetWatch.js). The vow's field paths stay in this file (readVows).
 *
 * @param {Item|null} item
 * @returns {{ name: string, rank: string, ticks: number, completed: boolean, forsaken: boolean,
 *   shared: boolean, vowId: string|null, linkedConnectionName: string|null, linkedConnectionId: string|null }|null}
 */
export function readVowFact(item) {
  if (item?.type !== 'progress' || item?.system?.subtype !== 'vow') return null;
  const f = item.flags?.[MODULE_ID] ?? {};
  return {
    name:      item.name ?? '',
    rank:      rankName(item.system?.rank ?? 'dangerous'),
    ticks:     Number(item.system?.progress ?? item.system?.current ?? 0),
    completed: item.system?.completed === true,
    forsaken:  f.forsaken === true,
    shared:    f.sharedVow === true,
    vowId:     typeof f.vowId === 'string' && f.vowId ? f.vowId : null,
    linkedConnectionName: typeof f.linkedConnectionName === 'string' && f.linkedConnectionName ? f.linkedConnectionName : null,
    linkedConnectionId:   typeof f.linkedConnectionId === 'string' && f.linkedConnectionId ? f.linkedConnectionId : null,
  };
}

/**
 * Whether this client is writing to the Actor through this bridge right now —
 * a module write, as against a hand's edit of the sheet. True only on the
 * client making the write, while it is in flight (the same mark that has the
 * system's change note said by the system, reattributeSystemNote).
 *
 * @param {string|null} actorId
 * @returns {boolean}
 */
export function moduleWriteInFlight(actorId) {
  return typeof actorId === 'string' && _moduleWritesInFlight.has(actorId);
}

/**
 * Read the character's ironsworn `asset`-type Items (Paths, Companions,
 * Modules, Rituals, Combat Talents, etc) as plain-data snapshots for
 * narrator context. Only enabled abilities are surfaced — disabled
 * abilities aren't yet "unlocked" and shouldn't inform the narrator.
 *
 * Ability text lives in `abilities[].description` — the vendor
 * AssetAbilityField has name / enabled / description / clock fields and no
 * `text` (ASSET-ABILITY-TEXT). It is rich text (HTMLField) carrying
 * `@Compendium[…]{Face Danger}` move links, so HTML is stripped and each
 * link is reduced to its label to keep the prompt clean.
 *
 * @param {Actor} actor
 * @returns {Array<{ name: string, abilities: string[], description: string }>}
 */
export function readAssets(actor) {
  const items = actor?.items?.contents ?? actor?.items ?? [];
  const list = Array.isArray(items) ? items : [];
  return list
    .filter(i => i?.type === 'asset')
    .map(i => ({
      name:        i.name ?? '',
      description: stripHtml(i.system?.description ?? ''),
      abilities:   readAssetAbilityTexts(i),
    }));
}

/**
 * An asset Item's enabled abilities as plain text — what the asset does
 * (ASSET-ABILITY-TEXT: `abilities[].description`, HTML stripped and each
 * document link reduced to its label). `system.description` is deprecated
 * and empty on every canonical asset, so this is the text to describe one
 * by: readAssets' abilities, and the deck plan's module pins (issue #345
 * AA56).
 *
 * @param {Item} item — an `asset` Item (or its data)
 * @returns {string[]}
 */
export function readAssetAbilityTexts(item) {
  return (item?.system?.abilities ?? [])
    .filter(a => a?.enabled)
    .map(a => stripHtml(linkLabels(a?.description ?? '')))
    .filter(Boolean);
}

function stripHtml(s) {
  // Entities decoded (CHARACTER-STATE-ENTITY-UNDECODED): "&amp;" and "&middot;"
  // reached CHARACTER STATE as written.
  return decodeHtmlEntities(String(s ?? '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
}

/** Reduce Foundry document links (`@Compendium[…]{Face Danger}`, `@UUID[…]{…}`) to their labels. */
function linkLabels(s) {
  return String(s ?? '').replace(/@\w+\[[^\]]*\]\{([^}]*)\}/g, '$1');
}

/**
 * The concrete rewards recorded on the character (recordGrantedReward —
 * gear, assets, contacts, knowledge), oldest first, for the narrator's
 * CHARACTER block (issue #286 C5: written, never read).
 *
 * @param {Actor} actor
 * @returns {Array<{ description: string, form: string }>}
 */
function readGrantedRewards(actor) {
  const list = actor?.flags?.[MODULE_ID]?.grantedRewards;
  return (Array.isArray(list) ? list : [])
    .filter(r => typeof r?.description === 'string' && r.description.trim())
    .map(r => ({ description: r.description.trim(), form: r.form ?? 'gear' }));
}

/**
 * Read the character's progress-typed vow Items (foundry-ironsworn stores
 * vows as `type: "progress"` with `system.subtype: "vow"`) and return them
 * as plain-data snapshots. The first item in actor.items.contents is the
 * earliest one created; we surface it as `isBackground: true` so the
 * narrator context can spotlight the founding vow.
 *
 * Starforged's play-kit character sheet has a labelled "BACKGROUND VOW"
 * area but the system has no dedicated field for it — the convention
 * across the foundry-ironsworn community is to create the founding vow
 * as the first vow item on the character. This helper makes that
 * convention explicit.
 *
 * @param {Actor} actor
 * @returns {Array<{ id, name, rank, progress, ticks, completed, forsaken, paid, isBackground, shared, clock, vowId, linkedConnectionName }>}
 */
export function readVows(actor) {
  const items = actor?.items?.contents ?? actor?.items ?? [];
  const list  = Array.isArray(items) ? items : [];
  const vows  = list.filter(i => i?.type === 'progress' && i?.system?.subtype === 'vow');

  // The founding/background vow is the SHARED inciting vow (flags.sharedVow),
  // not merely the first-created one — sidestepping the suggested vow and
  // authoring your own (then deleting the suggested) must not silently relabel
  // which vow is "background" (#248 B1). Fall back to the first vow (the
  // foundry-ironsworn community convention) only when no shared vow exists.
  const sharedIdx = vows.findIndex(v => v?.flags?.[MODULE_ID]?.sharedVow === true);
  const bgIdx     = sharedIdx >= 0 ? sharedIdx : 0;

  return vows.map((v, i) => {
    const ticks = Number(v.system?.progress ?? v.system?.current ?? 0);
    const hasClock = v.system?.hasClock === true;
    return {
      id:           v.id ?? v._id ?? null,
      name:         v.name ?? '',
      // The vendor stores rank as a ChallengeRank number (1 troublesome …
      // 5 epic); every consumer — the narrator, the milestone cards — wants
      // the name (issue #321 U62).
      rank:         rankName(v.system?.rank ?? 'dangerous'),
      ticks,
      progress:     Math.floor(ticks / 4),
      completed:    !!v.system?.completed,
      // Closed by Forsake Your Vow, not fulfilled (the flag the forsake
      // stamps on every copy) — a card refusing a closed vow words by it
      // (issue #345 AA51).
      forsaken:     v.flags?.[MODULE_ID]?.forsaken === true,
      // Its fulfilment paid — the payoff's claim (index.js
      // payFulfilledVowNative stamps `fulfilPaid` on every copy). A vow ticked
      // complete by hand on the sheet is closed and not yet paid: its own
      // sheet roll still pays it (moves/contracts/predicates.js OPEN_VOW,
      // issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL).
      paid:         v.flags?.[MODULE_ID]?.fulfilPaid === true,
      isBackground: i === bgIdx,
      // The shared inciting vow (its copies on every PC): the campaign's first
      // quest. "Is a quest in play?" (session/openThreads.js questVows, issue
      // #353 R3) never takes it for a PC's own background vow, whatever
      // isBackground labels it for the narrator.
      shared:       v.flags?.[MODULE_ID]?.sharedVow === true,
      // Countdown clock (the deadline/threat running against the hero, e.g.
      // "Dani's captivity"), surfaced so the narrator can reference it and the
      // pipeline can advance it on a Pay the Price. null when the vow has none.
      clock:        hasClock
        ? { ticks: Number(v.system?.clockTicks ?? 0), max: Number(v.system?.clockMax ?? 0) }
        : null,
      // The vow's stable id across copies: every PC's copy of a shared vow
      // carries the same one (issue #321 U02 — a Fulfill Your Vow counts the
      // copies as one vow). null on a vow the module has not stamped yet.
      vowId:        v.flags?.[MODULE_ID]?.vowId ?? null,
      // The connection the vow is sworn to, by the name its cards say
      // (setVowLinkedConnection keeps it in step with the connection's card)
      // — null for a vow that serves nobody. Read by the readers' situation
      // block (moves/situation.js): "sworn to Tamsin Okoro".
      linkedConnectionName: linkedConnectionNameOf(v),
    };
  });
}

/** A vow Item's linked connection, by name — null when it is linked to nobody. */
function linkedConnectionNameOf(item) {
  const name = item?.flags?.[MODULE_ID]?.linkedConnectionName;
  return typeof name === 'string' && name.trim() ? name.trim() : null;
}

/**
 * Read the character's connection (bond) progress Items. foundry-ironsworn
 * stores connections the module auto-creates (and manual bonds) as
 * `type: "progress"` with `system.subtype: "bond"`, mirroring vows. Surfaced
 * so the narrator knows who the character is bonded to — answers like
 * "who am I" / "who do I know" need this.
 *
 * @param {Actor} actor
 * @returns {Array<{ id, name, rank, progress, ticks, completed, lost }>}
 *   `lost`: the connection was severed (`!sever`) — no live bond
 */
export function readConnections(actor) {
  const items = actor?.items?.contents ?? actor?.items ?? [];
  const list  = Array.isArray(items) ? items : [];
  const bonds = list.filter(i => i?.type === 'progress' && i?.system?.subtype === 'bond');

  return bonds.map(b => {
    const ticks = Number(b.system?.progress ?? b.system?.current ?? 0);
    return {
      id:        b.id ?? b._id ?? null,
      name:      b.name ?? '',
      rank:      rankName(b.system?.rank ?? 'dangerous'),   // the vendor's number → its name
      ticks,
      progress:  Math.floor(ticks / 4),
      completed: !!b.system?.completed,
      // The connection was severed: its record is `active: false`, written
      // through as this flag (setBondItemLost, issue #330 D10).
      lost:      b.flags?.[MODULE_ID]?.lost === true,
      // The connection record's `_id` the Item is keyed to (bondItemsFor) —
      // how the move contracts' situation finds the person's NPC card
      // (moves/situation.js readMoveSituation). null on an Item with no key.
      connectionId: b.flags?.[MODULE_ID]?.connectionId ?? null,
    };
  });
}

/**
 * The sheet's health, spirit and supply as they stand — read live, never from
 * the cached snapshot (as readMomentumState reads momentum): what both
 * readers of a typed line are told of the sheet, and what decides whether a
 * recovery move has anything to recover (moves/situation.js), must be what
 * the sheet holds now. A meter the sheet does not carry is null.
 *
 * @param {Actor} actor
 * @returns {{ health: number|null, spirit: number|null, supply: number|null }}
 */
export function readMeters(actor) {
  const sys = actor?.system ?? {};
  const live = (meter) => (meter == null ? null : meterValue(meter));
  return { health: live(sys.health), spirit: live(sys.spirit), supply: live(sys.supply) };
}

/**
 * Read active debilities as a flat boolean map.
 * @param {Actor} actor
 * @returns {Object}
 */
export function readDebilities(actor) {
  const d = actor?.system?.debility ?? {};
  // 10 canonical Starforged play-kit impacts + 3 Ironsworn-classic extras
  // the vendor system also tracks — the impacts named by their key (the
  // narrator's "Impacts:" line lists these keys). The vendor schema's two
  // custom impacts (`custom1` / `custom2`, named on the sheet by `custom1name`
  // / `custom2name`) are not listed here, but they count toward the momentum
  // bounds as the vendor's #impactCount counts them (countImpacts reads the
  // sheet's debility — READDEBILITIES-CUSTOM-COMMENT).
  return {
    wounded:           !!d.wounded,
    shaken:            !!d.shaken,
    unprepared:        !!d.unprepared,
    permanentlyharmed: !!d.permanentlyharmed,
    traumatized:       !!d.traumatized,
    doomed:            !!d.doomed,
    tormented:         !!d.tormented,
    indebted:          !!d.indebted,
    battered:          !!d.battered,
    cursed:            !!d.cursed,
    corrupted:         !!d.corrupted,
    encumbered:        !!d.encumbered,
    maimed:            !!d.maimed,
  };
}

/**
 * Momentum and its bounds, read live from the sheet (never the cached
 * snapshot): what a burn spends and resets to must match what the sheet
 * holds right now (issue #300 F03).
 * @param {Actor} actor
 * @returns {{ value: number, min: number, max: number, reset: number, impactCount: number }}
 */
export function readMomentumState(actor) {
  const sys = actor?.system ?? {};
  const impactCount = countImpacts(sys.debility);
  return {
    value: meterValue(sys.momentum),
    min:   MOMENTUM_MIN,
    ...momentumBounds(sys, impactCount),
    impactCount,
  };
}


// ─────────────────────────────────────────────────────────────────────────────
// WRITE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Apply meter changes (deltas) from a move resolution to the Actor.
 * Clamps all values to valid Ironsworn ranges — momentum to its effective
 * maximum (the base maximum less the marked impacts, momentumBounds).
 *
 * Only `system.momentum.value` is written. The effective max and reset used
 * to be written back into `system.momentum.max` / `resetValue` too — but
 * those are the BASE fields the vendor's `momentumMax` / `momentumReset`
 * getters subtract the impacts from, so each write deducted the impacts
 * again: with one impact, three successful moves took the maximum from 9 to
 * 6 and the reset to 0, and clearing the impact could not recover the bases
 * (issue #316 T01). The bases are the sheet's; the module never writes them.
 * @param {Actor} actor
 * @param {{ health?: number, spirit?: number, supply?: number, momentum?: number }} meterChanges
 * @param {Object} [options] — passed to Actor#update: a writer that knows what
 *   caused the change says so for the session record (record/sheetWatch.js recordCause)
 * @returns {Promise<void>}
 */
export async function applyMeterChanges(actor, meterChanges, options = undefined) {
  if (!actor) return;

  const sys   = actor.system ?? {};
  const debs  = readDebilities(actor);
  const impactCount = countImpacts(sys.debility);
  const { max: momentumMax } = momentumBounds(sys, impactCount);

  const healthMax  = debs.wounded ? 4 : 5;
  const spiritMax  = debs.shaken  ? 3 : 5;

  const currentHealth   = meterValue(sys.health);
  const currentSpirit   = meterValue(sys.spirit);
  const currentSupply   = meterValue(sys.supply);
  const currentMomentum = meterValue(sys.momentum);

  const updates = {};

  if (meterChanges.health !== undefined && meterChanges.health !== 0) {
    const next = clamp(currentHealth + meterChanges.health, 0, healthMax);
    updates['system.health.value'] = next;
  }

  if (meterChanges.spirit !== undefined && meterChanges.spirit !== 0) {
    const next = clamp(currentSpirit + meterChanges.spirit, 0, spiritMax);
    updates['system.spirit.value'] = next;
  }

  if (meterChanges.supply !== undefined && meterChanges.supply !== 0) {
    const next = clamp(currentSupply + meterChanges.supply, 0, 5);
    updates['system.supply.value'] = next;
  }

  if (meterChanges.momentum !== undefined && meterChanges.momentum !== 0) {
    const next = clamp(currentMomentum + meterChanges.momentum, MOMENTUM_MIN, momentumMax);
    updates['system.momentum.value'] = next;
  }

  if (Object.keys(updates).length) {
    refuseStaleActorWrite('applyMeterChanges');
    console.log(`actorBridge | applyMeterChanges update:`, updates);
    await moduleUpdate(actor, updates, options);
    invalidateActorCache(actor.id);
  }
}

/**
 * Set or clear a single debility flag on the Actor.
 * An impact changes the effective momentum bounds (the system derives them
 * from the impacts): the current momentum is clamped to the new maximum.
 * @param {Actor} actor
 * @param {string} debilityKey
 * @param {boolean} value
 * @returns {Promise<void>}
 */
export async function setDebility(actor, debilityKey, value) {
  if (!actor) return;

  refuseStaleActorWrite('setDebility');
  await moduleUpdate(actor, { [`system.debility.${debilityKey}`]: value });
  invalidateActorCache(actor.id);

  if (IMPACT_KEYS.includes(debilityKey)) {
    await recalculateMomentumBounds(actor);
  }
}

/**
 * Write the character's combat position to actor.system.combatPosition.
 * Accepts the vendor schema values: 'inControl' | 'inABadSpot' | 'none' | ''.
 * Silently ignores invalid values rather than writing garbage to the actor.
 * @param {Actor} actor
 * @param {string} position
 * @returns {Promise<void>}
 */
export async function setCombatPosition(actor, position) {
  if (!actor) return;
  const VALID = ['inControl', 'inABadSpot', 'none', ''];
  const value = VALID.includes(position) ? position : 'none';
  refuseStaleActorWrite('setCombatPosition');
  await moduleUpdate(actor, { 'system.combatPosition': value });
  invalidateActorCache(actor.id);
}

// ── Legacy tracks on the sheet (issue #326 D3) ──────────────────────────────
//
// The Starforged character sheet's Legacies tab draws each legacy from the
// PC's own `system.legacies.<track>` — ticks ever marked: 40 a filled track,
// more past a clear (vendor subtypes/character.ts, legacy-track.vue) — and
// derives the XP earned from it (2 a box, 1 a box past the first 40 ticks),
// with `<track>XpSpent` the XP spent. The module's legacy tracks are shared by
// the crew (campaignState.legacyTracks, canonical); each PC's sheet mirrors
// them (src/multiplayer/sharedLegacies.js). `system.xp` is the classic sheet's
// field — the module no longer writes it.

/** The legacy tracks a Starforged sheet shows. */
export const SHEET_LEGACY_TRACKS = Object.freeze(['quests', 'bonds', 'discoveries']);

/**
 * A PC sheet's legacy track, as ticks ever marked (0 when unset).
 *
 * @param {Actor|null} actor
 * @param {"quests"|"bonds"|"discoveries"} track
 * @returns {number}
 */
export function readSheetLegacy(actor, track) {
  const v = Number(actor?.system?.legacies?.[track]);
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/**
 * Write a legacy track to a PC's sheet — the mirror of the shared track. A
 * value already there is not written again.
 *
 * @param {Actor} actor
 * @param {"quests"|"bonds"|"discoveries"} track
 * @param {number} progress — ticks ever marked
 * @param {Object} [options] — passed to Actor#update (the mirror marks its writes)
 * @returns {Promise<boolean>} whether a write was made
 */
export async function writeSheetLegacy(actor, track, progress, options = {}) {
  if (!actor || !SHEET_LEGACY_TRACKS.includes(track)) return false;
  const value = Math.max(0, Math.floor(Number(progress) || 0));
  if (readSheetLegacy(actor, track) === value) return false;
  refuseStaleActorWrite('writeSheetLegacy');
  await moduleUpdate(actor, { [`system.legacies.${track}`]: value }, options);
  invalidateActorCache(actor.id);
  return true;
}

/**
 * Write a PC's supply — the crew-shared supply's mirror
 * (multiplayer/sharedSupply.js), as writeSheetLegacy writes the shared
 * legacies'. The mirror wrote each other PC with a bare `actor.update`, so
 * the system's change note "−1 supply (now 2)" was posted as that PC speaking
 * (issue #362 AC77): marked as the module's write, the note is said by the
 * system (PT14), and dropped inside withoutSystemNotes (P2-13). A value
 * already there is not written again.
 *
 * @param {Actor} actor
 * @param {number} value — the crew's supply
 * @param {Object} [options] — passed to Actor#update (the mirror marks its writes)
 * @returns {Promise<boolean>} whether a write was made
 */
export async function writeSheetSupply(actor, value, options = {}) {
  const next = Number(value);
  if (!actor || !Number.isFinite(next)) return false;
  if (Number(actor.system?.supply?.value) === next) return false;
  refuseStaleActorWrite('writeSheetSupply');
  await moduleUpdate(actor, { "system.supply.value": next }, options);
  invalidateActorCache(actor.id);
  return true;
}

/**
 * The XP a PC sheet shows: earned from its legacy tracks (2 a box, 1 a box
 * past the first 40 ticks — vendor legacy-track.vue), less the XP spent.
 *
 * @param {Object} sys — actor.system
 * @returns {{ value: number, earned: number, spent: number }}
 */
function sheetXp(sys) {
  let earned = 0;
  let spent  = 0;
  for (const track of SHEET_LEGACY_TRACKS) {
    const ticks = Math.max(0, Math.floor(Number(sys?.legacies?.[track]) || 0));
    earned += Math.min(Math.floor(ticks / 4), 10) * 2 + (ticks > 40 ? Math.floor((ticks - 40) / 4) : 0);
    spent  += Math.max(0, Math.floor(Number(sys?.legacies?.[`${track}XpSpent`]) || 0));
  }
  return { value: Math.max(0, earned - spent), earned, spent };
}

/**
 * The character's companions: `asset` Items whose `system.category` names
 * Companion, with an enabled condition track. A companion's health is that
 * track — `system.track.value` within `track.min..track.max` (vendor
 * src/module/item/subtypes/asset.ts: AssetConditionMeterField).
 *
 * @param {Actor|null} actor
 * @returns {Item[]}
 */
export function listCompanionAssets(actor) {
  const items = actor?.items?.contents ?? actor?.items ?? [];
  const list  = Array.isArray(items) ? items : [];
  return list.filter(i => i?.type === 'asset'
    && String(i.system?.category ?? '').toLowerCase().includes('companion')
    && i.system?.track?.enabled !== false);
}

/**
 * One companion: the one `itemId` names, else the character's only one —
 * null when there is none, or several and none named.
 *
 * @param {Actor|null} actor
 * @param {string|null} [itemId]
 * @returns {Item|null}
 */
export function getCompanionAsset(actor, itemId = null) {
  const companions = listCompanionAssets(actor);
  if (itemId) return companions.find(i => i.id === itemId) ?? null;
  return companions.length === 1 ? companions[0] : null;
}

/**
 * A companion asset's given name — the vendor asset's "Name" field
 * (`system.fields`: the name the player gives their Glowcat or Survey Bot) —
 * or null when it has none (COMPANION-GIVEN-NAME-UNREAD: a line naming the
 * companion by it matched nothing). Reads an array of `{ name, value }`, or
 * an object of them.
 *
 * @param {Item|null} item — a companion asset (listCompanionAssets)
 * @returns {string|null}
 */
export function companionGivenName(item) {
  const raw = item?.system?.fields;
  const fields = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' ? Object.values(raw) : []);
  const field = fields.find(f => String(f?.name ?? f?.label ?? '').trim().toLowerCase() === 'name');
  const value = typeof field?.value === 'string' ? field.value.trim() : '';
  return value || null;
}

/**
 * A companion's health (getCompanionAsset), or null when there is no such
 * companion.
 *
 * @param {Actor|null} actor
 * @param {string|null} [itemId]
 * @returns {number|null}
 */
export function readCompanionHealth(actor, itemId = null) {
  const companion = getCompanionAsset(actor, itemId);
  return companion ? Number(companion.system?.track?.value ?? 0) : null;
}

/**
 * A vehicle asset's integrity — its own condition track, the one its card
 * names Integrity (a support vehicle's: Hoverbike, Rover, Skiff …) — or null
 * when `itemId` names no such asset on `actor`. The Hoverbike's "add
 * +integrity" is that number (VALUE-ADD-INTEGRITY), as Glowcat's "add +its
 * health" is its companion's (readCompanionHealth).
 *
 * @param {Actor|null} actor
 * @param {string} itemId
 * @returns {number|null}
 */
export function readAssetIntegrity(actor, itemId) {
  const items = actor?.items?.contents ?? actor?.items ?? [];
  const asset = (Array.isArray(items) ? items : []).find(i => i?.type === 'asset' && i.id === itemId);
  const track = asset?.system?.track;
  if (!track || track.enabled === false || String(track.name ?? '').trim().toLowerCase() !== 'integrity') return null;
  return Number(track.value ?? 0);
}

/**
 * The character's support vehicles: `asset` Items with an enabled condition
 * track named Integrity (readAssetIntegrity's test — the vendor's Hoverbike,
 * Rover, Skiff, Shuttle, Snub Fighter, Service Pod and Exosuit, all category
 * "Support Vehicle"). A Command Vehicle asset is not one: it rides on the
 * starship Actor, and the command vehicle's integrity is its track
 * (readCommandVehicleIntegrity).
 *
 * @param {Actor|null} actor
 * @returns {Item[]}
 */
export function listSupportVehicleAssets(actor) {
  const items = actor?.items?.contents ?? actor?.items ?? [];
  return (Array.isArray(items) ? items : []).filter(i => i?.type === 'asset'
    && readAssetIntegrity(actor, i.id) !== null
    && !/command vehicle/i.test(String(i.system?.category ?? '')));
}

/**
 * A starship's command vehicle asset — the vendor's STARSHIP asset (category
 * "Command Vehicle") carrying its enabled condition track named Integrity —
 * or null for a starship that carries none.
 *
 * @param {Actor|null} shipActor — a `starship` Actor
 * @returns {Item|null}
 */
export function getCommandVehicleAsset(shipActor) {
  if (shipActor?.type !== 'starship') return null;
  const items = shipActor.items?.contents ?? shipActor.items ?? [];
  return (Array.isArray(items) ? items : []).find(i => i?.type === 'asset'
    && /command vehicle/i.test(String(i.system?.category ?? ''))
    && readAssetIntegrity(shipActor, i.id) !== null) ?? null;
}

/**
 * The command vehicle's integrity as its sheet holds it — the STARSHIP
 * asset's Integrity track, which the starship sheet's Assets tab shows, the
 * player marks and the vendor's own Withstand Damage rolls ("Vehicle
 * Integrity") — `{ value, min, max }`, or null for a starship that carries no
 * such asset. Canonical: the ship record's `integrity` is its write-through
 * mirror (entities/ship.js updateShip), read only for a starship with no
 * STARSHIP asset (issue #345 AA20 — the record alone was read and written, so
 * a loss the module applied never reached the sheet, and integrity marked on
 * the sheet was not what the next Withstand Damage rolled).
 *
 * @param {Actor|null} shipActor
 * @returns {{ value: number, min: number, max: number }|null}
 */
export function readCommandVehicleIntegrity(shipActor) {
  const asset = getCommandVehicleAsset(shipActor);
  if (!asset) return null;
  const track = asset.system.track;
  return { value: Number(track.value ?? 0), min: Number(track.min ?? 0), max: Number(track.max ?? 5) };
}

/**
 * The Integrity track of a STARSHIP (Command Vehicle) asset as the Item
 * itself holds it — `{ value, min, max }`, as readCommandVehicleIntegrity
 * gives it — or null for any other Item, or one whose track is not an enabled
 * Integrity track. For the asset just removed from its starship (the
 * deleteItem hook's document): the starship no longer carries it, so
 * readCommandVehicleIntegrity finds none, and the value last marked on the
 * track — by hand, since the module's last write — went with it (issue #364
 * STARSHIP-ASSET-REMOVED-LOSES-HAND-MARK; entities/ship.js
 * syncCommandVehicleFlag keeps it on the record).
 *
 * @param {Item|null} item
 * @returns {{ value: number, min: number, max: number }|null}
 */
export function readCommandVehicleAssetTrack(item) {
  if (item?.type !== 'asset' || !/command vehicle/i.test(String(item.system?.category ?? ''))) return null;
  const track = item.system?.track;
  if (!track || track.enabled === false || String(track.name ?? '').trim().toLowerCase() !== 'integrity') return null;
  const value = Number(track.value ?? 0);
  if (!Number.isFinite(value)) return null;
  return { value, min: Number(track.min ?? 0), max: Number(track.max ?? 5) };
}

/**
 * What a ship record not reconciled with its STARSHIP asset's track — one
 * from before that track became canonical (issue #347 AB08), or one kept
 * while the ship had no STARSHIP asset, the asset added since (issue #362
 * AC25) — reconciles to: the lower of the record's integrity and the track's,
 * within the track — or null for a record already reconciled
 * (`integritySheetReconciled`, set by every ship write that saw the track) or
 * one with no integrity of its own. Up to v1.8.0 the module applied its losses to the
 * record alone, so record 2 beside sheet 5 is damage the sheet never saw, and
 * reading — then mirroring — the sheet's 5 erased it from both stores. Every
 * reader of the command vehicle's integrity (registry withSheetNotes,
 * statEnrichment's +integrity) and its writer (entities/ship.js updateShip)
 * take this value until the first write reconciles the record; the GM's
 * world load makes that write (migrator.reconcileCommandVehicleIntegrity).
 *
 * @param {Object|null} record — the ship record as stored
 * @param {{ value: number, min: number, max: number }|null} sheet — readCommandVehicleIntegrity
 * @returns {number|null}
 */
export function unreconciledRecordIntegrity(record, sheet) {
  if (!sheet || !record || record.integritySheetReconciled === true) return null;
  const own = Number(record.integrity);
  if (record.integrity == null || !Number.isFinite(own)) return null;
  return clamp(Math.min(own, sheet.value), sheet.min, sheet.max);
}

/**
 * Write the command vehicle's integrity onto its STARSHIP asset's Integrity
 * track, kept within the track's min..max (readCommandVehicleIntegrity — the
 * canonical store). Throws when the world refuses the write: the ship
 * record's writer (entities/ship.js updateShip) reports it to its callers.
 *
 * @param {Actor} shipActor
 * @param {number} value
 * @param {Object} [options] — the update's options (what caused it, record/sheetWatch.js recordCause)
 * @returns {Promise<number|null>} the value now on the track, or null for a
 *   starship with no STARSHIP asset
 */
export async function setCommandVehicleIntegrity(shipActor, value, options = undefined) {
  const asset = getCommandVehicleAsset(shipActor);
  if (!asset) return null;
  const track = asset.system.track;
  const after = clamp(Number(value), Number(track.min ?? 0), Number(track.max ?? 5));
  // `options`: what caused it, for the session record (record/sheetWatch.js recordCause).
  if (after !== Number(track.value ?? 0)) await staleChecked('setCommandVehicleIntegrity', () => moduleUpdate(asset, { 'system.track.value': after }, options));
  return after;
}

/**
 * The STARSHIP asset's own Battered / Cursed conditions (`system.conditions`,
 * vendor asset.ts) — `{ battered, cursed }`, or null for a starship that
 * carries no STARSHIP asset. A mirror: the starship's native impacts
 * (`system.debility.battered` / `cursed`) are canonical (decisions.md →
 * "Starship battered: the native sheet field is canonical"), and the asset's
 * conditions follow them (STARSHIP-ASSET-CONDITIONS-UNSYNCED).
 *
 * @param {Actor|null} shipActor
 * @returns {{ battered: boolean, cursed: boolean }|null}
 */
export function readCommandVehicleConditions(shipActor) {
  const asset = getCommandVehicleAsset(shipActor);
  if (!asset) return null;
  const ticked = (name) => (asset.system?.conditions ?? [])
    .some(c => String(c?.name ?? '').trim().toLowerCase() === name && c?.ticked === true);
  return { battered: ticked('battered'), cursed: ticked('cursed') };
}

/**
 * Mirror the starship's impacts onto its STARSHIP asset's Battered / Cursed
 * conditions (readCommandVehicleConditions) — the write-through of the
 * canonical native impacts (STARSHIP-ASSET-CONDITIONS-UNSYNCED). Only the
 * conditions the asset carries, only when they differ; the write is marked
 * (`options[MODULE].conditionMirror`) so the asset → impact sync hook skips
 * it. Throws when the world refuses the write.
 *
 * @param {Actor} shipActor
 * @param {{ battered?: boolean, cursed?: boolean }} impacts
 * @returns {Promise<boolean>} whether the asset was written
 */
export async function setCommandVehicleConditions(shipActor, impacts = {}) {
  const asset = getCommandVehicleAsset(shipActor);
  const conditions = Array.isArray(asset?.system?.conditions) ? asset.system.conditions : null;
  if (!conditions) return false;
  let changed = false;
  const next = conditions.map(c => {
    const key = String(c?.name ?? '').trim().toLowerCase();
    if (!(key in impacts) || typeof impacts[key] !== 'boolean' || (c?.ticked === true) === impacts[key]) return c;
    changed = true;
    return { ...c, ticked: impacts[key] };
  });
  if (!changed) return false;
  refuseStaleActorWrite('mirrorStarshipConditions');
  await moduleUpdate(asset, { 'system.conditions': next }, { [MODULE_ID]: { conditionMirror: true } });
  return true;
}

/**
 * Is this support vehicle battered? Its card's own Battered condition
 * (`system.conditions[]`, vendor asset.ts) — the "if your vehicle is not
 * battered" of Withstand Damage's +1 integrity. Null when `itemId` names no
 * support vehicle on `actor`.
 *
 * @param {Actor|null} actor
 * @param {string} itemId
 * @returns {boolean|null}
 */
export function readVehicleAssetBattered(actor, itemId) {
  const asset = listSupportVehicleAssets(actor).find(i => i.id === itemId);
  if (!asset) return null;
  return (asset.system?.conditions ?? [])
    .some(c => String(c?.name ?? '').trim().toLowerCase() === 'battered' && c?.ticked === true);
}

/**
 * Mark (or clear) a support vehicle's Battered condition — its card's own
 * `system.conditions[]` tick, which readVehicleAssetBattered reads:
 * Withstand Damage's at-0 cost for a support vehicle, "Mark the vehicle as
 * battered" (issue #362 D8). The one writer of that condition the module
 * makes. Reports, never throws.
 *
 * @param {Actor} actor
 * @param {string} itemId — the support vehicle asset
 * @param {boolean} [battered]
 * @returns {Promise<{ ok: boolean, itemId?: string, name?: string, changed?: boolean,
 *   reason?: "no-vehicle"|"no-condition"|"refused", error?: string }>}
 */
export async function setVehicleAssetBattered(actor, itemId, battered = true) {
  const asset = itemId ? listSupportVehicleAssets(actor).find(i => i.id === itemId) ?? null : null;
  if (!asset) return { ok: false, reason: 'no-vehicle' };
  const at = { itemId: asset.id, name: asset.name ?? null };
  const conditions = Array.isArray(asset.system?.conditions) ? asset.system.conditions : [];
  const isBattered = (c) => String(c?.name ?? '').trim().toLowerCase() === 'battered';
  if (!conditions.some(isBattered)) return { ok: false, reason: 'no-condition', ...at };
  if (conditions.every(c => !isBattered(c) || (c?.ticked === true) === !!battered)) return { ok: true, ...at, changed: false };
  const next = conditions.map(c => (isBattered(c) ? { ...c, ticked: !!battered } : c));
  try {
    refuseStaleActorWrite('vehicle battered');
    await moduleUpdate(asset, { 'system.conditions': next });
  } catch (err) {
    console.warn(`actorBridge | vehicle battered: ${asset.name ?? asset.id} update failed:`, err?.message ?? err);
    return { ok: false, reason: 'refused', error: String(err?.message ?? err), ...at };
  }
  invalidateActorCache(actor.id);
  return { ok: true, ...at, changed: true };
}

/**
 * Change a support vehicle's integrity — its Integrity track — by `delta`,
 * kept within the track's min..max: Withstand Damage's "+1 integrity" /
 * "-1 integrity" when the roll was the vehicle's (statEnrichment's
 * `vehicleItemId`). A rise is refused while the vehicle is battered, as the
 * ship record's writer refuses one (entities/ship.js changeIntegrity) — save
 * a `restore`, which puts back what a reverted Pay the Price took (issue #354
 * P2-09). The sibling of applyCompanionHealthChange; reports, never throws.
 *
 * @param {Actor} actor
 * @param {number} delta
 * @param {{ itemId?: string|null, restore?: boolean, options?: Object }} [opts] — the vehicle asset;
 *   `options`: passed to the Item's update (what caused it, for the session record — record/sheetWatch.js recordCause)
 * @returns {Promise<{ ok: boolean, itemId?: string, name?: string, before?: number, after?: number, reason?: "no-vehicle"|"battered"|"refused", error?: string }>}
 */
export async function applyVehicleAssetIntegrityChange(actor, delta, { itemId = null, restore = false, options = undefined } = {}) {
  const asset = itemId ? listSupportVehicleAssets(actor).find(i => i.id === itemId) ?? null : null;
  if (!asset) {
    console.warn(`actorBridge | vehicle integrity: no support vehicle${itemId ? ` ${itemId}` : ''} on ${actor?.name ?? actor?.id ?? 'no actor'} — ${delta >= 0 ? '+' : ''}${delta} not applied.`);
    return { ok: false, reason: 'no-vehicle' };
  }
  const track  = asset.system?.track ?? {};
  const before = Number(track.value ?? 0);
  const at     = { itemId: asset.id, name: asset.name ?? null, before };
  if (delta > 0 && !restore && readVehicleAssetBattered(actor, asset.id)) return { ok: false, reason: 'battered', ...at };
  const after  = clamp(before + delta, Number(track.min ?? 0), Number(track.max ?? 5));
  if (after === before) return { ok: true, ...at, after };
  try {
    refuseStaleActorWrite('vehicle integrity');
    await moduleUpdate(asset, { 'system.track.value': after }, options);
  } catch (err) {
    console.warn(`actorBridge | vehicle integrity: ${asset.name ?? asset.id} update failed:`, err?.message ?? err);
    return { ok: false, reason: 'refused', error: String(err?.message ?? err), ...at };
  }
  invalidateActorCache(actor.id);
  return { ok: true, ...at, after };
}

/**
 * Change a companion's health — its asset track — by `delta`, kept within
 * the track's min..max. Companion health went to applyMeterChanges, which
 * has no such meter and dropped it (issue #309 N03).
 *
 * @param {Actor} actor
 * @param {number} delta
 * @param {{ itemId?: string|null, options?: Object }} [opts] — the companion (getCompanionAsset);
 *   `options`: passed to the Item's update (what caused it, for the session record — record/sheetWatch.js recordCause)
 * @returns {Promise<{ ok: boolean, itemId?: string, name?: string, before?: number, after?: number, reason?: string, error?: string }>}
 */
export async function applyCompanionHealthChange(actor, delta, { itemId = null, options = undefined } = {}) {
  const companion = getCompanionAsset(actor, itemId);
  if (!companion) {
    console.warn(`actorBridge | companion health: no companion${itemId ? ` ${itemId}` : ''} on ${actor?.name ?? actor?.id ?? 'no actor'} — ${delta >= 0 ? '+' : ''}${delta} not applied.`);
    return { ok: false, reason: 'no-companion' };
  }
  const track  = companion.system?.track ?? {};
  const before = Number(track.value ?? 0);
  const after  = clamp(before + delta, Number(track.min ?? 0), Number(track.max ?? 5));
  const at     = { itemId: companion.id, name: companion.name ?? null, before };
  if (after === before) return { ok: true, ...at, after };
  try {
    refuseStaleActorWrite('companion health');
    await moduleUpdate(companion, { 'system.track.value': after }, options);
  } catch (err) {
    console.warn(`actorBridge | companion health: ${companion.name ?? companion.id} update failed:`, err?.message ?? err);
    return { ok: false, reason: 'refused', error: String(err?.message ?? err), ...at };
  }
  invalidateActorCache(actor.id);
  return { ok: true, ...at, after };
}

/**
 * Mark progress ticks on an embedded vow item on the Actor.
 * @param {Actor} actor
 * @param {string} vowItemId
 * @param {number} ticks
 * @returns {Promise<void>}
 */
export async function markVowProgress(actor, vowItemId, ticks, options = undefined) {
  if (!actor || ticks <= 0) return;

  const item = actor.items?.find(i => i.id === vowItemId);
  if (!item) {
    console.warn(`actorBridge | markVowProgress: vow item ${vowItemId} not found on actor ${actor.id}`);
    return;
  }
  // A fulfilled vow is never marked: its track (and the shared copies the
  // sync hook mirrors) would move after the fulfilment (issue #331 X20).
  if (item.system?.completed) {
    console.warn(`actorBridge | markVowProgress: vow "${item.name ?? vowItemId}" is fulfilled — not marked.`);
    return;
  }

  // foundry-ironsworn's ProgressModel is a strict TypeDataModel whose progress
  // field is `system.current` (a ProgressTicksField, 0–40) — there is NO
  // `system.progress`, so writing it is silently dropped by schema validation
  // and the vow never advances on the live sheet. Read `current` (with a legacy
  // `progress` fallback for any pre-DataModel data) and write `current`.
  const current  = Number(item.system?.current ?? item.system?.progress ?? 0);
  const next     = Math.min(current + ticks, 40);

  if (next !== current) {
    refuseStaleActorWrite('markVowProgress');
    // `options`: what made the mark, for the session record (record/sheetWatch.js recordCause).
    await moduleUpdate(item, { 'system.current': next }, options);
    invalidateActorCache(actor.id);
  }
}

/**
 * Set a vow Item's progress and rank — Fulfill Your Vow's miss recommit
 * ("clear that number of progress boxes, raise the vow's rank by one" —
 * issue #330 D1). The rank is written the way the Item holds it: the
 * vendor's ChallengeRank number (1–5), or the name the module's creators
 * wrote.
 *
 * @param {Actor} actor
 * @param {string} vowItemId
 * @param {{ ticks: number, rank: string }} next — the rank by name
 * @returns {Promise<{ ok: boolean, reason?: "not-found"|"refused", error?: string }>}
 */
export async function setVowItemTrack(actor, vowItemId, { ticks, rank }) {
  const item = actor?.items?.find?.(i => i.id === vowItemId) ?? null;
  if (!item) {
    console.warn(`actorBridge | setVowItemTrack: vow item ${vowItemId} not found on actor ${actor?.id ?? "?"}`);
    return { ok: false, reason: "not-found" };
  }
  const stored  = item.system?.rank;
  const numeric = typeof stored === "number" || /^\d+$/.test(String(stored ?? ""));
  const rankIdx = VALID_RANKS.indexOf(rank);
  const patch   = { "system.current": Math.max(0, Math.min(Number(ticks) || 0, 40)) };
  if (rankIdx >= 0) patch["system.rank"] = numeric ? rankIdx + 1 : rank;
  try {
    refuseStaleActorWrite('setVowItemTrack');
    await moduleUpdate(item, patch);
  } catch (err) {
    console.warn(`actorBridge | setVowItemTrack: the write was refused:`, err?.message ?? err);
    return { ok: false, reason: "refused", error: String(err?.message ?? err) };
  }
  invalidateActorCache(actor.id);
  return { ok: true };
}

/**
 * Mark an embedded vow Item completed (Fulfill Your Vow hit). The pipeline's
 * fulfil branch calls this so item-stored vows — the live store for inciting,
 * shared, and hand-made vows — actually close when fulfilled through the move
 * pipeline, not only via the native sheet.
 *
 * @param {Actor} actor
 * @param {string} vowItemId
 * @returns {Promise<boolean>} true when the item was newly marked completed
 */
export async function completeVowItem(actor, vowItemId, options = undefined) {
  if (!actor || !vowItemId) return false;

  const item = actor.items?.find(i => i.id === vowItemId);
  if (!item) {
    console.warn(`actorBridge | completeVowItem: vow item ${vowItemId} not found on actor ${actor.id}`);
    return false;
  }
  if (item.system?.completed === true) return false; // already closed

  refuseStaleActorWrite('completeVowItem');
  // `options`: what closed it, for the session record (record/sheetWatch.js recordCause).
  await moduleUpdate(item, { 'system.completed': true }, options);
  invalidateActorCache(actor.id);
  return true;
}


/**
 * True when `item` is a copy of the vow `vowId`: a progress Item carrying it
 * as its module `vowId` flag — or whose own id it is. A sheet-made vow's cards
 * name it by its Item id, and the createItem hook's stamp of that id as the
 * flag can fail, so matching the flag alone said "no character holds this
 * vow" while it was on the sheet (known-issues VOW-ID-NEVER-LANDED).
 *
 * @param {Item} item
 * @param {string} vowId
 * @returns {boolean}
 */
export function isVowCopy(item, vowId) {
  return !!vowId && item?.type === "progress"
    && (item.flags?.[MODULE_ID]?.vowId === vowId || item.id === vowId);
}

/**
 * The id that names a vow Item's copies (isVowCopy): its module `vowId` flag,
 * else its own Item id — what a sheet-made vow whose createItem stamp never
 * landed is named by (known-issues VOW-ID-NEVER-LANDED). A writer keyed on
 * the flag alone skipped such a vow: its reward's one-time claim never
 * flipped, so the reward was granted again (issue #342 Z54). Null for no item.
 *
 * @param {Item|null} item
 * @returns {string|null}
 */
export function vowCopyId(item) {
  return item?.flags?.[MODULE_ID]?.vowId ?? item?.id ?? null;
}

/**
 * The community's need card a vow Item was written to answer — a Sojourn
 * miss's "Community needs help" (moves/sojournNeed.js): the chat message id
 * the vow carries as its module `sojournNeedCard` flag, set in the write that
 * created it (createCharacterVowItem). The vow's flag is the one link between
 * the two — the card keeps no vow id (issue #364
 * SOJOURN-NEED-CARD-VOW-ID-WRITE-REFUSED). Null for any other Item.
 *
 * @param {Item|null} item
 * @returns {string|null}
 */
export function vowNeedCardId(item) {
  const id = item?.type === "progress" ? item.flags?.[MODULE_ID]?.sojournNeedCard : null;
  return typeof id === "string" && id ? id : null;
}

/**
 * The vow on `actor`'s sheet that was written to answer the need card
 * `needCardId` (vowNeedCardId) — its id and name as they stand now — or null:
 * none was written, or it has been deleted since.
 *
 * @param {Actor|null} actor
 * @param {string|null} needCardId — the need card's chat message id
 * @returns {{ id: string, name: string }|null}
 */
export function readNeedVow(actor, needCardId) {
  if (typeof needCardId !== "string" || !needCardId) return null;
  const items = actor?.items?.contents ?? actor?.items ?? [];
  const vow = (Array.isArray(items) ? items : [])
    .find(i => i?.system?.subtype === "vow" && vowNeedCardId(i) === needCardId);
  return vow ? { id: vow.id ?? vow._id ?? null, name: vow.name ?? "" } : null;
}

/**
 * The need cards the vow `vowId` was written to answer: the `sojournNeedCard`
 * of each of its copies (isVowCopy) on the player characters' sheets. Empty
 * for a vow written for none — every vow but a Sojourn's.
 *
 * @param {string|null} vowId — the vow's id (vowCopyId)
 * @returns {string[]} chat message ids
 */
export function needCardIdsOfVow(vowId) {
  if (typeof vowId !== "string" || !vowId) return [];
  const ids = new Set();
  for (const actor of getPlayerActors()) {
    for (const item of (actor?.items?.contents ?? [])) {
      const cardId = isVowCopy(item, vowId) ? vowNeedCardId(item) : null;
      if (cardId) ids.add(cardId);
    }
  }
  return [...ids];
}

/**
 * Record on the vow `vowId` that its Swear an Iron Vow has been told — rolled
 * and narrated: the module `sojournSwearTold` flag of each of its copies that
 * was written to answer a need card (vowNeedCardId). The vow is the one place
 * that says so, beside its link to the card; the card's own `resolved` says
 * whether its Sojourn has been resolved for it. So a resolve that cannot be
 * made when the swear is told — a Batch Mode round is being resolved, or the
 * page reloads first — is made later from what the vow says
 * (moves/sojournNeed.js resolveToldSojournNeeds; issue #364
 * SOJOURN-VOW-SWORN-WHILE-ROUND-RESOLVING: the resolve was one call, and a
 * refused one was only logged). GM-only (Item flag write). A vow written for
 * no need card is left as it is. Never throws: a refused write is warned.
 *
 * @param {string|null} vowId — the vow's id (vowCopyId)
 * @returns {Promise<number>} the copies that say so now
 */
export async function markNeedVowSwearTold(vowId) {
  if (typeof vowId !== "string" || !vowId) return 0;
  let told = 0;
  for (const actor of getPlayerActors()) {
    for (const item of (actor?.items?.contents ?? [])) {
      if (!isVowCopy(item, vowId) || !vowNeedCardId(item)) continue;
      if (item.flags?.[MODULE_ID]?.sojournSwearTold === true) {
        told += 1;
        continue;
      }
      if (!item.setFlag) continue;
      try {
        await staleChecked('markNeedVowSwearTold', () => item.setFlag(MODULE_ID, "sojournSwearTold", true));
        told += 1;
      } catch (err) {
        console.warn(`${MODULE_ID} | markNeedVowSwearTold failed:`, err?.message ?? err);
      }
    }
  }
  return told;
}

/**
 * The need cards of every vow whose Swear an Iron Vow has been told
 * (markNeedVowSwearTold): the `sojournNeedCard` of each such vow on the
 * player characters' sheets. Empty when no told vow answers a need.
 *
 * @returns {string[]} chat message ids
 */
export function toldNeedCardIds() {
  const ids = new Set();
  for (const actor of getPlayerActors()) {
    for (const item of (actor?.items?.contents ?? [])) {
      const cardId = item?.system?.subtype === "vow" && item.flags?.[MODULE_ID]?.sojournSwearTold === true
        ? vowNeedCardId(item) : null;
      if (cardId) ids.add(cardId);
    }
  }
  return [...ids];
}

/**
 * Set the promised concrete reward (#241 Phase 2) on every copy of a shared vow,
 * found by its vowId (isVowCopy) across all player characters. GM-only (Item flag
 * writes). No-op when the vow or reward is missing.
 *
 * @param {string} vowId
 * @param {{ description: string, form: string, status?: string }} reward
 * @returns {Promise<{ ok: boolean, reason?: "refused"|"no-copy" }>} `ok` once
 *   every copy holds it. "refused": a copy's write was refused (each is still
 *   attempted) — a reward's status is its grant's claim, so a payoff must know
 *   when it did not land (issue #306 R04). "no-copy": no copy of the vow was
 *   found to hold it (issue #329 X07) — told apart, so a pick is never asked
 *   to retry what can never land (issue #336 Y27). Nothing to set is `ok`.
 */
export async function setSharedVowReward(vowId, reward) {
  if (!vowId || !reward?.description) return { ok: true };
  let refused = false;
  let copies = 0;
  for (const actor of getPlayerActors()) {
    const items = actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []);
    for (const item of items) {
      if (isVowCopy(item, vowId) && item.setFlag) {
        copies += 1;
        await staleChecked('setSharedVowReward', () => item.setFlag(MODULE_ID, "reward", { status: "promised", ...reward })).catch(err => {
          refused = true;
          console.warn(`${MODULE_ID} | setSharedVowReward failed:`, err?.message ?? err);
        });
      }
    }
  }
  if (refused) return { ok: false, reason: "refused" };
  return copies > 0 ? { ok: true } : { ok: false, reason: "no-copy" };
}

/**
 * Set the linked connection on a vow Item (found by its vowId, isVowCopy, across all
 * player characters), so fulfilling/advancing it deepens that bond (#248
 * B-link). GM-only (Item flag write). No-op when the vow or name is missing.
 *
 * The link is the connection's NPC card, by its Actor id
 * (`linkedConnectionId`); `linkedConnectionName` is its name as the vow shows
 * it, kept in step with the card (renameVowLinksToConnection). By the name
 * alone a renamed connection was no longer found, and another card given the
 * old name was deepened in its place (known-issues
 * VOW-CONNECTION-LINK-BY-NAME; rules/reachability.md §6). A link made with no
 * id — the name named several cards, or none yet — is by its name, as before.
 *
 * @param {string} vowId
 * @param {string} connectionName
 * @param {string|null} [connectionId] — the connection's host Actor id
 * @returns {Promise<{ ok: boolean, reason?: "refused"|"no-copy"|"no-name" }>}
 *   whether the link landed (issue #329 X07 — a refusal was a console
 *   warning, and the card said "Linked"). "refused": a copy's write was
 *   refused (each is still attempted). "no-copy": no copy of the vow was
 *   found — told apart from a refusal, which a press can retry (issue #336
 *   Y27). "no-name": no connection named.
 */
export async function setVowLinkedConnection(vowId, connectionName, connectionId = null) {
  if (!vowId) return { ok: false, reason: "no-copy" };
  if (!connectionName) return { ok: false, reason: "no-name" };
  const cardId = typeof connectionId === "string" && connectionId ? connectionId : null;
  let refused = false;
  let copies = 0;
  for (const actor of getPlayerActors()) {
    const items = actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []);
    for (const item of items) {
      if (isVowCopy(item, vowId) && typeof item.update === "function") {
        copies += 1;
        try {
          const change = { [`flags.${MODULE_ID}.linkedConnectionName`]: connectionName };
          // With no card id the link is by this name alone: an id left from
          // an earlier link would go on naming that link's card.
          if (cardId || vowLinkedConnectionId(item)) change[`flags.${MODULE_ID}.linkedConnectionId`] = cardId;
          // One write: the name and the id as one link. Written apart, the
          // session record saw a new tie twice, and a move to another card
          // first as a rename of this one (issue #388 #9).
          await staleChecked('setVowLinkedConnection', () => item.update(change));
        } catch (err) {
          refused = true;
          console.warn(`${MODULE_ID} | setVowLinkedConnection failed:`, err?.message ?? err);
        }
      }
    }
  }
  if (refused) return { ok: false, reason: "refused" };
  return copies > 0 ? { ok: true } : { ok: false, reason: "no-copy" };
}

/**
 * Take the link to a connection that no longer exists off every player
 * character's vow (issue #364 DELETED-NPC-NAME-REFERENCES). The vow of an NPC
 * whose card a GM deleted went on naming them: a won fight's card still
 * offered "🤝 Deepen your bond with …", and the vow's fulfilment listed a
 * deepen that could never land, with a Retry. Cleared, the vow serves no
 * connection. Every copy linked to them, open or closed.
 *
 * A link that carries its card's id (`linkedConnectionId`) is cleared by
 * that id — that card's, whatever it is named and whoever else has the name.
 * A link by name alone is cleared by the name, and only when the caller says
 * the name now names nobody (`byName` — no card of that name is left,
 * connection.tearDownDeletedConnection). GM-side (Item flag writes); never
 * throws — a refused write is logged and counted.
 *
 * @param {string} connectionName — the deleted connection's name
 * @param {{ connectionId?: string|null, byName?: boolean }} [opts] — the
 *   deleted card's Actor id; whether links by name alone are cleared too
 * @returns {Promise<{ cleared: Array<{ actorName: string, vowName: string }>, refused: number }>}
 *   the vows whose link was cleared, each once per PC
 */
export async function clearVowLinksToConnection(connectionName, { connectionId = null, byName = true } = {}) {
  const out = { cleared: [], refused: 0 };
  const wanted = String(connectionName ?? "").trim().toLowerCase();
  const wantedId = typeof connectionId === "string" && connectionId ? connectionId : null;
  if (!wantedId && !(byName && wanted)) return out;
  for (const actor of getPlayerActors()) {
    const items = actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []);
    for (const item of items) {
      if (item?.type !== "progress" || typeof item.setFlag !== "function") continue;
      const linked   = item.flags?.[MODULE_ID]?.linkedConnectionName;
      const linkedId = vowLinkedConnectionId(item);
      const hit = linkedId
        ? linkedId === wantedId
        : (byName && !!wanted && typeof linked === "string" && linked.trim().toLowerCase() === wanted);
      if (!hit) continue;
      try {
        await staleChecked('clearVowLinksToConnection', () => item.setFlag(MODULE_ID, "linkedConnectionName", null));
        if (linkedId) await staleChecked('clearVowLinksToConnection', () => item.setFlag(MODULE_ID, "linkedConnectionId", null));
        out.cleared.push({ actorName: String(actor.name ?? ""), vowName: String(item.name ?? "") });
      } catch (err) {
        out.refused++;
        console.warn(`${MODULE_ID} | clearVowLinksToConnection: "${item.name ?? item.id}" on ${actor.name ?? actor.id} kept its link to ${connectionName}:`, err?.message ?? err);
      }
      invalidateActorCache(actor.id);
    }
  }
  return out;
}

/**
 * The NPC card a vow is linked to, by its Actor id — or null for a vow linked
 * by name alone (made before the link carried an id, or to a name several
 * cards answered to) and for one linked to nobody.
 *
 * @param {Item} item
 * @returns {string|null}
 */
export function vowLinkedConnectionId(item) {
  const id = item?.flags?.[MODULE_ID]?.linkedConnectionId;
  return typeof id === "string" && id ? id : null;
}

/**
 * A connection was renamed: every vow linked to its card takes the new name
 * (`linkedConnectionName` is the card's name as the vow shows it — the won
 * fight's "🤝 Deepen your bond with …", the payoff's lines). The link itself
 * is the card's id and did not move. GM-side; never throws.
 *
 * @param {string} connectionId — the connection's host Actor id
 * @param {string} name — its name now
 * @returns {Promise<number>} the vow copies renamed
 */
export async function renameVowLinksToConnection(connectionId, name) {
  let renamed = 0;
  if (typeof connectionId !== "string" || !connectionId || typeof name !== "string" || !name) return renamed;
  for (const actor of getPlayerActors()) {
    const items = actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []);
    for (const item of items) {
      if (item?.type !== "progress" || typeof item.setFlag !== "function") continue;
      if (vowLinkedConnectionId(item) !== connectionId || item.flags?.[MODULE_ID]?.linkedConnectionName === name) continue;
      try {
        await staleChecked('renameVowLinksToConnection', () => item.setFlag(MODULE_ID, "linkedConnectionName", name));
        renamed += 1;
      } catch (err) {
        console.warn(`${MODULE_ID} | renameVowLinksToConnection: "${item.name ?? item.id}" on ${actor.name ?? actor.id} kept the old name:`, err?.message ?? err);
      }
      invalidateActorCache(actor.id);
    }
  }
  return renamed;
}

/**
 * Bring every vow's link to a connection up to date at world load (known-
 * issues VOW-CONNECTION-LINK-BY-NAME):
 *   - a vow linked by name alone — made before the link carried an id — is
 *     given the card's id, when `idNamed` says one card answers to the name;
 *   - a vow linked by id whose name is not its card's now (the card was
 *     renamed while no GM's page could follow it) takes the card's name.
 * The caller reads the connections (connection.reconcileVowLinks): this file
 * imports no entity module. GM-side; never throws.
 *
 * @param {{ idNamed: (name: string) => string|null, nameOf: (id: string) => string|null }} cards
 * @returns {Promise<{ stamped: number, renamed: number, refused: number }>}
 */
export async function reconcileVowConnectionLinks({ idNamed, nameOf }) {
  const out = { stamped: 0, renamed: 0, refused: 0 };
  for (const actor of getPlayerActors()) {
    const items = actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []);
    for (const item of items) {
      if (item?.type !== "progress" || typeof item.setFlag !== "function") continue;
      const name = item.flags?.[MODULE_ID]?.linkedConnectionName;
      if (typeof name !== "string" || !name.trim()) continue;
      const linkedId = vowLinkedConnectionId(item);
      try {
        if (!linkedId) {
          const id = idNamed(name);
          if (!id) continue;
          await staleChecked('reconcileVowConnectionLinks', () => item.setFlag(MODULE_ID, "linkedConnectionId", id));
          out.stamped += 1;
        } else {
          const now = nameOf(linkedId);
          if (!now || now === name) continue;
          await staleChecked('reconcileVowConnectionLinks', () => item.setFlag(MODULE_ID, "linkedConnectionName", now));
          out.renamed += 1;
        }
        invalidateActorCache(actor.id);
      } catch (err) {
        out.refused += 1;
        console.warn(`${MODULE_ID} | reconcileVowConnectionLinks: "${item.name ?? item.id}" on ${actor.name ?? actor.id} was not brought up to date:`, err?.message ?? err);
      }
    }
  }
  return out;
}

/**
 * Record a granted concrete reward on the actor (#241 Phase 2) for the non-meter
 * forms (gear / asset / contact / knowledge) — appends to a module flag list so
 * the grant is tracked on the sheet. Meter forms (supply / momentum) use
 * applyMeterChanges instead. GM-only.
 *
 * @param {Actor} actor
 * @param {{ description: string, form?: string }} reward
 * @returns {Promise<boolean>} true once the record is written; false when
 *   there was no actor or reward to record, or the write was refused
 */
export async function recordGrantedReward(actor, reward) {
  if (!actor?.setFlag || !reward?.description) return false;
  const list = actor.flags?.[MODULE_ID]?.grantedRewards ?? [];
  try {
    refuseStaleActorWrite('recordGrantedReward');
    await actor.setFlag(MODULE_ID, "grantedRewards", [
      ...list,
      { description: reward.description, form: reward.form ?? "gear" },
    ]);
    // On the session record (issue #382), once the sheet took it.
    void import("../record/record.js").then(({ recordEvent }) => recordEvent("reward.granted", {
      who: { actor: actor.id ?? null }, ref: { vow: reward.vowId ?? null },
      d: { actorId: actor.id ?? null, reward: String(reward.description) },
    })).catch(() => {});
    return true;
  } catch (err) {
    console.warn(`${MODULE_ID} | recordGrantedReward failed:`, err?.message ?? err);
    return false;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// CHARACTER ITEM REGISTRATION (Connections + Vows)
// ─────────────────────────────────────────────────────────────────────────────

const VALID_RANKS = ["troublesome", "dangerous", "formidable", "extreme", "epic"];

/**
 * Create a `progress`-typed Item on the character Actor representing a
 * Connection. The ironsworn character sheet's Connections tab is populated
 * by progress Items with any subtype other than "vow" or "progress" (see
 * vendor/foundry-ironsworn/.../sf-connections.vue), so we use "bond" to
 * match the system's own "+ Connection" button behaviour.
 *
 * Passes `{ suppressLog: true }`, which the ironsworn preCreateItem
 * chat-alert hook is meant to honour — it reads it from the creation data,
 * not the options, so its "Added <name>" note is posted all the same. The
 * create runs through moduleWriteOn, so that note reads as the system's
 * ("Isaac Sutton: Added The Escort"), never as the PC speaking (issue #354
 * P2-16).
 *
 * Idempotent: if an Item flagged with this connection's id already exists
 * on the actor, returns it without creating a duplicate.
 *
 * `narrationId` — the narration whose Make a Connection hit puts this bond
 * on an NPC the table already knew: stamped on the Item it creates
 * (`bondedByNarrationId`), so an X-Card on that narration takes that bond
 * back and no other (retractNarrationBondItems; issue #364
 * DELETED-NPC-NAME-REFERENCES). An Item that exists already is returned as it
 * is, unstamped: a bond from before the hit is not the hit's. `draftRow` —
 * the New Entities row that hit confirmed for the NPC (the card's id and the
 * row's index), stamped beside it (`bondedFromDraft`): taking the bond back
 * hands the row back too, for the X-Card to reopen (issue #364
 * XCARD-BOND-DRAFT-ROW-CONFIRMED). Only with a `narrationId`.
 *
 * A connection is this Item (FOLDER-002: the NPC card is a person), so the
 * session record's `connection.made` is written here, when the Item is made
 * — once, never for an Item that existed — with what made it (`by`:
 * `{ move: "make_a_connection", nar }` for the move's hit, "setup" for the
 * game's launch step; overhaul 4, D12). It was written when the NPC card was
 * made, so a person recorded with no connection on anyone's sheet reached
 * the recap as "made a connection" (CONNECTION-MADE-BY-CONFIRMING-A-DRAFT).
 * tests/unit/moveOnlyState.test.js holds every caller to a move or setup.
 *
 * @param {Actor} actor
 * @param {{ name: string, rank?: string, connectionId?: string, narrationId?: string|null,
 *   draftRow?: { messageId: string|null, index: number, status?: "dismissed" }|null,
 *   by?: { move: string, nar?: string|null, res?: string|null }|"setup"|null }} data
 * @returns {Promise<Item|null>}
 */
export async function createCharacterBondItem(actor, data) {
  const narrationId = typeof data?.narrationId === "string" && data.narrationId ? data.narrationId : null;
  const draftRow = narrationId && data?.draftRow && typeof data.draftRow === "object" ? data.draftRow : null;
  const connectionId = data?.connectionId ?? null;
  const items = actor?.items?.contents ?? (Array.isArray(actor?.items) ? actor.items : []);
  const existed = !!connectionId && items.some(i => i?.type === "progress" && i.flags?.[MODULE_ID]?.connectionId === connectionId);
  const item = await createCharacterProgressItem(actor, {
    subtype:    "bond",
    name:       data?.name || "Unknown Connection",
    rank:       data?.rank,
    flagKey:    "connectionId",
    flagValue:  connectionId,
    ...(narrationId ? { extraFlags: { bondedByNarrationId: narrationId, ...(draftRow ? { bondedFromDraft: draftRow } : {}) } } : {}),
  });
  if (item && !existed) {
    const by = data?.by === "setup" ? "setup"
      : (data?.by && typeof data.by === "object" && typeof data.by.move === "string" ? { move: data.by.move, ...(data.by.res ? { res: data.by.res } : {}) } : null);
    const hostId = connectionHostId(connectionId);
    void import("../record/record.js").then(({ recordEvent }) => recordEvent("connection.made", {
      ref: { conn: hostId, nar: narrationId ?? (data?.by && typeof data.by === "object" ? data.by.nar ?? null : null) },
      d: { name: data?.name ?? "", rank: data?.rank ?? null, actorId: actor?.id ?? null, by },
    })).catch(() => {});
  }
  return item;
}

/** The NPC card (host Actor id) a connection record's id names, or null. */
function connectionHostId(connectionId) {
  if (!connectionId) return null;
  try {
    for (const a of globalThis.game?.actors?.contents ?? (Array.isArray(globalThis.game?.actors) ? globalThis.game.actors : [])) {
      const f = a?.flags?.[MODULE_ID];
      if (f?.entityType === "connection" && (f.entityId === connectionId || f.connection?._id === connectionId)) return a.id ?? null;
    }
  } catch (err) {
    console.debug(`${MODULE_ID} | bond item: the connection's NPC card could not be found:`, err?.message ?? err);
  }
  return null;
}

/**
 * The bond Items that mirror one connection, across every PC. An Item keyed
 * by `connectionId` (the connection record's `_id`, the entity id every
 * creator writes) matches that id alone: a same-named sibling keeps its own
 * track, and a renamed connection still finds its Item. The name is a
 * fallback for an Item with no key (seeded before the key existed), and only
 * when it is the actor's one unkeyed bond Item of that name — never one keyed
 * to another connection. The old `byId || byName` let a name override a
 * different explicit key, so developing one Sable wrote both Sables' Items
 * (issue #314 Q04).
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys
 * @returns {Array<{ actor: Actor, item: Item }>}
 */
function bondItemsFor({ connectionId = null, name = null } = {}) {
  const wanted  = String(name ?? "").trim().toLowerCase();
  const matches = [];
  for (const actor of getPlayerActors()) {
    const items = (actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []))
      .filter(item => item?.type === "progress" && item.system?.subtype === "bond");
    const keyed = connectionId != null
      ? items.filter(item => item.flags?.[MODULE_ID]?.connectionId === connectionId)
      : [];
    if (keyed.length) {
      for (const item of keyed) matches.push({ actor, item });
      continue;
    }
    if (!wanted) continue;
    const unkeyed = items.filter(item => item.flags?.[MODULE_ID]?.connectionId == null
      && String(item.name ?? "").trim().toLowerCase() === wanted);
    if (unkeyed.length === 1) matches.push({ actor, item: unkeyed[0] });
  }
  return matches;
}

/**
 * Whether a player character holds a connection with this person: a bond Item
 * on their sheet for the person's record, found as bondItemsFor finds it, and
 * not severed (`lost`, setBondItemLost). FOLDER-002: the connection is that
 * Item and the card is a person, so someone recorded by Confirm, with no bond
 * on anyone's sheet, is met and not held. A who-vow's plan request offers a
 * held person only alongside someone else (storyPeople.js culpritOffer; issue
 * #415, D1). False when the sheets cannot be read. Never throws.
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys — the record's `_id`, and its name
 * @returns {boolean}
 */
export function connectionHeld({ connectionId = null, name = null } = {}) {
  try {
    return bondItemsFor({ connectionId, name }).some(({ item }) => item.flags?.[MODULE_ID]?.lost !== true);
  } catch (err) {
    console.debug?.(`${MODULE_ID} | connectionHeld: the sheets were not read:`, err?.message ?? err);
    return false;
  }
}

/**
 * Mirror a connection's relationship progress onto each PC's bond Item so the
 * vendor sheet's Connections tab shows the same track (BOND-ITEM-MIRROR fix —
 * the item was seeded at 0 and never advanced while the entity record moved).
 * `connectionId` is the connection record's `_id`; the Items it reaches are
 * bondItemsFor's.
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys
 * @param {number} ticks — absolute tick value (0–40) to set
 * @returns {Promise<number>} how many items were updated
 */
export async function setBondItemTicks(keys = {}, ticks) {
  const next  = Math.max(0, Math.min(Number(ticks) || 0, 40));
  let updated = 0;
  for (const { actor, item } of bondItemsFor(keys)) {
    if (Number(item.system?.current ?? 0) === next) continue;
    await staleChecked('setBondItemTicks', () => moduleUpdate(item, { "system.current": next })).catch(err =>
      console.warn(`actorBridge | setBondItemTicks failed:`, err?.message ?? err));
    invalidateActorCache(actor.id);
    updated++;
  }
  return updated;
}

/**
 * Mirror a connection's loss onto each PC's bond Item: the record's
 * `active: false` (`!sever`, connection.loseConnection) written through as
 * `flags[MODULE].lost`, so CHARACTER STATE (readConnections) stops listing a
 * live bond the record says is lost (issue #330 D10). A module flag, not the
 * vendor's `system.completed` — the sheet shows that as a forged bond. The
 * Item stays on the sheet's Connections tab as its history. Same matching as
 * setBondItemTicks (bondItemsFor).
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys
 * @param {boolean} [lost=true]
 * @returns {Promise<number>} how many items were updated
 */
export async function setBondItemLost(keys = {}, lost = true) {
  let updated = 0;
  for (const { actor, item } of bondItemsFor(keys)) {
    if ((item.flags?.[MODULE_ID]?.lost === true) === lost) continue;
    await staleChecked('setBondItemLost', () => moduleUpdate(item, { [`flags.${MODULE_ID}.lost`]: lost })).catch(err =>
      console.warn(`actorBridge | setBondItemLost failed:`, err?.message ?? err));
    invalidateActorCache(actor.id);
    updated++;
  }
  return updated;
}

/**
 * Mirror a forged bond onto each PC's bond Item: the record's `bonded: true`
 * (Forge a Bond's hit, connection.forgeBond) written through as the vendor's
 * `system.completed` — what the sheet renders as a forged bond (issue #330
 * D10) and CHARACTER STATE reads (readConnections → "bonded"). The forge was
 * the one change of the record's bond state the mirror never saw (issue #342
 * Z57). Same matching as setBondItemTicks (bondItemsFor).
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys
 * @param {boolean} [forged=true]
 * @returns {Promise<number>} how many items were updated
 */
export async function setBondItemForged(keys = {}, forged = true) {
  let updated = 0;
  for (const { actor, item } of bondItemsFor(keys)) {
    if ((item.system?.completed === true) === forged) continue;
    await staleChecked('setBondItemForged', () => moduleUpdate(item, { "system.completed": forged })).catch(err =>
      console.warn(`actorBridge | setBondItemForged failed:`, err?.message ?? err));
    invalidateActorCache(actor.id);
    updated++;
  }
  return updated;
}

/**
 * Delete the bond Items keyed to one connection, across every PC — unless the
 * table has marked one (a tick, a forged bond, a loss), which is a use of the
 * connection: then none is deleted and `marked` is true. Only Items keyed by
 * `connectionId` are matched (bondItemsFor without a name), never an unkeyed
 * same-named one. The X-Card's removal of a connection its removed narration
 * created (connection.retractNarrationConnections — issue #338 D6(ii)).
 *
 * @param {{ connectionId: string }} keys
 * @returns {Promise<{ marked: boolean, deleted: number }>}
 */
export async function deleteUnmarkedBondItems({ connectionId } = {}) {
  if (!connectionId) return { marked: false, deleted: 0 };
  const items = bondItemsFor({ connectionId });
  const marked = items.some(({ item }) => Number(item.system?.current ?? 0) > 0
    || item.system?.completed === true || item.flags?.[MODULE_ID]?.lost === true);
  if (marked) return { marked: true, deleted: 0 };
  let deleted = 0;
  for (const { actor, item } of items) {
    refuseStaleActorWrite('deleteUnmarkedBondItems');
    // The system's change log posted "Deleted <name>" as the PC speaking —
    // the NPC the X-Card took back named again, in the PC's voice (issue #362
    // AC76). Its preDeleteItem reads `suppressLog` from the delete's options,
    // so the note is not posted; marked as the module's write too, a note
    // posted all the same is said by the system (reattributeSystemNote).
    await moduleWriteOn(actor, () => item.delete({ suppressLog: true }));
    invalidateActorCache(actor.id);
    deleted++;
  }
  return { marked: false, deleted };
}

/**
 * Take back the bonds an X-carded narration's Make a Connection hit put on
 * NPCs the table already knew (issue #364 DELETED-NPC-NAME-REFERENCES; the
 * maintainer's ruling: the X-Card takes the bond back). The hit made no NPC —
 * the card was there before it — so the X-Card's removal of the connections
 * a narration created (connection.retractNarrationConnections) left the bond
 * Item on the roller's sheet: CHARACTER STATE and the Connections tab went on
 * listing a connection made by a beat the table removed. The bond Item is
 * found by the narration's id stamped on it when the hit created it
 * (`bondedByNarrationId` — createCharacterBondItem), never by name: a bond
 * the PC held before the hit carries no stamp and is not touched, and the NPC
 * card stays. One the table has marked since — a tick, a forged bond, a loss
 * — is kept, as a used connection is (issue #338 D6(ii)), and returned for
 * the GMs' notice. The delete is the module's write, with `suppressLog`
 * (issue #362 AC76). Canonical GM (the X-Card's finish). Never throws.
 *
 * `reopen` — the New Entities rows the removed bonds had confirmed (each
 * Item's `bondedFromDraft`: a card's id and a row's index): the hit confirmed
 * a pending row for an NPC who existed already, and with its bond gone the
 * row is the X-Card's to reopen (safety.js finishXCardRemoval →
 * entityExtractor.reopenConfirmedDraftRow; issue #364
 * XCARD-BOND-DRAFT-ROW-CONFIRMED — it stayed "confirmed"). A kept bond's row
 * stays confirmed.
 *
 * @param {string[]} narrationIds — the removed narrations
 * @returns {Promise<{ deleted: number, kept: Array<{ actorName: string, name: string }>,
 *   reopen: Array<{ messageId: string|null, index: number, status?: "dismissed" }> }>}
 */
export async function retractNarrationBondItems(narrationIds) {
  const removed = new Set((narrationIds ?? []).filter(id => typeof id === "string" && id));
  const out = { deleted: 0, kept: [], reopen: [] };
  if (!removed.size) return out;
  for (const actor of getPlayerActors()) {
    const items = (actor.items?.contents ?? (Array.isArray(actor.items) ? actor.items : []))
      .filter(item => item?.type === "progress" && item.system?.subtype === "bond"
        && removed.has(item.flags?.[MODULE_ID]?.bondedByNarrationId));
    for (const item of items) {
      const marked = Number(item.system?.current ?? 0) > 0 || item.system?.completed === true
        || item.flags?.[MODULE_ID]?.lost === true;
      if (marked) {
        out.kept.push({ actorName: String(actor.name ?? ""), name: String(item.name ?? "") });
        continue;
      }
      const row = item.flags?.[MODULE_ID]?.bondedFromDraft ?? null;
      try {
        refuseStaleActorWrite('retractNarrationBondItems');
        await moduleWriteOn(actor, () => item.delete({ suppressLog: true }));
        out.deleted++;
        if (row && typeof row === "object") out.reopen.push(row);
      } catch (err) {
        console.warn(`actorBridge | retractNarrationBondItems: ${item?.name ?? 'a bond'} on ${actor?.name ?? actor?.id} was not removed:`, err?.message ?? err);
      }
      invalidateActorCache(actor.id);
    }
  }
  return out;
}

/**
 * Mirror a connection's rename onto each PC's bond Item (BOND-ITEM-NAME-STALE):
 * the record and its NPC card took the new name, but the Items kept the old
 * one, so the vendor Connections tab and CHARACTER STATE (readConnections)
 * still showed it. `keys` are the connection as it was named — the record's
 * `_id`, and its OLD name for an unkeyed Item (bondItemsFor's fallback).
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys — the old name
 * @param {string} name — the new name
 * @returns {Promise<number>} how many items were updated
 */
export async function setBondItemName(keys = {}, name) {
  const next = typeof name === "string" ? name.trim() : "";
  if (!next) return 0;
  let updated = 0;
  for (const { actor, item } of bondItemsFor(keys)) {
    if (item.name === next) continue;
    await staleChecked('setBondItemName', () => moduleUpdate(item, { name: next })).catch(err =>
      console.warn(`actorBridge | setBondItemName failed:`, err?.message ?? err));
    invalidateActorCache(actor.id);
    updated++;
  }
  return updated;
}

/**
 * The bond Items of an NPC card a GM deleted (issue #362 D10 —
 * connection.onConnectionActorDeleted): each one keyed to the connection that
 * the table never marked — no tick, not forged — is deleted, as the X-Card's
 * teardown deletes them (deleteUnmarkedBondItems); a marked one is the
 * table's history, kept and marked lost (setBondItemLost's flag — the
 * Connections tab keeps it, CHARACTER STATE lists it under "Connections
 * lost"), as a severed bond is. One already lost stays. Only Items keyed by
 * `connectionId` (bondItemsFor without a name). Each write is the module's
 * (moduleWriteOn / moduleUpdate; the delete with `suppressLog`, so the
 * system's "Deleted …" note is not the PC's line — known-issues AC76). Never
 * throws; a refused write is logged.
 *
 * @param {{ connectionId?: string|null }} keys — the deleted record's `_id`
 * @returns {Promise<{ deleted: number, lost: number }>}
 */
export async function retireDeletedConnectionBondItems({ connectionId = null } = {}) {
  const out = { deleted: 0, lost: 0 };
  if (!connectionId) return out;
  for (const { actor, item } of bondItemsFor({ connectionId })) {
    if (item.flags?.[MODULE_ID]?.lost === true) continue;
    const marked = Number(item.system?.current ?? 0) > 0 || item.system?.completed === true;
    try {
      if (marked) {
        await staleChecked('retireDeletedConnectionBondItems', () => moduleUpdate(item, { [`flags.${MODULE_ID}.lost`]: true }));
        out.lost++;
      } else {
        refuseStaleActorWrite('retireDeletedConnectionBondItems');
        await moduleWriteOn(actor, () => item.delete({ suppressLog: true }));
        out.deleted++;
      }
    } catch (err) {
      console.warn(`actorBridge | retireDeletedConnectionBondItems: ${item?.name ?? 'a bond'} on ${actor?.name ?? actor?.id} was not ${marked ? 'marked lost' : 'deleted'}:`, err?.message ?? err);
    }
    invalidateActorCache(actor.id);
  }
  return out;
}

/**
 * Mirror a connection's rank onto each PC's bond Item (NARR-BOND-RANK-STALE,
 * narrator-context audit 2026-07): the item's rank was seeded at creation and
 * never updated when the connection record's rank rose (develop-match /
 * !bond-match raise the record only), so CHARACTER STATE — which reads the
 * bond Item — showed the stale rank forever. Same matching as
 * setBondItemTicks (bondItemsFor).
 *
 * @param {{ connectionId?: string|null, name?: string|null }} keys
 * @param {string} rank — one of VALID_RANKS; anything else is ignored
 * @returns {Promise<number>} how many items were updated
 */
export async function setBondItemRank(keys = {}, rank) {
  if (!VALID_RANKS.includes(rank)) return 0;
  let updated = 0;
  for (const { actor, item } of bondItemsFor(keys)) {
    if (item.system?.rank === rank) continue;
    await staleChecked('setBondItemRank', () => moduleUpdate(item, { "system.rank": rank })).catch(err =>
      console.warn(`actorBridge | setBondItemRank failed:`, err?.message ?? err));
    invalidateActorCache(actor.id);
    updated++;
  }
  return updated;
}

/**
 * Create a `progress`-typed Item on the character Actor representing a Vow.
 * The Connections tab filters subtype "vow" out — vows show up in the
 * Progress tab on the character sheet.
 *
 * Optional `clock` attaches the sheet-native clock to the vow (progress
 * items carry `system.hasClock` / `clockTicks` / `clockMax` — verified
 * against vendor progress-sheet.vue; sizes 4/6/8/10/12). Used by the
 * inciting-incident ⚔ Swear this vow flow for time-dependent vows (F4).
 *
 * `sojournNeedCard` — the chat message id of the community's need card the
 * vow is written to answer (moves/sojournNeed.js) — rides the same write as a
 * module flag: the vow's one link to its card (vowNeedCardId).
 *
 * `options` ride the create: what swore the vow — the move, the card's
 * pick — for the session record (record/sheetWatch.js recordCause: its
 * `vow.sworn` joins its move's beat; RECORD-SHEET-CHANGE-NO-CAUSE).
 *
 * @param {Actor} actor
 * @param {{ name: string, rank?: string, vowId?: string,
 *           clock?: { max: number } | null, sojournNeedCard?: string }} data
 * @param {Object} [options] — the create's options
 * @returns {Promise<Item|null>}
 */
export async function createCharacterVowItem(actor, data, options = undefined) {
  return createCharacterProgressItem(actor, {
    subtype:    "vow",
    name:       data?.name || "Unnamed Vow",
    rank:       data?.rank,
    flagKey:    "vowId",
    flagValue:  data?.vowId ?? null,
    clock:      data?.clock ?? null,
    // Shared inciting vows are created on every PC and kept in lockstep; the
    // sharedVow flag lets the sync hook find sibling copies (see swearVow.js).
    // linkedConnectionName records the connection a vow serves (#241) so
    // fulfilling/advancing it can offer to deepen that bond.
    extraFlags: (data?.shared || data?.linkedConnectionName || data?.sojournNeedCard)
      ? {
          ...(data?.shared ? { sharedVow: true } : {}),
          ...(data?.linkedConnectionName ? { linkedConnectionName: data.linkedConnectionName } : {}),
          ...(typeof data?.sojournNeedCard === "string" && data.sojournNeedCard ? { sojournNeedCard: data.sojournNeedCard } : {}),
        }
      : null,
  }, options);
}

const VALID_CLOCK_MAX = [4, 6, 8, 10, 12];

async function createCharacterProgressItem(actor, { subtype, name, rank, flagKey, flagValue, clock = null, extraFlags = null }, options = undefined) {
  if (!actor) return null;
  const ItemCls = globalThis.Item;
  if (!ItemCls?.create) {
    console.warn(`actorBridge | Item.create unavailable; skipping ${subtype} registration on ${actor.id}`);
    return null;
  }

  // Idempotency — don't create a duplicate when called twice for the same
  // source record (e.g. confirm-from-draft then re-confirm).
  if (flagValue) {
    const existing = (actor.items?.contents ?? []).find(
      i => i.type === "progress"
        && i.flags?.[MODULE_ID]?.[flagKey] === flagValue,
    );
    if (existing) return existing;
  }

  const resolvedRank = VALID_RANKS.includes(rank) ? rank : "dangerous";

  const system = { subtype, rank: resolvedRank, current: 0 };
  if (clock && Number.isFinite(Number(clock.max))) {
    system.hasClock   = true;
    system.clockTicks = 0;
    system.clockMax   = VALID_CLOCK_MAX.includes(Number(clock.max)) ? Number(clock.max) : 6;
  }

  const moduleFlags = {
    ...(flagValue ? { [flagKey]: flagValue } : {}),
    ...(extraFlags ?? {}),
  };

  try {
    refuseStaleActorWrite(`create ${subtype} item`);
    const item = await moduleWriteOn(actor, () => ItemCls.create(
      {
        name,
        type:   "progress",
        system,
        flags:  Object.keys(moduleFlags).length ? { [MODULE_ID]: moduleFlags } : {},
      },
      { ...(options ?? {}), parent: actor, suppressLog: true },
    ));
    invalidateActorCache(actor.id);
    return item ?? null;
  } catch (err) {
    console.error(`actorBridge | createCharacterProgressItem (${subtype}) failed:`, err);
    return null;
  }
}

/**
 * Advance the countdown clock on the character's active vows by one segment
 * each. A vow's clock (system.hasClock / clockTicks / clockMax) is the deadline
 * or threat running against the hero — e.g. the inciting incident's "Dani's
 * captivity" clock. It advances when the fiction turns against the hero; the
 * move pipeline calls this on a Pay the Price (playtest finding #10: the vow
 * clock never moved on a miss). Vows with no clock, an already-full clock, or
 * marked completed are skipped. Returns what advanced, for the chat summary.
 *
 * Copies of one vow — the same module `vowId`: a shared vow has one copy per
 * PC, kept in lockstep by registerSharedVowSyncHook — are one clock. Pass one
 * `lockstep` Map through every PC's call of a single advance: the first copy
 * records the value it reached, and each later copy is set to that value
 * rather than advanced again from one the sync hook may already have moved
 * (issue #321 U55). A later copy already at that value is reported without a
 * write; one ahead of it is left alone. Each entry carries its `vowId` (null
 * for a vow without one), so a caller can report the vow once.
 *
 * @param {Actor} actor
 * @param {{ by?: number, lockstep?: Map<string, number>|null }} [opts]
 * @returns {Promise<Array<{name:string, ticks:number, max:number, triggered:boolean, itemId:string, actorId:string, vowId:string|null}>>}
 */
export async function advanceVowClocks(actor, { by = 1, lockstep = null } = {}) {
  if (!actor) return [];
  const items = actor.items?.contents ?? actor.items ?? [];
  const list  = Array.isArray(items) ? items : [];
  const vows  = list.filter(
    i => i?.type === "progress"
      && i?.system?.subtype === "vow"
      && i?.system?.hasClock === true
      && !i?.system?.completed,
  );

  const advanced = [];
  for (const v of vows) {
    const max    = Number(v.system?.clockMax ?? 0);
    const cur    = Number(v.system?.clockTicks ?? 0);
    const vowId  = v.flags?.[MODULE_ID]?.vowId ?? null;
    const target = vowId ? lockstep?.get(vowId) : undefined;
    let next;
    if (target !== undefined) {
      if (cur > target) continue;
      next = target;
    } else {
      if (!max || cur >= max) continue;
      next = Math.min(cur + by, max);
    }
    try {
      if (next !== cur) await staleChecked('advanceVowClocks', () => moduleUpdate(v, { "system.clockTicks": next }, { suppressLog: true }));
      if (vowId && target === undefined) lockstep?.set(vowId, next);
      advanced.push({ name: v.name ?? "Vow", ticks: next, max, triggered: next >= max, itemId: v.id, actorId: actor.id, vowId });
    } catch (err) {
      console.error(`actorBridge | advanceVowClocks failed for ${v.name ?? "vow"}:`, err);
    }
  }
  if (advanced.length) invalidateActorCache(actor.id);
  return advanced;
}

/**
 * Revert vow-clock ticks advanced by a Pay the Price that was subsequently
 * undone by a result upgrade (Burn Momentum, Improve Result). Each entry
 * specifies `{ actorId, itemId }`. Silently skips entries where the actor or
 * item cannot be found, or the clock is already at zero. GM-gated at the call
 * site.
 *
 * `opts.untriggered` collects each entry whose clock the landed rewind took
 * out of its full state — read on the Item as it is rewound, whoever's price
 * filled it (issue #342 Z46): the upgrade supersedes that clock's trigger
 * vignette (issue #338 D8).
 *
 * Copies of one vow (the same `vowId` — a shared vow's, one per PC, kept in
 * lockstep by the sync hook) are one clock, rewound once, as
 * advanceVowClocks advances it (issue #321 U55): the first copy is rewound a
 * segment and the value it is rewound to is the vow's; each later copy is set
 * to that value — one the sync hook already moved there is left alone. They
 * were each rewound a segment from what they read, so a copy the hook had
 * already rewound went back a second segment (VOW-CLOCK-REWIND-PER-COPY). A
 * refused entry carries the value it is owed (`target`), and its Retry sets
 * that value rather than rewinding again from wherever the clock stands.
 *
 * @param {Array<{actorId:string, itemId:string, vowId?:string|null, target?:number}>} entries
 * @param {{ untriggered?: Array<Object>|null }} [opts]
 * @returns {Promise<Array<Object>>} the entries whose write was refused, each
 *   with its `target` — the upgrade reports them to the GMs with a Retry
 *   (issue #311 P06)
 */
export async function revertVowClocksForBurn(entries, { untriggered = null } = {}) {
  const failed   = [];
  const lockstep = new Map();   // vowId → the value the vow's clock is rewound to
  for (const entry of entries ?? []) {
    const { actorId, itemId } = entry;
    const actor = globalThis.game?.actors?.get?.(actorId);
    const item  = actor?.items?.find?.(i => i.id === itemId);
    if (!item) continue;
    const cur   = Number(item.system?.clockTicks ?? 0);
    const max   = Number(item.system?.clockMax ?? 0);
    const vowId = entry.vowId ?? item.flags?.[MODULE_ID]?.vowId ?? null;
    const owed  = Number.isInteger(entry.target) ? entry.target : (vowId ? lockstep.get(vowId) : undefined);
    let next;
    if (owed !== undefined) {
      if (cur <= owed) continue;   // already there — the sync hook moved it — or behind it
      next = owed;
    } else {
      if (cur <= 0) continue;
      next = cur - 1;
      if (vowId) lockstep.set(vowId, next);
    }
    try {
      refuseStaleActorWrite('revertVowClocksForBurn');
      await moduleUpdate(item, { "system.clockTicks": next });
      invalidateActorCache(actorId);
      if (Array.isArray(untriggered) && max > 0 && cur >= max && next < max) untriggered.push(entry);
    } catch (err) {
      console.warn(`actorBridge | revertVowClocksForBurn failed for item ${itemId}:`, err?.message ?? err);
      failed.push({ ...entry, target: next });
    }
  }
  return failed;
}


// ─────────────────────────────────────────────────────────────────────────────
// CACHE MANAGEMENT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Invalidate the cached snapshot for an actor.
 * Called after any write and from the updateActor hook in index.js.
 * @param {string} actorId
 */
export function invalidateActorCache(actorId) {
  _snapshotCache.delete(actorId);
}

/**
 * Clamp the current momentum to the effective bounds after the impacts
 * changed. Called when a debility changes (setDebility, and the updateActor
 * hook for a sheet edit — index.js momentumRecalcRunsHere).
 *
 * The bounds themselves are not written: the system derives `momentumMax` /
 * `momentumReset` from the base fields and the marked impacts, so there is
 * nothing to recalculate on the sheet — and writing the derived values into
 * the bases compounded the impact deduction on every call (issue #316 T01).
 * Momentum already within the new maximum is left alone, with no write.
 * @param {Actor} actor
 * @returns {Promise<void>}
 */
export async function recalculateMomentumBounds(actor) {
  if (!actor) return;

  const sys       = actor.system ?? {};
  const impactCount = countImpacts(sys.debility);
  const { max: maxMom } = momentumBounds(sys, impactCount);
  const current   = meterValue(sys.momentum);
  const clamped   = clamp(current, MOMENTUM_MIN, maxMom);
  if (clamped === current) return;

  refuseStaleActorWrite('recalculateMomentumBounds');
  await moduleUpdate(actor, { 'system.momentum.value': clamped });
  invalidateActorCache(actor.id);
}


// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

function meterValue(meter) {
  if (meter == null) return 0;
  if (typeof meter === 'number') return meter;
  return meter.value ?? 0;
}

// The marked impacts on a sheet's debility (`actor.system.debility`), the
// custom two included — what the vendor's #impactCount counts. readDebilities'
// map leaves the custom impacts out, so it is not what this counts.
function countImpacts(debility) {
  return IMPACT_KEYS.filter(k => !!debility?.[k]).length;
}

// The vendor's momentum limits (MomentumField: MAX, MIN, RESET_MIN) and base
// values. The base max and reset live on the sheet (`system.momentum.max`,
// `system.momentum.resetValue`, 10 and +2 unless edited); the EFFECTIVE values
// deduct the marked impacts.
const MOMENTUM_BASE_MAX   = 10;
const MOMENTUM_BASE_RESET = 2;

// Momentum max and reset (the burn target) for an impact count — EFFECTIVE
// values, read only. Prefers the vendor system's computed getters
// (#impactCount-driven) when present so a future schema change tracks
// automatically; otherwise the vendor's own formula over the sheet's base
// fields (play kit p.1: max 10 and reset +2, each reduced by 1 per impact).
// The one derivation of the bounds — the meter clamp, the snapshot and the
// burn preview all read it. Never written back to the sheet: the bases are
// what the getters subtract from (issue #316 T01).
function momentumBounds(sys, impactCount) {
  const baseMax   = Number.isFinite(sys.momentum?.max)        ? sys.momentum.max        : MOMENTUM_BASE_MAX;
  const baseReset = Number.isFinite(sys.momentum?.resetValue) ? sys.momentum.resetValue : MOMENTUM_BASE_RESET;
  const max   = sys.momentumMax   ?? clamp(baseMax - impactCount, MOMENTUM_MIN, MOMENTUM_BASE_MAX);
  const reset = sys.momentumReset ?? clamp(baseReset - impactCount, 0, baseMax);
  return { max, reset };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Put a character's momentum bases back to the rulebook's: base maximum 10
 * and reset +2 (`system.momentum.max` / `resetValue` — the sheet's fields the
 * vendor deducts each marked impact from). A world that played under the old
 * write-back (issue #316 T01) has bases it lowered, and nothing tells a base
 * the write-back lowered from one a GM set on purpose — so this is the `!reset-
 * momentum` command's explicit repair, never automatic (MOMENTUM-BASE-DRIFTED).
 * Only the fields that differ are written; momentum itself is left alone (the
 * maximum only rises). A refused write throws.
 *
 * @param {Actor} actor
 * @returns {Promise<{ changed: boolean, before: { max: number, reset: number }, after: { max: number, reset: number } }>}
 */
export async function resetMomentumBases(actor) {
  const m = actor?.system?.momentum ?? {};
  const before = {
    max:   Number.isFinite(m.max)        ? m.max        : MOMENTUM_BASE_MAX,
    reset: Number.isFinite(m.resetValue) ? m.resetValue : MOMENTUM_BASE_RESET,
  };
  const after = { max: MOMENTUM_BASE_MAX, reset: MOMENTUM_BASE_RESET };
  const patch = {
    ...(before.max   !== after.max   ? { 'system.momentum.max':        after.max }   : {}),
    ...(before.reset !== after.reset ? { 'system.momentum.resetValue': after.reset } : {}),
  };
  if (!Object.keys(patch).length) return { changed: false, before, after };
  refuseStaleActorWrite('resetMomentumBases');
  await moduleUpdate(actor, patch);
  invalidateActorCache(actor.id);
  return { changed: true, before, after };
}
