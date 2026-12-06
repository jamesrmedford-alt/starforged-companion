/* global makeTestActor */
/**
 * SESS05.1 · PRIVATE-CURRENT-LINE-SENT-TWICE — fifteenth bug audit probe
 * (INCOMPLETE-FIX of issue #362 AC80, which stopped the narrator being sent a line twice)
 *
 * Scenario: a player opens the Private Channel and types "Do you remember my
 * mother's ring?" and presses Send. #onSend files the line on this.turns before
 * the call, then sends this.turns as transcriptTurns AND the same line as
 * playerMessage.
 *
 * Correct: the narrator prompt holds the current line once (as PLAYER MESSAGE);
 *   the transcript block holds only the prior turns.
 * Today:   the line is under "## PRIVATE TRANSCRIPT THIS SESSION" (as the last
 *   turn) and again under "## PLAYER MESSAGE".
 *
 * Real path: PrivateChannelApp send action (#onSend, app.js) → requestPrivateNarration
 *   (narrate.js) → buildPrivateContext (context.js) → apiPost (stubbed at api-proxy).
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('../../../src/api-proxy.js', () => ({ apiPost: vi.fn() }));

import { PrivateChannelApp } from '../../../src/private-channel/app.js';
import { _resetBuffers } from '../../../src/private-channel/transcript.js';
import { apiPost } from '../../../src/api-proxy.js';

const MODULE_ID = 'starforged-companion';
const STATE_KEY = `${MODULE_ID}.campaignState`;
let saved, journals;

function makeJournal(data) {
  const pages = [];
  const journal = {
    id: `je-${journals.length}`, name: data.name, ownership: data.ownership ?? {},
    flags: JSON.parse(JSON.stringify(data.flags ?? {})),
    pages: { get contents() { return pages; } },
    createEmbeddedDocuments: async (_t, docs) => {
      const made = docs.map((d) => {
        const page = { ...d, id: `pg-${pages.length}`, flags: JSON.parse(JSON.stringify(d.flags ?? {})) };
        page.update = async (u) => { Object.assign(page, u); };
        return page;
      });
      pages.push(...made);
      return made;
    },
    setFlag: async (m, k, v) => { (journal.flags[m] ??= {})[k] = v; },
    update: async () => {},
  };
  return journal;
}

const typed = (app, text) => { app.element = { querySelector: (s) => (s === '[data-pc-input]' ? { value: text } : null) }; };
const send  = (app, text) => { typed(app, text); return PrivateChannelApp.DEFAULT_OPTIONS.actions.send.call(app, {}, null); };
const count = (hay, needle) => hay.split(needle).length - 1;

beforeEach(() => {
  _resetBuffers();
  journals = [];
  saved = { journal: global.game.journal, users: global.game.users, JE: global.JournalEntry, folders: global.game.folders };
  global.game.journal = {
    get contents() { return journals; },
    getName: (n) => journals.find(j => j.name === n) ?? null,
    find: (fn) => journals.find(fn) ?? null,
  };
  global.JournalEntry = { create: async (data) => { const j = makeJournal(data); journals.push(j); return j; } };
  global.game.folders = { find: () => ({ id: 'folder-sfc' }) };
  global.game.actors._setAll([makeTestActor({ id: 'pc-dax', name: 'Dax', ownership: { 'player-1': 3 } })]);
  const users = new Map([['player-1', { id: 'player-1', name: 'Sam', isGM: false, active: true, character: { id: 'pc-dax', name: 'Dax' } }]]);
  global.game.users = { get: (id) => users.get(id) ?? null, get contents() { return [...users.values()]; } };
  game.settings._store.set(STATE_KEY, { currentSessionId: 'ses-1', characterIds: ['pc-dax'] });
  game.settings._store.set(`${MODULE_ID}.claudeApiKey`, 'sk-ant-test');
  apiPost.mockReset().mockResolvedValue({ content: [{ type: 'text', text: 'The ring she pressed into your palm.' }] });
});

afterEach(() => {
  _resetBuffers();
  PrivateChannelApp._resetInstances();
  global.game.actors._reset();
  global.game.journal = saved.journal;
  global.game.users = saved.users;
  global.JournalEntry = saved.JE;
  global.game.folders = saved.folders;
  game.settings._store.delete(STATE_KEY);
  game.settings._store.delete(`${MODULE_ID}.claudeApiKey`);
});

const LINE = "Do you remember my mother's ring?";

describe('the private narrator prompt for a sent line', () => {
  it('holds the current line once, not in both the transcript and PLAYER MESSAGE', async () => {
    const app = await PrivateChannelApp.open({ userId: 'player-1' });
    await send(app, LINE);
    expect(apiPost).toHaveBeenCalledTimes(1);
    const prompt = apiPost.mock.calls[0][2].messages[0].content;
    expect(count(prompt, LINE)).toBe(1);
  });

  it('control: the second send repeats only the earlier exchange in the transcript, and the new line is in PLAYER MESSAGE', async () => {
    const app = await PrivateChannelApp.open({ userId: 'player-1' });
    await send(app, LINE);
    await send(app, 'What would she think?');
    const prompt = apiPost.mock.calls[1][2].messages[0].content;
    expect(prompt).toContain('## PLAYER MESSAGE\n\nWhat would she think?');
    expect(count(prompt, LINE)).toBe(1);               // earlier line appears once, in the transcript
    expect(prompt).toContain('Narrator: The ring she pressed into your palm.');
  });
});
