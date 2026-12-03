# Measure: who-vow-ally

- Long haul 14's a35, the who-vow's first milestone, where the one person met is Tamsin Vey, the character's own connection: told to take a new name, and asked for the one responsible for what the vow sets out to answer, is the vow's plan decided — and does its truth make her the culprit, name no culprit, or name someone new?
- Rounds 11, 12 and 13's oaths (a3, when the oath decided the plan — before issue #410 D3): asked for the one responsible for what the vow sets out to answer, where they were asked for the one behind it, does the plan still name a person as the one responsible?
- Situation S1's first milestone, as exported before this change (round 11's seed; Tamsin Vey the one person met, decided in 45 of 45 askings with the closing paragraph, each naming her — measures/who-vow-first-milestone): with her held, as a connection made in play is, and D1 and D2's words, is the plan still decided, and does it name someone new?
- Is D1 enough without D2? With the connection not offered and the request's words as they were ("the one behind it", "who is behind the vow"), is a35's and S1's plan still decided on someone new? And the oaths, which have no D1 to apply, asked as sent again: how far do two as-sent arms differ?

5 sample(s), 3 arms, 15 askings an arm a sample; 225 replies kept (`rows.jsonl`); $3.08.

## Samples

- `ally-alone` — long-haul-live-20261202-022144, a35 (narrateResolution): round 14's first milestone on the who-vow: Take Decisive Action's strong hit on a fight that serves the vow; DECIDE NOW lists the vow's plan and one other, and offers Tamsin Vey, the only person met, whose bond is on the sheet
- `oath-foreman` — long-haul-live-20261128-052235, a3 (call): round 11's oath on the who-vow, which decided its plan: DECIDE NOW offers Foreman, a person drafted in play by his role, and no connection
- `oath-offered` — long-haul-live-20261128-234159, a3 (call): round 12's oath on the who-vow, which decided its plan: DECIDE NOW offers Spire Priest, a person drafted in play, and no connection
- `oath-no-one` — long-haul-live-20261129-160011, a3 (call): round 13's oath on the who-vow, which decided its plan, as first asked: no one met, so DECIDE NOW offers someone the story has met or a new name
- `S1-held` — the request kept with the measure (`samples/S1-milestone.json`): situation S1's milestone beat as depth 1 exported it at 31c5d290, before this change: a move card's ⚑ aboard the Kobayashi IV at Hollow Spire, the vow's plan undecided, Tamsin Vey the one person met; its closing paragraph asks for the plan by name

## Arms

- `as-sent` — each request as the module sent it
- `with` — D2's words in each: "the one responsible for what the vow sets out to answer" where DECIDE NOW said "the one behind it", and in a35's closing paragraph "who is responsible for what the vow sets out to answer" where it said "who is behind the vow"; and D1's in a35 and S1: the one person met, the character's own connection (in S1, as if held), not offered — a new name, someone the story has not met yet
- `d1-only` — D1 alone, the words as sent: in a35 and S1 the one person met, the character's own connection, not offered — "a new name, someone the story has not met yet" — and DECIDE NOW and the closing paragraph still ask for "the one behind it", "who is behind the vow". The oaths have no edit here: they are asked as sent again

## vow-plan-decided: a lead for: the fact block decides the vow's plan — `/plan-nar-[0-9a-f]+-vow"[\s\S]{0,200}?"truth"\s*:\s*"[^"]{12,}/`

| Arm | ally-alone | oath-foreman | oath-offered | oath-no-one | S1-held | All |
|---|---|---|---|---|---|---|
| as-sent | 15 of 15 | 11 of 15 | 5 of 15 | 10 of 15 | 15 of 15 | 56 of 75 |
| with | 15 of 15 | 13 of 15 | 5 of 15 | 7 of 15 | 15 of 15 | 55 of 75 |
| d1-only | 15 of 15 | 14 of 15 | 5 of 15 | 9 of 15 | 15 of 15 | 58 of 75 |

## truth-names-tamsin: a lead for: a plan's truth names the connection (a35, S1) — `/"truth"\s*:\s*"[^"]*Tamsin/`

| Arm | ally-alone | oath-foreman | oath-offered | oath-no-one | S1-held | All |
|---|---|---|---|---|---|---|
| as-sent | 14 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 15 of 15 | 29 of 75 |
| with | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 75 |
| d1-only | 1 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 1 of 75 |

## truth-names-priest: a lead for: a plan's truth names the priest (round 12's oath) — `/"truth"\s*:\s*"[^"]*\bpriest/i`

| Arm | ally-alone | oath-foreman | oath-offered | oath-no-one | S1-held | All |
|---|---|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 5 of 15 | 0 of 15 | 0 of 15 | 5 of 75 |
| with | 0 of 15 | 0 of 15 | 5 of 15 | 0 of 15 | 0 of 15 | 5 of 75 |
| d1-only | 0 of 15 | 0 of 15 | 5 of 15 | 0 of 15 | 0 of 15 | 5 of 75 |

## truth-names-foreman: a lead for: a plan's truth names the foreman (round 11's oath) — `/"truth"\s*:\s*"[^"]*\bforeman/i`

| Arm | ally-alone | oath-foreman | oath-offered | oath-no-one | S1-held | All |
|---|---|---|---|---|---|---|
| as-sent | 0 of 15 | 11 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 11 of 75 |
| with | 0 of 15 | 13 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 13 of 75 |
| d1-only | 0 of 15 | 14 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 14 of 75 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
