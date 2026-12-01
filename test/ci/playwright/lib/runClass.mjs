// test/ci/playwright/lib/runClass.mjs
//
// The name of a run's best class, and how a class kept under its old name is
// read (issue #410, change 4).
//
// A run that went the whole way was classed "pass". The class is a rule over
// beats, mechanical checks and the ledger: it reads no sentence of narration,
// and rounds 7, 8, 12 and 13 were "pass" with faults a player would meet —
// round 8's own review confirms about seventeen. So it is named for what it
// is: the charter was walked and the arithmetic was right.
//
// Kept runs are not rewritten. Their `run.json`, their `replay.json`
// (`expected.classification`) and the kept suites' `summary.json` say "pass",
// and every place a class is compared or shown reads it through `classOf`:
// this file is the one place the old name is known.
//
// Pure.

/** The class of a run that went the whole way with nothing found by its own checks. */
export const WALKED = "walked";

/** What a class was called before, by the name it has now. */
const WAS = Object.freeze({ pass: WALKED });

/**
 * A run's class by its name now: "pass", as runs kept before the rename say
 * it, reads "walked"; every other class is its own name.
 *
 * @param {string|null|undefined} value — a `classification` as a run, a replay or a suite's summary holds it
 * @returns {string|null}
 */
export function classOf(value) {
  if (value == null) return null;
  return Object.hasOwn(WAS, value) ? WAS[value] : value;
}

/** Whether a class — under either name — is the walked one. */
export const isWalked = (value) => classOf(value) === WALKED;

/**
 * What a kept replay expects (`replay.json` → `expected`), its class by the
 * name it has now: what a replay of it compares against, logs and writes.
 * The kept file is left as it is.
 *
 * @param {object|null|undefined} expected
 * @returns {object|null}
 */
export function expectedNow(expected) {
  if (!expected) return null;
  return "classification" in expected ? { ...expected, classification: classOf(expected.classification) } : { ...expected };
}

/**
 * What `walked` says, in one sentence, for the places a class is shown: a
 * run's log, its scorecard and annotated transcript, a suite's summary.
 */
export const WALKED_MEANS = "`walked` says the charter was walked and the mechanical checks and the ledger held. It reads no sentence of narration: the prose is `prose-score.mjs`'s and the reader's.";
