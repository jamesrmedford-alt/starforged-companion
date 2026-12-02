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
 * The characters' own place is `currentLocationId` alone (D1).
 */

import { readRecord } from '../record/read.js';
import { resolveEntityById } from '../entities/registry.js';
import { collectAllEntities } from '../context/relevanceResolver.js';
import { placeNamedBy } from './sceneLifecycle.js';
import { personSaidIn, nameKey, personNameMatch } from '../entities/nameMatch.js';
import { pendingDraftRows } from '../entities/pendingDrafts.js';
import { getPlayerActors } from '../character/actorBridge.js';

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
 * Whether a person's name is said in a text: the whole name, or — unless
 * `exact`, a person not yet on record — a word of it of three letters or more
 * ("Tamsin" for Tamsin Okoro), as a whole word, the possessive too
 * (nameMatch.js personSaidIn, the one matcher). Pure.
 *
 * @param {string} text
 * @param {string} name
 * @param {{ exact?: boolean }} [opts]
 * @returns {boolean}
 */
export function nameSaidIn(text, name, { exact = false } = {}) {
  return personSaidIn(text, name, { exact });
}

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
  const present = (frame) => (Array.isArray(frame?.present) ? frame.present : []).some(p => nameSaidIn(p, name, { exact }));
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
 * @returns {Array<{ name: string, description: string, pronouns: string, named: boolean|null, at: number|null, cardId: string|null, exact: true }>}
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
      out.push({ name: clean(row.name), description: row.description, pronouns: row.pronouns ?? '', named: row.named ?? null, at: row.at, cardId: row.cardId, exact: true });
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
  const t = Number(at);
  if (!Number.isFinite(t)) return null;
  let found = null;
  for (const session of Array.isArray(read?.sessions) ? read.sessions : []) {
    for (const sc of Array.isArray(session?.scenes) ? session.scenes : []) {
      if (Number(sc?.startedAt) <= t && (sc.endedAt == null || t <= Number(sc.endedAt))) found = sc;
    }
  }
  return cutawayScene(found) ? null : (clean(found?.place?.name) || null);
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

    const places = [];
    for (const e of entities) {
      if (!WHERE_TYPES.has(e?.entityType) || idOf(e) === hereId || !clean(e.name)) continue;
      if (placeSaidIn(said, e.name) && !places.some(p => p.id === idOf(e))) places.push({ id: idOf(e), name: clean(e.name) });
    }

    const frame = campaignState.sceneFrame;
    const presentNow = (name, exact) => (Array.isArray(frame?.present) ? frame.present : []).some(p => nameSaidIn(p, name, { exact }))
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
        if (!w?.placeId || w.placeId === hereId) continue;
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

/** What another place is for [here]'s certain check: a settlement or a planet. A location records no settlement (D3 as built), so it may be a spot within the characters' own. */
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
 * @returns {Array<{ id: string, name: string }>}
 */
function placesApartFrom(entities, id, name) {
  const own = name ? placeCore(name) : '';
  const within = (n) => {
    if (!own) return false;
    const core = placeCore(n);
    return !!core && (own.includes(core) || core.includes(own));
  };
  const places = [];
  for (const e of entities) {
    const n = clean(e?.name);
    if (!OTHER_PLACE_TYPES.has(e?.entityType) || idOf(e) === id || !n || within(n)) continue;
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
    return { name: clean(person.name), place: w.placeName, placeId: w.placeId, places: placesApartFrom(entities, w.placeId, w.placeName) };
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
 *   people: Array<{ name: string, where: string, placeName: string|null, exact?: true }>, markers: string[] }|null} —
 *   `exact`: a person not yet on record, matched by their whole name
 */
export function hereOf(campaignState, { read = undefined, underway = '', vehicle = null, arriving = false } = {}) {
  try {
    if (!campaignState) return null;
    const hereId = campaignState.currentLocationId ?? null;
    const entities = collectAllEntities(campaignState);
    const here = hereId ? clean(entities.find(e => idOf(e) === hereId)?.name) || null : null;
    const way = here ? null : (clean(underway) || null);
    if (!here && !way) return null;
    const places = placesApartFrom(entities, hereId, here);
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
        if (leftWith.some(p => nameSaidIn(p, e.name, { exact: e.exact === true }))) continue;
        const w = whereaboutsOf(e, { campaignState, read: record });
        if (!w?.placeId || !places.some(p => p.id === w.placeId)) continue;
        people.push({ name: e.name, where: w.where, placeName: w.placeName ?? null, ...(e.exact ? { exact: true } : {}) });
        if (people.length >= HERE_MAX) break;
      }
    }
    return { here, hereId, underway: way, places: places.slice(0, HERE_MAX), people, markers: clean(vehicle) ? [clean(vehicle)] : [] };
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
