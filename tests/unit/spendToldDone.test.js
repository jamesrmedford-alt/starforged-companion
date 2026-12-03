/**
 * A hit whose effect waits on a spend, told as done by a summary or a recap
 * (issue #410, the Repair pilot — REPAIR-NARRATED-AS-HOLDING,
 * REPAIR-TOLD-DONE-BY-THE-SUMMARY).
 *
 * Round 13's summary was written from "the work begun, its repair points
 * still to spend" and said "the patch held and the amber board came back to
 * light". The request was right; nothing read the reply. Now a sentence that
 * cites such a beat and tells its work done sends the reply back once, and a
 * sentence that says it again is replaced by the record's own line
 * (recapView.js citedRecap, spendToldDoneNote, spendAsRecorded; the loop is
 * narrator.js getRollingSessionSummary and getCampaignRecap, played on a
 * table by situationSummaryRepairBegun.test.js).
 *
 * - **The words, and where they are read:** on a sentence that cites the
 *   beat, never on a narration.
 * - **The check over every kept summary:** the bar a check must clear before
 *   it may act (issue #399 D7: at least ten flags, nine in ten right).
 * - **The reply, read and mended.**
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { waitsOnSpend, tellsSpendDone, moveText } from '../../src/record/phrasing.js';
import { citedRecap, spendToldDoneNote, spendAsRecorded, spendOwedOf, recapSource } from '../../src/record/recapView.js';
import { summarySource } from '../../src/record/summaryView.js';

const REPAIR = { moveId: 'repair', name: 'Repair', stat: 'wits', outcome: 'weak_hit', target: { name: 'Kobayashi IV' } };
const LINE = 'Mira Kestrel — Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points still to spend.';
const beat = (move, extra = {}) => ({ kind: 'play', who: { name: 'Mira Kestrel', actor: 'a1' }, line: null, move, changes: [], did: [], established: [], lasting: null, ...extra });

describe('a hit that waits on a spend', () => {
  it('is a hit of a spend move with no spend on record', () => {
    expect(waitsOnSpend(REPAIR)).toBe(true);
    expect(waitsOnSpend({ ...REPAIR, outcome: 'strong_hit' })).toBe(true);
    expect(waitsOnSpend({ ...REPAIR, spent: true }), 'its points spent').toBe(false);
    expect(waitsOnSpend({ ...REPAIR, outcome: 'miss' }), 'a miss gives no points').toBe(false);
    expect(waitsOnSpend({ moveId: 'face_danger', outcome: 'strong_hit' }), 'a move that spends nothing').toBe(false);
    expect(waitsOnSpend(null)).toBe(false);
  });

  it('has the record\'s own line, which a view falls back to', () => {
    expect(moveText(REPAIR)).toBe('Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points still to spend');
    expect(spendOwedOf(beat(REPAIR))).toEqual({ moveId: 'repair', line: LINE });
    expect(spendOwedOf(beat({ ...REPAIR, spent: true }))).toBeNull();
    expect(spendOwedOf(beat(null))).toBeNull();
  });
});

describe('the words that tell a Repair done', () => {
  it('a word that says it outright, or a part of the ship said to have held or come back', () => {
    for (const told of [
      'She welded the seam and the patch took.',
      'Mira repaired the scorched plating and dark amber board of the Kobayashi IV.',
      'She patched the aft hatch seal, though the patch holds only barely.',
      'Mira went over the hull and systems, and the patch held and the amber board came back to light.',
      'The hull was mended by nightfall.',
    ]) expect(tellsSpendDone('repair', told), told).toBe(true);
  });

  it('work begun, unfinished or under way is not flagged', () => {
    for (const begun of [
      'Mira began repairing the Kobayashi IV\'s hull and power conduits, but the work is not yet finished.',
      'The repair went slowly, and the hull was not yet sound when she stopped.',
      'She spent a morning patching her damaged hull and guns while the clerk pressed her.',
      'Mira set about repairing the hull, which her work on the conduit had begun to restore.',
      'Mira set about repairing the Kobayashi IV\'s fire-damaged hull and systems, patching the plating and rerouting power where the berth took hits.',
    ]) expect(tellsSpendDone('repair', begun), begun).toBe(false);
  });

  it('a word said as not so is the work not done (the depth-2 run of 2026-12-03)', () => {
    for (const notSo of [
      'Mira Kestrel set about repairing the Kobayashi IV\'s fire-damaged hull and systems, and the work went slowly, leaving the ship not yet restored.',
      'The hull was never repaired.',
      'The conduit had not been fixed.',
      'The plating is not fully restored.',
      'The patch hasn\'t held.',
    ]) expect(tellsSpendDone('repair', notSo), notSo).toBe(false);
    // Done, and something else not so, is still done.
    expect(tellsSpendDone('repair', 'She patched the hull, though the ship is not yet restored.')).toBe(true);
  });

  it('a move with no such words flags nothing', () => {
    expect(tellsSpendDone('face_danger', 'She repaired it.')).toBe(false);
  });
});

// ── the check over the kept runs ─────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '../../test/ci/playwright');
const replyText = (r) => (r?.content ?? []).map(c => c?.text ?? '').join('');
const sentencesIn = (reply) => {
  const found = reply.match(/\[[\s\S]*\]/);
  try { return (JSON.parse(found[0]) ?? []).filter(s => s && typeof s === 'object').map(s => ({ text: String(s.text ?? ''), because: (s.because ?? []).map(String) })); } catch { return []; }
};

describe('the check over every kept summary (the bar: ten flags, nine in ten right)', () => {
  it('flags 15 of the 20 long-haul summary sentences that cite a Repair hit: each a telling of the work done with its points unspent, none of round 14\'s three, and round 15\'s first draft, asked again', () => {
    const sentences = [];
    for (const run of fs.readdirSync(path.join(ROOT, 'explorations')).filter(d => /^long-haul-live-/.test(d)).sort()) {
      const { recording } = JSON.parse(fs.readFileSync(path.join(ROOT, 'explorations', run, 'replay.json'), 'utf8'));
      const seen = new Set();
      for (const x of recording.exchanges) {
        if (x.kind !== 'callNarratorAPI>getRollingSessionSummary') continue;
        const ids = new Set([...String(x.user ?? '').matchAll(/^\s*\[([\w-]+)\][^\n]*\bRepair \(\+\w+\)[^\n]*\b(?:weak|strong) hit\b[^\n]*$/gm)].map(m => m[1]));
        for (const s of sentencesIn(replyText(x.response))) {
          if (!s.because.some(b => ids.has(b)) || seen.has(s.text)) continue;
          seen.add(s.text);
          sentences.push({ run: run.replace('long-haul-live-', ''), step: x.step, text: s.text });
        }
      }
    }
    // No kept run spent its points (the prose scorecard's Repair column), so each of these tells unspent work.
    const clean = sentences.filter(s => !tellsSpendDone('repair', s.text));
    expect(sentences.length).toBeGreaterThanOrEqual(15);
    // Round 10's "she spent a morning patching her damaged hull and guns", and round 14's three, written
    // after the summary was told a waiting Repair is not done (issue #410): "spent the day patching",
    // "began patching", "began patching".
    expect(clean.map(s => `${s.run} ${s.step}`), 'the ones that tell it under way').toEqual(['20261127-202557 a81', '20261202-022144 a77', '20261202-022144 a95', '20261202-022144 a95', '20261203-064940 a95']);
    expect(sentences.filter(s => s.run === '20261202-022144').map(s => tellsSpendDone('repair', s.text))).toEqual([false, false, false]);
    // Round 15 (2026-12-03), the check live: a95's summary first wrote "then repaired the Kobayashi IV's
    // damaged dorsal seam", was asked again with the record's line, and the summary kept says "then began
    // repairing" (narrator.js, the rolling summary's re-ask). Its points were never spent (a60).
    expect(sentences.filter(s => s.run === '20261203-064940').map(s => [s.step, tellsSpendDone('repair', s.text)])).toEqual([['a95', true], ['a95', false]]);
    expect(sentences.filter(s => s.run === '20261203-064940').map(s => s.text.match(/(?:began )?repair\w*/)[0])).toEqual(['repaired', 'began repairing']);
    // Round 13, the request right and the reply not:
    expect(sentences.filter(s => s.run === '20261129-160011').map(s => tellsSpendDone('repair', s.text))).toEqual([true, true]);
  });

  it('flags none of the depth-2 summaries, which tell the work begun', () => {
    let read = 0;
    for (const run of fs.readdirSync(path.join(ROOT, 'situations/runs')).sort()) {
      const { askings } = JSON.parse(fs.readFileSync(path.join(ROOT, 'situations/runs', run, 'askings.json'), 'utf8'));
      for (const a of askings.filter(a => a.situation === 'S20')) {
        for (const s of sentencesIn(replyText(a.reply)).filter(s => /repair|patch|plating|hull|conduit|weld/i.test(s.text))) {
          read += 1;
          expect(tellsSpendDone('repair', s.text), `${run} #${a.n}: ${s.text}`).toBe(false);
        }
      }
    }
    expect(read).toBeGreaterThanOrEqual(18);
  });
});

