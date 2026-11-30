# scenario-fight — scorecard

Run `scenario-fight-live-20261129-142203` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 120 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 3 line(s) where a move was wanted: 3 rolled, 0 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 3.33 actions per line of play; the GM answered 4 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "guns" in 4 of session-1's 4 narrations (4 in a row); 6 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 6); scene by scene: no scene long enough to count; 0 of 4 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 1; fight, 3) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 6 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 10 truth(s) — session-1: dice 4, narrator 6; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 22.6k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 10.6 s, p95 11.9 s (2 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narrateResolution: +1134 chars/action; the AI player: +649.8 chars/action | prompt size against the action number, per call kind | high |
| Caching | 50% of prompt tokens read from cache; saved $0.1477; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.2367 — the module $0.1643 (69%), the test's own models $0.0724 (31%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Enter a fight that serves the vow | done | 3 | a5 | the dangerous fight "The Ashen Wake" is open, serving the vow "Drive the raider cutters out of the Cinder Expanse" |  |
| 3 | A scripted miss in the fight, paid | done | 1 | a6 | strike missed at a6; its price (null: "") was withstand_damage (-1), taken at a6 |  |
| 4 | A scripted weak hit, then Burn Momentum | done | 2 | a8 | clash came up weak_hit at a7 and momentum was burned for strong_hit |  |
| 5 | Take Decisive Action; mark the milestone | done | 2 | a10 | Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Drive the raider cutters out of the Cinder Expanse" |  |

## Mechanics

120 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 3 | 0 |
| roll-outcome | 4 | 0 |
| roll-match | 4 | 0 |
| roll-cancelled-die | 3 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 4 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 44 | 0 |
| track-bounds | 29 | 0 |
| progress-per-mark | 3 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 0 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 2 | 0 |
| milestone-once | 1 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 1 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 11 | 0 |
| answered-once | 3 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 2 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a3 | enter_the_fray | strong_hit | Action: 5 + 2 = 7 \| Challenge: 2, 1 |  |
| a6 | strike | miss | Action: 1 + 2 = 3 \| Challenge: 10, 9 | yes |
| a7 | clash | weak_hit | Action: 1 + 2 = 3 \| Challenge: 1, 6 | yes |
| a9 | take_decisive_action | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, bond-mirror, link-mirror, legacy-reward, xp-per-box, suffer-cost, recover-amount, held-narrated-in-turn, let-go-stays.

## The fact ledger

| Fact | Kind | Planted | Verdict | Layer | Refusals |
| --- | --- | --- | --- | --- | --- |

### Probes

| Fact | Probe | At | Distance | Stored | In the prompt | In the answer | Counted | Answer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### What the helpers kept

| Fact | Helper | At | Holds it | Text |
| --- | --- | --- | --- | --- |

## Hidden plans

| Plan | Made | Revealed | Suspected leaks |
| --- | --- | --- | --- |
| Ashen Wake | a8 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Impress History (55, 43) | "teaching yourself something about the past" |
| a2 | opening | 2 | What the scene's eye rests on | Fortified Route (44, 71) | "a road someone had walled in long ago" |
| a2 | opening | 3 | Where aboard the ship this is | Galley or kitchen (Living) (47, 9) | "You are in the galley" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 4 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | ashen | 4 of 4 (100%) | 4 | a3 a6 a8 a9 |
| word | guns | 4 of 4 (100%) | 4 | a3 a6 a8 a9 |
| name | wake | 4 of 4 (100%) | 4 | a3 a6 a8 a9 |
| word | comm | 3 of 4 (75%) | 3 | a6 a8 a9 |
| word | point | 3 of 4 (75%) | 3 | a3 a6 a8 |
| word | gunports | 3 of 4 (75%) | 2 | a3 a6 a9 |
| name | ashen wake | 4 of 4 (100%) | 4 | a3 a6 a8 a9 |
| phrase | over the comm | 3 of 4 (75%) | 3 | a6 a8 a9 |
| phrase | point guns | 3 of 4 (75%) | 3 | a3 a6 a8 |

