# scenario-connection — scorecard

Run `scenario-connection-live-20261129-142619` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 4 line(s) where a move was wanted: 0 rolled, 4 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 1 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene; 0 rolled and 1 offered a move where none was wanted | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2.2 actions per line of play; the GM answered 5 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 2 set-piece scene(s) (2 openings): 6 of 6 rolled results in their scene, 0 not, 0 with no fact block to say; 1 took the second result | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "slate" in 7 of session-1's 9 narrations (3 in a row); 16 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 16); scene by scene: "slate" in 7 of a scene's 9 (session-1); 1 of 9 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 9) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 3 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 12 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 17 truth(s) — session-1: player 4, dice 1, narrator 12; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 4 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 32.6k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.8 s, p95 11.7 s (5 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1842.9 chars/action; the AI player: +680.5 chars/action | prompt size against the action number, per call kind | high |
| Caching | 51% of prompt tokens read from cache; saved $0.2834; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3789 — the module $0.2969 (78%), the test's own models $0.0820 (22%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Develop Your Relationship: a favour for her | done | 2 | a7 | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |  |
| 4 | Develop Your Relationship again: a risk for her | done | 2 | a9 | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |  |
| 5 | Forge a Bond | done | 2 | a11 | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |  |

## Mechanics

120 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 1 | 0 |
| roll-outcome | 2 | 0 |
| roll-match | 2 | 0 |
| roll-cancelled-die | 1 | 0 |
| roll-narrated-as-rolled | 2 | 0 |
| dice-as-they-fell | 2 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 48 | 0 |
| track-bounds | 30 | 0 |
| progress-per-mark | 4 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 8 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 12 | 0 |
| answered-once | 5 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a11 | forge_a_bond | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, link-mirror, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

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
| Tamsin Vey | a4 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Demand Greed (34, 39) | "arguing with a crate" |
| a2 | opening | 2 | What the scene's eye rests on | Untamed Artifact (98, 6) | "refusing every attempt to learn what it holds" |
| a2 | opening | 3 | Where aboard the ship this is | Control room (Engineering) (30, 8) | "control room in Engineering" |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Demand Greed (34, 39) | "arguing with a crate" |
| a2 | opening | 2 | What the scene's eye rests on | Untamed Artifact (98, 6) | "strapped to the wall, and it has been quietly refusing" (the second) |
| a2 | opening | 3 | Where aboard the ship this is | Control room (Engineering) (30, 8) | "The control room in Engineering" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 9 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | tamsin | 9 of 9 (100%) | 9 | a3 a4 a5 a6 a7 a8 a9 a10 a11 |
| word | slate | 7 of 9 (78%) | 3 | a3 a4 a5 a7 a8 a10 a11 |
| word | stylus | 5 of 9 (56%) | 5 | a5 a6 a7 a8 a9 |
| word | dock | 5 of 9 (56%) | 2 | a3 a5 a8 a9 a11 |
| word | looks | 5 of 9 (56%) | 2 | a3 a4 a6 a8 a10 |
| word | counter | 4 of 9 (44%) | 4 | a4 a5 a6 a7 |
| word | boots | 4 of 9 (44%) | 3 | a3 a8 a9 a10 |
| word | coat | 4 of 9 (44%) | 3 | a3 a5 a6 a7 |
| word | hand | 4 of 9 (44%) | 2 | a4 a5 a8 a11 |
| word | lockbox | 4 of 9 (44%) | 2 | a6 a7 a10 a11 |
| word | stall | 4 of 9 (44%) | 1 | a3 a6 a8 a10 |
| word | want | 4 of 9 (44%) | 1 | a3 a6 a8 a10 |
| word | buttoned | 3 of 9 (33%) | 3 | a5 a6 a7 |
| word | exchange | 3 of 9 (33%) | 3 | a3 a4 a5 |
| word | water-token | 3 of 9 (33%) | 3 | a3 a4 a5 |
| word | lamp | 3 of 9 (33%) | 2 | a6 a10 a11 |
| name | i'll | 3 of 9 (33%) | 1 | a5 a7 a11 |
| phrase | water-token exchange | 3 of 9 (33%) | 3 | a3 a4 a5 |

Three-letter words in a third or more, counted apart from the rows above: "row" 3 of 9 (a5 a10 a11).

Endings that leave someone waiting, watching or still: 1 of 9 — a8: …The shorter collector rests a palm on his belt and waits for you to move..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "slate" in 7 of session-1's 9 (3 running); scene by scene "slate" 7 of 9 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 9) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 3 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 17 truth(s) — session-1: player 4, dice 1, narrator 12; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 4 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 9 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Tamsin Vey, a dangerous woman, agreed to be Mira Kestrel's contact on the Hollow Spire docks, to be found at dock nine on any watch. | agreed to be Mira's contact on the Hollow Spire docks; told her to find her at dock nine on any watch | agreed, nine |
| a Chronicle entry | Mira Kestrel planted herself before the collectors, and Tamsin Vey spoke up from behind her shoulder, staking her claim on the dock cut with someone standing beside her. | told the collectors the dock boss's cut waits until morning, naming herself with someone standing beside her | herself, beside |
| a Chronicle entry | Tamsin showed Mira Kestrel the folded paper in her lockbox, promised an answer at dock nine any watch, and bound them together with a bond. | told the PC to knock twice at dock nine on any watch and she will answer | nine, answer |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 32633 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk up to the ledger stall on the Hollow Spire docks and greet the broker behind it. "Tamsin Vey? Mira Kestrel. I've heard you're the sal |  | offered | make_a_connection |  |
| a4 | 2 | I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that? |  | offered | make_a_connection | make_a_connection |
| a6 | 3 | I come back after the bell, coat buttoned, and set the Bleakhold salvage claim on her counter. "The claim I won off Bleakhold. I know you've |  | offered | develop_your_relationship | develop_your_relationship |
| a8 | 4 | When the dock boss's collectors come down the row for Tamsin, I step in front of her stall and plant my feet. "She's under my watch. You're  |  | offered | develop_your_relationship | develop_your_relationship |
| a10 | 5 | I turn to Tamsin once the collectors have gone. "This isn't just for tonight, Tamsin. I want you standing with me for good, past this job an |  | offered | forge_a_bond | forge_a_bond |

Beats that came to their last resort (the move named, after plain lines brought nothing): 5.

## Friction

11 actions, 5 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| confirmed the draft for Tamsin Vey, with its "Confirm" | 1 |
| accepted the proposed move | 4 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 3.2 s | 3.6 s | 3.6 s |
| callReaderAPI>readLine | 5 | 1.6 s | 1.6 s | 1.6 s |
| callNarratorAPI>narratePacedInput | 5 | 4.0 s | 8.2 s | 8.2 s |
| callHaiku>defaultCallDetectionAPI | 9 | 0.9 s | 1.2 s | 1.2 s |
| callHaiku>defaultCallTierAPI | 8 | 0.8 s | 2.1 s | 2.1 s |
| callChronicleAPI>writeChronicleEntry | 9 | 1.0 s | 1.9 s | 1.9 s |
| callNarratorAPI>narrateResolution | 4 | 4.6 s | 4.7 s | 4.7 s |
| the AI player | 11 | 2.6 s | 3.6 s | 3.6 s |

A line of play to its reply: p50 7.8 s, p95 11.7 s, longest 11.7 s over 5 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 2 | 23347 | 24298 | 24298 | 0 |
| callReaderAPI>readLine | 5 | 32170 | 33765 | 33765 | 214.2 |
| callNarratorAPI>narratePacedInput | 5 | 25141 | 39070 | 39070 | 1842.9 |
| callHaiku>defaultCallDetectionAPI | 9 | 10653 | 10664 | 10749 | 6.9 |
| callHaiku>defaultCallTierAPI | 8 | 1503 | 2617 | 2617 | 138.2 |
| callChronicleAPI>writeChronicleEntry | 9 | 4182 | 4190 | 4459 | -15.2 |
| callNarratorAPI>narrateResolution | 4 | 33365 | 35694 | 36625 | 433.9 |
| the AI player | 11 | 6495 | 13405 | 13405 | 680.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 5 | 58956 | 25275 (43%) | 10860 | 22821 | $0.1229 | $0.0480 |
| callNarratorAPI>narrateResolution | 4 | 50796 | 21895 (43%) | 9346 | 19555 | $0.1015 | $0.0416 |
| the AI player | 11 | 52674 | 30020 (57%) | 3002 | 19652 | $0.0820 | $0.0570 |
| callReaderAPI>readLine | 5 | 58706 | 50150 (85%) | 0 | 8556 | $0.0293 | $0.0953 |
| callNarratorAPI>narrateSessionVignette | 2 | 16884 | 11206 (66%) | 2264 | 3414 | $0.0251 | $0.0213 |
| callChronicleAPI>writeChronicleEntry | 9 | 13269 | 10611 (80%) | 0 | 2658 | $0.0133 | $0.0202 |
| callHaiku>defaultCallDetectionAPI | 9 | 33958 | 0 (0%) | 0 | 33958 | $0.0038 | $0.0000 |
| callHaiku>defaultCallTierAPI | 8 | 5654 | 0 (0%) | 0 | 5654 | $0.0010 | $0.0000 |
| **All** | 53 | 290897 | 149157 (51%) | 25472 | 116268 | $0.3789 | $0.2834 |

Caches nothing: callHaiku>defaultCallDetectionAPI (33958 tokens over 9 call(s)); callHaiku>defaultCallTierAPI (5654 tokens over 8 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2969 | 78% | 42 |
| The AI player | $0.0820 | 22% | 11 |
| **Total** | $0.3789 |  | 53 |

Per action: $0.0344. Per line of play: $0.0758.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

