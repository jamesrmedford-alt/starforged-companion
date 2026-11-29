/**
 * STARFORGED COMPANION
 * tests/unit/sheetRollAsksTheGate.test.js
 *
 * Overhaul 4, "moves as contracts" (design §6.2): a vow's or a bond's
 * progress roll made on the system's own sheet has happened — the module's
 * payoff for it (index.js registerNativeFulfilConsequenceHook →
 * payNativeProgressRoll) asks the move gate first. A Forge a Bond on a bond
 * the sheet holds forged already pays nothing, and the GMs are whispered why
 * (it was a debug line). A Fulfill Your Vow is asked of the vow it rolled, by
 * its id: a vow ticked complete by hand before its roll is paid by a hit, once
 * (issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL); a forsaken or paid one is not.
 * On the multi-client harness: the canonical GM pays, once.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { simulateTable, USERS, MODULE_ID } from "../helpers/multiClient.js";
import { scriptClaude } from "../helpers/faults.js";
import { CampaignStateSchema } from "../../src/schemas.js";

let table, vow, bondItem;
const notices = () => table.cards(f => f.cannotMake);
const sheet   = (actorId) => table.actors.get(actorId);
const quests  = () => table.world.campaignState().legacyTracks?.quests?.ticks ?? 0;

/** The vendor's progress-roll card: JSON HTML-escaped inside a single-quoted attribute. */
function nativeProgressCard({ source, value, dice }) {
  const roll = { preRollOptions: { progress: { source, value }, actorId: "pc-kira" }, rawChallengeDiceValues: dice };
  const json = JSON.stringify(roll).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  return `<article class='ironsworn-roll' data-ironswornroll='${json}'><h3>Progress Roll: ${source}</h3></article>`;
}

/** Kira's player rolls `source` on the sheet. */
async function rollOnSheet(source, { value, dice }) {
  await table.client("pl-1").run(() => globalThis.ChatMessage.create({
    content: nativeProgressCard({ source, value, dice }),
    speaker: { actor: "pc-kira", alias: "Kira" },
    rolls:   [{ formula: "{d10,d10}", total: 0 }],
  }));
  await table.settle(); await table.drain();
}

function progressItem(id, name, subtype, current, itemFlags = {}) {
  const item = {
    id, type: "progress", name, flags: itemFlags,
    system: { subtype, rank: "dangerous", current, completed: false },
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

beforeEach(async () => {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: "sg-s1", sessionNumber: 1,
      currentSceneId: "sg-scene", sceneTruths: [], clocks: [], connectionIds: ["npc-sable"] },
  } } });
  await table.setClaudeKey("gm-1", "sk-ant-test");
  vow      = progressItem("vow-kira", "Find Chen", "vow", 32, { [MODULE_ID]: { vowId: "vow-kira" } });
  bondItem = progressItem("bond-sable", "Sable", "bond", 32, { [MODULE_ID]: { connectionId: "conn-sable" } });
  table.addActor({ id: "pc-kira", name: "Kira", ownership: { "pl-1": 3 }, hasPlayerOwner: true,
    system: { momentum: { value: 0 } }, items: { contents: [vow, bondItem] } });
  table.addActor({ id: "npc-sable", name: "Sable", type: "character", flags: { [MODULE_ID]: {
    entityType: "connection", connection: {
      _id: "conn-sable", name: "Sable", rank: "dangerous", relationshipTicks: 32, bonded: false, active: true, history: [],
    } } } });
  scriptClaude(table, { fallback: () => 'The moment passes.\n```json\n{"newTruths":[],"stateChanges":[]}\n```' });
  silenceConsoleErrors();
});

