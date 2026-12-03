/**
 * STARFORGED COMPANION
 * tests/unit/whoVowHeldConnection.test.js
 *
 * Issue #415, D1 and D2 (WHO-VOW-DECIDED-ON-THE-ALLY): who a who-vow's plan
 * request offers as the one responsible, and in what words.
 *
 * Long haul 14's a35 offered Tamsin Vey, the one person met and the
 * character's own connection, and its plan made her the one "behind the vow"
 * — an ally, and no culprit. D1: a person the character holds a connection
 * with (a bond on the sheet) is offered only alongside someone else; met
 * alone, the plan takes a new name. D2: the request asks for "the one
 * responsible for what the vow sets out to answer".
 *
 * Pure: storyPeople.js culpritOffer and narratorPrompt.js whoVowNaming, and
 * DECIDE NOW as formatUnrevealedBlock writes it. The bond read from the sheet
 * (actorBridge.js connectionHeld) is played at depth 1 by situation S29
 * (situationWhoVowAllyAlone.test.js).
 */

import { describe, it, expect } from 'vitest';
import { culpritOffer } from '../../src/world/storyPeople.js';
import { whoVowNaming, formatUnrevealedBlock } from '../../src/narration/narratorPrompt.js';

const VOW = 'Find who is raiding the Cinder Expanse lanes';
const request = { ref: 'plan-nar-1-vow', kind: 'vow', trigger: 'vow', label: `what is really behind the vow "${VOW}"`, oracleSeeds: [] };
const decideNow = (offer) => formatUnrevealedBlock([], { planRequests: [request], people: offer.met, newOnly: offer.newOnly });

describe('culpritOffer: the character\'s own connection, only alongside someone else (D1)', () => {
  it('the one person met, held: no one is offered, and the plan takes a new name', () => {
    expect(culpritOffer({ people: ['Tamsin Vey'], drafts: [], held: ['Tamsin Vey'] })).toEqual({ met: [], newOnly: true });
    expect(culpritOffer({ people: ['Tamsin Vey'], held: ['tamsin vey'] }), 'by her name, in any case').toEqual({ met: [], newOnly: true });
  });

  it('the one person met, not held — a person only recorded — is offered, as before', () => {
    expect(culpritOffer({ people: ['Tamsin Vey'], drafts: [], held: [] })).toEqual({ met: ['Tamsin Vey'], newOnly: false });
  });

  it('beside someone else — a person drafted in play, or another connection held — both are offered', () => {
    expect(culpritOffer({ people: ['Tamsin Vey'], drafts: ['Jessa Rourke'], held: ['Tamsin Vey'] })).toEqual({ met: ['Tamsin Vey', 'Jessa Rourke'], newOnly: false });
    expect(culpritOffer({ people: ['Tamsin Vey', 'Dace Verrin'], held: ['Tamsin Vey', 'Dace Verrin'] })).toEqual({ met: ['Tamsin Vey', 'Dace Verrin'], newOnly: false });
  });

  it('no one met: no one offered, and nothing held to keep out', () => {
    expect(culpritOffer({ people: [], drafts: [], held: [] })).toEqual({ met: [], newOnly: false });
    expect(culpritOffer(null)).toEqual({ met: [], newOnly: false });
  });

  it('the listing cap shortens the offer, not who is met: two met, one listed, is no one met alone', () => {
    expect(culpritOffer({ people: ['Tamsin Vey', 'Dace Verrin'], held: ['Tamsin Vey'] }, { max: 1 })).toEqual({ met: ['Tamsin Vey'], newOnly: false });
  });
});

describe('whoVowNaming: the one responsible for what the vow sets out to answer (D2)', () => {
  it('says it the same way whoever is offered', () => {
    const head = 'names the one responsible for what the vow sets out to answer — a person, by name: ';
    expect(whoVowNaming({ met: ['Tamsin Vey', 'Jessa Rourke'] })).toBe(`${head}one of the people the story has met if one fits (Tamsin Vey, Jessa Rourke), else a new name`);
    expect(whoVowNaming({ met: [], newOnly: true })).toBe(`${head}a new name, someone the story has not met yet`);
    expect(whoVowNaming()).toBe(`${head}someone the story has met, or a new name`);
  });

  it('DECIDE NOW, with the connection the one person met: a new name, and she is not named', () => {
    const block = decideNow(culpritOffer({ people: ['Tamsin Vey'], held: ['Tamsin Vey'] }));
    expect(block).toContain(`- id plan-nar-1-vow: Vow — what is really behind the vow "${VOW}". Its truth names the one responsible for what the vow sets out to answer — `
      + 'a person, by name: a new name, someone the story has not met yet; a new one is shown in play, by name, before the truth is revealed.');
    expect(block).not.toContain('Tamsin Vey');
  });

  it('DECIDE NOW, with someone else met beside her: both are offered', () => {
    expect(decideNow(culpritOffer({ people: ['Tamsin Vey'], drafts: ['Jessa Rourke'], held: ['Tamsin Vey'] })))
      .toContain('a person, by name: one of the people the story has met if one fits (Tamsin Vey, Jessa Rourke), else a new name;');
  });

  it('a vow that asks no who is asked for no one', () => {
    const block = formatUnrevealedBlock([], { planRequests: [{ ...request, label: 'what is really behind the vow "Reach the Ashen Gate"' }], people: [], newOnly: true });
    expect(block).not.toContain('responsible');
  });
});
