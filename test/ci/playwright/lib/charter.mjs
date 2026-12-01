// Whether a charter can be run at all — every charter explore.mjs is given,
// the memory charter, the long haul and each scenario of a suite alike (a
// suite adds its own rules: lib/suite.mjs scenarioProblem).
//
// Pure.

import { BEAT_CHECKS } from "./beats.mjs";
import { heldParts } from "./ledger.mjs";
import { seedProblem } from "./world.mjs";

/**
 * Why a charter can't run, or null.
 *
 * A charter needs a persona, a goal and a seed with a player character the
 * seed can make. A charter without beats is scored as the memory goal, so it
 * needs a fact that decides it; a charter with beats is scored by its beats
 * and needs none (a scenario about a fight asks nothing of the narrator's
 * memory), though every fact it has must be well formed. Each beat is named,
 * numbered and checked by something the observer knows, needs only beats
 * the charter has, and requires of the world (`requires`) only what a check
 * the observer knows can see.
 *
 * @param {object} charter
 * @returns {string|null}
 */
export function charterProblem(charter) {
  if (!charter?.persona || !charter?.goal) return "it needs a persona and a goal";
  if (!charter?.seed?.pc?.name) return "its seed needs a player character";
  const seed = seedProblem(charter.seed);
  if (seed) return `its seed: ${seed}`;
  const beats = charter.beats ?? [];
  const facts = charter.facts ?? [];
  if (!Array.isArray(facts)) return "its facts are a list";
  if (!beats.length && !facts.some(f => f.required !== false)) return "it needs at least one required fact";
  if (facts.some(f => !f.id || !Array.isArray(f.variants) || !f.variants.length)) return "every fact needs an id and its accepted variants";
  // A fact's parts (lib/ledger.mjs partsOf): each named once, with the wordings
  // an answer gives it in — and a probe asks only for parts its fact names. A
  // part nothing can hold, or a probe that wants one that is not there, would
  // score every answer the same way whatever it said.
  const partless = facts.find(f => f.parts !== undefined && (!Array.isArray(f.parts) || !f.parts.length
    || f.parts.some(p => !p?.id || !Array.isArray(p.any) || !p.any.length) || new Set(f.parts.map(p => p.id)).size !== f.parts.length));
  if (partless) return `fact ${partless.id}: each of its parts needs an id of its own and the wordings an answer gives it in`;
  const wanting = facts.flatMap(f => (f.probes ?? [])
    .filter(p => p.wants !== undefined && (!Array.isArray(p.wants) || !p.wants.length || p.wants.some(id => !(f.parts ?? []).some(x => x.id === id))))
    .map(p => p.id ?? f.id));
  if (wanting.length) return `probe ${wanting[0]} wants a part its fact does not name`;
  // …and the fact's own statement holds every one of them: it is what a
  // rehearsal's stand-in narrator answers a probe with (lib/rehearsal.mjs), and
  // a part the statement has no word for is a part of some other fact.
  const unsaid = facts.filter(f => f.parts !== undefined).map(f => ({ id: f.id, missing: heldParts(f.statement ?? "", f).missing })).find(x => x.missing.length);
  if (unsaid) return `fact ${unsaid.id}: its statement holds no wording of its part "${unsaid.missing[0]}"`;
  // A charter with beats: each one named, numbered and checked by something the observer knows.
  const bad = beats.find(b => !b.id || !Number.isInteger(b.n) || !b.title || !BEAT_CHECKS[b.check?.type]);
  if (bad) return `beat ${bad.n ?? bad.id ?? "?"} needs an id, a number, a title and a check the observer knows (${bad.check?.type ?? "none"})`;
  // A beat the charter forces says why, in words (issue #402, change 6).
  const forced = beats.find(b => b.forced !== undefined && !(typeof b.forced === "string" && b.forced.trim()));
  if (forced) return `beat ${forced.n ?? forced.id} is forced, and must say why in words`;
  const unknown = beats.flatMap(b => (b.needs ?? []).filter(id => !beats.some(x => x.id === id)).map(id => `${b.id} needs ${id}`));
  if (unknown.length) return `a beat needs one that is not in the charter (${unknown[0]})`;
  const unseen = beats.flatMap(b => (b.requires ?? []).filter(r => !BEAT_CHECKS[r?.type]).map(r => `${b.id} requires what a "${r?.type ?? "?"}" check would see`));
  if (unseen.length) return `a beat requires of the world what no check the observer knows can see (${unseen[0]})`;
  return null;
}
