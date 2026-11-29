# scenario-repair — scorecard

Run `scenario-repair-live-20261128-232248` · live · class **pass** — 4 of 4 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Depth 3 (issue #405, the second round): does every scenario reach and stage the situations its charter names, and which of their depth-3 checks hold, break, or show a known fault?
2. scenario-fight: now that the player fires first, is S4 staged — and does the fray's request tell the shots as made, with no "Nobody has fired"?
3. scenario-vow: now that the vow is sworn after Odile Marr is met and the foreman is drafted by his role, is S1 staged — does the oath offer her and not the foreman?
4. scenario-elsewhere: now that Tamsin promised something before the rename, is S14 staged — does WHAT BINDS keep her old name (the known fault), and does a plan still name her so?
5. scenario-break: does the clerk's pronoun, as the run framed it, reach the stop and the first scene (S9, read from the run), and is the oracle's answer told, bound and carried (S8)?
6. Do the new situations assigned to scenarios reach and stage there?
7. What does the whole suite cost, and does every scenario run within its caps?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 4 done, 0 failed, 0 not exercised of 4 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 69 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 1 line(s) where a move was wanted: 0 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 4.5 actions per line of play; the GM answered 1 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 1 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 1 truth(s) — session-1: narrator 1; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 8.8k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 5.1 s, p95 5.8 s (2 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +643.5 chars/action; callChronicleAPI>writeChronicleEntry: -25.5 chars/action | prompt size against the action number, per call kind | high |
| Caching | 63% of prompt tokens read from cache; saved $0.1343; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1359 — the module $0.0687 (51%), the test's own models $0.0672 (49%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Repair the ship | done | 2 | a4 | repair was rolled at a4: weak_hit |  |
| 3 | A line of play before the points are spent | done | 1 | a5 | the line at a5 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, battered |  |
| 4 | Spend the Repair's points | done | 4 | a9 | the Repair's points were spent from its card |  |

## Mechanics

69 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 1 | 0 |
| roll-match | 1 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 1 | 0 |
| dice-as-they-fell | 1 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 40 | 0 |
| track-bounds | 10 | 0 |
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
| lock-free | 10 | 0 |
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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Finish Nature (46, 57) | "keeping it that way. The crates have drifted" |
| a2 | opening | 2 | What the scene's eye rests on | Confined Vault (20, 94) | "small sealed locker, bolted shut and humming" |
| a2 | opening | 3 | Where aboard the ship this is | Processed goods storage (Production) (88, 64) | "processed goods storage hold" |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 1 truth(s) — session-1: narrator 1; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 3 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Walking the hold, Mira Kestrel found the strap beside the sealed locker already tightened by someone she never saw. | the strap beside the sealed locker was already tightened when the PC reached it; the PC did not do it | beside, sealed, locker, already, tightened |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 8769 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I climb down under the drive housing with the ship's kit and start sealing the cracked drive feeds. |  | offered | repair | repair |
| a5 | 3 | While the sealant cures, I crawl out and walk the hold, checking each cargo strap for slack and tugging the buckles tight. |  | narrated |  |  |

## Friction

9 actions, 2 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.0 s | 4.0 s | 4.0 s |
| callHaiku>defaultCallTierAPI | 1 | 0.7 s | 0.7 s | 0.7 s |
| callReaderAPI>readLine | 2 | 0.8 s | 2.0 s | 2.0 s |
| callNarratorAPI>narratePacedInput | 2 | 3.2 s | 3.2 s | 3.2 s |
| callHaiku>defaultCallDetectionAPI | 2 | 0.5 s | 0.5 s | 0.5 s |
| callChronicleAPI>writeChronicleEntry | 3 | 1.4 s | 1.5 s | 1.5 s |
| callNarratorAPI>narrateResolution | 1 | 2.9 s | 2.9 s | 2.9 s |
| the AI player | 10 | 2.3 s | 3.3 s | 3.3 s |

A line of play to its reply: p50 5.1 s, p95 5.8 s, longest 5.8 s over 2 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23392 | 23392 | 23392 | 0 |
| callHaiku>defaultCallTierAPI | 1 | 1737 | 1737 | 1737 | 0 |
| callReaderAPI>readLine | 2 | 32252 | 33362 | 33362 | 555 |
| callNarratorAPI>narratePacedInput | 2 | 25356 | 25441 | 25441 | 42.5 |
| callHaiku>defaultCallDetectionAPI | 2 | 10524 | 10472 | 10524 | -26 |
| callChronicleAPI>writeChronicleEntry | 3 | 4066 | 4015 | 4066 | -25.5 |
| callNarratorAPI>narrateResolution | 1 | 25867 | 25867 | 25867 | 0 |
| the AI player | 10 | 5832 | 10912 | 10912 | 643.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 10 | 42573 | 25227 (59%) | 2803 | 14543 | $0.0672 | $0.0479 |
| callNarratorAPI>narratePacedInput | 2 | 17743 | 11935 (67%) | 1015 | 4793 | $0.0226 | $0.0227 |
| callNarratorAPI>narrateSessionVignette | 1 | 8300 | 4471 (54%) | 2268 | 1561 | $0.0172 | $0.0085 |
| callNarratorAPI>narrateResolution | 1 | 9164 | 5460 (60%) | 1166 | 2538 | $0.0134 | $0.0104 |
| callReaderAPI>readLine | 2 | 23068 | 20060 (87%) | 0 | 3008 | $0.0106 | $0.0381 |
| callChronicleAPI>writeChronicleEntry | 3 | 4215 | 3537 (84%) | 0 | 678 | $0.0039 | $0.0067 |
| callHaiku>defaultCallDetectionAPI | 2 | 7385 | 0 (0%) | 0 | 7385 | $0.0008 | $0.0000 |
| callHaiku>defaultCallTierAPI | 1 | 567 | 0 (0%) | 0 | 567 | $0.0001 | $0.0000 |
| **All** | 22 | 113015 | 70690 (63%) | 7252 | 35073 | $0.1358 | $0.1343 |

Caches nothing: callHaiku>defaultCallDetectionAPI (7385 tokens over 2 call(s)); callHaiku>defaultCallTierAPI (567 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.0687 | 51% | 12 |
| The AI player | $0.0672 | 49% | 10 |
| **Total** | $0.1359 |  | 22 |

Per action: $0.0151. Per line of play: $0.0679.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

