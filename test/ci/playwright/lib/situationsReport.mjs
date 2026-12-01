// One report a round (issue #405, slice 4): every situation by every depth,
// the same rows every round, so two rounds can be laid side by side — and
// the long haul's row: its ledger, and its new faults, each with the
// situation that should have caught it, or none (then one is added).
//
// A cell is one of: held · broke (what broke) · known (an open fault the
// situation found, marked so) · owed (the slice that owes the depth) · none
// (the depth is not assigned, and why) · not reached (a scenario that did not
// reach its situation) · not run (no result kept for the depth).
//
// Pure: the list, each depth's results, and the long haul's files in; rows
// and their text out.

const isOwed = (d) => /^owed\b/.test(String(d ?? "owed"));
const isNone = (d) => /^none\b/.test(String(d ?? ""));

/** Depth 1's cell: the situation's test, from a vitest JSON report (file → passed). */
function depth1Cell(sit, files) {
  const d = sit.depths?.["1"];
  if (isOwed(d)) return { status: "owed", text: d };
  if (isNone(d)) return { status: "none", text: d };
  const f = files?.[d];
  if (!f) return { status: "not run", text: "not run" };
  const known = (sit.contract ?? []).filter(c => c.known && !(c.notAt ?? []).includes(1)).map(c => `${c.id} (${c.known})`);
  if (!f.passed) return { status: "broke", text: `broke: ${f.failed.join("; ") || "the test failed"}` };
  return known.length ? { status: "known", text: `held · known: ${known.join(", ")}` } : { status: "held", text: "held" };
}

/** Depth 2's cell: the kept askings' results (situations/runs/<run>/results.json). */
function depth2Cell(sit, results) {
  const d = sit.depths?.["2"];
  if (isOwed(d)) return { status: "owed", text: d };
  if (isNone(d)) return { status: "none", text: d };
  const beats = results?.[sit.id];
  if (!beats) return { status: "not run", text: "not asked" };
  const broke = [];
  const known = [];
  for (const [beat, r] of Object.entries(beats)) {
    for (const [id, c] of Object.entries(r.checks ?? {})) {
      // A known check is the fault shown where it failed as its fault does; an asking failing otherwise is broken.
      if (c.known && !c.other) { known.push(`${id} ${c.k}/${c.K}`); continue; }
      if (c.known) { broke.push(`${id} failed ${c.other}/${c.K} other than as ${c.known}`); continue; }
      if (!c.held) broke.push(`${id} ${c.k}/${c.K}`);
    }
    for (const [tag, m] of Object.entries(r.module ?? {})) if (!m.held) broke.push(`${beat} [${tag}] broke ${m.broke}/${m.K}`);
    if (r.shape && !r.shape.held) broke.push(`${beat} fact block ${r.shape.k}/${r.shape.K}`);
  }
  if (broke.length) return { status: "broke", text: `broke: ${broke.join("; ")}` };
  return known.length ? { status: "known", text: `held · known: ${known.join(", ")}` } : { status: "held", text: "held" };
}

/** Depth 3's cell: the suite's summary (each scenario's `situations`). */
function depth3Cell(sit, summary) {
  const d = sit.depths?.["3"];
  if (isOwed(d)) return { status: "owed", text: d };
  if (isNone(d)) return { status: "none", text: d };
  const found = (summary?.results ?? []).flatMap(r => (r.situations ?? []).map(s => ({ ...s, scenario: r.name }))).filter(s => s.id === sit.id);
  if (!found.length) return { status: "not run", text: `not run (${d})` };
  const s = found.at(-1);
  if (!s.reached) return { status: "not reached", text: `not reached in ${s.scenario}: ${s.why ?? (s.notReached ?? []).join(", ")}` };
  if (s.staged === false) return { status: "not staged", text: `not staged in ${s.scenario}: ${(s.notStaged ?? []).map(p => p.id).join(", ")}` };
  // A known check failing other than as its fault does is broken (`shown` null; a result read before signatures has none).
  const broke = (s.checks ?? []).filter(c => !c.ok && (!c.known || c.shown === null)).map(c => c.id);
  // A known fault is said as the run showed it: there, or not shown in this run (its check held).
  const shown = (s.checks ?? []).filter(c => c.known && !c.ok && c.shown !== null).map(c => `${c.id} (${c.known})`);
  const unshown = (s.checks ?? []).filter(c => c.known && c.ok).map(c => `${c.id} (${c.known})`);
  // A check whose own premise failed (`guards`) is not staged: unread, said so, never held.
  const unstaged = (s.unstaged ?? []).length
    ? ` · not staged: ${s.unstaged.join(", ")} (${(s.notStaged ?? []).filter(p => p.guards).map(p => p.id).join(", ")})` : "";
  if (broke.length) return { status: "broke", text: `broke in ${s.scenario}: ${broke.join(", ")}${unstaged}` };
  return { status: shown.length ? "known" : "held",
    text: `held in ${s.scenario}${shown.length ? ` · known: ${shown.join(", ")}` : ""}${unshown.length ? ` · known, not shown in this run: ${unshown.join(", ")}` : ""}${unstaged}` };
}

