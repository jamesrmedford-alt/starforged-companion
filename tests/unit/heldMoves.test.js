/**
 * STARFORGED COMPANION
 * tests/unit/heldMoves.test.js
 *
 * FORCED-MOVE-HOLD-RELOAD (issue #407): the stamp a held move carries on its
 * message (src/moves/heldMoves.js) — the one store a reloaded page, or the GM
 * taking over, reads the holds back from. Two promises the pages rely on:
 *
 *   - a client's writes of one message's stamp run in order, so a clear never
 *     overtakes the stamp it clears (a stamp landing after its clear would
 *     leave a hold that already ran to be run again at the next load);
 *   - a page takes a hold to run it only while its message still says it is
 *     held — "elsewhere" when another page took it, "memory" when this page's
 *     own stamp never landed (the hold is this page's alone), "refused" when
 *     the world will not clear it (run, a reload would run it twice);
 *   - no wait is for good: a write with no answer is given up after
 *     WORLD_WRITE_WAIT_MS (issue #347 AB05's bound).
 *
 * The table-level proof is heldMoveSurvivesGmReload.test.js and the batch
 * files' reload cases.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { HELD_FOR, heldForOf, markHeldFor, heldStateOf, takeHeldFor } from '../../src/moves/heldMoves.js';
import { WORLD_WRITE_WAIT_MS } from '../../src/multiplayer/settleWithin.js';
import { deferred } from '../helpers/faults.js';

const MODULE_ID = 'starforged-companion';
let seq = 0;
let savedMessages;
const live = new Map();

/** A chat message whose update applies flat flag paths — held on `gate` while one is set, refused while `refuse` is. */
function message() {
  const m = {
    id: `msg-${++seq}`, flags: { [MODULE_ID]: {} }, writes: [], gate: null, refuse: false,
    async update(changes) {
      if (m.gate) await m.gate;
      if (m.refuse) throw new Error('the world refused the write');
      for (const [path, value] of Object.entries(changes)) {
        m.writes.push(value);
        m.flags[MODULE_ID][path.split('.').at(-1)] = value;
      }
      return m;
    },
  };
  live.set(m.id, m);
  return m;
}

beforeEach(() => {
  savedMessages = globalThis.game.messages;
  globalThis.game.messages = { get: (id) => live.get(id) ?? null, contents: [] };
});
afterEach(() => {
  globalThis.game.messages = savedMessages;
  live.clear();
});

describe('FORCED-MOVE-HOLD-RELOAD — a held move\'s stamp', () => {
  it('a clear waits for the stamp still on its way, so it is never left behind it', async () => {
    const m = message();
    const gate = deferred();
    m.gate = gate.promise;
    const stamped = markHeldFor(m, HELD_FOR.ROUND);
    const cleared = markHeldFor(m, null);           // the round took it before the stamp landed
    m.gate = null;
    gate.resolve();
    expect(await stamped).toBe(true);
    expect(await cleared).toBe(true);
    expect(m.writes).toEqual(['round', null]);
    expect(heldForOf(m)).toBeNull();
  });

  it('nothing is written for a stamp the message already says', async () => {
    const m = message();
    await markHeldFor(m, HELD_FOR.LOCK);
    await markHeldFor(m, HELD_FOR.LOCK);
    await markHeldFor(m, null);
    await markHeldFor(m, null);
    expect(m.writes).toEqual(['lock', null]);
  });

  it('a held move is taken once: its stamp comes off, and a second take finds it taken', async () => {
    const m = message();
    await markHeldFor(m, HELD_FOR.SESSION);
    expect(await heldStateOf(m, [HELD_FOR.LOCK, HELD_FOR.SESSION])).toBe('held');
    expect(await takeHeldFor(m, [HELD_FOR.LOCK, HELD_FOR.SESSION])).toBe('taken');
    expect(heldForOf(m)).toBeNull();
    expect(await takeHeldFor(m, [HELD_FOR.LOCK, HELD_FOR.SESSION])).toBe('elsewhere');
  });

  it('a hold another page took since is "elsewhere" here: its stamp landed, and is gone now', async () => {
    const m = message();
    await markHeldFor(m, HELD_FOR.LOCK);
    m.flags[MODULE_ID].heldFor = null;               // another GM's page cleared it and ran the move
    expect(await heldStateOf(m, [HELD_FOR.LOCK])).toBe('elsewhere');
    expect(await takeHeldFor(m, [HELD_FOR.LOCK])).toBe('elsewhere');
  });

  it('a hold whose own stamp the world refused is this page\'s alone ("memory") — still run, as before', async () => {
    const m = message();
    m.refuse = true;
    expect(await markHeldFor(m, HELD_FOR.LOCK)).toBe(false);
    expect(await heldStateOf(m, [HELD_FOR.LOCK])).toBe('memory');
    expect(await takeHeldFor(m, [HELD_FOR.LOCK])).toBe('memory');
  });

  it('a stamp the world will not clear is "refused": still held, so it is not run', async () => {
    const m = message();
    await markHeldFor(m, HELD_FOR.AFTER_ROUND);
    m.refuse = true;
    expect(await takeHeldFor(m, [HELD_FOR.AFTER_ROUND])).toBe('refused');
    expect(heldForOf(m)).toBe('after-round');
    m.refuse = false;
    expect(await takeHeldFor(m, [HELD_FOR.AFTER_ROUND])).toBe('taken');
  });

  it('a stamp of another kind is not this hold: a round\'s hold is not the free-flow drain\'s to take', async () => {
    const m = message();
    await markHeldFor(m, HELD_FOR.ROUND);
    expect(await takeHeldFor(m, [HELD_FOR.LOCK, HELD_FOR.SESSION])).toBe('elsewhere');
    expect(heldForOf(m)).toBe('round');
  });

  it('a refused stamp is this page\'s own hold of that kind only: a round\'s hold is no free-flow "memory"', async () => {
    const m = message();
    m.refuse = true;
    await markHeldFor(m, HELD_FOR.ROUND);
    expect(await takeHeldFor(m, [HELD_FOR.LOCK, HELD_FOR.SESSION])).toBe('elsewhere');
    expect(await heldStateOf(m, [HELD_FOR.ROUND])).toBe('memory');
  });

  it('a clear that never answers is given up after the bound — "refused", so nothing waits on it for good — and once it lands, the hold is this page\'s to run', async () => {
    const m = message();
    await markHeldFor(m, HELD_FOR.LOCK);
    const gate = deferred();
    m.gate = gate.promise;
    vi.useFakeTimers();
    try {
      const take = takeHeldFor(m, [HELD_FOR.LOCK]);
      await vi.advanceTimersByTimeAsync(WORLD_WRITE_WAIT_MS + 1);
      expect(await take).toBe('refused');
      m.gate = null;
      gate.resolve();                                 // the clear lands after it was given up
      await vi.advanceTimersByTimeAsync(1);
      expect(heldForOf(m)).toBeNull();
      expect(await takeHeldFor(m, [HELD_FOR.LOCK]), 'run, never lost').toBe('memory');
    } finally {
      vi.useRealTimers();
    }
  });

  it('control: an unknown stamp value reads as no hold', () => {
    const m = message();
    m.flags[MODULE_ID].heldFor = 'until-tuesday';
    expect(heldForOf(m)).toBeNull();
  });
});
