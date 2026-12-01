// Depth 3 of the situations (issue #405): a situation read on a scenario's
// run through Foundry. Its beats are found in the run's recording by their
// `live` selectors; its checks read the same views depth 1 reads — each
// beat's request (the recording keeps every request's system prompt since
// #402's change 6) and the consistency audit's after it, the record after a
// beat (the observer's mark for that step: the table as data, lib/table.mjs),
// the recap's source — and the prose and fact block the live narrator wrote.
//
// A beat's `live` selector, every field optional:
//   kind     the narrator call's kind, its last segment ("narrateResolution");
//            "a|b" for either
//   move     the move its request narrates ("Take Decisive Action" — its
//            [MOVE: …] tag)
//   outcome  the outcome its request tells ("Weak Hit")
//   user     a pattern its user message holds
//   after    another beat: the first match after that beat's call
//   before   another beat: the last match before that beat's call
//   nth      the nth match (1 = the first); a narration asked again in its
//            step (a check's re-ask) is one match, read at its first asking
//
// A beat with no selector is not a depth-3 beat. A situation is reached when
// every selected beat is found; one that is not says which beat was not, and
// its checks are not read — a scenario that does not reach its situation is
// the scenario's fault to mend, never a pass.
//
// Pure: a recording and the marks in, views and results out.

import { checksAt, premisesAt, evaluate, showsKnown, liveValuesOf, recordText, AFTER_ALL } from "./situations.mjs";

const lastSegment = (kind) => String(kind ?? "").split(">").at(-1);
const textOf = (content) => (typeof content === "string" ? content
  : Array.isArray(content) ? content.map(p => p?.text ?? "").join("") : "");

/** A recorded exchange's request: its system prompt, then its user message. */
export function requestOfExchange(recording, x) {
  const system = Array.isArray(x?.system) ? x.system.map(id => recording?.systemSections?.[id] ?? "").join("\n") : String(x?.system ?? "");
  return `${system}\n\n${String(x?.user ?? "")}`;
}

/** A recorded exchange's reply text. */
export function replyOfExchange(x) {
  return typeof x?.response === "object" && x.response ? textOf(x.response.content) : String(x?.response ?? "");
}

/** Whether an exchange is a narrator call (callNarratorAPI>…). */
const isNarration = (x) => /^callNarratorAPI>/.test(String(x?.kind ?? ""));

/**
 * The consistency audit after the narration at `at` (callHaiku>runConsistencyCheck):
 * the first after it in its step, or null — on round 11, each of its 73
 * narrations' audits so (the one kept run whose audits keep their prompt).
 */
function auditAfter(xs, at) {
  for (let i = at + 1; i < xs.length && xs[i]?.step === xs[at]?.step; i += 1) if (lastSegment(xs[i].kind) === "runConsistencyCheck") return xs[i];
  return null;
}

/** Whether an exchange meets a beat's selector. */
function meets(x, sel) {
  if (!isNarration(x)) return false;
  if (sel.kind && !new RegExp(`^(?:${sel.kind})$`).test(lastSegment(x.kind))) return false;
  const user = String(x.user ?? "");
  if (sel.move && !user.includes(`[MOVE: ${sel.move}`)) return false;
  if (sel.outcome && !user.includes(`[OUTCOME: ${sel.outcome}]`)) return false;
  if (sel.user && !new RegExp(sel.user, "m").test(user)) return false;
  return true;
}

/**
 * Each live beat of a situation, found in a recording: beat id → the
 * exchange's index, or null when it was not reached.
 */
