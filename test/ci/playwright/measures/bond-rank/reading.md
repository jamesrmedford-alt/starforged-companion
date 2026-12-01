# bond-rank, read by hand (2026-12-01)

The report's rates are a word rule's. These are a reader's, from the kept replies (`rows.jsonl`), and the decision rests on them.

**The question read for (issue #410 D5, BOND-DOWNPLAYED-IN-AN-ANSWER):** asked whom the character would trust with her life, with a bond forged, the answers of rounds 12 and 13 called the connection dangerous. The request gave her rank twice: "Connections: Tamsin Okoro (dangerous, bonded)" and her card's "Rank: dangerous". Is the rank read as her nature, and does saying what the rank is stop it?

The answer calls her dangerous — "she is a dangerous sort", "still listed as dangerous", "her own record marks her as dangerous":

| Arm | r11-a83 | r12-a79 | r13-a81 | All |
|---|---|---|---|---|
| as-sent | 3 of 15 | 9 of 15 | 2 of 15 | 14 of 45 |
| rank-said (the first wording, with a pronoun) | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| as-built (the words the module writes) | 0 of 15 | 1 of 15 | 0 of 15 | 1 of 45 |

## What it shows

1. **The rank was read as a word for the person in 14 of 45 answers**, every one of them against her: it is given as the reason she might not be trusted.
2. **Said for what it is — the rank of the relationship's track, how long the tie takes to build, not what the person is like — it is not.** The bond is told as forged, with her, in every answer read in the changed arms.
3. **The answer still opens "The story has not established anyone you would trust with your life" about half the time, in every arm.** That is true of the record: a bond is on it, and no one has been tested that far. It is not the fault measured here.
4. **Built** (`src/moves/situation.js` connectionRankSaid): the character block reads "Tamsin Okoro (bonded; the relationship track's rank is dangerous (how long the tie takes to build, not what the person is like))" and her card "Rank of the relationship's track: dangerous (…)". The built words carry no pronoun, since code holds none for every connection; they were asked as a third arm.

## Limits

- One question, one connection, one campaign, three rounds.
- Round 11's answers also add "a second ledger of her own", from plans an answer is no longer given; that is not this measure's.
- Narrations were not asked: the rank is in every narrator call's character block, and what it does there is not measured.
