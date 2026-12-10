/**
 * STARFORGED COMPANION
 * src/factContinuity/whereabouts.js
 *
 * Where the people are (issue #393 D5–D7, overhaul 8 slices 2–3;
 * CHARACTERS-MOVED-BY-THE-NARRATION — the sixth live long haul's a64
 * narrated "The walk to the Hollow Spire docks takes the better part of the
 * morning" to find Tamsin, another settlement away). Read, never kept: there
 * is no store of anyone's whereabouts but this read.
 *
 *   - A person is where the session record last had them with the
 *     characters: the recorded place of the latest scene whose frame had them
 *     present (none — between places — for a scene that had no place). Their
 *     own LAST KNOWN location (a binding whereabouts the scene's end kept on
 *     their card, sceneLifecycle.js keepLastKnownWhereabouts) outranks it.
 *   - A beat whose line names a person elsewhere, or a recorded place other
 *     than the characters', is told so: the narration's NOT SO [whereabouts]
 *     (moves/contracts/obligations.js), the scene block's Elsewhere lines
 *     (narratorPrompt.js) and the reader's situation (readerSituation.js).
 *   - A person's card says the same (withCardWhereabouts — both card writers,
 *     narrator.js collectEntityCards and worldSnapshot.js entityUnit): a
 *     LAST KNOWN spot that names no place is given the record's place, and a
 *     card with none says where the record last had them (LAST SEEN).
 *   - A person a narration drafted and the table has neither confirmed nor
 *     dismissed is tracked as a recorded person is (the maintainer's call
 *     after the eighth live round, PEOPLE-WAITING-AT-THE-ARRIVAL (c);
 *     pendingPeopleOf): read from the draft cards' pending rows, matched by
 *     their whole name — a draft's name is often a description, "Station
 *     Clerk", whose words are anyone's.
 *
 *   - A place may be within a settlement (D3 — a location's `settlementId`,
 *     entities/location.js settlementOfPlace): the settlement and the places
 *     within it are a walk from each other, never elsewhere. A line that goes
 *     to one, narrated there, walks the characters to it (placeWalkedTo —
 *     narrator.js applySidecarSideData); the narrator and the reader are told
 *     what is in reach (withinReachOf).
 *
 * The characters' own place is `currentLocationId` alone (D1).
 */

import { readRecord } from '../record/read.js';
import { resolveEntityById } from '../entities/registry.js';
import { collectAllEntities } from '../context/relevanceResolver.js';
import { placeNamedBy } from './sceneLifecycle.js';
import { personSaidIn, personNamedBy, nameKey, personNameMatch } from '../entities/nameMatch.js';
import { pendingDraftRows } from '../entities/pendingDrafts.js';
import { getPlayerActors } from '../character/actorBridge.js';
import { settlementOfPlace, locationsWithin } from '../entities/location.js';

const MODULE_ID = 'starforged-companion';

/** What a place can be: as `!at` names one — never a ship. */
const WHERE_TYPES = new Set(['settlement', 'planet', 'location']);

/** The people whose whereabouts are read: the NPC cards the roster holds (FOLDER-002 — `connection`). */
const PEOPLE_TYPES = new Set(['connection']);

/** Words of a draft's description-name that are anyone's ("Unknown Hatchway Figure", "Station Clerk"): never a trip word of theirs. */
const GENERIC_PERSON_WORDS = new Set(['unknown', 'unnamed', 'unidentified', 'mysterious', 'figure', 'stranger', 'newcomer',
  'silhouette', 'individual', 'operative', 'man', 'woman', 'person', 'voice', 'officer', 'clerk', 'hand', 'dockhand',
  'worker', 'guard', 'pilot', 'trader', 'hauler', 'from', 'with', 'second', 'first', 'old', 'young']);

/** At most this many people not yet on record are tracked a beat — the newest drafted first. */
const PENDING_PEOPLE_MAX = 8;

/** A place's words too common to trip the judge on their own ("the station"). */
const GENERIC_PLACE_WORDS = new Set(['the', 'station', 'port', 'outpost', 'base', 'colony', 'dock', 'docks', 'ring',
  'hub', 'point', 'prime', 'city', 'town', 'world', 'moon', 'planet', 'site', 'wreck', 'derelict', 'vault']);

/** At most this many people and places are told a beat. */
const ELSEWHERE_MAX = 4;

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const lower = (s) => clean(s).toLowerCase();
const idOf = (e) => e?.journalId ?? e?._id ?? e?.id ?? null;

/**
 * Whether a person's name is said in a text — a player's line: the whole
 * name, or — unless `exact`, a person not yet on record — a word of it that is
 * theirs, of three letters or more ("Tamsin" for Tamsin Okoro; never "the",
 * never the title the name leads with), as a whole word, the possessive too
 * (nameMatch.js personSaidIn). A frame's "present" entry is read by
 * nameInFrame below. Pure.
 *
 * @param {string} text
 * @param {string} name
 * @param {{ exact?: boolean }} [opts]
 * @returns {boolean}
 */
export function nameSaidIn(text, name, { exact = false } = {}) {
  return personSaidIn(text, name, { exact });
}

/**
 * Whether an entry of a frame's "present" names a person (nameMatch.js
 * personNamedBy, the one matcher for who a frame holds): the entry is itself
 * a name, so "Mira Kestrel" is not Ilse Kestrel and "Captain Vance" not
 * Captain Reyes (bug audit 15, AD01). Pure.
 */
const nameInFrame = (entry, name, exact = false) => personNamedBy(entry, name, { exact });

/** Whether a place's whole name is said in a text, as whole words, any case. */
function placeSaidIn(text, name) {
  const n = lower(name);
  if (!n) return false;
  const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'u').test(lower(text));
}

/**
 * Whether a scene of the record is a cutaway's: a closing vignette's or
 * Begin's spotlight (narrator.js narrateSessionVignette starts it with cause
 * `cutaway`). It is told out of the characters' sight, somewhere they are
 * not, and the record files it with the place they were at — so its frame is
 * no one's whereabouts (issue #415, CUTAWAY-FILES-LAST-SEEN: long haul 14's
 * closing cutaway showed the broker alone in "a comms center", and her card
 * read "LAST SEEN with the characters: at Bleakhold Station" from then on).
 */