export function findBeats(sit, recording) {
  const xs = recording?.exchanges ?? [];
  const found = {};
  const live = (sit?.beats ?? []).filter(b => b?.live);
  // A beat read `before` another is found once that one is: the last match before its call.
  for (const b of [...live.filter(x => !x.live.before), ...live.filter(x => x.live.before)]) {
    const sel = b.live;
    if (sel.before) {
      const until = found[sel.before];
      let at = null;
      if (until !== null && until !== undefined) for (let i = until - 1; i >= 0; i -= 1) if (meets(xs[i], sel)) { at = i; break; }
      found[b.id] = at;
      continue;
    }
    const from = sel.after ? found[sel.after] : -1;
    if (sel.after && (from === null || from === undefined)) { found[b.id] = null; continue; }
    let seen = 0;
    let at = null;
    let counted = null;
    for (let i = (from ?? -1) + 1; i < xs.length; i += 1) {
      if (!meets(xs[i], sel)) continue;
      // A narration the module asked for again — a check's re-ask: the same
      // step, the same call — is the same beat's, not the next match. The
      // suite of 2026-12-01 asked its first milestone twice (its plan named a
      // job, not a person), and "the second milestone" read the re-ask.
      const narration = `${xs[i].step}|${xs[i].kind}`;
      if (narration === counted) continue;
      counted = narration;
      seen += 1;
      if (seen === (sel.nth ?? 1)) { at = i; break; }
    }
    found[b.id] = at;
  }
  // In the situation's own order.
  return Object.fromEntries((sit?.beats ?? []).filter(b => b?.live).map(b => [b.id, found[b.id] ?? null]));
}

/** A mark's table, as the record view reads it (recordText); `drafts`, the people drafted and pending then. */
export function recordOfTable(table, drafts = []) {
  if (!table) return null;
  return recordText({
    pcs: table.pcs ?? [],
    truths: table.scene?.truths ?? [],
    frame: table.scene?.frame ?? null,
    plans: table.plans ?? [],
    drafts,
  });
}

/**
 * The people drafted and still pending at a mark: every draft card the
 * observer saw up to it, each card as last seen (a draft confirmed or
 * dismissed later is no longer pending).
 */
export function pendingDraftsAt(marks, upto) {
  const cards = new Map();
  for (const m of (marks ?? []).slice(0, upto + 1)) for (const c of m?.cards ?? []) if (Array.isArray(c?.drafts)) cards.set(c.id ?? JSON.stringify(c.drafts), c.drafts);
  return [...cards.values()].flat().filter(d => d?.status === "pending" && d?.name).map(d => d.name);
}

/**
 * The views a situation's checks read at depth 3, from a scenario's run:
 * `{ views, reached, notReached }`.
 *
 * @param {Object} sit — one of the list's
 * @param {{ recording: Object, marks?: Array<Object> }} run — replay.json's recording, observer.json's marks
 */
export function liveViews(sit, { recording, marks = [] }) {
  const xs = recording?.exchanges ?? [];
  const found = findBeats(sit, recording);
  // The record after a step: the last mark the observer took for it, with the drafts then pending.
  const markAt = (step) => { for (let i = marks.length - 1; i >= 0; i -= 1) if (marks[i]?.step === step && marks[i].table) return i; return -1; };
  const recordAt = (i) => (i < 0 ? null : recordOfTable(marks[i].table, pendingDraftsAt(marks, i)));
  const views = { request: {}, audit: {}, prose: {}, facts: {}, record: {}, recap: null };
  const notReached = [];
  for (const [beat, at] of Object.entries(found)) {
    if (at === null || at === undefined) { notReached.push(beat); continue; }
    const x = xs[at];
    views.request[beat] = requestOfExchange(recording, x);
    const audit = auditAfter(xs, at);
    if (audit) views.audit[beat] = requestOfExchange(recording, audit);
    const reply = replyOfExchange(x);
    const fence = /```(?:json)?\s*\n([\s\S]*?)\n```/i.exec(reply);
    views.prose[beat] = (fence ? reply.slice(0, fence.index) : reply).trim();
    views.facts[beat] = fence ? fence[1] : null;
    const record = recordAt(markAt(x.step));
    if (record !== null) views.record[beat] = record;
  }
  let lastAt = -1;
  for (let i = marks.length - 1; i >= 0 && lastAt < 0; i -= 1) if (marks[i]?.table) lastAt = i;
  if (lastAt >= 0) views.record[AFTER_ALL] = recordAt(lastAt);
  const recap = xs.filter(x => lastSegment(x.kind) === "getCampaignRecap").at(-1);
  if (recap) views.recap = String(recap.user ?? "");
  return { views, reached: Object.fromEntries(Object.entries(found).map(([b, at]) => [b, at === null || at === undefined ? null : xs[at].step])), notReached };
}

