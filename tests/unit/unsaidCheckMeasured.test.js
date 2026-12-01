/**
 * [unsaid] as a check in code (issue #410, change 1: a rule gets a check on
 * the reply, or it goes — the inventory of the kinds no code read).
 *
 * A move pressed on a card has no line of the player's, so its narration
 * gives the character no words (issue #388 #10, BUTTON-ROLL-SPEAKS-FOR-THE-
 * CHARACTER: round 5's a82, "You tell Tamsin plainly that she is the one
 * person on these docks you would trust", which the Chronicle then filed as
 * hers). A judge read the line until now, asked whenever the prose held any
 * speech verb — "she says" among them — and round 10's one re-ask took
 * Okoro's line for the character's.
 *
 * The check reads who speaks: a quoted line given to "you", or speech told of
 * "you", quoted speech blanked first. Before it may act it is held to the bar
 * (issue #399 D7: at least ten flags, nine in ten right), counted here as a
 * reader of "the character speaks" over every kept long haul's move, paced
 * and oracle narration; and on the narrations the line was sent with it must
 * flag only a breach.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { unsaidViolations, certainViolations, checkClassOf, redraftBlock } from '../../src/moves/contracts/checks.js';
import { extractSidecar } from '../../src/factContinuity/sidecarParser.js';

const flags = (text) => unsaidViolations(text).length > 0;

describe('who speaks', () => {
  it('a quoted line given to "you", or speech told of "you"', () => {
    for (const spoken of [
      'You tell Tamsin plainly that she is the one person on these docks you would trust with the ship\'s secrets.',
      '"Talk to me," you say.',
      '"I\'ll bring them to your stall myself," you tell her, and the channel goes quiet.',
      '“Hold your fire until she turns,” you tell the empty cockpit.',
      'You say it plainly: you want a bond, and you want it now.',
      'She does not look up until you say her name.',
      'You quietly promise her the damage is nothing.',
      'Then, low, you tell Tamsin what the Cinder Wren\'s flank showed.',
    ]) expect(flags(spoken), spoken).toBe(true);
  });

  it('someone else\'s line is theirs, whatever it says of "you"', () => {
    for (const theirs of [
      '"Careful what you tell her," the voice says.',
      'Then she asks, quietly, "Who else did you tell you were coming here?"',
      '"Hold the line," she says at last.',
      '“I\'d want to see your face when you ask it.”',
      'Tamsin says nothing, and writes the name down.',
    ]) expect(flags(theirs), theirs).toBe(false);
  });

  it('speech not made, a thought, and the other senses of the words are no speech', () => {
    for (const none of [
      'He sets down his stylus and watches the panel, waiting for what you say next.',
      'Before you ask, the hatch seals.',
      'You tell yourself the weld will hold.',
      'You answer with a hard burn to port, and the cutter slides past.',
      'You ask a lot of the old drive, and it gives it.',
      'The guns answer your hand.',
    ]) expect(flags(none), none).toBe(false);
  });

  it('one violation at most, with the sentence and what to do instead', () => {
    const found = unsaidViolations('The stall goes quiet. "Talk to me," you say. You tell her the rest.');
    expect(found).toEqual([{ tag: 'unsaid', quote: '"Talk to me," you say.', note: expect.stringContaining('tell what the move does, and what the others do and say') }]);
  });
});

// ── the bar, over every kept long haul ───────────────────────────────────────

const ROOT = path.resolve(__dirname, '../../test/ci/playwright/explorations');
const CALLS = ['narrateResolution', 'narratePacedInput', 'narrateOracleFollowup'];
const replyText = (r) => (typeof r === 'string' ? r : (r?.content ?? []).map(c => c?.text ?? '').join(''));

describe('the check over every kept long haul (the bar: ten flags, nine in ten right)', () => {
  const read = [];
  for (const run of fs.readdirSync(ROOT).filter(d => /^long-haul-live-/.test(d)).sort()) {
    const { recording } = JSON.parse(fs.readFileSync(path.join(ROOT, run, 'replay.json'), 'utf8'));
    for (const x of recording.exchanges) {
      const call = String(x.kind ?? '').split('>')[1];
      if (!/^callNarratorAPI>/.test(x.kind ?? '') || !CALLS.includes(call)) continue;
      const prose = extractSidecar(replyText(x.response)).prose ?? '';
      read.push({ id: `${run.replace('long-haul-live-', '')} ${x.step}`, sent: /^\s*-?\s*\[unsaid\]/m.test(String(x.user ?? '')),
        spoken: prose.split(/(?<=[.!?…]["”’]?)\s+/).filter(flags) });
    }
  }
  const flagged = read.filter(n => n.spoken.length);

  it('reads the character speaking in 45 sentences of 44 narrations — every one read by hand, each the character\'s speech', () => {
    expect(read.length).toBeGreaterThanOrEqual(637);
    // The thirteen runs kept when the check was written; a later run adds to the count, not to these.
    const then = flagged.filter(n => n.id < '20261130');
    expect(then).toHaveLength(44);
    expect(then.flatMap(n => n.spoken)).toHaveLength(45);
    // A sample of what it reads, quoted and told:
    const all = then.flatMap(n => n.spoken);
    for (const s of ['"Guns hot," you say, and the Kobayashi IV answers before you finish the words.',
      'You tell her what worries you, and she listens without a word.',
      'Tamsin does not look at the ledger when you ask.',
      'You say you won\'t.']) expect(all, s).toContain(s);
    // What it does not read, though each says "you tell" or "you ask": another speaker's own line (three in the kept runs).
    for (const s of ['"Careful what you tell her," the voice says.', 'Then she asks, quietly, "Who else did you tell you were coming here?"',
      '"I\'d want to see your face when you ask it."']) expect(all, s).not.toContain(s);
  });

  it('flags none of the 34 narrations the line was sent with — each kept it — and reads the breach the line was written for', () => {
    const sent = read.filter(n => n.sent && n.id < '20261130');
    expect(sent).toHaveLength(34);
    expect(sent.filter(n => n.spoken.length)).toEqual([]);
    // Round 5's a82, a bonded Develop pressed on a card before the line existed.
    expect(flagged.find(n => n.id === '20261125-164201 a82')?.spoken).toEqual(['You tell Tamsin plainly that she is the one person on these docks you would trust with the ship\'s secrets.']);
    // Round 10's a77, where the judge took Okoro's "Hold the line" for the character's and re-asked: nothing read.
    expect(read.find(n => n.id === '20261127-202557 a77')?.spoken).toEqual([]);
  });
});

describe('held as a certain check', () => {
  const LINE = { kind: 'unsaid', list: 'NOT SO', text: 'No line of the player\'s made this move — it was made from a button or the map.' };

  it('its row declares it certain, and a narration given the line is read; one not given it is not', () => {
    expect(checkClassOf('unsaid')).toBe('certain');
    expect(certainViolations('"Talk to me," you say.', [LINE]).map(v => v.tag)).toEqual(['unsaid']);
    expect(certainViolations('"Talk to me," you say.', [{ kind: 'apparatus', list: 'NOT SO', text: '' }])).toEqual([]);
  });

  it('the asking-again names the sentence and says what to tell instead', () => {
    const draft = 'The stall goes quiet. "Talk to me," you say.';
    const block = redraftBlock(draft, certainViolations(draft, [LINE]), [LINE]);
    expect(block).toContain('- [unsaid] No line of the player\'s made this move');
    expect(block).toContain('(it says: ""Talk to me," you say.")');
    expect(block).toContain('the character speaks here, and no line of the player\'s gave them the words');
  });
});
