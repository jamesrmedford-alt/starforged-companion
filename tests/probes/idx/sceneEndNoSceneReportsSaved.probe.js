/**
 * IDX03.1 · SCENE-END-NO-SCENE-REPORTS-SAVED — fifteenth bug audit probe
 *
 * Scenario: no scene is open (campaignState.currentSceneId is null). The GM
 * types `!scene end`.
 *
 * Correct: nothing ended, so the card must not claim "Scene ended"; it says
 *   there is no open scene.
 * Today:   priorSceneId is null, so `saved = !(null && ...)` is true; the
 *   card reads "Scene ended — migrated 0 entity truths, archived 0 lore
 *   entries." and the scene_ended snapshot event and the forced summary
 *   refresh fire as if a scene had closed.
 *
 * Real path: chat `!scene end` -> handleSceneCommand (src/index.js) ->
 *   endScene (src/factContinuity/sceneLifecycle.js).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { simulateTable, USERS, MODULE_ID } from '../../helpers/multiClient.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

let table;
const baseState = () => ({ ...CampaignStateSchema, sessionActive: true, currentSessionId: 'sess-1', sessionNumber: 1 });
const sceneCard = () => table.cards(f => f.sceneCommand).at(-1);

beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
afterAll(() => table?.teardown());
beforeEach(async () => { await table.reset({ world: { settings: { campaignState: baseState() } } }); });

describe('IDX03.1 !scene end with no open scene', () => {
  it('does not claim a scene ended when none was open', async () => {
    expect(table.world.campaignState().currentSceneId ?? null).toBeNull();
    await table.client('gm-1').chat('!scene end');
    await table.settle();
    expect(sceneCard()?.content ?? '').not.toMatch(/Scene ended/i);
  }, 30_000);

  it('control: !scene start then !scene end reports the end', async () => {
    await table.client('gm-1').chat('!scene start');
    await table.settle();
    await table.client('gm-1').chat('!scene end');
    await table.settle();
    expect(sceneCard().content).toMatch(/Scene ended — migrated/);
    expect(MODULE_ID).toBeTruthy();
  }, 30_000);
});
