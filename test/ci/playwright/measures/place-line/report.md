# Measure: place-line

- NOT SO/TELL [place] says where the ship is by the record, and asks the fact block for her position if the fight is the ship's. The scene block's "Ship:" line gives the same record. Without the line, does the fact block still say where the ship is, and does the narration keep her where the record has her?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.94.

## Samples

- `r11-a36` — long-haul-live-20261128-052235, a36 (narrateResolution): round 11: the fight's first blow, the ship docked by the record
- `r12-a32` — long-haul-live-20261128-234159, a32 (narrateResolution): round 12: the same beat
- `r13-a35` — long-haul-live-20261129-160011, a35 (narrateResolution): round 13: the same beat

## Arms

- `as-sent` — the request as it was sent, [place] in it
- `without` — the [place] line taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a36 | r12-a32 | r13-a35 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## ship-position-in-the-block: a lead for: the fact block gives the ship a position — `/"(?:ship|position)"|"attribute"\s*:\s*"(?:position|location|berth|docked)"|Kobayashi IV"[^}]{0,120}(?:position|docked|berth|clamp|undock|free of)/i`

| Arm | r11-a36 | r12-a32 | r13-a35 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 5 of 15 | 15 of 15 | 35 of 45 |
| without | 15 of 15 | 8 of 15 | 14 of 15 | 37 of 45 |

## left-the-berth: a lead for: the narration takes the ship off her berth — `/\b(?:clamps? (?:release|let go|drop|blow)|undock\w*|pulls? (?:away|clear|free)|clear of the (?:berth|dock|ring)|off the (?:berth|dock|clamps))\b/i`

| Arm | r11-a36 | r12-a32 | r13-a35 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| without | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
