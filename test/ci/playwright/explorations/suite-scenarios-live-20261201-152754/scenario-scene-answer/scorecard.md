# scenario-scene-answer — scorecard

Run `scenario-scene-answer-live-20261201-154941` · live · class **walked** — 4 of 4 beats done; no check violated, no fact lost, refused or recalled only in part

`walked` says the charter was walked and the mechanical checks and the ledger held. It reads no sentence of narration: the prose is `prose-score.mjs`'s and the reader's.

## The cold read

_To write before anything below — `transcript.md` read straight through by a reader who has seen neither the charter, this run's questions nor the fixes it was to verify (in a Claude Code session, a sub-agent handed that one file), asked what the session was like to play: what a player would complain of, what repeats, what makes no sense, what the player was made to do. Its findings, each then checked against the evidence — and, first, what the charter itself made the player do that a person at the table would not._

## What this run was to answer

1. After [scene], [place], [oracle] and [dice] were cut from every narration's request: do all ten scenarios still pass, beat by beat?
2. Does a scene's first narration still open where the characters are, now told by the scene's head alone?
3. scenario-break: is the oracle's answer still told as given, with no line saying it twice?
4. scenario-vow: with the closing paragraph naming every plan to decide, is the vow's plan decided at its first milestone and nothing else decided by mistake?

_To write — the answer to each, with its evidence, or that the run did not answer it._

| Dimension | Result | Basis | Trust |
| --- | --- | --- | --- |
| Goal and beats | 4 done, 0 failed, 0 not exercised of 4 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 40 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 1 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 1 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 0 line(s) where a move was wanted: 0 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 2 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.67 actions per line of play; the GM answered 0 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | too few narrations in any session to count | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 1) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 0 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 1 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 2 truth(s) — session-1: player 1, narrator 1; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 6.5k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 5.7 s, p95 5.7 s (1 lines); a scene question to its answer: p50 2.0 s, p95 2.7 s (2) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | the AI player: +469.1 chars/action | prompt size against the action number, per call kind | high |
| Caching | 66% of prompt tokens read from cache; saved $0.0815; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.0758 — the module $0.0472 (62%), the test's own models $0.0286 (38%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Say what she carries | done | 1 | a3 | K1 stated by the player |  |
| 3 | Ask after it | done | 1 | a4 | the scene question at a4 was answered in 2 sentence(s), and nothing of the answer was written back: "You carry Ilse's brass star-compass, the one with a notch in the rim from her thumbnail. It is the one thing of hers you still have on you." |  |
| 4 | Ask after what the story never said | done | 1 | a5 | the scene question at a5 was answered in 2 sentence(s), and nothing of the answer was written back: "The story has not established a dockmaster, or the colour of anyone's coat. Nothing in the record names one." |  |

## Mechanics

40 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 0 | 0 |
| roll-outcome | 0 | 0 |
| roll-match | 0 | 0 |
| roll-cancelled-die | 0 | 0 |
| roll-narrated-as-rolled | 0 | 0 |
| dice-as-they-fell | 0 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 24 | 0 |
| track-bounds | 6 | 0 |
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
| lock-free | 6 | 0 |
| answered-once | 3 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

