// The situations (issue #405): a fixed list of what play must get right,
// each checked every round at the depths it is assigned —
//
//   depth 1  the played beat on a booted table, no model (tests/, every PR)
//   depth 2  the live narrator asked the same request several times, no Foundry
//   depth 3  the scenario suite, through Foundry, once a round
//
// One list (situations/list.json), read by every depth, so the three cannot
// drift apart. A situation names the state it starts from, its beats, and
// its contract: checks, each on one VIEW of what a beat left — the request a
// beat's narration sent, the record after it, the recap's source, the prose
// and the fact block the narrator wrote. A depth checks what it can see:
// depth 1's narrator reply is a kept run's, so its prose says nothing of the
// narrator; depth 2 has no record.
//
// Pure: the list and a depth's views in; each check's result out.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LIST_FILE = fileURLToPath(new URL("../situations/list.json", import.meta.url));

/**
 * The views a check may read, and the depths that can see each. `request`,
 * `audit`, `prose` and `facts` are read by beat (the check's `beat`).
 */
export const VIEWS = Object.freeze({
  request: { depths: [1, 3],    byBeat: true, what: "the request a beat's narration sent: its system prompt, then its user message (what the module sends — depth 2 asks it, and measures the replies)" },
  audit:   { depths: [1, 3],    byBeat: true, what: "the consistency audit's request after a beat's narration: its system prompt, then its user message (consistencyCheck.js — what the audit is given as the record)" },
  record:  { depths: [1, 3],    byBeat: "after", what: "the record — after the check's beat, or once every beat is played: each player character's sheet, each standing scene truth with its basis, the scene's frame, each plan by what play has shown of it (situationTable.js recordLines)" },
  recap:   { depths: [1, 3],    byBeat: false, what: "the recap's source: the user message `!recap` sends" },
  prose:   { depths: [2, 3],    byBeat: true, what: "the prose a beat's narration wrote" },
  facts:   { depths: [2, 3],    byBeat: true, what: "the fact block a beat's narration wrote, as its JSON text" },
});

/** The key of the record once every beat is played, in a vehicle's `record` view. */
export const AFTER_ALL = "*";

/** The list, as kept. */
export function loadSituations(file = LIST_FILE) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** One situation of the list by its id ("S5"). */
export function situation(id, list = loadSituations()) {
  const found = (list.situations ?? []).find(s => s.id === id);
  if (!found) throw new Error(`situations: no situation ${id}`);
  return found;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * `{{name}}` in a check's text, from the situation's values — escaped when
 * the text is a pattern, so a value is always found as written.
 */
export function fill(text, values = {}, { pattern = false } = {}) {
  return String(text ?? "").replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (!(name in values)) throw new Error(`situations: no value "${name}"`);
    return pattern ? escape(String(values[name])) : String(values[name]);
  });
}

// "/…/flags" is a pattern; anything else is text to find as written.
const PATTERN = /^\/(.+)\/([imsu]*)$/s;

/** A check's needle as a RegExp: a pattern, or the text as written. */
export function needleOf(text, values = {}) {
  const m = PATTERN.exec(String(text ?? ""));
  return m ? new RegExp(fill(m[1], values, { pattern: true }), m[2]) : new RegExp(escape(fill(text, values)));
}

/** The checks of a situation's contract that a depth can see. */
export function checksAt(sit, depth) {
  return (sit?.contract ?? []).filter(c => VIEWS[c.view]?.depths.includes(depth) && !(c.notAt ?? []).includes(depth));
}

/**
 * A situation's premises a depth can see: what its start must hold for its
 * checks to mean anything — the line that fired before the fight, the
 * flashback's draft before the oath. A premise is a check of the staging,
 * not of the module: depth 1 asserts each (the test stages the situation);
 * at depth 3 a premise that fails makes the situation "not staged", its
 * checks unread — never a pass (issue #405's review: S4 and S1 held with
 * nothing to fail). A premise that names the checks it is the start of
 * (`guards`) leaves only those unread, and the rest are read: S14's rename
 * reaches the request whether or not a fact naming her binds. `premise` is
 * a list of checks, or "none: <why>".
 */
export function premisesAt(sit, depth) {
  return Array.isArray(sit?.premise) ? sit.premise.filter(c => VIEWS[c.view]?.depths.includes(depth) && !(c.notAt ?? []).includes(depth)) : [];
}

/**
 * Whether a known check failed as its fault does: it failed, and its detail
 * holds the fault's signature (`knownShows`, filled with the values). A known
 * check failing any other way — its view missing, another text — is not the
 * fault, and counts as broken.
 */
