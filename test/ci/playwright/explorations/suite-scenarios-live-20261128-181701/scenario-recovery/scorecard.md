# scenario-recovery — scorecard

Run `scenario-recovery-live-20261128-183124` · live · class **pass** — 3 of 3 beats done; no check violated, no fact lost or refused

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. Depth 3 (issue #405): does every scenario reach the situations its charter names, and which of their depth-3 checks hold?
2. scenario-journey: is a weak hit's cost left to the player, and is what the dice decided filed at a cost, never clean?
3. scenario-elsewhere: after the GM's rename and the journey, does the comm line's request say where Tamsin is, name her as Tamsin Okoro, and bind nothing under Tamsin Vey?
4. scenario-vow: is the @scene answer given no hidden plan, and is the vow's answer told and bound when it is fulfilled?
5. scenario-break: is the oracle's answer told to its follow-up and bound as the dice's, and are it and the clerk's pronoun carried into session 2's opening? Is the narration's colour shown back to the next beat?
6. scenario-fight: is the fight's end filed as won, and does a miss's harm reach the sheet?
7. scenario-repair: is the Repair's weak hit told as work begun, with nothing mended on record before its points are spent?
8. Do the two new scenarios run within their caps, and what does the whole suite cost?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 3 done, 0 failed, 0 not exercised of 3 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 52 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 2 line(s) where a move was wanted: 0 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered, 1 rightly narrated with nothing to recover; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 3 actions per line of play; the GM answered 1 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 0 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 3 truth(s) — session-1: player 2, dice 1; tags: 2 truth(s) tagged, 2 kept, 0 refused, 0 not found (and 5 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 10.5k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.2 s, p95 13.1 s (2 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +607.7 chars/action; callNarratorAPI>narratePacedInput: +505.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 64% of prompt tokens read from cache; saved $0.1245; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1176 — the module $0.0812 (69%), the test's own models $0.0364 (31%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Heal a wound | done | 3 | a5 | heal came up strong_hit at a4 |  |
| 3 | At full health: nothing to heal, nothing offered | done | 1 | a6 | the line at a6 was narrated with nothing of Heal offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |

## Mechanics

52 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 1 | 0 |
| roll-match | 1 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 1 | 0 |
| dice-as-they-fell | 1 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 28 | 0 |
| track-bounds | 7 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 1 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 7 | 0 |
| answered-once | 2 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a4 | heal | strong_hit | Action: 6 + 1 = 7 \| Challenge: 1, 2 | yes |

Never exercised: progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Reject Warning (75, 96) | "tapping it away twice and, when it comes back, a third time" |
| a2 | opening | 2 | What the scene's eye rests on | Alien System (5, 85) | "a star chart of a system nobody has named" |
| a2 | opening | 3 | Where aboard the ship this is | Lounge (Operations) (71, 65) | "You settle into the lounge" |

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
| Facts by provenance; tags refused | 3 truth(s) — session-1: player 2, dice 1; tags: 2 truth(s) tagged, 2 kept, 0 refused, 0 not found (and 5 state value(s) tagged) | — |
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
| at the end ((after)) | Session 1 | 10473 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I open the ship's medkit, clean the deep gash in my forearm, and stitch and dress it carefully. |  | offered | heal | heal |
| a6 | 3 | I peel back the dressing and go over the healed arm once more with the medkit, checking the seam and pressing along it to be sure it holds. |  | narrated — right: nothing to recover (health full) |  | heal |

## Friction

6 actions, 2 lines of play, 0 waits, 0 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 1 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.1 s | 4.1 s | 4.1 s |
| callHaiku>defaultCallTierAPI | 1 | 0.4 s | 0.4 s | 0.4 s |
| callReaderAPI>readLine | 2 | 1.3 s | 1.5 s | 1.5 s |
| callNarratorAPI>narratePacedInput | 3 | 3.3 s | 4.8 s | 4.8 s |
| callHaiku>defaultCallDetectionAPI | 2 | 0.6 s | 1.0 s | 1.0 s |
| callChronicleAPI>writeChronicleEntry | 3 | 0.8 s | 0.9 s | 0.9 s |
| callNarratorAPI>narrateResolution | 1 | 3.4 s | 3.4 s | 3.4 s |
| the AI player | 6 | 2.3 s | 5.7 s | 5.7 s |

A line of play to its reply: p50 7.2 s, p95 13.1 s, longest 13.1 s over 2 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23371 | 23371 | 23371 | 0 |
| callHaiku>defaultCallTierAPI | 1 | 1790 | 1790 | 1790 | 0 |
| callReaderAPI>readLine | 2 | 32100 | 33338 | 33338 | 412.7 |
| callNarratorAPI>narratePacedInput | 3 | 25350 | 27323 | 27323 | 505.3 |
| callHaiku>defaultCallDetectionAPI | 2 | 10470 | 10582 | 10582 | 37.3 |
| callChronicleAPI>writeChronicleEntry | 3 | 4129 | 4125 | 4150 | -2.9 |
| callNarratorAPI>narrateResolution | 1 | 25619 | 25619 | 25619 | 0 |
| the AI player | 6 | 5623 | 8558 | 8673 | 607.7 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 6 | 22423 | 13590 (61%) | 2718 | 6115 | $0.0364 | $0.0258 |
| callNarratorAPI>narratePacedInput | 3 | 27764 | 18422 (66%) | 1015 | 8327 | $0.0336 | $0.0350 |
| callNarratorAPI>narrateSessionVignette | 1 | 8304 | 4471 (54%) | 2272 | 1561 | $0.0173 | $0.0085 |
| callNarratorAPI>narrateResolution | 1 | 9108 | 5464 (60%) | 1166 | 2478 | $0.0150 | $0.0104 |
| callReaderAPI>readLine | 2 | 23043 | 20060 (87%) | 0 | 2983 | $0.0105 | $0.0381 |
| callChronicleAPI>writeChronicleEntry | 3 | 4325 | 3537 (82%) | 0 | 788 | $0.0039 | $0.0067 |
| callHaiku>defaultCallDetectionAPI | 2 | 7396 | 0 (0%) | 0 | 7396 | $0.0008 | $0.0000 |
| callHaiku>defaultCallTierAPI | 1 | 595 | 0 (0%) | 0 | 595 | $0.0001 | $0.0000 |
| **All** | 19 | 102958 | 65544 (64%) | 7171 | 30243 | $0.1176 | $0.1245 |

Caches nothing: callHaiku>defaultCallDetectionAPI (7396 tokens over 2 call(s)); callHaiku>defaultCallTierAPI (595 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.0812 | 69% | 13 |
| The AI player | $0.0364 | 31% | 6 |
| **Total** | $0.1176 |  | 19 |

Per action: $0.0196. Per line of play: $0.0588.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

