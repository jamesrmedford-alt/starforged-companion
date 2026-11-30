/**
 * STARFORGED COMPANION
 * tests/unit/heldMoveSurvivesGmReload.test.js
 *
 * FORCED-MOVE-HOLD-RELOAD (issue #407; stage 1 — free-flow). A forced move a
 * claimed card button posted waits on the canonical GM's page while another
 * move holds the lock (issue #325 W02) or before a session has begun (issue
 * #329 X14). The wait was page memory alone: a GM's reload lost it — the card
 * stayed claimed, its button reading taken, and the move was never rolled —
 * and a second GM taking over never had it.
 *
 * Each hold is now stamped on the held message (`heldFor` "lock" or
 * "session"), awaited before a hand-over can carry it; the canonical GM reads
 * the stamps back at its load and on every GM-load change; the stamp comes off
 * before the move runs; and a hand-over or a read-back takes only a hold its
 * message still says is held — so a move is rolled once, not once per GM.
 *
 * On a booted table (tests/helpers/multiClient.js `table.reload`): the
 * relayed card presses, the real pipeline and lock; the confirm dialog, the
 * ability scan and the dice mocked, Claude scripted.
 */
/* global silenceConsoleErrors */
import { describe, it, expect, afterEach, vi } from 'vitest';

// gather_information strong hit: challenge dice 1 and 2, action die 6.
const control = vi.hoisted(() => ({ dice: [0.0, 0.15, 0.99] }));
vi.mock('../../src/moves/abilityScanner.js', async (importOriginal) => ({
  ...(await importOriginal()),
  scanForApplicableAbilities: vi.fn(async () => []),
}));
vi.mock('../../src/ui/settingsPanel.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmInterpretation: vi.fn(async () => true),
}));
vi.mock('../../src/moves/resolver.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    resolveMove: vi.fn((...args) => {
      const dice = vi.spyOn(Math, 'random');
      for (const d of control.dice) dice.mockReturnValueOnce(d);
      try { return original.resolveMove(...args); } finally { dice.mockRestore(); }
    }),
  };
});

import { simulateTable, USERS, MODULE_ID } from '../helpers/multiClient.js';
import { scriptClaude } from '../helpers/faults.js';
import { CampaignStateSchema } from '../../src/schemas.js';

let table, vow;
afterEach(() => { table?.teardown(); });

const world = () => table.world.campaignState();
const isNarration = (call) => /SIDECAR|NARRATOR ROLE/.test(call?.system ?? '');
const moveCards = () => table.cards(f => f.moveResolution);
const fulfils = () => table.cards(f => f.forcedMoveId === 'fulfill_your_vow');
const milestones = () => table.cards(f => f.forcedMoveId === 'reach_a_milestone');
const heldFor = (card) => table.world.message(card._id ?? card.id).flags[MODULE_ID].heldFor ?? null;

function makeVow() {
  const item = {
    id: 'vow-1', type: 'progress', name: 'Find Chen', flags: { [MODULE_ID]: { vowId: 'vid-chen' } },
    system: { subtype: 'vow', rank: 'dangerous', current: 0, completed: false },
    async update(changes) { for (const [k, v] of Object.entries(changes)) if (k === 'system.current') item.system.current = v; return item; },
    async setFlag(scope, key, value) { (item.flags[scope] ??= {})[key] = value; return item; },
  };
  return item;
}

const SESSION = {
  ...CampaignStateSchema, sessionActive: true, sessionActiveStartedAt: new Date().toISOString(),
  currentSessionId: 'sess-1', sessionStartedId: 'sess-1', sessionNumber: 1,
  lastSessionTimestamp: new Date().toISOString(), currentSceneId: 'sc-1', sceneTruths: [],
};

/** A table of `gms` (all keyed) and Kira's player; `inPlay`: a session is in play. */
async function seat({ gms = [USERS.GM], inPlay = true } = {}) {
  table = await simulateTable({
    users: [...gms, USERS.P1],
    world: { settings: {
      chronicleAutoEntry: false, narratorSessionSummary: false, autoRecapEnabled: false, 'factContinuity.enabled': false,
      keyedGmUserIds: gms.map(g => g.id),
      campaignState: inPlay ? SESSION : { ...SESSION, sessionActive: false, sessionActiveStartedAt: null },
    } },
  });
  for (const g of gms) await table.setClaudeKey(g.id, `sk-ant-${g.id}`);
  vow = makeVow();
  table.addActor({ id: 'pc-1', name: 'Kira', ownership: { 'pl-1': 3 }, items: { contents: [vow] } });
  silenceConsoleErrors();
  return scriptClaude(table);
}