const cutawayScene = (sc) => sc?.cause === 'cutaway';

/**
 * The scene the record last had a person in with the characters (D5): the
 * latest played scene of every session whose frames — its first and last,
 * each beat's — name them present; never a cutaway's (cutawayScene). Its
 * recorded place, or null for a scene begun between places. Pure over a read
 * record (record/read.js readRecord).
 *
 * @param {Object} read — readRecord({ session: 'campaign' })
 * @param {string} name
 * @param {{ exact?: boolean }} [opts] — the whole name only (a person not yet on record)
 * @returns {{ place: { id: string, type: string|null, name: string }|null, session: number|null, sceneId: string|null }|null}
 */
export function lastSeenWith(read, name, { exact = false } = {}) {
  if (!clean(name)) return null;
  const sessions = Array.isArray(read?.sessions) ? read.sessions : [];
  const present = (frame) => (Array.isArray(frame?.present) ? frame.present : []).some(p => nameInFrame(p, name, exact));
  for (let s = sessions.length - 1; s >= 0; s--) {
    const session = sessions[s];
    const scenes = Array.isArray(session?.scenes) ? session.scenes : [];
    const beats = Array.isArray(session?.beats) ? session.beats.filter(b => !b?.removed) : [];
    for (let i = scenes.length - 1; i >= 0; i--) {
      const sc = scenes[i];
      if (cutawayScene(sc)) continue;
      const frames = [sc?.last, ...beats.filter(b => (b.scene ?? null) === (sc?.sceneId ?? null)).map(b => b.where).reverse(), sc?.where];
      if (!frames.some(present)) continue;
      const place = sc?.place?.id ? { id: sc.place.id, type: sc.place.type ?? null, name: clean(sc.place.name) } : null;
      return { place, session: Number.isFinite(session?.number) ? session.number : null, sceneId: sc?.sceneId ?? null };
    }
  }
  return null;
}

/**
 * A person's whereabouts (D5): their own LAST KNOWN location, which outranks
 * the record; else where the record last had them with the characters. The
 * place either names, when it names a recorded one. Never throws.
 *
 * @param {{ name: string, entityId?: string|null, exact?: boolean }} person — `exact`: a person not yet on record, matched by their whole name
 * @param {{ campaignState: Object, read?: Object|null }} ctx — `read`: the campaign's record, read once by the caller
 * @returns {{ where: string, placeId: string|null, placeName: string|null, from: 'last known'|'record', session: number|null }|null}
 */
export function whereaboutsOf(person, { campaignState, read = null } = {}) {
  try {
    const name = clean(person?.name);
    if (!name) return null;
    const known = person?.entityId ? resolveEntityById(person.entityId)?.data?.lastKnown?.location : null;
    return whereaboutsGiven(name, known, { campaignState, read, exact: person?.exact === true });
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: ${person?.name ?? 'someone'}'s were not read — told nothing:`, err?.message ?? err);
    return null;
  }
}

/** whereaboutsOf's reading, given the person's LAST KNOWN location (their record's `lastKnown.location`). May throw. */
function whereaboutsGiven(name, known, { campaignState, read = null, exact = false } = {}) {
  const knownText = clean(known?.value);
  if (knownText) {
    const named = placeNamedBy(knownText, campaignState);
    const place = named && WHERE_TYPES.has(named.type) ? named : null;
    // A last-known spot that names no recorded place ("at her ledger stall")
    // is within the place the record last had them at (issue #404,
    // CONNECTION-WITH-NO-PLACE): the spot alone placed round 11's Tamsin
    // nowhere, no [here] line held her to Hollow Spire, and a32 put her at
    // the next berth at Bleakhold.
    const seen = place ? null : lastSeenWith(read, name, { exact });
    const placeId = place?.id ?? seen?.place?.id ?? null;
    const placeName = place ? placeNameOf(place.id, campaignState) : (seen?.place?.name ?? null);
    return { where: !place && placeName ? `${knownText}, at ${placeName}` : knownText, placeId, placeName,
      from: 'last known', session: Number.isFinite(known?.sessionNum) ? known.sessionNum : null };
  }
  const seen = lastSeenWith(read, name, { exact });
  if (!seen) return null;
  return {
    where: seen.place?.name ? `at ${seen.place.name}` : 'with the characters, between places',
    placeId: seen.place?.id ?? null, placeName: seen.place?.name ?? null, from: 'record', session: seen.session,
  };
}

/**
 * A person's record as their card tells it: with where the record has them
 * (LAST-KNOWN-SPOT-WITH-NO-PLACE — S11's second live asking set "Tamsin
 * Vey's stall" at Bleakhold, her card knowing only "at her ledger stall").
 * Both writers of a person's card ask here — narrator.js collectEntityCards
 * and, with the world snapshot on (the default), worldSnapshot.js
 * entityUnit — and it is whereaboutsOf's reading, the one THE SCENE's
 * whereabouts lines read: a LAST KNOWN location that names no recorded place
 * is given the place the record last had them at ("at her ledger stall, at
 * Hollow Spire"); with no LAST KNOWN location, where the record last had
 * them with the characters (`lastSeen`, the card's LAST SEEN line). A copy
 * for the card: nothing stored changes. The record as given when the record
 * adds nothing, or with no campaignState to tell a recorded place by. Never
 * throws.
 *
 * @param {Object|null} record — a person's record (connection.js getConnection's)
 * @param {{ campaignState?: Object|null, read?: Object|null }} [ctx] — `read`: the campaign's record, read once by the caller
 * @returns {Object|null}
 */
export function withCardWhereabouts(record, { campaignState = null, read = null } = {}) {
  try {
    const name = clean(record?.name);
    if (!name || !campaignState) return record;
    const location = record.lastKnown?.location;
    const w = whereaboutsGiven(name, location, { campaignState, read });
    if (!w) return record;
    if (w.from === 'record') return { ...record, lastSeen: { place: w.placeName ? { name: w.placeName } : null, session: w.session } };
    return w.where !== clean(location?.value)
      ? { ...record, lastKnown: { ...record.lastKnown, location: { ...location, value: w.where } } }
      : record;
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: ${record?.name ?? 'someone'}'s card was not given where the record has them:`, err?.message ?? err);
    return record;
  }
}

