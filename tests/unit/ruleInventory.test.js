/**
 * The rule inventory (issue #410, change 1: a narrator's rule gets a check on
 * the reply, or it goes).
 *
 * Of the 36 kinds of line a narration was given when the inventory was made, a
 * check in code read 15; the rest were told to the narrator and read by a
 * judge that only logs, or by nothing. The inventory is one row a kind:
 * what reads it, how often the kept long hauls sent it, the breaches the
 * reviews labelled, and — for a kind no code reads — which of four things it
 * is: read by another kind's check, the only carrier of a fact, a fact said
 * again with an instruction (issue #410 D2: measured, or cut), or never
 * reached by a kept run.
 *
 * This holds the inventory to the code: a kind added with no row, a row whose
 * kind gained or lost its check, or a kept table behind the runs fails here.
 *
 * D2's measures were asked on 2026-12-01 for the six kinds that said again
 * what their request says elsewhere. [outcome] and [offer] moved the fault
 * rate and are kept on their measures; [scene], [place], [oracle] and [dice]
 * did not and are cut — listed under the inventory's `cut`, each with the
 * measures that decided it. No kind is left "restated".
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { OBLIGATION_KINDS } from '../../src/moves/contracts/obligations.js';
import { CERTAIN_CHECKS, FLOOR_CHECKS, checkClassOf } from '../../src/moves/contracts/checks.js';
import { DISPOSITIONS, cutRows } from '../../test/ci/playwright/lib/ruleInventory.mjs';
import { ruleInventoryNow, KEPT_INVENTORY } from '../../test/ci/playwright/rule-inventory.mjs';

const { inventory, rows, runs, doc } = ruleInventoryNow();
const row = (kind) => rows.find(r => r.kind === kind);

describe('every kind of line has a row, and the row agrees with the code', () => {
  it('one row a kind, no row for a kind the code does not have', () => {
    expect(Object.keys(inventory.kinds).sort()).toEqual(Object.keys(OBLIGATION_KINDS).sort());
    for (const r of rows) expect(DISPOSITIONS, `[${r.kind}]`).toContain(r.disposition);
    expect(Object.keys(inventory.dispositions).sort()).toEqual([...DISPOSITIONS].sort());
  });

  it('"check" is exactly the kinds a check in code reads', () => {
    const coded = Object.keys(OBLIGATION_KINDS).filter(k => ['certain', 'floor'].includes(checkClassOf(k)));
    expect(rows.filter(r => r.disposition === 'check').map(r => r.kind).sort()).toEqual(coded.sort());
    for (const k of coded) expect(!!(CERTAIN_CHECKS[k] || FLOOR_CHECKS[k]), `[${k}] has its check`).toBe(true);
    // Eighteen: [unsaid] left the judge for a check in code with this inventory,
    // [answered] arrived with its check (slice 6: the one an oracle's YES put where the line goes),
    // and [cutaway] with its (issue #415, slice 1: a closing cutaway set where the record has its person).
    expect(coded).toHaveLength(18);
    expect(coded).toEqual(expect.arrayContaining(['unsaid', 'answered', 'cutaway']));
  });

  it('a kind held by another names a kind whose check is in code', () => {
    const held = rows.filter(r => r.disposition === 'held-by');
    expect(held.map(r => `${r.kind} by ${r.by}`)).toEqual(['whereabouts by here']);
    for (const r of held) expect(!!CERTAIN_CHECKS[r.by], `[${r.kind}] by [${r.by}]`).toBe(true);
  });

  it('a kind no code reads says what was seen and what is next; one that restates says where the fact also is', () => {
    for (const r of rows.filter(x => x.disposition !== 'check')) {
      expect(r.next, `[${r.kind}] next`).not.toBe('');
      if (r.disposition !== 'unreached') expect(r.seen, `[${r.kind}] seen`).not.toBe('');
      expect(!!r.elsewhere, `[${r.kind}] elsewhere`).toBe(r.disposition === 'restated');
    }
  });
});

describe('what the kept runs show', () => {
  it('a kind kept on a measure names a measure that is kept, with its rows', () => {
    const measured = rows.filter(r => r.disposition === 'measured');
    expect(measured.map(r => `${r.kind}: ${r.measure}`).sort()).toEqual(['made: players-shot-made', 'offer: offer-work', 'outcome: outcome-line']);
    for (const r of measured) {
      const dir = path.resolve(__dirname, '../../test/ci/playwright/measures', r.measure);
      expect(fs.existsSync(path.join(dir, 'spec.json')) && fs.existsSync(path.join(dir, 'rows.jsonl')) && fs.existsSync(path.join(dir, 'reading.md')), `[${r.kind}]: ${r.measure}`).toBe(true);
    }
  });

  it('no kind is left that only says again what its request says: each was measured, and kept or cut (D2)', () => {
    expect(rows.filter(r => r.disposition === 'restated').map(r => r.kind)).toEqual([]);
  });

  it('a kind cut on a measure is gone from the code, and names measures that are kept with a reading', () => {
    const cut = cutRows(inventory);
    expect(cut.map(c => c.kind).sort()).toEqual(['dice', 'oracle', 'place', 'scene']);
    for (const c of cut) {
      expect(OBLIGATION_KINDS[c.kind], `[${c.kind}] is still a kind`).toBeUndefined();
      expect(inventory.kinds[c.kind], `[${c.kind}] still has a row`).toBeUndefined();
      expect(c.measures.length, `[${c.kind}] measures`).toBeGreaterThan(0);
      expect(c.showed, `[${c.kind}] showed`).not.toBe('');
      for (const m of c.measures) {
        const dir = path.resolve(__dirname, '../../test/ci/playwright/measures', m);
        expect(fs.existsSync(path.join(dir, 'spec.json')) && fs.existsSync(path.join(dir, 'rows.jsonl')) && fs.existsSync(path.join(dir, 'reading.md')), `[${c.kind}]: ${m}`).toBe(true);
      }
      expect(doc, `[${c.kind}] in the kept table`).toContain(`| [${c.kind}] | ${c.was} |`);
    }
  });

  it('"unreached" is exactly the unread kinds sent in no kept run', () => {
    // A kind made since the kept runs was sent in none of them, and says what it rests on instead.
    const never = rows.filter(r => !['check', 'measured'].includes(r.disposition) && r.sent === 0).map(r => r.kind).sort();
    expect(rows.filter(r => r.disposition === 'unreached').map(r => r.kind).sort()).toEqual(never);
    expect(never).toEqual(['journey', 'overridden', 'recommit']);
  });

  it('the counts the rows\' words rest on', () => {
    expect(runs.length).toBeGreaterThanOrEqual(14);
    const upTo13 = (kind) => runs.filter(r => r <= 'long-haul-live-20261129-160011').reduce((n, r) => n + (row(kind).byRun[runs.indexOf(r)] ?? 0), 0);
    expect({ state: upTo13('state'), offer: upTo13('offer'), foe: upTo13('foe'), fight: upTo13('fight'), spend: upTo13('spend'), named: upTo13('named'), price: upTo13('price'), unsaid: upTo13('unsaid') })
      .toEqual({ state: 193, offer: 107, foe: 12, fight: 10, spend: 2, named: 1, price: 1, unsaid: 34 });
    // The reviews' labels (judges/set.json): where the breaches were.
    expect({ premise: row('premise').breaches, whereabouts: row('whereabouts').breaches, foe: row('foe').breaches, cost: row('cost').breaches, offer: row('offer').breaches })
      .toEqual({ premise: 6, whereabouts: 5, foe: 4, cost: 1, offer: 1 });
    // The cut kinds' counts were read when they were cut, and are kept with them.
    expect(Object.fromEntries(cutRows(inventory).map(c => [c.kind, [c.sent, c.breaches]])))
      .toEqual({ scene: ['70 narrations in 10 kept runs', 0], place: ['22 narrations in 9 kept runs', 0], oracle: ['10 narrations in 10 kept runs', 1], dice: ['148 narrations in 7 kept runs', 1] });
  });

  it('the kept table is the one the code and the runs give now', () => {
    const kept = fs.existsSync(KEPT_INVENTORY) ? fs.readFileSync(KEPT_INVENTORY, 'utf8') : '';
    expect(kept === doc, 'the kept inventory is stale: node test/ci/playwright/rule-inventory.mjs --write').toBe(true);
  });
});