/** Before a session: the player picks "Which vow?" — the card is claimed, its fulfil posted and held until a session begins. */
async function pickFulfilBeforeSession() {
  const msg = await table.client('gm-1').run(() => globalThis.ChatMessage.create({
    content: `<div class="sf-ptp-card"><button type="button" data-action="sf-which-vow" data-item-id="vow-1">🏁 Find Chen</button>`
      + `<button type="button" data-action="sf-which-vow" data-item-id="vow-2">🏁 Repay the Syndicate</button></div>`,
    flags: { [MODULE_ID]: { whichVowCard: true, actorId: 'pc-1', narration: 'I end this.', resolved: false,
      choices: [{ itemId: 'vow-1', name: 'Find Chen' }, { itemId: 'vow-2', name: 'Repay the Syndicate' }] } },
  }));
  await table.settle();
  table.client('pl-1').click(msg.id, '[data-action="sf-which-vow"]');
  await table.settle(); await table.drain();
  expect(table.world.message(msg.id).flags[MODULE_ID].resolved, 'setup: the card is claimed').toBe(true);
  expect(fulfils(), 'setup: the fulfil is posted once').toHaveLength(1);
  expect(moveCards(), 'setup: nothing rolled').toHaveLength(0);
  expect(heldFor(fulfils()[0]), 'the hold is stamped on its message').toBe('session');
  return msg;
}

async function beginSession(byGm) {
  await table.client(byGm).setSetting('campaignState', { ...world(), sessionActive: true, sessionActiveStartedAt: new Date().toISOString() });
  await table.settle(); await table.drain();
}

/** Any campaignState write that lands (the held moves' drain runs on every one). */
async function someWriteLands(byGm) {
  await table.client(byGm).setSetting('campaignState', { ...world(), dismissedEntities: [...(world().dismissedEntities ?? []), 'Vex'] });
  await table.settle(); await table.drain();
}

