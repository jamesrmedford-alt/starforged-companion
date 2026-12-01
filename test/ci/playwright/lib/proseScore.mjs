/**
 * STARFORGED COMPANION
 * test/ci/playwright/lib/proseScore.mjs — the prose scorecard (issue #410, change 4)
 *
 * What the table read, counted by one rule over every kept run. A long haul's
 * class, its mechanics checks and its ledger read cards, sheets and keywords;
 * none reads a sentence of narration, and a kept run could not be scored again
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
import { sentencesOf } from "./ledger.mjs";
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
    const hit = REPAIR_HOLDS.exec(unspoken(prose));
    out.push({ step: n.step, outcome: clean(m[1]), toldHolding: !!hit, words: hit ? hit[0] : null, spentInRun: spends });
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

const usageOf = (x) => x?.response?.usage ?? {};
const tokensIn = (x) => (usageOf(x).input_tokens ?? 0) + (usageOf(x).cache_read_input_tokens ?? 0) + (usageOf(x).cache_creation_input_tokens ?? 0);

/**
 * A kept run's prose score.
 *
 * @param {{ recording: Object, charter?: Object|null, actions?: Object[], transcript?: string }} run — `replay.json`'s parts, and `transcript.md`
 * @returns {Object}
 */
export function proseScoreOf({ recording, charter = null, actions = [], transcript = "" }) {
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
    calls: {
      judge: kinds(/^judgeNarration>/), audit: kinds(/^callHaiku>runConsistencyCheck$/), detection: kinds(/^callHaiku>defaultCallDetectionAPI$/),
      tokensPerNarration: sent.length ? Math.round(sent.reduce((a, b) => a + b, 0) / sent.length) : null,
    },
  };
}

const frac = (a, b) => `${a}/${b}`;
const cell = (v) => String(v ?? "—").replace(/\|/g, "\\|");

/**
 * The scorecard's table: one row a run.
 *
 * @param {Array<{ run: string, commit?: string|null, score: Object }>} rows
 * @returns {string} markdown
 */
export function proseScoreTable(rows) {
  const head = ["Run", "Commit", "Narrations (asked again)", "Third person", "Watcher endings", "Locked-in details written again",
    "Old name: narrations / answers / summaries", "Connection present elsewhere", "Openings in another settlement",
    "Repairs told as holding", "Identity changes / people drafted / review cards", "Judge / audit / detector calls", "Tokens a narration"];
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
  return `${out.join("\n").trimEnd()}\n`;
}
