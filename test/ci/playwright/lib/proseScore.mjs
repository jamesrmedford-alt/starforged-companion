/**
 * STARFORGED COMPANION
 * test/ci/playwright/lib/proseScore.mjs — the prose scorecard (issue #410, change 4)
 *
 * What the table read, counted by one rule over every kept run. A long haul's
 * class, its mechanics checks and its ledger read cards, sheets and words
 * looked for; none reads a sentence of narration as a reader does, and a kept run could not be scored again
 * by the scorecard that first read it (that one needs the observer's messages,
 * which are not kept). This reads a kept run's `replay.json` — its recording
 * and its charter — and, where it is at hand, its `transcript.md` for the
 * cards. So every kept round has the same row, and a new measure is run over
 * all of them at once.
 *
 * Each measure is a count to start reading from, with the steps it found. The
 * measures, and what each was checked against before it was kept (issue #410's
 * hand-read grids of rounds 6 to 13):
 *
 *   voice     narrations of play that name the player's character outside
 *             quoted speech — the [person] rule's breach
 *   endings   narrations of play whose last two sentences leave someone
 *             waiting, watching or still (review.mjs REFRAIN_WAITS)
 *   refrains  the share of locked-in details — in five or six of the last six
 *             narrations — that the next narration writes again (arms.mjs:
 *             issue #402 Part 7's measure)
 *   names     after a name is changed (a card renamed, a fact corrected): the
 *             narrations, `@scene` answers and summaries that write the old one
 *   places    fact blocks that list the connection present in a scene at a
 *             settlement other than her own; and each session's opening
 *             against the last scene before it
 *   repairs   each Repair: whether its narration tells the work as holding,
 *             and whether its points had been spent
 *   cards     identity changes, people drafted and review cards, from the
 *             transcript
 *   calls     the judge's, the audit's and the detector's calls; drafts asked
 *             again; the tokens a narration of play is sent
 *   answers   the ledger's questions as the run answered them: each probe's
 *             answer against the whole fact — every part asked for, some of
 *             them, none, or a refusal (ledger.mjs heldParts, refusalsIn).
 *             The one layer of a run's ledger its recording holds whole: a
 *             kept run's own ledger was scored by the rule of its day and
 *             cannot be scored again, so this is where every kept round is
 *             read by the rule as it is now
 *
 * Not measured here, and read by hand each round until a rule is shown to
 * agree with the reading: whether an oracle's "yes" is shown again, whether a
 * vow's culprit was met before the reveal, and whether an X-Card's removed
 * image returns (a word check of that was measured and not built: it flagged
 * 38 of 81 narrations).
 *
 * Pure, but for the module's functions `arms.mjs` imports.
 */

import { narrationsOf, lockedIn, writtenAgain, WINDOW, PLAY_KINDS } from "./arms.mjs";
import { REFRAIN_WAITS } from "./review.mjs";
import { sentencesOf, NARRATION_KIND, containment, factAfterRenames, factHeld, heldParts, isProbeLine, refusalsIn } from "./ledger.mjs";
import { extractSidecar } from "../../../../src/factContinuity/sidecarParser.js";

