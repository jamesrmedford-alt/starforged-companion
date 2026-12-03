/**
 * STARFORGED COMPANION
 * src/world/storyPeople.js — who the story has met: one reader (issue #402, change 3b)
 *
 * Round 10's culprit (a75) came from two earlier fixes colliding over one
 * question — whom has the story met? — that three places answered three ways:
 *   - the oath's DECIDE NOW (narrator.js, from the recorded people and the
 *     pending drafts) offered "Foreman", and the plan chose him: "The raids
 *     are run by the foreman who once collected on Mira's family debt…";
 *   - secrets.js namedIfAWhoVow (the recorded people alone) found no one named
 *     and appended a name drawn from the name oracle, "Talia Tolari";
 *   - narrator.js strangersOfWhoPlans (the recorded people, and the drafts by
 *     their whole names) found the draft "Foreman" met, so no prompt told the
 *     narrator to show Talia Tolari before she was revealed.
 * Each asks here now, and the other two readers are gone — and since issue
 * #402's change 4 namedIfAWhoVow too: an oath whose who-vow plan names no one
 * is asked for a name once more (narrator.js whoPlanNamingAsk), and nothing
 * draws one.
 *
 * The story's people are its recorded connections (people recorded by
 * Confirm or Make a Connection) and the people a narration drafted that the
 * table has neither confirmed nor dismissed — tracked as real until it does
 * (whereabouts.js pendingPeopleOf). A draft's name is often a description
 * ("The Man From the Berth"), so it is matched only whole (issue #397, Code
 * fix 1; skeletons.js personMetIn). The names that are no person's — places,
 * ships, factions, creatures, the player characters and their command
 * vehicle — are `notNames`: never the one a plan names.
 *
 * A recorded person a player character holds a connection with — a bond on
 * the character's sheet (actorBridge.js connectionHeld) — is `held` as well.
 * A who-vow's plan request offers such a person only alongside someone else
 * (culpritOffer; issue #415, D1).
 */

import { collectAllEntities } from '../context/relevanceResolver.js';
import { pendingPeopleOf } from '../factContinuity/whereabouts.js';
import { getPlayerActors, connectionHeld } from '../character/actorBridge.js';
import { getCommandVehicle } from '../entities/ship.js';

const MODULE_ID = 'starforged-companion';

/** The entity types that are people (relevanceResolver.js collectAllEntities). */
const PERSON_TYPES = new Set(['connection']);

const uniq = (names) => [...new Set(names.map(n => String(n ?? '').trim()).filter(Boolean))];

/**
 * Whether a drafted person's name is a role or a description, not a name
 * (CULPRIT-A-JOB-TITLE): "Unknown Survivor", "The Man From the Berth", or a
 * name whose every word its own description writes in lower case — "Foreman"
 * for "A foreman on the freighter…", "Clerk" for "customs clerk at
 * Bleakhold". Round 11 drafted five of its eight people so. It decides only a
 * draft whose `named` was not read from its narration (nameMatch.js
 * nameGivenIn) — a card from before it, a person offered by hand, or a name
 * its narration wrote only at the start of a sentence: a role whose words take
 * a place's capital ("Spire priest") or are not in its description ("Dock
 * Watcher") reads as a name here, and a real name its description repeats
 * must not read as a role — so the case is kept. Pure.
 *
 * @param {string} name
 * @param {string} [description]
 * @returns {boolean}
 */
export function namedByRole(name, description = '') {
  const n = String(name ?? '').replace(/\s+/g, ' ').trim();
  if (!n) return false;
  if (/^(?:unknown|unnamed|the|a|an)\s/i.test(n)) return true;
  const words = n.split(' ').filter(w => w.length >= 3);
  const told = String(description ?? '');
  return words.length > 0 && words.every(w => new RegExp(`(^|[^\\p{L}])${w.toLowerCase()}(?=$|[^\\p{L}])`, 'u').test(told));
}

