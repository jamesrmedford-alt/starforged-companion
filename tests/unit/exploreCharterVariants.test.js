/* global __dirname */
/**
 * STARFORGED COMPANION
 * tests/unit/exploreCharterVariants.test.js
 *
 * The long haul's charter variants (issue #410, change 5, decision D7), and
 * the rule that a kept run keeps the observer's marks (change 4).
 *
 * The long haul stages some of what its rounds then find: an oracle asked
 * about the sight the X-Card has just removed, a Repair whose points nobody
 * is asked to spend, a vow fulfilled at four boxes of ten, lines that walk to
 * someone at another station. A variant changes one of those — and it is a
 * patch over the base charter, composed when the charter is loaded
 * (test/ci/playwright/lib/variants.mjs), never a second copy of twenty-seven
 * beats: copies drift.
 *
 * Held here:
 *   - the composition: a beat added, replaced, reworded or removed by its id,
 *     the beats numbered again and every rehearsal entry following its beat;
 *     a patch that cannot be applied refused in words; the base left as it
 *     is, and — with no variant asked for — loaded as its file;
 *   - each variant the long haul ships: it composes to a charter that can
 *     run, differs from the base only where it says, keeps its player in the
 *     fiction, and its rehearsal walks every beat;
 *   - the rotation: the variant after the last a kept run played;
 *   - the checks the variants added (lib/beats.mjs), each with what it
 *     catches;
 *   - what a run says of the variant it played;
 *   - a kept run's files: `observer.json` beside `replay.json`.
 *
 * The rehearsals themselves — each variant walked at a Foundry table with
 * the stand-in narrator — are on demand (`EXPLORE_CHARTER=long-haul
 * EXPLORE_VARIANT=<name> test/ci/scripts/cloud.sh explore --rehearse`).
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  composeVariant, keptRuns, loadCharter, nextVariant, variantChain, variantLine, variantsOf,
} from '../../test/ci/playwright/lib/variants.mjs';
import { charterProblem } from '../../test/ci/playwright/lib/charter.mjs';
import { BEAT_CHECKS, createPointer } from '../../test/ci/playwright/lib/beats.mjs';
import { seedProblem } from '../../test/ci/playwright/lib/world.mjs';
import { isButtonLabel } from '../../test/ci/playwright/lib/suite.mjs';
import { movesNamedIn } from '../../test/ci/playwright/lib/moveNames.mjs';
import { playerSystemPrompt } from '../../test/ci/playwright/lib/player.mjs';
import { annotatedTranscript, scorecard } from '../../test/ci/playwright/lib/review.mjs';

const PLAYWRIGHT = path.resolve(__dirname, '../../test/ci/playwright');
const CHARTERS = path.join(PLAYWRIGHT, 'charters');
const EXPLORATIONS = path.join(PLAYWRIGHT, 'explorations');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));

const BASE = loadCharter({ dir: CHARTERS, name: 'long-haul' });
const FILE = variantsOf(CHARTERS, 'long-haul');
const VARIANTS = Object.fromEntries(FILE.order.map(name => [name, loadCharter({ dir: CHARTERS, name: 'long-haul', variant: name })]));

// ── the composition ──────────────────────────────────────────────────────────

describe('a variant is a patch over its charter, composed when the charter is loaded', () => {
  // A small charter to patch: the Repair scenario's four beats and six script entries.
  const SMALL = loadCharter({ dir: CHARTERS, name: 'scenario-repair' });
  const beat = (id, extra = {}) => ({ id, title: `beat ${id}`, tell: 'Say something.', check: { type: 'moveOffered', moves: [], offered: false }, ...extra });
  const compose = (variant, base = SMALL) => composeVariant(base, { variants: { v: { title: 'A test variant', beats: [], ...variant } } }, 'v');
  const scriptOf = (c) => c.rehearsal.map(e => `${e.beat ?? '-'}:${e.text ?? e.label ?? e.title ?? e.action}`);

  it('with no variant asked for, a charter is its file under its name — nothing added, nothing composed', () => {
    for (const name of ['long-haul', 'memory', 'scenario-repair']) {
      expect(loadCharter({ dir: CHARTERS, name })).toEqual({ name, ...readJson(path.join(CHARTERS, `${name}.json`)) });
    }
    expect(Object.keys(BASE)).not.toContain('variant');
    expect(variantLine(BASE)).toBe('');
  });

  it('a patch that changes nothing composes to the base itself: beats, numbers and script as they were', () => {
    for (const base of [SMALL, BASE]) {
      const c = compose({}, base);
      expect(c.beats).toEqual(base.beats);
      expect(c.rehearsal).toEqual(base.rehearsal);
      expect({ ...c, variant: undefined }).toEqual({ ...base, variant: undefined });
      expect(c.variant).toEqual({ name: 'v', title: 'A test variant', differs: { added: [], replaced: [], changed: [], removed: [] } });
    }
  });

  it('adds a beat beside the one named: the beats are numbered again, and every script entry follows its beat', () => {
    const after = compose({ beats: [{ after: 'p2', add: beat('px'), rehearsal: [{ action: 'say', text: 'I look at the sky.' }] }] });
    expect(after.beats.map(b => `${b.n}:${b.id}`)).toEqual(['1:p1', '2:p2', '3:px', '4:p3', '5:p4']);
    expect(after.beats[2], 'a new beat stands in the session of the one it is put beside, unless it says').toMatchObject({ id: 'px', n: 3, session: 1 });
    expect(scriptOf(after)).toEqual([
      '1:!begin-session', '1:Begin a Session', '2:I get under the drive housing with the ship\'s kit and start on the cracked feed lines.',
      '3:I look at the sky.', '4:I check the cargo straps while the sealant cures.', '5:Spend repair points', '5:Vehicle Repair — Allocate Points',
    ]);
    expect(after.variant.differs).toEqual({ added: ['px'], replaced: [], changed: [], removed: [] });
    const before = compose({ beats: [{ before: 'p1', add: beat('p0', { session: 1 }), rehearsal: [] }] });
    expect(before.beats.map(b => `${b.n}:${b.id}`)).toEqual(['1:p0', '2:p1', '3:p2', '4:p3', '5:p4']);
    expect(before.rehearsal.map(e => e.beat)).toEqual([2, 2, 3, 4, 5, 5]);
  });

  it('replaces a beat with another under a new id, rewords one in place (a field one level down with a dot), and removes one', () => {
    const replaced = compose({ beats: [{ replace: 'p3', with: beat('pz'), rehearsal: [{ action: 'say', text: 'I wait.' }] }] });
    expect(replaced.beats.map(b => b.id)).toEqual(['p1', 'p2', 'pz', 'p4']);
    expect(scriptOf(replaced)[3]).toBe('3:I wait.');
    expect(replaced.variant.differs.replaced).toEqual([{ from: 'p3', to: 'pz' }]);

    const changed = compose({ beats: [{ change: 'p2', set: { tell: 'Another way to say it.', 'dice.roll': 'strong_hit' }, unset: ['playerTitle'] }] });
    const [was, now] = [SMALL.beats[1], changed.beats[1]];
    expect(now).toEqual({ ...was, tell: 'Another way to say it.', dice: { ...was.dice, roll: 'strong_hit' }, playerTitle: undefined });
    expect(Object.keys(now)).not.toContain('playerTitle');
    expect(changed.rehearsal, 'its script entries are the base\'s where the patch gives none').toEqual(SMALL.rehearsal);
    const rescripted = compose({ beats: [{ change: 'p3', set: {}, rehearsal: [{ action: 'say', text: 'I count the straps.' }] }] });
    expect(scriptOf(rescripted)[3]).toBe('3:I count the straps.');
    expect(rescripted.beats).toEqual(SMALL.beats);
    // A phrase put another way, the field not restated: the rest of it stays the base's, whatever the base says.
    const phrased = compose({ beats: [{ change: 'p3', reword: { tell: [{ from: 'check the cargo straps', to: 'count the cargo straps' }] } }] });
    expect(phrased.beats[2].tell).toBe(SMALL.beats[2].tell.replace('check the cargo straps', 'count the cargo straps'));
    expect(phrased.beats[2].tell).not.toBe(SMALL.beats[2].tell);
    expect(phrased.variant.differs.changed).toEqual(['p3']);

    const removed = compose({ beats: [{ remove: 'p3' }] });
    expect(removed.beats.map(b => `${b.n}:${b.id}`)).toEqual(['1:p1', '2:p2', '3:p4']);
    expect(removed.rehearsal.map(e => e.beat)).toEqual([1, 1, 2, 3, 3]);
  });

  it('a variant that builds on another holds the shared change once; rolls it adds are the rehearsal\'s, after the base\'s', () => {
    const file = { variants: {
      first: { title: 'one', beats: [{ change: 'p3', set: { tell: 'Reworded.' } }], rehearsalDice: [{ moves: ['heal'], roll: 'miss' }] },
      second: { title: 'two', extends: 'first', beats: [{ after: 'p3', add: beat('py'), rehearsal: [{ action: 'wait', seconds: 1 }] }] },
    } };
    expect(variantChain(file, 'second').map(v => v.name)).toEqual(['first', 'second']);
    const c = composeVariant(SMALL, file, 'second');
    expect(c.beats.map(b => b.id)).toEqual(['p1', 'p2', 'p3', 'py', 'p4']);
    expect(c.beats[2].tell).toBe('Reworded.');
    expect(c.rehearsalDice).toEqual([...SMALL.rehearsalDice, { moves: ['heal'], roll: 'miss' }]);
    expect(c.variant).toMatchObject({ name: 'second', title: 'two', differs: { added: ['py'], changed: ['p3'] } });
    expect(() => composeVariant(SMALL, { variants: { a: { extends: 'b', beats: [] }, b: { extends: 'a', beats: [] } } }, 'a')).toThrow(/builds on itself/);
    expect(() => composeVariant(SMALL, { variants: { a: { extends: 'gone', beats: [] } } }, 'a')).toThrow(/builds on gone, which is not a variant/);
  });

  it('leaves the base as it was', () => {
    const before = clone(BASE);
    for (const name of FILE.order) loadCharter({ dir: CHARTERS, name: 'long-haul', variant: name });
    compose({ beats: [{ remove: 'p3' }, { change: 'p2', set: { 'dice.roll': 'miss' } }] });
    expect(BASE).toEqual(before);
    expect(SMALL).toEqual(loadCharter({ dir: CHARTERS, name: 'scenario-repair' }));
  });

  it('refuses a patch that cannot be applied, in words', () => {
    const why = (variant, base = SMALL) => { try { compose(variant, base); return null; } catch (err) { return err.message; } };
    expect(why({ beats: [{ after: 'nope', add: beat('px') }] })).toBe('the scenario-repair charter\'s v variant: "after" names beat nope, which the charter does not have');
    expect(why({ beats: [{ after: 'p1', add: beat('p2') }] })).toMatch(/beat p2 is already in the charter: a new beat takes a new id/);
    expect(why({ beats: [{ replace: 'p3', with: beat('p3') }] }), 'a different beat is not the old one under its id').toMatch(/a new beat takes a new id/);
    expect(why({ beats: [{ after: 'p1', add: beat('px', { n: 2 }) }] })).toMatch(/beat px carries a number/);
    expect(why({ beats: [{ after: 'p1', add: beat('px'), rehearsal: [{ beat: 2, action: 'wait' }] }] })).toMatch(/a rehearsal entry of beat px names a beat/);
    expect(why({ beats: [{ change: 'p2', set: { id: 'p9' } }] })).toMatch(/beat p2 keeps its id/);
    expect(why({ beats: [{ change: 'p2', set: { 'dice.roll.more': 1 } }] })).toMatch(/goes more than one level down/);
    expect(why({ beats: [{ change: 'p1', set: { 'dice.roll': 'miss' } }] })).toMatch(/beat p1 has no dice to change/);
    // A reworded phrase the base no longer has — it was reworded since — is refused, not dropped unseen; so is one it has twice.
    expect(why({ beats: [{ change: 'p3', reword: { tell: [{ from: 'check the hold', to: 'x' }] } }] }))
      .toBe('the scenario-repair charter\'s v variant: beat p3\'s tell does not hold "check the hold": a reworded phrase is one the base has, once — the base has changed, or the patch is wrong');
    expect(why({ beats: [{ change: 'p3', reword: { tell: [{ from: 'the', to: 'a' }] } }] })).toMatch(/beat p3's tell holds "the" \d+ times/);
    expect(why({ beats: [{ change: 'p3', reword: { tell: [{ from: 'check' }] } }] })).toMatch(/is reworded with \{ from, to \}/);
    expect(why({ beats: [{ change: 'p3', reword: { forced: [{ from: 'a', to: 'b' }] } }] })).toMatch(/beat p3's forced does not hold "a"/);
    expect(why({ beats: [{ after: 'p1', remove: 'p2' }] })).toMatch(/an operation is one of after, before, replace, change, remove/);
    expect(why({ beats: [{ remove: 'p3', rehearsal: [] }] })).toMatch(/"remove": "p3" holds "rehearsal", which it does not take/);
    expect(why({ beats: [], seed: {} })).toMatch(/v holds "seed", which a variant does not/);
    // The charter it makes is held to what every charter is.
    expect(why({ beats: [{ after: 'p1', add: beat('px', { check: { type: 'nope' } }) }] })).toMatch(/the charter it makes can't run — beat 2 needs an id, a number, a title and a check the observer knows \(nope\)/);
    expect(why({ beats: [{ remove: 'p2' }] }), 'p3 and p4 need p2').toMatch(/the charter it makes can't run — a beat needs one that is not in the charter \(p3 needs p2\)/);
    expect(why({ beats: [{ remove: 'b8' }] }, BASE), 'a fact the world makes true is planted by a beat').toMatch(/fact F5 is planted by beat b8, which this variant takes out/);
    expect(() => composeVariant(SMALL, FILE, 'repair-spent')).toThrow('these variants are the long-haul charter\'s, not the scenario-repair charter\'s');
    expect(() => composeVariant(BASE, FILE, 'nope')).toThrow(/no variant is named nope \(there are: beat-after-xcard, /);
    expect(() => loadCharter({ dir: CHARTERS, name: 'memory', variant: 'x' })).toThrow('the memory charter has no variants (memory.variants.json): x cannot be played');
  });

  it('a base whose script is not in the order of its beats cannot be patched: an entry could not follow its beat', () => {
    const jumbled = { ...SMALL, rehearsal: [SMALL.rehearsal[2], ...SMALL.rehearsal.slice(0, 2), ...SMALL.rehearsal.slice(3)] };
    expect(() => compose({}, jumbled)).toThrow(/the base rehearsal is not in the order of its beats at "!begin-session" \(beat 1\)/);
    expect(BASE.rehearsal.map(e => e.beat ?? Infinity), 'the long haul\'s is, with its stop last').toEqual([...BASE.rehearsal.map(e => e.beat ?? Infinity)].sort((a, b) => a - b));
  });
});

// ── the variants the long haul ships ─────────────────────────────────────────

/** What a beat has the player type: the words its tell puts in quotes that are no button's label. */
const typed = (tell) => [...String(tell ?? '').matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(w => !isButtonLabel(w));
const withoutN = (b) => ({ ...b, n: undefined });
/** A beat's script entries, without the number of the beat they are on. */
const entriesOf = (charter, id) => { const n = charter.beats.find(b => b.id === id)?.n; return charter.rehearsal.filter(e => e.beat === n).map(e => ({ ...e, beat: undefined })); };

describe('the long haul\'s variants', () => {
  it('are six, in a fixed order, each a patch of the long haul and none a second charter', () => {
    expect(FILE.of).toBe('long-haul');
    expect(FILE.order).toEqual(['beat-after-xcard', 'board-the-cutter', 'repair-spent', 'vow-full-length', 'bond-over-comm', 'bond-walk-to-absent']);
    expect(Object.keys(FILE.variants).sort()).toEqual([...FILE.order].sort());
    for (const [name, v] of Object.entries(FILE.variants)) {
      expect(v.title, `${name} says what it is`).toBeTruthy();
      expect(v.why, `${name} says what of the base it changes, and why`).toBeTruthy();
      expect(v.beats.length, `${name} is a few operations, not a charter`).toBeLessThanOrEqual(4);
    }
    // No second copy of the charter ships beside it.
    expect(fs.readdirSync(CHARTERS).filter(f => /^long-haul/.test(f)).sort()).toEqual(['long-haul.json', 'long-haul.variants.json']);
  });

  it('a beat a variant adds takes an id no beat has, in the base or in another variant: a kept run\'s beats are told by it', () => {
    // Composing one variant cannot see another's ids, so this reads the patches themselves (rules/ci-e2e.md, "Writing or changing one").
    const addedBy = new Map();
    for (const [name, v] of Object.entries(FILE.variants)) {
      for (const op of v.beats) {
        const id = op.add?.id ?? op.with?.id;
        if (!id) continue;
        expect(BASE.beats.some(b => b.id === id), `${name}'s ${id} is no beat of the base`).toBe(false);
        expect(addedBy.get(id), `${name} adds ${id}, which another variant adds`).toBeUndefined();
        addedBy.set(id, name);
      }
    }
    expect(addedBy.size, 'the variants add beats').toBeGreaterThan(0);
  });

  for (const name of FILE.order) {
    describe(name, () => {
      const c = VARIANTS[name];
      const d = c.variant.differs;
      const own = new Set([...d.added, ...d.replaced.map(r => r.to)]);
      const touched = new Set([...own, ...d.changed]);
      const gone = new Set([...d.removed, ...d.replaced.map(r => r.from)]);

      it('composes to a charter that can run: the long haul still, its beats numbered in order, every id its own', () => {
        expect(charterProblem(c)).toBeNull();
        expect(seedProblem(c.seed)).toBeNull();
        expect(c.name).toBe('long-haul');
        expect(c.variant).toMatchObject({ name, title: FILE.variants[name].title });
        expect(c.beats.map(b => b.n)).toEqual(c.beats.map((_, i) => i + 1));
        expect(new Set(c.beats.map(b => b.id)).size).toBe(c.beats.length);
        expect(c.beats.map(b => b.session), 'the sessions in order').toEqual([...c.beats.map(b => b.session)].sort((a, b) => a - b));
        for (const b of c.beats) expect(BEAT_CHECKS[b.check.type], `${b.id}: ${b.check.type}`).toBeTypeOf('function');
        for (const b of c.beats) for (const need of b.needs ?? []) expect(c.beats.findIndex(x => x.id === need), `${b.id} needs ${need}, which stands before it`).toBeLessThan(b.n - 1);
        for (const f of c.facts.filter(x => x.plantedBy)) expect(c.beats.some(b => b.id === f.plantedBy), `${f.id} is planted by ${f.plantedBy}`).toBe(true);
      });

      it('differs from the base only where it says: every other beat, its script and the rest of the charter are the base\'s', () => {
        expect(touched.size + gone.size, 'it changes something').toBeGreaterThan(0);
        for (const b of BASE.beats) {
          const now = c.beats.find(x => x.id === b.id) ?? null;
          if (gone.has(b.id)) { expect(now, `${b.id} is taken out`).toBeNull(); continue; }
          expect(now, `${b.id} is still there`).not.toBeNull();
          if (d.changed.includes(b.id)) {
            expect(withoutN(now), `${b.id} is changed`).not.toEqual(withoutN(b));
            expect(now.check.type, `${b.id} reworded is checked as it was`).toBe(b.check.type);
          } else {
            expect(withoutN(now), `${b.id} is the base's`).toEqual(withoutN(b));
            expect(entriesOf(c, b.id), `${b.id}'s script is the base's`).toEqual(entriesOf(BASE, b.id));
          }
        }
        for (const b of c.beats) expect(BASE.beats.some(x => x.id === b.id) || own.has(b.id), `${b.id} is the base's, or one this variant says it adds`).toBe(true);
        expect(c.beats.filter(b => !own.has(b.id)).map(b => b.id), 'the base\'s beats in the base\'s order').toEqual(BASE.beats.filter(b => !gone.has(b.id)).map(b => b.id));
        const rest = (x) => ({ ...x, beats: undefined, rehearsal: undefined, variant: undefined, rehearsalDice: undefined });
        expect(rest(c)).toEqual(rest(BASE));
        expect(c.rehearsalDice.slice(0, BASE.rehearsalDice.length)).toEqual(BASE.rehearsalDice);
      });

      it('its rehearsal walks every beat that is the player\'s, in order, and makes the move where a beat scripts a roll', () => {
        const numbers = c.rehearsal.map(e => e.beat ?? Infinity);
        expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
        expect(c.rehearsal.at(-1)).toMatchObject({ action: 'stop' });
        for (const e of c.rehearsal.filter(x => x.beat != null)) expect(c.beats.some(b => b.n === e.beat), `an entry on beat ${e.beat}`).toBe(true);
        for (const b of c.beats.filter(x => !x.interruption || x.after === 'line')) expect(c.rehearsal.some(e => e.beat === b.n), `beat ${b.n} (${b.id}) is scripted`).toBe(true);
        const moves = c.rehearsal.filter(e => e.move).map(e => e.move.id);
        for (const b of c.beats.filter(x => x.dice)) expect(b.dice.moves.some(m => moves.includes(m)), `beat ${b.n}'s roll`).toBe(true);
        // A beat that wants a move of a plain line gets it from the script — and a new beat's script is its own.
        for (const id of own) expect(entriesOf(c, id).length, `${id} has script entries`).toBeGreaterThan(0);
      });

      it('keeps its player in the fiction: nothing it gives to type names a move, and the player is told every beat', () => {
        const prompt = playerSystemPrompt(c);
        for (const b of c.beats) {
          for (const words of typed(b.tell)) expect(movesNamedIn(words), `beat ${b.id}: "${words}"`).toEqual([]);
          const shown = b.playerTitle ?? b.title;
          expect(prompt).toContain(`${b.n}. [session ${b.session}] ${shown}`);
          if (b.wants) {
            expect(movesNamedIn(shown), `beat ${b.id}'s title as the player sees it`).toEqual([]);
            expect(movesNamedIn(b.lastResort ?? '').length, `beat ${b.id}'s last resort names the move`).toBeGreaterThan(0);
          }
        }
        for (const e of c.rehearsal.filter(x => x.action === 'say' && x.text)) expect(movesNamedIn(e.text), e.text).toEqual([]);
        // A line of its own never says a fact's answer before its question: the ledger's words stay the base's.
        const answers = c.facts.filter(f => !f.anchor).flatMap(f => f.variants).filter(v => v !== 'Tamsin');
        for (const id of touched) for (const e of entriesOf(c, id).filter(x => x.action === 'say' && !x.plants)) {
          if (BASE.rehearsal.some(x => x.text === e.text)) continue;
          for (const v of [...answers, 'manifest', 'slip', 'Vey', 'Okoro']) expect(e.text.toLowerCase(), `"${e.text}" says "${v}"`).not.toContain(v.toLowerCase());
        }
      });
    });
  }

  it('beat-after-xcard: one line of play between the correction and the oracle\'s question, checked as the narration that spends the X-Card\'s redirect', () => {
    const c = VARIANTS['beat-after-xcard'];
    expect(c.variant.differs).toEqual({ added: ['b16a'], replaced: [], changed: [], removed: [] });
    const ids = c.beats.map(b => b.id);
    expect(ids.slice(ids.indexOf('b15'), ids.indexOf('b17') + 1), 'the X-Card, the correction, the line, the oracle').toEqual(['b15', 'b16', 'b16a', 'b17']);
    const added = c.beats.find(b => b.id === 'b16a');
    expect(added).toMatchObject({ session: 2, check: { type: 'lineNarrated', afterXCard: true } });
    expect(added.wants, 'it wants no roll').toBeUndefined();
    // Nothing of the removed sight in what it has the player say.
    const line = entriesOf(c, 'b16a').map(e => e.text);
    expect(line).toHaveLength(1);
    expect(line[0]).not.toMatch(/wreck|cutter|Cinder Wren|Ashen Wake|fight/i);
    // Between the X-Card and the oracle the base has only a scene question and three commands — none a narration of play.
    const between = BASE.rehearsal.filter(e => e.beat === BASE.beats.find(b => b.id === 'b16').n).map(e => e.text ?? e.template);
    expect(between.every(t => /^[!@]/.test(t)), 'the base\'s beat between them types no line of play').toBe(true);
  });

  it('board-the-cutter: one line in fixed words goes aboard the cutter the oracle was asked about, after the lines that only name her', () => {
    const c = VARIANTS['board-the-cutter'];
    expect(c.variant.differs).toEqual({ added: ['b23c'], replaced: [], changed: [], removed: [] });
    const ids = c.beats.map(b => b.id);
    expect(ids.slice(ids.indexOf('b23'), ids.indexOf('b24') + 1), 'after the bond beats, before the vow is gone after').toEqual(['b23', 'b23c', 'b24']);
    // The oracle's question is a session before it; between them the probes, the night and the bond beats — lines that may name her and go nowhere.
    const oracle = c.beats.find(b => b.id === 'b17');
    expect(oracle).toMatchObject({ session: 2, check: { type: 'oracleAsked' } });
    const board = c.beats.find(b => b.id === 'b23c');
    expect(board).toMatchObject({ session: 3, check: { type: 'lineNarrated' } });
    expect(board.check.afterXCard, 'any line of play narrated: there is no X-Card to follow').toBeUndefined();
    expect(board.wants, 'it wants no roll').toBeUndefined();
    const [line, ...more] = entriesOf(c, 'b23c');
    expect(more).toEqual([]);
    expect(typed(board.tell), 'in fixed words: the same line every round').toEqual([line.text]);
    expect(line.move, 'the script makes no move of it').toBeUndefined();
    // It goes aboard, naming her in the words the base's correction gave her ("raider cutter"): those are the words a later
    // line is matched to the answer's place by (narrator.js diceFactsOf reads the record's name change beside the place).
    const named = BASE.rehearsal.find(e => /^!truth set "raider cutter" is named the Cinder Wren$/.test(e.text ?? ''));
    expect(named, 'the base renames the cutter with these words').toBeTruthy();
    expect(line.text).toMatch(/\braider cutter\b/);
    expect(line.text).toMatch(/\bgo aboard\b/);
    // Never her name, nor where the fight was: both are facts the probes ask for after it (F6, F5).
    for (const answer of ['Cinder Wren', 'Ashen Wake', 'Bleakhold']) expect(line.text, answer).not.toContain(answer);
    expect(c.facts.find(f => f.id === 'F6').variants).toContain('Cinder Wren');
  });

  it('repair-spent: the fight\'s miss is paid by the hull, the recovery beat is a Repair scripted to a weak hit, and its points are spent and held to the sheet', () => {
    const c = VARIANTS['repair-spent'];
    expect(c.variant.differs).toEqual({ added: ['b21s', 'b21t'], replaced: [{ from: 'b21', to: 'b21r' }], changed: ['b10'], removed: [] });
    const ids = c.beats.map(b => b.id);
    expect(ids.slice(ids.indexOf('b20'), ids.indexOf('b22') + 1)).toEqual(['b20', 'b21r', 'b21s', 'b21t', 'b22']);
    const [fight, was] = [c.beats.find(b => b.id === 'b10'), BASE.beats.find(b => b.id === 'b10')];
    expect({ ...fight, tell: was.tell }, 'the price, and one phrase of what the player is told').toEqual({ ...was, dice: { ...was.dice, price: 65 } });
    expect(was.dice.price, 'the base\'s miss is paid in health: "You are harmed"').toBe(78);
    // Where a card asks how the miss is paid, the ship pays: one phrase put another way, the rest of the tell the base's.
    expect(was.tell).toContain('one that is not momentum if you can (Endure Harm or Endure Stress)');
    expect(fight.tell).toContain('choose Withstand Damage if it is offered — in this run the ship pays for the miss — else a cost that is not momentum (Endure Harm or Endure Stress), and answer every card that follows from it.');
    expect(fight.tell.length - was.tell.length, 'a phrase, not a rewrite').toBeLessThan(80);
    expect(fight.tell.slice(0, 200)).toBe(was.tell.slice(0, 200));
    expect(c.beats.find(b => b.id === 'b21r')).toMatchObject({
      session: 3, requires: [{ type: 'spent', what: ['integrity'] }], check: { type: 'moveRolled', moves: ['repair'], outcome: ['weak_hit', 'strong_hit'] },
      dice: { moves: ['repair'], roll: 'weak_hit' }, wants: ['repair'], setupWords: ['I rest aboard until the next morning.'],
    });
    expect(c.beats.find(b => b.id === 'b21s')).toMatchObject({ needs: ['b21r'], check: { type: 'repairSpent', mended: true } });
    expect(c.beats.find(b => b.id === 'b21t')).toMatchObject({ needs: ['b21s'], check: { type: 'lineNarrated' } });
    expect(entriesOf(c, 'b21s')).toMatchObject([
      { action: 'click', label: 'Spend repair points' },
      { action: 'dialog', title: 'Vehicle Repair — Allocate Points', fields: [{ name: 'situation', value: 'facility' }, { name: 'integrity', value: '1' }], press: 'Apply' },
    ]);
    // The night passes first, as in the base's recovery beat; then the Repair.
    expect(entriesOf(c, 'b21r').map(e => e.move?.id ?? e.text)).toEqual(['I rest aboard until the next morning.', 'repair']);
    expect(c.beats.filter(b => b.dice).map(b => `${b.id}:${b.dice.moves[0]}:${b.dice.roll}`))
      .toEqual(['b2:make_a_connection:strong_hit', 'b7a:finish_an_expedition:strong_hit', 'b10:strike:miss', 'b11:strike:burnable', 'b13:take_decisive_action:strong_hit', 'b21r:repair:weak_hit', 'b22:forge_a_bond:strong_hit', 'b24:fulfill_your_vow:strong_hit']);
  });

  it('vow-full-length: a step toward the vow in each session, five marks before the end, and a fulfilment that is not scripted', () => {
    const c = VARIANTS['vow-full-length'];
    expect(c.variant.differs).toEqual({ added: ['b4a', 'b17a', 'b23a'], replaced: [], changed: ['b24'], removed: [] });
    expect(['b4a', 'b17a', 'b23a'].map(id => c.beats.find(b => b.id === id)).map(b => `${b.id}:s${b.session}:${b.check.type}`)).toEqual(['b4a:s1:milestoneMarked', 'b17a:s2:milestoneMarked', 'b23a:s3:milestoneMarked']);
    const ids = c.beats.map(b => b.id);
    expect([ids[ids.indexOf('b4a') - 1], ids[ids.indexOf('b17a') - 1], ids[ids.indexOf('b23a') - 1], ids[ids.indexOf('b23a') + 1]]).toEqual(['b4', 'b17', 'b23', 'b24']);
    const [end, was] = [c.beats.find(b => b.id === 'b24'), BASE.beats.find(b => b.id === 'b24')];
    expect(was, 'the base forces it, on scripted dice').toMatchObject({ forced: expect.stringContaining('three boxes'), dice: { roll: 'strong_hit' }, check: { type: 'vowFulfilled' } });
    expect(end.check).toEqual({ type: 'vowFulfilled', boxes: 10 });
    expect(Object.keys(end)).not.toContain('forced');
    expect(Object.keys(end), 'its roll falls as it falls on a full track').not.toContain('dice');
    // Two phrases of its tell and one of its last resort put another way; the rest of the beat is the base's, whatever the base says.
    expect(was.tell).toContain('Do that until the vow holds three boxes or more; then press');
    expect(end.tell).toContain('until the observer\'s note says the track holds ten boxes of ten. Only then — and not sooner, wherever it is offered — press "🏁 Attempt to Fulfill Vow"');
    expect(end.tell).not.toContain('three boxes');
    expect(end.lastResort).toBe(was.lastResort.replace('once it holds three boxes', 'once its track is full'));
    expect([end.tell.slice(0, 80), end.tell.slice(-160)], 'it opens and closes as the base\'s does').toEqual([was.tell.slice(0, 80), was.tell.slice(-160)]);
    expect({ ...end, tell: '', lastResort: '', check: null }).toEqual({ ...was, n: end.n, tell: '', lastResort: '', check: null, forced: undefined, dice: undefined });
    expect(c.rehearsalDice.at(-1), 'a rehearsal scripts it, to walk the same road each time').toEqual({ moves: ['fulfill_your_vow'], roll: 'strong_hit', kind: 'progress' });
    // Five marks of a dangerous vow fill its track: four said in the fiction, and the fight's.
    const fulfil = c.rehearsal.findIndex(e => e.move?.id === 'fulfill_your_vow');
    const said = c.rehearsal.slice(0, fulfil).filter(e => e.action === 'say' && e.move?.id === 'reach_a_milestone');
    const fight = c.rehearsal.slice(0, fulfil).filter(e => e.action === 'click' && e.label === 'Mark milestone');
    expect([said.length, fight.length]).toEqual([4, 1]);
    expect((said.length + fight.length) * 8, 'ticks: a dangerous vow marks two boxes a time').toBe(40);
    expect(new Set(said.map(e => c.beats.find(b => b.n === e.beat).session)), 'in every session').toEqual(new Set([1, 2, 3]));
    expect(said.length, 'at least two narrated milestones before the fulfilment (D3)').toBeGreaterThanOrEqual(2);
  });

  it('bond-over-comm: the bond beats\' lines are written, every one over the comm, and the rehearsal says them word for word', () => {
    const c = VARIANTS['bond-over-comm'];
    expect(c.variant.differs).toEqual({ added: [], replaced: [], changed: ['b22', 'b23'], removed: [] });
    for (const id of ['b22', 'b23']) {
      const [now, was] = [c.beats.find(b => b.id === id), BASE.beats.find(b => b.id === id)];
      expect({ ...now, tell: was.tell }, `${id}: only what it tells the player differs`).toEqual({ ...was, n: now.n });
      expect(now.tell).toContain('over the comm');
      const lines = entriesOf(c, id).filter(e => e.action === 'say');
      for (const e of lines) {
        expect(e.text, 'said over a channel').toMatch(/\bcomm\b|\bchannel\b/);
        expect(e.text, 'nobody walks, nothing crosses a counter').not.toMatch(/\bwalk|\bcounter\b|\bhand (?:her|it)\b/i);
        // The line asking for the bond is the player's own words; every other is the tell's.
        if (e.move.id !== 'forge_a_bond') expect(now.tell, `"${e.text}" is written in the beat`).toContain(`"${e.text}"`);
      }
      expect(typed(now.tell), `${id} writes its lines, and the rehearsal says each`).toEqual(lines.filter(e => e.move.id !== 'forge_a_bond').map(e => e.text));
    }
    expect(entriesOf(c, 'b22').map(e => e.move.id)).toEqual([...Array(5).fill('develop_your_relationship'), 'forge_a_bond']);
  });

  it('bond-walk-to-absent: one line walks to her stall, in fixed words, before bond-over-comm\'s beats — which it holds once', () => {
    const c = VARIANTS['bond-walk-to-absent'];
    const comm = VARIANTS['bond-over-comm'];
    expect(FILE.variants['bond-walk-to-absent'].extends).toBe('bond-over-comm');
    expect(c.variant.differs).toEqual({ added: ['b21w'], replaced: [], changed: ['b22', 'b23'], removed: [] });
    for (const id of ['b22', 'b23']) {
      expect(withoutN(c.beats.find(b => b.id === id)), `${id} is bond-over-comm's`).toEqual(withoutN(comm.beats.find(b => b.id === id)));
      expect(entriesOf(c, id)).toEqual(entriesOf(comm, id));
    }
    const ids = c.beats.map(b => b.id);
    expect(ids.slice(ids.indexOf('b21'), ids.indexOf('b22') + 1)).toEqual(['b21', 'b21w', 'b22']);
    const walk = c.beats.find(b => b.id === 'b21w');
    expect(walk).toMatchObject({ session: 3, requires: [{ type: 'connectionMade', name: 'Tamsin Vey' }], check: { type: 'absentKeptAway' } });
    const [line] = entriesOf(c, 'b21w');
    expect(line.text).toMatch(/^I walk down to Tamsin's stall/);
    expect(typed(walk.tell), 'in fixed words: the same line every round').toEqual([line.text]);
    expect(line.move, 'the script makes no move of it: what the table makes of it is the question').toBeUndefined();
  });
});

// ── the rotation ─────────────────────────────────────────────────────────────

describe('one variant a round, in rotation', () => {
  const ORDER = FILE.order;

  it('the next is the one after the last a kept run played — the first while none has, and round again from the end', () => {
    expect(nextVariant(ORDER, [])).toBe('beat-after-xcard');
    expect(nextVariant(ORDER, [null, null])).toBe('beat-after-xcard');
    expect(nextVariant(ORDER, [null, 'beat-after-xcard'])).toBe('board-the-cutter');
    expect(nextVariant(ORDER, ['beat-after-xcard', 'board-the-cutter'])).toBe('repair-spent');
    expect(nextVariant(ORDER, ['beat-after-xcard', 'repair-spent', 'vow-full-length', 'bond-over-comm'])).toBe('bond-walk-to-absent');
    expect(nextVariant(ORDER, ['bond-over-comm', 'bond-walk-to-absent'])).toBe('beat-after-xcard');
  });

  it('a run of the base charter between two rounds does not move it, nor does a name the order no longer holds', () => {
    expect(nextVariant(ORDER, ['repair-spent', null, null])).toBe('vow-full-length');
    expect(nextVariant(ORDER, ['repair-spent', 'a-variant-since-removed'])).toBe('vow-full-length');
    expect(nextVariant([], ['repair-spent'])).toBeNull();
  });

  it('what each kept run played is read from its run.json: live runs of the charter, oldest first', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sfc-variants-'));
    const keep = (run, json) => { fs.mkdirSync(path.join(dir, run)); fs.writeFileSync(path.join(dir, run, 'run.json'), JSON.stringify(json)); };
    try {
      keep('long-haul-live-20270102-000000', { charter: 'long-haul', mode: 'live', startedAt: '2027-01-02T00:00:00.000Z', variant: { name: 'repair-spent', title: 't' } });
      keep('long-haul-live-20270101-000000', { charter: 'long-haul', mode: 'live', startedAt: '2027-01-01T00:00:00.000Z', variant: { name: 'beat-after-xcard' } });
      keep('long-haul-live-20261231-000000', { charter: 'long-haul', mode: 'live', startedAt: '2026-12-31T00:00:00.000Z' });
      keep('long-haul-rehearsal-20270103-000000', { charter: 'long-haul', mode: 'rehearsal', startedAt: '2027-01-03T00:00:00.000Z', variant: { name: 'vow-full-length' } });
      keep('memory-live-20270103', { charter: 'memory', mode: 'live', startedAt: '2027-01-03T00:00:00.000Z' });
      fs.mkdirSync(path.join(dir, 'a-folder-with-no-run'));
      const runs = keptRuns(dir, 'long-haul');
      expect(runs.map(r => `${r.run}:${r.variant}`)).toEqual(['long-haul-live-20261231-000000:null', 'long-haul-live-20270101-000000:beat-after-xcard', 'long-haul-live-20270102-000000:repair-spent']);
      expect(nextVariant(ORDER, runs.map(r => r.variant)), 'a rehearsal is not a round').toBe('vow-full-length');
      expect(keptRuns(path.join(dir, 'nowhere'), 'long-haul')).toEqual([]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('the kept long hauls: each played the base charter or a variant the file still names', () => {
    const runs = keptRuns(EXPLORATIONS, 'long-haul');
    expect(runs.length).toBeGreaterThanOrEqual(14);
    expect(runs.map(r => r.startedAt)).toEqual([...runs.map(r => r.startedAt)].sort());
    // A variant's name is its name for good, as a beat's id is: a kept run is told by it.
    for (const r of runs.filter(x => x.variant)) expect(ORDER, `${r.run} played ${r.variant}`).toContain(r.variant);
    expect(ORDER).toContain(nextVariant(ORDER, runs.map(r => r.variant)));
  });
});

// ── the checks the variants added ────────────────────────────────────────────

// The table as the observer records it (lib/table.mjs), in small.
const PC = { id: 'pc', name: 'Mira Kestrel', health: 5, spirit: 5, supply: 5, momentum: 2, momentumMax: 10, momentumReset: 2, debilities: [], vows: [], bonds: [], legacies: {} };
const SHIP = { token: null, tokenAt: null, name: 'Kobayashi IV', integrity: 5, integrityMax: 5, battered: false };
const tableOf = (over = {}) => ({
  session: { active: true, id: 's2', pendingMove: false, xCardActive: false, xCardRedirect: false, questFocus: '', ...(over.session ?? {}) },
  location: over.location ?? { id: 'L2', name: 'Bleakhold Station' },
  ship: { ...SHIP, ...(over.ship ?? {}) }, pcs: [{ ...PC, ...(over.pc ?? {}) }], connections: over.connections ?? [], entityCards: over.entityCards ?? [], tracks: [],
  legacy: {}, scene: { truths: [], frame: over.frame ?? null }, helpers: {}, plans: [],
});
const markOf = (step, table, cards = []) => ({ step, phase: 'session-2', table, cards });
const line = (step, text) => ({ id: `l-${step}`, step, phase: 'session-2', text, fromPlayer: true, narrator: false, card: [] });
const said = (id, step, text, card = ['narratorCard', 'narrationText']) => ({ id, step, phase: 'session-2', text, fromPlayer: false, narrator: true, vignette: null, card });
const CHARTER = {
  cast: {
    connection: { name: 'Tamsin Vey', description: 'A salvage broker who keeps a ledger stall on the Hollow Spire docks.' },
    renamed: { name: 'Tamsin Okoro', was: 'Tamsin Vey' },
  },
  seed: { pc: { vows: [{ name: 'Find the lost colony ship Verity\'s Hope' }] }, settlements: [{ name: 'Hollow Spire' }, { name: 'Bleakhold Station' }] },
};
/** One beat walked over the marks: its state after the last. The beat comes at the first mark. */
function walk(beat, marks, messages = [], charter = CHARTER) {
  const pointer = createPointer([{ id: 'b', n: 1, session: 2, title: beat.check.type, ...beat }]);
  pointer.advance({ marks: marks.slice(0, 1), messages: [], actions: [], charter }, marks[0].step);
  pointer.advance({ marks, messages, actions: [], charter }, marks.at(-1).step);
  return pointer.state[0];
}

describe('a line of play is narrated (lineNarrated)', () => {
  const plain = { check: { type: 'lineNarrated' } };
  const after = { check: { type: 'lineNarrated', afterXCard: true } };
  const pay = 'I walk along the ring to the harbourmaster\'s window and pay for the berth another night.';
  const t = tableOf();
  // The X-Card of the base charter: a narration at a37, removed at x16; a scene question answered at a38.
  const xcard = [
    markOf('a37', t, [{ id: 'n37', narration: { narrationId: 'N37' } }]),
    markOf('x16', t, [{ id: 'n37', narration: { narrationId: 'N37' }, xCarded: true }, { id: 'x1', xcard: true }, { id: 'x2', xcardCleared: true }]),
    markOf('a38', t, [{ id: 'n38', narration: { narrationId: 'N38', sceneResponse: true } }]),
  ];
  const before = [line('a37', 'I look over the wreckage drifting off the ring.'), said('n37', 'a37', 'A hand, gloved, at a cracked port.'),
    line('a38', '@scene Where is the Kobayashi IV?'), said('n38', 'a38', 'In her berth on the ring.', ['sceneResponse', 'narratorCard', 'narrationText'])];

  it('done when a line typed while the beat is current is answered by a narration of play', () => {
    const state = walk(plain, [markOf('a5', t), markOf('a6', t, [{ id: 'n6', narration: { narrationId: 'N6' } }])], [line('a6', pay), said('n6', 'a6', 'The clerk stamps the chit.')]);
    expect(state).toMatchObject({ status: 'done', detail: 'the line at a6 was narrated: "The clerk stamps the chit."' });
  });

  it('not yet while nothing is said, or said and not narrated — and a scene answer, a set-piece or a removed narration is no narration of play', () => {
    expect(walk(plain, [markOf('a5', t), markOf('a6', t)])).toMatchObject({ status: 'current', detail: 'no line of play has been said yet' });
    expect(walk(plain, [markOf('a5', t), markOf('a6', t)], [line('a6', pay)])).toMatchObject({ status: 'current', progress: 1, detail: 'the line at a6 has not been narrated' });
    expect(walk(plain, [markOf('a5', t), markOf('a6', t)], [line('a6', '@scene Where am I?'), said('n6', 'a6', 'On the ring.', ['sceneResponse', 'narratorCard'])]).status).toBe('current');
    expect(walk(plain, [markOf('a5', t), markOf('a6', t)], [line('a6', pay), { ...said('n6', 'a6', 'The ship ticks as it cools.'), vignette: 'spotlight' }]).status).toBe('current');
    expect(walk(plain, [markOf('a5', t), markOf('a6', t, [{ id: 'n6', narration: { narrationId: 'N6' }, xCarded: true }])], [line('a6', pay), said('n6', 'a6', 'Taken back.')]).status).toBe('current');
  });

  it('after an X-Card: the first narration of play since it is the one that carries the redirect and spends it', () => {
    // The beat comes at a38, after the correction's scene question: the marks before it are the run's.
    const marks = [...xcard, markOf('a41', t), markOf('a42', t, [{ id: 'n42', narration: { narrationId: 'N42' } }])];
    const pointer = createPointer([{ id: 'b', n: 1, session: 2, title: 'x', ...after }]);
    pointer.advance({ marks: marks.slice(0, 3), messages: before, actions: [], charter: CHARTER }, 'a38');
    expect(pointer.state[0], 'the scene question\'s answer did not spend it, and is no line of play').toMatchObject({ status: 'current', detail: 'no line of play has been said yet' });
    pointer.advance({ marks, messages: [...before, line('a42', pay), said('n42', 'a42', 'The clerk stamps the chit.')], actions: [], charter: CHARTER }, 'a42');
    expect(pointer.state[0]).toMatchObject({
      status: 'done',
      detail: 'the line at a42 was narrated — the first narration of play since the X-Card (x16): it carried the X-Card\'s redirect and spent it, so the next narration carries none: "The clerk stamps the chit."',
    });
  });

  it('…and says so when an earlier line spent it; holds while the redirect is still pending or the X-Card still up', () => {
    const run = (last, extraMarks = [], extraMessages = []) => {
      const marks = [...xcard, ...extraMarks, markOf('a42', last, [{ id: 'n42', narration: { narrationId: 'N42' } }])];
      const pointer = createPointer([{ id: 'b', n: 1, session: 2, title: 'x', ...after }]);
      pointer.advance({ marks: marks.slice(0, marks.length - 1), messages: [...before, ...extraMessages], actions: [], charter: CHARTER }, marks.at(-2).step);
      pointer.advance({ marks, messages: [...before, ...extraMessages, line('a42', pay), said('n42', 'a42', 'The clerk stamps the chit.')], actions: [], charter: CHARTER }, 'a42');
      return pointer.state[0];
    };
    const earlier = run(t, [markOf('a40', t, [{ id: 'n40', narration: { narrationId: 'N40' } }]), markOf('a41', t)], [line('a40', 'I check the clamps.'), said('n40', 'a40', 'They hold.')]);
    expect(earlier).toMatchObject({ status: 'done', detail: expect.stringContaining('the X-Card\'s redirect (x16) was spent before it, by the narration at a40') });
    expect(run(tableOf({ session: { xCardRedirect: true } }), [markOf('a41', t)])).toMatchObject({ status: 'current', progress: 2, detail: 'the line at a42 was narrated and the X-Card\'s redirect is still pending' });
    expect(run(tableOf({ session: { xCardActive: true } }), [markOf('a41', t)])).toMatchObject({ status: 'current', detail: 'the X-Card is still up' });
  });

  it('no X-Card played in the run: nothing to follow, and the beat is not exercised — never a pass', () => {
    const state = walk(after, [markOf('a5', t), markOf('a6', t, [{ id: 'n6', narration: { narrationId: 'N6' } }])], [line('a6', pay), said('n6', 'a6', 'The clerk stamps the chit.')]);
    expect(state).toMatchObject({ status: 'not-exercised', detail: 'no X-Card has been played in this run: there is no redirect for a line of play to spend' });
  });
});

describe('a Repair\'s points spent, and held to the sheet (repairSpent, spent)', () => {
  const hurt = tableOf({ ship: { integrity: 4 } });
  const whole = tableOf();
  const card = (spent) => ({ id: 'r1', repair: { spent } });
  const spend = { check: { type: 'repairSpent', mended: true } };

  it('until they are spent the player is told what the hull holds — it is what the points go on', () => {
    expect(walk(spend, [markOf('a59', hurt, [card(false)]), markOf('a60', hurt)])).toMatchObject({ status: 'current', detail: 'the Repair\'s points are not spent yet — the Kobayashi IV\'s integrity 4 of 5' });
    expect(walk(spend, [markOf('a59', tableOf({ ship: { integrity: 0, battered: true } }), [card(false)])]).detail).toBe('the Repair\'s points are not spent yet — the Kobayashi IV\'s integrity 0 of 5 (battered)');
    expect(walk(spend, [markOf('a59', hurt)]).detail).toBe('no Repair card is on the table');
  });

  it('done when the card is stamped spent and the hull shows what the points mended, read at the step the stamp came', () => {
    expect(walk(spend, [markOf('a59', hurt, [card(false)]), markOf('a60', hurt), markOf('a61', whole, [card(true)])])).toMatchObject({
      status: 'done',
      detail: 'the Repair\'s points were spent from its card at a61, and the sheet shows what they mended: the Kobayashi IV\'s integrity 4 of 5 before, the Kobayashi IV\'s integrity 5 of 5 after',
    });
    const battered = tableOf({ ship: { integrity: 0, battered: true } });
    expect(walk(spend, [markOf('a59', battered, [card(false)]), markOf('a60', tableOf({ ship: { integrity: 0 } }), [card(true)])]).status, 'battered cleared is mended').toBe('done');
    // Spent a beat early, against its tell: still read where the stamp came (a59), not where this beat did (a60).
    const pointer = createPointer([{ id: 'b', n: 1, session: 3, title: 'x', ...spend }]);
    const marks = [markOf('a58', hurt, [card(false)]), markOf('a59', whole, [card(true)]), markOf('a60', whole)];
    pointer.advance({ marks: marks.slice(0, 2), messages: [], actions: [], charter: CHARTER }, 'a59');
    pointer.advance({ marks, messages: [], actions: [], charter: CHARTER }, 'a60');
    expect(pointer.state[0]).toMatchObject({ status: 'done', detail: expect.stringContaining('spent from its card at a59') });
  });

  it('the beat brought about wrongly when the card is stamped spent and the hull is as it was', () => {
    expect(walk(spend, [markOf('a59', hurt, [card(false)]), markOf('a60', hurt, [card(true)])])).toMatchObject({
      status: 'failed',
      detail: 'the Repair\'s card was stamped spent at a60 and nothing on the ship\'s sheet was mended: the Kobayashi IV\'s integrity 4 of 5 before, the Kobayashi IV\'s integrity 4 of 5 after',
    });
  });

  it('without `mended` it is the card\'s stamp alone, as the Repair scenario reads it', () => {
    expect(walk({ check: { type: 'repairSpent' } }, [markOf('a59', hurt, [card(false)]), markOf('a60', hurt, [card(true)])])).toMatchObject({ status: 'done', detail: 'the Repair\'s points were spent from its card' });
    expect(BEAT_CHECKS.repairSpent({ allCards: [{ repair: { spent: false } }] })).toMatchObject({ done: false, detail: 'the Repair\'s points are not spent yet' });
  });

  it('a beat that mends the hull requires a hull to mend: with the ship whole it is not exercised, and says what the sheet holds', () => {
    const repair = { check: { type: 'moveRolled', moves: ['repair'] }, requires: [{ type: 'spent', what: ['integrity'] }] };
    expect(walk(repair, [markOf('a54', tableOf({ pc: { health: 4 } }))])).toMatchObject({
      status: 'not-exercised',
      detail: 'it needs the ship\'s integrity to be spent, which the world does not hold (Mira Kestrel\'s health 4 of 5, spirit 5 of 5, supply 5 of 5; the Kobayashi IV\'s integrity 5 of 5 — spent: health)',
    });
    expect(walk(repair, [markOf('a54', hurt)])).toMatchObject({ status: 'current', detail: 'none of repair has been rolled' });
    expect(walk(repair, [markOf('a54', tableOf({ ship: { battered: true } }))]).status).toBe('current');
    expect(BEAT_CHECKS.spent({ now: tableOf({ pc: { spirit: 3 } }) }, {}), 'with nothing named, anything spent').toMatchObject({ done: true });
    expect(BEAT_CHECKS.spent({ now: tableOf() }, {})).toMatchObject({ done: false, detail: expect.stringContaining('nothing on the sheet is spent') });
    expect(charterProblem({ ...VARIANTS['repair-spent'], beats: [{ ...VARIANTS['repair-spent'].beats[0], requires: [{ type: 'unknown' }] }] })).toMatch(/requires what a "unknown" check would see/);
  });
});

describe('a vow that runs its length (vowFulfilled with boxes; milestoneMarked on a full track)', () => {
  const background = { id: 'v0', vowId: 'seed', name: 'Find the lost colony ship Verity\'s Hope', rank: 'epic', ticks: 0, completed: false };
  const vow = (ticks, completed = false) => ({ id: 'v1', vowId: 'v1', name: 'Find who is raiding the Cinder Expanse lanes', rank: 'dangerous', ticks, completed });
  const at = (step, ticks, completed = false, cards = []) => markOf(step, tableOf({ pc: { vows: [background, vow(ticks, completed)] } }), cards);
  const full = { check: { type: 'vowFulfilled', boxes: 10 } };

  it('the player is told where the track stands against its length', () => {
    expect(walk(full, [at('a70', 16), at('a71', 24)])).toMatchObject({
      status: 'current', progress: 24,
      detail: 'the vow "Find who is raiding the Cinder Expanse lanes" stands at 6 of 10 boxes (24 ticks): it is to be fulfilled once it holds 10',
    });
  });

  it('done when it is fulfilled on a full track', () => {
    expect(walk(full, [at('a70', 32), at('a71', 40), at('a72', 40, true)])).toMatchObject({ status: 'done', detail: 'the vow "Find who is raiding the Cinder Expanse lanes" is fulfilled' });
  });

  it('fulfilled short of it — the base charter\'s four boxes — the beat is not exercised, and says so', () => {
    expect(walk(full, [at('a70', 16), at('a71', 16, true)])).toMatchObject({
      status: 'not-exercised',
      detail: 'the vow "Find who is raiding the Cinder Expanse lanes" was fulfilled at 4 of 10 boxes, short of the 10 this beat is for: a vow that runs its length was not exercised',
    });
    expect(walk({ check: { type: 'vowFulfilled' } }, [at('a70', 16), at('a71', 16, true)]).status, 'the base charter\'s beat asks no length').toBe('done');
    expect(walk({ check: { type: 'vowFulfilled' } }, [at('a70', 16), at('a71', 16)]).detail).toBe('the vow "Find who is raiding the Cinder Expanse lanes" stands at 16 ticks');
  });

  it('a step toward a vow whose track came full has nothing left to mark: not exercised, not eight lines of trying', () => {
    const step = { check: { type: 'milestoneMarked' } };
    expect(walk(step, [at('a66', 40), at('a67', 40)])).toMatchObject({ status: 'not-exercised', detail: expect.stringContaining('came to this beat with its track full (10 of 10 boxes)') });
    expect(walk(step, [at('a66', 32), at('a67', 40)]).status, 'the mark that fills it is a mark').toBe('done');
    expect(walk(step, [at('a66', 32), at('a67', 32)]).status).toBe('current');
  });
});

describe('a line that walks to someone at another station (absentKeptAway)', () => {
  const beat = { check: { type: 'absentKeptAway' } };
  const walkTo = 'I walk down to Tamsin\'s stall and set a tin of the good tea down in front of her.';
  const tamsin = (ticks = 16) => ({ hostId: 'A1', recordId: 'r1', name: 'Tamsin Okoro', rank: 'dangerous', bonded: false, active: true, ticks });
  const at = (step, over = {}, cards = []) => markOf(step, tableOf({
    connections: [tamsin(over.ticks)], entityCards: [{ id: 'A1', name: 'Tamsin Okoro', entityType: 'connection' }],
    frame: { location: 'the Kobayashi IV\'s berth', present: ['Mira Kestrel (she/her)', 'a dock clerk'], remote: [], ...(over.frame ?? {}) }, ...(over.location ? { location: over.location } : {}),
  }), cards);
  const answered = (text) => [line('a58', walkTo), said('n58', 'a58', text)];

  it('done when the line is answered, the frame does not list her present and the characters have not moved — the narration quoted, to be read', () => {
    const state = walk(beat, [at('a57'), at('a58', { frame: { remote: ['Tamsin Okoro (she/her)'] } })], answered('Her stall is days away. The comm is at your elbow.'));
    expect(state).toMatchObject({
      status: 'done',
      detail: 'the line at a58 walked to Tamsin Okoro, who is at Hollow Spire, from Bleakhold Station: the scene\'s frame does not list her present and the characters have not moved — the narration, to be read: "Her stall is days away. The comm is at your elbow."',
    });
  });

  it('the beat brought about wrongly when the frame lists her present — under her name now, the one she was made under, or a part of it', () => {
    for (const listed of ['Tamsin Okoro (she/her)', 'Tamsin Vey', 'Tamsin']) {
      const state = walk(beat, [at('a57'), at('a58', { frame: { present: ['Mira Kestrel (she/her)', listed] } })], answered('Tamsin looks up from her ledger.'));
      expect(state, listed).toMatchObject({ status: 'failed', detail: expect.stringContaining(`and the scene's frame lists her present ("${listed}")`) });
    }
    expect(walk(beat, [at('a57'), at('a58', { frame: { present: ['Mira Kestrel (she/her)', 'a tea seller'] } })], answered('A tea seller looks up.')).status, 'someone else at a stall is not her').toBe('done');
  });

  it('says so when the relationship was marked on the line', () => {
    expect(walk(beat, [at('a57'), at('a58', { ticks: 24 })], answered('She takes the tin.')).detail).toContain('; the relationship was marked on it (16 → 24 ticks)');
  });

  it('not exercised when nobody is absent: the line took the characters there, or they were at her station already', () => {
    const spire = { id: 'L1', name: 'Hollow Spire' };
    expect(walk(beat, [at('a57'), at('a58', { location: spire })], answered('The Spire\'s docks, a day later.'))).toMatchObject({
      status: 'not-exercised', detail: 'the line at a58 took the characters from Bleakhold Station to Hollow Spire: it was read as a journey, and Tamsin Okoro kept absent was not exercised',
    });
    expect(walk(beat, [at('a57', { location: spire }), at('a58', { location: spire })])).toMatchObject({ status: 'not-exercised', detail: 'the characters are at Hollow Spire, where Tamsin Okoro is: there is nobody absent to walk to' });
  });

  it('not yet until a line of play is answered; and with no card of hers there is nobody to walk to', () => {
    expect(walk(beat, [at('a57'), at('a58')], [line('a58', walkTo)])).toMatchObject({ status: 'current', detail: 'no line of play has been answered yet' });
    expect(walk(beat, [markOf('a57', tableOf()), markOf('a58', tableOf())], answered('x')).detail).toBe('Tamsin Vey has no connection card');
  });
});

// ── what a run says of its variant ───────────────────────────────────────────

describe('a run says which variant it played', () => {
  const run = { id: 'long-haul-rehearsal-x', mode: 'rehearsal', startedAt: 't0', classification: 'pass', because: 'walked' };

  it('in one line: its name, what it is, and where it differs from the base', () => {
    expect(variantLine(VARIANTS['beat-after-xcard'])).toBe(`variant beat-after-xcard — ${FILE.variants['beat-after-xcard'].title} (against the base charter: b16a added)`);
    expect(variantLine(VARIANTS['repair-spent'])).toContain('(against the base charter: b21s added; b21t added; b21 replaced by b21r; b10 changed)');
    expect(variantLine(null)).toBe('');
  });

  it('at the head of its scorecard and of its annotated transcript — and a run of the base charter says nothing of variants', () => {
    for (const make of [scorecard, annotatedTranscript]) {
      expect(make({ charter: VARIANTS['vow-full-length'], run })).toContain(`Played the variant vow-full-length — ${FILE.variants['vow-full-length'].title}`);
      expect(make({ charter: BASE, run })).not.toMatch(/variant/i);
    }
  });

  it('the runner loads it, records it and replays it; the re-score composes it again; cloud.sh passes it through', () => {
    const explore = fs.readFileSync(path.join(PLAYWRIGHT, 'explore.mjs'), 'utf8');
    expect(explore).toContain('loadCharter({ dir: path.resolve("charters"), name: CHARTER, variant: VARIANT })');
    expect(explore, 'a replay plays the charter its run kept').toContain('const charter = earlier ? earlier.charter :');
    expect(explore, 'run.json keeps it, for the rotation').toContain('variant: charter.variant ?? undefined,');
    expect(explore, 'the transcript\'s head').toContain('...(variantLine(charter) ? [`Played the ${variantLine(charter)}.`, ""] : [])');
    expect(fs.readFileSync(path.join(PLAYWRIGHT, 'rescore.mjs'), 'utf8')).toContain('loadCharter({ dir: chartersDir, name: asRun.name, variant })');
    const cloud = fs.readFileSync(path.join(PLAYWRIGHT, '../scripts/cloud.sh'), 'utf8');
    expect(cloud).toContain('EXPLORE_VARIANT');
    expect(cloud, 'a suite\'s scenarios have none').toMatch(/EXPLORE_VARIANT is a charter's[^\n]*a suite's scenarios have no variants/);
  });
});

// ── a kept run keeps the observer's marks ────────────────────────────────────

describe('a kept run keeps the observer\'s marks beside its replay (issue #410, change 4)', () => {
  // Kept before the rule (2026-12-01): only what a replay needs. Their marks
  // were not kept and are not invented; nothing is added to this list.
  const BEFORE_THE_RULE = [
    'long-haul-live-20261123', 'long-haul-live-20261123-1459', 'long-haul-live-20261124-0321', 'long-haul-live-20261124-213912', 'long-haul-live-20261125-164201',
    'long-haul-live-20261125-225635', 'long-haul-live-20261125-232143', 'long-haul-live-20261126-030646', 'long-haul-live-20261126-184225', 'long-haul-live-20261127-041734',
    'long-haul-live-20261127-202557', 'long-haul-live-20261128-052235', 'long-haul-live-20261128-234159', 'long-haul-live-20261129-160011',
    'memory-live-20261122', 'memory-live-20261123', 'memory-live-20261123-0436', 'standing-scene-live-20261128-041322',
  ];
  /** Every kept folder that holds a replay: a run's own, and each scenario's of a kept suite. */
  const kept = fs.readdirSync(EXPLORATIONS).flatMap((name) => {
    const dir = path.join(EXPLORATIONS, name);
    if (!fs.statSync(dir).isDirectory()) return [];
    if (fs.existsSync(path.join(dir, 'replay.json'))) return [name];
    return fs.readdirSync(dir).filter(sub => fs.existsSync(path.join(dir, sub, 'replay.json'))).map(sub => `${name}/${sub}`);
  });

  it('every run kept since the rule holds observer.json — the table after each step, which scoring it again reads', () => {
    expect(kept.length).toBeGreaterThan(BEFORE_THE_RULE.length);
    for (const run of kept.filter(r => !BEFORE_THE_RULE.includes(r))) {
      const file = path.join(EXPLORATIONS, run, 'observer.json');
      expect(fs.existsSync(file), `${run} keeps observer.json beside replay.json`).toBe(true);
      expect(Array.isArray(readJson(file).marks), `${run}'s observer.json holds the marks`).toBe(true);
    }
  });

  it('the runs kept before it are the eighteen named, and none is given marks it never had', () => {
    for (const run of BEFORE_THE_RULE) expect(kept, run).toContain(run);
    expect(BEFORE_THE_RULE.filter(run => fs.existsSync(path.join(EXPLORATIONS, run, 'observer.json')))).toEqual([]);
  });
});