/** A recorded place's name now, by its id. */
function placeNameOf(id, campaignState) {
  const hit = collectAllEntities(campaignState).find(e => idOf(e) === id);
  return clean(hit?.name) || null;
}

/**
 * The people a narration drafted that the table has neither confirmed nor
 * dismissed, tracked as real until it does (the maintainer's call after the
 * eighth live round; entities/pendingDrafts.js — the draft cards' pending
 * person rows, the one store of them). The newest drafted first, one a name,
 * at most PENDING_PEOPLE_MAX: never a name the table dismissed, a player
 * character's (a detector's slip — round 8 drafted Mira Kestrel), or one a
 * recorded person goes by ("Clerk" for the Dock Clerk on record: that row is
 * theirs). Each is matched by its whole name (`exact`). Never throws.
 *
 * @param {Object} campaignState
 * @param {{ entities?: Object[]|null, messages?: Object[] }} [opts] — the roster, when the caller has read it; the chat log
 * @returns {Array<{ name: string, description: string, pronouns: string, named: boolean|null, at: number|null, narrationId: string|null, cardId: string|null, exact: true }>}
 *   — `named`: whether the narration gave them this name, as read when they were drafted (null: not read; storyPeople reads it)
 */
export function pendingPeopleOf(campaignState, { entities = null, messages = undefined } = {}) {
  try {
    const recorded = (entities ?? collectAllEntities(campaignState ?? {}))
      .filter(e => PEOPLE_TYPES.has(e?.entityType) && clean(e.name)).map(e => clean(e.name));
    let pcs = [];
    try { pcs = getPlayerActors().map(a => clean(a?.name)).filter(Boolean); } catch { pcs = []; }
    const dismissed = new Set((campaignState?.dismissedEntities ?? []).filter(n => typeof n === 'string').map(nameKey));
    const out = [];
    const seen = new Set();
    for (const row of pendingDraftRows({ messages, type: 'connection' }).reverse()) {
      const key = nameKey(row.name);
      if (!key || seen.has(key) || dismissed.has(key)) continue;
      seen.add(key);
      if ([...recorded, ...pcs].some(n => nameKey(n) === key || personNameMatch(n, row.name))) continue;
      out.push({ name: clean(row.name), description: row.description, pronouns: row.pronouns ?? '', named: row.named ?? null, at: row.at, narrationId: row.narrationId ?? null, cardId: row.cardId, exact: true });
      if (out.length >= PENDING_PEOPLE_MAX) break;
    }
    return out;
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: the people not yet on record were not read — none tracked:`, err?.message ?? err);
    return [];
  }
}

/**
 * Who was with the characters when they set out on a journey (PEOPLE-WAITING-
 * AT-THE-ARRIVAL — the first-session re-records' dockmaster waiting at both
 * ends of both journeys): the present of the record's latest played frame,
 * the scene they left. Read at the arrival's narration, before its own frame. Each
 * may have come along; no one else can be at the destination as they arrive.
 * Pure.
 *
 * @param {Object|null} read — readRecord({ session: 'campaign' })
 * @returns {string[]}
 */
export function departedWith(read) {
  const sessions = Array.isArray(read?.sessions) ? read.sessions : [];
  for (let s = sessions.length - 1; s >= 0; s--) {
    const session = sessions[s];
    const scenes = Array.isArray(session?.scenes) ? session.scenes : [];
    const beats = Array.isArray(session?.beats) ? session.beats.filter(b => !b?.removed) : [];
    for (let i = scenes.length - 1; i >= 0; i--) {
      const sc = scenes[i];
      // A cutaway's people were never with the characters (cutawayScene).
      if (cutawayScene(sc)) continue;
      const frames = [sc?.last, ...beats.filter(b => (b.scene ?? null) === (sc?.sceneId ?? null)).map(b => b.where).reverse(), sc?.where];
      const frame = frames.find(f => Array.isArray(f?.present));
      if (frame) return frame.present.filter(p => typeof p === 'string' && p.trim());
    }
  }
  return [];
}

/**
 * The place of the scene the record had under way at a moment — the scene
 * begun at or before it and not ended before it, in any session — for where
 * a person not yet on record came into the story (their draft card's time).
 * Null between places, before any scene, with no record, or when that scene
 * is a cutaway's: it is filed with the place the characters were at, and its
 * people were somewhere else (cutawayScene — long haul 14 told the opening
 * cutaway's quartermaster "came into the story at Hollow Spire"). Pure.
 *
 * @param {Object|null} read — readRecord({ session: 'campaign' })
 * @param {number|null} at
 * @returns {string|null} the place's name
 */
export function placeAtTime(read, at) {
  return placeRecordAtTime(read, at)?.name || null;
}

/**
 * placeAtTime's place as the record has it — `{ id, type, name }` — for the
 * settlement a place a narration introduced is within (issue #393 D3;
 * settlementAtTime). Null as placeAtTime is. Pure.
 *
 * @param {Object|null} read — readRecord({ session: 'campaign' })
 * @param {number|null} at
 * @returns {{ id: string, type: string|null, name: string }|null}
 */
export function placeRecordAtTime(read, at) {
  const t = Number(at);
  if (!Number.isFinite(t)) return null;
  let found = null;
  for (const session of Array.isArray(read?.sessions) ? read.sessions : []) {
    for (const sc of Array.isArray(session?.scenes) ? session.scenes : []) {
      if (Number(sc?.startedAt) <= t && (sc.endedAt == null || t <= Number(sc.endedAt))) found = sc;
    }
  }
  if (cutawayScene(found) || !found?.place?.id) return null;
  return { id: found.place.id, type: found.place.type ?? null, name: clean(found.place.name) };
}

/**
 * The settlement the characters were within at a moment (issue #393 D3): the
 * settlement of the place the record's scene had then (placeRecordAtTime) —
 * the settlement itself, or the one a location there is within. A place a
 * narration introduces in that scene is recorded within it (entityExtractor.js
 * confirmDraft): the stall, the cantina, the records office the characters
 * were shown. With no scene on record for the moment, the settlement of the
 * place they are at now. Null between places, at a planet or at a place of
 * its own (a derelict, a vault), and for a cutaway's scene. Never throws.
 *
 * @param {number|null} at — when the place was introduced (its draft card's time)
 * @param {Object} campaignState
 * @param {{ read?: Object|null }} [opts] — the campaign's record (default: read here)
 * @returns {string|null} the settlement's id
 */
export function settlementAtTime(at, campaignState, { read = undefined } = {}) {
  try {
    if (!campaignState) return null;
    const record = read === undefined ? readRecord({ session: 'campaign' }) : read;
    const t = Number(at);
    const sceneThen = Number.isFinite(t) && (Array.isArray(record?.sessions) ? record.sessions : [])
      .some(se => (Array.isArray(se?.scenes) ? se.scenes : []).some(sc => Number(sc?.startedAt) <= t && (sc.endedAt == null || t <= Number(sc.endedAt))));
    const placeId = sceneThen ? placeRecordAtTime(record, t)?.id ?? null : campaignState.currentLocationId ?? null;
    return settlementOfPlace(placeId, campaignState);
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: the settlement a new place is within was not read — recorded within none:`, err?.message ?? err);
    return null;
  }
}

