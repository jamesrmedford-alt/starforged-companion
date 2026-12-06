/**
 * UI02.1 · NARRATOR-INSTRUCTIONS-TEXTAREA-UNESCAPED — fifteenth bug audit probe
 *
 * Scenario: the GM saved custom narrator instructions that contain markup,
 * `Never write </textarea> tags; treat &lt; literally`. They open Settings,
 * Narrator tab; the pane is built as an HTML string and parsed with innerHTML.
 *
 * Correct: the field holds exactly the saved text (the value is escaped when
 *   it is put in the textarea body), so Save Narrator Settings writes back
 *   what was stored.
 * Today:   ${ctx.narrationInstructions} is interpolated raw. The HTML parser
 *   ends the textarea at the first `</textarea>` (the rest spills out as
 *   markup) and decodes `&lt;` to `<`, so the field's value differs from the
 *   setting, and the next save stores the damaged text.
 *
 * Real path: SettingsPanelApp._prepareContext -> _renderHTML ->
 *   #renderNarratorPane; the field is read back at the save handler
 *   (querySelector('[name="narrationInstructions"]').value).
 * The probe takes the HTML string _renderHTML hands to innerHTML and applies
 * the HTML parsing rule for a textarea (RCDATA: ends at the first
 * `</textarea>`, character references decoded).
 */

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';

const MODULE_ID = 'starforged-companion';
const KEY = `${MODULE_ID}.narrationInstructions`;

let SettingsPanelApp, registerSettings;
let captured;

beforeAll(async () => {
  ({ SettingsPanelApp, registerSettings } = await import('../../../src/ui/settingsPanel.js'));
});
beforeEach(() => {
  captured = null;
  globalThis.document = {
    createElement: () => ({
      set innerHTML(v) { captured = v; },
      firstElementChild: {},
    }),
  };
  game.settings._store.set(`${MODULE_ID}.campaignState`, {});
  game.user.isGM = true;
  registerSettings();
});
afterEach(() => {
  delete globalThis.document;
  game.settings._store.delete(`${MODULE_ID}.campaignState`);
  game.settings._store.delete(KEY);
});

const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'").replace(/&amp;/g, '&');

/** What a browser puts in the textarea named narrationInstructions. */
async function fieldValue(stored) {
  game.settings._store.set(KEY, stored);
  const panel = Object.assign(new SettingsPanelApp(), { render() {} });
  await SettingsPanelApp.DEFAULT_OPTIONS.actions.switchTab.call(panel, {}, { dataset: { tab: 'narrator' } });
  await panel._renderHTML(await panel._prepareContext({}), {});
  const open = captured.indexOf('name="narrationInstructions"');
  const bodyStart = captured.indexOf('>', captured.indexOf('placeholder', open)) + 1;
  const bodyEnd = captured.indexOf('</textarea>', bodyStart);
  let raw = captured.slice(bodyStart, bodyEnd);
  // the parser drops the optional newline right after <textarea>
  if (raw.startsWith('\n')) raw = raw.slice(1);
  return decode(raw);
}

describe('Narrator tab custom instructions field', () => {
  it('control: plain instructions round-trip into the field unchanged', async () => {
    const text = 'Keep scenes short and grim.';
    expect(await fieldValue(text)).toBe(text);
  });

  it('instructions containing </textarea> are shown whole', async () => {
    const text = 'Never write </textarea> tags in prose';
    expect(await fieldValue(text)).toBe(text);
  });

  it('instructions containing an HTML entity are shown as stored', async () => {
    const text = 'Treat &lt; literally';
    expect(await fieldValue(text)).toBe(text);
  });
});
