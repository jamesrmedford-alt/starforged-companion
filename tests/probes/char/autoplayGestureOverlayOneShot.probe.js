/**
 * CHAR05.1 · AUTOPLAY-GESTURE-OVERLAY-ONE-SHOT — fifteenth bug audit probe
 *
 * Scenario: audio.autoplay is on and the player has not clicked the page since
 * load. Narrator card A renders, then card B renders, both before any click.
 *
 * Correct: a card that is claimed (persisted as auto-played) really plays, or
 *   a card that was not played is not claimed: after the first click both A and
 *   B have played (or at least B's id is not in the played-list).
 * Today:   claimAutoplayOnce(B) persists B, but showGestureOverlay returns early
 *   (_gestureOverlayShown is already true) and B's callback is dropped. The click
 *   plays only A; B never auto-plays, and after a reload B is in the played-list.
 *
 * Real path: onNarratorCardRendered -> claimAutoplayOnce -> showGestureOverlay.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('../../../src/audio/cache.js', () => {
  const lookup = vi.fn();
  return {
    cacheKey:        vi.fn(),
    lookup,
    lookupDetailed:  vi.fn(async (hash) => ({ path: (await lookup(hash)) ?? null, browsed: true })),
    write:           vi.fn(),
  };
});

import { onNarratorCardRendered, markAudioClientReady, _resetAutoplayGuardForTests } from '../../../src/audio/index.js';
import { cacheKey, lookup } from '../../../src/audio/cache.js';
import { stopActivePlayback } from '../../../src/audio/playback.js';
import { parseHTML, StubElement, setListenerResultSink } from '../../helpers/cardDom.js';

const MODULE_ID = 'starforged-companion';
const PROSE = 'The hull groaned and held.';

let savedHTMLElement, savedDocument, docClickHandlers;
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0)); };
const mkCard = (id) => ({ id, timestamp: Date.now() + 1000,
  flags: { [MODULE_ID]: { narratorCard: true, narrationText: PROSE } } });
const mkRoot = () => parseHTML(`<div class="sf-narration-prose">${PROSE}</div><button data-action="audioPlayToggle" hidden></button>`);

beforeEach(() => {
  savedHTMLElement = globalThis.HTMLElement;
  globalThis.HTMLElement = StubElement;
  savedDocument = globalThis.document;
  docClickHandlers = [];
  globalThis.document = {
    createElement: (tag) => new StubElement(tag),
    addEventListener: (type, fn) => { if (type === 'click') docClickHandlers.push(fn); },
    removeEventListener: (type, fn) => { docClickHandlers = docClickHandlers.filter(h => h !== fn); },
  };
  setListenerResultSink(() => {});
  foundry.audio.Sound._reset();
  cacheKey.mockResolvedValue('c'.repeat(64));
  lookup.mockResolvedValue(`worlds/test-world/audio/cc/${'c'.repeat(64)}.mp3`);
  for (const [key, value] of Object.entries({
    'audio.enabled': true, 'audio.clientEnabled': true, 'audio.autoplay': true,
    'audio.narratorVoiceId': 'voice-narrator', 'audio.npcVoiceId': 'voice-npc',
  })) game.settings._store.set(`${MODULE_ID}.${key}`, value);
  _resetAutoplayGuardForTests();
  markAudioClientReady();
});

afterEach(async () => {
  await stopActivePlayback();
  setListenerResultSink(null);
  globalThis.HTMLElement = savedHTMLElement;
  globalThis.document = savedDocument;
});

describe('two narrator cards before the first click (AUTOPLAY-GESTURE-OVERLAY-ONE-SHOT)', () => {
  it('both claimed cards auto-play on the first click', async () => {
    await onNarratorCardRendered(mkCard('card-A'), mkRoot());
    await onNarratorCardRendered(mkCard('card-B'), mkRoot());
    for (const h of [...docClickHandlers]) h({ type: 'click' });
    await flush();
    await vi.waitFor(() => expect(foundry.audio.Sound._instances.length).toBeGreaterThan(0));
    await flush();
    // A and B were both persisted as auto-played; both should have played.
    expect(foundry.audio.Sound._instances).toHaveLength(2);
  });

  it('control: once a gesture has been received, a new card auto-plays directly', async () => {
    // The previous test's click recorded the gesture in this module instance.
    await onNarratorCardRendered(mkCard('card-C'), mkRoot());
    await flush();
    await vi.waitFor(() => expect(foundry.audio.Sound._instances.length).toBeGreaterThan(0));
  });
});