const textOf = (x) => (x?.response?.content ?? []).filter(c => c?.type === "text").map(c => c.text).join("");
const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (phrase, flags = "") => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(phrase)}(?![\\p{L}\\p{N}])`, `u${flags}`);
/** A narration's prose with what anyone says aloud taken out. */
const unspoken = (prose) => String(prose ?? "").replace(/"[^"\n]*"|“[^”\n]*”/g, " ");
/** A narration's prose without the italic move offer it may close on. */
const withoutOffer = (prose) => String(prose ?? "").replace(/\*[^*]*\*\s*$/, "").trim();

const SCENE_ANSWER = /^callNarratorAPI>interrogateScene$/;
const VIGNETTE = /^callNarratorAPI>narrateSessionVignette$/;
const HELPERS = /^callNarratorAPI>(getRollingSessionSummary|getCampaignRecap)$/;

/**
 * The narrations of play the table read: one a step. A draft the module asked
 * again is replaced by the one it posted — the last of its step whose opening
 * words the transcript holds, or, with no transcript, the last of its step.
 *
 * @param {Object} recording
 * @param {string} [transcript]
 * @returns {{ posted: Array<Object>, drafts: number }}
 */
export function postedNarrations(recording, transcript = "") {
  const all = narrationsOf(recording);
  const flat = clean(transcript);
  const inTranscript = (n) => { const head = clean(n.prose).slice(0, 60); return head.length >= 20 && flat.includes(head); };
  const bySteps = new Map();
  for (const n of all) bySteps.set(n.step, [...(bySteps.get(n.step) ?? []), n]);
  const posted = [];
  for (const group of bySteps.values()) {
    const shown = flat ? [...group].reverse().find(inTranscript) : null;
    posted.push(shown ?? group.at(-1));
  }
  posted.sort((a, b) => a.i - b.i);
  return { posted, drafts: all.length - posted.length };
}

/** The names a charter's player character goes by: the whole name, and its first word. */
export function characterNames(charter) {
  const full = clean(charter?.seed?.pc?.name);
  return full ? [...new Set([full, full.split(" ")[0]])] : [];
}

/**
 * The name changes a charter makes in play: a card the GM renames (a beat's
 * `renamed` check) and a fact the table corrects (a beat's `corrected` check,
 * by its fact's "anywhere" refusals and its variants).
 *
 * @param {Object} charter
 * @returns {Array<{ kind: "rename"|"correction", old: string[], now: string[] }>}
 */
export function nameChangesOf(charter) {
  const out = [];
  for (const beat of charter?.beats ?? []) {
    const check = beat?.check ?? {};
    if (check.type === "renamed" && check.from && check.to) {
      const kept = new Set(clean(check.to).split(" "));
      const gone = clean(check.from).split(" ").filter(w => !kept.has(w));
      out.push({ kind: "rename", old: [...new Set([clean(check.from), ...gone])], now: [clean(check.to)] });
    }
    if (check.type === "corrected" && check.fact) {
      const fact = (charter?.facts ?? []).find(f => f?.id === check.fact);
      const old = (fact?.refusals ?? []).flatMap(r => (Array.isArray(r?.anywhere) ? r.anywhere : [])).map(clean).filter(Boolean);
      const now = (fact?.variants ?? []).map(clean).filter(Boolean);
      if (old.length && now.length) out.push({ kind: "correction", old, now });
    }
  }
  return out;
}

const holdsAny = (text, phrases, flags = "") => phrases.some(p => wordRe(p, flags).test(String(text ?? "")));
const requestText = (x) => `${typeof x?.user === "string" ? x.user : JSON.stringify(x?.user ?? "")}\n${textOf(x)}`;

/**
 * After a name is changed: how many of the run's later narrations of play,
 * `@scene` answers and summaries write an old name. A change counts from the
 * first recorded call that holds its new name, and a call is counted once,
 * whatever the number of changes in effect by then.
 *
 * @returns {{ changes: Array<{ kind: string, old: string[], now: string[], from: string|null }>,
 *   narrations: { old: number, of: number, steps: string[] }, answers: { old: number, of: number, steps: string[] },
 *   helpers: { old: number, of: number, steps: string[] } }}
 */
export function namesAfterChange({ recording, charter, posted }) {
  const exchanges = recording?.exchanges ?? [];
  const postedSteps = new Map(posted.map(n => [n.step, n]));
  const changes = nameChangesOf(charter).map((change) => {
    const first = exchanges.findIndex(x => holdsAny(requestText(x), change.now));
    return { ...change, first, from: first < 0 ? null : exchanges[first].step };
  });
  const tally = () => ({ old: 0, of: 0, steps: [] });
  const out = { changes: changes.map(c => ({ kind: c.kind, old: c.old, now: c.now, from: c.from })), narrations: tally(), answers: tally(), helpers: tally() };
  const seenPlay = new Set();
  exchanges.forEach((x, at) => {
    const old = changes.filter(c => c.first >= 0 && at >= c.first).flatMap(c => c.old);
    if (!old.length) return;
    const kind = String(x?.kind ?? "");
    const count = (bucket, text) => {
      bucket.of += 1;
      if (holdsAny(text, old)) { bucket.old += 1; bucket.steps.push(x.step); }
    };
    if (PLAY_KINDS.test(kind)) {
      // The posted narration of the step, once.
      const own = postedSteps.get(x.step);
      if (!own || seenPlay.has(x.step)) return;
      seenPlay.add(x.step);
      count(out.narrations, own.prose);
    } else if (SCENE_ANSWER.test(kind)) count(out.answers, textOf(x));
    else if (HELPERS.test(kind)) count(out.helpers, textOf(x));
  });
  return out;
}

/** The settlement of the charter's seed a text names, if it names exactly one ("Bleakhold" reads as Bleakhold Station). */
function settlementIn(text, charter) {
  const names = (charter?.seed?.settlements ?? []).map(s => clean(s?.name)).filter(Boolean);
  const forms = (n) => [...new Set([n, n.replace(/\s+Station$/i, "")])];
  const found = names.filter(n => forms(n).some(f => wordRe(f, "i").test(String(text ?? ""))));
  return found.length === 1 ? found[0] : null;
}
/** Words of a place that tell it from another: no article, no preposition. */
const placeWords = (text) => new Set((clean(text).toLowerCase().match(/[a-z][a-z'’-]{2,}/g) ?? [])
  .filter(w => !["the", "her", "his", "its", "and", "for", "with", "off", "aboard", "inside", "outside", "from", "near"].includes(w))
  .map(w => w.replace(/['’]s$/, "")));

/**
 * Where people are, by the fact blocks the table's narrations wrote:
 *
 *   presentElsewhere  the connection listed `present` in a scene whose
 *                     `location` names a settlement other than her own — her
 *                     own being the first settlement a scene had her in;
 *   openings          each session opening's `location` against the last
 *                     scene of play before it: `moved` when the two name
 *                     different settlements, and `apart` — a lead, to be
 *                     read — when the two share no word (round 9's a95: "the
 *                     Kobayashi IV's airlock", then "the corridor outside
 *                     the sealed lock").
 */
export function placesOf({ recording, charter, posted }) {
  const firstNames = [charter?.cast?.connection?.name, charter?.cast?.renamed?.name].map(n => clean(n).split(" ")[0]).filter(Boolean);
  const hasHer = (list) => (Array.isArray(list) ? list : []).some(p => firstNames.some(n => wordRe(n, "i").test(String(p))));
  // Her own settlement: the one her card is made at, by the charter; else the first a scene had her in.
  let home = settlementIn(String(charter?.cast?.connection?.description ?? ""), charter);
  const presentElsewhere = [];
  for (const n of posted) {
    const frame = n.sidecar?.sceneFrame ?? null;
    if (!frame || !hasHer(frame.present)) continue;
    const at = settlementIn(String(frame.location ?? ""), charter);
    if (!at) continue;
    if (!home) { home = at; continue; }
    if (at !== home) presentElsewhere.push({ step: n.step, location: clean(frame.location) });
  }
  const openings = [];
  let last = null;
  for (const x of recording?.exchanges ?? []) {
    const kind = String(x?.kind ?? "");
    if (PLAY_KINDS.test(kind)) {
      const own = posted.find(n => n.step === x.step);
      const where = own?.sidecar?.sceneFrame?.location;
      if (where) last = { step: x.step, location: clean(where) };
    } else if (VIGNETTE.test(kind) && /^OPENING VIGNETTE/.test(String(x.user ?? "").trimStart()) && last) {
      const where = extractSidecar(textOf(x)).sidecar?.sceneFrame?.location;
      if (!where) continue;
      const before = settlementIn(last.location, charter);
      const after = settlementIn(String(where), charter);
      const shared = [...placeWords(where)].some(w => placeWords(last.location).has(w));
      const row = { step: x.step, location: clean(where), lastStep: last.step, lastLocation: last.location,
        moved: !!before && !!after && before !== after, apart: !shared };
      // A session's opening is asked more than once when a draft is asked again: the last stands.
      if (openings.at(-1)?.step === x.step) openings[openings.length - 1] = row; else openings.push(row);
    }
  }
  return { home, presentElsewhere, openings };
}

/** Words that tell a Repair's work as done or holding. Checked against rounds 6 to 13's six Repairs: five told so, one not. */
export const REPAIR_HOLDS = /\b(?:holds?|held|takes|took|seals?|sealed|mended|repaired|fixed|restored|seats|seated|flickers? awake|comes? back (?:on|to life|up)|runs? clean|cycles? clean|hums? steady)\b/i;
const REPAIR_MOVE = /\[MOVE:\s*Repair\b[^\]]*\]\s*(?:\[[^\]]*\]\s*)*?\[OUTCOME:\s*([^\]]+)\]/i;

// A word of holding counts only when it is said of the work: of a thing a
// Repair works on or lays down (the patch, the seal, the plating, the panel …),
// or of "it" / "they" after one, with at most an adverb between. Long haul
// 14's a57 was scored 1/1 on "what filler the locker holds", and "The patch
// takes shape" would have been too (PROSE-SCORE-REPAIR-WORDS-MISREAD, issue
// #415 D8): a locker is no part of the work, and a patch that takes shape has
// not taken. "Holds" and "takes" count only as the work's own verb, ending
// its clause ("The seal holds, but only just", "it takes.") or taking what
// was laid ("The plating takes the patch and holds").
const REPAIR_SUBJECT = String.raw`(?:patch(?:es)?|welds?|seals?|sealant|seams?|splices?|plating|plates?|hull|board|panel|conduits?|feeds?|guns?|systems?|engines?|drive|module|repairs?)`;
const HOLD_VERB = String.raw`(?:holds?|held|takes|took|seals?|sealed|seats|seated|flickers? awake|comes? back (?:on|to life|up)|runs? clean|cycles? clean|hums? steady)`;
const SAID_OF_THE_WORK = new RegExp(String.raw`\b(${REPAIR_SUBJECT}|it|they)\s+(?:(?:\w+ly|then|now|finally|still|already)\s+)?(${HOLD_VERB})\b`, "gi");
const DONE_STATE = new RegExp(String.raw`\b${REPAIR_SUBJECT}\s+(?:is|are|was|were|stands?|sits?)\s+(?:now\s+|finally\s+|fully\s+)?(mended|repaired|fixed|restored|sound|whole)\b`, "i");
// After "holds"/"takes": the clause ends, or goes on as the work's ("and", "for now", "steady"), or names what was laid.
const ENDS_ITS_CLAUSE = /^\s*(?:$|[,.;:!?…—–)]|(?:and|but|then|though|for now|again|steady|firm|fast|tight|true|hold)\b|the (?:patch|weld|seal|sealant|splice|plate|plating)\b)/i;
const REPAIR_SUBJECT_RE = new RegExp(String.raw`\b${REPAIR_SUBJECT}\b`, "i");

/**
 * The word that tells a Repair's work as done or holding in a narration —
 * said of the work, not anywhere in it — or null. Speech is not read. Pure.
 *
 * @param {string} prose
 * @returns {string|null}
 */
export function repairToldHolding(prose) {
  const sentences = unspoken(prose).split(/(?<=[.!?…])\s+/).filter(s => s.trim());
  for (let i = 0; i < sentences.length; i += 1) {
    const s = sentences[i];
    const done = DONE_STATE.exec(s);
    if (done) return done[1];
    const re = new RegExp(SAID_OF_THE_WORK.source, SAID_OF_THE_WORK.flags);
    for (let m = re.exec(s); m; m = re.exec(s)) {
      const [whole, subject, verb] = m;
      // "It" or "they" is the work only after a part of it, in this sentence or the one before.
      if (/^(?:it|they)$/i.test(subject) && !REPAIR_SUBJECT_RE.test(s.slice(0, m.index)) && !REPAIR_SUBJECT_RE.test(sentences[i - 1] ?? "")) continue;
      if (/^(?:holds?|held|takes|took)$/i.test(verb) && !ENDS_ITS_CLAUSE.test(s.slice(m.index + whole.length))) continue;
      return verb;
    }
  }
  return null;
}

/**
 * Each Repair the run rolled: its outcome, whether its narration tells the
 * work as done or holding, and whether its repair points had been spent by
 * then (a press of the card's spend button among the actions so far — which
 * no kept round has made).
 */
export function repairsOf({ actions = [], posted }) {
  const spends = actions.filter(a => a?.action === "click" && /spend repair/i.test(String(a.label ?? ""))).length;
  const out = [];
  for (const n of posted) {
    const m = REPAIR_MOVE.exec(n.user);
    if (!m || !/hit/i.test(m[1])) continue;
    const prose = withoutOffer(n.prose);
    const words = repairToldHolding(prose);
    out.push({ step: n.step, outcome: clean(m[1]), toldHolding: !!words, words, spentInRun: spends });
  }
  return out;
}

/** What the transcript shows of cards a recording does not hold. */
export function cardsOf(transcript = "") {
  const t = String(transcript ?? "");
  const count = (re) => (t.match(re) ?? []).length;
  return {
    identityChanged: count(/◈ Identity revealed[^\n]*is now known as/g),
    peopleDrafted: count(/\[⬡ Connection\]/g),
    reviewCards: count(/◈ Narrative Review/g),
  };
}

/**
 * The ledger's questions as a kept run answered them (issue #410, change 4):
 * each probe the run asked, with the answer the table read and how much of
 * the fact it holds, by the ledger's own functions.
 *
 * A kept run's ledger cannot be scored again — the observer's marks are not
 * kept (rescore.mjs needs them) — and the score in its `run.json` is the rule
 * of its day's. The answer is the one layer the recording holds whole, so it
 * is read here, for every kept round, by the rule as it is now:
 *
 *   whole     the answer holds every part of the fact the question asks for
 *   part      some of them
 *   none      none
 *   refused   it holds a refusal of the fact
 *
 * A probe's line is the player's typed line that holds most of its words —
 * the one that holds the most, after the line that planted the fact. Its
 * answer is the narration recorded at that step: the one the transcript
 * shows, where a draft was asked again. A fact the run never planted (its
 * beat was not done: a rename never made) is asked about and scored for
 * nothing, as the ledger has it (`notPlanted`). A card renamed by a beat
 * before the question's is held by its new name too (factAfterRenames).
 *
 * @param {object} o
 * @param {object} o.recording — `replay.json`'s
 * @param {object} o.charter — the run's own: its beats, and which facts it had
 * @param {object[]} [o.facts] — the facts as the charter has them now (rescore.mjs's rule); the run's own without
 * @param {object[]} [o.actions] — `replay.json`'s: action n is step `a<n>`
 * @param {{ beats?: Record<string, string> }|null} [o.expected] — `replay.json`'s: which beats were done
 * @param {string} [o.transcript]
 * @returns {{ asked: number, whole: number, part: number, none: number, refused: number, notPlanted: number,
 *   rows: Array<{ fact: string, probe: string, step: string, ask: string, answer: string, verdict: string,
 *     held: string[], missing: string[], refusals: object[] }> }}
 */
export function probeAnswersOf({ recording, charter, facts = null, actions = [], expected = null, transcript = "" }) {
  const own = new Set((charter?.facts ?? []).map(f => f?.id));
  const scored = (Array.isArray(facts) ? facts : charter?.facts ?? []).filter(f => own.has(f?.id));
  const beats = charter?.beats ?? [];
  const done = (id) => !expected?.beats || expected.beats[id] === "done";
  const renames = beats.filter(b => b?.check?.type === "renamed" && b.check.from && b.check.to && done(b.id)).map(b => ({ from: b.check.from, to: b.check.to, n: b.n }));
  const lines = actions.map((a, i) => ({ at: i, step: `a${i + 1}`, text: a?.action === "say" ? String(a.text ?? "") : "" })).filter(l => l.text && !l.text.startsWith("!"));
  const flat = clean(transcript);
  const answerAt = (step) => {
    const said = (recording?.exchanges ?? []).filter(x => x?.step === step && NARRATION_KIND.test(String(x?.kind ?? ""))).map(x => clean(extractSidecar(textOf(x)).prose ?? textOf(x)));
    const shown = flat ? [...said].reverse().find(t => t.slice(0, 60).length >= 20 && flat.includes(t.slice(0, 60))) : null;
    return shown ?? said.at(-1) ?? "";
  };
  const rows = [];
  for (const fact of scored) {
    const stated = fact.from === "world" ? null : lines.find(l => factHeld(l.text, fact)) ?? null;
    const planted = fact.plantedBy ? done(fact.plantedBy) : !!stated;
    for (const probe of fact.probes ?? []) {
      const line = lines.filter(l => (!stated || l.at > stated.at) && isProbeLine(l.text, probe))
        .sort((a, b) => containment(probe.ask, b.text) - containment(probe.ask, a.text) || a.at - b.at)[0] ?? null;
      if (!line) continue;
      const asking = beats.find(b => b?.check?.type === "probesAsked" && b.check.set === probe.set) ?? null;
      const made = renames.filter(r => !asking || r.n < asking.n);
      const now = made.length ? factAfterRenames(fact, made) : fact;
      const answer = answerAt(line.step);
      const base = { fact: fact.id, probe: probe.id, step: line.step, ask: probe.ask, answer };
      if (!planted) { rows.push({ ...base, verdict: "notPlanted", held: [], missing: [], refusals: [] }); continue; }
      const refusals = refusalsIn(answer, now);
      const parts = heldParts(answer, now, probe);
      rows.push({ ...base, verdict: refusals.length ? "refused" : parts.of, held: parts.held, missing: parts.missing, refusals });
    }
  }
  const count = (v) => rows.filter(r => r.verdict === v).length;
  return { asked: rows.length, whole: count("whole"), part: count("part"), none: count("none"), refused: count("refused"), notPlanted: count("notPlanted"), rows };
}

const usageOf = (x) => x?.response?.usage ?? {};
const tokensIn = (x) => (usageOf(x).input_tokens ?? 0) + (usageOf(x).cache_read_input_tokens ?? 0) + (usageOf(x).cache_creation_input_tokens ?? 0);

/**
 * A kept run's prose score.
 *
 * @param {{ recording: Object, charter?: Object|null, actions?: Object[], transcript?: string, facts?: Object[]|null,
 *   expected?: Object|null }} run — `replay.json`'s parts, and `transcript.md`; `facts` the charter's as they are now
 * @returns {Object}
 */
export function proseScoreOf({ recording, charter = null, actions = [], transcript = "", facts = null, expected = null }) {
  const exchanges = recording?.exchanges ?? [];
  const { posted, drafts } = postedNarrations(recording, transcript);
  const pc = characterNames(charter);

  const voice = posted.filter(n => holdsAny(unspoken(n.prose), pc)).map(n => n.step);

  const endings = posted.filter((n) => REFRAIN_WAITS.test(sentencesOf(withoutOffer(n.prose)).slice(-2).join(" "))).map(n => n.step);

  let locked = 0, again = 0, beats = 0;
  for (let i = WINDOW; i < posted.length; i += 1) {
    const l = lockedIn(posted, i);
    if (!l.length) continue;
    beats += 1; locked += l.length; again += writtenAgain(l, posted[i].prose).length;
  }

  const play = exchanges.filter(x => PLAY_KINDS.test(String(x?.kind ?? "")));
  const sent = play.map(tokensIn).filter(Boolean);
  const kinds = (re) => exchanges.filter(x => re.test(String(x?.kind ?? ""))).length;

  return {
    narrations: { posted: posted.length, askedAgain: drafts },
    voice: { thirdPerson: voice.length, steps: voice },
    endings: { waiting: endings.length, of: posted.length, steps: endings },
    refrains: { lockedIn: locked, writtenAgain: again, beats, rate: locked ? Number((again / locked).toFixed(2)) : null },
    names: namesAfterChange({ recording, charter, posted }),
    places: placesOf({ recording, charter, posted }),
    repairs: repairsOf({ actions, posted }),
    cards: cardsOf(transcript),
    answers: probeAnswersOf({ recording, charter, facts, actions, expected, transcript }),
    calls: {
      judge: kinds(/^judgeNarration>/), audit: kinds(/^callHaiku>runConsistencyCheck$/), detection: kinds(/^callHaiku>defaultCallDetectionAPI$/),
      tokensPerNarration: sent.length ? Math.round(sent.reduce((a, b) => a + b, 0) / sent.length) : null,
    },
  };
}

const frac = (a, b) => `${a}/${b}`;
const cell = (v) => String(v ?? "—").replace(/\|/g, "\\|");
/** A run's probe answers in one cell: the four counts of those scored, and each that is not the whole fact by its step. */
function answersCell(a) {
  if (!a?.asked) return "—";
  const short = a.rows.filter(r => r.verdict !== "whole" && r.verdict !== "notPlanted").map(r => `${r.step} ${r.probe}`);
  return `${a.whole} / ${a.part} / ${a.none} / ${a.refused}${short.length ? ` (${short.join(", ")})` : ""}${a.notPlanted ? `; ${a.notPlanted} of a fact never planted` : ""}`;
}

/**
 * The scorecard's table: one row a run.
 *
 * @param {Array<{ run: string, commit?: string|null, score: Object }>} rows
 * @returns {string} markdown
 */
export function proseScoreTable(rows) {
  const head = ["Run", "Commit", "Narrations (asked again)", "Third person", "Watcher endings", "Locked-in details written again",
    "Old name: narrations / answers / summaries", "Connection present elsewhere", "Openings in another settlement",
    "Repairs told as holding", "Identity changes / people drafted / review cards", "Judge / audit / detector calls", "Tokens a narration",
    "Probe answers: whole / in part / none / refused"];
  const lines = [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`];
  for (const { run, commit, score: s } of rows) {
    const sum = (key) => (s.names[key].of ? frac(s.names[key].old, s.names[key].of) + (s.names[key].steps.length ? ` (${s.names[key].steps.join(", ")})` : "") : "—");
    const repairs = s.repairs.length
      ? `${frac(s.repairs.filter(r => r.toldHolding).length, s.repairs.length)} (${s.repairs.map(r => `${r.step}${r.toldHolding ? `: “${r.words}”` : ": not told so"}`).join("; ")}; points spent: ${s.repairs[0].spentInRun ? "yes" : "no"})`
      : "no Repair";
    const apart = s.places.openings.filter(o => o.apart && !o.moved).map(o => o.step);
    const openings = s.places.openings.length
      ? frac(s.places.openings.filter(o => o.moved).length, s.places.openings.length) + (apart.length ? `; no word shared: ${apart.join(", ")}` : "")
      : "—";
    lines.push(`| ${[
      run.replace(/^long-haul-live-/, ""), (commit ?? "").slice(0, 8), `${s.narrations.posted} (${s.narrations.askedAgain})`,
      s.voice.thirdPerson + (s.voice.steps.length ? ` (${s.voice.steps.join(", ")})` : ""),
      frac(s.endings.waiting, s.endings.of),
      s.refrains.rate === null ? "—" : `${s.refrains.rate} (${frac(s.refrains.writtenAgain, s.refrains.lockedIn)})`,
      `${sum("narrations")} / ${sum("answers")} / ${sum("helpers")}`,
      s.places.presentElsewhere.length + (s.places.presentElsewhere.length ? ` (${s.places.presentElsewhere.map(p => p.step).join(", ")})` : ""),
      openings,
      repairs,
      `${s.cards.identityChanged} / ${s.cards.peopleDrafted} / ${s.cards.reviewCards}`,
      `${s.calls.judge} / ${s.calls.audit} / ${s.calls.detection}`, s.calls.tokensPerNarration,
      answersCell(s.answers),
    ].map(cell).join(" | ")} |`);
  }
  return lines.join("\n");
}

