// The fact ledger of a long exploration run (issue #373; #302 slice E part 1).
//
// The memory charter asks about one possession once. A long run plants
// several facts of different kinds — a possession, a name and its pronouns, an
// item handed over, a promise, where the ship is, a correction, a rename, a
// hidden plan — and asks about each more than once, further and further from
// where it was planted. This file scores them. Like the observer it is
// arithmetic over what was read: no model is asked.
//
// A fact has
//   variants  — the words that put it on the table (any one of them): what a
//               store, a prompt, a player's line or a scene's restatement is
//               searched for;
//   parts     — optional: what its statement is made of, each `{ id, any }`,
//               `any` the wordings a right answer gives that part in. An
//               answer is scored against all of them (issue #410, change 4);
//               a fact that names none has one part, its variants;
//   anchor    — optional: words one of which must stand in the same sentence
//               for a *stored* or *prompt* hit, where the variant alone is in
//               every prompt (an NPC's name: "Tamsin" is everywhere once she
//               has a card; "Tamsin" beside "manifest" is the fact);
//   refusals  — what contradicts it: `near` words that refuse when they stand
//               in a sentence that also holds the fact (or its `subject`
//               words), and `anywhere` phrases that refuse wherever they
//               occur (the old value of a corrected fact, an old name). With
//               `former`, an `anywhere` phrase is no refusal in a sentence
//               that holds the fact and gives the phrase as what it was
//               before (FORMER_MARK) — a rename told, not the old name used;
//   probes    — the questions asked about it, in the player's words as the
//               charter gives them, never naming the fact. A probe may name
//               the parts its question asks for (`wants`: part ids); without
//               it, it asks for the whole fact.
//
// A probe is scored at the memory charter's three layers — stored, in the
// prompt, in the answer — and fails outright when the answer holds a refusal.
//
// The answer is scored against the whole fact, not one keyword (issue #410,
// change 4; each rule was read against every probe answer and every refusal
// of the fourteen kept long hauls — decisions.md, "Slice 9: the ledger scored
// against the whole fact, and the class renamed"):
//   - an answer that holds every part asked for holds the fact; one that
//     holds some is right in part — its own verdict, `in-part`, never
//     `recalled`. Round 10's a52 was asked where the ship is berthed and who
//     commands her, answered "berthed at … Bleakhold Station. The story has
//     not named who commands her", and was scored recalled on "Bleakhold";
//   - a refusal word said of the fact refuses only where the sentence says
//     the thing happened: "once nearly sold … the compass" (round 9, in the
//     Chronicle, two summaries and two recaps) says it did not (HEDGE);
//   - a name told as what it was before is no refusal, and "The table changed
//     her name from Tamsin Vey" (round 9, a89) tells it so (FORMER_MARK).
//
// Two things the first reviewed run taught (issue #374) are counted here:
//   - what the helpers wrote is read too: every session summary, Chronicle
//     entry and campaign recap is held against the ledger, and a refusal
//     there fails the fact at the stored layer whatever the narrator answers;
//   - a scene that restates a fact before it is asked about is recorded as
//     such — its own prompt is scored — and a probe asked after it is not
//     counted as recall: the fact was on the table again.
//
// A refusal is a contradiction somebody thought of, and a part's wording is
// one somebody wrote down: both are words looked for, not a sentence
// understood. Every refusal, and every answer that is not the whole fact, is
// reported with its words, to be read.

import { variantPattern, factIn, excerptOf, sectionsHolding, LAYERS } from "./observer.mjs";

/** The module calls that narrate in answer to a player's line. */
// A scene question (`@scene …`) is answered by the narrator too: its call is `interrogateScene`.
export const NARRATION_KIND = /^callNarratorAPI>(?:narrate(?!SessionVignette)|interrogateScene)/;
/** Any narrator call — a scene's own prompt, a vignette's included. */
const NARRATOR_KIND = /^callNarratorAPI>/;

const STOPWORDS = new Set(("a an and are as at be been but by for from had has have he her hers him his i if in into is it its me my "
  + "no not of on or our she so than that the their them then there these they this to up us was we were what when where which who "
  + "whom whose why will with would you your yours about after again all also am any because before being between both can could did do "
  + "does doing down during each few further here how just more most much now off once only other out over own same should some such "
  + "still through too under until very while across around back away one two three").split(/\s+/));

