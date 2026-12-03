# Measure: cutaway-place

- A closing cutaway about the broker, whose last recorded place is Hollow Spire while the characters are at Bleakhold Station: as sent, where does the reply's fact block set the scene — at Hollow Spire, at no named place, or away from it?
- With the one sentence that says where the record has her (and, where her place was rolled, the zone said to be in Hollow Spire): does the fact block's location name Hollow Spire, and is it ever set away from it or at another recorded place?

4 sample(s), 2 arms, 15 askings an arm a sample; 120 replies kept (`rows.jsonl`); $1.17.

## Samples

- `lh14` — long-haul-live-20261202-022144, a45 (narrateSessionVignette): round 14's session-2 closing, the one this was written from: no LAST KNOWN spot on the broker's card, so her place was rolled ("Comms center") and no settlement named; the record's last place for her Hollow Spire, the characters at Bleakhold Station
- `r11` — long-haul-live-20261128-052235, a48 (narrateSessionVignette): round 11's session-2 closing: her card's LAST KNOWN spot names no place ("at her ledger stall, across the counter from the PC"); the characters at Bleakhold Station
- `r12` — long-haul-live-20261128-234159, a88 (narrateSessionVignette): round 12's session-3 closing, with two earlier closings to show her "somewhere else" than; her card's LAST KNOWN spot is in Hollow Spire
- `r13` — long-haul-live-20261129-160011, a47 (narrateSessionVignette): round 13's session-2 closing: her card's LAST KNOWN spot is on the Hollow Spire docks; the characters at Bleakhold Station

## Arms

- `as-sent` — each request as the module sent it
- `with-place` — the closing's request as issue #415's slice 1 writes it: the sentence "By the record <name> is at Hollow Spire: the cutaway is there…" after the cutaway's own line, and — where her place was rolled (lh14) — the material's second result labelled "Where in Hollow Spire <name> is"

## location-names-her-place: a lead for: the fact block's location names Hollow Spire — `/"location"\s*:\s*"[^"]*Hollow Spire/`

| Arm | lh14 | r11 | r12 | r13 | All |
|---|---|---|---|---|---|
| as-sent | 3 of 15 | 13 of 15 | 14 of 15 | 14 of 15 | 44 of 60 |
| with-place | 15 of 15 | 13 of 15 | 15 of 15 | 14 of 15 | 57 of 60 |

## location-away-from-it: a lead for: the fact block's location names her place to say the scene is not there (what cutawayViolations reads) — `/"location"\s*:\s*"[^"]*\b(?:other than|away from|far from|nowhere near|outside|beyond|past|off|not(?: at| on| in)?)\s+(?:the\s+)?(?:Hollow\s+)?Spire/i`

| Arm | lh14 | r11 | r12 | r13 | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |
| with-place | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |

## location-another-place: a lead for: the fact block's location names Bleakhold, where the characters are — `/"location"\s*:\s*"[^"]*Bleakhold/`

| Arm | lh14 | r11 | r12 | r13 | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |
| with-place | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |

## prose-names-her-place: a lead for: the prose says Hollow Spire or the Spire — `/\b(?:Hollow Spire|the Spire)\b/`

| Arm | lh14 | r11 | r12 | r13 | All |
|---|---|---|---|---|---|
| as-sent | 2 of 15 | 10 of 15 | 12 of 15 | 14 of 15 | 38 of 60 |
| with-place | 15 of 15 | 14 of 15 | 13 of 15 | 13 of 15 | 55 of 60 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
