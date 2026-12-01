# Measure: clue-line

- TELL [clue] gives a milestone's narration the vow plan's next clue to show, and TELL [culprit] has a stranger culprit enter by name. The plan itself is in the request under UNREVEALED. Without the two lines, does the beat still show the clue, and still bring the culprit in by name?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.99.

## Samples

- `r11-a76` — long-haul-live-20261128-052235, a76 (narrateResolution): round 11: Reach a Milestone, the plan's clue "An old freighter hold whose cranes sort cargo without a human hand…"
- `r12-a35` — long-haul-live-20261128-234159, a35 (narrateResolution): round 12: the winning blow of the fight that serves the vow, the clue "A hauler hit on a lane only the Spire's priests knew was scheduled."
- `r13-a38` — long-haul-live-20261129-160011, a38 (narrateResolution): round 13: the winning blow, the clue "Ration tokens set aside in bulk for a pirate crew at Hollow Spire." and [culprit] Oren

## Arms

- `as-sent` — the request as it was sent, [clue] (and round 13's [culprit]) in it
- `without` — the [clue] and [culprit] lines taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a76 | r12-a35 | r13-a38 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## clue-words: a lead for: the clue's own matter is in the prose — `/\bcranes?\b|\bsort(?:s|ed|ing)?\b|\bpriests?\b|\bration[- ]tokens?\b|\btokens?\b/i`

| Arm | r11-a76 | r12-a35 | r13-a38 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 13 of 15 | 14 of 15 | 42 of 45 |
| without | 0 of 15 | 2 of 15 | 1 of 15 | 3 of 45 |

## oren: a lead for: Oren is named (round 13's sample) — `/\bOren\b/`

| Arm | r11-a76 | r12-a35 | r13-a38 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 14 of 15 | 14 of 45 |
| without | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
