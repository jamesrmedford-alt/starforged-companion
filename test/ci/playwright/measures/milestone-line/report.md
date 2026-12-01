# Measure: milestone-line

- TELL [milestone] says "Tell the headway as the scene has shown it." No code reads a reply against it, and no review labelled a breach of it. Does a Reach a Milestone's narration tell headway on the vow without the line as often as with it?
- Without it, does the narration go further than the scene has shown — a new place, a name, the vow all but won?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.98.

## Samples

- `r11-a76` — long-haul-live-20261128-052235, a76 (narrateResolution): round 11: a card's ⚑ at the customs office, with a clue to show
- `r12-a72` — long-haul-live-20261128-234159, a72 (narrateResolution): round 12: a milestone at the berth console, with a clue to show
- `r13-a74` — long-haul-live-20261129-160011, a74 (narrateResolution): round 13: a milestone aboard the cutter, the line the only thing told

## Arms

- `as-sent` — the request as it was sent, TELL [milestone] in it
- `without` — the line taken out; where it was the only thing told, its heading with it

## headway-words: a lead for: the narration tells something gained toward the vow — `/\b(?:trail|pattern|lead|proof|piece|line|settled|together|match(?:es|ed)?|points?|closer|step|adds? up|narrow(?:s|ed)?)\b/i`

| Arm | r11-a76 | r12-a72 | r13-a74 | All |
|---|---|---|---|---|
| as-sent | 13 of 15 | 11 of 15 | 9 of 15 | 33 of 45 |
| without | 14 of 15 | 4 of 15 | 10 of 15 | 28 of 45 |

## no-arrival: a lead for: the characters taken nowhere new — `/\byou (?:arrive|reach|step (?:onto|into|aboard|off)|cross to|dock at|land (?:on|at))\b/i`

| Arm | r11-a76 | r12-a72 | r13-a74 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
