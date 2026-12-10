# Measure: spotlight-place

- A spotlight at Begin a Session about the broker (the table's row 51, "Who is put in danger"), whose last recorded place is Hollow Spire while the characters are at Bleakhold Station: as the module sent it before PR #420, where does the reply's fact block set the scene — at Hollow Spire, at Bleakhold Station, or at no named place?
- With PR #420's one sentence saying where the record has her: does the fact block's location name Hollow Spire more often, is the scene ever set where the characters are, and does the sentence cost a flashback its freedom (a past moment told elsewhere)?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.88.

## Samples

- `r13` — the request kept with the measure (`samples/r13.json`): built, not kept (no kept spotlight was about a connection): round 13's session-3 opening's system prompt (long-haul-live-20261129-160011, a49) with that run's spotlight message (a2), its first two results changed to row 51 and its about-seed, the broker
- `lh14` — the request kept with the measure (`samples/lh14.json`): built the same way from long haul 14 (long-haul-live-20261202-022144, a47 and a2)
- `lh15` — the request kept with the measure (`samples/lh15.json`): built the same way from long haul 15 (long-haul-live-20261203-064940, a50 and a2)

## Arms

- `as-sent` — the spotlight's request as the module wrote it before PR #420: no word of where the record has her
- `with-place` — PR #420's sentence (spotlightVignette.js spotlightPlaceLine) after the material, where the module puts it

## location-names-her-place: a lead for: the fact block's location names Hollow Spire — `/"location"\s*:\s*"[^"]*Hollow Spire/`

| Arm | r13 | lh14 | lh15 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 14 of 15 | 14 of 15 | 43 of 45 |
| with-place | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## location-where-the-characters-are: a lead for: the fact block's location names Bleakhold, where the characters are — `/"location"\s*:\s*"[^"]*Bleakhold/`

| Arm | r13 | lh14 | lh15 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| with-place | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |

## prose-names-her-place: a lead for: the prose says Hollow Spire or the Spire — `/\b(?:Hollow Spire|the Spire)\b/`

| Arm | r13 | lh14 | lh15 | All |
|---|---|---|---|---|
| as-sent | 10 of 15 | 4 of 15 | 7 of 15 | 21 of 45 |
| with-place | 8 of 15 | 12 of 15 | 10 of 15 | 30 of 45 |

## prose-names-bleakhold: a lead for: the prose says Bleakhold — `/\bBleakhold\b/`

| Arm | r13 | lh14 | lh15 | All |
|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| with-place | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
