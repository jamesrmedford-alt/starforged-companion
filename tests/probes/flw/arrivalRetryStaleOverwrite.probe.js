/**
 * FLW08.1 · ARRIVAL-RETRY-STALE-OVERWRITE-NO-RECORD — fifteenth bug audit probe
 *
 * Scenario: a Set a Course hit arrives at Bleakhold, but the move's campaignState
 * write is refused; the GMs' failure card carries an `arrival` step. The crew then
 * moves on (the current place is now Station B). The GM presses Retry on the old card.
 *
 * Correct: the Retry does not revert the crew to the place they have left (the arrival
 * is superseded); and when it does apply an arrival (nobody has moved since), it logs
 * `place.arrived` on the session record as every other arrival writer does.
 * Today:   runPayoffStep's "arrival" case writes currentLocationId = Bleakhold over
 *          whatever is stored, and never calls recordPlaceArrival.
 *
 * Real path: postPayoffFailureCard, the card's "Retry these steps" button,
 * retryPayoffSteps -> runPayoffStep (src/index.js), onRecordWritten (src/record/store.js).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { simulateTable, USERS, MODULE_ID } from "../../helpers/multiClient.js";
import { scriptClaude } from "../../helpers/faults.js";
import { CampaignStateSchema } from "../../../src/schemas.js";

const RETRY = '[data-action="sf-payoff-retry"]';
const ARRIVAL = { step: "arrival", locationId: "actor-bleak", locationType: "settlement", name: "Bleakhold" };

let table, gm, postPayoffFailureCard;
const world     = () => table.world.campaignState();
const failCards = () => table.cards(f => f.payoffFailureCard);

function place(id, name) {
  table.addActor({ id, name, type: "location",
    system: { subtype: "settlement", klass: "orbital" },
    flags: { [MODULE_ID]: { entityType: "settlement", settlement: { _id: `rec-${id}`, name, sectorId: "sec-1" } } } });
}

async function arrivalRefused() {
  await gm.run(() => postPayoffFailureCard({ source: "persist", actorId: "pc-kira", failures: [{ ...ARRIVAL, reason: "refused" }] }));
  await table.settle(); await table.drain();
  return failCards().at(-1);
}

async function retryRecorded(card) {
  const { onRecordWritten } = await gm.import("../../src/record/store.js");
  const events = [];
  const stop = onRecordWritten((_s, written) => events.push(...written));
  try {
    await gm.click(card._id, RETRY);
    await table.settle(); await table.drain();
  } finally { stop(); }
  return events;
}

beforeAll(async () => {
  table = await simulateTable({ users: [USERS.GM, USERS.P1] });
  gm = table.client("gm-1");
  ({ postPayoffFailureCard } = await gm.import("../../src/index.js"));
}, 30_000);
afterAll(() => table?.teardown());

async function boot(currentLocationId, currentLocationType) {
  await table.reset({ world: { settings: {
    chronicleAutoEntry: false, narratorSessionSummary: false,
    campaignState: { ...CampaignStateSchema, sessionActive: true, currentSessionId: "arr-s1", sessionNumber: 1,
      currentSceneId: null, sceneTruths: [], currentLocationId, currentLocationType },
  } } });
  scriptClaude(table, { fallback: () => "The crew settles in." });
  table.addActor({ id: "pc-kira", name: "Kira", ownership: { "pl-1": 3 } });
  place("actor-bleak", "Bleakhold");
  place("actor-station-b", "Station B");
}

describe("FLW08.1 — the Retry of a refused arrival", () => {
  beforeEach(() => boot(null, null));

  it("does not revert the crew to the place they have since left", async () => {
    // The crew has moved on (!at, or a later Set a Course) before the GM presses Retry.
    await boot("actor-station-b", "settlement");
    const card = await arrivalRefused();
    expect(world().currentLocationId, "setup: crew at Station B").toBe("actor-station-b");

    await gm.click(card._id, RETRY);
    await table.settle(); await table.drain();

    expect(world().currentLocationId).toBe("actor-station-b");
  }, 30_000);

  it("logs the arrival on the session record when the Retry applies it", async () => {
    const card = await arrivalRefused();

    const events = await retryRecorded(card);

    expect(world().currentLocationId, "setup: arrival applied").toBe("actor-bleak");
    expect(events.filter(e => e.k === "place.arrived")).toEqual([
      expect.objectContaining({ ref: expect.objectContaining({ place: "actor-bleak" }) }),
    ]);
  }, 30_000);

  it("control: with the crew nowhere yet, the Retry sets the current place", async () => {
    const card = await arrivalRefused();
    await gm.click(card._id, RETRY);
    await table.settle(); await table.drain();
    expect(world()).toMatchObject({ currentLocationId: "actor-bleak", currentLocationType: "settlement" });
  }, 30_000);
});
