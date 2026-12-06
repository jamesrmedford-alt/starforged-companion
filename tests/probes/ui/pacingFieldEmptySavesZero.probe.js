/**
 * UI01.1 · PACING-FIELD-EMPTY-SAVES-ZERO — fifteenth bug audit probe
 *
 * Scenario: the GM blanks the Combat pacing dial input (type=number allows it)
 * and presses Save Pacing Settings; likewise blanks the Ship token snap radius
 * and presses Save on the Fact Continuity pane.
 *
 * Correct: an empty field is not a number: the dial keeps the default 9 and the
 *   snap radius the default 1 (the sibling reads — densityWindow, maxLedgerTokens
 *   — all fall back on an empty field via `Number(x) || fallback`).
 * Today:   Number('') is 0, which is finite, so 0 is clamped and written: Combat
 *   reads "almost never a move" and the snap radius becomes exact-cell.
 *
 * Real path: SettingsPanelApp.DEFAULT_OPTIONS.actions.savePacingSettings /
 *   saveFactContinuitySettings (the Save buttons' data-action handlers).
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { SettingsPanelApp } from '../../../src/ui/settingsPanel.js';

const MODULE_ID = 'starforged-companion';

function panelWith(values) {
  const app = Object.create(SettingsPanelApp.prototype);
  const el = {
    querySelector(sel) {
      const m = sel.match(/name="([^"]+)"/);
      const name = m?.[1];
      return name in values ? { value: values[name], checked: true } : null;
    },
  };
  Object.defineProperty(app, 'element', { value: el });
  app.render = () => {};
  return app;
}
const setting = (key) => game.settings._store.get(`${MODULE_ID}.${key}`);

beforeEach(() => {
  game.settings._store.clear();
  game.user = { id: 'gm-1', isGM: true };
});

describe('UI01.1 — empty number fields do not save 0', () => {
  it('control: a filled Combat dial saves its value and a blank density window falls back', async () => {
    const app = panelWith({ 'pacing.dial.combat': '4', 'pacing.densityWindow': '' });
    await SettingsPanelApp.DEFAULT_OPTIONS.actions.savePacingSettings.call(app, {}, {});
    expect(setting('pacing.dial.combat')).toBe(4);
    expect(setting('pacing.densityWindow')).toBe(5);
  });

  it('a blank Combat dial keeps the default 9', async () => {
    const app = panelWith({ 'pacing.dial.combat': '' });
    await SettingsPanelApp.DEFAULT_OPTIONS.actions.savePacingSettings.call(app, {}, {});
    expect(setting('pacing.dial.combat')).toBe(9);
  });

  it('a blank Ship token snap radius keeps the default 1', async () => {
    const app = panelWith({ 'factContinuity.shipTokenSnapRadius': '' });
    await SettingsPanelApp.DEFAULT_OPTIONS.actions.saveFactContinuitySettings.call(app, {}, {});
    expect(setting('factContinuity.shipTokenSnapRadius')).toBe(1);
  });
});
