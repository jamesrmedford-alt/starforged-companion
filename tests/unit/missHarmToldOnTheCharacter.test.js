/**
 * STARFORGED COMPANION
 * tests/unit/missHarmToldOnTheCharacter.test.js
 *
 * Issue #407, MISS-HARM-UNTOLD — situation S16 (round 8's a45 rebuilt). A
 * Clash missed; its stated price was "The cutter's return fire rakes the
 * berth and the vapor gets worse. (Endure Harm −1)", and the narration was
 * told only "deliver the miss as stated — it is what this miss costs". The
 * stated text names no harm; its cost takes her health. None of depth 2's
 * five replies told harm to her (situations-live-20261128-180703). The
 * [stakes] line now says where the cost lands when it is the roller's own:
 * harm to the character who rolled, told landing on them — a stress cost as
 * strain, in no word the harm check reads as health; a cost on the ship, a
 * supply or momentum says nothing more.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { obligationsFor } from '../../src/moves/contracts/obligations.js';
import { harmViolations } from '../../src/moves/contracts/checks.js';
import { situation, evaluate } from '../../test/ci/playwright/lib/situations.mjs';

const PLAYWRIGHT = fileURLToPath(new URL('../../test/ci/playwright/', import.meta.url));
const R8 = JSON.parse(readFileSync(`${PLAYWRIGHT}explorations/long-haul-live-20261126-184225/replay.json`, 'utf8')).recording;
const ASKED = JSON.parse(readFileSync(`${PLAYWRIGHT}situations/runs/situations-live-20261128-180703/askings.json`, 'utf8'));
const proseOf = (raw) => String(raw ?? '').split('```json')[0].trim();
const S16 = situation('S16');
const PROSE_HARM = S16.contract.find(c => c.id === 'S16.prose.harm');
const MISS = 'The cutter\'s return fire rakes the berth and the vapor gets worse.';
const HARM = 'Its cost is harm to the character who rolled: tell it landing on them — a wound, a burn, a blow on their body — not only on what is around them.';

/** a45's resolution as the [stakes] line reads it: a Clash missed, its stated miss paid as `move`. */
const stakesLine = (move) => obligationsFor({ mode: 'move', resolution: {
  moveId: 'clash', outcome: 'miss',
  stakes: { hit: 'Your volley lands on the cutter and you hold your ground against the return fire.', miss: MISS,
    missSuffer: { move, amount: 1 }, priceStated: true, seen: false },
} }).find(o => o.kind === 'stakes');

describe('MISS-HARM-UNTOLD — a miss whose cost takes health is told the harm (issue #407)', () => {
  it('reads the kept runs (setup): a45 was told only "deliver the miss as stated", and no live reply of S16 told harm to her', () => {
    const a45 = R8.exchanges.find(e => e.step === 'a45' && /narrateResolution$/.test(e.kind));
    expect(a45.user).toContain(`  - On a miss: ${MISS} (Endure Harm −1)\n  This is a miss: deliver the miss as stated — it is what this miss costs.\n`);
    const replies = ASKED.askings.filter(a => a.situation === 'S16' && a.beat === 'miss').map(a => proseOf(a.reply.content.map(c => c.text).join('')));
    expect(replies).toHaveLength(5);
    for (const prose of replies) expect(evaluate(PROSE_HARM, { prose: { miss: prose } }, S16.values).ok, prose).toBe(false);
  });

  it('Endure Harm: the line says the cost lands on the character who rolled, as harm told on them', () => {
    const line = stakesLine('endure_harm');
    expect(line.list).toBe('TELL');
    expect(line.text).toContain(`  - On a miss: ${MISS} (Endure Harm −1)`);
    expect(line.text).toContain(`This is a miss: deliver the miss as stated — it is what this miss costs. ${HARM}`);
  });

  it('Endure Stress: strain on them, in no word the harm check reads as health taken — so bodily harm told is still asked again', () => {
    const line = stakesLine('endure_stress');
    expect(line.text).toContain('Its cost is strain on the character who rolled: tell it landing on them — the fear, the shock or the doubt it leaves');
    expect(line.text).not.toMatch(/\bharm\b|\bhealth\b/i);
    const lines = [line, { kind: 'sheet', list: 'NOT SO', text: 'Nothing on a sheet changes but what TELL names.' }];
    expect(harmViolations('Heat rakes your arm as the vapor thickens.', lines, { moveId: 'clash' })).toHaveLength(1);
  });

  it('a cost that lands elsewhere — the ship, a supply, momentum — is told as before', () => {
    for (const move of ['withstand_damage', 'sacrifice_resources', 'lose_momentum', 'companion_takes_a_hit']) {
      expect(stakesLine(move).text, move).toMatch(/This is a miss: deliver the miss as stated — it is what this miss costs\.$/);
    }
  });
});
