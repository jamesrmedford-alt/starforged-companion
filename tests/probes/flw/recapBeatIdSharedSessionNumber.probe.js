/**
 * FLW30.2 · RECAP-BEAT-ID-COLLISION-SHARED-SESSION-NUMBER — fifteenth bug audit probe
 *
 * Scenario: a world is opened for prep after session 3 ended unbegun; play (a Swear an
 * Iron Vow) happens in that never-begun session, then mintSession hands number 3 on
 * (decisions.md D12) so the next session is also number 3 and holds its own beats.
 * The recap source is built from readRecord over both pages.
 *
 * Correct: every recap citation id names exactly one beat, so ids has no duplicates
 *   and a cited id resolves to a single beat.
 * Today:   both sessions are keyed `s3`, so the earlier session's lasting vow and the
 *   latest session's first beat are both `s3-1`; ids holds 's3-1' twice.
 *
 * Real path: readRecord (read.js number = begun.number ?? page.number) -> recapSource
 *   (recapView.js key `s${session.number}`), reached by narrator getCampaignRecap.
 */
import { describe, it, expect } from 'vitest';
import { recapSource } from '../../../src/record/recapView.js';
import { readRecord } from '../../../src/record/read.js';

let n = 0;
const ev = (k, { s, who = {}, ref = {}, d = {}, text } = {}) => {
  n += 1;
  return { id: `e${n}`, k, at: n * 1000, seq: n, s, scene: 'sc-1',
    who: { user: who.user ?? null, actor: who.actor ?? null }, ref, d, ...(text !== undefined ? { text } : {}) };
};
const page = (sessionId, number, createdAt, events) => ({
  pageId: `p-${sessionId}`, sessionId, number, name: `Session ${number}`, createdAt, story: '',
  record: { v: 1, sessionId, events: Object.fromEntries(events.map(e => [e.id, e])) },
});
const read = (pages) => readRecord({ session: 'campaign' }, {
  pages, currentSessionId: pages.at(-1).sessionId,
  nameOf: (id) => ({ 'pc-mira': 'Mira Kestrel' })[id] ?? null, otherNames: ['Mira Kestrel'],
});
const vow = (s) => [ev('move.resolved', { s, who: { actor: 'pc-mira' }, ref: { res: `r-${s}` }, d: { moveId: 'swear_an_iron_vow', moveName: 'Swear an Iron Vow', statUsed: 'heart', outcome: 'weak_hit' } })];
const compel = (s) => [ev('move.resolved', { s, who: { actor: 'pc-mira' }, ref: { res: `c-${s}` }, d: { moveId: 'compel', moveName: 'Compel', statUsed: 'heart', outcome: 'strong_hit' } })];

describe('recap citation ids are unique across sessions', () => {
  it('control: two sessions with different numbers get distinct ids', () => {
    const src = recapSource({ read: read([page('sess-a', 2, 1, vow('sess-a')), page('sess-b', 3, 2, compel('sess-b'))]) });
    expect(src.ids).toEqual(['s2-1', 's3-1']);
    expect(new Set(src.ids).size).toBe(src.ids.length);
  });

  it('two sessions sharing number 3 (an unbegun one handed its number on) have no duplicate ids', () => {
    const src = recapSource({ read: read([page('sess-a', 3, 1, vow('sess-a')), page('sess-b', 3, 2, compel('sess-b'))]) });
    expect(src.ids.length, 'both beats are in the source (setup)').toBe(2);
    expect(new Set(src.ids).size, `ids: ${JSON.stringify(src.ids)}`).toBe(src.ids.length);
  });
});
