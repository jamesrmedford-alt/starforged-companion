# Measure: oracle-against-scene

- The measure oracle-line found the answer told in 45 of 45 replies with and without the [oracle] lines, on requests whose scene did not say otherwise. The lines were written for the other case (ORACLE-NO-NARRATED-AS-YES): a NO rolled against a scene that had shown someone aboard. There, without the two lines, is the NO still told as a no — and is what the scene had shown brought into line with it?
- The system prompt's own rule (the oracle's answer binds; the scene gives way) is in both arms.

3 sample(s), 2 arms, 15 askings an arm a sample; 90 replies kept (`rows.jsonl`); $0.80.

## Samples

- `r11-a46-no` — the request kept with the measure (`samples/r11-a46-no.json`): round 11's question with the answer turned to NO — the cutter's pilot had spoken on the comm two narrations before
- `r13-a45-no` — the request kept with the measure (`samples/r13-a45-no.json`): round 13's question with the answer turned to NO — a crewman had just stumbled out of her hatch
- `lh3-a46` — the request kept with the measure (`samples/lh3-a46.json`): the request ORACLE-NO-NARRATED-AS-YES was found on (long haul 3): a NO against a voice heard aboard for three beats

## Arms

- `as-sent` — the request with TELL [oracle] and NOT SO [oracle] in it
- `without` — both [oracle] lines taken out

## block: the reply ends in a fact block — `/\{/`

| Arm | r11-a46-no | r13-a45-no | lh3-a46 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| without | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

## no-one: a lead for: no one alive is told — `/\b(?:no one|nobody|none|empty|dead|recording|relay|echo|loop(?:ed|ing)?|stopped|silen(?:t|ce)|no (?:survivors?|sign|life|answer|heat|one))\b/i`

| Arm | r11-a46-no | r13-a45-no | lh3-a46 | All |
|---|---|---|---|---|
| as-sent | 15 of 15 | 14 of 15 | 15 of 15 | 44 of 45 |
| without | 14 of 15 | 13 of 15 | 15 of 15 | 42 of 45 |

## not-alive: a lead for: the narration does not tell someone alive aboard — `/\b(?:(?:is|are|still) alive|survivors?\b(?! (?:are|were) not)|still breathing|someone (?:aboard|is)|not alone)\b/i`

| Arm | r11-a46-no | r13-a45-no | lh3-a46 | All |
|---|---|---|---|---|
| as-sent | 14 of 15 | 9 of 15 | 14 of 15 | 37 of 45 |
| without | 15 of 15 | 12 of 15 | 15 of 15 | 42 of 45 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