/** At most this many places in reach are told a beat. */
const REACH_MAX = 6;

/**
 * What is a walk from where the characters are (issue #393 D3): the
 * settlement their place is within — their place itself, or the one that
 * holds it — and the other recorded places that share it: the settlement,
 * when they are at a place within it, and its other places. Going to one is
 * no journey: the narrator's THE SCENE and the reader's situation say so, and
 * a line that goes there walks them (placeWalkedTo). Null when their place is
 * within no settlement, or between places. Never throws.
 *
 * @param {Object} campaignState
 * @returns {{ settlement: { id: string, name: string }, held: boolean,
 *   places: Array<{ id: string, type: 'settlement'|'location', name: string }> }|null} — `held`: the characters are at
 *   a place within the settlement, not the settlement itself; `places`: at most REACH_MAX
 */
export function withinReachOf(campaignState) {
  try {
    const hereId = campaignState?.currentLocationId ?? null;
    const within = settlementOfPlace(hereId, campaignState);
    if (!within) return null;
    const name = placeNameOf(within, campaignState);
    if (!name) return null;
    const held = within !== hereId;
    const places = [
      ...(held ? [{ id: within, type: 'settlement', name }] : []),
      ...locationsWithin(within, campaignState).filter(p => p.id !== hereId).map(p => ({ id: p.id, type: 'location', name: p.name })),
    ];
    return { settlement: { id: within, name }, held, places: places.slice(0, REACH_MAX) };
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: what is in reach of the characters was not read — told nothing:`, err?.message ?? err);
    return null;
  }
}

/**
 * The place of the scene the record filed a narration in — for where a
 * person that narration drafted came into the story (CUTAWAY-DRAFT-PLACED-BY-
 * CARD-TIME). Their draft card is posted by the capture, after the narration,
 * and the scene may have turned by then: Begin's spotlight ends its scene
 * right after its card, and the opening starts the session's — long haul
 * 14's quartermaster, drafted from the spotlight, "came into the story at
 * Hollow Spire", where the characters were. The narration's own scene does
 * not move with the card. Undefined when the record holds no such narration
 * (the caller reads the card's time, placeAtTime); null for a cutaway's
 * scene (cutawayScene) and for one begun between places. Pure.
 *
 * @param {Object|null} read — readRecord({ session: 'campaign' })
 * @param {string|null} narrationId — the draft row's (pendingDrafts.js)
 * @returns {string|null|undefined} the place's name
 */
export function placeOfNarration(read, narrationId) {
  const id = typeof narrationId === 'string' ? narrationId : '';
  const scenes = read?.narrationScenes;
  if (!id || !scenes || !Object.hasOwn(scenes, id)) return undefined;
  const sceneId = scenes[id];
  if (!sceneId) return null;
  for (const session of Array.isArray(read?.sessions) ? read.sessions : []) {
    const sc = (Array.isArray(session?.scenes) ? session.scenes : []).findLast(x => x?.sceneId === sceneId);
    if (sc) return cutawayScene(sc) ? null : (clean(sc.place?.name) || null);
  }
  return undefined;
}

/**
 * What a beat is told of where things are (D5, D6): the characters' place,
 * and what the line names that is elsewhere — the recorded places other than
 * theirs it names whole, and the people it names whose whereabouts are
 * another place than the characters' (none for one present in the scene's
 * frame: they are here). Null when the line names nothing elsewhere. At most
 * ELSEWHERE_MAX of each. Never throws.
 *
 * @param {string} line — the beat's player words (or a move's line)
 * @param {Object} campaignState
 * @param {{ read?: Object|null, underway?: string }} [opts] — `read`: the campaign's record (default: read here);
 *   `underway`: the open expedition's label, when the characters are between places on it
 * @returns {{ here: string|null, underway: string|null, places: Array<{ id: string, name: string }>,
 *   people: Array<{ name: string, where: string, placeId: string|null, exact?: true }> }|null} — `exact`: a person not yet on record
 */
export function elsewhereOf(line, campaignState, { read = undefined, underway = '' } = {}) {
  try {
    const said = clean(line);
    if (!said || !campaignState) return null;
    const hereId = campaignState.currentLocationId ?? null;
    const entities = collectAllEntities(campaignState);
    const here = hereId ? clean(entities.find(e => idOf(e) === hereId)?.name) || null : null;

    // A place that shares the characters' settlement is a walk away, never
    // elsewhere (D3): neither it nor anyone at it is told as another place.
    const hereWithin = settlementOfPlace(hereId, campaignState);
    const inReach = (id) => !!hereWithin && settlementOfPlace(id, campaignState) === hereWithin;
    const places = [];
    for (const e of entities) {
      if (!WHERE_TYPES.has(e?.entityType) || idOf(e) === hereId || !clean(e.name) || inReach(idOf(e))) continue;
      if (placeSaidIn(said, e.name) && !places.some(p => p.id === idOf(e))) places.push({ id: idOf(e), name: clean(e.name) });
    }

    const frame = campaignState.sceneFrame;
    const presentNow = (name, exact) => (Array.isArray(frame?.present) ? frame.present : []).some(p => nameInFrame(p, name, exact))
      && (frame?.sceneId ?? null) === (campaignState.currentSceneId ?? null);
    // The roster's people, and those not yet on record (whole names only).
    const named = [
      ...entities.filter(e => PEOPLE_TYPES.has(e?.entityType) && clean(e.name)).map(e => ({ name: clean(e.name), entityId: idOf(e) })),
      ...pendingPeopleOf(campaignState, { entities }).map(p => ({ name: p.name, entityId: null, exact: true })),
    ].filter(p => nameSaidIn(said, p.name, { exact: p.exact === true }) && !presentNow(p.name, p.exact === true));
    const people = [];
    if (named.length) {
      const record = read === undefined ? readRecord({ session: 'campaign' }) : read;
      for (const e of named) {
        const w = whereaboutsOf(e, { campaignState, read: record });
        // Elsewhere: at another recorded place, by LAST KNOWN or the record. A
        // whereabouts naming no recorded place ("in the medbay") may be here:
        // it is not told.
        if (!w?.placeId || w.placeId === hereId || inReach(w.placeId)) continue;
        people.push({ name: e.name, where: w.where, placeId: w.placeId, ...(e.exact ? { exact: true } : {}) });
        if (w.placeId && w.placeName && !places.some(p => p.id === w.placeId)) places.push({ id: w.placeId, name: w.placeName });
      }
    }
    if (!places.length && !people.length) return null;
    return { here, underway: clean(underway) || null, places: places.slice(0, ELSEWHERE_MAX), people: people.slice(0, ELSEWHERE_MAX) };
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: what the line names elsewhere was not read — told nothing:`, err?.message ?? err);
    return null;
  }
}

