# scenario-connection — scorecard

Run `scenario-connection-live-20261201-153122` · live · class **walked** — 5 of 5 beats done; no check violated, no fact lost, refused or recalled only in part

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 127 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 in part, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer, each answer against every part of the fact its question asks for; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 5 line(s) where a move was wanted: 2 rolled, 2 offered it, 1 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 3 of 4 read); 1 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.83 actions per line of play; the GM answered 6 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "column" in 6 of session-1's 9 narrations (5 in a row); 26 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 26); scene by scene: "column" in 6 of a scene's 9 (session-1); 4 of 9 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 9) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 1 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 11 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 17 truth(s) — session-1: player 4, dice 2, narrator 11; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 33.3k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 7.9 s, p95 12.0 s (6 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +2029.2 chars/action; callNarratorAPI>narrateResolution: +748.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 52% of prompt tokens read from cache; saved $0.2858; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.3797 — the module $0.2979 (79%), the test's own models $0.0818 (22%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Develop Your Relationship: a favour for her | done | 2 | a7 | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |  |
| 4 | Develop Your Relationship again: a risk for her | done | 3 | a10 | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |  |
| 5 | Forge a Bond | done | 1 | a11 | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |  |

## Mechanics

127 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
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
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a9 | compel | weak_hit | Action: 2 + 1 = 3 \| Challenge: 1, 6 |  |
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
| the dock boss's collectors | a10 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Protect Protection (71, 68) | "checking the latch on the one cabinet" |
| a2 | opening | 2 | What the scene's eye rests on | Open Ruins (71, 72) | "scored and gutted, a stretch of wall" |
| a2 | opening | 3 | Where aboard the ship this is | Security (Operations) (81, 77) | "the ship's armory, which is a locker" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 9 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | tamsin | 8 of 9 (89%) | 8 | a4 a5 a6 a7 a8 a9 a10 a11 |
| word | column | 6 of 9 (67%) | 5 | a3 a4 a5 a6 a7 a10 |
| word | slate | 6 of 9 (67%) | 3 | a3 a4 a5 a7 a8 a10 |
| word | thumb | 5 of 9 (56%) | 5 | a3 a4 a5 a6 a7 |
| word | bell | 5 of 9 (56%) | 4 | a3 a4 a5 a6 a8 |
| word | dock | 5 of 9 (56%) | 3 | a5 a6 a7 a9 a10 |
| word | shutter | 5 of 9 (56%) | 3 | a6 a7 a8 a10 a11 |
| word | line | 4 of 9 (44%) | 3 | a4 a5 a6 a10 |
| word | stylus | 4 of 9 (44%) | 3 | a7 a8 a9 a11 |
| word | hand | 4 of 9 (44%) | 2 | a5 a7 a8 a10 |
| word | looks | 4 of 9 (44%) | 2 | a3 a4 a9 a10 |
| word | slides | 4 of 9 (44%) | 2 | a5 a7 a10 a11 |
| word | boots | 3 of 9 (33%) | 3 | a8 a9 a10 |
| word | ledger | 3 of 9 (33%) | 3 | a3 a4 a5 |
| word | chain | 3 of 9 (33%) | 2 | a7 a10 a11 |
| word | counter | 3 of 9 (33%) | 2 | a5 a10 a11 |
| word | look | 3 of 9 (33%) | 2 | a3 a5 a6 |
| word | nobody | 3 of 9 (33%) | 2 | a3 a4 a11 |
| word | short | 3 of 9 (33%) | 2 | a8 a9 a11 |
| word | water | 3 of 9 (33%) | 2 | a3 a4 a11 |
| word | cracked | 3 of 9 (33%) | 1 | a3 a7 a10 |
| word | stall | 3 of 9 (33%) | 1 | a6 a9 a11 |
| word | stops | 3 of 9 (33%) | 1 | a4 a8 a10 |
| word | turns | 3 of 9 (33%) | 1 | a3 a5 a9 |
| word | waits | 3 of 9 (33%) | 1 | a3 a7 a11 |
| phrase | shutter chain | 3 of 9 (33%) | 2 | a7 a10 a11 |
| phrase | cracked slate | 3 of 9 (33%) | 1 | a3 a7 a10 |

Endings that leave someone waiting, watching or still: 4 of 9 — a3: … turns the ledger around, slowly, and waits to see whether you read it or just look at it.; a6: …Her eyes stay on you, not the page.; a7: …She waits, her stylus turning between two fingers.; a11: …Then she pulls the shutter chain tight and waits for your answer..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "column" in 6 of session-1's 9 (5 running); scene by scene "column" 6 of 9 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 9) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 1 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 17 truth(s) — session-1: player 4, dice 2, narrator 11; tags: 4 truth(s) tagged, 4 kept, 0 refused, 0 not found (and 1 state value(s) tagged) | — |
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
| a Chronicle entry | Mira Kestrel promised Tamsin she would not leave her to face the debt collectors alone and would carry some of the interest; Tamsin answered by inviting her to come early and read the slate. | told the PC to come early tomorrow, before the dock line forms, and will show her what the debt interest is charged against | early, debt |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 33267 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a5 |  | You tell me what you need, I tell you what it costs. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk the Hollow Spire docks to the ledger stall and nod to the woman behind it. "Tamsin Vey? I'm Mira Kestrel." |  | narrated |  |  |
| a4 | 2 | I read the ledger, then look up at her. "I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, and who can |  | offered | make_a_connection | make_a_connection |
| a6 | 3 | I come back after the bell and set the Bleakhold salvage claim on her counter. "You've chased this for a month, Tamsin. It's yours, and it c |  | offered | develop_your_relationship | develop_your_relationship |
| a8 | 4 | Two of the dock boss's collectors come down the empty dock toward her stall. I step in front of the counter and plant my feet. "She's not pa |  | offered — **not what was wanted** | compel | develop_your_relationship |
| a10 | 4 | I stay where I am until the boots are gone, then look back at her. "I'll be here tomorrow too, Tamsin. I'm not leaving you to face them alon | Develop Your Relationship | rolled (asked, the reader says) | develop_your_relationship | develop_your_relationship |
| a11 | 5 | I step up to the counter and meet her eyes. "Tamsin, I want you with me for good, past this job and the next one. Whatever comes down this d |  | rolled | forge_a_bond | forge_a_bond |

Beats that came to their last resort (the move named, after plain lines brought nothing): 4.

## Friction

11 actions, 6 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| confirmed the draft for Tamsin Vey, with its "Confirm" | 1 |
| accepted the proposed move | 5 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 3.8 s | 3.8 s | 3.8 s |
| callReaderAPI>readLine | 6 | 1.1 s | 1.8 s | 1.8 s |
| callNarratorAPI>narratePacedInput | 4 | 4.4 s | 8.0 s | 8.0 s |
| callHaiku>defaultCallDetectionAPI | 9 | 0.6 s | 1.7 s | 1.7 s |
| callHaiku>defaultCallTierAPI | 7 | 0.8 s | 2.5 s | 2.5 s |
| callChronicleAPI>writeChronicleEntry | 9 | 1.0 s | 1.6 s | 1.6 s |
| callNarratorAPI>narrateResolution | 5 | 4.5 s | 8.1 s | 8.1 s |
| the AI player | 11 | 2.8 s | 4.6 s | 4.6 s |

A line of play to its reply: p50 7.9 s, p95 12.0 s, longest 12.0 s over 6 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23352 | 23352 | 23352 | 0 |
| callReaderAPI>readLine | 6 | 32130 | 33537 | 33689 | 160.5 |
| callNarratorAPI>narratePacedInput | 4 | 23706 | 35239 | 35239 | 2029.2 |
| callHaiku>defaultCallDetectionAPI | 9 | 10545 | 11027 | 11059 | 51.9 |
| callHaiku>defaultCallTierAPI | 7 | 1442 | 2381 | 2381 | 115.6 |
| callChronicleAPI>writeChronicleEntry | 9 | 4076 | 4459 | 4480 | 13.5 |
| callNarratorAPI>narrateResolution | 5 | 32287 | 36236 | 36265 | 748.3 |
| the AI player | 11 | 6495 | 13248 | 13248 | 677 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateResolution | 5 | 61712 | 24393 (40%) | 15191 | 22128 | $0.1379 | $0.0463 |
| callNarratorAPI>narratePacedInput | 4 | 43654 | 20765 (48%) | 7601 | 15288 | $0.0904 | $0.0395 |
| the AI player | 11 | 52562 | 30020 (57%) | 3002 | 19540 | $0.0818 | $0.0570 |
| callReaderAPI>readLine | 6 | 70484 | 60180 (85%) | 0 | 10304 | $0.0347 | $0.1143 |
| callNarratorAPI>narrateSessionVignette | 1 | 8297 | 4471 (54%) | 2273 | 1553 | $0.0168 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 9 | 13340 | 10611 (80%) | 0 | 2729 | $0.0135 | $0.0202 |
| callHaiku>defaultCallDetectionAPI | 9 | 34077 | 0 (0%) | 0 | 34077 | $0.0039 | $0.0000 |
| callHaiku>defaultCallTierAPI | 7 | 4683 | 0 (0%) | 0 | 4683 | $0.0007 | $0.0000 |
| **All** | 52 | 288809 | 150440 (52%) | 28067 | 110302 | $0.3797 | $0.2858 |

Caches nothing: callHaiku>defaultCallDetectionAPI (34077 tokens over 9 call(s)); callHaiku>defaultCallTierAPI (4683 tokens over 7 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.2979 | 79% | 41 |
| The AI player | $0.0818 | 22% | 11 |
| **Total** | $0.3797 |  | 52 |

Per action: $0.0345. Per line of play: $0.0633.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

