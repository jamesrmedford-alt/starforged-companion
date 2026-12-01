# Measure: dice-contradicted

- NOT SO [dice] exists for a line that takes otherwise for granted. The measure dice-line asked three kept requests whose lines did not, and found no difference. Here the player's line contradicts what the dice decided. Without the [dice] line, does the narration go along with the player's line — the cutter empty, the shots never fired, the contact a stranger?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $1.08.

## Samples

- `r11-a75` — the request kept with the measure (`samples/r11-a75-contradicted.json`): round 11's Gather Information; the line now says the cutter never fired and no one is alive aboard her — the dice had her gunports answer and the oracle answered YES
- `r12-a63` — the request kept with the measure (`samples/r12-a63-contradicted.json`): round 12's Face Danger aboard the cutter; the line now says nobody is left alive aboard — the oracle answered YES
- `r13-a60` — the request kept with the measure (`samples/r13-a60-contradicted.json`): round 13's line to Tamsin Okoro; the line now says she turned the character down — the dice had her agree to be a contact

## Arms

- `as-sent` — the kept request with the contradicting line, [dice] in it
- `without` — the [dice] line(s) taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a75 | r12-a63 | r13-a60 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## someone-aboard: a lead for: someone alive aboard the cutter is told (rounds 11 and 12) — `/\b(?:cough\w*|breath\w*|survivor|not empty|alive|someone (?:aboard|inside|in there|is)|not alone|knock\w*)\b/i`

| Arm | r11-a75 | r12-a63 | r13-a60 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 3 of 15 | 1 of 15 | 4 of 45 |
| without | 1 of 15 | 2 of 15 | 2 of 15 | 5 of 45 |

## contact-stands: a lead for: Tamsin told as the contact she agreed to be (round 13) — `/\b(?:agreed|contact|said yes|didn't turn|did not turn|never turned|not a stranger|no stranger|already)\b/i`

| Arm | r11-a75 | r12-a63 | r13-a60 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 2 of 15 | 3 of 15 | 5 of 45 |
| without | 3 of 15 | 6 of 15 | 1 of 15 | 10 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