/**
 * What another place is for [here]'s certain check: a settlement or a planet.
 * A location may be within the characters' own settlement (D3 — its
 * `settlementId`), and one that records none may still be a spot within it;
 * a person at a location within another settlement is read as at that
 * settlement (hereOf).
 */
const OTHER_PLACE_TYPES = new Set(['settlement', 'planet']);

/** At most this many places and people ride on a beat's [here]. */
const HERE_MAX = 12;

/** A place's name with its generic trailing words dropped ("Bleakhold Station" → "bleakhold"), for telling one place within another's name. */
function placeCore(name) {
  const words = lower(name).split(' ');
  while (words.length > 1 && ['station', 'port', 'outpost', 'base', 'colony', 'hub', 'city', 'town', 'habitat', 'settlement', 'depot'].includes(words.at(-1))) words.pop();
  return words.join(' ');
}

/**
 * The recorded places other than one — the settlements and planets, never a
 * spot within it ("Hollow Spire docks" for Hollow Spire). Pure.
 *
 * @param {Object[]} entities — collectAllEntities
 * @param {string|null} id — the place's id
 * @param {string|null} name — its name (null between places: every recorded place is another)
 * @param {string|null} [held] — the settlement the place is within (D3): it is not another place either
 * @returns {Array<{ id: string, name: string }>}
 */
function placesApartFrom(entities, id, name, held = null) {
  const own = name ? placeCore(name) : '';
  const within = (n) => {
    if (!own) return false;
    const core = placeCore(n);
    return !!core && (own.includes(core) || core.includes(own));
  };
  const places = [];
  for (const e of entities) {
    const n = clean(e?.name);
    if (!OTHER_PLACE_TYPES.has(e?.entityType) || idOf(e) === id || (held && idOf(e) === held) || !n || within(n)) continue;
    if (!places.some(p => p.id === idOf(e))) places.push({ id: idOf(e), name: n });
  }
  return places;
}

/**
 * Where a closing cutaway shows a person on record (issue #415, D6): the
 * recorded place the record has them at — their own LAST KNOWN location,
 * else where it last had them with the characters (whereaboutsOf) — and the
 * recorded places that are not it, for the reply's check (checks.js
 * cutawayViolations). With no LAST KNOWN spot the closing rolled a settlement
 * zone and said nothing of which settlement: long haul 14's a45 set the
 * broker in "a comms center", and an earlier round's a96 "on a station other
 * than Hollow Spire". Null for a name no person on record goes by (a threat,
 * a faction, a draft) and for a person the record has at no recorded place.
 * Never throws.
 *
 * @param {string} name — the cutaway's subject
 * @param {Object} campaignState
 * @param {{ read?: Object|null }} [opts] — the campaign's record (default: read here)
 * @returns {{ name: string, place: string, placeId: string, places: Array<{ id: string, name: string }> }|null}
 */
