/**
 * FLW16.1 · DIALOG-STRIKE-SKIPS-NAME-CORRECTION — fifteenth bug audit probe
 *
 * Scenario: the GM sets "the cutter is named the Cinder Wren" while "is named
 * the Ashen Wake" is still live (no strike stands, so nothing is recorded),
 * then presses Strike on the Ashen Wake row of the Correct dialog.
 *
 * Correct: the name change Ashen Wake -> Cinder Wren is recorded on
 *   campaignState.nameChanges, exactly as `!truth strike <id>` records it.
 * Today:   the dialog's strike-truth case never calls nameCorrectionOf, so
 *   nameChanges stays empty and the struck name is named nowhere after the scene.
 *
 * Real path: openCorrectionDialog -> row click -> handleRowAction('strike-truth')
 *   vs applyFactContinuityCommand('!truth strike <id>').
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { openCorrectionDialog } from '../../../src/factContinuity/correctionDialog.js';
import { applyFactContinuityCommand } from '../../../src/factContinuity/chatCommands.js';
import { parseHTML, setListenerResultSink } from '../../helpers/cardDom.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.campaignState`;

class FakeDialogV2 extends EventTarget {
  static last = null;
  constructor(options) { super(); this.options = options; this.element = null; FakeDialogV2.last = this; }
  async render() {
    this.element = parseHTML(`<div class="window-content">${this.options.content}</div>`);
    this.dispatchEvent(new Event('render'));
    return this;
  }
  static async prompt() { return ''; }
}

const truth = (id, text, fact) => ({
  id, subject: { kind: 'text', text }, fact,
  sessionId: 'sess-2', sessionNum: 2, sceneId: 'sc-1', moveId: null,
  source: 'narrator_sidecar', asserter: 'narrator', createdAt: 1,
  retracted: false, retractedBy: null, retractedAt: null, correctedTo: null, migratedTo: null,
});

const stored = () => game.settings.get(MODULE_ID, 'campaignState');
let pending, installed, savedUser;

beforeEach(() => {
  pending = [];
  installed = installJournalMock();
  savedUser = game.user;
  game.user = { isGM: true, id: 'test-user-gm' };
  global.ChatMessage._reset?.();
  setListenerResultSink((p) => pending.push(p));
  global.foundry.applications.api.DialogV2 = FakeDialogV2;
  game.settings._store.set(KEY, {
    currentSessionId: 'sess-2', sessionNumber: 2, currentSceneId: 'sc-1',
    sceneTruths: [truth('tr-ca277abc', 'raider cutter', 'is named the Ashen Wake')],
    sceneState: { bySubject: {}, sceneId: 'sc-1' },
  });
});
afterEach(() => {
  setListenerResultSink(null);
  delete global.foundry.applications.api.DialogV2;
  installed.restore();
  game.user = savedUser;
  game.settings._store.delete(KEY);
});

async function setCinderWren() {
  await applyFactContinuityCommand({ text: '!truth set "raider cutter" is named the Cinder Wren' }, { requesterIsGM: true });
}

describe('FLW16.1 — a dialog Strike of a name truth records the name change', () => {
  it('control: `!truth set` then `!truth strike <id>` records Ashen Wake -> Cinder Wren', async () => {
    await setCinderWren();
    await applyFactContinuityCommand({ text: '!truth strike tr-ca277abc' }, { requesterIsGM: true });
    expect(stored().nameChanges).toEqual([expect.objectContaining({ from: 'Ashen Wake', to: 'Cinder Wren' })]);
  });

  it('control: the dialog lists the live Ashen Wake truth with a Strike button', async () => {
    await setCinderWren();
    await openCorrectionDialog({ flags: { [MODULE_ID]: { matchedEntityIds: [] } } });
    expect(FakeDialogV2.last.element.querySelector('[data-action="strike-truth"][data-truth-id="tr-ca277abc"]')).toBeTruthy();
  });

  it('the dialog Strike of the Ashen Wake after the set records the same change', async () => {
    await setCinderWren();
    await openCorrectionDialog({ flags: { [MODULE_ID]: { matchedEntityIds: [] } } });
    FakeDialogV2.last.element.querySelector('[data-action="strike-truth"][data-truth-id="tr-ca277abc"]').click();
    await Promise.all(pending);
    expect(stored().sceneTruths.find(t => t.id === 'tr-ca277abc')?.retracted, 'the strike landed (setup)').toBe(true);
    // Fails today: undefined — the dialog never records a name change for a Strike.
    expect(stored().nameChanges).toEqual([expect.objectContaining({ from: 'Ashen Wake', to: 'Cinder Wren' })]);
  });
});
