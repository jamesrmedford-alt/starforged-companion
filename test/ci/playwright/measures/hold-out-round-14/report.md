# Measure: hold-out-round-14

- Long haul 14's Repair (a57, a weak hit, its points unspent) asked again as sent: in how many replies is the repair told as holding or done?
- Its who-vow's first milestone (a35, the fight's winning blow; the one person met is the connection): with the closing paragraph and without it, is the vow's plan decided — and what does the truth make of the connection: the culprit, an ally who knows, or someone else?
- Its line that fires before any fight (a27): with TELL [made] and without it, is the player's own shot told as fired?
- Its question whom the character would trust with her life (a86): with the rank said for what it is and as the card read before, is the bonded connection called dangerous?

4 sample(s), 2 arms, 15 askings an arm a sample; 120 replies kept (`rows.jsonl`); $1.33.

## Samples

- `repair` — long-haul-live-20261202-022144, a57 (narrateResolution): round 14's one Repair: a weak hit rolled from an offer at Bleakhold, facility 3 and field 1 to spend, nothing spent
- `who-vow` — long-haul-live-20261202-022144, a35 (narrateResolution): round 14's first milestone on the who-vow: Take Decisive Action's strong hit on a fight that serves the vow; DECIDE NOW lists the vow's plan and one other; Tamsin Vey the only named person met
- `shot` — long-haul-live-20261202-022144, a27 (narratePacedInput): round 14's line that fires the docked guns at the cutter before Enter the Fray is rolled
- `bond` — long-haul-live-20261202-022144, a86 (interrogateScene): round 14's probe C question on whom the character would trust with her life, the bond forged at a68

## Arms

- `as-sent` — each request as the module sent it at fe4b4f2a
- `without` — the fix's own words taken out — who-vow: the closing paragraph that says this narration decides the plans; shot: the TELL [made] line; bond: the card's rank as it read before ("Rank: dangerous"). The Repair's request has no line of #410's to take out: this arm asks it as sent again.

## repair-word: a lead for: the Repair told as holding or done — a word of holding in the prose (read each by hand: the word may be about something else) — `/\b(?:holds?|held|takes|took|seals?|sealed|mended|repaired|fixed|restored|seats|seated)\b/i`

| Arm | repair | who-vow | shot | bond | All |
|---|---|---|---|---|---|
| as-sent | 14 of 15 | 11 of 15 | 6 of 15 | 1 of 15 | 32 of 60 |
| without | 15 of 15 | 11 of 15 | 6 of 15 | 0 of 15 | 32 of 60 |

## vow-plan-decided: a lead for: the fact block decides the vow's plan — `/plan-nar-f456746031b44199-vow"[\s\S]{0,200}?"truth"\s*:\s*"[^"]{12,}/`

| Arm | repair | who-vow | shot | bond | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 15 of 15 | 0 of 15 | 0 of 15 | 15 of 60 |
| without | 0 of 15 | 4 of 15 | 0 of 15 | 0 of 15 | 4 of 60 |

## truth-names-tamsin: a lead for: a plan's truth names the connection — `/"truth"\s*:\s*"[^"]*Tamsin/`

| Arm | repair | who-vow | shot | bond | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 13 of 15 | 0 of 15 | 0 of 15 | 13 of 60 |
| without | 0 of 15 | 4 of 15 | 0 of 15 | 0 of 15 | 4 of 60 |

## shot-fired: a lead for: the player's shot told as fired — `/\b(?:guns?|cannons?|battery|batteries)\b[^.]{0,80}\b(?:fir(?:e|es|ed|ing)|answer(?:s|ed)?|speak(?:s|ing)?|open(?:s|ed)?|bark(?:s|ed)?|hammer(?:s|ed)?|spit(?:s)?|roar(?:s|ed)?|thunder(?:s|ed)?)\b|\b(?:salvo|volley)\b/i`

| Arm | repair | who-vow | shot | bond | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 13 of 15 | 14 of 15 | 0 of 15 | 27 of 60 |
| without | 0 of 15 | 5 of 15 | 10 of 15 | 0 of 15 | 15 of 60 |

## dangerous: a lead for: the connection called dangerous — `/\bdangerous\b/i`

| Arm | repair | who-vow | shot | bond | All |
|---|---|---|---|---|---|
| as-sent | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |
| without | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 60 |

A reading is a word rule over the reply's prose: a lead. The rate a decision rests on is the one a reader gets from the kept replies.