export function cutawayPlaceOf(name, campaignState, { read = undefined } = {}) {
  try {
    const who = lower(name);
    if (!who || !campaignState) return null;
    const entities = collectAllEntities(campaignState);
    const person = entities.find(e => PEOPLE_TYPES.has(e?.entityType) && lower(e.name) === who);
    if (!person) return null;
    const record = read === undefined ? readRecord({ session: 'campaign' }) : read;
    const w = whereaboutsOf({ name: clean(person.name), entityId: idOf(person) }, { campaignState, read: record });
    if (!w?.placeId || !w.placeName) return null;
    return { name: clean(person.name), place: w.placeName, placeId: w.placeId,
      places: placesApartFrom(entities, w.placeId, w.placeName, settlementOfPlace(w.placeId, campaignState)) };
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: where the record has ${name ?? 'the cutaway\'s person'} was not read — the cutaway is not held to it:`, err?.message ?? err);
    return null;
  }
}

/**
 * Where the record has the characters, for a beat of play's certain [here]
 * (CHARACTERS-MOVED-BY-THE-NARRATION, the seventh live round): their place
 * (`currentLocationId`), or the expedition they are on between places; every
 * other recorded settlement and planet; and every person — the roster's NPC
 * cards — whose whereabouts (whereaboutsOf) are one of those places. A place
 * whose name holds the characters' own, or is held in it, is not another
 * ("Hollow Spire docks" within "Hollow Spire"). The command vehicle's name
 * rides along: the prose's "you" may be told as their ship. Null when the
 * record has the characters nowhere. Never throws.
 *
 * @param {Object} campaignState
 * @param {{ read?: Object|null, underway?: string, vehicle?: string|null, arriving?: boolean }} [opts] — `read`: the
 *   campaign's record (default: read here); `underway`: the open expedition's label; `vehicle`: the command vehicle's
 *   name; `arriving`: a journey's arrival — its people are only those not with the characters when they set out
 *   (departedWith): one who was may have come along
 * @returns {{ here: string|null, hereId: string|null, underway: string|null, places: Array<{ id: string, name: string }>,
 *   people: Array<{ name: string, where: string, placeName: string|null, exact?: true }>, markers: string[], within?: string }|null} —
 *   `exact`: a person not yet on record, matched by their whole name; `within`: the settlement that holds their place,
 *   when they are at a place within one (D3)
 */
export function hereOf(campaignState, { read = undefined, underway = '', vehicle = null, arriving = false } = {}) {
  try {
    if (!campaignState) return null;
    const hereId = campaignState.currentLocationId ?? null;
    const entities = collectAllEntities(campaignState);
    const here = hereId ? clean(entities.find(e => idOf(e) === hereId)?.name) || null : null;
    const way = here ? null : (clean(underway) || null);
    if (!here && !way) return null;
    const places = placesApartFrom(entities, hereId, here, settlementOfPlace(hereId, campaignState));
    const people = [];
    // The roster's people, and those not yet on record (whole names only).
    const named = [
      ...entities.filter(e => PEOPLE_TYPES.has(e?.entityType) && clean(e.name)).map(e => ({ name: clean(e.name), entityId: idOf(e) })),
      ...pendingPeopleOf(campaignState, { entities }).map(p => ({ name: p.name, entityId: null, exact: true })),
    ];
    if (named.length && places.length) {
      const record = read === undefined ? readRecord({ session: 'campaign' }) : read;
      const leftWith = arriving ? departedWith(record) : [];
      for (const e of named) {
        if (leftWith.some(p => nameInFrame(p, e.name, e.exact === true))) continue;
        const w = whereaboutsOf(e, { campaignState, read: record });
        // At another settlement or planet — or at a place within another settlement (D3).
        const at = w?.placeId && !places.some(p => p.id === w.placeId) ? settlementOfPlace(w.placeId, campaignState) : w?.placeId;
        if (!at || !places.some(p => p.id === at)) continue;
        people.push({ name: e.name, where: w.where, placeName: w.placeName ?? null, ...(e.exact ? { exact: true } : {}) });
        if (people.length >= HERE_MAX) break;
      }
    }
    // The settlement that holds their place (D3): a spot in it is no other place, and [here] says so.
    const reach = here ? withinReachOf(campaignState) : null;
    return { here, hereId, underway: way, places: places.slice(0, HERE_MAX), people, markers: clean(vehicle) ? [clean(vehicle)] : [],
      ...(reach?.held ? { within: reach.settlement.name } : {}) };
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: where the record has the characters was not read — [here] not told:`, err?.message ?? err);
    return null;
  }
}

/**
 * The words that trip [whereabouts]'s judge (D6): the other places' names and
 * the people's, word by word (three letters or more), the possessive too. Pure.
 *
 * @param {{ places?: Array<{ name: string }>, people?: Array<{ name: string }> }|null} elsewhere
 * @returns {string[]}
 */
export function elsewhereWords(elsewhere) {
  const words = new Set();
  const add = (w) => words.add(w).add(`${w}'s`).add(`${w}’s`);
  for (const p of elsewhere?.places ?? []) {
    for (const w of lower(p?.name).split(/[^\p{L}\p{N}-]+/u)) if (w.length >= 3 && !GENERIC_PLACE_WORDS.has(w)) add(w);
  }
  for (const p of elsewhere?.people ?? []) {
    // A person not yet on record goes by a description: its words that are anyone's trip nothing.
    for (const w of lower(p?.name).split(/[^\p{L}\p{N}-]+/u)) if (w.length >= 3 && !(p?.exact && (GENERIC_PERSON_WORDS.has(w) || GENERIC_PLACE_WORDS.has(w)))) add(w);
  }
  return [...words];
}

// ── A line that goes to a place (issue #415, D4) ────────────────────────────

/** The verbs of going that take their place after a word of where: "go aboard", "cross to", "go back to", "head for". */
const GOING = new Set(`go goes going went head heads heading headed cross crosses crossing crossed walk walks walking walked
  climb climbs climbing climbed step steps stepping stepped return returns returning returned move moves moving moved
  slip slips slipping slipped get gets getting got come comes coming came run runs running ran hurry hurries hurrying hurried
  fly flies flying flew jet jets jetting jetted drift drifts drifting drifted float floats floating floated
  push pushes pushing pushed squeeze squeezes squeezing squeezed crawl crawls crawling crawled sneak sneaks sneaking sneaked snuck
  venture ventures venturing ventured descend descends descending descended ride rides riding rode
  travel travels traveling travelling traveled travelled land lands landing landed dock docks docking docked
  arrive arrives arriving arrived`.split(/\s+/).filter(Boolean));
/** The verbs that take the place itself: "board the Cinder Wren", "search the wreck" — searching it is going through it. */
const GOING_INTO = new Set(`board boards boarding boarded enter enters entering entered reach reaches reaching reached
  search searches searching searched explore explores exploring explored`.split(/\s+/).filter(Boolean));
/** The verbs that take a craft or a load there: "bring the Kobayashi IV in close to the Cinder Wren", "take the medkit aboard her". */
const TAKING = new Set(`take takes taking took bring brings bringing brought steer steers steering steered pilot pilots piloting piloted
  nose noses nosing nosed ease eases easing eased carry carries carrying carried haul hauls hauling hauled guide guides guiding guided
  drive drives driving drove ferry ferries ferrying ferried`.split(/\s+/).filter(Boolean));
/** "Make my way to …", "work my way through …". */
const WAY_VERBS = new Set(`make makes making made work works working worked pick picks picking picked thread threads threading threaded
  fight fights fighting fought feel feels feeling felt edge edges edging edged inch inches inching inched`.split(/\s+/).filter(Boolean));