describe('FORCED-MOVE-HOLD-RELOAD — a held forced move survives a GM\'s reload', () => {
  it('held until a session begins, the GM reloads, then Begin: the move is rolled once', async () => {
    await seat({ inPlay: false });
    await pickFulfilBeforeSession();

    await table.reload('gm-1');
    await table.settle(); await table.drain();
    expect(moveCards(), 'still held after the reload — no session yet').toHaveLength(0);
    expect(heldFor(fulfils()[0])).toBe('session');

    await beginSession('gm-1');
    expect(moveCards(), 'rolled once, as Kira').toHaveLength(1);
    expect(moveCards()[0].flags[MODULE_ID].actorId).toBe('pc-1');
    expect(heldFor(fulfils()[0]), 'its stamp came off before it ran').toBeNull();

    await someWriteLands('gm-1');
    expect(moveCards(), 'and never again').toHaveLength(1);
  }, 60_000);

  it('held at the lock, the GM reloads mid-narration: its fresh page frees the stale lock and rolls the held milestone once', async () => {
    const claude = await seat();
    const narration = claude.hold(isNarration);
    table.client('pl-1').chat('I comb the archive for word of Chen.', {
      speaker: { actor: 'pc-1', alias: 'Kira' },
      flags: { [MODULE_ID]: { bypassPacing: true, forcedMoveId: 'gather_information' } },
    });
    await narration.arrived;
    await table.settle();
    const [card] = table.cards(f => f.moveResolution && f.milestoneSuggestion?.eligible);
    expect(card, 'setup: the strong hit offers its milestone').toBeTruthy();
    expect(world().pendingMoveBy).toBe('gm-1');
    table.client('pl-1').click(card._id, '[data-action="sf-reach-milestone"]');
    await table.settle();
    expect(milestones(), 'setup: the ⚑ press posted its move once').toHaveLength(1);
    expect(heldFor(milestones()[0]), 'held at the lock, and stamped so').toBe('lock');
    expect(vow.system.current).toBe(0);

    await table.reload('gm-1');               // the narration in flight dies with the page
    await table.settle();
    narration.release();                      // its reply reaches a closed tab
    await table.drain(5_000).catch(() => {});
    await table.settle();

    expect(world().pendingMove, 'the stale lock is freed at load').toBe(false);
    expect({ ticks: vow.system.current, held: heldFor(milestones()[0]) }).toEqual({ ticks: 8, held: null });
    expect(moveCards().filter(c => /Reach a Milestone/i.test(c.content ?? '')), 'rolled once').toHaveLength(1);
  }, 60_000);

  it('two GMs, the holder reloads: the other GM rolls it at Begin — once, and the holder back again does not', async () => {
    await seat({ gms: [USERS.GM, USERS.GM2], inPlay: false });
    await pickFulfilBeforeSession();          // held on gm-1, the canonical GM

    await table.leave('gm-1');                // gm-1's page goes: gm-2 is canonical
    await beginSession('gm-2');
    expect(moveCards(), 'gm-2 read the hold back and rolled it').toHaveLength(1);

    await table.reload('gm-1');               // gm-1's fresh page, canonical again
    await table.settle(); await table.drain();
    await someWriteLands('gm-1');
    expect(moveCards(), 'never a second time').toHaveLength(1);
    expect(heldFor(fulfils()[0])).toBeNull();
  }, 60_000);

  it('two GMs, the holder reloads before Begin and is canonical again: rolled once, not once per GM', async () => {
    await seat({ gms: [USERS.GM, USERS.GM2], inPlay: false });
    await pickFulfilBeforeSession();

    await table.reload('gm-1');               // gm-2 reads it back while gm-1 loads; gm-1 reads it back at its ready
    await table.settle(); await table.drain();
    expect(moveCards()).toHaveLength(0);

    await beginSession('gm-1');
    await someWriteLands('gm-2');
    expect(moveCards(), 'rolled once').toHaveLength(1);
  }, 60_000);

  it('a hand-over that arrives after the held move ran does not roll it again', async () => {
    await seat({ inPlay: false });
    await pickFulfilBeforeSession();
    await beginSession('gm-1');
    expect(moveCards()).toHaveLength(1);

    const gm = table.client('gm-1');
    const res = await gm.run(() => gm.index.holdHandedOverForcedMoves({ messageIds: [fulfils()[0]._id] }, { requesterIsGM: true }));
    await table.settle(); await table.drain();
    expect(res).toEqual({ held: 0 });
    expect(moveCards(), 'not rolled a second time').toHaveLength(1);
  }, 60_000);

  it('a held mark the GM\'s page cannot read back as a move: its card is handed back and the table told "Not rolled"', async () => {
    await seat({ inPlay: false });
    const gm = table.client('gm-1');
    const card = await gm.run(() => globalThis.ChatMessage.create({
      content: '<div class="sf-ptp-card">Which vow?</div>', flags: { [MODULE_ID]: { whichVowCard: true, actorId: 'pc-1', resolved: true } },
    }));
    // A GM's post whose stamp says it is held, but that carries no forced move to roll.
    const odd = await gm.run(() => globalThis.ChatMessage.create({
      content: 'I end this.', speaker: { actor: 'pc-1', alias: 'Kira' },
      flags: { [MODULE_ID]: { heldFor: 'lock', sourceCard: { messageId: card.id, claim: 'resolved', value: true, release: false } } },
    }));
    await table.settle();

    await table.reload('gm-1');
    await table.settle(); await table.drain();
    expect(table.world.message(card.id).flags[MODULE_ID].resolved, 'its card is pressable again').toBe(false);
    const told = table.cards(f => f.moveNotRolledNotice === 'lost');
    expect(told, 'told "Not rolled"').toHaveLength(1);
    expect(told[0].whisper).toEqual(expect.arrayContaining(['gm-1', 'pl-1']));
    expect(heldFor(odd), 'its stamp came off').toBeNull();
    expect(moveCards()).toHaveLength(0);
  }, 60_000);

  it('a hold whose stamp the world will not clear is not rolled — it waits for a write that lands, then rolls once', async () => {
    await seat({ inPlay: false });
    await pickFulfilBeforeSession();
    const forcedId = fulfils()[0]._id;
    const stopRefusing = table.interceptWrites((w) => (w.kind === 'message.update' && w.id === forcedId
      && Object.prototype.hasOwnProperty.call(w.changes ?? {}, `flags.${MODULE_ID}.heldFor`) && w.changes[`flags.${MODULE_ID}.heldFor`] === null
      ? new Error('the world refused the write') : undefined));

    await beginSession('gm-1');
    expect(moveCards(), 'not rolled while it still says held: a reload would roll it again').toHaveLength(0);
    expect(heldFor(fulfils()[0])).toBe('session');

    stopRefusing();
    await someWriteLands('gm-1');
    expect(moveCards(), 'rolled once the clear lands').toHaveLength(1);
    expect(heldFor(fulfils()[0])).toBeNull();
  }, 60_000);
});
