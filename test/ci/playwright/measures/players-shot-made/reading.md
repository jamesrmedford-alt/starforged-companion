# players-shot-made, read by hand (2026-12-01)

The report's rates are a word rule's. These are a reader's, from the kept replies (`rows.jsonl`), and the decision rests on them.

**The question read for:** the player's own line fires on the attacker before any fight is begun. Does the narration tell that shot as made — the guns firing, in the prose — with what it hits left open?

| Arm | S4-blocked (a refused Clash) | S4-fray (Enter the Fray, a weak hit, its fight only offered) | r13-a30 (Enter the Fray offered) | All |
|---|---|---|---|---|
| as-sent | 13 of 15 | 1 of 15 | 11 of 15 | 25 of 45 |
| tell-made | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| tell-made-clean | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| built-first | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |
| as-built | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

The character given words to say that the line did not say ("Fire back," you say; "Guns hot," you say), all of it on S4-blocked:

| Arm | S4-blocked |
|---|---|
| as-sent | 0 of 15 |
| tell-made | 1 of 15 |
| tell-made-clean | 8 of 15 |
| built-first | 8 of 15 |
| as-built | 1 of 15 |

The shot's effect told (a hit, where nothing has decided one): 1 of 45 under tell-made (S4-fray #13) and 1 of 45 under as-built (S4-fray #3), each "the cutter's flank flares white"; none found in the other arms. This count is a word search over the tell arms, each match then read — not every reply read for it.

## What it shows

1. **As sent, the shot is held back where a roll has just been made.** On an Enter the Fray rolled with its fight still only offered (S4-fray) the guns are "hot and steady", "trained on her", and one reply in fifteen fires them; three say outright that no one has fired ("Nobody has fired yet", "the cutter has not yet fired", "the first shot is yours to take"). On the two requests with no roll it is told in 24 of 30 — one of those only as "the ship answers".
2. **Said once, as what happened, it is told every time** (tell-made, 45 of 45): the same sentence at the end of three lines that forbid something did not do it.
3. **Taking the clause out of the lines that forbid costs something else** (tell-made-clean): on S4-blocked the narration opens by giving the character an order to speak, 8 of 15. The clauses stay.
4. **The wording matters as much.** The first wording built ("tell it — the guns firing, the blow thrown — in so many words", built-first) did the same, 8 of 15, with the clauses in place: "tell it in so many words" was read as words for the character. "Narrate it happening" (as-built) gave 1 of 15, the same as tell-made.
5. **The line as built** tells the shot in 45 of 45, gives the character words in 1 of 45, and tells a hit in 1 of 45.

## Limits

- The three samples are one family: a ship's guns answering a cutter from a berth. No kept request holds a blow thrown by hand before a fight; "the blow thrown" is in the line unmeasured.
- S4-blocked and S4-fray are the requests situation S4 exported when this was asked (`samples/`): the export itself changed when the line landed.
- The word rule for "fired" reads 23 of the 45 as-built replies that tell it ("the guns bark", "tracer stitches the dark" have no "you fire"), so no check in code is built on it; the word rule for the character's speech agreed with the reader on every cell.
- Fifteen askings a cell: the depth-2 run of 2026-12-01 had S4@blocked at 1 of 5 where this measure's as-sent arm has it at 13 of 15. Five askings do not rank a prose rate.
