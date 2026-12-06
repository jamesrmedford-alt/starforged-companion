/**
 * FLW29.2 · HELD-FORCED-MOVE-LINE-RECORDED-TWICE — fifteenth bug audit probe
 *
 * Scenario: Ren's move is being narrated (the move lock held). The GM presses
 * Kira's "Which fight?" card button; its forced move (deferWhileBusy) meets
 * the lock and is held. The lock frees and the drain hands it back to the
 * pipeline.
 *
 * Correct: the one press is one `line` event on the session record.
 * Today:   onMessage calls recordLine before claiming the lock, then the held
 *   move re-enters onMessage and records the same message id again: two
 *   `line` events with ref.line === the message id.
 *
 * Real path: index.js registerChatHook onMessage -> recordLine ->
 *   claimPendingMoveLock busy -> deferForcedMove -> drainDeferredForcedMoves
 *   -> onMessage again.
 */

/* global silenceConsoleErrors, structuredClone */
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

const control = vi.hoisted(() => ({ dice: [] }));
vi.mock("../../../src/pacing/router.js", async (original) => ({
  ...(await original()), routePacedInput: vi.fn(async () => ({ runMove: true, decision: "MOVE", suggestedMove: null })),
}));
vi.mock("../../../src/moves/interpreter.js", async (original) => ({
  ...(await original()), interpretMove: vi.fn(async (text, { expectedMoveSlug } = {}) => ({
    moveId: expectedMoveSlug ?? "face_danger", moveName: "Face Danger", statUsed: "iron", adds: 0,
    rationale: "test", mischiefApplied: false, playerNarration: text, inputMethod: "chat",
  })),
}));
vi.mock("../../../src/moves/abilityScanner.js", async (original) => ({
  ...(await original()), scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock("../../../src/ui/settingsPanel.js", async (original) => ({
  ...(await original()), confirmInterpretation: vi.fn(async () => true),
}));
vi.mock("../../../src/moves/resolver.js", async (original) => {
  const real = await original();
  return { ...real, resolveMove: vi.fn((...args) => {
    const rng = vi.spyOn(Math, "random");
    for (const value of control.dice) rng.mockReturnValueOnce(value);
    try { return real.resolveMove(...args); } finally { rng.mockRestore(); }
  }) };
});

import { simulateTable, USERS, MODULE_ID } from "../../helpers/multiClient.js";
import { withLiveDocuments } from "../../helpers/liveDocuments.js";
import { JOURNAL_NAMES } from "../../../src/world/worldJournal.js";
import { deferred } from "../../helpers/faults.js";
import { CampaignStateSchema } from "../../../src/schemas.js";

const NARRATION_MODEL = "claude-sonnet-5-5";
const REPLY = 'The hull groans and holds.\n```json\n{"newTruths":[],"stateChanges":[]}\n```';
const STRONG_ACTION = [0.0, 0.15, 0.99];   // challenge 1, 2; action die 6

function makeTracksJournal(tracks = []) {
  const store = { [`${MODULE_ID}.tracks`]: structuredClone(tracks) };
  return {
    id: "tracks-journal", name: "Starforged Progress Tracks",
    getFlag: (mod, key) => store[`${mod}.${key}`],
    setFlag: async (mod, key, value) => { store[`${mod}.${key}`] = structuredClone(value); },
  };
}

let table;
const world = () => table.world.campaignState();
const gm = () => table.client("gm-1");
const moveCardsOf = (actorId) => table.cards(f => f.moveResolution && f.actorId === actorId);

/** Ren's Face Danger, held at its narration: the lock stays claimed until `release()`. */
async function renMovesAndIsNarrated() {
  const held = deferred();
  table.claude.respond((call) => (call.model === NARRATION_MODEL ? held.promise : REPLY));
  control.dice = STRONG_ACTION;
  await table.client("pl-2").chat("Ren braces against the hull and pushes through the breach.", { speaker: { actor: "pc-ren", alias: "Ren" } });
  await table.settle();
  expect(world()).toMatchObject({ pendingMove: true, pendingMoveBy: "gm-1" });
  return async () => {
    held.resolve(REPLY);
    await table.settle(); await table.drain();
    expect(world().pendingMove).toBe(false);
  };
}

async function postPacedCard() {
  const msg = await gm().run(() => globalThis.ChatMessage.create({
    content: `<div class="sf-narration-card sf-narration-card--paced"><div class="sf-narration-prose">The hatch hisses.</div>`
      + `<div class="sf-paced-actions"><button type="button" class="sf-paced-roll-btn" data-action="sf-paced-roll">Roll Face Danger</button></div></div>`,
    flags: { [MODULE_ID]: {
      narratorCard: true, narrationCard: true, pacedNarrative: true, narrationText: "The hatch hisses.",
      playerText: "Kira forces the hatch and dives through.", playerName: "Kira", actorId: "pc-kira",
      suggestedMove: "face_danger", sessionId: "pr-s1",
    } },
  }));
  await table.settle();
  return msg.id;
}

async function postWhichFightCard() {
  const msg = await gm().run(() => globalThis.ChatMessage.create({
    content: `<div class="sf-ptp-card"><strong>Take Decisive Action — which fight?</strong><div class="sf-milestone-suggest-row">`
      + `<button type="button" class="sf-followup-btn" data-action="sf-which-fight" data-track-id="fight-1">⚔ Corsairs</button>`
      + `<button type="button" class="sf-followup-btn" data-action="sf-which-fight" data-track-id="fight-2">⚔ Drones</button></div></div>`,
    flags: { [MODULE_ID]: {
      whichFightCard: true, moveId: "take_decisive_action", narration: "Kira takes decisive action.", actorId: "pc-kira",
      fights: [{ id: "fight-1", label: "Corsairs" }, { id: "fight-2", label: "Drones" }],
    } },
  }));
  await table.settle();
  return msg.id;
}

async function resetWorld({ sessionActive = true } = {}) {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: { ...CampaignStateSchema, sessionActive, currentSessionId: "pr-s1", sessionNumber: 1,
      lastSessionTimestamp: new Date().toISOString(), currentSceneId: "pr-scene", sceneTruths: [], clocks: [] },
  } } });
  await table.setClaudeKey("gm-1", "sk-ant-test");
  table.addActor({ id: "pc-kira", name: "Kira", ownership: { "pl-1": 3 } });
  table.addActor({ id: "pc-ren",  name: "Ren",  ownership: { "pl-2": 3 } });
  table.journal._set(makeTracksJournal([
    { id: "fight-1", label: "Corsairs", type: "combat", rank: "dangerous", ticks: 24, completed: false, combatState: "in_control", positions: { "pc-kira": "in_control" } },
    { id: "fight-2", label: "Drones",   type: "combat", rank: "dangerous", ticks: 8,  completed: false, combatState: "in_control", positions: {} },
  ]));
  silenceConsoleErrors();
}


