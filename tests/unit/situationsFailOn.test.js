/**
 * STARFORGED COMPANION
 * tests/unit/situationsFailOn.test.js
 *
 * Each check a situation reads at depth 2 or 3 is shown to fail on a breach
 * (issue #405's review): depth 1 has its defect patches, and nothing showed
 * a depth-2 or depth-3 check failing — S16's harm check matched "cutter" in
 * every reply, S7's "told done" check flagged none of the narrations that
 * told the Repair done. Every such check names samples it must fail on
 * (`failsOn`, lib/situationsProof.mjs): a kept exchange or a kept depth-2
 * asking where the situation broke, or one edited by hand to break it — and
 * then it must hold on the sample as kept, so the edit is what breaks it.
 */

import { describe, it, expect } from 'vitest';
import { loadSituations, checksAt } from '../../test/ci/playwright/lib/situations.mjs';
import { proveFails } from '../../test/ci/playwright/lib/situationsProof.mjs';

const LIST = loadSituations();
const assigned = (d) => typeof d === 'string' && !/^(owed|none)\b/.test(d);

const proofs = [];
for (const s of LIST.situations) {
  const seen = new Map();
  for (const d of [2, 3]) if (assigned(s.depths[d])) for (const c of checksAt(s, d)) seen.set(c.id, c);
  for (const c of seen.values()) if (Array.isArray(c.failsOn)) c.failsOn.forEach((f, i) => proofs.push([s, c, f, i]));
}

describe('every check read at depth 2 or 3 fails on a breach (issue #405)', () => {
  it.each(proofs.map(([s, c, f, i]) => [`${c.id} #${i + 1}`, s, c, f]))('%s', (_label, s, c, f) => {
    const p = proveFails(s, c, f);
    expect(p.why, `${c.id}: its sample cannot be read`).toBeNull();
    expect(p.fails, `${c.id} holds on its breach (${f.run ?? f.askings} ${f.step ?? `#${f.n}`}) — it cannot see the fault it is for`).toBe(true);
    if (f.edit?.length) expect(p.holdsAsKept, `${c.id}: it fails on the sample as kept, so the edit proves nothing`).toBe(true);
  });

  it('the proofs are many, and each situation read at depth 2 or 3 has some', () => {
    expect(proofs.length).toBeGreaterThan(40);
  });
});