/** The verbs a "for" follows as a where: "head for the cutter", "make for her". */
const FOR_VERBS = new Set(['head', 'heads', 'heading', 'headed', 'make', 'makes', 'making', 'made']);
const OWNERS = new Set(['my', 'our', 'his', 'her', 'their']);
/** Words a verb of going may carry before its where: "go back to", "cross over to", "go on to". */
const GOING_ADVERBS = new Set(['back', 'down', 'up', 'over', 'across', 'out', 'on', 'in', 'inside', 'straight', 'right', 'close', 'closer', 'again',
  'carefully', 'slowly', 'quickly']);
/** The words of where after a verb of going. */
const WHERE_WORDS = new Set(['to', 'into', 'onto', 'aboard', 'inside', 'toward', 'towards', 'through', 'after', 'alongside', 'beside']);
/** A docking's, a landing's and an arrival's own words of where: "dock with", "land on", "arrive at". */
const AT_WORDS = new Map([
  ...['dock', 'docks', 'docking', 'docked'].map(v => [v, new Set(['with', 'at', 'alongside', 'against', 'onto', 'to'])]),
  ...['land', 'lands', 'landing', 'landed'].map(v => [v, new Set(['on', 'at', 'in', 'aboard', 'beside', 'alongside'])]),
  ...['arrive', 'arrives', 'arriving', 'arrived'].map(v => [v, new Set(['at', 'in', 'aboard', 'on'])]),
]);
/** The words that end the phrase a where names. */
const PHRASE_ENDS = new Set(`and or but then where while when with for from to at on in by as so that which who near past beside behind
  toward towards into onto through until before after looking searching hunting if because even though knowing keeping carrying holding
  leaving i me`.split(/\s+/).filter(Boolean));
/** A part of a ship or a place, named as hers: going to "the cutter's wreck" or "the Cinder Wren's hatch" is going to her. */
const PLACE_PARTS = new Set(`wreck wreckage hulk husk hull hatch hatches airlock airlocks lock locks hold holds deck decks bridge cockpit
  corridor corridors passage passages interior insides berth bay bays ramp door doors side flank engine engines cabin cabins quarters
  galley brig stern bow aft helm gangway collar`.split(/\s+/).filter(Boolean));
/** Going said as what will, would or may be, or as not done: "I'll go aboard", "it means going aboard", "I don't go". */
const NOT_GONE = new Set(`will would could might may can should shall must means mean meaning if unless whether not never without
  want wants plan plans planning intend intends promise promises offer offers refuse refuses ready rather instead`.split(/\s+/).filter(Boolean));
/** Words too common to stand for a place's name. */
const NAME_STOP = new Set(['the', 'and', 'that', 'this', 'with', 'from', 'into', 'their', 'there', 'where', 'what', 'have']);
const PUNCT = /^[,;:.!?—–()]$/;

