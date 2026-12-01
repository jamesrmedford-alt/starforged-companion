#!/usr/bin/env node
// test/ci/playwright/next-variant.mjs
//
// Which of a charter's variants the next round's long haul plays (issue
// #410, change 5, D7).
//
// One long haul is made a round (D6), and it plays one variant of the
// charter, in rotation: the variant after the last one a kept run played, in
// the fixed order the variants file gives (`order`), round again from the end
// to the start — and the first while no kept run has played one. What a kept
// run played is read from its `run.json` (`variant.name`) under
// explorations/; a run of the base charter made between two rounds does not
// move the rotation. No Foundry, no key.
//
//   node next-variant.mjs            say which, with the order and what was played
//   node next-variant.mjs --name     the name alone, for a command line:
//                                    EXPLORE_CHARTER=long-haul EXPLORE_VARIANT="$(node playwright/next-variant.mjs --name)" ./scripts/cloud.sh explore --rehearse
//   node next-variant.mjs <charter>  another charter's (default: long-haul)
//
// Exit code: 0 when it named one; 1 when the charter has no variants.

import path from "node:path";
import { fileURLToPath } from "node:url";
import { keptRuns, nextVariant, variantsOf } from "./lib/variants.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const nameOnly = args.includes("--name");
const charter = args.find(a => !a.startsWith("--")) ?? "long-haul";
const log = (...a) => console.log("[variants]", ...a);

const file = variantsOf(path.join(HERE, "charters"), charter);
const order = file?.order ?? [];
if (!order.length) {
  console.error(`[variants] the ${charter} charter has no variants (charters/${charter}.variants.json, with its order)`);
  process.exit(1);
}
const runs = keptRuns(path.join(HERE, "explorations"), charter);
const next = nextVariant(order, runs.map(r => r.variant));

if (nameOnly) {
  console.log(next);
} else {
  const played = runs.filter(r => r.variant);
  log(`${charter}: the next round's long haul plays "${next}" — ${file.variants?.[next]?.title ?? ""}`);
  log(`the order: ${order.map(v => (v === next ? `[${v}]` : v)).join(" → ")} → and round again`);
  log(played.length
    ? `the last kept run to play one: ${played.at(-1).run} (${played.at(-1).variant}); ${played.length} of ${runs.length} kept runs played a variant`
    : `no kept run has played a variant yet (${runs.length} kept, each the base charter): the rotation starts at the first`);
  log(`rehearse it first: EXPLORE_CHARTER=${charter} EXPLORE_VARIANT=${next} ./scripts/cloud.sh explore --rehearse`);
}