/**
 * Who the story has met, and the names that are no one's. Never throws.
 *
 * @param {Object|null} campaignState
 * @param {{ entities?: Object[]|null }} [opts] — the roster, when the caller has read it
 * @returns {{ people: string[], drafts: string[], notNames: string[], held: string[] }} — `people`: the
 *   recorded connections; `drafts`: the pending drafts of people, none of them a recorded name;
 *   `notNames`: every other name the story holds; `held`: the recorded people a player character
 *   holds a connection with, each also in `people`
 */
export function storyPeople(campaignState, { entities = null } = {}) {
  const people = [];
  const notNames = [];
  const held = [];
  let roster = [];
  try { roster = Array.isArray(entities) ? entities : collectAllEntities(campaignState ?? {}); }
  catch (err) { console.debug?.(`${MODULE_ID} | storyPeople: the story's roster was not read:`, err?.message ?? err); }
  for (const e of roster) {
    const name = String(e?.name ?? '').trim();
    if (!name) continue;
    if (!PERSON_TYPES.has(e?.entityType)) { notNames.push(name); continue; }
    people.push(name);
    if (connectionHeld({ connectionId: e?._id || null, name })) held.push(name);
  }
  let drafts = [];
  try {
    // A draft named by a role is no one the story has met, and no name a plan
    // gives (issue #404, CULPRIT-A-JOB-TITLE): round 11's a2 flashback had "a
    // foreman", the detection drafted "Foreman", and the oath's plan named him
    // the culprit — a man named by his job at the fulfilment. Whether the
    // narration gave a draft its name was read when it was drafted (`named`:
    // nameMatch.js nameGivenIn); a draft with no reading is read by its words.
    // Long haul 12's cutaway drafted "Spire priest" — "A priest of Hollow
    // Spire's dry cisterns…" — whose words a place name keeps from reading as a
    // role: the oath offered it as someone met, and the reveal's R3 found its
    // one culprit met.
    for (const p of pendingPeopleOf(campaignState ?? {}, { entities: roster }) ?? []) {
      const byRole = p?.named === false || (p?.named !== true && namedByRole(p?.name, p?.description));
      if (byRole) notNames.push(p.name);
      else drafts.push(p?.name);
    }
  }
  catch (err) { console.debug?.(`${MODULE_ID} | storyPeople: the pending drafts were not read:`, err?.message ?? err); }
  try { for (const actor of getPlayerActors() ?? []) if (actor?.name) notNames.push(actor.name); }
  catch (err) { console.debug?.(`${MODULE_ID} | storyPeople: the player characters were not read:`, err?.message ?? err); }
  try { const ship = getCommandVehicle(campaignState ?? {})?.name; if (ship) notNames.push(ship); }
  catch (err) { console.debug?.(`${MODULE_ID} | storyPeople: the command vehicle was not read:`, err?.message ?? err); }
  const recorded = uniq(people);
  const known = new Set(recorded.map(n => n.toLowerCase()));
  return { people: recorded, drafts: uniq(drafts).filter(n => !known.has(n.toLowerCase())), notNames: uniq(notNames), held: uniq(held) };
}

/**
 * Whom a who-vow's plan request offers as the one responsible for what the
 * vow sets out to answer (issue #415, D1): the people the story has met — its
 * recorded people, then its drafts, at most `max` — save that one a player
 * character holds a connection with is offered only alongside someone else.
 * Met alone, no one is offered, and the plan takes a new name (`newOnly`):
 * with the character's connection the only person met, round 14's request
 * (a35) made her the culprit in 10 of 15 askings, and the live run's plan
 * named her and no culprit (measures/hold-out-round-14). Two people met are
 * both offered, whoever holds them. Pure.
 *
 * @param {{ people?: string[], drafts?: string[], held?: string[] }|null} story — storyPeople's
 * @param {{ max?: number }} [opts]
 * @returns {{ met: string[], newOnly: boolean }} — `met`: the people offered; `newOnly`: the one
 *   person met is held, and the plan takes a new name
 */
export function culpritOffer(story, { max = Infinity } = {}) {
  const met = uniq([...(story?.people ?? []), ...(story?.drafts ?? [])]);
  const held = new Set(uniq(story?.held ?? []).map(n => n.toLowerCase()));
  return met.length === 1 && held.has(met[0].toLowerCase()) ? { met: [], newOnly: true } : { met: met.slice(0, max), newOnly: false };
}
