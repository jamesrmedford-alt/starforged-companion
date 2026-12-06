/**
 * UI05.1 · ROUND-ENTER-IME-SUBMIT — fifteenth bug audit probe
 *
 * Scenario: a player types their action in the Batch Mode Round window with an
 * IME (Japanese, Chinese, Korean). Pressing Enter to commit the composition
 * fires keydown with key "Enter" and isComposing true.
 *
 * Correct: the keydown is ignored while composing — no preventDefault, nothing
 *   relayed; the half-composed text stays in the box.
 * Today:   the keydown handler in _renderHTML checks only key === "Enter" and
 *   !shiftKey, so it calls #onSubmit and the half-written action is relayed.
 *
 * Real path: RoundWindowApp._renderHTML attaches the keydown listener to the
 *   textarea[name='sf-round-text']; the listener calls #onSubmit → #send →
 *   requestGmAction("batch.submit").
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { StubElement, StubEvent } from '../../helpers/cardDom.js';

const relayed = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../../src/multiplayer/gmRelay.js', async (importOriginal) => ({
  ...(await importOriginal()),
  requestGmAction: vi.fn(async (kind, payload) => { relayed.calls.push({ kind, payload }); return { ok: true, relayed: true }; }),
}));

const MODULE_ID = 'starforged-companion';
const NOW = '2026-11-06T10:00:00.000Z';
let RoundWindowApp, registerBatchModeSettings, R, savedDocument;

beforeAll(async () => {
  ({ RoundWindowApp } = await import('../../../src/ui/roundWindow.js'));
  ({ registerBatchModeSettings } = await import('../../../src/batch/driver.js'));
  R = await import('../../../src/batch/round.js');
}, 60_000);

const tick = () => new Promise(r => setTimeout(r, 0));

async function renderWindow() {
  const round = R.createRound({ id: 'r1', number: 2, sessionId: 's1', now: NOW, participants: [
    { userId: game.user.id, userName: 'Me', actorId: 'pc-me', actorName: 'Kira' },
  ] });
  game.settings._store.set(`${MODULE_ID}.batchMode.round`, round);
  const app = new RoundWindowApp();
  const context = await app._prepareContext({});
  app.element = await app._renderHTML(context, {});
  return app;
}

function press(app, init) {
  const input = app.element.querySelector("textarea[name='sf-round-text']");
  input.value = 'わたしは';
  const ev = new StubEvent('keydown', { bubbles: true });
  Object.assign(ev, init);
  input.dispatchEvent(ev);
  return ev;
}

beforeEach(() => {
  relayed.calls.length = 0;
  registerBatchModeSettings();
  game.settings._store.set(`${MODULE_ID}.batchMode.enabled`, true);
  game.settings._store.set(`${MODULE_ID}.batchMode.draft`, '');
  game.settings._store.set(`${MODULE_ID}.campaignState`, { sessionActive: true, currentSessionId: 's1' });
  savedDocument = globalThis.document;
  globalThis.document = { createElement: (tag) => new StubElement(tag), activeElement: null };
});
afterEach(() => {
  globalThis.document = savedDocument;
  for (const k of ['batchMode.enabled', 'batchMode.round', 'batchMode.draft', 'campaignState']) game.settings._store.delete(`${MODULE_ID}.${k}`);
});

describe('UI05.1 — Enter that commits an IME composition does not submit the action', () => {
  it('control: a plain Enter (not composing) submits the typed action', async () => {
    const app = await renderWindow();
    const ev = press(app, { key: 'Enter', shiftKey: false, isComposing: false });
    for (let i = 0; i < 5; i++) await tick();
    expect(ev.defaultPrevented).toBe(true);
    expect(relayed.calls.map(c => c.kind)).toEqual(['batch.submit']);
  });

  it('control: Shift+Enter does not submit', async () => {
    const app = await renderWindow();
    press(app, { key: 'Enter', shiftKey: true, isComposing: false });
    for (let i = 0; i < 5; i++) await tick();
    expect(relayed.calls).toEqual([]);
  });

  it('Enter during composition (isComposing true, keyCode 229) relays nothing', async () => {
    const app = await renderWindow();
    const ev = press(app, { key: 'Enter', shiftKey: false, isComposing: true, keyCode: 229 });
    for (let i = 0; i < 5; i++) await tick();
    expect(ev.defaultPrevented, 'the IME needs the default to commit the composition').toBe(false);
    expect(relayed.calls).toEqual([]);
  });
});
