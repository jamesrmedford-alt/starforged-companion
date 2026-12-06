/**
 * FCB03.2 · STRIKE-PROPAGATE-BEFORE-PERSIST — fifteenth bug audit probe
 *
 * Scenario: the GM opens the Correct-a-fact dialog from a Narrative Review card
 * and clicks Strike on a scene truth whose Lore copy is in the session's lore
 * journal. While the Strike's propagation writes run (the lore page write), the
 * scene ends: the store now holds another scene.
 *
 * Correct: a strike the world did not take (persistSceneLedgerFields returns
 *   false, "the scene changed meanwhile — not persisted") takes nothing back:
 *   the lore copy stays (as strikeEarlierSceneTruth does: persist first,
 *   propagate after it lands), or at least the strike is kept somewhere.
 * Today:   handleRowAction runs `await propagateRetraction(struck, working)`
 *   BEFORE `await persistCorrection(...)`, and persistCorrection discards the
 *   boolean. The lore entry is retracted while no strike was stored anywhere.
 *
 * Real path: openCorrectionDialog -> Strike button -> handleRowAction
 *   'strike-truth' -> propagateRetraction (retractSessionLore) ->
 *   persistSceneLedgerFields.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { openCorrectionDialog } from '../../../src/factContinuity/correctionDialog.js';
import { applySidecar } from '../../../src/factContinuity/ledgers.js';
import { recordLoreDiscovery, getConfirmedLore } from '../../../src/world/worldJournal.js';
import { installJournalMock } from '../../helpers/fullStateFixture.js';
import { parseHTML, setListenerResultSink } from '../../helpers/cardDom.js';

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
}

const stored = () => game.settings.get(MODULE_ID, 'campaignState');

let installed, pending;
beforeEach(() => {
  installed = installJournalMock();
  pending = [];
  setListenerResultSink((p) => pending.push(p));
  global.foundry.applications.api.DialogV2 = FakeDialogV2;
});
afterEach(() => {
  setListenerResultSink(null);
  delete global.foundry.applications.api.DialogV2;
  game.settings._store.delete(KEY);
  installed.restore();
});

async function setup() {
  const cs = {
    currentSessionId: 'sess-1', sessionNumber: 2, currentSceneId: 'sc-1',
    sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-1' }, connectionIds: [],
  };
  applySidecar({ newTruths: [{ subject: 'scene', fact: 'the cargo hatch is welded shut' }], stateChanges: [] }, { campaignState: cs });
  await recordLoreDiscovery('The hatch', { text: 'The cargo hatch is welded shut.', confirmed: true, narratorAsserted: true, sessionId: 'sess-1' }, cs);
  game.settings._store.set(KEY, cs);
  await openCorrectionDialog({ flags: { [MODULE_ID]: { matchedEntityIds: [] } } });
  return { dlg: FakeDialogV2.last, cs };
}

/** The scene ends while the lore page is being written (the propagation's awaited write). */
function endSceneDuringLoreWrite() {
  for (const j of installed.journals.values()) {
    for (const page of j.pages?.contents ?? []) {
      const orig = page.update?.bind(page);
      if (!orig) continue;
      page.update = async (...args) => {
        const res = await orig(...args);
        await game.settings.set(MODULE_ID, 'campaignState', {
          ...stored(), currentSceneId: 'sc-2', sceneTruths: [], sceneState: { bySubject: {}, sceneId: 'sc-2' },
        });
        return res;
      };
    }
  }
}

describe('Strike in the correction dialog', () => {
  it('control: a Strike the store takes retracts the truth and its lore copy', async () => {
    const { dlg, cs } = await setup();
    expect(getConfirmedLore(cs)).toHaveLength(1);
    dlg.element.querySelector('[data-action="strike-truth"]').click();
    await Promise.all(pending);
    expect(stored().sceneTruths.find(t => t.fact.includes('welded'))?.retracted).toBe(true);
    expect(getConfirmedLore(stored())).toHaveLength(0);
  });

  it('a Strike the store refuses (the scene ended meanwhile) leaves the lore copy standing', async () => {
    const { dlg } = await setup();
    endSceneDuringLoreWrite();
    dlg.element.querySelector('[data-action="strike-truth"]').click();
    await Promise.all(pending);
    expect(stored().currentSceneId, 'the scene did change (setup)').toBe('sc-2');
    const struckKept = JSON.stringify(stored().sessionRetractions ?? null).includes('welded');
    // Fails today: 0 — the lore was retracted although no strike was stored.
    expect(struckKept ? 0 : getConfirmedLore(stored()).length, 'confirmed lore copies of an unstored strike').toBe(1);
  });
});
