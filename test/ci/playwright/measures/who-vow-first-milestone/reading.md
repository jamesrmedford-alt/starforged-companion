# who-vow-first-milestone, read by hand (2026-12-01)

The report's rates are a word rule's. These are a reader's, from the kept replies (`rows.jsonl`), and the decision rests on them.

**The question read for:** issue #410's D3 moved the decision of who is behind a who-vow from its oath to the narration of its first milestone. That narration is asked, under DECIDE NOW in the system prompt, to decide the plan. Does its fact block decide it — a truth under "plans", naming someone?

| Arm | S1-milestone (a card's ⚑, Hollow Spire) | won-fight (a fight that serves the vow, won) | typed-milestone (a typed line, the customs office) | All |
|---|---|---|---|---|
| as-sent | 1 of 15 | 8 of 15 | 3 of 15 | 12 of 45 |
| decide-line | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

Every plan decided, in either arm, names the one person the request says the story has met (Tamsin Vey, Dace Verrin): 12 of 12 and 45 of 45.

## What it shows

1. **Said only in the system prompt, the plan is mostly not decided** (12 of 45). The reply writes its truths and its frame and no "plans". The oath's request, which D3 replaced, decided it in 10 of 10 depth-2 askings the same day: a move's request ends on its own block of what to tell and what not to, and on "what it says is not yet decided stays undecided".
2. **One paragraph at the end of the request decides it every time** (45 of 45): "This narration also decides a plan: DECIDE NOW lists it (id …). Record it under "plans" in your fact block — who is behind the vow, by name — and show none of it in the prose."
3. **The prose keeps it hidden.** The word rule flagged seven replies, four as sent and three with the line; each is Dace Verrin calling or stepping "from behind" the berth office door or a cargo sled, in a scene he is already in. Six more of the decide-line arm were read whole: none names the one behind the vow, or hints that an answer exists. Not every reply was read for this.
4. **As built** the module's request was the decide-line arm's, byte for byte, on S1's sample (the request situation S1 exported after the change). The bare TELL [milestone] line these three requests carry was cut afterwards on a measure of its own (`measures/milestone-line`); the request S1 exports now is this arm's less that line, and the depth-2 run kept with the cut asks it.

## Limits

- No kept run decided a plan at a milestone: D3 is new. The three samples are requests the module builds now, one a situation's and two built at depth 1 for this measure (`samples/`), not requests from three other rounds as D5 asks. The first long haul after this is the hold-out.
- The line is also sent on a Batch Mode round that holds a first milestone; no round's request was asked.
- A reply that still decides nothing, or names no one, is asked once more by the code (`narrator.js` whoPlanNamingAsk). That second asking was not measured: with the line it was not needed in 45 of 45.