/**
 * The round's rows: one a situation, in the list's order.
 *
 * @param {Object} list — situations/list.json
 * @param {{ depth1?: Object<string, { passed: boolean, failed: string[] }>, depth2?: Object, depth3?: Object }} results
 */
export function reportRows(list, { depth1 = null, depth2 = null, depth3 = null } = {}) {
  return (list.situations ?? []).map(sit => ({
    id: sit.id, title: sit.title,
    depth1: depth1Cell(sit, depth1), depth2: depth2Cell(sit, depth2), depth3: depth3Cell(sit, depth3),
  }));
}

/**
 * The long haul's row (D5: it runs once depths 1 to 3 pass): its ledger, and
 * its new faults — each `{ id, title, situation }`, `situation` the one that
 * should have caught it or "none: add one" (rules/ci-e2e.md).
 *
 * And the depth tests' hit rate (issue #410, change 4): of those faults, how
 * many a situation flagged beforehand — its row in this report, the depths
 * run before the long haul, broke or showed a known fault at some depth
 * (`rows`: reportRows'). It was 1 of 11 over rounds 12 and 13. A situation
 * that names the fault and held at every depth did not flag it. `flagged` is
 * null where no rows were given.
 */
export function longHaulRow({ run = null, faults = null, name = null, rows = null } = {}) {
  if (!run) return null;
  const ledger = run.goal?.ledger ?? null;
  const list = Array.isArray(faults) ? faults : null;
  const named = (f) => f?.situation && !/^none\b/.test(String(f.situation));
  const caught = list ? list.filter(named).length : null;
  const showed = new Set((Array.isArray(rows) ? rows : [])
    .filter(r => ["depth1", "depth2", "depth3"].some(d => r?.[d]?.status === "broke" || r?.[d]?.status === "known")).map(r => r.id));
  return {
    // `inPart`: facts answered with some of what was asked (lib/ledger.mjs); a run scored before that verdict has none.
    name, ledger: ledger ? { facts: ledger.facts ?? 0, recalled: ledger.recalled ?? 0, inPart: ledger.inPart ?? 0, lost: ledger.lost ?? 0 } : null,
    faults: list ? list.length : null, hadASituation: caught,
    unlisted: list ? list.filter(f => !named(f)).map(f => f.id) : null,
    flagged: list && Array.isArray(rows) ? list.filter(f => named(f) && showed.has(String(f.situation))).map(f => f.id) : null,
  };
}

const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

/** The report's text. */
export function renderSituationsReport(rows, { longHaul = null, meta = {} } = {}) {
  const count = (depth, status) => rows.filter(r => r[depth].status === status).length;
  const totals = ["depth1", "depth2", "depth3"].map(d => `${d.replace("depth", "depth ")}: ${["held", "known", "broke", "not reached", "not run", "owed", "none"]
    .map(s => [s, count(d, s)]).filter(([, n]) => n).map(([s, n]) => `${n} ${s}`).join(", ")}`);
  const out = [
    `# Situations — the round's report${meta.round ? ` (${meta.round})` : ""}`, "",
    `At ${meta.commit ?? "an unknown commit"}${meta.depth2Run ? `; depth 2 from ${meta.depth2Run}` : ""}${meta.depth3Run ? `; depth 3 from ${meta.depth3Run}` : ""}.`, "",
    ...totals.map(t => `- ${t}`), "",
    "| Situation | Depth 1 — the played beat | Depth 2 — the narrator asked | Depth 3 — the scenario suite |", "| --- | --- | --- | --- |",
    ...rows.map(r => `| ${r.id} ${cell(r.title)} | ${cell(r.depth1.text)} | ${cell(r.depth2.text)} | ${cell(r.depth3.text)} |`),
    "",
  ];
  if (longHaul) {
    out.push("## The long haul", "");
    out.push(`${longHaul.name ?? "The run"}: ${longHaul.ledger ? `${longHaul.ledger.recalled} of ${longHaul.ledger.facts} facts recalled, ${longHaul.ledger.inPart ? `${longHaul.ledger.inPart} in part, ` : ""}${longHaul.ledger.lost} lost` : "no ledger"}; `
      + (longHaul.faults === null ? "its new faults not yet listed (new-faults.json)." : `${longHaul.faults} new fault(s), ${longHaul.hadASituation} with a situation that should have caught it${longHaul.unlisted?.length ? `; none for ${longHaul.unlisted.join(", ")} — add one each` : ""}.`)
      // The depth tests' hit rate (issue #410, change 4).
      + (Array.isArray(longHaul.flagged) && longHaul.faults ? ` The depth tests' hit rate: ${longHaul.flagged.length} of ${longHaul.faults} flagged beforehand by a situation that broke or showed a known fault${longHaul.flagged.length ? ` (${longHaul.flagged.join(", ")})` : ""}.` : ""), "");
  }
  return `${out.join("\n")}\n`;
}