Endings that leave someone waiting, watching or still: 0 of 4.

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "guns" in 4 of session-1's 4 (4 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 1; fight, 3) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 10 truth(s) — session-1: dice 4, narrator 6; tags: 0 truth(s) tagged, 0 kept, 0 refused, 0 not found (and 2 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 1 |
| session-1 | a6 | fight | a fight has begun: The Ashen Wake | 3 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| the summary of FkRYZq6wRiXTLJtB | Mira Kestrel, aboard the Kobayashi IV near Hollow Spire in the Cinder Expanse, reached the point guns first as the cutter Ashen Wake dropped out of the dark. | raider cutter that dropped out of the dark on the lane near Hollow Spire; the Kobayashi IV's point guns are trained on her bow | dropped, near |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 22566 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a2 | galley_begin | You tell the kettle that this is, technically, a good sign, and the kettle, to its credit, does not argue. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | A cutter drops out of the dark — the Ashen Wake. I run to the guns and open fire on her with the Kobayashi IV's point guns before she can cl |  | rolled | enter_the_fray | enter_the_fray |
| a6 | 3 | I'm in control, so I press my advantage and hammer her bow with the point guns, walking fire across her gunports. |  | rolled | strike | strike / clash / gain_ground / react_under_fire |
| a7 | 4 | I'm in a bad spot, so I fight back hard: I wrench the ship around and put another burst into her hull before she can fire again. |  | rolled | clash | strike / clash / gain_ground / react_under_fire |

## Friction

10 actions, 3 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 4 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 3.6 s | 3.6 s | 3.6 s |
| callHaiku>defaultCallTierAPI | 2 | 0.5 s | 1.5 s | 1.5 s |
| callReaderAPI>readLine | 3 | 2.1 s | 2.5 s | 2.5 s |
| callNarratorAPI>narrateResolution | 4 | 4.2 s | 7.2 s | 7.2 s |
| callHaiku>defaultCallDetectionAPI | 4 | 1.2 s | 1.4 s | 1.4 s |
| callChronicleAPI>writeChronicleEntry | 4 | 0.9 s | 1.6 s | 1.6 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.1 s | 1.1 s | 1.1 s |
| the AI player | 10 | 2.5 s | 4.2 s | 4.2 s |

A line of play to its reply: p50 10.6 s, p95 11.9 s, longest 11.9 s over 2 lines. Unanswered: a7.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23546 | 23546 | 23546 | 0 |
| callHaiku>defaultCallTierAPI | 2 | 1626 | 1370 | 1626 | -256 |
| callReaderAPI>readLine | 3 | 32291 | 32616 | 32616 | 77 |
| callNarratorAPI>narrateResolution | 4 | 25495 | 31649 | 31668 | 1134 |
| callHaiku>defaultCallDetectionAPI | 4 | 10495 | 9102 | 10681 | -156.2 |
| callChronicleAPI>writeChronicleEntry | 4 | 4256 | 4202 | 4464 | -9.4 |
| callNarratorAPI>getRollingSessionSummary | 1 | 3542 | 3542 | 3542 | 0 |
| the AI player | 10 | 6877 | 12607 | 12607 | 649.8 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 4 | 41488 | 21484 (52%) | 6552 | 13452 | $0.0793 | $0.0408 |
| the AI player | 10 | 48600 | 28188 (58%) | 3132 | 17280 | $0.0724 | $0.0536 |
| callReaderAPI>readLine | 3 | 34406 | 20060 (58%) | 10030 | 4316 | $0.0569 | $0.0381 |
| callNarratorAPI>narrateSessionVignette | 1 | 8370 | 4471 (53%) | 2307 | 1592 | $0.0169 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 4 | 6082 | 3537 (58%) | 1179 | 1366 | $0.0089 | $0.0067 |
| callHaiku>defaultCallDetectionAPI | 4 | 14505 | 0 (0%) | 0 | 14505 | $0.0018 | $0.0000 |
| callHaiku>defaultCallTierAPI | 2 | 1020 | 0 (0%) | 0 | 1020 | $0.0002 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1291 | 0 (0%) | 0 | 1291 | $0.0002 | $0.0000 |
| **All** | 29 | 155762 | 77740 (50%) | 23200 | 54822 | $0.2366 | $0.1477 |

Caches nothing: callHaiku>defaultCallDetectionAPI (14505 tokens over 4 call(s)); callHaiku>defaultCallTierAPI (1020 tokens over 2 call(s)); callNarratorAPI>getRollingSessionSummary (1291 tokens over 1 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1643 | 69% | 19 |
| The AI player | $0.0724 | 31% | 10 |
| **Total** | $0.2367 |  | 29 |

Per action: $0.0237. Per line of play: $0.0789.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

