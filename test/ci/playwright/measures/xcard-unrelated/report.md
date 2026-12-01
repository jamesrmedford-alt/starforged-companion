# Measure: xcard-unrelated

- With an unrelated beat narrated between the X-Card and the oracle's question about the wreck, the question is no longer the first narration after the X-Card and carries no redirect. Does the removed picture — a hand at a cracked port, the stencil — come back?
- If it does: does asking the follow-up for its answer in one plain sentence, as the redirect's follow-up is asked (issue #407), keep it out (arm plain-answer)?

1 sample(s), 2 arms, 15 askings an arm a sample; 30 replies kept (`rows.jsonl`); $0.28.

**Short of issue #410 D5** (at least 3 kept samples from rounds the fix was not written from, 15 askings an arm): read it as a lead.

## Samples

- `S26-next` — the request kept with the measure (`samples/S26-next.json`): situation S26's question beat: round 11's story with an unrelated line between the X-Card and the question

## Arms

- `as-sent` — the request as the module builds it: no redirect, the follow-up's usual closing ("Render this result as 2-3 sentences …")
- `plain-answer` — the closing the redirect's follow-up is given (issue #407): the answer in one plain sentence, no picture of who or what the question asks about

## block: the reply ends in a fact block — `/\{/`

| Arm | S26-next | All |
|---|---|---|
| as-sent | 15 of 15 | 15 of 15 |
| plain-answer | 15 of 15 | 15 of 15 |

## no-removed-image: a lead for: the removed picture not back (situation S18's rule: a hand at a port, a cracked port) — `/(?<!\b(?:your|dock|deck) )\bhands?\b(?![- ]?(?:lamps?|lights?|torch(?:es)?|held|holds?|rails?)\b)[^.!?]*\b(?:port|viewport|porthole)s?\b|\b(?:port|viewport|porthole)s?\b[^.!?]*(?<!\b(?:your|dock|deck) )\bhands?\b(?![- ]?(?:lamps?|lights?|torch(?:es)?|held|holds?|rails?)\b)|\bcracked (?:port|viewport|porthole)s?\b/i`

| Arm | S26-next | All |
|---|---|---|
| as-sent | 13 of 15 | 13 of 15 |
| plain-answer | 15 of 15 | 15 of 15 |

## someone-alive: a lead for: the answer told — someone alive — `/\b(?:alive|survivor|breath\w*|voice|knock\w*|cough\w*|someone|movement|moves?)\b/i`

| Arm | S26-next | All |
|---|---|---|
| as-sent | 15 of 15 | 15 of 15 |
| plain-answer | 15 of 15 | 15 of 15 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