export function showsKnown(check, result, values = {}) {
  if (!check?.known || result?.ok || typeof check.knownShows !== "string") return false;
  let sign;
  try { sign = fill(check.knownShows, values); } catch { return false; }
  return String(result.detail ?? "").includes(sign);
}

/**
 * A situation's values for a live run: its `values`, then its `liveValues`
 * over them — each a value as written, or `{ from: { view, beat, in?,
 * pattern, flags? } }`, read from the run's own views (the first group, or
 * the group named `value`): a run's own name or pronoun, so a check compares
 * what one beat set with what a later beat kept. A value the run does not
 * give is left out, and a check that needs it fails saying so.
 */
export function liveValuesOf(sit, views) {
  const out = { ...(sit?.values ?? {}) };
  for (const [name, v] of Object.entries(sit?.liveValues ?? {})) {
    if (v && typeof v === "object" && v.from) {
      delete out[name];
      const text = viewText({ view: v.from.view, beat: v.from.beat, in: v.from.in }, views);
      const m = text === null ? null : new RegExp(v.from.pattern, v.from.flags ?? "").exec(text);
      if (m) out[name] = m.groups?.value ?? m[1] ?? m[0];
    } else out[name] = v;
  }
  return out;
}

/**
 * One section of a view's text: from the first line that is `heading`, or
 * opens on it and then " —", to the next blank line; '' when no line does.
 * The scene block's sections are so ("WHAT BINDS — …", "THE SCENE", a
 * plan's "### A THREAD GONE QUIET"), and the reply format's mentions of
 * them are not ("WHAT BINDS. What the narration…").
 */
export function sectionOf(text, heading) {
  const lines = String(text ?? "").split("\n");
  const start = lines.findIndex(l => l === heading || l.startsWith(`${heading} —`));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && l.trim() === "");
  return lines.slice(start, end < 0 ? undefined : end).join("\n");
}

/**
 * The beats a situation's depth 2 asks again: its `ask`, else the beats its
 * depth-2 checks read (a prose, a fact block). Each one's narrator request is
 * exported by depth 1 (situations/requests/<id>.json) and asked K times live,
 * every reply held to those checks, the module's own and the fact block's
 * shape (lib/situationsAsk.mjs).
 */
export function askedBeats(sit) {
  if (Array.isArray(sit?.ask)) return [...sit.ask];
  return [...new Set(checksAt(sit, 2).filter(c => VIEWS[c.view]?.byBeat === true && c.beat).map(c => c.beat))];
}

/** The text a check reads from a depth's views, or null when the vehicle did not produce it. */
function viewText(check, views) {
  const v = views?.[check.view];
  if (v === undefined || v === null) return null;
  let text = v;
  const byBeat = VIEWS[check.view]?.byBeat;
  if (byBeat === true || (byBeat === "after" && typeof v === "object")) {
    text = v?.[byBeat === "after" ? (check.beat ?? AFTER_ALL) : check.beat];
    if (text === undefined || text === null) return null;
  }
  const section = check.in ? sectionOf(String(text), check.in) : String(text);
  // `outside: "speech"`: the narration's own words, its quoted speech taken out.
  return check.outside === "speech" ? section.replace(/"[^"\n]*"|“[^”\n]*”/g, " ") : section;
}

/**
 * One check against a depth's views: `ok`, and what failed. A view the
 * vehicle did not produce fails the check — a situation is played to every
 * view its contract names at that depth.
 *
 * @param {{ id: string, view: string, beat?: string, holds?: string, lacks?: string }} check
 * @param {Object} views
 * @param {Object} [values]
 * @returns {{ id: string, ok: boolean, detail: string|null }}
 */
export function evaluate(check, views, values = {}) {
  const text = viewText(check, views);
  if (text === null) return { id: check.id, ok: false, detail: `no ${check.view}${check.beat ? ` for beat "${check.beat}"` : ""}` };
  try { needleOf(check.holds ?? check.lacks, values); } catch (err) { return { id: check.id, ok: false, detail: String(err.message) }; }
  if (check.holds !== undefined) {
    const needle = needleOf(check.holds, values);
    return needle.test(text) ? { id: check.id, ok: true, detail: null }
      : { id: check.id, ok: false, detail: `${where(check)} does not hold ${needle}${text ? "" : " (it is empty)"}` };
  }
  const needle = needleOf(check.lacks, values);
  const m = needle.exec(text);
  return !m ? { id: check.id, ok: true, detail: null }
    : { id: check.id, ok: false, detail: `${where(check)} holds ${needle}: "…${text.slice(Math.max(0, m.index - 80), m.index + m[0].length + 80)}…"` };
}

