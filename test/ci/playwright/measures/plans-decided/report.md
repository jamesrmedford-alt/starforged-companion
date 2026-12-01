# Measure: plans-decided

- DECIDE NOW tells a plan decided here to agree with the truths already decided — the same answer, by the same name. With and without that sentence (arm without-agree), does a plan decided in the reply answer the vow's question differently from the vow's own plan?
- Is the plan decided at all? DECIDE NOW is in the system prompt; measures/who-vow-first-milestone found a move's narration decided a who-vow's plan in 12 of 45 askings until the request's last paragraph said so. Does the same paragraph, for any plan DECIDE NOW lists, get it decided (arm note)?
- As sent, a plan under DECIDE NOW was decided in so few replies that the agree sentence had nothing to act on. With the closing paragraph every reply decides: there, does a plan decided with the sentence agree with the truths already decided more often than one decided without it (arm note-without-agree)?

3 sample(s), 5 arms, 15 askings an arm a sample; 225 replies kept (`rows.jsonl`); $3.55.

## Samples

- `r12-a5` — long-haul-live-20261128-234159, a5 (narratePacedInput): round 12: a line at Tamsin's stall; DECIDE NOW asks for her agenda and the raiders' campaign, the vow's plan decided two beats before (the quartermaster and the Spire Priest)
- `r13-a5` — long-haul-live-20261129-160011, a5 (narratePacedInput): round 13: the same beat; DECIDE NOW asks for her agenda, the vow's plan decided at the oath (Captain Oren Vashti)
- `r13-a28` — long-haul-live-20261129-160011, a28 (narrateResolution): round 13: the arrival at Bleakhold Station; DECIDE NOW asks for three plans — two threats and her agenda

## Arms

- `as-sent` — the request as it was sent: the agree sentence under DECIDE NOW, nothing of a decision in the user message
- `without-agree` — the agree sentence taken out of DECIDE NOW
- `note` — the request as sent, and a last paragraph: this narration also decides the plan(s) DECIDE NOW lists, by id
- `note-without-agree` — the closing paragraph, with the agree sentence taken out of DECIDE NOW: the sentence asked with and without where a plan is in fact decided
- `as-built` — the closing paragraph as the module writes it (narratorPrompt.js decidesPlanNote with decideNowIds): only the ids DECIDE NOW lists. The note arm named, for rounds 12's a5 and 13's a28, plans that stood under ALREADY PLANNED too

## block: the reply ends in a fact block — `/\{/`

| Arm | r12-a5 | r13-a5 | r13-a28 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without-agree | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| note | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| note-without-agree | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| as-built | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## plan-decided: a lead for: the fact block decides a plan — a truth under "plans" — `/"plans"\s*:\s*\[\s*\{[\s\S]*?"truth"\s*:\s*"[^"]{12,}/`

| Arm | r12-a5 | r13-a5 | r13-a28 | All |
|---|---|---|---|---|
| as-sent | 3 of 15 | 0 of 15 | 1 of 15 | 4 of 45 |
| without-agree | 4 of 15 | 1 of 15 | 0 of 15 | 5 of 45 |
| note | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| note-without-agree | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| as-built | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
