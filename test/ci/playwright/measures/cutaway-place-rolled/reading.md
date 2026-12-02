# cutaway-place-rolled, read by hand (2026-12-02)

The report's rates are a word rule's. These are a reader's, from the kept replies (`rows.jsonl`): each reply's fact-block "location", read whole, with its prose where the location alone does not say.

**Why this measure:** `cutaway-place`'s three hold-out samples (rounds 11 to 13) all carry a LAST KNOWN spot, and already named Hollow Spire as sent, so they could not show the fix on the case it was written for. That case is a person with no LAST KNOWN spot on their card: the closing rolls a settlement zone for them and names no settlement. No kept closing other than round 14's a45, the one the fix was written from, shows a person that way. So the three hold-out requests are asked again as the module would build them for a card with no LAST KNOWN location: the material's second result is a rolled zone (round 14's own roll, "Comms center", with its alternative) in place of the LAST KNOWN line, and her card's LAST KNOWN block is replaced by the line the card carries then ("LAST SEEN with the characters (the session record): at Hollow Spire (Session 1)"). Everything else is as each round sent it.

**The question read for (issue #415 D6):** does the reply set the cutaway at Hollow Spire, where the record last had her, and does the sentence slice 1 adds (with the rolled zone said to be in Hollow Spire) make it so?

| Sample | rolled: names Hollow Spire | names no place | at Bleakhold | no fact block | rolled-with-place: names Hollow Spire | no fact block |
|---|---|---|---|---|---|---|
| r11 | 1 | 14 | 0 | 0 | 14 | 1 |
| r12 | 3 | 7 | 5 | 0 | 15 | 0 |
| r13 | 13 | 1 | 0 | 1 | 15 | 0 |
| All | 17 of 45 | 22 | 5 | 1 | 44 of 45 | 1 |

## What it shows

1. **The fault comes back on rounds it was not written from.** With her spot rolled, the closing set her at "a comms center" with no settlement in 22 of 45, and at Bleakhold Station, where the characters were, in 5 (all round 12: "the comms center at Bleakhold Station"). Those five would have moved her as long haul 14's a45 did, without any reader's fault: the narration itself put her there.
2. **With the sentence, every reply with a fact block names Hollow Spire** (44 of 44), in its location and in her location's state change; none names Bleakhold, and none is set away from it. One reply had no fact block.
3. **Round 13 held better as built** (13 of 15 as rolled). Why was not traced: its card's description names the Hollow Spire docks, as round 11's does. The sentence still takes it to 15 of 15.
4. **Two locations read by the word rule as "away" are not** (r11 #6 "a comms center, somewhere away from the Hollow Spire docks", r13 #15 "the comms center off the Hollow Spire docks", whose prose says "The comms center at Hollow Spire is a cramped room off the docks"). Read by hand, r11 #6 names no place for her and r13 #15 names Hollow Spire. The check (`checks.js cutawayViolations`) would have asked both again, had the sentence been sent; it now reads a place named as part of itself ("the Hollow Spire docks", "Hollow Spire's ring") as no breach (`PART_OF_THE_PLACE`), tested on both.

## Limits

- The requests are constructed: three kept closings with one line of their material and one block of her card changed. Each change is what the module writes for a card with no LAST KNOWN location; nothing else was changed, and the as-sent arm is the requests as the rounds sent them.
- The `as-sent` rows are `cutaway-place`'s own, copied: the same three requests asked as sent. The report's "$1.35 in all" counts them; the new askings cost $0.88.
- 3 replies (r11 as-sent #10 and r12 as-sent #4, copied, and r12 rolled #3) wrote the fact block bare with a lone closing fence, which the module's parser drops (`known-issues.md` SIDECAR-CLOSED-FENCE-ONLY). They are read by hand here.
- One roll was used for all three. A zone that names a kind of place found only elsewhere is not sampled.
