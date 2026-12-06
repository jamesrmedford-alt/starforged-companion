/**
 * FCB01.1 · AUDIT-TRUNC-NO-SALVAGE — fifteenth bug audit probe
 *
 * Scenario: the Haiku consistency audit's reply hits max_tokens part-way
 * through the contradictions array: two complete findings, then a third cut
 * off mid-object.
 *
 * Correct: the complete findings are kept (the call site's own comment says
 *   "the parse below salvages what it can, but catches beyond the cut are
 *   lost") — the cut-off element is dropped and the earlier catches are carded.
 * Today:   JSON.parse fails, the fallback regex takes first '{' to last '}'
 *   (an unbalanced prefix), the second parse fails too, and the result is
 *   { contradictions: [], parsed: false }: every catch is lost.
 *
 * Real path: runConsistencyCheck -> callHaiku -> parseAuditResponse
 *   (narrator.js calls runConsistencyCheck on the GM's client).
 */

import { describe, it, expect } from 'vitest';
import { parseAuditResponse } from '../../../src/factContinuity/consistencyCheck.js';

const one = (s, v, c) =>
  `{"subject":"${s}","violated":"${v}","evidence":"e","kind":"truth","confidence":"${c}"}`;

describe('FCB01.1 AUDIT-TRUNC-NO-SALVAGE', () => {
  it('control: a complete reply parses and keeps every finding', () => {
    const raw = `{"contradictions":[${one('a', 'b', 'high')},${one('d', 'e', 'high')}]}`;
    const r = parseAuditResponse(raw, { withStatus: true });
    expect(r.parsed).toBe(true);
    expect(r.contradictions.map(c => c.subject)).toEqual(['a', 'd']);
  });

  it('a reply truncated mid-array keeps the complete findings', () => {
    const raw = `{"contradictions":[${one('a', 'b', 'high')},${one('d', 'e', 'high')},{"subject":"x","violated":"y`;
    const r = parseAuditResponse(raw, { withStatus: true });
    expect(r.contradictions.map(c => c.subject)).toEqual(['a', 'd']);
  });
});
