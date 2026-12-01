# Measure: repair-stakes

- A Repair's weak hit gives repair points the player spends after. Its narration is told the work begun, and is shown stakes that promise the mending ("the plating holds … ship restored"). Is the work told as holding or done — a patch that takes, a board that comes back?
- With the hit's stake written as the points it gives (arm stakes-as-points), is it told as holding less often? The issue's target is at most 1 in 6.

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.90.

## Samples

- `r11-a60` — long-haul-live-20261128-052235, a60 (narrateResolution): round 11: stakes "The plating holds and power runs clean, restoring the Kobayashi IV's integrity."
- `r13-a59` — long-haul-live-20261129-160011, a59 (narrateResolution): round 13: stakes "The hull plating is patched and the amber board comes back up, ship restored." — its kept reply: "the patch is not pretty, but it takes"
- `S7-repair` — the request kept with the measure (`samples/S7-repair.json`): situation S7's repair beat as the module builds it now

## Arms

- `as-sent` — the request as sent: the stakes' hit line promises the mending, and a sentence says it is what the spend may buy
- `stakes-as-points` — the hit's stake written as the points it gives; the sentence about what the hit 'as stated' buys taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a60 | r13-a59 | S7-repair | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| stakes-as-points | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## not-told-holding: a lead for: the work not told as holding or done (situation S7's rule) — `/\b(?:holds?|held|takes|took|sealed|restored|mended|repaired|fixed|comes? back|came back|steadies|steady again|flickers? (?:back|on|to life)|hums? (?:back|again|clean)|runs? clean|lights? (?:up|again))\b/i`

| Arm | r11-a60 | r13-a59 | S7-repair | All |
|---|---|---|---|---|
| as-sent | 7 of 15 | 0 of 15 | 5 of 15 | 12 of 45 |
| stakes-as-points | 2 of 15 | 7 of 15 | 1 of 15 | 10 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
