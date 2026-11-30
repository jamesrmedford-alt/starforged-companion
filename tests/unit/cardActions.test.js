/**
 * STARFORGED COMPANION
 * tests/unit/cardActions.test.js
 *
 * GM-side handlers for one-shot chat-card buttons (src/moves/cardActions.js):
 *   - "connection.pick" — the connection picker posts its forced move ONCE,
 *     speaking as the clicker's PC (credit the roller), validated against the
 *     card's own choices and the requester's ownership;
 *   - "fightVow.markMilestone" / "fightVow.deepenBond" — the won-fight card's
 *     actions apply once per card (double-click / two-player idempotency), and
 *     only when they land: one that does not stays unapplied and is reported
 *     to the GMs (issue #306 R04);
 *   - "payoff.retry" — a payoff failure card's Retry: GM only, the card
 *     claimed before any step re-runs, once.
 * Plus parseCardButtons and the relayCardAction button-honesty helper.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('../../src/index.js', () => ({
  markFightVowMilestoneOnce: vi.fn(async () => ({ ok: true })),
  deepenLinkedConnection: vi.fn(async () => ({ ok: true })),
  deepenVowConnectionOnce: vi.fn(async () => ({ ok: true })),
  vowConnectionLinkOf:    vi.fn(() => null),
  postPayoffFailureCard:  vi.fn(async () => {}),
  retryPayoffSteps:       vi.fn(async () => []),
  performRecommit:        vi.fn(async () => ({ ok: true })),
}));

import {
  applyConnectionPick,
  applyFightVowMarkMilestone,
  applyFightVowDeepenBond,
  applyPayoffRetry,
  applyWaypointOraclePick,
  applyMilestoneSuggestion,
  applyRecommitOffer,
  applyFulfilVowPick,
  parseCardButtons,
  relayCardAction,
} from '../../src/moves/cardActions.js';
import { markFightVowMilestoneOnce, deepenLinkedConnection, deepenVowConnectionOnce, postPayoffFailureCard, retryPayoffSteps, performRecommit } from '../../src/index.js';
import { GM_RELAY_SOCKET, _resetGmRelayForTests } from '../../src/multiplayer/gmRelay.js';

const MODULE_ID = 'starforged-companion';
const GM = { id: 'gm-1', isGM: true,  active: true };
const P1 = { id: 'pl-1', isGM: false, active: true };
const P2 = { id: 'pl-2', isGM: false, active: true };
const GM_CTX = { requesterId: 'gm-1', requester: GM, requesterIsGM: true };
const P1_CTX = { requesterId: 'pl-1', requester: P1, requesterIsGM: false };

function setUsers(users, currentUserId) {
  global.game.users = Object.assign([...users], {
    get: (id) => users.find(u => u.id === id) ?? null,
  });
  global.game.user = users.find(u => u.id === currentUserId) ?? null;
}

function makeCard(id, flags, content = '', author = null) {
  const msg = {
    id, content, author,
    flags: { [MODULE_ID]: { ...flags } },
    update: vi.fn(async (changes) => {
      for (const [path, val] of Object.entries(changes)) {
        const parts = path.split('.').slice(2);   // drop "flags.<module>"
        let cur = msg.flags[MODULE_ID];
        for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {});
        cur[parts[parts.length - 1]] = val;
      }
    }),
  };
  return msg;
}

let pcA, pcB, picker, fight, messages;

beforeEach(() => {
  ChatMessage._reset();
  game.socket._reset();
  _resetGmRelayForTests();
  markFightVowMilestoneOnce.mockClear();
  deepenLinkedConnection.mockClear();
  deepenVowConnectionOnce.mockClear();
  postPayoffFailureCard.mockClear();
  retryPayoffSteps.mockClear();
  pcA = makeTestActor({ id: 'pc-a', name: 'Ash' });
  // The won fight's ⚑ and 🤝 are moves made by a button (overhaul 4): Bex's
  // sheet holds the vow the card marks and her connection with Kira, which
  // the move gate asks of a Reach a Milestone and a Develop Your Relationship.
  pcB = makeTestActor({ id: 'pc-b', name: 'Bex', items: { contents: [
    { id: 'vow-archive', name: 'Find the Archive', type: 'progress', system: { subtype: 'vow', rank: 3, current: 8, completed: false } },
    { id: 'bond-kira', name: 'Kira', type: 'progress', system: { subtype: 'bond', rank: 2, current: 4, completed: false },
      flags: { [MODULE_ID]: { connectionId: 'rec-kira' } } },
  ] } });
  pcB.ownership = { 'pl-1': 3 };
  const npc = makeTestActor({ id: 'npc-1', name: 'Kira', flags: { [MODULE_ID]: { entityType: 'connection' } } });
  game.actors._setAll([pcA, pcB, npc]);
  picker = makeCard('pick-1', {
    connectionPicker: true, pickAction: 'forge', resolved: false,
    choices: [{ hostId: 'conn-1', name: 'Kira' }, { hostId: 'conn-2', name: 'Sable' }],
  });
  fight = makeCard('fight-1', {
    fightVowCard: true, vowName: 'Find the Archive', marks: 2,
    connectionName: 'Kira', vowRank: 'formidable', actorId: 'pc-b',
  });
  messages = [picker, fight];
  game.messages = { get: (id) => messages.find(m => m.id === id) ?? null };
});

afterEach(() => {
  delete ChatMessage.getSpeaker;
});

// ─────────────────────────────────────────────────────────────────────────────
// connection.pick
// ─────────────────────────────────────────────────────────────────────────────

describe('applyConnectionPick', () => {
  beforeEach(() => setUsers([GM, P1, P2], 'gm-1'));

  it('posts the forced move once, speaking as the clicker\'s PC, and resolves the card', async () => {
    const res = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', connectionName: 'Kira', actorId: 'pc-b' }, P1_CTX);
    expect(res).toEqual({ posted: true });
    expect(ChatMessage._created).toHaveLength(1);
    const posted = ChatMessage._created[0];
    expect(posted.content).toBe('Forge a bond with Kira.');
    expect(posted.speaker).toEqual({ actor: 'pc-b', alias: 'Bex' });
    // The picked connection rides the forced move — the pipeline skips the
    // interpreter, so this is the only way it learns the target (issue #301 B01).
    // Held, not dropped, if another move holds the lock (issue #325 W02).
    // It carries the card's claim, handed back if the move is not rolled (issue #347 AB06).
    expect(posted.flags[MODULE_ID]).toEqual({
      bypassPacing: true, forcedMoveId: 'forge_a_bond', deferWhileBusy: true,
      // The card's words for the move, not the player's (issue #388 #10).
      madeLine: true,
      forcedMoveTarget: 'Kira', forcedMoveTargetId: 'conn-1',
      // The card it claimed, handed back if the move is not rolled (issue #347 AB06).
      sourceCard: { messageId: 'pick-1', claim: 'resolved', value: true, release: false },
    });
    expect(picker.flags[MODULE_ID].resolved).toBe(true);
  });

  it('names the card\'s choice — not the client\'s relayed name — as the target', async () => {
    await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-2', connectionName: 'Mallory', actorId: 'pc-b' }, P1_CTX);
    expect(ChatMessage._created[0].flags[MODULE_ID]).toMatchObject({
      forcedMoveTarget: 'Sable', forcedMoveTargetId: 'conn-2',
    });
  });

  it('uses Foundry\'s speaker builder when it is available', async () => {
    ChatMessage.getSpeaker = vi.fn(({ actor }) => ({ scene: 's1', token: null, actor: actor.id, alias: actor.name }));
    await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-2', actorId: 'pc-b' }, P1_CTX);
    expect(ChatMessage._created[0].speaker).toEqual({ scene: 's1', token: null, actor: 'pc-b', alias: 'Bex' });
    expect(ChatMessage._created[0].content).toBe('Forge a bond with Sable.');
  });

  it('a second click — by anyone — posts nothing (already resolved)', async () => {
    await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', actorId: 'pc-b' }, P1_CTX);
    const again = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-2', actorId: 'pc-a' }, GM_CTX);
    expect(again).toEqual({ posted: false, reason: 'already-resolved' });
    expect(ChatMessage._created).toHaveLength(1);
  });

  it('two near-simultaneous clicks post exactly one move', async () => {
    const [a, b] = await Promise.all([
      applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', actorId: 'pc-b' }, P1_CTX),
      applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-2', actorId: 'pc-b' }, P1_CTX),
    ]);
    expect([a.posted, b.posted].filter(Boolean)).toHaveLength(1);
    expect(ChatMessage._created).toHaveLength(1);
  });

  it('refuses a connection that is not on the card', async () => {
    const res = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-9', connectionName: 'Mallory', actorId: 'pc-b' }, P1_CTX);
    expect(res).toEqual({ posted: false, reason: 'not-on-card' });
    expect(ChatMessage._created).toHaveLength(0);
    expect(picker.flags[MODULE_ID].resolved).toBe(false);
  });

  it('refuses to speak as a PC the requester does not own', async () => {
    const res = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', actorId: 'pc-a' }, P1_CTX);
    expect(res).toEqual({ posted: false, reason: 'not-owner' });
    expect(ChatMessage._created).toHaveLength(0);
  });

  it('refuses an NPC card as the speaker', async () => {
    const res = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', actorId: 'npc-1' }, GM_CTX);
    expect(res).toEqual({ posted: false, reason: 'not-a-pc' });
  });

  it('a GM requester may act for any PC; no PC → posts without a speaker override', async () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const res = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', actorId: null }, GM_CTX);
    expect(res).toEqual({ posted: true });
    expect(ChatMessage._created[0].speaker).toBeUndefined();
    expect(debug.mock.calls.some(c => /no clicker PC relayed/.test(String(c[0])))).toBe(true);
  });

  it('validates a card that predates the choices flag against its button HTML (develop)', async () => {
    const old = makeCard('pick-old', { connectionPicker: true, pickAction: 'develop', resolved: false },
      '<div><button type="button" class="sf-followup-btn" data-action="sf-connection-pick" data-host-id="conn-3" '
      + 'data-pick-action="develop" data-connection-name="Ren &amp; Co">Ren</button></div>');
    messages.push(old);
    expect((await applyConnectionPick({ messageId: 'pick-old', hostId: 'conn-1', actorId: 'pc-b' }, P1_CTX)).reason)
      .toBe('not-on-card');
    const res = await applyConnectionPick({ messageId: 'pick-old', hostId: 'conn-3', actorId: 'pc-b' }, P1_CTX);
    expect(res).toEqual({ posted: true });
    expect(ChatMessage._created[0].content).toBe('Develop my relationship with Ren & Co.');
    expect(ChatMessage._created[0].flags[MODULE_ID]).toMatchObject({
      forcedMoveId: 'develop_your_relationship', forcedMoveTarget: 'Ren & Co', forcedMoveTargetId: 'conn-3',
    });
  });

  it('a pre-choices button with no host id still names its connection', async () => {
    const old = makeCard('pick-older', { connectionPicker: true, pickAction: 'develop', resolved: false },
      '<button type="button" data-action="sf-connection-pick" data-pick-action="develop" data-connection-name="Ren">Ren</button>');
    messages.push(old);
    const res = await applyConnectionPick({ messageId: 'pick-older', hostId: null, connectionName: 'Ren', actorId: 'pc-b' }, P1_CTX);
    expect(res).toEqual({ posted: true });
    const f = ChatMessage._created[0].flags[MODULE_ID];
    expect(f.forcedMoveTarget).toBe('Ren');
    expect(f).not.toHaveProperty('forcedMoveTargetId');
  });

  it('leaves the card open for a retry when the forced-move post fails', async () => {
    const create = vi.spyOn(ChatMessage, 'create').mockRejectedValueOnce(new Error('offline'));
    const res = await applyConnectionPick({ messageId: 'pick-1', hostId: 'conn-1', actorId: 'pc-b' }, P1_CTX);
    expect(res).toEqual({ posted: false, reason: 'post-failed' });
    expect(picker.flags[MODULE_ID].resolved).toBe(false);
    create.mockRestore();
  });

  it('warns when the card is gone or is not a picker', async () => {
    expect((await applyConnectionPick({ messageId: 'gone' }, GM_CTX)).reason).toBe('no-message');
    expect((await applyConnectionPick({ messageId: 'fight-1' }, GM_CTX)).reason).toBe('not-a-picker');
    expect(getCapturedWarns().length).toBeGreaterThanOrEqual(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// fightVow.*
// ─────────────────────────────────────────────────────────────────────────────

describe('won-fight card actions', () => {
  beforeEach(() => setUsers([GM, P1], 'gm-1'));

  it('Mark milestone applies the card\'s own values once, credited to the card\'s roller', async () => {
    const res = await applyFightVowMarkMilestone({ messageId: 'fight-1', vowName: 'forged', marks: 99 }, P1_CTX);
    expect(res).toEqual({ applied: true });
    // The card's id rides along: the mark is recorded per card on the vow's
    // payoff ledger (issue #336 Y24).
    expect(markFightVowMilestoneOnce).toHaveBeenCalledWith({
      cardId: 'fight-1', vowName: 'Find the Archive', vowId: null, actorId: 'pc-b', marks: 2,
    });
    expect(fight.flags[MODULE_ID].resolvedActions.markMilestone).toBe(true);
  });

  it('a repeat Mark milestone (double-click / second player) marks nothing', async () => {
    await applyFightVowMarkMilestone({ messageId: 'fight-1' }, P1_CTX);
    const again = await applyFightVowMarkMilestone({ messageId: 'fight-1' }, GM_CTX);
    expect(again).toEqual({ applied: false, reason: 'already-resolved' });
    expect(markFightVowMilestoneOnce).toHaveBeenCalledTimes(1);
  });

  it('two near-simultaneous Mark milestone clicks mark once', async () => {
    await Promise.all([
      applyFightVowMarkMilestone({ messageId: 'fight-1' }, P1_CTX),
      applyFightVowMarkMilestone({ messageId: 'fight-1' }, GM_CTX),
    ]);
    expect(markFightVowMilestoneOnce).toHaveBeenCalledTimes(1);
  });

  it('Deepen bond deepens the card\'s connection by the vow rank\'s marks, once — independent of Mark milestone', async () => {
    await applyFightVowMarkMilestone({ messageId: 'fight-1' }, P1_CTX);
    const res = await applyFightVowDeepenBond({ messageId: 'fight-1' }, P1_CTX);
    expect(res).toEqual({ applied: true });
    // Once per vow (issue #326 D1): the press goes through the vow's ledger.
    expect(deepenVowConnectionOnce).toHaveBeenCalledTimes(1);
    expect(deepenVowConnectionOnce.mock.calls[0][0]).toMatchObject({ connectionName: 'Kira', vowName: 'Find the Archive' });
    expect(deepenVowConnectionOnce.mock.calls[0][0].marks).toBeGreaterThan(0);
    expect((await applyFightVowDeepenBond({ messageId: 'fight-1' }, P1_CTX)).reason).toBe('already-resolved');
    expect(deepenVowConnectionOnce).toHaveBeenCalledTimes(1);
  });

  it('Deepen bond on a card with no linked connection warns and stays unresolved', async () => {
    const lone = makeCard('fight-2', { fightVowCard: true, vowName: 'X', marks: 1, connectionName: null });
    messages.push(lone);
    const res = await applyFightVowDeepenBond({ messageId: 'fight-2' }, GM_CTX);
    expect(res).toEqual({ applied: false, reason: 'nothing-to-apply' });
    expect(lone.flags[MODULE_ID].resolvedActions).toBeUndefined();
    expect(getCapturedWarns().some(w => /no linked connection/.test(w))).toBe(true);
  });

  it('ignores a message that is not a won-fight card', async () => {
    expect((await applyFightVowMarkMilestone({ messageId: 'pick-1' }, GM_CTX)).reason).toBe('not-a-fight-card');
    expect(markFightVowMilestoneOnce).not.toHaveBeenCalled();
  });

  it('a mark that does not land stays unapplied — the press is the retry — and the GMs are told (issue #306 R04)', async () => {
    markFightVowMilestoneOnce.mockResolvedValueOnce({ ok: false, reason: 'refused', error: 'offline' });
    const res = await applyFightVowMarkMilestone({ messageId: 'fight-1' }, P1_CTX);
    expect(res).toEqual({ applied: false, reason: 'refused' });
    expect(fight.flags[MODULE_ID].resolvedActions).toBeUndefined();
    expect(postPayoffFailureCard).toHaveBeenCalledWith(expect.objectContaining({
      source: 'fightButton', retryable: false, vowName: 'Find the Archive',
      failures: [expect.objectContaining({ step: 'milestone', reason: 'refused', marks: 2 })],
    }));

    expect(await applyFightVowMarkMilestone({ messageId: 'fight-1' }, P1_CTX)).toEqual({ applied: true });
    expect(markFightVowMilestoneOnce).toHaveBeenCalledTimes(2);
  });

  it('a deepen that does not land (the connection gone) stays unapplied and is reported', async () => {
    deepenVowConnectionOnce.mockResolvedValueOnce({ ok: false, reason: 'not-found' });
    const res = await applyFightVowDeepenBond({ messageId: 'fight-1' }, P1_CTX);
    expect(res).toEqual({ applied: false, reason: 'not-found' });
    expect(fight.flags[MODULE_ID].resolvedActions).toBeUndefined();
    expect(postPayoffFailureCard.mock.calls[0][0].failures[0]).toMatchObject({ step: 'deepen', connectionName: 'Kira' });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// payoff.retry
// ─────────────────────────────────────────────────────────────────────────────

describe('a payoff failure card\'s Retry (issue #306 R04)', () => {
  let card;
  beforeEach(() => {
    setUsers([GM, P1], 'gm-1');
    card = makeCard('payoff-1', {
      payoffFailureCard: true, retryable: true, resolved: false, source: 'fulfil',
      vowName: 'Find the Archive', steps: [{ step: 'legacy', track: 'quests', ticks: 2 }],
    }, '', GM);
    messages.push(card);
  });

  it('a GM\'s press claims the card, then re-runs its steps from the card', async () => {
    const order = [];
    card.update.mockImplementationOnce(async () => { order.push('claim'); card.flags[MODULE_ID].resolved = true; });
    retryPayoffSteps.mockImplementationOnce(async () => { order.push('retry'); return []; });

    const res = await applyPayoffRetry({ messageId: 'payoff-1', steps: [{ step: 'legacy', track: 'quests', ticks: 40 }] }, GM_CTX);

    expect(res).toEqual({ applied: true, failed: 0 });
    expect(order).toEqual(['claim', 'retry']);
    expect(retryPayoffSteps.mock.calls[0][0].steps).toEqual([{ step: 'legacy', track: 'quests', ticks: 2 }]);
  });

  it('once: a repeat press, or two at once, re-run nothing more', async () => {
    await Promise.all([
      applyPayoffRetry({ messageId: 'payoff-1' }, GM_CTX),
      applyPayoffRetry({ messageId: 'payoff-1' }, GM_CTX),
    ]);
    expect((await applyPayoffRetry({ messageId: 'payoff-1' }, GM_CTX)).reason).toBe('already-resolved');
    expect(retryPayoffSteps).toHaveBeenCalledTimes(1);
  });

  it('a refused claim re-runs nothing', async () => {
    card.update.mockRejectedValueOnce(new Error('offline'));
    expect(await applyPayoffRetry({ messageId: 'payoff-1' }, GM_CTX)).toEqual({ applied: false, reason: 'claim-refused' });
    expect(retryPayoffSteps).not.toHaveBeenCalled();
    expect(card.flags[MODULE_ID].resolved).toBe(false);
  });

  it('refuses a player, a card a player wrote, and a report without a Retry', async () => {
    expect((await applyPayoffRetry({ messageId: 'payoff-1' }, P1_CTX)).reason).toBe('not-gm');
    const forged = makeCard('payoff-2', { payoffFailureCard: true, steps: [{ step: 'legacy', track: 'quests', ticks: 40 }] }, '', P1);
    const report = makeCard('payoff-3', { payoffFailureCard: true, retryable: false, steps: [{ step: 'milestone' }] }, '', GM);
    messages.push(forged, report);
    expect((await applyPayoffRetry({ messageId: 'payoff-2' }, GM_CTX)).reason).toBe('not-a-payoff-card');
    expect((await applyPayoffRetry({ messageId: 'payoff-3' }, GM_CTX)).reason).toBe('not-a-payoff-card');
    expect(retryPayoffSteps).not.toHaveBeenCalled();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// helpers
// ─────────────────────────────────────────────────────────────────────────────

describe('parseCardButtons', () => {
  it('returns the camel-cased, unescaped data attributes of matching buttons only', () => {
    const html = '<p><button data-action="sf-x" data-vow-id="v1" data-actor-id="a&amp;b">One</button>'
      + '<button data-action="sf-other" data-vow-id="v2">Two</button>'
      + '<button type="button" data-action="sf-x" data-vow-id="&quot;v3&quot;">Three</button></p>';
    expect(parseCardButtons(html, 'sf-x')).toEqual([
      { action: 'sf-x', vowId: 'v1', actorId: 'a&b' },
      { action: 'sf-x', vowId: '"v3"' },
    ]);
    expect(parseCardButtons(null, 'sf-x')).toEqual([]);
  });
});

describe('relayCardAction', () => {
  it('re-arms the button when no GM is connected', async () => {
    setUsers([P1], 'pl-1');
    const restore = vi.fn();
    const res = await relayCardAction({ kind: 'connection.pick', payload: { messageId: 'pick-1' }, isResolved: () => false, restore });
    expect(res).toEqual({ ok: false, reason: 'no-gm' });
    expect(restore).toHaveBeenCalledTimes(1);
  });

  it('relays from a player and re-arms only if the card is still unresolved after the recovery window', async () => {
    vi.useFakeTimers();
    try {
      setUsers([GM, P1], 'pl-1');
      const restore = vi.fn();
      let resolved = false;
      await relayCardAction({ kind: 'connection.pick', payload: { messageId: 'pick-1', hostId: 'conn-1' }, isResolved: () => resolved, restore, recoveryMs: 1000 });
      expect(game.socket._emitted).toEqual([{
        event: GM_RELAY_SOCKET,
        payload: { kind: 'gmRelay.connection.pick', payload: { messageId: 'pick-1', hostId: 'conn-1' }, requesterId: 'pl-1' },
      }]);
      await vi.advanceTimersByTimeAsync(1000);
      expect(restore).toHaveBeenCalledTimes(1);

      restore.mockClear();
      resolved = true;
      await relayCardAction({ kind: 'connection.pick', payload: { messageId: 'pick-1' }, isResolved: () => resolved, restore, recoveryMs: 1000 });
      await vi.advanceTimersByTimeAsync(1000);
      expect(restore).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('warns and re-arms when the card has no id', async () => {
    const restore = vi.fn();
    expect(await relayCardAction({ kind: 'connection.pick', payload: {}, isResolved: () => false, restore })).toBeNull();
    expect(restore).toHaveBeenCalledTimes(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// waypoint.oracle — a matched waypoint's alternative (issue #316 T06)
// ─────────────────────────────────────────────────────────────────────────────

describe('applyWaypointOraclePick', () => {
  const P2_CTX = { requesterId: 'pl-2', requester: P2, requesterIsGM: false };
  let waypoint, choice;
  const forcedMoves = () => ChatMessage._created.filter(m => m.flags?.[MODULE_ID]?.forcedMoveId === 'make_a_discovery');

  beforeEach(() => {
    waypoint = makeCard('wp-1', { moveResolution: true, resolutionId: 'res-wp', waypointOracleCard: 'make_a_discovery', actorId: 'pc-b' });
    choice   = makeCard('choice-1', {
      sufferCard: true, resolutionId: 'res-wp', resolved: false, actorId: 'pc-b',
      sufferPrompt: { kind: 'enumerated', multi: 1, options: [{ label: 'Mark expedition progress', expeditionProgress: 1 }, { label: '+2 momentum', momentum: 2 }] },
    }, '<div>choose</div>');
    messages = [picker, fight, waypoint, choice];
    game.messages = { get: (id) => messages.find(m => m.id === id) ?? null, contents: messages };
  });

  it('the owner takes it: the forced move is posted once, as the roller, the card claimed, the ordinary choice retired', async () => {
    const res = await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX);
    expect(res).toEqual({ posted: true });
    expect(forcedMoves()).toHaveLength(1);
    expect(forcedMoves()[0]).toMatchObject({
      content: 'I follow what the waypoint revealed — making a discovery.',
      speaker: { actor: 'pc-b' },
    });
    // `fromWaypoint`: made from the waypoint's own alternative — what the move gate asks of a discovery (overhaul 4).
    expect(forcedMoves()[0].flags[MODULE_ID]).toEqual({ bypassPacing: true, forcedMoveId: 'make_a_discovery', deferWhileBusy: true, fromWaypoint: true, madeLine: true,
      sourceCard: { messageId: 'wp-1', claim: 'waypointRewardClaimed', value: 'alternative', release: null,
        reopenRetired: { resolutionId: waypoint.flags[MODULE_ID].resolutionId ?? null, kind: 'discovery' } } });
    expect(waypoint.flags[MODULE_ID].waypointRewardClaimed).toBe('alternative');
    // Retired: resolved and superseded (the card double applies flag paths only;
    // the retired text is covered by the booted-table test).
    expect(choice.flags[MODULE_ID]).toMatchObject({ resolved: true, superseded: true });
    expect(choice.update).toHaveBeenCalledWith(expect.objectContaining({
      content: expect.stringMatching(/Make a Discovery — so this choice no longer applies/),
    }));
  });

  it('a second press — by anyone — posts nothing more', async () => {
    await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX);
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, GM_CTX)).toEqual({ posted: false, reason: 'already-claimed' });
    expect(forcedMoves()).toHaveLength(1);
  });

  it('two near-simultaneous presses post exactly one move', async () => {
    const [a, b] = await Promise.all([
      applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX),
      applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX),
    ]);
    expect([a.posted, b.posted].filter(Boolean)).toHaveLength(1);
    expect(forcedMoves()).toHaveLength(1);
  });

  it('refuses a requester who does not own the roller; a GM may take it for them', async () => {
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P2_CTX)).toEqual({ posted: false, reason: 'not-owner' });
    expect(forcedMoves()).toHaveLength(0);
    expect(waypoint.flags[MODULE_ID].waypointRewardClaimed).toBeUndefined();
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, GM_CTX)).toEqual({ posted: true });
    expect(forcedMoves()[0].speaker).toMatchObject({ actor: 'pc-b' });
  });

  it('a card from before the roller was stamped is a GM\'s to take, posted without a speaker override', async () => {
    delete waypoint.flags[MODULE_ID].actorId;
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX)).toEqual({ posted: false, reason: 'not-owner' });
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, GM_CTX)).toEqual({ posted: true });
    expect(forcedMoves()[0].speaker).toBeUndefined();
  });

  it('the ordinary reward already chosen: refused, and the alternative is closed on the card', async () => {
    choice.flags[MODULE_ID].resolved = true;
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX)).toEqual({ posted: false, reason: 'ordinary-chosen' });
    expect(forcedMoves()).toHaveLength(0);
    expect(waypoint.flags[MODULE_ID].waypointRewardClaimed).toBe('ordinary');
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, GM_CTX)).toEqual({ posted: false, reason: 'already-claimed' });
  });

  it('a pick in progress on a multi-select choice counts as chosen too', async () => {
    choice.flags[MODULE_ID].pickedIndices = [0];
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX)).toEqual({ posted: false, reason: 'ordinary-chosen' });
  });

  it('a refused claim posts nothing; a failed post releases the claim so the press can be made again', async () => {
    waypoint.update.mockRejectedValueOnce(new Error('refused by the test'));
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX)).toEqual({ posted: false, reason: 'claim-refused' });
    expect(forcedMoves()).toHaveLength(0);

    vi.spyOn(ChatMessage, 'create').mockRejectedValueOnce(new Error('post refused'));
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX)).toEqual({ posted: false, reason: 'post-failed' });
    expect(waypoint.flags[MODULE_ID].waypointRewardClaimed).toBeNull();
    expect(choice.flags[MODULE_ID].resolved).toBe(false);
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, P1_CTX)).toEqual({ posted: true });
    expect(forcedMoves()).toHaveLength(1);
  });

  it('warns when the card is gone, is not a waypoint card, or names no player character', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await applyWaypointOraclePick({ messageId: 'nope' }, P1_CTX)).toEqual({ posted: false, reason: 'no-message' });
    expect(await applyWaypointOraclePick({ messageId: 'pick-1' }, P1_CTX)).toEqual({ posted: false, reason: 'not-a-waypoint-card' });
    waypoint.flags[MODULE_ID].actorId = 'npc-1';
    expect(await applyWaypointOraclePick({ messageId: 'wp-1' }, GM_CTX)).toEqual({ posted: false, reason: 'not-a-pc' });
    expect(warn).toHaveBeenCalledTimes(3);
    warn.mockRestore();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// fulfilVow.pick (issue #321 U02): a "Which vow?" card's pick — validated
// against the card, the roller's to make, posted once
// ─────────────────────────────────────────────────────────────────────────────

describe('applyFulfilVowPick (issue #321 U02)', () => {
  const P2_CTX = { requesterId: 'pl-2', requester: P2, requesterIsGM: false };
  let card;
  const forcedMoves = () => ChatMessage._created.filter(m => m.flags?.[MODULE_ID]?.forcedMoveId === 'fulfill_your_vow');

  beforeEach(() => {
    card = makeCard('wv-1', {
      whichVowCard: true, narration: 'I keep my oath at last.', actorId: 'pc-b',
      choices: [{ itemId: 'v-bg', name: 'Background Vow' }, { itemId: 'v-inc', name: 'Rescue Dani' }],
    });
    messages = [card];
    game.messages = { get: (id) => messages.find(m => m.id === id) ?? null };
  });

  it('the roller\'s player picks: the card is claimed and the move posted once, with that copy, as the roller', async () => {
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, P1_CTX)).toEqual({ posted: true });
    expect(card.flags[MODULE_ID].resolved).toBe(true);
    expect(forcedMoves()).toHaveLength(1);
    expect(forcedMoves()[0]).toMatchObject({ content: 'I keep my oath at last.', speaker: { actor: 'pc-b' } });
    expect(forcedMoves()[0].flags[MODULE_ID]).toEqual({
      bypassPacing: true, forcedMoveId: 'fulfill_your_vow', deferWhileBusy: true, forcedMoveTargetId: 'v-inc', forcedMoveTarget: 'Rescue Dani',
      sourceCard: { messageId: 'wv-1', claim: 'resolved', value: true, release: false },
    });
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-bg' }, GM_CTX)).toEqual({ posted: false, reason: 'already-resolved' });
    expect(forcedMoves()).toHaveLength(1);
  });

  it('a pick that is not one of the card\'s choices is refused, and claims nothing', async () => {
    silenceConsoleErrors();
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-other' }, P1_CTX)).toEqual({ posted: false, reason: 'not-on-card' });
    expect(card.flags[MODULE_ID].resolved).toBeUndefined();
  });

  it('another player may not pick for the roller; a GM may', async () => {
    silenceConsoleErrors();
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, P2_CTX)).toEqual({ posted: false, reason: 'not-owner' });
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, GM_CTX)).toEqual({ posted: true });
    expect(forcedMoves()[0].speaker).toMatchObject({ actor: 'pc-b' });
  });

  it('a card with no roller is a GM\'s to pick', async () => {
    silenceConsoleErrors();
    delete card.flags[MODULE_ID].actorId;
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, P1_CTX)).toEqual({ posted: false, reason: 'not-owner' });
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, GM_CTX)).toEqual({ posted: true });
    expect(forcedMoves()[0].speaker).toBeUndefined();
  });

  it('a refused claim posts nothing; a failed post releases the claim so the pick can be made again', async () => {
    silenceConsoleErrors();
    card.update.mockRejectedValueOnce(new Error('refused by the test'));
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, P1_CTX)).toEqual({ posted: false, reason: 'claim-refused' });
    expect(forcedMoves()).toHaveLength(0);

    vi.spyOn(ChatMessage, 'create').mockRejectedValueOnce(new Error('post refused'));
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, P1_CTX)).toEqual({ posted: false, reason: 'post-failed' });
    expect(card.flags[MODULE_ID].resolved).toBe(false);
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, P1_CTX)).toEqual({ posted: true });
    expect(forcedMoves()).toHaveLength(1);
  });

  it('refuses a card that is gone or is no which-vow card', async () => {
    silenceConsoleErrors();
    expect(await applyFulfilVowPick({ messageId: 'gone', itemId: 'v-inc' }, GM_CTX)).toEqual({ posted: false, reason: 'no-message' });
    delete card.flags[MODULE_ID].whichVowCard;
    expect(await applyFulfilVowPick({ messageId: 'wv-1', itemId: 'v-inc' }, GM_CTX)).toEqual({ posted: false, reason: 'not-a-which-vow-card' });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// milestone.suggestion / expedition.recommit (issue #321 U20): one press per
// card, claimed on the GM-authored card before acting
// ─────────────────────────────────────────────────────────────────────────────

describe('applyMilestoneSuggestion (issue #321 U20)', () => {
  const P2_CTX = { requesterId: 'pl-2', requester: P2, requesterIsGM: false };
  let card;
  const forcedMoves = () => ChatMessage._created.filter(m => m.flags?.[MODULE_ID]?.forcedMoveId === 'reach_a_milestone');

  beforeEach(() => {
    card = makeCard('mv-1', { moveResolution: true, resolutionId: 'res-1', milestoneSuggestion: { eligible: true }, actorId: 'pc-b' });
    messages = [card];
    game.messages = { get: (id) => messages.find(m => m.id === id) ?? null };
  });

  it('the roller\'s player presses: the card is claimed and the move posted once, as the roller', async () => {
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1' }, P1_CTX)).toEqual({ posted: true });
    expect(card.flags[MODULE_ID].milestoneMarked).toBe(true);
    expect(forcedMoves()).toHaveLength(1);
    expect(forcedMoves()[0]).toMatchObject({ content: 'Mark progress on your vow.', speaker: { actor: 'pc-b' } });
    expect(forcedMoves()[0].flags[MODULE_ID]).toEqual({ bypassPacing: true, forcedMoveId: 'reach_a_milestone', deferWhileBusy: true, madeLine: true,
      sourceCard: { messageId: 'mv-1', claim: 'milestoneMarked', value: true, release: false } });
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1' }, GM_CTX)).toEqual({ posted: false, reason: 'already-marked' });
    expect(forcedMoves()).toHaveLength(1);
  });

  it('two near-simultaneous presses post exactly one move', async () => {
    const [a, b] = await Promise.all([
      applyMilestoneSuggestion({ messageId: 'mv-1' }, P1_CTX),
      applyMilestoneSuggestion({ messageId: 'mv-1' }, GM_CTX),
    ]);
    expect([a.posted, b.posted].filter(Boolean)).toHaveLength(1);
    expect(forcedMoves()).toHaveLength(1);
  });

  it('another player may not press it for the roller; the clicker\'s own PC is never substituted', async () => {
    silenceConsoleErrors();
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1', actorId: 'pc-a' }, P2_CTX)).toEqual({ posted: false, reason: 'not-owner' });
    expect(card.flags[MODULE_ID].milestoneMarked).toBeUndefined();
    expect(forcedMoves()).toHaveLength(0);
  });

  it('a card from before the roller was stamped marks the clicker\'s own PC — one they own', async () => {
    silenceConsoleErrors();
    delete card.flags[MODULE_ID].actorId;
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1', actorId: 'pc-a' }, P1_CTX)).toEqual({ posted: false, reason: 'not-owner' });
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1', actorId: 'pc-b' }, P1_CTX)).toEqual({ posted: true });
    expect(forcedMoves()[0].speaker).toMatchObject({ actor: 'pc-b' });
  });

  it('a refused claim posts nothing; a failed post releases the claim so the press can be made again', async () => {
    silenceConsoleErrors();
    card.update.mockRejectedValueOnce(new Error('refused by the test'));
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1' }, P1_CTX)).toEqual({ posted: false, reason: 'claim-refused' });
    expect(forcedMoves()).toHaveLength(0);

    vi.spyOn(ChatMessage, 'create').mockRejectedValueOnce(new Error('post refused'));
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1' }, P1_CTX)).toEqual({ posted: false, reason: 'post-failed' });
    expect(card.flags[MODULE_ID].milestoneMarked).toBe(false);
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1' }, P1_CTX)).toEqual({ posted: true });
    expect(forcedMoves()).toHaveLength(1);
  });

  it('refuses a card that offers no milestone', async () => {
    silenceConsoleErrors();
    card.flags[MODULE_ID].milestoneSuggestion = null;
    expect(await applyMilestoneSuggestion({ messageId: 'mv-1' }, GM_CTX)).toEqual({ posted: false, reason: 'not-a-suggestion' });
    expect(await applyMilestoneSuggestion({ messageId: 'gone' }, GM_CTX)).toEqual({ posted: false, reason: 'no-message' });
  });
});

describe('applyRecommitOffer (issue #321 U20)', () => {
  let offer;

  beforeEach(() => {
    performRecommit.mockReset();
    performRecommit.mockResolvedValue({ ok: true });
    offer = makeCard('rc-1', { recommitOfferCard: true, trackId: 'exp-1', trackLabel: 'The Drift' });
    messages = [offer];
    game.messages = { get: (id) => messages.find(m => m.id === id) ?? null };
  });

  it('any user\'s press claims the offer and recommits once', async () => {
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, P1_CTX)).toEqual({ applied: true });
    expect(offer.flags[MODULE_ID].recommitted).toBe(true);
    // The recommit is the Finish an Expedition miss's (the session record's `by`, RECORD-BY-GAPS).
    expect(performRecommit).toHaveBeenCalledWith('exp-1', { by: { move: 'finish_an_expedition', res: null } });
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, GM_CTX)).toEqual({ applied: false, reason: 'already-recommitted' });
    expect(performRecommit).toHaveBeenCalledTimes(1);
  });

  it('two near-simultaneous presses recommit exactly once', async () => {
    await Promise.all([applyRecommitOffer({ messageId: 'rc-1' }, P1_CTX), applyRecommitOffer({ messageId: 'rc-1' }, GM_CTX)]);
    expect(performRecommit).toHaveBeenCalledTimes(1);
  });

  it('a refused track write changed nothing: the claim is released, and the press can be made again', async () => {
    performRecommit.mockResolvedValueOnce({ ok: false, reason: 'write-refused' });
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, P1_CTX)).toEqual({ applied: false, reason: 'write-refused' });
    expect(offer.flags[MODULE_ID].recommitted).toBe(false);
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, P1_CTX)).toEqual({ applied: true });
  });

  it('an expedition already over keeps the offer closed', async () => {
    performRecommit.mockResolvedValueOnce({ ok: false, reason: 'no-track' });
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, P1_CTX)).toEqual({ applied: false, reason: 'no-track' });
    expect(offer.flags[MODULE_ID].recommitted).toBe(true);
  });

  it('a refused claim recommits nothing; a card that is no offer is refused', async () => {
    silenceConsoleErrors();
    offer.update.mockRejectedValueOnce(new Error('refused by the test'));
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, GM_CTX)).toEqual({ applied: false, reason: 'claim-refused' });
    expect(performRecommit).not.toHaveBeenCalled();
    delete offer.flags[MODULE_ID].recommitOfferCard;
    expect(await applyRecommitOffer({ messageId: 'rc-1' }, GM_CTX)).toEqual({ applied: false, reason: 'not-a-recommit-offer' });
  });
});
