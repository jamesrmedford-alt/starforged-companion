/**
 * WJ02.1 · JOURNAL-CMD-DOUBLE-HYPHEN-TEXT — fifteenth bug audit probe
 *
 * Scenario: the GM types `!journal lore "The Gate" confirmed -- it opens at dawn`.
 * Correct: the documented "--" separator is consumed; text is 'it opens at dawn'.
 * Today:   the separator class matches one '-', so text is '- it opens at dawn'.
 *
 * Real path: chat `!journal` command (src/index.js) -> parseJournalCommand.
 */
import { describe, it, expect } from 'vitest';
import { parseJournalCommand } from '../../../src/world/worldJournal.js';

describe('!journal separator forms', () => {
  it('control: em-dash separator yields clean text', () => {
    expect(parseJournalCommand('!journal lore "The Gate" confirmed — it opens at dawn').text).toBe('it opens at dawn');
  });
  it('control: single hyphen separator yields clean text', () => {
    expect(parseJournalCommand('!journal lore "The Gate" confirmed - it opens at dawn').text).toBe('it opens at dawn');
  });
  it('double hyphen separator yields clean text', () => {
    expect(parseJournalCommand('!journal lore "The Gate" confirmed -- it opens at dawn').text).toBe('it opens at dawn');
  });
});
