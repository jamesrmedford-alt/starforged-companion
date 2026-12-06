/* global makeTestActor */
/**
 * EXTR03.1 · CONFIRM-DRAFT-UNGUARDED-CONCURRENT — fifteenth bug audit probe
 *
 * Scenario: a connection row (Orla Teague) is pending on a New Entities card.
 * The GM presses Confirm (relay -> applyDraftConfirmFromRelay -> handleDraftConfirm,
 * which holds the _draftsInFlight key) while a roller's Make a Connection hit that
 * names Orla resolves through routeEntityDrafts -> connectNamedFigure ->
 * connectChosenFigure -> confirmDraft directly (no key). The Actor create is slow.
 *
 * Correct: one NPC card for Orla Teague.
 * Today:   both calls pass the pending-row and entityExistsForName checks before
 *   either has created the record, both call the creator: two Actors.
 *
 * Real path: applyDraftConfirmFromRelay, routeEntityDrafts (real createConnection;
 * only Actor.create is made slow).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import * as extractor from '../../../src/entities/entityExtractor.js';
import { CampaignStateSchema } from '../../../src/schemas.js';

const MODULE = 'starforged-companion';
const GM_CTX = { requesterIsGM: true, requesterId: 'gm-1' };
const npcCards = (name) => game.actors.filter(a => a.name === name && a.flags?.[MODULE]?.entityType === 'connection');
const state = () => game.settings.get(MODULE, 'campaignState');

function installPendingCard() {
  const msg = {
    id: 'draft-1', content: '',
    flags: { [MODULE]: { draftEntityCard: true, drafts: [{ name: 'Orla Teague', type: 'connection', description: 'A net-mender.', index: 0, status: 'pending' }] } },
    update: async (data) => { Object.assign(msg, data); return msg; },
    setFlag: async (mod, key, val) => { msg.flags[mod][key] = val; return msg; },
  };
  game.messages = { contents: [msg], get: (id) => (id === msg.id ? msg : null) };
  return msg;
}

const hit = (narrationId) => extractor.routeEntityDrafts([], state(), {
  autoCreateConnection: true, actorId: 'pc-kira', narrationId,
  namingText: 'Orla Teague waves Kira over by the airlock.',
});

let realCreate;
beforeEach(() => {
  game.actors._reset();
  game.folders?._reset?.();
  game.settings._store.clear();
  game.settings._store.set(`${MODULE}.campaignState`, { ...CampaignStateSchema, connectionIds: [], dismissedEntities: [] });
  game.settings._store.set(`${MODULE}.autoSeedConnection`, false);
  game.user = { isGM: true, id: 'gm-1' };
  game.users = [{ id: 'gm-1', isGM: true, active: true }];
  ChatMessage._reset();
  game.actors._set('pc-kira', makeTestActor({ id: 'pc-kira', type: 'character', name: 'Kira', hasPlayerOwner: true }));
  realCreate = global.Actor.create;
});

describe('EXTR03.1 — a pending connection row is made once, whoever confirms it', () => {
  it('control: the Make a Connection hit alone makes one card for the pending row', async () => {
    const card = installPendingCard();
    await hit('nar-1');
    expect(npcCards('Orla Teague')).toHaveLength(1);
    expect(card.flags[MODULE].drafts[0].status).toBe('confirmed');
  });

  it('control: the GM Confirm alone makes one card', async () => {
    const card = installPendingCard();
    await extractor.applyDraftConfirmFromRelay({ messageId: card.id, draftIndex: 0 }, GM_CTX);
    expect(npcCards('Orla Teague')).toHaveLength(1);
  });

  it('a GM Confirm and a Make a Connection hit racing on the same pending row make one card', async () => {
    const card = installPendingCard();
    let release; const gate = new Promise(r => { release = r; });
    let creates = 0;
    global.Actor.create = async (...args) => { creates++; await gate; return realCreate(...args); };
    try {
      const confirm = extractor.applyDraftConfirmFromRelay({ messageId: card.id, draftIndex: 0 }, GM_CTX);
      const connect = hit('nar-2');
      for (let i = 0; i < 50; i++) await Promise.resolve();   // both reach the slow create
      release();
      await Promise.allSettled([confirm, connect]);
    } finally { global.Actor.create = realCreate; }
    expect({ creates, cards: npcCards('Orla Teague').length }).toEqual({ creates: 1, cards: 1 });
  });
});
