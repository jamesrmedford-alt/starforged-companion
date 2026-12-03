/**
 * STARFORGED COMPANION
 * src/factContinuity/oracleTelling.js — what an oracle's yes or no established
 *
 * Issue #410, slice 6 (SURVIVOR-DROPPED). The table asks "Is anyone left alive
 * aboard the Cinder Wren?", the oracle answers YES, and its follow-up tells
 * someone alive in there. The code filed the answer as a question and "the
 * oracle answered YES" (issue #402, change 1a): a fact about a question,
 * naming no person and no place. A scene later the line went back aboard, the
 * request held that sentence and nothing else of them, and the narration
 * showed no one — in 30 askings of 30 (measures/oracle-yes-told, read by hand).
 *
 * What moved it, 29 of 30: the follow-up's own statement of the answer kept
 * as what the dice decided, and the beat whose line names that place told
 * that the one the answer put there is in it (since issue #415's D4, only a
 * beat whose line goes there: narrator.js diceFactsOf, whereabouts.js
 * lineGoesTo) — named in the fact block's
 * "present" or "remote", and shown. The fact block names them in 29 of those
 * 30, so a check in code holds the reply that does not
 * (moves/contracts/checks.js answeredViolations).
 *
 * This file is the pure half: which of a follow-up's facts is its telling of
 * the answer, the words it is kept in, how they are read back, who "the one"
 * is, and whether a frame names someone at the place. Pure. No Foundry.
 */

import { tellingStems } from '../world/tellingWords.js';

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/**
 * A follow-up's telling of its answer: the first fact of its block whose
 * subject or words share a telling word with the question — "Cinder Wren: has
 * at least one survivor aboard, signalling from her aft lock" for "Is anyone
 * left alive aboard the Cinder Wren?". Measured over the 14 yes/no follow-ups
 * the kept long hauls hold: it picks 12 facts, each a statement of what the
 * answer established, and refuses the one invention ("her helm chair was
 * found with its restraints fastened … the pilot was dead before the final
 * volley", a second fact, which shares no word with its question). A
 * follow-up that wrote no such fact has none.
 *
 * @param {string} question
 * @param {Array<{ subject?: string, fact?: string }>|null} truths — the fact block's newTruths
 * @returns {{ index: number, subject: string, fact: string }|null}
 */
export function tellingOf(question, truths) {
  const asked = tellingStems(question);
  if (!asked.size || !Array.isArray(truths)) return null;
  for (let index = 0; index < truths.length; index += 1) {
    const subject = clean(truths[index]?.subject);
    const fact = clean(truths[index]?.fact);
    if (!subject || !fact) continue;
    if ([...tellingStems(`${subject} ${fact}`)].some(w => asked.has(w))) return { index, subject, fact };
  }
  return null;
}

// "<the telling> — the oracle's YES to "<the question>"": the fact's own words, then what it rests on.
const TOLD = /^([\s\S]*?)\s+— the oracle's (YES|NO) to "([\s\S]+)"$/;

/**
 * The words a telling is kept in: the fact, then the answer it tells and the
 * question asked — one entry the dice decided, where there were a question
 * and a bare "the oracle answered YES". Every reader of a truth shows where
 * it came from, and narrator.js diceFactsOf reads it back (toldAnswerOf).
 *
 * @param {string} fact
 * @param {{ question: string, answer: "YES"|"NO" }} answered
 * @returns {string}
 */
export function toldFact(fact, { question, answer }) {
  const told = clean(fact).replace(/[.!?…]+$/, '');
  return `${told} — the oracle's ${answer === 'NO' ? 'NO' : 'YES'} to "${clean(question).replace(/"/g, '\'')}"`;
}

/**
 * A kept telling read back: the fact, the answer and the question — null for
 * any other fact.
 *
 * @param {string} fact
 * @returns {{ fact: string, answer: "YES"|"NO", question: string }|null}
 */
export function toldAnswerOf(fact) {
  const m = TOLD.exec(clean(fact));
  return m && m[1] ? { fact: m[1], answer: m[2], question: m[3] } : null;
}

// A question that asks whether someone is somewhere: "Is anyone left alive
// aboard the Cinder Wren?", "Is there someone in the vault?", "Are there any
// survivors on the station?". A YES to one puts a person at a place.
const ASKS_FOR_SOMEONE = /^\s*(?:is|are|was|were)\s+(?:there\s+)?(?:anyone|anybody|someone|somebody)\b\s*([\s\S]*?)[\s?]*$/i;
const ASKS_FOR_ANY = /^\s*(?:is|are|was|were)\s+(?:there\s+)?any\s+(survivors?|crew(?:\s?members?)?|people|passengers?|prisoners?)\b\s*([\s\S]*?)[\s?]*$/i;

/**
 * Who a YES to a question put somewhere, in the question's own words — "the
 * one left alive aboard the Cinder Wren" — or null for a question that asks
 * after no one ("Is the hatch locked?"). The narration is asked to name them
 * so in its fact block, or by what the story has called them.
 *
 * @param {string} question
 * @returns {string|null}
 */
export function oneAnswered(question) {
  const q = clean(question);
  const someone = ASKS_FOR_SOMEONE.exec(q);
  if (someone) return clean(someone[1]) ? `the one ${clean(someone[1])}` : null;
  const any = ASKS_FOR_ANY.exec(q);
  if (any) return clean(`the ${any[1].toLowerCase()} ${any[2]}`);
  return null;
}

const PLACE_STOP = new Set(['the', 'and', 'that', 'this', 'with', 'from', 'into', 'their', 'there', 'where', 'what', 'have',
  'been', 'were', 'they', 'them', 'your', 'about', 'over', 'down', 'back', 'still', 'then', 'than', 'just', 'some']);

/** A place's or a thing's name as the words it is known by: lowercased, the possessive off, four letters or more. */
export function placeWordsOf(subject) {
  return [...new Set(clean(subject).toLowerCase().replace(/['’]s\b/g, '').split(/[^\p{L}\p{N}-]+/u)
    .filter(w => w.length >= 4 && !PLACE_STOP.has(w)))];
}

/** A frame entry as it is compared: lowercased, its pronouns and any note in brackets off. */
export function frameEntryKey(entry) {
  return clean(String(entry ?? '').replace(/\([^)]*\)/g, ' ')).toLowerCase();
}

/**
 * Whether a frame's entry — one of its "present" or "remote" — names someone
 * at the place: it holds every word of the place's name ("the one aboard the
 * Cinder Wren", "Cinder Wren survivor").
 *
 * @param {string} entry
 * @param {string[]} words — placeWordsOf
 * @returns {boolean}
 */
export function namesPlace(entry, words) {
  if (!Array.isArray(words) || !words.length) return false;
  const said = new Set(frameEntryKey(entry).replace(/['’]s\b/g, '').split(/[^\p{L}\p{N}-]+/u).filter(Boolean));
  return words.every(w => said.has(w));
}

/**
 * The entries of a frame that name someone at the place, as they are compared.
 *
 * @param {{ present?: string[], remote?: string[] }|null} frame
 * @param {string[]} words
 * @param {{ remote?: boolean }} [opts] — `remote: false` reads "present" alone
 * @returns {string[]}
 */
export function atPlaceIn(frame, words, { remote = true } = {}) {
  const entries = [...(Array.isArray(frame?.present) ? frame.present : []), ...(remote && Array.isArray(frame?.remote) ? frame.remote : [])];
  return entries.filter(e => typeof e === 'string' && namesPlace(e, words)).map(frameEntryKey);
}