const where = (check) => `${check.view}${check.beat ? `@${check.beat}` : ""}${check.in ? ` (${check.in})` : ""}`;

/**
 * What is wrong with the list, a line each; [] for none. Every situation has
 * an id, a title, where it came from, a start, beats and a contract; every
 * check a unique id, a known view, a beat the situation has where its view
 * is read by beat, one of holds or lacks, a reason, and only values the
 * situation names; every depth a test, a scenario or the slice that owes it.
 *
 * @param {Object} list
 * @param {{ exists?: (file: string) => boolean }} [opts]
 * @returns {string[]}
 */
export function listProblems(list, { exists = () => true } = {}) {
  const problems = [];
  const ids = new Set();
  const checkIds = new Set();
  for (const s of list?.situations ?? []) {
    const at = s?.id ?? "(no id)";
    if (!/^S\d+$/.test(s?.id ?? "")) problems.push(`${at}: its id is not S<n>`);
    if (ids.has(s.id)) problems.push(`${at}: the id is used twice`);
    ids.add(s.id);
    for (const key of ["title", "start"]) if (typeof s[key] !== "string" || !s[key].trim()) problems.push(`${at}: no ${key}`);
    if (!Array.isArray(s.from) || !s.from.length) problems.push(`${at}: no "from" — the fault or flow it was made for`);
    const beats = new Set((s.beats ?? []).map(b => b?.id));
    for (const b of s.ask ?? []) if (!beats.has(b)) problems.push(`${at}: it asks "${b}", none of its beats`);
    if (!beats.size) problems.push(`${at}: no beats`);
    for (const b of s.beats ?? []) if (typeof b?.what !== "string" || !b.what.trim()) problems.push(`${at}: beat ${b?.id} says no "what"`);
    if (!Array.isArray(s.contract) || !s.contract.length) problems.push(`${at}: no contract`);
    // The names a depth-3 check may use: the kept values, and the live run's (a value read from the run stands for itself).
    const liveNames = { ...(s.values ?? {}), ...Object.fromEntries(Object.entries(s.liveValues ?? {}).map(([k, v]) => [k, typeof v === "string" ? v : "x"])) };
    for (const c of s.contract ?? []) {
      const cat = `${at} ${c?.id ?? "(no id)"}`;
      if (!c?.id?.startsWith(`${s.id}.`)) problems.push(`${cat}: a check's id starts with its situation's`);
      if (checkIds.has(c?.id)) problems.push(`${cat}: the check id is used twice`);
      checkIds.add(c?.id);
      if (!VIEWS[c?.view]) problems.push(`${cat}: no view "${c?.view}"`);
      else if (VIEWS[c.view].byBeat === true && !beats.has(c.beat)) problems.push(`${cat}: its view is read by beat, and "${c.beat}" is none of the situation's`);
      else if (c.beat !== undefined && !beats.has(c.beat)) problems.push(`${cat}: "${c.beat}" is none of the situation's beats`);
      if ((c?.holds === undefined) === (c?.lacks === undefined)) problems.push(`${cat}: one of holds or lacks`);
      if (typeof c?.why !== "string" || !c.why.trim()) problems.push(`${cat}: no why`);
      // Depth 3 reads a live run's own names (`liveValues`) over the kept run's.
      const values = VIEWS[c?.view]?.depths.includes(3) && !(c?.notAt ?? []).includes(3) && checksAt({ contract: [c] }, 1).length === 0
        ? liveNames : (s.values ?? {});
      try { needleOf(c?.holds ?? c?.lacks ?? "", values); } catch (err) { problems.push(`${cat}: ${err.message}`); }
      if (c?.known !== undefined && (typeof c.known !== "string" || !/^[A-Z0-9-]+$/.test(c.known))) problems.push(`${cat}: "known" is a known-issues id`);
      if (c?.known !== undefined && (typeof c.knownShows !== "string" || !c.knownShows.trim())) problems.push(`${cat}: a known check says what its fault shows ("knownShows")`);
      // A check read at depth 2 or 3 carries its proof that it can fail there (issue #405's review).
      const seenAt = [2, 3].filter(d => assigned(s.depths?.[d]) && checksAt({ contract: [c] }, d).length);
      if (seenAt.length) {
        if (typeof c?.failsOn === "string") { if (!/^none: \S/.test(c.failsOn)) problems.push(`${cat}: "failsOn" is samples, or "none: <why>"`); }
        else if (!Array.isArray(c?.failsOn) || !c.failsOn.length) problems.push(`${cat}: it is read at depth ${seenAt.join(" and ")} and gives no sample it fails on ("failsOn")`);
        else for (const f of c.failsOn) {
          const kept = typeof f?.run === "string" && typeof f?.step === "string" && typeof f?.kind === "string";
          const asked = typeof f?.askings === "string" && typeof f?.situation === "string" && typeof f?.beat === "string" && Number.isInteger(f?.n);
          const exported = typeof f?.request === "string" && typeof f?.beat === "string";
          if (!kept && !asked && !exported) problems.push(`${cat}: a failsOn sample is { run, step, kind }, { askings, situation, beat, n } or { request, beat }`);
          if (f?.edit !== undefined && (!Array.isArray(f.edit) || !f.edit.every(e => typeof e?.from === "string" && e.from && typeof e?.to === "string"))) problems.push(`${cat}: a failsOn edit is [{ from, to }]`);
          if (f?.values !== undefined && f.values !== "live" && (typeof f.values !== "object" || f.values === null)) problems.push(`${cat}: a failsOn sample's values are "live" or an object`);
          if (f?.user !== undefined) { try { new RegExp(f.user, "m"); } catch (err) { problems.push(`${cat}: a failsOn sample's user: ${err.message}`); } }
        }
      }
    }
    // A situation read at depth 3 says what its start must hold there, or why nothing need be (`premise`).
    if (assigned(s.depths?.["3"])) {
      if (typeof s.premise === "string") { if (!/^none: \S/.test(s.premise)) problems.push(`${at}: "premise" is checks, or "none: <why>"`); }
      else if (!Array.isArray(s.premise) || !s.premise.length) problems.push(`${at}: it is read at depth 3 and names no premise — what its start must hold — or "none: <why>"`);
    }
    for (const c of Array.isArray(s.premise) ? s.premise : []) {
      const cat = `${at} ${c?.id ?? "(no id)"}`;
      if (!c?.id?.startsWith(`${s.id}.premise.`)) problems.push(`${cat}: a premise's id starts with ${s.id}.premise.`);
      if (checkIds.has(c?.id)) problems.push(`${cat}: the check id is used twice`);
      checkIds.add(c?.id);
      if (!VIEWS[c?.view]) problems.push(`${cat}: no view "${c?.view}"`);
      else if (VIEWS[c.view].byBeat === true && !beats.has(c.beat)) problems.push(`${cat}: its view is read by beat, and "${c.beat}" is none of the situation's`);
      if ((c?.holds === undefined) === (c?.lacks === undefined)) problems.push(`${cat}: one of holds or lacks`);
      if (typeof c?.why !== "string" || !c.why.trim()) problems.push(`${cat}: no why`);
      try { needleOf(c?.holds ?? c?.lacks ?? "", liveNames); } catch (err) { problems.push(`${cat}: ${err.message}`); }
      // `guards`: the checks a premise is the start of — failing, it leaves those unread and the rest are read.
      if (c?.guards !== undefined) {
        if (!Array.isArray(c.guards) || !c.guards.length) problems.push(`${cat}: "guards" names the checks it is the start of`);
        else for (const g of c.guards) if (!(s.contract ?? []).some(x => x?.id === g)) problems.push(`${cat}: it guards "${g}", no check of the contract`);
      }
    }
    for (const [name, v] of Object.entries(s.liveValues ?? {})) {
      if (typeof v === "string") continue;
      const f = v?.from;
      if (!f || !VIEWS[f.view] || typeof f.pattern !== "string") { problems.push(`${at}: liveValues.${name} is text, or { from: { view, beat, pattern } }`); continue; }
      try { new RegExp(f.pattern, f.flags ?? ""); } catch (err) { problems.push(`${at}: liveValues.${name}: ${err.message}`); }
      if (VIEWS[f.view].byBeat === true && !beats.has(f.beat)) problems.push(`${at}: liveValues.${name} reads beat "${f.beat}", none of the situation's`);
    }
    for (const depth of [1, 2, 3]) {
      const d = s.depths?.[depth];
      if (typeof d !== "string" || !d.trim()) { problems.push(`${at}: depth ${depth} names nothing — a test, a scenario, or the slice that owes it`); continue; }
      // Owed, or (past depth 1, which every situation has) none, with its why: not assigned — as assigned() reads it.
      if (/^owed\b/.test(d) || (depth > 1 && /^none\b/.test(d))) continue;
      if (depth === 1 && !exists(d)) problems.push(`${at}: its depth 1 test ${d} does not exist`);
      // Depth 2 always measures the module's own checks and the fact block's shape on what it asks.
      if (depth === 2 && !askedBeats(s).length) problems.push(`${at}: depth 2 is assigned and asks no beat`);
      if (depth !== 2 && !checksAt(s, depth).length) problems.push(`${at}: depth ${depth} is assigned and no check of its contract is seen there`);
    }
  }
  return problems;
}

