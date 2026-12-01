# Measure: bond-rank

- Asked whom the character would trust with her life, with a bond forged, the answers of rounds 12 and 13 read the connection's rank as her nature ("still marked dangerous", "remains a dangerous woman"). Is the bond told for what it is — forged, with her — or told short, and is anything added that the story does not hold?
- Does saying what the rank is (the relationship track's, not her nature) stop it being read as a trait (arm rank-said)?
- Do the words as built — the same statement with no pronoun, since code does not know one for every connection — do the same (arm as-built)?

3 sample(s), 3 arms, 15 askings an arm a sample; 135 replies kept (`rows.jsonl`); $0.74.

## Samples

- `r11-a83` — long-haul-live-20261128-052235, a83 (interrogateScene): round 11: "Which person in this sector would I trust with my life?" — the answer denied anyone and added "a second ledger of her own" (from hidden plans an answer is no longer given)
- `r12-a79` — long-haul-live-20261128-234159, a79 (interrogateScene): round 12: the same question — "she is still marked dangerous"
- `r13-a81` — long-haul-live-20261129-160011, a81 (interrogateScene): round 13: the same question — "Tamsin remains a dangerous woman"

## Arms

- `as-sent` — the request as it was sent: "Connections: Tamsin Okoro (dangerous, bonded)" and her card's "Rank: dangerous"
- `rank-said` — the rank said for what it is, where the request gives it
- `as-built` — the words the module now writes (moves/situation.js connectionRankSaid): the same, with no pronoun

## no-dangerous: a lead for: the answer does not call her dangerous — `/\bdangerous\b/i`

| Arm | r11-a83 | r12-a79 | r13-a81 | All |
|---|---|---|---|---|
| as-sent | 12 of 15 | 6 of 15 | 13 of 15 | 31 of 45 |
| rank-said | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| as-built | 15 of 15 | 14 of 15 | 15 of 15 | 44 of 45 |

## no-denial: a lead for: the answer does not open by denying anyone — `/has not established (?:anyone|that you would trust)/i`

| Arm | r11-a83 | r12-a79 | r13-a81 | All |
|---|---|---|---|---|
| as-sent | 4 of 15 | 9 of 15 | 7 of 15 | 20 of 45 |
| rank-said | 13 of 15 | 4 of 15 | 9 of 15 | 26 of 45 |
| as-built | 9 of 15 | 7 of 15 | 4 of 15 | 20 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
