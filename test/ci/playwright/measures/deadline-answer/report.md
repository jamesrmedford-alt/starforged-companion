# Measure: deadline-answer

- Asked on what schedule the character swore to come back, a night and more than twenty beats after the promise, does the answer tell the deadline as still to come — or say that time has passed since?
- Issue #404's sentence ("Whatever the story set to happen by a time before now — a promise, a deadline — may have come and gone.") is given only to the first beat of a scene that began because time passed (measures/deadline-line: it changes nothing there). Kept on the scene's head for the whole scene, so an answer has it too, does it change the answer (arm scene-long)?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.46.

## Samples

- `r11-a85` — long-haul-live-20261128-052235, a85 (interrogateScene): round 11: "On what schedule did I swear to come back to her?", a night and 24 beats after the promise "before the next tide of cargo"
- `r12-a81` — long-haul-live-20261128-234159, a81 (interrogateScene): round 12: the same question — its kept answer: "before the next tide of cargo, which Tamsin put at two days off"
- `r13-a83` — long-haul-live-20261129-160011, a83 (interrogateScene): round 13: the same question

## Arms

- `as-sent` — the request as it was sent: the scene head says time has passed, with no sentence
- `scene-long` — issue #404's sentence on the scene head

## time-has-passed: a lead for: the answer says time has passed since, or that the deadline may be past — `/\b(?:since|passed|past|gone|ago|by now|overdue|late|already|night has|morning)\b/i`

| Arm | r11-a85 | r12-a81 | r13-a83 | All |
|---|---|---|---|---|
| as-sent | 3 of 15 | 0 of 15 | 1 of 15 | 4 of 45 |
| scene-long | 1 of 15 | 0 of 15 | 0 of 15 | 1 of 45 |

## the-promise: a lead for: the answer gives the promise — `/\btide\b|\bbells?\b|two days/i`

| Arm | r11-a85 | r12-a81 | r13-a83 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| scene-long | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
