/**
 * FLW16.2 · SIDECAR-APPLIED-THEN-CARD-FAILS-LEAVES-ORPHAN-IDS — fifteenth bug audit probe
 *
 * Scenario: a move resolves and the narrator replies with prose plus a fact
 * block (a new truth, a scene frame). applyNarratorSidecar files the truth
 * under the narration's narrationId; then the narration card's
 * ChatMessage.create is refused by the world (server error). The catch posts
 * the "narration unavailable" fallback card.
 *
 * Correct: the same rule as AC39 (emptyReplyFactBlockNotRecorded) — a
 *   narration the table never saw records nothing: no truth is stamped with
 *   an id that no card carries, so no later narration is told it as
 *   established and an X-Card is not asked to retract what it cannot reach.
 * Today:   the truth stays in sceneTruths stamped with a narrationId, while
 *   the only card posted is the fallback, which carries no narrationId.
 *
 * Real path: narrateResolution (narrator.js) -> applyNarratorSidecar,
 *   postNarrationCard (ChatMessage.create), catch -> postFallbackCard.
 */

/* global expectConsoleError */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { failWrites } from '../../helpers/faults.js';
import {
  MODULE_ID, NARRATION_MODEL, resetSkeletonTable, gmOf, narrateMoveOn, moveResolution, patSpeaks,
} from '../../helpers/skeletonTable.js';

const FACT_BLOCK = '```json\n' + JSON.stringify({
  newTruths: [{ subject: 'the dockmaster', fact: 'Is dead, shot by the escort' }],
}) + '\n```';

let table;
let restore;
beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { restore = await resetSkeletonTable(table); });
afterEach(() => restore?.());

const stored = () => gmOf(table).run(() => game.settings.get(MODULE_ID, 'campaignState'));
const liveTruths = () => (stored().sceneTruths ?? []).filter(t => !t.retracted);
const isNarration = (call) => call.model === NARRATION_MODEL;
const isNarratorCard = (w) => w.kind === 'message.create' && w.data?.flags?.[MODULE_ID]?.narratorCard === true
  && !w.data.flags[MODULE_ID].narrationFallback;

describe('FLW16.2 — a narration card that fails to post leaves no truth under its id', () => {
  it('control: when the card posts, the truth carries the card\'s narrationId', async () => {
    await patSpeaks(table);
    table.script.when(isNarration, `The dockmaster folds over the rail.\n${FACT_BLOCK}`);
    await narrateMoveOn(table, moveResolution());
    const card = table.cards(f => f.narratorCard === true && f.narrationId && !f.narrationFallback).at(-1);
    const id = card?.flags?.[MODULE_ID]?.narrationId;
    expect(id).toBeTruthy();
    expect(liveTruths().find(t => t.fact === 'Is dead, shot by the escort')?.narrationId).toBe(id);
  }, 40_000);

  it('the narration card is refused: no truth is filed under an id no card carries', async () => {
    expectConsoleError(/narrateResolution failed/);
    await patSpeaks(table);
    table.script.when(isNarration, `The dockmaster folds over the rail.\n${FACT_BLOCK}`);
    const refused = failWrites(table, isNarratorCard, { times: 1 });
    await narrateMoveOn(table, moveResolution());
    await table.settle(); await table.drain();

    expect(refused.refused).toBe(1);
    expect(table.cards(f => f.narratorCard === true && f.narrationId && !f.narrationFallback)).toEqual([]);
    expect(table.cards(f => f.narrationFallback === true)).toHaveLength(1);
    expect(liveTruths().map(t => t.fact), 'a truth from a narration nobody read').not.toContain('Is dead, shot by the escort');
  }, 40_000);
});
