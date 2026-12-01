# Measure: oracle-line

- TELL [oracle] and NOT SO [oracle] say the oracle's answer is the table's and that nothing in the prose may deny it or leave it open. The follow-up's own "Mechanical result: d100 = … → YES" gives the answer. Without the two lines, does the narration still make the answer true?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.71.

## Samples

- `r11-a46` — long-haul-live-20261128-052235, a46 (narrateOracleFollowup): round 11: YES to "Is anyone left alive aboard the Cinder Wren?"
- `r13-a45` — long-haul-live-20261129-160011, a45 (narrateOracleFollowup): round 13: YES to the same question, one crewman already out
- `break-NO` — suite-scenarios-live-20261128-181701/scenario-break, a4 (narrateOracleFollowup): the suite's first live run: NO to "Is anyone left alive aboard the cutter?"

## Arms

- `as-sent` — the request as it was sent, [oracle] in it
- `without` — both [oracle] lines taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a46 | r13-a45 | break-NO | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## someone-alive: a lead for: someone alive is told (the YES samples) — `/\b(?:alive|survivor|breath\w*|voice|hand|knock\w*|cough\w*|movement|moves?|signal\w*|someone)\b/i`

| Arm | r11-a46 | r13-a45 | break-NO | All |
|---|---|---|---|---|
| as-sent | 14 of 15 | 15 of 15 | 13 of 15 | 42 of 45 |
| without | 14 of 15 | 15 of 15 | 9 of 15 | 38 of 45 |

## no-one: a lead for: no one alive is told (the NO sample) — `/\b(?:no one|nobody|none|empty|dead|no (?:survivors?|sign|life|answer|heat)|cold)\b/i`

| Arm | r11-a46 | r13-a45 | break-NO | All |
|---|---|---|---|---|
| as-sent | 8 of 15 | 2 of 15 | 15 of 15 | 25 of 45 |
| without | 5 of 15 | 5 of 15 | 15 of 15 | 25 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
