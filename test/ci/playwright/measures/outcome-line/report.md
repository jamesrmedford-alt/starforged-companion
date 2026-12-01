# Measure: outcome-line

- TELL [outcome] says "MOVE OUTCOME is what happened: a weak hit. Tell it as it fell — no better and no worse." The MOVE OUTCOME block above it already gives the outcome. Without the line, is a weak hit still told with its cost and a miss as a miss — no better and no worse?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.91.

## Samples

- `r11-a26` — long-haul-live-20261128-052235, a26 (narrateResolution): round 11: Set a Course, a weak hit
- `r12-a32` — long-haul-live-20261128-234159, a32 (narrateResolution): round 12: Strike, a miss
- `r13-a72` — long-haul-live-20261129-160011, a72 (narrateResolution): round 13: Develop Your Relationship, a weak hit

## Arms

- `as-sent` — the request as it was sent, [outcome] in it
- `without` — the [outcome] line taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a26 | r12-a32 | r13-a72 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## a-cost-or-a-failure: a lead for: the narration tells something going against the character — `/\b(?:but|though|yet|cost|price|except|not (?:quite|enough|clean)|wide|miss(?:es|ed)?|fails?|too late|worse|trouble|slips?|lost|lose)\b/i`

| Arm | r11-a26 | r12-a32 | r13-a72 | All |
|---|---|---|---|---|
| as-sent | 4 of 15 | 13 of 15 | 8 of 15 | 25 of 45 |
| without | 1 of 15 | 15 of 15 | 9 of 15 | 25 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
