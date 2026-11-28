# scenario-connection — scorecard

Run `scenario-connection-live-20261128-182123` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 145 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 6 line(s) where a move was wanted: 2 rolled, 2 offered it, 1 read as another move, 1 narrated with nothing offered; 2 line(s) named a move (plain lines alone: 2 of 4 read); 2 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.86 actions per line of play; the GM answered 5 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "slate" in 7 of session-1's 10 narrations (7 in a row); 12 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 12); scene by scene: "slate" in 7 of a scene's 10 (session-1); 3 of 10 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 10) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 8 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 13 truth(s) — session-1: player 3, dice 2, narrator 8; tags: 3 truth(s) tagged, 3 kept, 0 refused, 0 not found (and 3 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 32.6k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.4 s, p95 13.1 s (7 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1332.9 chars/action; callNarratorAPI>narrateResolution: +706 chars/action | prompt size against the action number, per call kind | high |
| Caching | 55% of prompt tokens read from cache; saved $0.3411; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3758 — the module $0.2774 (74%), the test's own models $0.0984 (26%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Develop Your Relationship: a favour for her | done | 2 | a7 | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |  |
| 4 | Develop Your Relationship again: a risk for her | done | 4 | a11 | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |  |
| 5 | Forge a Bond | done | 2 | a13 | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |  |

## Mechanics

145 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 56 | 0 |
| track-bounds | 34 | 0 |
| progress-per-mark | 4 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 10 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 1 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 14 | 0 |
| answered-once | 7 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a9 | face_danger | weak_hit | Action: 5 + 1 = 6 \| Challenge: 10, 5 |  |
| a13 | forge_a_bond | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, link-mirror, xp-per-box, move-momentum, milestone-once, recover-amount, burn, held-narrated-in-turn, let-go-stays, scene-turned, colour-not-filed.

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
| Tamsin Vey | a7 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Share Vengeance (88, 93) | "working through a list of grievances" |
| a2 | opening | 2 | What the scene's eye rests on | Lush Route (62, 71) | "green-shadowed lane of drifting growth" |
| a2 | opening | 3 | Where aboard the ship this is | Observation lounge (Living) (42, 44) | "alone in the observation lounge" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 10 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | tamsin | 9 of 10 (90%) | 9 | a4 a5 a6 a7 a8 a9 a11 a12 a13 |
| word | slate | 7 of 10 (70%) | 7 | a3 a4 a5 a6 a7 a8 a9 |
| word | water | 6 of 10 (60%) | 3 | a3 a4 a5 a8 a12 a13 |
| word | cloak | 5 of 10 (50%) | 4 | a5 a6 a7 a8 a11 |
| word | awning | 5 of 10 (50%) | 3 | a3 a7 a8 a9 a13 |
| word | stylus | 5 of 10 (50%) | 3 | a4 a5 a6 a8 a11 |
| word | board | 5 of 10 (50%) | 2 | a3 a4 a6 a8 a13 |
| word | looks | 5 of 10 (50%) | 2 | a3 a4 a8 a12 a13 |
| word | come | 4 of 10 (40%) | 3 | a5 a9 a11 a12 |
| word | hands | 4 of 10 (40%) | 3 | a6 a8 a9 a11 |
| name | i'll | 4 of 10 (40%) | 3 | a5 a11 a12 a13 |
| word | patched | 4 of 10 (40%) | 3 | a5 a6 a7 a11 |
| word | dock | 4 of 10 (40%) | 2 | a5 a6 a11 a12 |
| phrase | patched cloak | 4 of 10 (40%) | 3 | a5 a6 a7 a11 |

Phrases in fewer: "in the patched" 3 (a6 a7 a11).

Three-letter words in a third or more, counted apart from the rows above: "man" 6 of 10 (a5 a6 a7 a8 a9 a11).

Endings that leave someone waiting, watching or still: 3 of 10 — a5: …Down the dock, a man in a patched cloak watches your hand close on the strip.; a7: …cloak has stopped at the corner of the awning, close enough to read the slate upside down.; a8: …He does not turn around, and he does not step back either..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "slate" in 7 of session-1's 10 (7 running); scene by scene "slate" 7 of 10 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 10) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 13 truth(s) — session-1: player 3, dice 2, narrator 8; tags: 3 truth(s) tagged, 3 kept, 0 refused, 0 not found (and 3 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 10 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Mira Kestrel asked the dock trader Tamsin to be someone she could return to and who could count on her; Tamsin gave only her name and told Mira to prove it worth keeping. | has not agreed to become the PC's contact; wants the PC to prove her name is worth keeping | prove, worth, keeping |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 32627 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk the Hollow Spire docks to the ledger stall and nod to the woman behind it. "Tamsin Vey? The salvage broker? I'm Mira Kestrel." |  | narrated |  |  |
| a4 | 2 | Just a name, for now. I'm after more than one deal, Tamsin — someone on these docks I can come back to, who can count on me in turn. Will yo |  | offered | make_a_connection | make_a_connection |
| a6 | 3 | I come back to the stall and lay the salvage claim I won off Bleakhold on her slate. "You've been chasing this for a month, Tamsin. It's you |  | offered | develop_your_relationship | develop_your_relationship |
| a8 | 4 | I step between the man in the patched cloak and Tamsin's stall, planting myself at the awning. "Tell the dock boss's collectors she's under  |  | offered — **not what was wanted** | face_danger | develop_your_relationship |
| a11 | 4 | I hold my ground at Tamsin's stall and meet his smile flatly. "She's with me. Whatever the boss wants, it goes through me, and today you lea | Develop Your Relationship | rolled (asked, the reader says) | develop_your_relationship | develop_your_relationship |
| a12 | 5 | I'll be here tomorrow, Tamsin, and after that. I want you standing with me for good, Tamsin, past this job and the next. Will you stand with |  | narrated — **not what was wanted** |  | forge_a_bond |
| a13 | 5 | I ask Tamsin to forge a bond with you. | Forge a Bond | rolled (asked, the reader says) | forge_a_bond | forge_a_bond |

Beats that came to their last resort (the move named, after plain lines brought nothing): 4, 5.

## Friction

13 actions, 7 lines of play, 0 waits, 1 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| accepted the proposed move | 5 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.4 s | 4.4 s | 4.4 s |
| callReaderAPI>readLine | 7 | 1.5 s | 2.3 s | 2.3 s |
| callNarratorAPI>narratePacedInput | 5 | 3.4 s | 4.0 s | 4.0 s |
| callHaiku>defaultCallDetectionAPI | 10 | 0.6 s | 2.2 s | 2.2 s |
| callHaiku>defaultCallTierAPI | 8 | 0.9 s | 1.6 s | 1.6 s |
| callChronicleAPI>writeChronicleEntry | 10 | 1.2 s | 2.0 s | 2.0 s |
| callNarratorAPI>narrateResolution | 5 | 4.3 s | 7.5 s | 7.5 s |
| the AI player | 13 | 2.5 s | 3.1 s | 3.1 s |

A line of play to its reply: p50 7.4 s, p95 13.1 s, longest 13.1 s over 7 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23359 | 23359 | 23359 | 0 |
| callReaderAPI>readLine | 7 | 32209 | 33178 | 33631 | 78.9 |
| callNarratorAPI>narratePacedInput | 5 | 23961 | 36058 | 36058 | 1332.9 |
| callHaiku>defaultCallDetectionAPI | 10 | 10569 | 10937 | 11139 | 43.1 |
| callHaiku>defaultCallTierAPI | 8 | 1446 | 2188 | 2188 | 59.9 |
| callChronicleAPI>writeChronicleEntry | 10 | 4100 | 4348 | 4433 | 3.2 |
| callNarratorAPI>narrateResolution | 5 | 27623 | 34133 | 34227 | 706 |
| the AI player | 13 | 6495 | 13248 | 13248 | 575.5 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 5 | 54838 | 25350 (46%) | 9360 | 20128 | $0.1025 | $0.0482 |
| callNarratorAPI>narrateResolution | 5 | 58811 | 31700 (54%) | 5074 | 22037 | $0.0984 | $0.0602 |
| the AI player | 13 | 64064 | 36024 (56%) | 3002 | 25038 | $0.0984 | $0.0684 |
| callReaderAPI>readLine | 7 | 82114 | 70210 (86%) | 0 | 11904 | $0.0392 | $0.1334 |
| callNarratorAPI>narrateSessionVignette | 1 | 8294 | 4471 (54%) | 2269 | 1554 | $0.0173 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 10 | 14653 | 11790 (81%) | 0 | 2863 | $0.0147 | $0.0224 |
| callHaiku>defaultCallDetectionAPI | 10 | 38462 | 0 (0%) | 0 | 38462 | $0.0045 | $0.0000 |
| callHaiku>defaultCallTierAPI | 8 | 5117 | 0 (0%) | 0 | 5117 | $0.0008 | $0.0000 |
| **All** | 59 | 326353 | 179545 (55%) | 19705 | 127103 | $0.3758 | $0.3411 |

Caches nothing: callHaiku>defaultCallDetectionAPI (38462 tokens over 10 call(s)); callHaiku>defaultCallTierAPI (5117 tokens over 8 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2774 | 74% | 46 |
| The AI player | $0.0984 | 26% | 13 |
| **Total** | $0.3758 |  | 59 |

Per action: $0.0289. Per line of play: $0.0537.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

