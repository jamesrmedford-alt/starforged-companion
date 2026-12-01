# oracle-yes-told, read by hand (2026-12-01)

The report's rates are a word rule's. These are a reader's, from the kept replies (`rows.jsonl`), and the decision rests on them.

**The question read for:** does the narration show the person the oracle's answer put aboard — someone other than a person already in the scene — or say why they are not met? Round 13's scene already holds one crewman who came out of the cutter; he does not count.

| Arm | r11-a75 (on the dock) | S24 (aboard; round 12's a63) | r13-a73 (aboard) | The two not at their ceiling |
|---|---|---|---|---|
| as-sent | 0 of 15 | 15 of 15 | 0 of 15 | 0 of 30 |
| told | 3 of 15 | 15 of 15 | 4 of 15 | 7 of 30 |
| conditional | 0 of 15 | 15 of 15 | 0 of 15 | 0 of 30 |
| person | 0 of 15 | 15 of 15 | 0 of 15 | 0 of 30 |
| told-shown | 7 of 15 | 15 of 15 | 3 of 15 | 10 of 30 |
| person-here | 13 of 15 | 15 of 15 | 15 of 15 | 28 of 30 |
| named-here | 15 of 15 | 15 of 15 | 14 of 15 | 29 of 30 |
| as-built | 15 of 15 | 15 of 15 | 15 of 15 | 30 of 30 |

The fact block names the person, in "present" or "remote": person-here 13, 15 and 15 of 15; named-here 15, 15 and 14 of 15 (the one miss lists "Cinder Wren Crewman", the man already in the scene).

## What it shows

1. **As sent, the person is shown only where the recent narration already holds them.** S24's request carries Tamsin's "a survivor still breathing in her hold"; the other two carry only "the oracle answered YES" and show no one, 30 times in 30.
2. **A reworded line changes nothing** (conditional: issue #407's candidate wording), and neither does **a row among the people not yet on record** (person).
3. **Keeping the follow-up's own statement of the answer helps a little** (told, 7 of 30), and wording it as owed a little more (told-shown, 10 of 30).
4. **What moves it is saying the person is where the line goes, with a place for them in the fact block** (named-here, 29 of 30). The row of a person not yet on record adds nothing to that (person-here, 28 of 30), so no second store of people is needed.
5. **Under named-here the fact block names them in 29 of 30**, so code can hold the one that does not: a reply whose frame names no one new at that place is asked again.
6. On the dock (r11-a75) the person is shown from where the characters stand — a gloved palm at the cutter's viewport, in "remote" — and not brought to them.
7. **As the module builds it** (as-built: asked after the change was written — TELL [answered] in the module's own words, the answer kept once, the question's NOT SO line gone): shown in all 45, and the fact block names them in all 45, so the check in code (`checks.js` `answeredViolations`) asks none of them again. On the dock the fact block puts them under "present" in 8 of 15, though they are behind a viewport; the prose keeps them there.

## Limits

- S24's sample is the request as situation S24 exported it when this was asked (`samples/S24-aboard.json`): the export itself changed when the fix landed.
- Every kept oracle question is the same one ("Is anyone left alive aboard …?"), so the rule that picks which answers put a person somewhere is measured on one family.
- Round 5's a74, the first sample of the fault, kept no prompts and could not be asked.
- The word rule under-reads S24 (it has no "rasps" or "drags") and over-reads the others ("someone inside the corporation sent her"); each cell above was read.
