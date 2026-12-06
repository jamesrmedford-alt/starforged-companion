/**
 * FIX08.2 · SHEET-MISS-RECOMMIT-OFFER-BY-NAME-NOT-GATED-ID — fifteenth bug audit probe
 * (INCOMPLETE-FIX of SHEET-MISS-RECOMMIT-CLOSED-VOW)
 *
 * Scenario: the roller holds two vows named "Find Chen": the first in
 * actor.items is completed, the second is open. She misses Fulfill Your Vow
 * on the sheet. The gate is asked of the open vow (rollerVowEntry prefers an
 * open one) and passes.
 *
 * Correct: the recommit offer card names the vow the gate was asked of, by id
 *   (the open one), so its press recommits the open vow.
 * Today:   offerSheetMissRecommit is given no itemId and takes the first
 *   exact-name Item, the completed one; the card carries that id and its press
 *   is refused ("already fulfilled — nothing recommitted").
 *
 * Real path: registerNativeFulfilConsequenceHook -> gatePress ->
 *   payNativeProgressRoll -> offerSheetMissRecommit -> postVowRecommitOfferCard.
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { simulateTable, USERS, MODULE_ID } from "../../helpers/multiClient.js";
import { scriptClaude } from "../../helpers/faults.js";
import { CampaignStateSchema } from "../../../src/schemas.js";

let table;

function nativeProgressCard({ source, value, dice }) {
  const roll = { preRollOptions: { progress: { source, value }, actorId: "pc-kira" }, rawChallengeDiceValues: dice };
  const json = JSON.stringify(roll).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  return `<article class='ironsworn-roll' data-ironswornroll='${json}'><h3>Progress Roll: ${source}</h3></article>`;
}
async function rollOnSheet(source, { value, dice }) {
  await table.client("pl-1").run(() => globalThis.ChatMessage.create({
    content: nativeProgressCard({ source, value, dice }),
    speaker: { actor: "pc-kira", alias: "Kira" },
    rolls:   [{ formula: "{d10,d10}", total: 0 }],
  }));
  await table.settle(); await table.drain();
}
function vowItem(id, name, completed) {
  const item = {
    id, type: "progress", name, flags: { [MODULE_ID]: { vowId: id } },
    system: { subtype: "vow", rank: "dangerous", current: 32, completed },
    async update(changes) {
      for (const [k, v] of Object.entries(changes)) {
        const parts = k.split("."); let t = item;
        for (const p of parts.slice(0, -1)) t = (t[p] ??= {});
        t[parts.at(-1)] = v;
      }
      return item;
    },
    async setFlag(scope, key, value) { (item.flags[scope] ??= {})[key] = value; return item; },
  };
  return item;
}

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());

let closed, open;
beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: "s1", sessionNumber: 1,
      currentSceneId: "sc", sceneTruths: [], clocks: [], connectionIds: [] },
  } } });
  await table.setClaudeKey("gm-1", "sk-ant-test");
  closed = vowItem("vow-old", "Find Chen", true);
  open   = vowItem("vow-new", "Find Chen", false);
  table.addActor({ id: "pc-kira", name: "Kira", ownership: { "pl-1": 3 }, hasPlayerOwner: true,
    system: { momentum: { value: 0 } }, items: { contents: [closed, open] } });
  scriptClaude(table, { fallback: () => 'The moment passes.\n```json\n{"newTruths":[],"stateChanges":[]}\n```' });
});

describe("sheet miss recommit offer names the vow the gate was asked of", () => {
  it("control: with the closed vow named differently, the open vow's miss offers a recommit carrying its id", async () => {
    closed.name = "Old Oath";
    await rollOnSheet("Find Chen", { value: 1, dice: [9, 10] });
    const cards = table.cards(f => f.vowRecommitOfferCard);
    expect(cards).toHaveLength(1);
    expect(cards[0].flags[MODULE_ID].itemId).toBe("vow-new");
  }, 30_000);

  it("two same-named vows, first completed: the offer carries the open vow's id", async () => {
    await rollOnSheet("Find Chen", { value: 1, dice: [9, 10] });
    const cards = table.cards(f => f.vowRecommitOfferCard);
    expect(cards).toHaveLength(1);
    expect(cards[0].flags[MODULE_ID].itemId).toBe("vow-new");
  }, 30_000);
});
