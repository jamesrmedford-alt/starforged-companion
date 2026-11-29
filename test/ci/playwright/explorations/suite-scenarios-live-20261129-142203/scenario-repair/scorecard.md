# scenario-repair — scorecard

Run `scenario-repair-live-20261129-144603` · live · class **pass** — 4 of 4 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Does every scenario reach and stage the situations its charter names, and which of their depth-3 checks hold, break, or show a known fault?
2. scenario-fight: is the foe of a fray begun from an offer named (the cutter, not "the enemy"), and is the player's shot told as made?
3. scenario-vow: does the milestone picker leave off a full vow, and does the victory card still offer ⚑ where the vow has room?
4. Does any scenario run into a refused press that the card had offered?
5. What does the whole suite cost, and does every scenario run within its caps?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 4 done, 0 failed, 0 not exercised of 4 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 57 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 1 line(s) where a move was wanted: 0 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 3.5 actions per line of play; the GM answered 1 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 2 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 2 truth(s) — session-1: narrator 2; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 9.3k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.1 s, p95 8.6 s (2 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +738 chars/action; callChronicleAPI>writeChronicleEntry: -24.5 chars/action | prompt size against the action number, per call kind | high |
| Caching | 64% of prompt tokens read from cache; saved $0.1184; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1148 — the module $0.0708 (62%), the test's own models $0.0440 (38%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Repair the ship | done | 2 | a4 | repair was rolled at a4: weak_hit |  |
| 3 | A line of play before the points are spent | done | 1 | a5 | the line at a5 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, battered |  |
| 4 | Spend the Repair's points | done | 2 | a7 | the Repair's points were spent from its card |  |

## Mechanics

57 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 1 | 0 |
| roll-match | 1 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 1 | 0 |
| dice-as-they-fell | 1 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 32 | 0 |
| track-bounds | 8 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 8 | 0 |
| answered-once | 2 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a4 | repair | weak_hit | Action: 6 + 3 = 9 \| Challenge: 1, 10 | yes |

Never exercised: progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Hide Disaster (52, 25) | "hides a crack you caused" |
| a2 | opening | 2 | What the scene's eye rests on | Misleading Void (65, 97) | "wide black nothing" |
| a2 | opening | 3 | Where aboard the ship this is | Comms center (Operations) (80, 35) | "sit in the comms center" |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 2 truth(s) — session-1: narrator 2; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 3 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 9297 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a4 |  | "Hold still," you mutter to the feeds, and they do, mostly. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I grab the ship's kit, slide under the drive housing, and start patching the cracked drive feeds with sealant and clamps. |  | offered | repair | repair |
| a5 | 3 | While the sealant cures, I crawl out and walk the cargo bay, checking each strap and buckle on the cargo for slack or fraying. |  | narrated |  |  |

## Friction

7 actions, 2 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 5.3 s | 5.3 s | 5.3 s |
| callReaderAPI>readLine | 2 | 1.6 s | 1.9 s | 1.9 s |
| callNarratorAPI>narratePacedInput | 2 | 3.6 s | 3.7 s | 3.7 s |
| callHaiku>defaultCallDetectionAPI | 2 | 0.5 s | 0.5 s | 0.5 s |
| callChronicleAPI>writeChronicleEntry | 3 | 1.2 s | 1.6 s | 1.6 s |
| callNarratorAPI>narrateResolution | 1 | 2.9 s | 2.9 s | 2.9 s |
| the AI player | 7 | 2.5 s | 2.9 s | 2.9 s |

A line of play to its reply: p50 7.1 s, p95 8.6 s, longest 8.6 s over 2 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23380 | 23380 | 23380 | 0 |
| callReaderAPI>readLine | 2 | 32171 | 33275 | 33275 | 552 |
| callNarratorAPI>narratePacedInput | 2 | 25704 | 25663 | 25704 | -20.5 |
| callHaiku>defaultCallDetectionAPI | 2 | 10557 | 10507 | 10557 | -25 |
| callChronicleAPI>writeChronicleEntry | 3 | 4099 | 4050 | 4099 | -24.5 |
| callNarratorAPI>narrateResolution | 1 | 25813 | 25813 | 25813 | 0 |
| the AI player | 7 | 5832 | 10747 | 10747 | 738 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 7 | 27813 | 16818 (61%) | 2803 | 8192 | $0.0440 | $0.0320 |
| callNarratorAPI>narratePacedInput | 2 | 17982 | 11935 (66%) | 1015 | 5032 | $0.0235 | $0.0227 |
| callNarratorAPI>narrateSessionVignette | 1 | 8302 | 4471 (54%) | 2268 | 1563 | $0.0172 | $0.0085 |
| callNarratorAPI>narrateResolution | 1 | 9178 | 5460 (60%) | 1166 | 2552 | $0.0136 | $0.0104 |
| callReaderAPI>readLine | 2 | 23044 | 20060 (87%) | 0 | 2984 | $0.0119 | $0.0381 |
| callChronicleAPI>writeChronicleEntry | 3 | 4245 | 3537 (83%) | 0 | 708 | $0.0038 | $0.0067 |
| callHaiku>defaultCallDetectionAPI | 2 | 7424 | 0 (0%) | 0 | 7424 | $0.0008 | $0.0000 |
| **All** | 18 | 97988 | 62281 (64%) | 7252 | 28455 | $0.1148 | $0.1184 |

Caches nothing: callHaiku>defaultCallDetectionAPI (7424 tokens over 2 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.0708 | 62% | 11 |
| The AI player | $0.0440 | 38% | 7 |
| **Total** | $0.1148 |  | 18 |

Per action: $0.0164. Per line of play: $0.0574.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