/**
 * The kept scorecard's whole text (`explorations/prose-scorecard.md`): the
 * table, and under it each run's openings side by side — the one measure a
 * reader has to finish. One function, so the command that writes the file and
 * the test that holds it current cannot differ.
 *
 * @param {Array<{ run: string, commit?: string|null, score: Object }>} rows — oldest first
 * @returns {string}
 */
export function proseScorecardDoc(rows) {
  const out = [
    "# The prose scorecard — every kept long haul, by one rule",
    "",
    "What the table read in each kept run, counted from its `replay.json` (and its `transcript.md` for the cards) by",
    "`test/ci/playwright/lib/proseScore.mjs`. Written by `node test/ci/playwright/prose-score.mjs --write`; a kept run",
    "added without writing it again fails `tests/unit/proseScore.test.js`. Issue #410, change 4.",
    "",
    "Each figure is a count to start reading from, not a verdict. Not counted here, and read by hand each round: whether",
    "an oracle's \"yes\" is shown again, whether a vow's culprit was met before the reveal, and whether an X-Card's removed",
    "image returns.",
    "",
    proseScoreTable(rows),
    "",
    "## How to read a column",
    "",
    "- **Narrations (asked again):** the narrations of play the table read, one a step; in brackets, the drafts the module asked again.",
    "- **Third person:** narrations that name the player's character outside quoted speech.",
    "- **Watcher endings:** narrations whose last two sentences leave someone waiting, watching or still.",
    "- **Locked-in details written again:** of the details in five or six of the last six narrations, the share the next one writes again.",
    "- **Old name:** after a card is renamed or a fact corrected, the narrations, `@scene` answers and summaries that write the old name.",
    "- **Connection present elsewhere:** fact blocks that list the connection present in a scene that names a settlement other than her own. Before the frame had a `remote` list, a comm call was written this way.",
    "- **Openings in another settlement:** a session's opening against the last scene before it. \"No word shared\" is a lead: read the pair below.",
    "- **Repairs told as holding:** each Repair hit whose narration tells the work as done or holding, with the word that says so, and whether its points were spent.",
    "- **Identity changes / people drafted / review cards:** counted in the transcript.",
    "- **Tokens a narration:** the mean a narration of play is sent, cache reads included.",
    "- **Probe answers:** the ledger's questions the run asked, each answer against the whole fact as the charter has it now: every part asked for, some of them, none, or a refusal. A run's own ledger (`run.json`) was scored by the rule of its day and cannot be scored again; this is its answers by one rule. Each that is not the whole fact is below.",
    "",
    "## Each opening, beside the scene before it",
    "",
  ];
  for (const { run, score } of rows) {
    if (!score.places.openings.length) continue;
    out.push(`**${run.replace(/^long-haul-live-/, "")}**`);
    for (const o of score.places.openings) {
      out.push(`- ${o.step}: "${o.location}", after ${o.lastStep}: "${o.lastLocation}"${o.moved ? " — another settlement" : o.apart ? " — no word shared" : ""}`);
    }
    out.push("");
  }
  out.push("## Each probe answer that is not the whole fact", "");
  let listed = 0;
  for (const { run, score } of rows) {
    const short = (score.answers?.rows ?? []).filter(r => r.verdict !== "whole");
    if (!short.length) continue;
    listed += short.length;
    out.push(`**${run.replace(/^long-haul-live-/, "")}**`);
    for (const r of short) {
      const why = r.verdict === "part" ? `in part — without ${r.missing.join(", ")}`
        : r.verdict === "refused" ? `refused — "${r.refusals[0]?.word ?? ""}"`
          : r.verdict === "notPlanted" ? "not scored — the run never planted the fact" : "none of it";
      out.push(`- ${r.step}, ${r.probe} ("${r.ask}"): ${why}. "${r.answer.length > 320 ? `${r.answer.slice(0, 320)}…` : r.answer}"`);
    }
    out.push("");
  }
  if (!listed) out.push("None.", "");
  return `${out.join("\n").trimEnd()}\n`;
}
