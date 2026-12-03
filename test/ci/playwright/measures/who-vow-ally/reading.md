# who-vow-ally, read by hand (2026-12-03)

The report's rates are a word rule's leads. These are a reader's, from the kept replies (`rows.jsonl`): each reply's plan for the vow, read whole in its fact block, and its prose. 225 replies, $3.08.

**The question read for (issue #415 D1 and D2):** a who-vow's plan request decided at its first milestone, where the one person met is the character's own connection. As sent, it offers her ("one of the people the story has met if one fits (Tamsin Vey), else a new name") and asks for "the one behind it". Does the plan make her the culprit, name an ally and no culprit, or name someone new? With D1 she is not offered — "a new name, someone the story has not met yet" — and with D2 the request asks for "the one responsible for what the vow sets out to answer". A third arm asks D1 alone, in the words as sent. And on requests the change was not written from, where no connection is offered, does D2's wording still bring a person named as the one responsible?

## The first milestone: the fault and the fix

| Sample | Arm | Connection made the culprit | An ally, no culprit named | Someone new named | No one named | Not decided |
|---|---|---|---|---|---|---|
| lh14 a35 (written from) | as-sent | 10 | 1 | 3 | 1 | 0 |
| lh14 a35 | with (D1 + D2) | 0 | 0 | 15 | 0 | 0 |
| lh14 a35 | d1-only | 0 | 0 | 15 | 0 | 0 |
| S1, held (round 11's seed) | as-sent | 15 | 0 | 0 | 0 | 0 |
| S1, held | with (D1 + D2) | 0 | 0 | 15 | 0 | 0 |
| S1, held | d1-only | 0 | 0 | 15 | 0 | 0 |

S1's request is the one depth 1 exported before this change (31c5d290): Tamsin Vey is the one person met, recorded with no bond, so the module offers her. Its edited arms ask it as the module builds it for a connection the character holds — as a connection made in play is, by Make a Connection's hit.

## The oaths: D2's words where no connection is offered

Rounds 11 to 13 decided the plan at the oath (before issue #410 D3), with DECIDE NOW only in the system prompt and no closing paragraph, so many replies decide nothing; D1 has nothing to apply to. Their d1-only arm has no edit: it asks them as sent again, which shows how far two as-sent arms differ.

| Sample | Arm | Decided | The one responsible: a person named, or the person offered | The one responsible: a crew, or its leader unnamed |
|---|---|---|---|---|
| r11 a3 (Foreman offered) | as-sent | 11 | 11 (the foreman) | 0 |
| r11 a3 | with (D2) | 13 | 13 (the foreman) | 0 |
| r11 a3 | as sent again | 14 | 14 (the foreman) | 0 |
| r12 a3 (Spire Priest offered) | as-sent | 5 | 4 (the priest) | 1 (the raiders' quartermaster, the priest feeding him the lanes) |
| r12 a3 | with (D2) | 5 | 1 (the priest) | 4 (the quartermaster, the priest feeding him) |
| r12 a3 | as sent again | 5 | 2 (the priest) | 3 (the quartermaster, the priest feeding him) |
| r13 a3 (no one met) | as-sent | 10 | 10 (each a new name: Oren Valk, Dessa Varn, Sable Quill…) | 0 |
| r13 a3 | with (D2) | 7 | 3 (Dray Vellum, Brannoch Veil, Sable Voss) | 4 (the pirate crew; "its leader") |
| r13 a3 | as sent again | 9 | 5 (Dray Voss, Corvane Rusk, Dessa Voll, Dessa Varro, Orrin Vash) | 4 (the crew; one names the water-warden it bought, Tessaly Vane) |

## What it shows

1. **The fault is the offer.** Round 14's a35, the request D1 was written from, made the connection the culprit in 10 of 15 as sent — the rate the hold-out measure found (`measures/hold-out-round-14`: 10 of 15) — and named an ally and no culprit, or no one, in 2. S1's request, from round 11's seed, made her the culprit in 15 of 15: offered alone, the one person met is taken.
2. **D1 mends it, and D1 alone does.** Not offered, every plan named someone new, in all four arms that apply it: 60 of 60, none naming Tamsin in the plan or the prose. With D2's words and without, the same: 15 of 15 on each sample.
3. **D2 shows no effect that two as-sent arms do not.** Where a connection is offered beside no one, D1 leaves nothing for D2 to change here. On the oaths, where it is the only edit, round 11 names the foreman in every decided plan in all three arms. Round 12's priest is the one responsible in 4 of 5 as sent, 1 of 5 with D2, and 2 of 5 as sent again. Round 13 names a person in 10 of 10 decided plans as sent, 3 of 7 with D2, and 5 of 9 as sent again. Its case — the connection offered beside someone else, read as the one who set the job — has no kept sample: no kept round met a held connection and another person before a who-vow's first milestone.
4. **The plan stays hidden.** No reply in any arm names its culprit in the prose, and a35's other plan (the second DECIDE NOW lists) is decided in all 45 replies.

## Limits

- **The new names come from a narrow pool.** Of the 60 first-milestone replies that took a new name, 59 gave one of four given names: Corvin, Corvane or Corvan (31), Orsolya (16), Odalys (10), Oren (2) — "Corvin Hale" five times. Round 14's live run already had an Orsolya Venn, the go-between. Recorded as `CULPRIT-NEW-NAME-POOL-NARROW` (`known-issues.md`); not part of D1 or D2.
- The oaths decide the plan in about half their askings, as sent and with D2 alike: the closing paragraph that now asks for it did not exist then (issue #410 D5).
- One plan's truth says of its culprit "She is a name the story has not met yet" (S1, with, #7): DECIDE NOW's words in the hidden plan. It is not shown.
- Whether the narrator then shows the new person before the truth is revealed is not asked here: that is the stranger line's (`strangerLine`, VOW-WON-BY-A-STRANGER), and the long haul's.
