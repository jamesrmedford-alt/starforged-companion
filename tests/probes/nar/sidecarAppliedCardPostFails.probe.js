/**
 * NAR02.3 · SIDECAR-APPLIED-CARD-POST-FAILS — fifteenth bug audit probe
 *
 * Scenario: a move's narration comes back with prose and a fact block (a new
 * truth, a state change, a scene frame, a threat). applyNarratorSidecar files
 * all of it under the narration's id; then postNarrationCard's
 * ChatMessage.create is refused (a permission or socket failure).
 *
 * Correct: nothing of a narration nobody read stays filed (as the empty-reply
 * exit, issue #362 AC39, already holds), or the card that does post carries the
 * narrationId so the X-Card can retract it.
 * Today:   the apply ran before the post; the catch posts a fallback card with
 * no narrationId and the truth, state change and frame stay live, stamped with
 * an id no card carries. The X-Card cannot take them back.
 *
 * Real path: narrateResolution (src/narration/narrator.js) -> applyNarratorSidecar
 * -> postNarrationCard (throws) -> catch -> postFallbackCard.
 */

/* global expectConsoleError */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import {
  MODULE_ID, NARRATION_MODEL, resetSkeletonTable, gmOf, narrateMoveOn, moveResolution, playXCard, patSpeaks,
} from '../../helpers/skeletonTable.js';
import { failWrites } from '../../helpers/faults.js';

const FACT_BLOCK = '```json\n' + JSON.stringify({
  newTruths:    [{ subject: 'the dockmaster', fact: 'Is dead, shot by the escort' }],
  stateChanges: [{ subject: 'cargo bay', attribute: 'door', value: 'welded shut' }],
  sceneFrame:   { location: 'the cargo bay', present: ['Kira'], situation: 'Kira stands over the dockmaster\'s body' },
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
const isNarrationCardPost = (w) => w.kind === 'message.create' && w.data?.flags?.[MODULE_ID]?.narrationCard === true;

describe('a narration card that fails to post leaves nothing of its fact block filed', () => {
  it('control: the card posts, the truth carries its narrationId, and the X-Card retracts it', async () => {
    await patSpeaks(table);
    table.script.when(isNarration, `The dockmaster folds over the rail and does not get up.\n${FACT_BLOCK}`);
    await narrateMoveOn(table, moveResolution());
    const card = table.cards(f => f.narratorCard === true && f.narrationId && !f.narrationFallback).at(-1);
    const id = card?.flags?.[MODULE_ID]?.narrationId;
    expect(id).toBeTruthy();
    expect(liveTruths().find(t => t.fact === 'Is dead, shot by the escort')?.narrationId).toBe(id);
    await playXCard(table);
    expect(liveTruths().map(t => t.fact)).not.toContain('Is dead, shot by the escort');
  }, 40_000);

  it('the narration card post is refused: no truth, state value or frame of it stays filed', async () => {
    await patSpeaks(table);
    table.script.when(isNarration, `The dockmaster folds over the rail and does not get up.\n${FACT_BLOCK}`);
    expectConsoleError(/narrateResolution failed/);
    const refused = failWrites(table, isNarrationCardPost, { times: 1 });
    await narrateMoveOn(table, moveResolution());
    expect(refused.refused, 'the narration card post was refused').toBe(1);

    // The table read no narration (a fallback card, no narrationId).
    expect(table.cards(f => f.narratorCard === true && f.narrationId && !f.narrationFallback)).toEqual([]);

    expect(liveTruths().map(t => t.fact), 'no truth from prose nobody read').not.toContain('Is dead, shot by the escort');
    expect(stored().sceneState?.bySubject?.['cargo bay'] ?? []).toEqual([]);
    expect(stored().sceneFrame?.location).not.toBe('the cargo bay');
  }, 40_000);
});
