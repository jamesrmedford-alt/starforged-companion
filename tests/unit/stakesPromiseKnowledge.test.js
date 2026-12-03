/**
 * stakesPromiseKnowledge (issue #415, D5 — STAKES-HIT-FILED-UNTOLD): what a
 * stated hit promises the characters learn, when that is all it promises.
 *
 * Read on every hit line the kept runs recorded up to long haul 14
 * (`explorations/long-haul-live-20261202-022144`): the line reader's stakes
 * and the hit lines the narrator was shown, long hauls, the standing scene,
 * the memory runs and the suite's scenarios. Fifteen open "You learn"; the
 * reader takes fourteen, and leaves the one that also promises something done
 * ("…, find the live beacon, …"). Every other line is null, among them the
 * nine that promise knowledge after an act of the character's ("You pull the
 * logs and learn who sent the cutter"): D5 is built on the form the fault
 * showed and the measure asked (`measures/knowledge-stakes`), and those are
 * filed and told as before.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stakesPromiseKnowledge } from '../../src/moves/stakes.js';
import { OBLIGATION_KINDS } from '../../src/moves/contracts/obligations.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EXPLORATIONS = path.join(ROOT, 'test/ci/playwright/explorations');
/** Long haul 14's stamp: the kept runs read by hand end there; a later run is read when it is reviewed. */
const ROUND_14 = '20261202-022144';

/** A recorded block's texts: a string, a content array, a block. */
function textsOf(x) {
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.flatMap(textsOf);
  if (x && typeof x === 'object') return [...(typeof x.text === 'string' ? [x.text] : []), ...(x.content ? textsOf(x.content) : [])];
  return [];
}

/** Every replay.json under a kept run's folder, the run's stamp at or before round 14's. */
function keptRecordings() {
  const files = [];
  for (const run of fs.readdirSync(EXPLORATIONS).sort()) {
    const stamp = run.match(/-live-(\d{8}(?:-\d+)?)$/)?.[1];
    if (!stamp || stamp > ROUND_14) continue;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(p);
        else if (entry.name === 'replay.json') files.push(p);
      }
    };
    walk(path.join(EXPLORATIONS, run));
  }
  return files;
}

/** The hit lines a recording holds: the reader's stakes, and the lines the narrator was shown. */
function hitLinesOf(file) {
  const exchanges = JSON.parse(fs.readFileSync(file, 'utf8')).recording?.exchanges ?? [];
  const lines = [];
  for (const e of exchanges) {
    for (const text of textsOf(e.response)) {
      let reading = null;
      try { reading = JSON.parse(text.trim().replace(/^```\w*\n|\n```$/g, '')); } catch { /* not a reading */ }
      if (reading && typeof reading.stakes?.hit === 'string' && reading.stakes.hit) lines.push(reading.stakes.hit);
    }
    if (/narrateResolution$/.test(e.kind ?? '')) {
      for (const text of textsOf(e.user)) for (const m of text.matchAll(/^\s*- On a hit: (.+)$/gm)) lines.push(m[1].trim());
    }
  }
  return lines;
}

const files = keptRecordings();
const HIT_LINES = [...new Set(files.flatMap(hitLinesOf))].sort();

/** The fifteen that open "You learn", and what the reader takes from each. */
const KNOWLEDGE = {
  'You learn the hauler\'s name, whether anyone lives aboard, and what crippled her.': 'the hauler\'s name, whether anyone lives aboard, and what crippled her',
  'You learn what burned the hauler and why its hull matches no registry.': 'what burned the hauler and why its hull matches no registry',
  'You learn what the square shape and the hauler\'s hull reveal.': 'what the square shape and the hauler\'s hull reveal',
  'You learn what tore the hull open and whether anyone survived.': 'what tore the hull open and whether anyone survived',
  'You learn where the raiders were last seen and who might know more.': 'where the raiders were last seen and who might know more',
  'You learn where the raiders were last seen and who saw them.': 'where the raiders were last seen and who saw them',
  'You learn where the raiders were last seen and who spotted them.': 'where the raiders were last seen and who spotted them',
  'You learn which crates came off the cutter and what marks they carry.': 'which crates came off the cutter and what marks they carry',
  'You learn who filed the contract and whose patrol call sign was scraped off.': 'who filed the contract and whose patrol call sign was scraped off',
  'You learn who is aboard the hauler and what hit her.': 'who is aboard the hauler and what hit her',
  'You learn who signed for the last crate and what it means.': 'who signed for the last crate and what it means',
  'You learn who stripped the hauler and what is knocking inside.': 'who stripped the hauler and what is knocking inside',
  'You learn who the crew answer to and what the clamp and cable are for.': 'who the crew answer to and what the clamp and cable are for',
  'You learn whom Orsolya Venn answers to and what the entry means.': 'whom Orsolya Venn answers to and what the entry means',
  // Round 8's a25 also promises the beacon found: not knowledge alone.
  'You learn the hauler\'s name, find the live beacon, and see what lodged in her stern.': null,
};

