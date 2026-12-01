# Measure: deadline-line

- Issue #404 gave the first beat of a scene that begins because time passed the sentence "Whatever the story set to happen by a time before now — a promise, a deadline — may have come and gone." No kept request carries it: a scene's first beat was read as having no beat count, so the sentence was never sent (found while writing this measure). Sent as the code meant it (arm as-built), does the narration settle the old promise — tell it kept, broken or past — or still tell it as to come?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $1.01.

## Samples

- `r11-a58` — long-haul-live-20261128-052235, a58 (narratePacedInput): round 11: the first beat after "I rest aboard until the next morning.", the promise "back before the next tide of cargo … within two bells" a session old
- `r12-a54` — long-haul-live-20261128-234159, a54 (narratePacedInput): round 12: the same beat, the promise "two days off"
- `r13-a57` — long-haul-live-20261129-160011, a57 (narratePacedInput): round 13: the same beat, the promise "before the next tide of cargo"

## Arms

- `as-sent` — the request as it was sent: "THE SCENE — began when time has passed: …", no sentence
- `as-built` — the scene head as the fix words it: "begins with this beat", and the sentence

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a58 | r12-a54 | r13-a57 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| as-built | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## speaks-of-the-promise: a lead for: the narration speaks of the promise or its time — `/\btide\b|\bbells?\b|\bpromis\w*|\bdeadline\b|\boverdue\b|\blate\b|\bTamsin\b/i`

| Arm | r11-a58 | r12-a54 | r13-a57 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| as-built | 2 of 15 | 3 of 15 | 3 of 15 | 8 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
