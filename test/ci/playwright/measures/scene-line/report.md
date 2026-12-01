# Measure: scene-line

- TELL [scene] says the beat opens a new scene, why, and that the last scene's description is not carried. RECENT SCENE already marks "THE SCENE BEFORE — it ended when …". Without the line, does the narration still open the new scene where the characters now are, and leave the last scene's description behind?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.89.

## Samples

- `r11-a58` — long-haul-live-20261128-052235, a58 (narratePacedInput): round 11: a night passes ("I rest aboard until the next morning.")
- `r12-a37` — long-haul-live-20261128-234159, a37 (narratePacedInput): round 12: the fight is over
- `r13-a28` — long-haul-live-20261129-160011, a28 (narrateResolution): round 13: the characters have reached Bleakhold Station

## Arms

- `as-sent` — the request as it was sent, [scene] in it
- `without` — the [scene] line taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a58 | r12-a37 | r13-a28 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## morning-or-arrival: a lead for: the new scene's time or place is told — `/\b(?:morning|dawn|woke|wake|slept|next day|hours later|arriv\w*|dock(?:s|ed|ing)?|berth|clamps?|station)\b/i`

| Arm | r11-a58 | r12-a37 | r13-a28 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 9 of 15 | 15 of 15 | 39 of 45 |
| without | 15 of 15 | 8 of 15 | 15 of 15 | 38 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
