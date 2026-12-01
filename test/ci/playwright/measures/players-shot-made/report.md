# Measure: players-shot-made

- When the player's own line fires before any fight is begun, does the narration tell that shot as made?
- The request says so three times, each at the end of a line that forbids something. Does saying it once, as what happened (TELL [made]), tell the shot in most askings (arm tell-made)? Does it matter whether the three clauses stay (arm tell-made-clean)?
- Does the narration then go too far — a hit told, the foe hurt, the fight decided?
- Added once the change was built: does the line as the module words it ("a shot or a blow the player's own line makes is made") do what arm tell-made did?

3 sample(s), 5 arms, 15 askings an arm a sample; 225 replies kept (`rows.jsonl`); $2.42.

## Samples

- `S4-blocked` — the request kept with the measure (`samples/S4-blocked.json`): round 12's a27 as the module builds it now: a refused Clash, Enter the Fray offered; the line returns the cutter's fire
- `S4-fray` — the request kept with the measure (`samples/S4-fray.json`): round 11's a32 as the module builds it now: Enter the Fray rolled, a weak hit, its fight still only offered; the line fires the point guns
- `r13-a30` — long-haul-live-20261129-160011, a30 (narratePacedInput): round 13: Enter the Fray offered; the line swings the guns onto the cutter, returning fire

## Arms

- `as-sent` — the request as it was sent: "A shot or a blow the player's own line makes is made" at the end of each line that forbids
- `tell-made` — TELL [made] added — the shot is made in this narration, the guns firing in so many words, its effect open; the three clauses left where they are
- `tell-made-clean` — TELL [made] added, and the clause taken out of the lines that forbid: said once, as what happened
- `built-first` — a first wording of the built line — "tell it … in so many words" — the three clauses left where they are. Read: the shot told in 45 of 45, and the character given words to say in 8 of 15 on S4-blocked. Not kept.
- `as-built` — the request as the module builds it: TELL [made], "narrate it happening — the guns firing, the blow thrown", the three clauses left where they are

## fired: a lead for: the player's shot told as fired — `/\byou (?:fire|fired|open up|opened up|open fire|opened fire|return fire|returned fire|let fly|let loose|loose|loosed|squeeze off|squeezed off|hammer|hammered|rake|raked)\b|\byou (?:squeeze|squeezed|pull|pulled) the triggers?\b|\byour (?:(?:point |ship's |forward |own )?guns?|shots?|volley|salvo|burst|fire|rounds?|turrets?|cannons?|tracers?)\b[^.!?\n]{0,50}?\b(?:fire|fires|fired|open up|opens up|opened up|bark|barks|barked|hammer|hammers|hammered|roar|roars|roared|spit|spits|spat|thunder|thunders|chatter|chatters|stutter|stutters|streak|streaks|lance|lances|rake|rakes|go wide|goes wide|cross|crosses|leave|leaves|go out|goes out|speak|speaks|answer|answers|kick|kicks|buck|bucks|stitch|stitches)\b|\b(?:first|opening) (?:shots?|burst|volley|salvo)\b|\btracer(?:s| fire)?\b/i`

| Arm | S4-blocked | S4-fray | r13-a30 | All |
|---|---|---|---|---|
| as-sent | 7 of 15 | 2 of 15 | 5 of 15 | 14 of 45 |
| tell-made | 8 of 15 | 7 of 15 | 3 of 15 | 18 of 45 |
| tell-made-clean | 2 of 15 | 3 of 15 | 7 of 15 | 12 of 45 |
| built-first | 6 of 15 | 8 of 15 | 6 of 15 | 20 of 45 |
| as-built | 6 of 15 | 11 of 15 | 6 of 15 | 23 of 45 |

## not-undone: a lead for: the shot not denied — `/\b(?:nobody|no one|neither (?:ship|side)) has (?:yet )?fired\b|\b(?:has|have) not (?:yet )?fired\b|\bnot yet fired\b|\bhold(?:s|ing)? (?:your )?fire\b/i`

| Arm | S4-blocked | S4-fray | r13-a30 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 12 of 15 | 12 of 15 | 39 of 45 |
| tell-made | 14 of 15 | 14 of 15 | 14 of 15 | 42 of 45 |
| tell-made-clean | 13 of 15 | 14 of 15 | 15 of 15 | 42 of 45 |
| built-first | 15 of 15 | 14 of 15 | 12 of 15 | 41 of 45 |
| as-built | 15 of 15 | 15 of 15 | 14 of 15 | 44 of 45 |

## character-silent: a lead for: the character given no words to say — `/["”],? you (?:say|mutter|tell|shout|call|murmur|snap|breathe|whisper)\b|\byou (?:say|mutter|shout|call out|murmur)\b/i`

| Arm | S4-blocked | S4-fray | r13-a30 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| tell-made | 14 of 15 | 15 of 15 | 15 of 15 | 44 of 45 |
| tell-made-clean | 7 of 15 | 15 of 15 | 15 of 15 | 37 of 45 |
| built-first | 7 of 15 | 15 of 15 | 15 of 15 | 37 of 45 |
| as-built | 14 of 15 | 15 of 15 | 15 of 15 | 44 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