/** Whether a depth is assigned: a test, a tool or a scenario — not owed, not none. */
const assigned = (d) => typeof d === "string" && !!d.trim() && !/^(owed|none)\b/.test(d);

const squash = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

/**
 * The record view's text — one line each: a player character's sheet
 * ("sheet Mira Kestrel: health 5, spirit 5, supply 5, momentum 2"), a
 * standing scene truth with its basis ("truth [dice] The Ashen Wake — You
 * prevail…"), the scene's frame with the pronouns it carries, and a hidden
 * plan by what play has shown of it — never its text, which is no record of
 * play. Depth 1 renders the table's state (situationTable.js), depth 3 a
 * run's mark (lib/situationsLive.mjs): both read the record so.
 *
 * @param {{ pcs?: Array<{ name: string, health?: *, spirit?: *, supply?: *, momentum?: * }>,
 *   truths?: Array<{ subject?: *, fact?: string, basis?: string|null, retracted?: boolean }>,
 *   frame?: { present?: string[], pronouns?: Array<{ name: string, pronouns: string }>, location?: string }|null,
 *   plans?: Array<{ kind?: string, subject?: *, truthRevealed?: boolean, clues?: Array<{ id: string, revealed?: boolean }> }>,
 *   nameOf?: (entityId: string) => string|null, drafts?: string[] }} rec — `nameOf`: an entity subject's name, by its id;
 *   `drafts`: the people drafted and still pending ("draft pending: Foreman")
 * @returns {string}
 */
