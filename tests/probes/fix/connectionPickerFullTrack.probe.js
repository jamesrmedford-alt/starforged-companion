/* global makeTestActor */
/**
 * FIX08.1 · CONNECTION-PICKER-OFFERS-FULL-TRACK — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #407 BUTTON-OFFERED-THEN-REFUSED)
 *
 * Scenario: the PC has two active, un-bonded connections: Kira with a full
 * relationship track (40 ticks) and Sable at 8. A card posts the Develop Your
 * Relationship connection picker (postConnectionPickerCard(null, "develop")).
 *
 * Correct: the picker offers only what the move gate lets through
 *   (decisions.md "A card offers only what its press can make"): Sable, not
 *   Kira — Develop Your Relationship's ROOM_ON_RELATIONSHIP refuses a full track.
 * Today:   the develop branch offers every connection, so Kira is a button
 *   (and a choice); her pick claims the picker, then the gate refuses.
 *
 * Real path: postConnectionPickerCard (src/index.js) -> applyConnectionPick
 *   (cardActions.js) -> movePipeline checkMove, table row develop_your_relationship.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { postConnectionPickerCard } from '../../../src/index.js';
import { offerable } from '../../../src/moves/contracts/pressGate.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const MODULE_ID = 'starforged-companion';

function connectionActor(id, name, ticks) {
  return makeTestActor({ id, name, flags: { [MODULE_ID]: {
    entityType: 'connection',
    connection: { _id: `rec-${id}`, name, rank: 'dangerous', relationshipTicks: ticks, bonded: false, active: true, history: [] },
  } } });
}

describe('FIX08.1 connection picker', () => {
  beforeEach(() => {
    // The sheet's bond items are what the move gate reads (each keyed to its connection record).
    const bond = (id, name, ticks) => ({ id: `bond-${id}`, type: 'progress', name,
      system: { subtype: 'bond', rank: 2, progress: ticks, completed: false },
      flags: { [MODULE_ID]: { connectionId: `rec-${id}` } } });
    const pc = makeTestActor({ id: 'pc-a', name: 'Ash',
      items: { contents: [bond('conn-kira', 'Kira', 40), bond('conn-sable', 'Sable', 8)] } });
    game.actors._setAll([pc, connectionActor('conn-kira', 'Kira', 40), connectionActor('conn-sable', 'Sable', 8)]);
    game.settings._store.set(`${MODULE_ID}.campaignState`, {
      ...CampaignStateSchema, characterIds: ['pc-a'], connectionIds: ['conn-kira', 'conn-sable'],
    });
    ChatMessage._reset();
  });

  it('control: forge picker lists both un-bonded connections; develop lists Sable', async () => {
    const card = await postConnectionPickerCard(null, 'forge', { actorId: 'pc-a' });
    const names = card.flags[MODULE_ID].choices.map(c => c.name);
    expect(names).toContain('Sable');
    const dev = await postConnectionPickerCard(null, 'develop', { actorId: 'pc-a' });
    expect(dev.flags[MODULE_ID].choices.map(c => c.name)).toContain('Sable');
  });

  it('control: the gate itself refuses Develop Your Relationship for the full connection only', async () => {
    const can = await offerable('develop_your_relationship', [
      { targetId: 'conn-kira', target: 'Kira' }, { targetId: 'conn-sable', target: 'Sable' },
    ], { actorId: 'pc-a' });
    expect(can).toEqual([false, true]);
  });

  it('develop picker does not offer a connection whose relationship track is full', async () => {
    const card = await postConnectionPickerCard(null, 'develop', { actorId: 'pc-a' });
    const names = card.flags[MODULE_ID].choices.map(c => c.name);
    expect(names).not.toContain('Kira');
    expect(card.content).not.toContain('Kira');
  });
});