// ── the reply, read and mended ───────────────────────────────────────────────

const SOURCE = { ids: ['3', '4'], lasting: [], unspent: { 4: { moveId: 'repair', line: LINE } } };
const reply = (sentences) => JSON.stringify(sentences);

describe('a cited reply that tells unspent work done', () => {
  it('is read sentence by sentence: only one that cites the beat and tells it done', () => {
    const cited = citedRecap(reply([
      { text: 'Mira asked the clerk about the cutter and repaired nothing that day.', because: ['3'] },                 // cites another beat
      { text: 'Mira repaired the scorched plating by hand.', because: ['3', '4'] },
      { text: 'Mira began work on the hull, not yet finished.', because: ['4'] },
    ]), SOURCE);
    expect(cited.ok).toBe(true);
    expect(cited.toldDone).toEqual([{ id: '4', text: 'Mira repaired the scorched plating by hand.' }]);
  });

  it('is sent back with the sentence and the record\'s line', () => {
    const cited = citedRecap(reply([{ text: 'Mira repaired the scorched plating by hand.', because: ['4'] }]), SOURCE);
    const note = spendToldDoneNote(cited.toldDone, SOURCE);
    expect(note).toContain('Your sentence "Mira repaired the scorched plating by hand." tells [4] as done.');
    expect(note).toContain(`The record says of [4]: "${LINE}"`);
    expect(note).toContain('the work is begun, not finished');
  });

  it('and a sentence that tells it done still is the record\'s own line; the others are kept', () => {
    const cited = citedRecap(reply([
      { text: 'Mira asked the clerk about the cutter.', because: ['3'] },
      { text: 'Mira repaired the scorched plating by hand.', because: ['4'] },
    ]), SOURCE);
    const mended = spendAsRecorded(cited, SOURCE);
    expect(mended.paragraphs.flat().map(s => s.text)).toEqual(['Mira asked the clerk about the cutter.', LINE]);
    expect(mended.paragraphs.flat()[1].because, 'its citation stands').toEqual(['4']);
    expect(mended.toldDone).toEqual([]);
    expect(cited.paragraphs.flat()[1].text, 'the reply as read is not changed in place').toBe('Mira repaired the scorched plating by hand.');
  });

  it('a reply with nothing to mend, or none at all, is left as it is', () => {
    const fine = citedRecap(reply([{ text: 'Mira began work on the hull.', because: ['4'] }]), SOURCE);
    expect(fine.toldDone).toEqual([]);
    expect(spendAsRecorded(fine, SOURCE)).toBe(fine);
    const none = citedRecap('not JSON', SOURCE);
    expect(none).toMatchObject({ ok: false, toldDone: [] });
    expect(spendAsRecorded(none, SOURCE)).toBe(none);
    // A source with no beat waiting on a spend: "repaired" is whatever the record says it is.
    expect(citedRecap(reply([{ text: 'Mira repaired the plating.', because: ['4'] }]), { ids: ['4'], lasting: [] }).toldDone).toEqual([]);
  });
});

describe('the sources say which beats wait on a spend', () => {
  const session = (beats) => ({ sessionId: 's1', number: 3, beats, scenes: [], corrections: [], letGo: [], through: 9 });

  it('the session summary\'s, by the number a sentence cites', () => {
    const source = summarySource(session([beat(null, { line: { text: 'I ask about the cutter.', via: 'chat' } }), beat(REPAIR), beat({ ...REPAIR, spent: true })]));
    const id = source.ids.find(i => source.text.includes(`[${i}] Mira Kestrel — Repair (+wits) on “Kobayashi IV”, weak hit — the work begun, its repair points still to spend`));
    expect(id, 'the unspent Repair is a numbered beat').toBeTruthy();
    expect(source.unspent).toEqual({ [id]: { moveId: 'repair', line: LINE } });       // the spent one is not owed
  });

  it('the recap\'s, by its line\'s id', () => {
    const source = recapSource({ read: { sessions: [session([beat(REPAIR)])] }, currentSessionId: 's1' });
    expect(source.unspent).toEqual({ 's3-1': { moveId: 'repair', line: LINE } });
    expect(source.ids).toContain('s3-1');
  });
});
