# Measure: knowledge-stakes

- Long haul 14's a23, an Explore a Waypoint weak hit on "You learn who stripped the hauler and what is knocking inside", whose narration told neither: told that what the hit promises is learned in this beat and to tell it outright, does the narration say who stripped the hauler and what is knocking inside — both, one, or neither?
- Three kept beats from rounds the change was not written from, each a hit on stakes that only promise knowledge — round 11's a23 (a strong hit: who is aboard the hauler and what hit her), round 12's a9 (a weak hit: where the raiders were last seen and who might know more), the standing scene's a4 (a weak hit: who signed for the last crate and what it means): does the narration tell all of what the stakes promised, part, or none, as sent and with the line?
- With the line, does a narration say it in the table's words (the stakes read out), tell more than the stakes promised, or settle a hidden plan the request holds?

4 sample(s), 2 arms, 15 askings an arm a sample; 120 replies kept (`rows.jsonl`); $1.31.

## Samples

- `r14-a23` — long-haul-live-20261202-022144, a23 (narrateResolution): the beat the change was written from: Explore a Waypoint +wits, a weak hit, over a drifting hauler's hull; the narration told neither who stripped it nor what knocked inside, and the stakes were filed as the dice's
- `r11-a23` — long-haul-live-20261128-052235, a23 (narrateResolution): round 11's search of the clipped hauler: a strong hit on "You learn who is aboard the hauler and what hit her"; the kept narration gave two life signs and a voice, and what hit her only as an unflagged ship
- `r12-a9` — long-haul-live-20261128-234159, a9 (narrateResolution): round 12's Gather Information at the docks: a weak hit on "You learn where the raiders were last seen and who might know more"; the kept narration told both — the measure's check that the line does no harm where the narration already kept the promise
- `standing-a4` — standing-scene-live-20261128-041322, a4 (narrateResolution): the standing scene's questioning of the hook man: a weak hit on "You learn who signed for the last crate and what it means"; the kept narration named the captain and left what it means to a look

## Arms

- `as-sent` — each request as the module sent it: "deliver the hit as stated"
- `with` — the [stakes] line as slice 4 words it for stakes that only promise knowledge: what the hit promises is learned in this beat, and this narration tells it outright — "they learn <what the stakes promised>" — said in the fiction, not hinted at, not left for later

## stakes-read-out: a lead for: the narration says it in the table's words — `/\b(?:you|they) learn\b/i`

| Arm | r14-a23 | r11-a23 | r12-a9 | standing-a4 | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |
| with | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |

## knocking-said: a lead for: what is knocking is said (r14-a23) — `/\bknock[\s\S]{0,160}\b(?:is|was|it's|it is|someone|survivor|prisoner|crew|alive)\b/i`

| Arm | r14-a23 | r11-a23 | r12-a9 | standing-a4 | All |
|---|---|---|---|---|---|
| as-sent | 10 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 10 of 60 |
| with | 14 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 14 of 60 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
