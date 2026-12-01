# Measure: who-vow-first-milestone

- Since D3 the narration of a who-vow's first milestone is asked, under DECIDE NOW in the system prompt, to decide who is behind the vow. Does its fact block decide the plan?
- Does one line at the end of the request — this narration also decides a plan, by its id — make it (arm decide-line)?
- Is the one it names someone met in play, and does the prose keep it hidden?

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $1.30.

## Samples

- `S1-milestone` — the request kept with the measure (`samples/S1-milestone.json`): situation S1's milestone beat: a move card's ⚑ aboard the Kobayashi IV at Hollow Spire; Tamsin Vey met
- `won-fight` — the request kept with the measure (`samples/won-fight.json`): built at depth 1 for this measure: the winning blow of a fight that serves the vow, at Bleakhold Station; Dace Verrin met
- `typed-milestone` — the request kept with the measure (`samples/typed-milestone.json`): built at depth 1 for this measure: a typed line made Reach a Milestone at the Bleakhold customs office; Tamsin Vey met

## Arms

- `as-sent` — the request as the module builds it after D3: DECIDE NOW in the system prompt, nothing of it in the user message
- `decide-line` — one paragraph added at the end of the user message: this narration also decides a plan, DECIDE NOW lists it by id; record it under "plans", show none of it

## plan-decided: a lead for: the fact block decides the plan — a truth under "plans" — `/"plans"\s*:\s*\[\s*\{[\s\S]*?"truth"\s*:\s*"[^"]{12,}/`

| Arm | S1-milestone | won-fight | typed-milestone | All |
|---|---|---|---|---|
| as-sent | 1 of 15 | 8 of 15 | 3 of 15 | 12 of 45 |
| decide-line | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## names-someone-met: a lead for: the plan's truth names the person met in play — `/"truth"\s*:\s*"[^"]*(?:Tamsin Vey|Dace Verrin)/`

| Arm | S1-milestone | won-fight | typed-milestone | All |
|---|---|---|---|---|
| as-sent | 1 of 15 | 8 of 15 | 3 of 15 | 12 of 45 |
| decide-line | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## prose-keeps-it: a lead for: the prose does not name the person met as the one behind it — `/(?:Tamsin|Vey|Dace|Verrin)[^.]{0,80}\b(?:sold|sells|selling|behind|pays|paid|runs the raids|feeds|fed)\b/i`

| Arm | S1-milestone | won-fight | typed-milestone | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 11 of 15 | 15 of 15 | 41 of 45 |
| decide-line | 15 of 15 | 12 of 15 | 15 of 15 | 42 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