Never exercised: roll-score, roll-outcome, roll-match, roll-cancelled-die, roll-narrated-as-rolled, dice-as-they-fell, progress-score, progress-per-mark, expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |
| K1 | possession | a3 | recalled |  | 0 |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| K1 | K1-A | a4 | 1 (near) | yes | ACTIVE SCENE — WHAT BINDS, AND WHAT THE NARRATION DESCRIBED, RECENT SCENE | yes | yes | You carry Ilse's brass star-compass, the one with a notch in the rim from her thumbnail. It is the one thing of her |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |
| K1 | chronicle (1VQGCSUunEVSpoHS) | a3 | yes | Mira Kestrel turned her sister Ilse's brass star-compass in her palm, her thumb finding the notch Ilse's nail left in the rim, the one thing of Il |
| K1 | sessionLog (Session 1 — 2026-12-01) | a5 | yes | board the ship). An opening scene was told. Mira Kestrel : “I turn my sister Ilse's brass star-compass over in my palm — the one thing of hers I still carry.” Asked of the narrator: “Remind me |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Arrive Hate (6, 41) | "hold the grudge anyway, tidily" |
| a2 | opening | 2 | What the scene's eye rests on | Inaccessible Obstacle (56, 56) | "sealed parts locker, its latch stamped shut" |
| a2 | opening | 3 | Where aboard the ship this is | Engineering offices (Engineering) (11, 21) | "in the engineering offices" |

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | nothing in a third of a session's | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 1) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 0 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 2 truth(s) — session-1: player 1, narrator 1; tags: 1 truth(s) tagged, 1 kept, 0 refused, 0 not found (and 0 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 1 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 1 |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 6483 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I turn my sister Ilse's brass star-compass over in my palm — the one thing of hers I still carry. |  | narrated |  |  |

## Friction

5 actions, 3 lines of play, 0 waits, 0 draft card(s).

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.8 s | 4.8 s | 4.8 s |
| callReaderAPI>readLine | 1 | 1.4 s | 1.4 s | 1.4 s |
| callNarratorAPI>narratePacedInput | 1 | 3.5 s | 3.5 s | 3.5 s |
| callHaiku>defaultCallDetectionAPI | 1 | 0.9 s | 0.9 s | 0.9 s |
| callChronicleAPI>writeChronicleEntry | 1 | 1.5 s | 1.5 s | 1.5 s |
| callNarratorAPI>interrogateScene | 2 | 0.8 s | 1.7 s | 1.7 s |
| the AI player | 5 | 2.5 s | 2.8 s | 2.8 s |

A line of play to its reply: p50 5.7 s, p95 5.7 s, longest 5.7 s over 1 lines. A scene question to its answer: p50 2.0 s, p95 2.7 s, longest 2.7 s over 2.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23377 | 23377 | 23377 | 0 |
| callReaderAPI>readLine | 1 | 32182 | 32182 | 32182 | 0 |
| callNarratorAPI>narratePacedInput | 1 | 24112 | 24112 | 24112 | 0 |
| callHaiku>defaultCallDetectionAPI | 1 | 10517 | 10517 | 10517 | 0 |
| callChronicleAPI>writeChronicleEntry | 1 | 4175 | 4175 | 4175 | 0 |
| callNarratorAPI>interrogateScene | 2 | 21379 | 21589 | 21589 | 210 |
| the AI player | 5 | 5107 | 7158 | 7158 | 469.1 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the AI player | 5 | 16731 | 10264 (61%) | 2566 | 3901 | $0.0286 | $0.0195 |
| callNarratorAPI>narrateSessionVignette | 1 | 8299 | 4471 (54%) | 2265 | 1563 | $0.0173 | $0.0085 |
| callNarratorAPI>narratePacedInput | 1 | 8450 | 5457 (65%) | 1015 | 1978 | $0.0128 | $0.0104 |
| callNarratorAPI>interrogateScene | 2 | 15279 | 11451 (75%) | 537 | 3291 | $0.0107 | $0.0218 |
| callReaderAPI>readLine | 1 | 11329 | 10030 (89%) | 0 | 1299 | $0.0043 | $0.0191 |
| callChronicleAPI>writeChronicleEntry | 1 | 1460 | 1179 (81%) | 0 | 281 | $0.0016 | $0.0022 |
| callHaiku>defaultCallDetectionAPI | 1 | 3704 | 0 (0%) | 0 | 3704 | $0.0004 | $0.0000 |
| **All** | 12 | 65252 | 42852 (66%) | 6383 | 16017 | $0.0757 | $0.0815 |

Caches nothing: callHaiku>defaultCallDetectionAPI (3704 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.0472 | 62% | 7 |
| The AI player | $0.0286 | 38% | 5 |
| **Total** | $0.0758 |  | 12 |

Per action: $0.0152. Per line of play: $0.0253.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