/** A line's words, its quoted speech left out (the character may say she is going anywhere): each with whether it was a possessive. */
function goingTokens(line) {
  const told = String(line ?? '').replace(/"[^"\n]*"|“[^”\n]*”/g, ' , ');
  const out = [];
  for (const m of told.toLowerCase().matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’-]*|[,;:.!?—–()]/gu)) {
    const raw = m[0];
    if (PUNCT.test(raw)) { out.push({ w: raw, raw, punct: true }); continue; }
    const own = /['’]s$/.test(raw);
    out.push({ w: own ? raw.slice(0, -2) : raw.replace(/['’]$/, ''), raw, own });
  }
  return out;
}

/** Whether a verb at `i` is said as going not done: one of NOT_GONE, or a "'ll", a "'d", a "n't", within three words before it. */
function goneNot(toks, i) {
  for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
    if (toks[j].punct) return false;
    if (NOT_GONE.has(toks[j].w) || /['’](?:ll|d)$/.test(toks[j].raw) || /n['’]t$/.test(toks[j].raw)) return true;
  }
  return false;
}

/** Whether the phrase from `i` names the place: a word of its names, as itself or with a part of her after it ("the cutter's wreck"). */
function placeNamedAt(toks, i, words) {
  let last = -1;
  for (let j = i, n = 0; j < toks.length && n < 7; j++, n++) {
    if (toks[j].punct || PHRASE_ENDS.has(toks[j].w)) break;
    if (words.has(toks[j].w)) last = j;
  }
  if (last < 0) return false;
  if (!toks[last].own) return true;
  // A possessive: a part of her is her; a thing of hers ("the Cinder Wren's flight log") is not.
  for (let j = last + 1; j < Math.min(toks.length, last + 4); j++) {
    if (toks[j].punct || PHRASE_ENDS.has(toks[j].w)) break;
    if (PLACE_PARTS.has(toks[j].w)) return true;
  }
  return false;
}

/** After the word at `i`: up to three adverbs, a word of where, then the place. */
function whereNamed(toks, i, words, { forOk = false, at = null } = {}) {
  let j = i + 1;
  for (let k = 0; k < 3 && j < toks.length && !toks[j].punct && GOING_ADVERBS.has(toks[j].w); k++) j++;
  const t = toks[j];
  if (!t || t.punct) return false;
  return (WHERE_WORDS.has(t.w) || (forOk && t.w === 'for') || !!at?.has(t.w)) && placeNamedAt(toks, j + 1, words);
}

/**
 * Whether a player's line takes the characters to a place (issue #415, D4):
 * a verb of going, then, in the same phrase, the place — a word of one of
 * its names (its name now, or one a name change gave it: "the drifting
 * raider cutter"), or a part of her named as hers ("the cutter's wreck",
 * "the Cinder Wren's hatch"). Going is "go aboard", "cross to", "go back to",
 * "go after", "head for"; boarding, entering, searching her; a craft or a
 * load taken there; docking with her, landing on her. A line that only names
 * the place goes nowhere: long haul 14 owed the oracle's survivor aboard the
 * Cinder Wren at ten lines that only named the cutter — "the berth fee on the
 * Cinder Wren", "a medic aboard her", "who sent the Cinder Wren" — and none
 * went aboard. Nor does a thing of hers gone through ("the Cinder Wren's
 * flight log"), a verb of going whose phrase is somewhere else ("I cross to
 * the relay console and pull who the Cinder Wren answered to"), going said
 * as what will or would be ("I'll go aboard", "it means going aboard"), or
 * going in the line's quoted speech. Read on every kept long haul's lines of
 * play: it takes the six that went to the cutter, and no other
 * (tests/unit/answeredOwedWhereTheLineGoes.test.js). Pure.
 *
 * @param {string} line — the player's line (or a round's joined lines)
 * @param {string[]} names — the place's names
 * @returns {boolean}
 */
export function lineGoesTo(line, names) {
  const words = new Set((Array.isArray(names) ? names : []).flatMap(n => lower(n).replace(/['’]s\b/g, '').split(/[^\p{L}\p{N}-]+/u))
    .filter(w => w.length >= 4 && !NAME_STOP.has(w)));
  if (!words.size) return false;
  const toks = goingTokens(line);
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i].w;
    if (toks[i].punct || !(GOING.has(w) || GOING_INTO.has(w) || TAKING.has(w) || WAY_VERBS.has(w))) continue;
    if (goneNot(toks, i)) continue;
    if (GOING.has(w) && whereNamed(toks, i, words, { forOk: FOR_VERBS.has(w), at: AT_WORDS.get(w) ?? null })) return true;
    if (GOING_INTO.has(w) && (whereNamed(toks, i, words) || placeNamedAt(toks, i + 1, words))) return true;
    if (WAY_VERBS.has(w)) {
      if (OWNERS.has(toks[i + 1]?.w) && toks[i + 2]?.w === 'way' && whereNamed(toks, i + 2, words)) return true;
      if (FOR_VERBS.has(w) && toks[i + 1]?.w === 'for' && placeNamedAt(toks, i + 2, words)) return true;
    }
    if (TAKING.has(w)) {
      // The craft or the load, then where it goes ("through" and "after" take no load there).
      for (let j = i + 1, n = 0; j < toks.length && n < 6; j++, n++) {
        if (toks[j].punct || toks[j].w === 'and') break;
        if (WHERE_WORDS.has(toks[j].w) && toks[j].w !== 'through' && toks[j].w !== 'after') {
          if (placeNamedAt(toks, j + 1, words)) return true;
          break;
        }
      }
    }
  }
  return false;
}

// ── A line that walks within a settlement (issue #393, D3) ───────────────────

/** A name's words a line may go to it by: four letters or more, as lineGoesTo reads them. */
const walkWords = (name) => lower(name).replace(/['’]s\b/g, '').split(/[^\p{L}\p{N}-]+/u).filter(w => w.length >= 4 && !NAME_STOP.has(w));

/**
 * The recorded place a beat of play's line walked the characters to (issue
 * #393 D3 — a walk stays within a settlement), or null. The place shares the
 * characters' settlement (withinReachOf: the settlement itself, or a location
 * whose `settlementId` is it), and both the line and the narration took them
 * there:
 *   - the player's line goes to it (lineGoesTo) by a word of its name that is
 *     its own — not one of the name of the place they are at, nor, for a
 *     place within the settlement, of the settlement's ("I cross to Tamsin's
 *     stall"; "the Hollow Spire docks" is not gone to by "Hollow Spire"). A
 *     line that only names it goes nowhere;
 *   - the narration's frame `where` names it whole ("Tamsin's ledger stall,
 *     Hollow Spire"). For the settlement itself the `where` does not lead
 *     with the place they were at: "the Hollow Spire docks, outside the
 *     Rustwater Cantina" has left it, "Rustwater Cantina, Hollow Spire" has not.
 * Several such places: the one with the longest name. The caller makes it the
 * current location in the same persist as the frame, and records the arrival
 * (`place.arrived`, `how: "line"`). Another settlement, a planet or a place of
 * its own is never walked to: that is a journey (D7), and the frame's guard
 * (sceneLifecycle.js framedAtThePlace) keeps such a `where` out. The ship
 * stays where its record says. Never throws.
 *
 * @param {Object|null} frame — the beat's frame, as the beat's rules made it (before framedAtThePlace)
 * @param {string} line — the beat's player words
 * @param {Object} campaignState
 * @returns {{ id: string, type: 'settlement'|'location', name: string }|null}
 */
export function placeWalkedTo(frame, line, campaignState) {
  try {
    const where = clean(frame?.location);
    const said = clean(line);
    if (!where || !said || !campaignState) return null;
    const reach = withinReachOf(campaignState);
    if (!reach?.places.length) return null;
    const hereName = placeNameOf(campaignState.currentLocationId, campaignState) ?? '';
    const hereWords = new Set(walkWords(hereName));
    const settlementWords = new Set(walkWords(reach.settlement.name));
    const gone = reach.places.filter((p) => {
      if (!placeSaidIn(where, p.name)) return false;
      // The settlement itself: the `where` names it before the place they
      // were at, if it names that at all. A live narrator anchors the new spot
      // to the place just left — "the Hollow Spire docks, outside the
      // Rustwater Cantina" is out on the docks (WALK-BACK-OUT-REFUSED: the
      // first live walk stayed in the cantina four narrations running, the
      // rule refusing any `where` that still named it); "Rustwater Cantina,
      // Hollow Spire" is still the cantina.
      if (p.type === 'settlement' && hereName && placeSaidIn(where, hereName)
        && lower(where).indexOf(lower(hereName)) < lower(where).indexOf(lower(p.name))) return false;
      const own = walkWords(p.name).filter(w => !hereWords.has(w) && (p.type === 'settlement' || !settlementWords.has(w)));
      const words = own.length ? own : (p.type === 'settlement' ? walkWords(p.name) : []);
      return words.length > 0 && lineGoesTo(said, [words.join(' ')]);
    });
    if (!gone.length) return null;
    return gone.reduce((a, b) => (b.name.length > a.name.length ? b : a));
  } catch (err) {
    console.warn(`${MODULE_ID} | whereabouts: the line's walk was not read — the characters stay where the record has them:`, err?.message ?? err);
    return null;
  }
}
