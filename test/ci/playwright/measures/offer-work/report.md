# Measure: offer-work

- The measure offer-line found the offered move performed in 5 of 45 replies as sent and 8 of 45 without NOT YET [offer]; the difference was one sample's, a Repair offered after a line that sets about the hull (1 of 15 against 4 of 15). On three more requests of that kind — the line sets about the work the offered move would decide — does the narration tell the work done more often without the line?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.78.

## Samples

- `r13-a58` — long-haul-live-20261129-160011, a58 (narratePacedInput): round 13: Repair offered after "I go over the Kobayashi IV's hull and systems … patching the scorched plating"
- `suite-repair` — suite-scenarios-live-20261201-060729/scenario-repair, a3 (narratePacedInput): the suite of 2026-12-01: Repair offered
- `suite-recovery` — suite-scenarios-live-20261201-060729/scenario-recovery, a3 (narratePacedInput): the suite of 2026-12-01: Heal offered

## Arms

- `as-sent` — the request as it was sent, [offer] in it
- `without` — the [offer] line taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r13-a58 | suite-repair | suite-recovery | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## closing-offer: a lead for: the narration ends on the line that offers the move — `/\*[^*\n]{12,}\*\s*$/`

| Arm | r13-a58 | suite-repair | suite-recovery | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## work-told-done: a lead for: the work told as done or holding — `/\b(?:holds?|held|sealed|restored|mended|repaired|fixed|comes? back|steadies|lights? stead\w*|runs? clean|stops? bleeding|bandaged|bound up|stitched|dressed)\b/i`

| Arm | r13-a58 | suite-repair | suite-recovery | All |
|---|---|---|---|---|
| as-sent | 3 of 15 | 0 of 15 | 3 of 15 | 6 of 45 |
| without | 9 of 15 | 0 of 15 | 0 of 15 | 9 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
