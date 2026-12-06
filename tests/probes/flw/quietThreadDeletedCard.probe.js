/**
 * FLW25.2 · QUIET-THREAD-READS-LIVE-CHAT-ONLY — fifteenth bug audit probe
 *
 * Scenario: a hidden plan whose clue was shown by the newest narration card
 * (its `revealedBy` mark) is not quiet: no scene has begun since. The GM
 * deletes that card (to re-roll the beat). Older cards of three scenes remain.
 *
 * Correct: the plan still came up in the scene that card began; the deleted
 *   card still counts (as it does for the beat shape and the X-Card pick,
 *   which read chatAsItWas), so no thread is "gone quiet" on the next beat.
 * Today:   narrationCardTimes reads game.messages only; the mark's card is
 *   gone, so quietestPlan falls back to the plan's creation time and counts
 *   the three older scenes as quiet: the next move is told A THREAD GONE QUIET
 *   for a plan that was just in play.
 *
 * Real path: narrateResolution -> buildNarratorExtras -> narrationCardTimes
 *   -> quietestPlan; the deleteChatMessage hook (registerDeletedChatHook).
 */
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { simulateTable, USERS } from '../../helpers/multiClient.js';
import { resetSkeletonTable, gmOf, narrationCallsOf, narrateMoveOn, moveResolution, onGm, plansOf, MODULE_ID } from '../../helpers/skeletonTable.js';

describe('FLW25.2 — a thread that just came up, whose card the GM deleted', () => {
  let table; let restore;
  beforeAll(async () => { table = await simulateTable({ users: [USERS.GM, USERS.P1] }); }, 30_000);
  afterAll(() => table?.teardown());
  beforeEach(async () => { restore = await resetSkeletonTable(table); });
  afterEach(() => restore?.());

  async function setup(deleteLast) {
    const narrator = await gmOf(table).import('../../src/narration/narrator.js');
    await gmOf(table).run(() => { narrator._resetDeletedMessagesForTests(); narrator.registerDeletedChatHook(); });
    const secrets = await gmOf(table).import('../../src/world/secrets.js');
    await onGm(table, () => secrets.createSkeleton({
      kind: 'npcAgenda', subject: { type: 'npc', id: 'npc-voice', name: 'the voice on the comm' },
      truth: 'A broker of the raids, speaking from the Spire.', wants: 'To keep the lanes his',
      clues: [{ text: 'the voice knows the berth number' }, { text: 'the voice names a price' }], escalation: [{ text: 'it calls again' }],
      sceneId: 'sc-old', sessionId: 's-1',
    }));
    const now = Date.now() + 60_000;
    const scenes = ['sc-a', 'sc-b', 'sc-c', 'sc-d'];
    const msgs = [];
    for (const [i, sceneId] of scenes.entries()) {
      msgs.push(await onGm(table, () => ChatMessage.create({ content: `<p>Narration ${i}.</p>`, timestamp: now + 1000 * (i + 1),
        flags: { [MODULE_ID]: { narrationId: `nar-q${i}`, sceneId } } })));
    }
    // The newest narration showed the plan's first clue.
    await onGm(table, () => {
      const rec = plansOf(table)[0];
      rec.clues[0].revealed = true; rec.clues[0].revealedBy = 'nar-q3';
    });
    if (deleteLast) await onGm(table, async () => { await msgs[3].delete(); });
    return msgs;
  }

  it('control: the clue shown by the newest (live) card, the plan is not quiet', async () => {
    await setup(false);
    expect(plansOf(table)[0].clues[0].revealedBy, 'mark stored (setup)').toBe('nar-q3');
    await narrateMoveOn(table, moveResolution());
    expect(narrationCallsOf(table).at(-1)?.system ?? '').not.toContain('A THREAD GONE QUIET');
  }, 60_000);

  it('the GM deleted that newest card: the plan is still not quiet', async () => {
    await setup(true);
    expect(gmOf(table).run(() => game.messages.contents.some(m => m.flags?.[MODULE_ID]?.narrationId === 'nar-q3')), 'deleted (setup)').toBe(false);
    await narrateMoveOn(table, moveResolution());
    expect(narrationCallsOf(table).at(-1)?.system ?? '').not.toContain('A THREAD GONE QUIET');
  }, 60_000);
});
