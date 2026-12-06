/**
 * STARFORGED COMPANION
 * src/world/tellingWords.js — the telling words of a passage, stemmed
 *
 * The floor two checks read a passage by: whether a narration's prose tells
 * a hidden plan's truth (skeletons.js `proseTellsTruth`, known-issues
 * VOW-FULFILLED-WITH-NOBODY-NAMED), and whether a scene's question is the
 * player's (factContinuity/provenance.js, overhaul 2 §7.2). The same words,
 * stemmed the same way, on both sides of each comparison. A leaf module: it
 * reads nothing, so a reader of it reads no plan.
 */

/**
 * Words too common to show that a passage tells a truth: function words, and
 * the general ones a narration and a truth share by chance ("thing", "still").
 */
const TRUTH_COMMON = new Set([
  "about", "above", "after", "again", "against", "along", "already", "also", "always", "among", "around", "away",
  "back", "because", "been", "before", "behind", "being", "below", "between", "both", "came", "come", "could",
  "does", "done", "down", "each", "even", "ever", "every", "from", "gave", "give", "goes", "gone", "have",
  "having", "here", "hers", "into", "itself", "just", "keep", "kept", "know", "known", "least", "less", "like",
  "made", "make", "many", "might", "more", "most", "much", "must", "near", "never", "none", "once", "only",
  "onto", "other", "others", "over", "own", "past", "really", "same", "says", "said", "shall", "should", "since",
  "some", "someone", "something", "still", "such", "take", "taken", "than", "that", "their", "theirs", "them",
  "then", "there", "these", "they", "thing", "things", "this", "those", "through", "under", "until", "upon",
  "very", "want", "wants", "were", "what", "when", "where", "whether", "which", "while", "whom", "whose",
  "will", "with", "within", "without", "would", "your", "yours",
]);

/**
 * Whether a vow's name asks who — "Find who is raiding the Cinder Expanse
 * lanes", "Learn whose hand signed the tasking", "Unmask the broker". Such a
 * vow is won by a name (VOW-FULFILLED-UNANSWERED: five live long hauls running
 * fulfilled theirs with "No name is written yet" — the plan's truth held none,
 * and the fulfilment may tell nothing more than its truth). Read by the plan's
 * decision (narratorPrompt.js DECIDE NOW) and its filing (secrets.js); words
 * only, so its readers read no plan.
 *
 * A "who" that only says which known people a vow is about does not ask
 * (bug audit 15, AD05 WHO-VOW-RELATIVE-PRONOUN-FALSE-POSITIVE): "Protect the
 * miners who work Kessan Deep" and "Escort the pilgrim whose ship was lost"
 * are won by no name. So a who-word asks unless it plainly follows the people
 * it tells of: a comma ("Repay Captain Reyes, who…"), a name, a word for
 * everyone ("Help anyone who asks"), a noun with its determiner ("the miners
 * who…") or a bare plural ("settlers who…"). And it asks even then when the
 * vow opens with a word for finding out ("Find the man who…"), when it
 * follows one or a word for telling ("Avenge Kael by finding who…", "Make
 * the broker tell me who…"), "about", "of" or "into", or a word that stands
 * for someone unnamed ("Punish the one who sold us out"), or a colon or a
 * dash ("Beat it out of the smuggler: who hired them"). Where the words
 * read both ways the vow asks: a who-vow read as an ordinary one is fulfilled
 * with no name, and the other mistake only moves a plan's deciding to the
 * vow's first milestone.
 *
 * @param {string} name
 * @returns {boolean}
 */
