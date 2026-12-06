/**
 * NARP05.1 · ECHOED-QUOTE-DROPS-REAL-LINE — fifteenth bug audit probe
 *
 * Scenario: the narrator's reply is narration followed by a closing standalone
 * spoken line, e.g. 'She says nothing, then no word comes.\n\n"No."'. The prose
 * never quotes "No." earlier; the word merely appears in the narration.
 *
 * Correct: only a closing line that repeats a quote the prose already gave is
 *   dropped (decisions.md "A closing quote said again is mended in code"; the
 *   unit test pins 'a lone quote said nowhere before, stands').
 * Today:   `before` is the whole earlier body flattened by quoteKey, narration
 *   included, so ' no ' is found in it and the NPC's real closing line is cut.
 *
 * Real path: withoutEchoedQuote (proseVariety.js), called on every narration
 *   by applyNarratorSidecar (narrator.js:7716, :7723).
 */
import { describe, it, expect } from 'vitest';
import { withoutEchoedQuote } from '../../../src/narration/proseVariety.js';

describe('NARP05.1 — a closing line is dropped only when the prose quoted it', () => {
  it('control: a true echo of an earlier quote is mended', () => {
    const p = '"It does that," Tamsin says.\n\n<npc>"It does that,"</npc>';
    expect(withoutEchoedQuote(p)).toBe('"It does that," Tamsin says.');
  });

  it('control: a lone quote whose words appear nowhere before stands', () => {
    const p = 'She looks up.\n\n"Not today."';
    expect(withoutEchoedQuote(p)).toBe(p);
  });

  it('a closing "No." survives when "no" is only a narration word', () => {
    const p = 'She looks at the floor and says nothing, then no word comes.\n\n"No."';
    expect(withoutEchoedQuote(p)).toBe(p);
  });

  it('a closing "Go." survives when the prose only says told him to go', () => {
    const p = 'Tamsin told him to go and he did not move.\n\n<npc>"Go."</npc>';
    expect(withoutEchoedQuote(p)).toBe(p);
  });
});
