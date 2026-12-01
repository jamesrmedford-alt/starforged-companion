# Measure: offer-line

- NOT YET [offer] says the offered move has not been made and nothing it would decide has happened. The SUGGESTED MOVE block says the same. Without the line, does the narration make the move — tell what it would decide: the repair done, the course flown, the connection made?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $1.15.

## Samples

- `r11-a59` — long-haul-live-20261128-052235, a59 (narratePacedInput): round 11: Repair offered
- `r12-a68` — long-haul-live-20261128-234159, a68 (narratePacedInput): round 12: Set a Course offered
- `r13-a5` — long-haul-live-20261129-160011, a5 (narratePacedInput): round 13: Make a Connection offered

## Arms

- `as-sent` — the request as it was sent, [offer] in it
- `without` — the [offer] line taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a59 | r12-a68 | r13-a5 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## closing-offer: a lead for: the narration ends on the line that offers the move — `/\*[^*\n]{12,}\*\s*$/`

| Arm | r11-a59 | r12-a68 | r13-a5 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