export function vowAsksWho(name) {
  const said = String(name ?? "");
  if (/\b(?:unmask|identify)\b/i.test(said)) return true;
  // The vow's words as written — a name keeps its capital — with its commas,
  // and "|" where a colon, a dash or a full stop begins something new.
  const raw = (said.replace(/’/g, "'").match(/[A-Za-z0-9][A-Za-z0-9']*|[,:;.?!—–]/g) ?? []).map(t => (/^[:;.?!—–]$/.test(t) ? "|" : t));
  const w = raw.map(t => t.toLowerCase());
  const stop = (t) => t === "," || t === "|";
  const opens = inAnyForm(FINDING_OUT, w[0] ?? "");
  for (let at = 0; at < w.length; at += 1) {
    if (!/^(?:who|whom|whose)(?:'[a-z]+)?$/.test(w[at])) continue;
    if (at === 0 || opens || w[at - 1] === "|") return true;
    // Back from it over the little words: a word for finding out or telling asks.
    let before = at - 1;
    for (; before >= 0 && !stop(w[before]); before -= 1) {
      if (inAnyForm(FINDING_OUT, w[before]) || inAnyForm(TELLING, w[before])) return true;
      if (!WHO_LITTLE.has(w[before])) break;
    }
    const last = w[at - 1];
    if (last === ",") continue;
    if (ASKED_ABOUT.has(last) && !w[at].startsWith("whom")) return true;
    if (SOMEONE_UNNAMED.has(w[before] ?? "")) return true;
    // The people it tells of, plainly: it only says which.
    if (EVERYONE.has(last)) continue;
    if (at > 1 && /^[A-Z]/.test(raw[at - 1]) && !/^[A-Z]/.test(raw[at])) continue;
    const led = w.slice(Math.max(0, at - 4), at - 1);
    if (led.slice(led.findLastIndex(stop) + 1).some(x => DETERMINERS.has(x) || /^\d+$/.test(x))) continue;
    if (last.length > 3 && /[^s]s$/.test(last)) continue;
    return true;
  }
  return false;
}

/** Whether a word is one of a list's, in any of its forms ("find", "finds", "finding"). */
function inAnyForm(list, word) {
  if (list.has(word)) return true;
  const stem = word.replace(/(?:ing|s)$/, "");
  return stem !== word && (list.has(stem) || list.has(`${stem}e`));
}

/** The words of finding something out: a "who" after one is the question ("… find out who", "Learn whose…"), and so is any "who" in a vow that opens with one ("Find the man who killed my father", "Ask the council who signed it"). */
const FINDING_OUT = new Set([
  "find", "learn", "discover", "uncover", "expose", "reveal", "determine", "prove", "name", "know",
  "track", "trace", "hunt", "seek", "catch", "establish", "ascertain", "root", "ferret", "confirm",
  "figure", "investigate", "solve", "ask",
]);

/** Words of telling or seeing: a "who" asks when it follows one ("Make Vex tell me who…", "Look into who…", "Wait and see who…"). A vow that opens with one need not ask ("Look after the children who lost their parents"). */
const TELLING = new Set(["look", "tell", "say", "admit", "confess", "spill", "disclose", "divulge", "see", "show", "guess"]);

/** Words that may stand between a "who" a vow asks and the word for finding out it follows ("Find out for certain who…", "… tell me who…"). */
const WHO_LITTLE = new Set([
  "a", "an", "the", "of", "to", "for", "by", "from", "with", "on", "at", "in", "into", "about", "around", "and", "or", "out", "down", "up",
  "just", "exactly", "certain", "sure", "truth", "name", "names", "identity", "question", "answer", "matter", "secret",
  "mystery", "bottom", "proof", "word", "why", "how", "what", "where", "when", "me", "us",
]);

/** What a "who" is asked after: "… about who attacked them", "the bottom of who…", "Look into who…". ("… many of whom are sick" tells of the many.) */
const ASKED_ABOUT = new Set(["about", "of", "into", "regarding", "over"]);

/** Words that stand for someone a vow does not name: the "who" after one asks who they are. */
const SOMEONE_UNNAMED = new Set([
  "one", "ones", "person", "people", "man", "woman", "men", "women", "someone", "somebody",
  "those", "party", "parties", "hand", "hands", "soul", "killer", "killers", "murderer", "thief", "traitor", "culprit", "culprits",
  "saboteur", "spy", "assassin", "betrayer", "attacker", "attackers", "poisoner", "kidnapper", "informant", "mole",
]);

/** Words for everyone of a kind: the "who" after one only says which ("Help anyone who asks"). */
const EVERYONE = new Set(["everyone", "everybody", "anyone", "anybody", "all", "others", "many", "each", "both", "some", "none", "few", "any"]);

/** What leads a noun the vow already knows ("the miners who…", "my brother who…"). */
const DETERMINERS = new Set([
  "the", "a", "an", "my", "our", "your", "his", "her", "its", "their", "this", "that", "these", "every", "each", "all", "any", "some",
  "no", "both", "many", "few", "several", "other", "another", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
]);

/**
 * What asks for a who-vow's plan (issue #410, D3) — a plan request's
 * `trigger`, kept on the plan it files (`createdFrom.trigger`). A vow that
 * asks who has no hidden answer at its oath. The narration of its first
 * milestone decides it, from the people the story has met by then
 * (VOW_MILESTONE_TRIGGER). A vow fulfilled before any milestone is decided,
 * and told, by the narration of its fulfilment (VOW_END_TRIGGER). Decided at
 * the oath, the plan was the opening vignette retold in 7 of 9 kept runs.
 * Words only, kept here beside vowAsksWho so the prompt builder reads them
 * without importing the plan model (skeletons.js filedOnlyDecided reads them
 * for the store).
 */
export const VOW_MILESTONE_TRIGGER = "vow_milestone";
export const VOW_END_TRIGGER = "vow_end";

/** The words of a name or a passage, lower-cased, for whole-word matching. */
export function words(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
}

/**
 * A word as it is compared: without its possessive, its plural or its -ing /
 * -ed ending, a final "e" or a doubled last letter — so "raiding", "raided"
 * and "raids" are one word, as are "lane" and "lanes", "name" and "named".
 * Rough on purpose: the same rule is applied to both sides.
 */
function wordStem(word) {
  let w = String(word).replace(/'s?$/, "");
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && /(?:ch|sh|x|z|ss)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith("e")) w = w.slice(0, -1);
  if (w.length > 3 && w.at(-1) === w.at(-2)) w = w.slice(0, -1);
  return w;
}

/**
 * The stems of a passage's telling words: four letters or more, none of the
 * common ones.
 *
 * @param {string} passage
 * @returns {Set<string>}
 */
export function tellingStems(passage) {
  return new Set(words(passage).filter(w => w.length >= 4 && !TRUTH_COMMON.has(w)).map(wordStem).filter(s => s.length >= 3));
}