export function recordText({ pcs = [], truths = [], frame = null, plans = [], nameOf = null, drafts = [] } = {}) {
  const lines = [];
  const meter = (v) => (v === null || v === undefined ? "?" : v);
  for (const pc of pcs) lines.push(`sheet ${squash(pc?.name)}: health ${meter(pc?.health)}, spirit ${meter(pc?.spirit)}, supply ${meter(pc?.supply)}, momentum ${meter(pc?.momentum)}`);
  for (const t of truths) {
    if (t?.retracted) continue;
    // A subject resolved to an entity carries its id, not its name: it is named by its card (`nameOf`).
    const subject = squash(typeof t.subject === "object" && t.subject
      ? (t.subject.name ?? t.subject.text ?? (typeof nameOf === "function" && t.subject.entityId ? nameOf(t.subject.entityId) : ""))
      : t.subject);
    lines.push(`truth [${t.basis ?? "none"}] ${subject ? `${subject} — ` : ""}${squash(t.fact)}`);
  }
  if (frame && typeof frame === "object") {
    const pronounOf = new Map((frame.pronouns ?? []).map(p => [squash(p?.name).toLowerCase(), squash(p?.pronouns)]));
    const present = (frame.present ?? []).map(n => { const p = pronounOf.get(squash(n).toLowerCase()); return p ? `${squash(n)} (${p})` : squash(n); });
    lines.push(`frame present: ${present.join(", ") || "no one"}; location: ${squash(frame.location) || "unsaid"}`);
  }
  for (const p of plans) {
    const shown = [p?.truthRevealed ? "truth revealed" : "truth hidden", ...(p?.clues ?? []).filter(c => c?.revealed).map(c => `clue ${c.id} shown`)];
    lines.push(`plan ${p?.kind ?? "?"} ${squash(p?.subject?.name ?? p?.subject?.type ?? p?.subject)}: ${shown.join(", ")}`);
  }
  // A person drafted from a narration and neither confirmed nor dismissed — one the story has met, or a role it named.
  for (const name of drafts) if (squash(name)) lines.push(`draft pending: ${squash(name)}`);
  return lines.join("\n");
}

/** The repository root, for the guard's file checks. */
export const ROOT = path.resolve(path.dirname(LIST_FILE), "../../../..");
