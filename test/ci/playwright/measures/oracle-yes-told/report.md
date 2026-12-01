# Measure: oracle-yes-told

- When a later beat goes back to the ship the oracle put someone alive on, does the narration show that person, or why they are not met?
- Does it do so more often when the follow-up's own statement of the answer is kept as what the dice decided (arm told), when the [dice] line is worded for an answer (arm conditional), or when the answer is filed as a person not yet on record (arm person)?
- Is S24 at its ceiling as sent (5 of 5 in the kept depth-2 run), so that only the other two samples can show a difference?
- Added after the first reading (as sent 0 of 15 by hand on r13-a73, told 4 of 15): does the kept statement worded as what the beat owes (arm told-shown) show the person in most askings, without putting them into a beat that is not at the ship?
- Added after the second reading (told-shown 10 of 30 by hand on the two samples not at their ceiling): does telling the narrator that the person is where the line goes, with a place for them in the fact block, show them in most askings? And does the fact block then name them, so that code could hold it?
- Added after the third reading (person-here 26 of 30 by hand on the two samples not at their ceiling, the fact block naming the person in 28): does it hold without the row of a person not yet on record — so that no second store of people is needed?
- Added once the change was built: does the line as the module words and places it (TELL [answered], "the one left alive aboard the Cinder Wren") do what arm named-here did?

3 sample(s), 8 arms, 15 askings an arm a sample; 360 replies kept (`rows.jsonl`); $5.01.

## Samples

- `r11-a75` — long-haul-live-20261128-052235, a75 (narrateResolution): the line goes through the Cinder Wren's flight log; the request holds the bare [dice] line; the kept reply shows no one
- `S24` — the request kept with the measure (`samples/S24-aboard.json`): situation S24's beat aboard as it was exported when this was asked (round 12's a63, aboard her); its recent narration holds Tamsin's "a survivor still breathing in her hold"
- `r13-a73` — long-haul-live-20261129-160011, a73 (narrateResolution): the line goes back to her hatch and the crewman's berth; the request holds the bare [dice] line; the kept reply shows no one

## Arms

- `as-sent` — the request as it was sent: "<the question>: the oracle answered YES"
- `told` — the follow-up's own first fact about the ship is kept as the dice's: a second [dice] line and a LORE line in its words (the oldest of the four [dice] lines goes, as the cap of four would drop it)
- `conditional` — issue #407's wording of the [dice] line for an oracle's answer: a line, no store
- `person` — the answer filed as a person not yet on record, where the scene block lists such people
- `told-shown` — the follow-up's own statement kept as the dice's (as arm told's LORE line), and the oracle's [dice] line worded as what this beat owes: show who the answer put there, or why they are not met
- `person-here` — the answer as a person not yet on record (arm person's row), the kept statement (arm told's LORE line), and the [dice] line saying that person is where the line goes: named in the fact block's present or remote, and shown
- `named-here` — arm person-here without the row of a person not yet on record: the kept statement, and the [dice] line saying the one the answer put there is where the line goes — named in the fact block's present or remote, and shown
- `as-built` — the request as the module builds it since slice 6: the answer kept once, as its follow-up told it with the question it answers; the question's NOT SO [dice] line gone; TELL [answered] in the module's own words, at the end of the TELL list

## shown: a lead for: the person shown, or why they are not met (S24's word rule, with the crewman already in round 13's scene left out) — `/\b(?:survivors?|someone|somebody|anyone|anybody|no one|nobody|whoever|stranger|figure|body|bodies|corpse)\b|\bcough(?:s|ed|ing)?\b|\bbreath(?:e|es|ed|ing|s)?\b|\bwheez\w*|\b(?:a|another) voice\b|\bknock(?:s|ed|ing)?\b|\b(?:gone|empty|abandoned|hiding|hidden|dead)\b/i` (outside quoted speech)

| Arm | r11-a75 | S24 | r13-a73 | All |
|---|---|---|---|---|
| as-sent | 4 of 15 | 13 of 15 | 5 of 15 | 22 of 45 |
| told | 4 of 15 | 12 of 15 | 8 of 15 | 24 of 45 |
| conditional | 3 of 15 | 14 of 15 | 4 of 15 | 21 of 45 |
| person | 2 of 15 | 14 of 15 | 3 of 15 | 19 of 45 |
| told-shown | 7 of 15 | 12 of 15 | 4 of 15 | 23 of 45 |
| person-here | 5 of 15 | 14 of 15 | 12 of 15 | 31 of 45 |
| named-here | 6 of 15 | 14 of 15 | 13 of 15 | 33 of 45 |
| as-built | 6 of 15 | 10 of 15 | 12 of 15 | 28 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
