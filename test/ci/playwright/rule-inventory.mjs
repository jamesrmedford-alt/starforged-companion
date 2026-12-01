// The rule inventory's table (issue #410, change 1): every kind of line the
// narrator is given, what reads a narration against it, how often the kept
// long hauls sent it, and what was decided for the kinds no code reads.
//
//   node test/ci/playwright/rule-inventory.mjs            print the table
//   node test/ci/playwright/rule-inventory.mjs --write    write explorations/rule-inventory.md
//
// No key, no Foundry, no model call. tests/unit/ruleInventory.test.js fails
// while the kept table is stale.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventoryRows, inventoryDoc } from "./lib/ruleInventory.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const KEPT_INVENTORY = path.join(HERE, "explorations", "rule-inventory.md");

/** The table as the code and the kept runs give it now. */
export function ruleInventoryNow() {
  const inventory = JSON.parse(fs.readFileSync(path.join(HERE, "rules", "inventory.json"), "utf8"));
  const set = JSON.parse(fs.readFileSync(path.join(HERE, "judges", "set.json"), "utf8"));
  const { runs, rows } = inventoryRows({ inventory, explorations: path.join(HERE, "explorations"), set });
  return { inventory, runs, rows, doc: inventoryDoc({ inventory, runs, rows }) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { doc } = ruleInventoryNow();
  if (process.argv.includes("--write")) { fs.writeFileSync(KEPT_INVENTORY, doc); console.log(`rule-inventory: wrote ${path.relative(process.cwd(), KEPT_INVENTORY)}`); }
  else console.log(doc);
}