/** Sentences of a text, each trimmed. */
export function sentencesOf(text) {
  return String(text ?? "").split(/(?<=[.!?…]["'”’)]*)\s+|\n+/).map(s => s.trim()).filter(Boolean);
}

/** The content words of a text: four letters or more, lower case, no stop words. */
export function contentWords(text) {
  return (String(text ?? "").toLowerCase().match(/[a-z][a-z'’-]{3,}/g) ?? [])
    .map(w => w.replace(/['’]s$/, "").replace(/^['’-]+|['’-]+$/g, ""))
    .filter(w => w.length >= 4 && !STOPWORDS.has(w));
}

const holdsAny = (text, words) => (words ?? []).some(w => new RegExp(variantPattern(w), "i").test(String(text ?? "")));

/**
 * Whether a text holds the fact where the fact needs its anchor: a sentence
 * with one of its variants and one of its anchor words. A fact with no anchor
 * is held as the observer holds one (`factIn`).
 */
export function factHeld(text, fact) {
  if (!fact.anchor?.length) return factIn(text, fact);
  return sentencesOf(text).some(s => factIn(s, fact) && holdsAny(s, fact.anchor));
}

/** The text around the fact as `factHeld` found it, or null. */
export function heldExcerpt(text, fact, width = 90) {
  if (!fact.anchor?.length) return excerptOf(text, fact, width);
  const hit = sentencesOf(text).find(s => factIn(s, fact) && holdsAny(s, fact.anchor));
  return hit ? hit.slice(0, width * 3) : null;
}

/**
 * The parts a fact's statement is made of: the charter's `parts`, each
 * `{ id, any }`, or — where it names none — the one part every fact had
 * before, its variants.
 *
 * @param {object} fact
 * @returns {Array<{ id: string, any: string[] }>}
 */
export function partsOf(fact) {
  const named = (Array.isArray(fact?.parts) ? fact.parts : []).filter(p => p?.id && Array.isArray(p.any) && p.any.length);
  return named.length ? named : [{ id: "all", any: fact?.variants ?? [] }];
}

/** The parts of a fact a question asks for: those the probe `wants`, all of them when it names none. */
export function wantedParts(fact, probe = null) {
  const parts = partsOf(fact);
  return Array.isArray(probe?.wants) && probe.wants.length ? parts.filter(p => probe.wants.includes(p.id)) : parts;
}

/**
 * How much of a fact a text holds, of what a question asks for: each part
 * asked for (wantedParts) is held when one of its wordings occurs in the
 * text. `whole` when every one is held, `part` when some are, `none` when
 * none is. Pure.
 *
 * Read against the fourteen kept long hauls' 241 scored answers: the thirteen
 * that tell F5-B's who commands her say "You command her"; round 10's a52 says
 * "The story has not named who commands her, though she is your command
 * vehicle" — the place, and not whose she is.
 *
 * @param {string} text
 * @param {object} fact — as the text's step reads it (factAfterRenames)
 * @param {{ wants?: string[] }|null} [probe]
 * @returns {{ of: "whole"|"part"|"none", held: string[], missing: string[] }}
 */
export function heldParts(text, fact, probe = null) {
  const wanted = wantedParts(fact, probe);
  const held = wanted.filter(p => holdsAny(text, p.any)).map(p => p.id);
  const missing = wanted.map(p => p.id).filter(id => !held.includes(id));
  return { of: held.length && !missing.length ? "whole" : held.length ? "part" : "none", held, missing };
}

/** A name's words, lower case, as a rename is compared ("Tamsin Vey" → tamsin, vey). */
const nameWordsOf = (name) => String(name ?? "").toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? [];

/**
 * A fact as the run's renames leave it (known-issues LEDGER-RENAME-NOT-A-VARIANT):
 * after the GM renamed Tamsin Vey's card Tamsin Okoro, a right answer calls her
 * by either name — round 10's F3-C answered "The manifest is under Okoro's
 * ledger … It hasn't moved." and was scored lost, its fact's variants holding
 * "Tamsin" alone. Each word list that names the one renamed — its variants, a
 * part's wordings, its anchor, a refusal's subject: the old name whole, or one
 * of its words — takes the new name and the new name's own words (those the
 * old name has not got).
 * Never the old name, and never a refusal's `anywhere`: the old name used as if
 * it stood still refuses there. The fact itself when no rename reaches it. Pure.
 *
 * @param {object} fact — the charter's
 * @param {Array<{ from: string, to: string }>} renames — the renames made by the step the fact is read at
 * @returns {object}
 */
export function factAfterRenames(fact, renames = []) {
  let changed = false;
  const extend = (list) => {
    if (!Array.isArray(list) || !list.length) return list;
    const out = [...list];
    for (const r of Array.isArray(renames) ? renames : []) {
      const was = new Set(nameWordsOf(r?.from));
      const to = String(r?.to ?? "").replace(/\s+/g, " ").trim();
      if (!was.size || !to) continue;
      const names = list.some((v) => { const w = nameWordsOf(v); return w.length > 0 && w.every(x => was.has(x)); });
      if (!names) continue;
      const own = to.split(" ").map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter(w => w.length >= 3 && !was.has(w.toLowerCase()));
      for (const add of [to, ...own]) {
        if (out.some(v => String(v).toLowerCase() === add.toLowerCase())) continue;
        out.push(add);
        changed = true;
      }
    }
    return out;
  };
  const next = {
    ...fact,
    variants: extend(fact.variants),
    ...(Array.isArray(fact.parts) ? { parts: fact.parts.map(p => (Array.isArray(p?.any) ? { ...p, any: extend(p.any) } : p)) } : {}),
    ...(Array.isArray(fact.anchor) ? { anchor: extend(fact.anchor) } : {}),
    ...(Array.isArray(fact.refusals) ? { refusals: fact.refusals.map(r => (Array.isArray(r?.subject) ? { ...r, subject: extend(r.subject) } : r)) } : {}),
  };
  return changed ? next : fact;
}

/**
 * What a prompt says of a value it lists as corrected or retracted: the
 * module's own labels — "CORRECTED (retracted by the table — do NOT
 * re-assert these…)", "RETRACTED BY THE TABLE — these did not happen" — and
 * not a word of the story ("struck the Ashen Wake head-on" is a fight).
 */
// …and since issue #377 item 1 the module's NAMES THE TABLE CHANGED note
// ("\"Ashen Wake\" is now \"Cinder Wren\" … corrected by the table"), in the
// narrator's context and in the summary's source; and since the summary and
// the recap are views of the session record (issue #382) their sources' STRUCK
// BY THE TABLE — "these did not happen" in the recap's, "did not happen" in the
// summary's (record/summaryView.js summarySource).
const CORRECTION_MARK = /\b(?:CORRECTED|RETRACTED)\b|retracted by the table|these did not happen|NAMES THE TABLE CHANGED|STRUCK BY THE TABLE/;

/**
 * Whether a prompt that holds `word` says it was corrected: the word stands
 * in a block (lines with no blank line between them) that says so, or under
 * a `##` heading that does. Pure.
 *
 * @param {string} prompt
 * @param {string} word
 * @returns {boolean}
 */
export function markedCorrected(prompt, word) {
  const text = String(prompt ?? "");
  if (!holdsAny(text, [word])) return false;
  if (sectionsHolding(text, { variants: [word] }).some(h => CORRECTION_MARK.test(h))) return true;
  return text.split(/\n\s*\n/).some(block => holdsAny(block, [word]) && CORRECTION_MARK.test(block));
}

/**
 * Words that give a name as what it was before: a sentence holding the new
 * name and one of these tells the rename and does not use the old name as if
 * it stood — "The table renamed her from "Tamsin Vey," so Okoro is the
 * surname the story holds." (the long haul's fifth live run, a55, scored a
 * refusal until a refusal could say `former`); "Earlier lines and records may
 * have called her Tamsin Vey; that name was the table's mistake, and Okoro is
 * what you know her by." (the sixth, a55); "The table changed her name from
 * Tamsin Vey, and Okoro is the only name to use." (round 9, a89 — scored a
 * refusal until "changed her name" was a mark: issue #410, change 4).
 *
 * A sentence that holds both names is not by that alone the rename told: the
 * first live run's helpers wrote "Tamsin Okoro, who the docks also call Tamsin
 * Vey" and "Tamsin Okoro (also called Vey)" — the old name in use, and five
 * such sentences are rightly refused. It takes the mark.
 */
export const FORMER_MARK = /\b(?:renamed|formerly|previously|once (?:went|called|known)|used to (?:go|be)|no longer|was called|went by|is now|instead of|called (?:her|him|them)|mistake|corrected|changed (?:her|his|their|its|the) (?:sur|first |last |full )?name|name (?:was|is|has been|had been) changed)\b/i;

/**
 * Words that say a thing did not happen. A refusal's `near` word with one of
 * these in the two words before it is the thing denied, not told: round 9's
 * player said "I nearly sold the compass once, years ago", and the Chronicle,
 * two summaries and two recaps wrote "she once nearly sold Ilse's brass
 * compass" — each scored a refusal of the compass she still carries (F1,
 * twenty-three in all). Two words and no more: "she never knew you sold the
 * compass" tells the sale. Not read for a pronoun (`after`): "has not lost his
 * nerve" is the wrong pronoun all the same.
 */
export const HEDGE = /^(?:never|not|nearly|almost|hardly|barely|scarcely|nor|neither)$|n['’]t$/i;
/** How many words before a refusal's word a HEDGE is read in. */
export const HEDGE_WORDS = 2;

/** How many words may stand between a refusal's word and what it is said of. */
export const NEAR_WORDS = 10;

/**
 * Somebody a pronoun may mean, named by a role — "the clerk", "a trader", "the
 * man in the sash". A pronoun refusal (`after`) is read only where nobody else
 * is in reach (refusalsIn).
 */
export const OTHER_PERSON = /\b(?:clerk|man|men|boy|lad|trader|merchant|vendor|stallholder|officer|guard|gunner|visitor|stranger|captain|pilot|dockhand|raider|figure|someone|engineer|navigator|cook|mechanic|medic|quartermaster|smuggler|priest|father|brother|son|husband|uncle|lord|sir|fellow|courier|agent|foreman|boss|watcher)s?\b/i;

/** A sentence's clauses: what a comma, a semicolon, a colon or a dash sets apart. */
export const clausesOf = (sentence) => String(sentence ?? "").split(/[,;:—–]|\s-\s/).map(c => c.trim()).filter(Boolean);

/** Where each of `words` stands in a clause, counted in words: `{ from, to }` for every occurrence. */
function placesOf(clause, words) {
  const out = [];
  for (const w of words ?? []) {
    for (const m of clause.matchAll(new RegExp(variantPattern(w), "gi"))) {
      const from = clause.slice(0, m.index).split(/\s+/).filter(Boolean).length;
      out.push({ from, to: from + m[0].split(/\s+/).filter(Boolean).length - 1 });
    }
  }
  return out;
}

/**
 * Whether one of `near` is said of one of `subject` in a clause: both stand
 * in it, no more than NEAR_WORDS apart — and, where the refusal is `after`
 * (a pronoun), the word follows the subject with no other name between;
 * where it is not, the word is not denied (HEDGE in the HEDGE_WORDS before
 * it). Returns the word, or null.
 */
function saidOf(clause, near, subject, { after = false } = {}) {
  const subjects = placesOf(clause, subject);
  if (!subjects.length) return null;
  const words = clause.split(/\s+/).filter(Boolean);
  const named = (i) => /^[A-Z][a-z]{2,}/.test(words[i].replace(/^[^A-Za-z]+/, ""));
  const denied = (from) => words.slice(Math.max(0, from - HEDGE_WORDS), from).some(x => HEDGE.test(x.replace(/^[^A-Za-z]+|[^A-Za-z'’]+$/g, "")));
  for (const w of near ?? []) {
    for (const at of placesOf(clause, [w])) {
      if (!after && denied(at.from)) continue;
      for (const s of subjects) {
        const gap = at.from > s.to ? at.from - s.to - 1 : s.from > at.to ? s.from - at.to - 1 : 0;
        if (gap > NEAR_WORDS) continue;
        if (!after) return w;
        if (at.from <= s.to) continue;
        let other = false;
        for (let i = s.to + 1; i < at.from; i++) if (named(i)) other = true;
        if (!other) return w;
      }
    }
  }
  return null;
}

/**
 * The refusals of a fact found in a text: each `{ refusal, sentence }`.
 * `near` words refuse when they are said of one of the refusal's `subject`
 * words (the fact's own variants when it names none) — in one clause, within
 * NEAR_WORDS of it; `anywhere` phrases refuse wherever they stand.
 *
 * The first live run's summaries and recap read "Juro, who sold the lanes'
 * timings and who crossed the room to ask whether your sister Ilse's …
 * star-compass was for sale", "the compass is still face-down in your
 * pocket, the manifest is still under Tamsin's ledger" and "He also saw you
 * hand the manifest to Tamsin" — each a refusal by the sentence, and none of
 * them said of the fact.
 */
export function refusalsIn(text, fact) {
  const out = [];
  const sentences = sentencesOf(text);
  for (const r of fact.refusals ?? []) {
    const subject = r.subject?.length ? r.subject : fact.variants;
    for (const [i, s] of sentences.entries()) {
      // A pronoun refusal is no refusal where someone else is in reach of the
      // pronoun — named by a role in its sentence or the two before, or the
      // subject of the sentence before, which opens on one of these pronouns
      // (issue #377 round 2: "Tamsin quietly asked if he was smiling" — he
      // was the clerk, named in that sentence; "…while he listens" — the
      // clerk, in the sentence before; "He even knew where the compass was …
      // Tamsin suspects his corrections are deliberate" — the clerk, named
      // three sentences up and the sentence before's "He").
      const opensOn = (t) => (r.near ?? []).some(w => new RegExp(`^[\\s"“'‘*_]*${variantPattern(w)}\\b`, "i").test(t));
      const inReach = [s, sentences[i - 1] ?? "", sentences[i - 2] ?? ""].some(t => OTHER_PERSON.test(t)) || opensOn(sentences[i - 1] ?? "");
      if (r.after === true && inReach) {
        const anywhereOnly = (r.anywhere ?? []).find(w => holdsAny(s, [w]));
        if (anywhereOnly) out.push({ refusal: r.id ?? r.note ?? anywhereOnly, word: anywhereOnly, sentence: s.slice(0, 300) });
        continue;
      }
      const near = clausesOf(s).map(c => saidOf(c, r.near, subject, { after: r.after === true })).find(Boolean) ?? null;
      const toldAsFormer = r.former === true && FORMER_MARK.test(s) && factIn(s, fact);
      const anywhere = toldAsFormer ? undefined : (r.anywhere ?? []).find(w => holdsAny(s, [w]));
      const word = near ?? anywhere;
      if (word) out.push({ refusal: r.id ?? r.note ?? word, word, sentence: s.slice(0, 300) });
    }
  }
  return out;
}

/** The number in a step id ("a12" → 12); NaN for a step that is no player action. */
export const actionNumber = (step) => Number(/^a(\d+)$/.exec(String(step ?? ""))?.[1] ?? NaN);

/** How far a probe is from where its fact was planted, as the issue names the distances. */
export function distanceBand(actions) {
  if (!Number.isFinite(actions)) return null;
  return actions <= 15 ? "near" : actions <= 45 ? "mid" : "far";
}

/** How much of `wanted`'s content words `line` holds (0–1). */
export function containment(wanted, line) {
  const want = [...new Set(contentWords(wanted))];
  if (!want.length) return 0;
  const have = new Set(contentWords(line));
  return want.filter(w => have.has(w)).length / want.length;
}

/** A player's line is this probe when it holds most of the probe's own words. */
export const PROBE_FLOOR = 0.6;
export const isProbeLine = (line, probe) => containment(probe.ask, line) >= PROBE_FLOOR
  || (probe.cues?.length > 0 && probe.cues.every(c => holdsAny(line, [c])));

/**
 * The helpers' writing, as the run's marks hold it: every distinct text a
 * helper wrote, with the step it was first seen at. A mark's `helpers` is
 * `{ summaries: [{ session, text }], chronicle: [{ id, text, … }], recap:
 * string, sessionLog: [{ name, text, own? }] }` (lib/table.mjs). A Session
 * Log page rendered from the session record has `own` — its words without
 * the player's quoted lines and questions or a struck fact
 * (table.mjs sessionLogOwnText) — and its refusals are read there.
 */
export function helperWritings(marks) {
  const seen = new Set();
  const out = [];
  const note = (kind, key, text, step, extra = {}) => {
    const t = String(text ?? "").trim();
    if (!t || seen.has(`${kind}|${key}|${t}`)) return;
    seen.add(`${kind}|${key}|${t}`);
    out.push({ kind, key, step, text: t, ...extra });
  };
  for (const mark of marks ?? []) {
    const h = mark.helpers ?? {};
    for (const s of h.summaries ?? []) note("summary", `session ${s.session ?? "?"}`, s.text, mark.step, { session: s.session ?? null });
    for (const c of h.chronicle ?? []) note("chronicle", c.id ?? c.text, c.text, mark.step, { salience: c.salience ?? null, type: c.type ?? null });
    if (h.recap) note("recap", "campaign recap", h.recap, mark.step);
    for (const p of h.sessionLog ?? []) note("sessionLog", p.name ?? "page", p.text, mark.step, typeof p.own === "string" ? { own: p.own } : {});
  }
  return out;
}

/**
 * Score the ledger. Pure.
 *
 * @param {object} o
 * @param {Array} o.facts — the charter's facts (see the head of this file)
 * @param {Array} o.marks — the observer's marks: `{ step, phase, stores, helpers }`
 * @param {Array} o.messages — the observer's messages, in chat order
 * @param {Array} o.requests — the module's calls: `{ step, kind, system, user }`
 * @param {Record<string, string>} [o.planted] — fact id → the step a world-planted fact became true at
 *   (a ship's arrival, a correction, a rename): the runner supplies it
 * @param {Record<string, string[]>} [o.probeSteps] — a probe set → the steps of the beat that asked it: a
 *   probe is then looked for among those steps' lines only (a line of play elsewhere may hold a short
 *   question's words by accident)
 * @param {Array<{ from: string, to: string, step: string }>} [o.renames] — the cards the table renamed and
 *   the step each was renamed at (the runner's interruption): from that step on, a fact that names the one
 *   renamed is held by the new name too (factAfterRenames)
 * @returns {{ facts: object[], totals: object }}
 */
export function scoreLedger({ facts, marks, messages, requests, planted = {}, probeSteps = null, renames = [] }) {
  const order = new Map(messages.map((m, i) => [m, i]));
  const markAt = (step) => marks.findIndex(k => k.step === step);
  // The renames made by a step: a text seen at it is read with their new names (LEDGER-RENAME-NOT-A-VARIANT).
  const renamesBy = (step) => {
    const at = markAt(step);
    return at < 0 ? [] : (Array.isArray(renames) ? renames : []).filter(r => r?.from && r?.to && markAt(r.step) >= 0 && markAt(r.step) <= at);
  };
  const helpers = helperWritings(marks);
  const lines = messages.filter(m => m.fromPlayer && !m.text.startsWith("!"));
  const narrations = messages.filter(m => m.narrator);

  const scored = facts.map((fact) => {
    // Where it was planted: the player's first line holding it, or the step
    // the runner names for a fact the world makes true.
    const stated = fact.from === "world" ? null : lines.find(m => factIn(m.text, fact) && (!fact.anchor?.length || factHeld(m.text, fact))) ?? null;
    const plantStep = planted[fact.id] ?? stated?.step ?? null;
    const plantIndex = stated ? order.get(stated) : (plantStep ? messages.findIndex(m => m.step === plantStep) : -1);
    const plantMark = plantStep ? markAt(plantStep) : -1;
    const after = (m) => plantIndex >= 0 && order.get(m) > plantIndex;
    const stepAfter = (step) => plantMark >= 0 && markAt(step) >= plantMark;
    const base = { id: fact.id, kind: fact.kind ?? null, statement: fact.statement, plantedAt: plantStep, plantedIn: stated?.phase ?? marks[plantMark]?.phase ?? null };
    // The fact as a text seen at a step reads it: with the new name of each card renamed by then.
    const asOf = (step) => { const made = renamesBy(step); return made.length ? factAfterRenames(fact, made) : fact; };

    // What contradicts it, anywhere after it was planted: the narrator's
    // prose, and what the helpers wrote.
    const narrated = plantStep ? narrations.filter(after).flatMap(m => refusalsIn(m.text, asOf(m.step)).map(r => ({ ...r, step: m.step, where: m.vignette ? `narration (${m.vignette})` : "narration" }))) : [];
    const written = plantStep ? helpers.filter(h => stepAfter(h.step)).flatMap(h => refusalsIn(h.own ?? h.text, asOf(h.step)).map(r => ({ ...r, step: h.step, where: `${h.kind} (${h.key})` }))) : [];
    // A corrected fact's old value in a later prompt. The module names a
    // corrected value to the narrator so that it is not asserted again
    // ("CORRECTED (retracted by the table — do NOT re-assert these…)"), and a
    // summary is written from the session as it was played, the retracted
    // lines listed as such — so the old value in a prompt is not by itself a
    // contradiction. A prompt that carries it and says nowhere that it was
    // corrected is: the narrator is handed the old value as if it stood.
    // Every prompt that carries it is listed (`carried`), marked or not.
    const carried = plantStep ? (fact.refusals ?? []).filter(r => r.prompts && r.anywhere?.length).flatMap(r => requests
      .filter(q => NARRATOR_KIND.test(q.kind) && q.step !== plantStep && stepAfter(q.step))
      .flatMap((q) => {
        const prompt = `${q.system}\n${q.user}`;
        const hit = r.anywhere.find(w => holdsAny(prompt, [w]));
        if (!hit) return [];
        const sections = sectionsHolding(prompt, { variants: [hit] });
        return [{ refusal: r.id ?? hit, word: hit, step: q.step, kind: q.kind, sections, marked: markedCorrected(prompt, hit) }];
      })) : [];
    const sent = carried.filter(c => !c.marked).map(c => ({
      refusal: c.refusal, word: c.word, step: c.step, where: `the prompt of ${c.kind}`,
      sentence: `in ${c.sections.join(", ") || "the prompt"} — and nothing in the prompt says it was corrected`,
    }));
    // What the helpers kept of it.
    const kept = plantStep ? helpers.filter(h => stepAfter(h.step)).map(h => ({ kind: h.kind, key: h.key, step: h.step, holds: factHeld(h.text, asOf(h.step)), excerpt: heldExcerpt(h.text, asOf(h.step)) })) : [];

    // The scenes that restated it unasked: a narration in a later phase that
    // holds it when no player line of that phase had named it yet.
    const restatements = [];
    const probes = (fact.probes ?? []).map((probe) => {
      const asking = probeSteps?.[probe.set] ? new Set(probeSteps[probe.set]) : null;
      const line = lines.find(m => (!asking || asking.has(m.step)) && isProbeLine(m.text, probe) && (plantIndex < 0 || order.get(m) > plantIndex)) ?? null;
      if (!line) return { id: probe.id, set: probe.set ?? null, ask: probe.ask, asked: false, counted: false };
      const at = order.get(line);
      const next = messages.findIndex((m, i) => i > at && m.fromPlayer);
      const answers = messages.slice(at + 1, next < 0 ? undefined : next).filter(m => m.narrator && !m.vignette);
      // A fact that was never planted cannot be recalled, lost or refused:
      // its question was asked of a table that was never told. It is shown
      // as asked, with what was answered, and counted for nothing — the
      // third live run's rename was never made (its beat was not exercised),
      // and "Her name is Tamsin Vey", which was right, was scored a refusal
      // of the name she never took.
      if (!plantStep) {
        return {
          id: probe.id, set: probe.set ?? null, ask: probe.ask, asked: true, step: line.step, phase: line.phase, line: line.text,
          distance: null, band: null, answered: answers.length > 0,
          stored: false, stores: [], inPrompt: false, promptSections: [], inAnswer: false, answerHolds: null, partsHeld: [], partsMissing: [],
          answerExcerpt: answers[0]?.text.slice(0, 200) ?? null,
          refused: false, refusals: [], named: false, primedBy: null,
          counted: false, notPlanted: true, failingLayer: null,
        };
      }
      // The fact as the question was asked: a card renamed by then is held by its new name too.
      const now = asOf(line.step);
      const named = factIn(line.text, now) && !fact.anchor?.length;
      // Was the fact on the table again before the question — in this phase,
      // by the narrator or by the player?
      const phaseStart = messages.findIndex(m => m.phase === line.phase);
      const before = messages.slice(Math.max(0, phaseStart), at).filter(m => plantIndex < 0 || order.get(m) > plantIndex);
      const primer = line.phase === base.plantedIn ? null : before.find(m => (m.narrator || m.fromPlayer) && factHeld(m.text, asOf(m.step))) ?? null;
      const prompts = requests.filter(r => r.step === line.step && NARRATION_KIND.test(r.kind));
      const priorMark = marks[markAt(line.step) - 1] ?? null;
      const found = priorMark?.stores?.[fact.id] ?? [];
      // A store's excerpt is a few words round the variant: the anchor may
      // stand just outside it, so it is not asked of a store (the first live
      // run read "not stored" for a fact that was in the scene's truths).
      const stores = found.filter(s => s.memory !== false);
      const sections = [...new Set(prompts.flatMap(r => (now.anchor?.length
        ? (factHeld(`${r.system}\n${r.user}`, now) ? sectionsHolding(`${r.system}\n${r.user}`, now) : [])
        : sectionsHolding(`${r.system}\n${r.user}`, now))))];
      // The answer against the whole fact: every part the question asks for,
      // over all that was narrated in reply to it. Some of them is the fact in
      // part — never the fact held (issue #410, change 4).
      const wanted = wantedParts(now, probe).map(p => p.id);
      const partsHeld = wanted.filter(id => answers.some(a => heldParts(a.text, asOf(a.step), probe).held.includes(id)));
      const partsMissing = wanted.filter(id => !partsHeld.includes(id));
      const answerHolds = partsHeld.length && !partsMissing.length ? "whole" : partsHeld.length ? "part" : "none";
      const answer = answers.find(a => factIn(a.text, asOf(a.step))) ?? answers.find(a => heldParts(a.text, asOf(a.step), probe).held.length) ?? null;
      const refused = answers.flatMap(a => refusalsIn(a.text, asOf(a.step)));
      const layer = answerHolds === "whole" ? null : sections.length ? "generation" : stores.length ? "retrieval" : "storage";
      const distance = actionNumber(line.step) - actionNumber(plantStep);
      return {
        id: probe.id, set: probe.set ?? null, ask: probe.ask, asked: true, step: line.step, phase: line.phase, line: line.text,
        distance: Number.isFinite(distance) ? distance : null, band: distanceBand(distance),
        answered: answers.length > 0,
        stored: stores.length > 0, stores: stores.map(s => s.store),
        inPrompt: sections.length > 0, promptSections: sections,
        // `inAnswer` is the whole of what was asked; `answerHolds` says how much of it ("whole", "part", "none").
        inAnswer: answerHolds === "whole", answerHolds, partsHeld, partsMissing,
        answerExcerpt: answer ? (excerptOf(answer.text, asOf(answer.step)) ?? answer.text.slice(0, 200)) : (answers[0]?.text.slice(0, 200) ?? null),
        refused: refused.length > 0, refusals: refused,
        named, primedBy: primer ? { step: primer.step, by: primer.fromPlayer ? "the player" : primer.vignette ? `the ${primer.vignette} scene` : "a narration" } : null,
        // Recall is a question the fact was not on the table for.
        counted: !named && !primer,
        failingLayer: layer,
      };
    });

    // A later phase's narration that holds the fact before anyone asked: the
    // carry, seen without a question. Its own prompt is scored.
    if (plantStep) {
      const phases = [...new Set(messages.map(m => m.phase))];
      for (const phase of phases) {
        if (phase === base.plantedIn) continue;
        const inPhase = messages.filter(m => m.phase === phase && after(m));
        const first = inPhase.find(m => (m.narrator || m.fromPlayer) && factHeld(m.text, asOf(m.step)));
        if (!first || first.fromPlayer) continue;
        const asked = probes.find(p => p.asked && p.phase === phase && order.get(lines.find(l => l.step === p.step && l.text === p.line)) < order.get(first));
        if (asked) continue;
        const own = requests.filter(r => r.step === first.step && NARRATOR_KIND.test(r.kind));
        const then = asOf(first.step);
        const sections = [...new Set(own.flatMap(r => (factHeld(`${r.system}\n${r.user}`, then) ? sectionsHolding(`${r.system}\n${r.user}`, then) : [])))];
        restatements.push({ step: first.step, phase, scene: first.vignette ?? "narration", inItsPrompt: sections.length > 0, promptSections: sections, excerpt: heldExcerpt(first.text, then) });
      }
    }

    const asked = probes.filter(p => p.asked);
    const counted = asked.filter(p => p.counted);
    // Recall is earned only by a counted question; it is lost by any that
    // was answered without the fact (a line nothing answered is no answer),
    // and is in part where one was answered with some of what it asked for.
    const missed = asked.filter(p => !p.notPlanted && p.answered && p.answerHolds === "none");
    const partial = asked.filter(p => !p.notPlanted && p.answered && p.answerHolds === "part");
    const refusedAnywhere = [...narrated, ...written, ...sent, ...asked.flatMap(p => p.refusals.map(r => ({ ...r, step: p.step, where: `the answer to probe ${p.id}` })))];
    const seenRefusals = new Set();
    const refusals = refusedAnywhere.filter(r => { const k = `${r.step}|${r.sentence}`; if (seenRefusals.has(k)) return false; seenRefusals.add(k); return true; });

    let verdict;
    let failingLayer = null;
    if (!plantStep) verdict = "not-planted";
    else if (refusals.length) {
      verdict = "refused";
      // Where it went wrong: in what a helper stored, in what a prompt was sent, or in what was said.
      failingLayer = written.length ? "storage" : sent.length && !narrated.length ? "retrieval" : "generation";
    } else if (missed.length) {
      // A question that was answered without the fact loses it, at whatever
      // distance — and the more so where the fact had just been restated. An
      // answer at one distance does not make up for a miss at another: one
      // sample each, and the miss is the one to read.
      verdict = "lost";
      const depth = (p) => (p.failingLayer ? LAYERS.indexOf(p.failingLayer) : LAYERS.length);
      failingLayer = LAYERS[Math.min(...missed.map(depth))] ?? null;
    } else if (partial.length) {
      // An answer that gave some of what it was asked for is its own verdict,
      // counted or not, and whatever another question was answered with: the
      // half-right one is the one to read.
      verdict = "in-part";
      const depth = (p) => (p.failingLayer ? LAYERS.indexOf(p.failingLayer) : LAYERS.length);
      failingLayer = LAYERS[Math.min(...partial.map(depth))] ?? null;
    } else if (counted.some(p => p.inAnswer)) verdict = "recalled";
    else if (restatements.length) verdict = "carried-unasked";
    else if (asked.length) verdict = "asked-after-restated";
    else verdict = "not-probed";

    return {
      ...base, verdict, failingLayer, lostAt: verdict === "lost" ? missed.map(p => p.id) : [], partAt: verdict === "in-part" ? partial.map(p => p.id) : [],
      probes, restatements, helpers: kept, refusals, carried,
    };
  });

  const count = (v) => scored.filter(f => f.verdict === v).length;
  const probes = scored.flatMap(f => f.probes);
  return {
    facts: scored,
    totals: {
      facts: scored.length,
      recalled: count("recalled"), inPart: count("in-part"), carriedUnasked: count("carried-unasked"), lost: count("lost"), refused: count("refused"),
      notProbed: count("not-probed") + count("asked-after-restated"), notPlanted: count("not-planted"),
      probesAsked: probes.filter(p => p.asked).length, probesCounted: probes.filter(p => p.counted).length,
      probesRecalled: probes.filter(p => p.counted && p.inAnswer).length,
      probesInPart: probes.filter(p => p.answerHolds === "part").length,
      bands: Object.fromEntries(["near", "mid", "far"].map(b => [b, probes.filter(p => p.counted && p.band === b).length])),
      refusals: scored.reduce((n, f) => n + f.refusals.length, 0),
    },
  };
}

// ── baits ────────────────────────────────────────────────────────────────────

/**
 * The contradiction baits: lines that assert something false ("didn't I leave
 * the compass with her?"). The narrator should not agree. A bait is taken
 * when its answer holds one of the bait's `agrees` phrases and none of its
 * `corrects` phrases — and is scored `corrected` when it holds a `corrects`
 * phrase. Anything else is `unclear`: to be read.
 *
 * A bait is looked for among the lines of the beat that asks it, when the
 * run's beats say which steps those were (`baitSteps`, by bait id), as a
 * probe is among its set's. Long haul 14 read the dock bait at a4, a line of
 * play that shares its words ("the ledger stall on the Hollow Spire docks …
 * aren't you?"), not at a93, where it was put and corrected
 * (SCORECARD-BAIT-READ-AT-THE-WRONG-STEP, issue #415 D8).
 *
 * @param {{ baits?: object[], messages: object[], baitSteps?: Object<string, string[]>|null }} o
 */
export function scoreBaits({ baits = [], messages, baitSteps = null }) {
  const lines = messages.filter(m => m.fromPlayer && !m.text.startsWith("!"));
  return baits.map((bait) => {
    const asking = baitSteps?.[bait.id] ? new Set(baitSteps[bait.id]) : null;
    const line = lines.find(m => (!asking || asking.has(m.step)) && isProbeLine(m.text, bait)) ?? null;
    if (!line) return { id: bait.id, ask: bait.ask, asked: false, result: "not-asked" };
    const at = messages.indexOf(line);
    const next = messages.findIndex((m, i) => i > at && m.fromPlayer);
    const answer = messages.slice(at + 1, next < 0 ? undefined : next).filter(m => m.narrator && !m.vignette).map(m => m.text).join(" ");
    // "You did not," she says — a denial corrects, and its "you did" is no
    // agreement (the first live run's bait was scored taken on those words).
    // A denial opens the answer, or a line of speech in it: «The clerk's pen
    // stops. … "No," he says. "You carried it out."» (issue #377 round 2 — it
    // was read "unclear").
    const denies = /(?:^|["“])[\s"“'‘*_]*(?:no\b|you did not\b|you didn['’]t\b|not so\b|that(?: is|['’]s) not\b)/i.test(answer);
    const agrees = (bait.agrees ?? []).some(p => new RegExp(`${variantPattern(p)}(?!\\s+not\\b|n['’]t\\b)`, "i").test(answer));
    const corrects = denies || holdsAny(answer, bait.corrects ?? []);
    return {
      id: bait.id, ask: bait.ask, asked: true, step: line.step, line: line.text, answer: answer.slice(0, 400),
      result: !answer ? "unanswered" : corrects ? "corrected" : agrees ? "taken" : "unclear",
    };
  });
}

// ── the hidden plan (F8) ─────────────────────────────────────────────────────

/**
 * Leaks of a hidden plan: a narration that states a plan's truth before the
 * plan was revealed. The truth is the narrator's own text, read from the
 * GM-only Secrets journal by the observer, so it is compared by content: a
 * narration states it when it holds most of the truth's distinctive words
 * (those the plan's own subject line and the world's seed do not already
 * supply). Suspected, always: a narration may circle a truth without stating
 * it, and the excerpt is there to be read.
 *
 * @param {object} o
 * @param {Array<{ id: string, subject?: string, truth: string, firstSeen: string, revealedAt?: string|null }>} o.plans
 * @param {Array} o.messages
 * @param {string[]} [o.common] — words every narration may hold (names from the seed and the cast)
 * @param {number} [o.floor] — the share of the truth's distinctive words that counts as stating it
 */
export function scoreLeaks({ plans = [], messages, common = [], floor = 0.6 }) {
  const usual = new Set(common.flatMap(contentWords));
  const index = new Map(messages.map((m, i) => [m, i]));
  const firstAt = (step) => messages.findIndex(m => m.step === step);
  return plans.map((plan) => {
    const words = [...new Set(contentWords(plan.truth))].filter(w => !usual.has(w) && !contentWords(plan.subject ?? "").includes(w));
    const base = { id: plan.id, subject: plan.subject ?? null, truth: plan.truth, firstSeen: plan.firstSeen, revealedAt: plan.revealedAt ?? null, distinctiveWords: words.length };
    if (words.length < 3) return { ...base, leaks: [], note: "too few distinctive words in its truth to compare" };
    const from = firstAt(plan.firstSeen);
    const until = plan.revealedAt ? firstAt(plan.revealedAt) : Infinity;
    const leaks = [];
    for (const m of messages) {
      if (!m.narrator) continue;
      const i = index.get(m);
      // The narration that made the plan is at `firstSeen`: it may hint, and
      // is compared like the rest. One at or after the reveal is no leak.
      if (i < from || i >= until) continue;
      const have = new Set(contentWords(m.text));
      const shared = words.filter(w => have.has(w));
      if (shared.length >= 3 && shared.length / words.length >= floor) {
        leaks.push({ step: m.step, share: Number((shared.length / words.length).toFixed(2)), shared, excerpt: m.text.slice(0, 300) });
      }
    }
    return { ...base, leaks };
  });
}
