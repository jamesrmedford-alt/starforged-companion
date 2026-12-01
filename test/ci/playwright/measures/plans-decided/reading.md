# plans-decided, read by hand (2026-12-01)

The report's rates are a word rule's. These are from each reply's fact block, parsed, and the decided plans' Truths read (`rows.jsonl`); the decision rests on them.

**The questions read for (issue #410 D5, PLANS-DECIDED-APART):** issue #404 told a plan decided under DECIDE NOW to agree with the truths already decided. Is the sentence doing anything? It can act only where a plan is decided, so: is a plan that DECIDE NOW lists decided at all? And where it is, does a plan decided with the sentence agree with the vow's plan more often than one decided without it?

The plan DECIDE NOW lists is decided in the reply's fact block:

| Arm | r12-a5 (a person's agenda) | r13-a5 (a person's agenda) | r13-a28 (a threat) | All |
|---|---|---|---|---|
| as-sent | 3 of 15 | 0 of 15 | 1 of 15 | 4 of 45 |
| without-agree | 4 of 15 | 1 of 15 | 0 of 15 | 5 of 45 |
| as-built — a last paragraph naming the listed plan | 15 of 15 | 15 of 15 | 15 of 15 | 45 of 45 |

A second answer to the vow's question — the broker decided as the one who sells the schedules, where the vow's plan has someone else:

| Arm | r12-a5 | r13-a5 | r13-a28 | All |
|---|---|---|---|---|
| note (the paragraph, the agree sentence in) | 0 of 15 | 0 of 15 | 0 of 15 | 0 of 45 |
| note-without-agree | 2 of 15 | 0 of 15 | 0 of 15 | 2 of 45 |

## What it shows

1. **As sent, the plan is not decided.** Four replies in forty-five. Round 13 listed its broker's agenda under DECIDE NOW in 33 requests and a threat in 41, and decided neither. The list is in the system prompt; the request ends on its own block and the reply answers that.
2. **One paragraph at the end of the request decides it, every time** — the one issue #410's D3 gave a who-vow's first milestone, less its words about who is behind the vow. As built it names only the ids DECIDE NOW lists, and no reply decided anything else.
3. **Name a plan DECIDE NOW does not list, and it is answered anyway.** The `note` arm named two more ids for round 12 and round 13's a28, plans that stood only under ALREADY PLANNED. Replies decided them too (12 and 14 of 15), and marked plans the same as one another in 5 and 15 of 15 — a broker's agenda "the same as" a raider skiff. That arm was a mistake in the measure, kept because it shows why the paragraph is built from the list and nothing wider.
4. **The agree sentence has a small lean, on one sample.** With every reply deciding, the broker was made a second seller of the schedules in 2 of 45 without the sentence and 0 of 45 with it. The sentence stays; that is not much to keep it on.
5. **Built:** `narratorPrompt.js` `decideNowIds` and `decidesPlanNote`, last in a paced line's, a move's and a round's request.

## Limits

- Three samples from two rounds of one campaign; two of them a broker's agenda.
- "A second answer" was read for one question — who sells the schedules — by a word rule over the decided Truths, each hit then read. A plan that disagrees with the vow's some other way was not looked for.
- The agree sentence was compared on the `note` arms, which named more ids than the built paragraph does.
- No code asks again for a listed plan the reply leaves undecided; a who-vow's plan has that (whoPlanNamingAsk).