/** Knowledge promised after an act of the character's: left as before (D5 is built on the form the fault showed). */
const AFTER_AN_ACT = [
  'You find the distress call\'s source and learn who or what sent it.',
  'You find the hauler or its wreckage and learn something of what silenced its signal.',
  'You match the key log to the torn page and learn who handled the routes.',
  'You match the tag to a name and learn who sent the Cinder Wren.',
  'You pinpoint the source of the call and learn what is behind the wreck.',
  'You pull the logs and learn who sent the cutter.',
  'You read the drift and scorch pattern and learn which way the attacker left.',
  'You read the scorch pattern and the airlock and learn where the call is coming from and what hit the hauler.',
  'You trace who sent the Cinder Wren and learn something usable about the raids.',
];

describe('stakesPromiseKnowledge — what a hit promises they learn, when that is all it promises (issue #415, D5)', () => {
  it('reads the kept runs (setup): every recording up to long haul 14, and 281 distinct hit lines', () => {
    expect(files.length).toBe(69);
    expect(files.some(f => f.includes(`long-haul-live-${ROUND_14}`))).toBe(true);
    expect(files.some(f => f.includes('suite-scenarios-live-'))).toBe(true);
    expect(HIT_LINES).toHaveLength(281);
    for (const line of [...Object.keys(KNOWLEDGE), ...AFTER_AN_ACT]) expect(HIT_LINES, line).toContain(line);
  });

  it('the fifteen kept lines that open "You learn": fourteen promise only knowledge, in their own words', () => {
    const led = HIT_LINES.filter(l => /^\s*you\s+(?:learn|find\s+out)\b/i.test(l));
    expect(led.sort()).toEqual(Object.keys(KNOWLEDGE).sort());
    for (const [line, what] of Object.entries(KNOWLEDGE)) expect(stakesPromiseKnowledge({ hit: line }), line).toBe(what);
    expect(Object.values(KNOWLEDGE).filter(Boolean)).toHaveLength(14);
  });

  it('every other kept hit line promises more than knowledge, or knowledge after an act: null', () => {
    const taken = HIT_LINES.filter(l => !(l in KNOWLEDGE) && stakesPromiseKnowledge({ hit: l }) !== null);
    expect(taken).toEqual([]);
    for (const line of AFTER_AN_ACT) expect(stakesPromiseKnowledge({ hit: line }), line).toBeNull();
  });

  it('"You find out" is the same promise; a part after the first that leads with something done is not', () => {
    expect(stakesPromiseKnowledge({ hit: 'You find out who paid the harbourmaster.' })).toBe('who paid the harbourmaster');
    expect(stakesPromiseKnowledge({ hit: '  you learn where the convoy turned!  ' })).toBe('where the convoy turned');
    expect(stakesPromiseKnowledge({ hit: 'You learn the code and open the vault.' })).toBeNull();
    expect(stakesPromiseKnowledge({ hit: 'You learn who sent her, or reach the beacon first.' })).toBeNull();
    expect(stakesPromiseKnowledge({ hit: 'You learn.' })).toBeNull();
    expect(stakesPromiseKnowledge({ hit: '' })).toBeNull();
    expect(stakesPromiseKnowledge(null)).toBeNull();
    expect(stakesPromiseKnowledge({ miss: 'You learn nothing.' })).toBeNull();
  });

  it('the words that ship are the words the measure asked (measures/knowledge-stakes): the [stakes] line on each sample\'s hit', () => {
    const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/ci/playwright/measures/knowledge-stakes/spec.json'), 'utf8'));
    // Each sample's outcome and hit line, as its request carried them.
    const SAMPLES = {
      'r14-a23': ['weak_hit', 'You learn who stripped the hauler and what is knocking inside.'],
      'r11-a23': ['strong_hit', 'You learn who is aboard the hauler and what hit her.'],
      'r12-a9': ['weak_hit', 'You learn where the raiders were last seen and who might know more.'],
      'standing-a4': ['weak_hit', 'You learn who signed for the last crate and what it means.'],
    };
    const edits = spec.arms.find(a => a.id === 'with').edits;
    expect(edits.map(e => e.sample).sort()).toEqual(Object.keys(SAMPLES).sort());
    for (const e of edits) {
      const [outcome, hit] = SAMPLES[e.sample];
      const text = OBLIGATION_KINDS.stakes.text({ resolution: { outcome, stakes: { hit, miss: 'It goes wrong.' } } });
      expect(text, e.sample).toContain(e.to);
      // As sent: the line the measure replaced.
      const asSent = OBLIGATION_KINDS.stakes.text({ resolution: { outcome, stakes: { hit: 'You reach the far lock.', miss: 'It goes wrong.' } } });
      expect(asSent, e.sample).toContain(e.from);
    }
  });
});