/**
 * A situation's result on a scenario's run: whether it was reached, whether
 * its start was staged (its premises), and each depth-3 check's verdict. A
 * situation not reached, or not staged, has its checks unread — never a
 * pass. A check marked `known` is an open fault: shown when it fails as its
 * fault does (`knownShows`), not shown when it holds — neither counts as held
 * or broke; failing any other way, it is broken.
 *
 * A premise that names its checks (`guards`) leaves only those unread —
 * `unstaged`, never held or broke — and the situation is read for the rest.
 *
 * @returns {{ id: string, reached: boolean, notReached: string[], steps: Object, staged: boolean|null,
 *   notStaged: Array<{ id: string, detail: string|null, guards: string[]|null }>, unstaged: string[],
 *   checks: Array<{ id: string, ok: boolean, known: string|null, shown: boolean|null, detail: string|null }>, held: number, broke: number }}
 */
export function liveResult(sit, run) {
  const { views, reached, notReached } = liveViews(sit, run);
  const out = { id: sit.id, reached: notReached.length === 0 && Object.keys(reached).length > 0, notReached, steps: reached,
    staged: null, notStaged: [], unstaged: [], checks: [], held: 0, broke: 0 };
  if (!out.reached) return out;
  // A live run's own names — the scenario's people, places and vows, or values read from the run itself — over round 11's.
  const values = liveValuesOf(sit, views);
  const unstaged = new Set();
  for (const p of premisesAt(sit, 3)) {
    const r = evaluate(p, views, values);
    if (r.ok) continue;
    const guards = Array.isArray(p.guards) && p.guards.length ? p.guards : null;
    out.notStaged.push({ id: p.id, detail: r.detail, guards });
    for (const g of guards ?? []) unstaged.add(g);
  }
  const checks = checksAt(sit, 3);
  // Not staged whole: a premise of the whole situation failed, or every check it has here is a failed premise's.
  out.staged = !out.notStaged.some(p => !p.guards) && checks.some(c => !unstaged.has(c.id));
  if (!out.staged) return out;
  for (const c of checks) {
    if (unstaged.has(c.id)) { out.unstaged.push(c.id); continue; }
    const r = evaluate(c, views, values);
    const shown = c.known ? (r.ok ? false : showsKnown(c, r, values) ? true : null) : null;
    out.checks.push({ id: c.id, ok: r.ok, known: c.known ?? null, shown, detail: r.detail });
    if (c.known && shown !== null) continue;
    if (r.ok) out.held += 1; else out.broke += 1;
  }
  return out;
}

/**
 * A scenario's situations read on its run: each id its charter names, by the
 * list as it is given — the suite's read as a run ends, and the report's read
 * of a kept run again (situations-report.mjs), so a check changed since is
 * scored on the same evidence with no call.
 *
 * @param {string[]} ids — the charter's `situations`
 * @param {{ recording: Object|null, marks?: Array<Object> }} run
 * @param {{ situations: Array<Object> }} list
 */
export function situationsOfRun(ids, run, list) {
  return (Array.isArray(ids) ? ids : []).map((id) => {
    const sit = (list?.situations ?? []).find(s => s.id === id);
    if (!sit) return { id, reached: false, notReached: [], why: "the list has no such situation" };
    if (!run?.recording) return { id, reached: false, notReached: [], why: "the run kept no recording" };
    return liveResult(sit, run);
  });
}