describe("a progress roll on the sheet: its payoff asks the move gate", () => {
  it("control: a Forge a Bond hit on a bond not yet forged forges it", async () => {
    await rollOnSheet("Sable", { value: 8, dice: [1, 2] });
    expect(sheet("npc-sable").flags[MODULE_ID].connection.bonded).toBe(true);
    expect(notices()).toEqual([]);
  }, 30_000);

  it("a Forge a Bond on a bond the sheet holds forged already: no payoff, the GMs told why", async () => {
    bondItem.system.completed = true;
    await rollOnSheet("Sable", { value: 8, dice: [1, 2] });
    expect(sheet("npc-sable").flags[MODULE_ID].connection.bonded).toBe(false);
    expect(notices()).toHaveLength(1);
    const [notice] = notices();
    expect(notice.flags[MODULE_ID].cannotMake).toMatchObject({ moveId: "forge_a_bond", code: "not-bonded", hard: true });
    expect(notice.content).toContain("No payoff");
    expect(notice.whisper).toEqual(["gm-1"]);
  }, 30_000);

  // Issue #407 NATIVE-VOW-TICKED-BEFORE-FULFIL — the maintainer's decision
  // (2026-11-29): a vow ticked complete on the sheet by hand before its
  // Fulfill Your Vow roll, not yet paid and not forsaken, is paid when that
  // roll comes. The gate was asked of no vow: with no other vow open the
  // payoff was refused ("no open vow"), and the GMs whispered "No payoff".
  it("a vow ticked complete by hand before its roll, no other vow open: the hit pays it, once", async () => {
    vow.system.completed = true;
    await rollOnSheet("Find Chen", { value: 8, dice: [1, 2] });
    expect(notices(), "no refusal").toEqual([]);
    expect(vow.flags[MODULE_ID].fulfilPaid).toBe(true);
    expect(quests(), "the quests legacy is marked").toBeGreaterThan(0);
  }, 30_000);

  it("…and a second roll of it is told it is fulfilled: no second payoff", async () => {
    vow.system.completed = true;
    await rollOnSheet("Find Chen", { value: 8, dice: [1, 2] });
    const paid = quests();
    await rollOnSheet("Find Chen", { value: 8, dice: [1, 2] });
    const told = notices();
    expect(told).toHaveLength(1);
    expect(told[0].flags[MODULE_ID].cannotMake).toMatchObject({ moveId: "fulfill_your_vow", code: "open-vow", why: '"Find Chen" is fulfilled' });
    expect(told[0].content).toContain("No payoff");
    expect(quests()).toBe(paid);
  }, 30_000);

  it("a forsaken vow rolled on the sheet while another vow is open pays nothing — the GMs told it was forsaken", async () => {
    vow.system.completed = true;
    vow.flags[MODULE_ID].forsaken = true;
    sheet("pc-kira").items.contents.push(progressItem("vow-ship", "Guard the Ship", "vow", 8, { [MODULE_ID]: { vowId: "vow-ship" } }));
    await rollOnSheet("Find Chen", { value: 8, dice: [1, 2] });
    const told = notices();
    expect(told).toHaveLength(1);
    expect(told[0].flags[MODULE_ID].cannotMake).toMatchObject({ moveId: "fulfill_your_vow", code: "open-vow", why: '"Find Chen" was forsaken' });
    expect(vow.flags[MODULE_ID].fulfilPaid).toBeUndefined();
    expect(quests()).toBe(0);
  }, 30_000);

  it("a miss on a vow ticked by hand, another vow open: no recommit offered — its press refuses a closed vow", async () => {
    vow.system.completed = true;
    sheet("pc-kira").items.contents.push(progressItem("vow-ship", "Guard the Ship", "vow", 8, { [MODULE_ID]: { vowId: "vow-ship" } }));
    await rollOnSheet("Find Chen", { value: 1, dice: [9, 10] });
    expect(table.cards(f => f.vowRecommitOfferCard)).toEqual([]);
    expect(notices().map(n => n.flags[MODULE_ID].cannotMake.why)).toEqual(['"Find Chen" is fulfilled']);
  }, 30_000);

  it("control: an open vow's miss still offers the recommit, and its hit pays it", async () => {
    await rollOnSheet("Find Chen", { value: 1, dice: [9, 10] });
    expect(table.cards(f => f.vowRecommitOfferCard)).toHaveLength(1);
    await rollOnSheet("Find Chen", { value: 8, dice: [1, 2] });
    expect(vow.flags[MODULE_ID].fulfilPaid).toBe(true);
    expect(notices()).toEqual([]);
  }, 30_000);
});
