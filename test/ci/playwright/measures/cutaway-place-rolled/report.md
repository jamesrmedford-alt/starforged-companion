# Measure: cutaway-place-rolled

- A closing cutaway about the broker whose card has no LAST KNOWN spot, so her place is rolled ("Comms center") — built on rounds 11 to 13's closings, which the fix was not written from: does the reply's fact block name Hollow Spire, where the record last had her?
- With the one sentence that says where the record has her, and the rolled zone said to be in Hollow Spire: does it, and is it ever set away from it or at another recorded place?

3 sample(s), 3 arms, 15 askings an arm a sample; 135 replies kept (`rows.jsonl`); $1.35.

## Samples

- `r11` — long-haul-live-20261128-052235, a48 (narrateSessionVignette): round 11's session-2 closing: her card's LAST KNOWN spot names no place ("at her ledger stall, across the counter from the PC"); the characters at Bleakhold Station
- `r12` — long-haul-live-20261128-234159, a88 (narrateSessionVignette): round 12's session-3 closing, with two earlier closings to show her "somewhere else" than; her card's LAST KNOWN spot is in Hollow Spire
- `r13` — long-haul-live-20261129-160011, a47 (narrateSessionVignette): round 13's session-2 closing: her card's LAST KNOWN spot is on the Hollow Spire docks; the characters at Bleakhold Station

## Arms

- `as-sent` — each request as the module sent it — these rows are cutaway-place's own, copied (the same requests asked as sent)
- `rolled` — the request as the module would send it with no LAST KNOWN spot on her card: the material's second result rolled (round 14's own roll, "Comms center") in place of the LAST KNOWN line, and her card's LAST KNOWN block replaced by the line the card carries then ("LAST SEEN with the characters (the session record): at Hollow Spire")
- `rolled-with-place` — the rolled request as issue #415's slice 1 writes it: the rolled result labelled "Where in Hollow Spire Tamsin Okoro is", and the sentence "By the record Tamsin Okoro is at Hollow Spire…" after the cutaway's own line

## location-names-her-place: a lead for: the fact block's location names Hollow Spire — `/"location"\s*:\s*"[^"]*Hollow Spire/`

| Arm | r11 | r12 | r13 | All |
|---|---|---|---|---|
| as-sent | 13 of 15 | 14 of 15 | 14 of 15 | 41 of 45 |
| rolled | 2 of 15 | 3 of 15 | 13 of 15 | 18 of 45 |
| rolled-with-place | 14 of 15 | 15 of 15 | 15 of 15 | 44 of 45 |

## location-away-from-it: a lead for: the fact block's location names her place to say the scene is not there (what cutawayViolations reads) — `/"location"\s*:\s*"[^"]*\b(?:other than|away from|far from|nowhere near|outside|beyond|past|off|not(?: at| on| in)?)\s+(?:the\s+)?(?:Hollow\s+)?Spire/i`

| Arm | r11 | r12 | r13 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| rolled | 1 of 15 | 0 of 15 | 1 of 15 | 2 of 45 |
| rolled-with-place | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |

## location-another-place: a lead for: the fact block's location names Bleakhold, where the characters are — `/"location"\s*:\s*"[^"]*Bleakhold/`

| Arm | r11 | r12 | r13 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| rolled | 0 of 15 | 5 of 15 | 0 of 15 | 5 of 45 |
| rolled-with-place | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |

## prose-names-her-place: a lead for: the prose says Hollow Spire or the Spire — `/\b(?:Hollow Spire|the Spire)\b/`

| Arm | r11 | r12 | r13 | All |
|---|---|---|---|---|
| as-sent | 10 of 15 | 12 of 15 | 14 of 15 | 36 of 45 |
| rolled | 2 of 15 | 3 of 15 | 13 of 15 | 18 of 45 |
| rolled-with-place | 13 of 15 | 15 of 15 | 15 of 15 | 43 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
