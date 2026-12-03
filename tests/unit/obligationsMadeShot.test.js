/**
 * TELL [made]: the shot or blow the player's own line makes before any fight
 * is begun (issue #410; PLAYERS-SHOTS-UNDONE, FIGHT-PREMISE-FORBIDS-THE-SHOT).
 *
 * The line was first sent wherever [state] said "No fight is under way". That
 * fact is read by a loose word rule — "fire", "swing" — which is right for a
 * fact that is so either way, and wrong for an instruction to tell the guns
 * firing: it took a Repair's line ("the hull and the systems the cutter's
 * fire damaged") and a helm's ("I swing the Kobayashi IV around") for a shot.
 * The depth-1 situation tests caught it: situation S7's Repair request
 * changed. [made] now has its own reader (obligations.js ownShotIn).
 *
 * - **The reader:** a clause whose subject is "I", "we" or the character, with
 *   a shot or a blow after it.
 * - **Measured over the kept long hauls** (issue #399 D7's bar: ten flags or
 *   more, nine in ten right).
 * - **Where the line is sent.**
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ownShotIn, obligationsFor } from '../../src/moves/contracts/obligations.js';

describe('a shot or a blow the line\'s own "I" makes', () => {
  it('is read from the clause\'s subject on', () => {
    for (const line of [
      'The cutter opens fire on my berth, so I hit the ship\'s guns from where she\'s docked and return fire at the raider along the ring.',
      'I seal the lock and hit the point guns on the cutter as she comes down the ring, firing from the berth.',
      'From the berth I swing the gun turret around and fire back at the cutter.',
      'I draw my pistol and shoot.',
      'I swing at the guard.',
      'We open fire on the raider.',
      'i fire back',
    ]) expect(ownShotIn(line), line).toBe(true);
    expect(ownShotIn('Mira fires back from the berth.', 'Mira Kestrel'), 'the character by name').toBe(true);
    expect(ownShotIn('Mira fires back from the berth.'), 'a name no one gave is no subject').toBe(false);
  });

  it('never another\'s shot, the noun, or a word that only sounds like one', () => {
    for (const line of [
      'I see to the hull and the systems the cutter\'s fire damaged, patching the plating and rerouting power where the berth took hits.',
      'I swing the Kobayashi IV around, cut the engines to listen, and try the crossing again.',
      'The cutter opens fire on my berth; I dive behind the crates.',
      'I throw the shields up as the cutter opens fire on my berth.',
      'They fire on us; I run.',
      'I rest my hand on the firing controls and wait.',
      'I hold my fire and watch her come.',
      'I strike a deal with the clerk.',
      'I fire up the reactor and wait.',
      'I light a fire and rest.',
      '',
    ]) expect(ownShotIn(line), line).toBe(false);
  });
});

// ── the reader over the kept runs ────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '../../test/ci/playwright/explorations');
const LINE = /## PLAYER NARRATION[^\n]*\n\n[^:\n]{0,60}: "([^\n]*)"/;

describe('the reader over every kept long haul\'s paced lines (the bar: ten flags, nine in ten right)', () => {
  const paced = [];
  for (const run of fs.readdirSync(ROOT).filter(d => /^long-haul-live-/.test(d)).sort()) {
    const { recording } = JSON.parse(fs.readFileSync(path.join(ROOT, run, 'replay.json'), 'utf8'));
    const seen = new Set();
    for (const x of recording.exchanges) {
      if (!/>narratePacedInput$/.test(x.kind)) continue;
      const line = LINE.exec(String(x.user ?? ''))?.[1];
      if (!line || seen.has(line)) continue;
      seen.add(line);
      paced.push({ at: `${run.replace('long-haul-live-', '')} ${x.step}`, line });
    }
  }

  it('flags 14 of the lines narrated before any move was made, each one a line that fires on the cutter', () => {
    expect(paced.length).toBeGreaterThanOrEqual(163);
    const flagged = paced.filter(p => ownShotIn(p.line, 'Mira Kestrel'));
    // Read by hand: each "… and fire back", "… and return fire", "… firing from the berth", "… returning fire",
    // and round 14's "… fire the Kobayashi IV's docked guns back at her".
    expect(flagged.map(p => p.at)).toEqual([
      '20261125-164201 a29', '20261125-225635 a29', '20261125-232143 a34', '20261126-030646 a28', '20261126-184225 a32',
      '20261127-041734 a28', '20261127-041734 a29', '20261127-202557 a28', '20261128-052235 a29', '20261128-052235 a31',
      '20261128-234159 a27', '20261129-160011 a30', '20261202-022144 a27', '20261203-064940 a31',
    ]);
    for (const p of flagged) expect(p.line, p.at).toMatch(/\b(?:fire back|return(?:ing)? fire|firing|fire the [^.;]*\bguns back)\b/);
  });

  it('and none of the lines [state]\'s word rule takes for fighting that fire nothing: three Repairs', () => {
    const repairs = paced.filter(p => /the cutter's fire (?:damaged|hit)/.test(p.line));
    expect(repairs.map(p => p.at)).toEqual(['20261126-030646 a55', '20261128-052235 a59', '20261129-160011 a58']);
    for (const p of repairs) expect(ownShotIn(p.line, 'Mira Kestrel'), p.at).toBe(false);
  });
});

// ── where the line is sent ───────────────────────────────────────────────────

const roller = (connections = []) => ({ name: 'Mira Kestrel', connections });
const kindsOf = (input) => obligationsFor(input).map(o => o.kind);
const SHOT = 'The cutter opens fire on my berth, so I hit the ship\'s guns from where she\'s docked and return fire.';
const REPAIR = 'I see to the hull and the systems the cutter\'s fire damaged, patching the plating.';

describe('TELL [made] is sent for a shot made with no fight under way', () => {
  it('a line narrated before its move, and a move made from it', () => {
    const situation = { roller: roller(), tracks: { fights: [] } };
    expect(kindsOf({ mode: 'paced', situation, line: SHOT, offer: 'enter_the_fray' })).toContain('made');
    expect(kindsOf({ mode: 'move', situation, line: SHOT, resolution: { moveId: 'enter_the_fray', outcome: 'weak_hit' } })).toContain('made');
    const made = obligationsFor({ mode: 'paced', situation, line: SHOT }).find(o => o.kind === 'made');
    expect(made).toMatchObject({ list: 'TELL' });
    expect(made.text).toContain('narrate it happening — the guns firing, the blow thrown');
  });

  it('never for a line that fires nothing, though [state] still says no fight is under way', () => {
    const situation = { roller: roller(), tracks: { fights: [] } };
    const lines = obligationsFor({ mode: 'paced', situation, line: REPAIR, offer: 'repair' });
    expect(lines.map(o => o.kind)).not.toContain('made');
    expect(lines.find(o => o.kind === 'state')?.text, '"No fight is under way", told as what is not so').toContain('the sheet holds no fight');
    expect(kindsOf({ mode: 'move', situation, line: REPAIR, resolution: { moveId: 'repair', outcome: 'weak_hit' } })).not.toContain('made');
  });

  it('never once a fight is open, and never with no sheet to read', () => {
    expect(kindsOf({ mode: 'move', situation: { roller: roller(), tracks: { fights: [{ id: 'f1' }] } }, line: SHOT,
      resolution: { moveId: 'strike', outcome: 'weak_hit' } })).not.toContain('made');
    expect(kindsOf({ mode: 'paced', situation: null, line: SHOT })).not.toContain('made');
    expect(kindsOf({ mode: 'paced', situation: { roller: roller(), tracks: {} }, line: SHOT })).not.toContain('made');
  });

  it('whatever else the sheet has to say: four connections the line names do not crowd it out', () => {
    const named = ['Tamsin', 'Okoro', 'Vey', 'Lark'].map(name => ({ name, ticks: 0, bonded: false }));
    const situation = { roller: roller(named), tracks: { fights: [] } };
    const line = 'Tamsin, Okoro, Vey and Lark duck as I swing the guns round and fire back.';
    const kinds = kindsOf({ mode: 'paced', situation, line });
    expect(kinds.filter(k => k === 'state')).toHaveLength(4);
    expect(kinds).toContain('made');
  });
});