function storedLines() {
  const page = table.journal.contents.find(j => j.name === JOURNAL_NAMES.sessionLog)?.pages.contents
    .find(p => p.flags?.[MODULE_ID]?.sessionRecord?.sessionId === "pr-s1" || p.flags?.[MODULE_ID]?.sessionLogPage?.sessionId === "pr-s1");
  return Object.values(page?.flags?.[MODULE_ID]?.sessionRecord?.events ?? {}).filter(e => e.k === "line");
}
async function recorded() {
  const rec = await gm().import("../../src/record/record.js");
  await gm().run(() => rec.recordSettled());
  await table.settle();
}

beforeAll(async () => { table = withLiveDocuments(await simulateTable({ users: [USERS.GM, USERS.P1, USERS.P2] })); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { await resetWorld(); });

describe("FLW29.2 a held forced move's line is on the record once", () => {
  it("control: a which-fight pick with the lock free records one line for its message", async () => {
    const cardId = await postWhichFightCard();
    control.dice = STRONG_ACTION;
    table.claude.respond(() => REPLY);
    gm().click(cardId, '[data-action="sf-which-fight"][data-track-id="fight-1"]');
    await table.settle(); await table.drain();
    await recorded();
    const lines = storedLines();
    expect(lines.length).toBeGreaterThanOrEqual(1);
    const ids = lines.map(e => e.ref?.line);
    for (const id of new Set(ids)) expect(ids.filter(x => x === id)).toHaveLength(1);
  }, 30_000);

  it("a which-fight pick held at the lock and replayed is one line event, not two", async () => {
    const release = await renMovesAndIsNarrated();
    const cardId = await postWhichFightCard();
    control.dice = STRONG_ACTION;
    gm().click(cardId, '[data-action="sf-which-fight"][data-track-id="fight-1"]');
    await table.settle();
    expect(gm().notifications.some(n => /already being resolved/.test(n.message)), "the lock met it").toBe(true);
    await release();
    await table.settle(); await table.drain();
    expect(moveCardsOf("pc-kira"), "the held move ran").toHaveLength(1);
    await recorded();
    const ids = storedLines().map(e => e.ref?.line);
    const pressMessageId = ids.find(id => ids.filter(x => x === id).length >= 1 && id !== undefined && !/^$/.test(id) && table.world.message(id)?.flags?.[MODULE_ID]?.forcedMoveTargetId === "fight-1");
    expect(pressMessageId, "the press's line is recorded").toBeTruthy();
    expect(ids.filter(x => x === pressMessageId)).toHaveLength(1);
  }, 30_000);
});
