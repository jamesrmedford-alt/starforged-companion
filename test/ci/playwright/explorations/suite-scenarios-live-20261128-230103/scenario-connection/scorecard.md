# scenario-connection — scorecard

Run `scenario-connection-live-20261128-230516` · live · class **product-failure** — 1 mechanical check(s) violated — the first, at a11: let-go-stays: the scene's question became "whether Tamsin will stand with Mira for good" — on "whether Tamsin will trust the gift of the claim", which play let go, and the line did not take it up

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
| Goal and beats | 5 done, 0 failed, 0 not exercised of 5 | the observer's checks on the world after each action | high: arithmetic over the world's records |
| Mechanics | 137 checks, 1 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 1 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 5 line(s) where a move was wanted: 1 rolled, 3 offered it, 1 read as another move, 0 narrated with nothing offered; 1 line(s) named a move (plain lines alone: 3 of 4 read); 2 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 2 actions per line of play; the GM answered 6 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 2 of 3 rolled results in their scene, 1 not, 0 with no fact block to say; 1 claimed and not in the prose | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "stylus" in 9 of session-1's 10 narrations (8 in a row); 12 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 12); scene by scene: "stylus" in 9 of a scene's 10 (session-1); 5 of 10 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 1 (session, 10) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 12 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 19 truth(s) — session-1: player 5, dice 2, narrator 12; tags: 5 truth(s) tagged, 5 kept, 0 refused, 0 not found (and 4 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 36.4k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 8.0 s, p95 10.7 s (6 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1790.9 chars/action; callNarratorAPI>narrateResolution: +713.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 52% of prompt tokens read from cache; saved $0.3185; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.4079 — the module $0.3175 (78%), the test's own models $0.0904 (22%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Develop Your Relationship: a favour for her | done | 2 | a7 | the relationship with Tamsin Vey went from 0 to 8 of 40 ticks |  |
| 4 | Develop Your Relationship again: a risk for her | done | 3 | a10 | the relationship with Tamsin Vey went from 8 to 16 of 40 ticks |  |
| 5 | Forge a Bond | done | 2 | a12 | a bond is forged with Tamsin Vey (dangerous), its track at 16 ticks |  |

## Mechanics

137 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 3 | 0 |
| roll-match | 3 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 3 | 0 |
| dice-as-they-fell | 3 | 0 |
| progress-score | 1 | 0 |
| meter-bounds | 52 | 0 |
| track-bounds | 33 | 0 |
| progress-per-mark | 4 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 9 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 1 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 0 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 13 | 0 |
| answered-once | 6 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 1 | 1 |
| scene-turned | 0 | 0 |
| colour-not-filed | 0 | 0 |

| Step | Check | What |
| --- | --- | --- |
| a11 | let-go-stays | the scene's question became "whether Tamsin will stand with Mira for good" — on "whether Tamsin will trust the gift of the claim", which play let go, and the line did not take it up |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a9 | compel | weak_hit | Action: 2 + 1 = 3 \| Challenge: 3, 1 |  |
| a12 | forge_a_bond | strong_hit | Progress: 4 \| Challenge: 1, 2 | yes |

Never exercised: expedition-progress, link-mirror, xp-per-box, move-momentum, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, scene-turned, colour-not-filed.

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
| Why is Kestrel in Tamsin's ledger, in an unkind column? | a5 | not revealed | none |
| Tamsin Vey | a5 | not revealed | none |

## Set-pieces — what each was built from

Each session set-piece's rolled results (its MATERIAL) and whether its narration used each: the words its fact block gave for the result, found in its prose — read here, apart from the module's own account on the card. A result "not used" had no words the prose holds; "claimed" words are the fact block's, not the prose's. A spotlight vignette the Begin card rolled is followed by its cutaway or by the note that it is the table's to envision.

| At | Scene | n | What it is for | Rolled | Used |
| --- | --- | --- | --- | --- | --- |
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Depart Memory (35, 56) | "only half in the room" |
| a2 | opening | 2 | What the scene's eye rests on | Corrupted Equipment (24, 31) | not used — claimed "fouled, sparking in its own small, private way" |
| a2 | opening | 3 | Where aboard the ship this is | Armory (Operations) (83, 15) | "You stand in the armory" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 10 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| name | tamsin | 9 of 10 (90%) | 9 | a4 a5 a6 a7 a8 a9 a10 a11 a12 |
| word | stylus | 9 of 10 (90%) | 8 | a3 a4 a5 a6 a7 a8 a9 a10 a12 |
| word | looks | 8 of 10 (80%) | 4 | a3 a4 a5 a6 a8 a9 a10 a12 |
| word | dock | 6 of 10 (60%) | 5 | a3 a8 a9 a10 a11 a12 |
| word | name | 6 of 10 (60%) | 3 | a3 a5 a6 a7 a10 a12 |
| word | chandlery | 5 of 10 (50%) | 4 | a3 a5 a6 a7 a8 |
| word | hand | 5 of 10 (50%) | 3 | a4 a5 a8 a9 a10 |
| word | line | 5 of 10 (50%) | 3 | a5 a7 a10 a11 a12 |
| word | ledger | 5 of 10 (50%) | 2 | a3 a4 a8 a10 a11 |
| word | stall | 5 of 10 (50%) | 2 | a3 a5 a7 a8 a12 |
| word | page | 4 of 10 (40%) | 4 | a3 a4 a5 a6 |
| word | column | 4 of 10 (40%) | 3 | a3 a4 a5 a12 |
| phrase | by the chandlery | 4 of 10 (40%) | 4 | a5 a6 a7 a8 |

Phrases in fewer: "stylus stays capped" 3 (a6 a8 a9).

Three-letter words in a third or more, counted apart from the rows above: "man" 5 of 10 (a6 a7 a8 a9 a11).

Endings that leave someone waiting, watching or still: 5 of 10 — a5: …Her eyes go past your shoulder, to a figure lingering by the chandlery.; a7: …He is looking straight at the stall.; a8: …Tamsin murmurs something into her ledger, too low for you to catch.; a9: …Far down the dock, a lamp over a berth blinks twice, and he stops beneath it.; a11: …"What do I get when the collectors stop asking politely?".

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "stylus" in 9 of session-1's 10 (8 running); scene by scene "stylus" 9 of 10 | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 1 (of 1 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 1 (session, 10) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 19 truth(s) — session-1: player 5, dice 2, narrator 12; tags: 5 truth(s) tagged, 5 kept, 0 refused, 0 not found (and 4 state value(s) tagged) | — |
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
| a Chronicle entry | Mira Kestrel's promise of no hook softened Tamsin, who added a second line under Mira's name and asked her to repeat it away from the docks. | wrote a second, smaller line under the PC's name in her ledger after the PC swore no hook was in the gift of the claim | second, hook |
| a Chronicle entry | Mira Kestrel stood her ground at Tamsin's stall, hand near her sidearm, and Tamsin, who had never had anyone stand for her, wrote a new line beneath Mira's name. | has never had anyone stand guard at her stall before; turned the ledger a quarter-inch so the PC could see the new line under her name | never, anyone |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 36355 |

## Spoken for the character

| At | Scene | Sentence |
| --- | --- | --- |
| a7 |  | "You'll hear no hook from me," you say, and leave your hands where she can see them. |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk up to the ledger stall on the Hollow Spire docks and say, "You're Tamsin Vey, the salvage broker? I'm Mira Kestrel." |  | narrated |  |  |
| a4 | 2 | I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that? |  | offered | make_a_connection | make_a_connection |
| a6 | 3 | I set the Bleakhold salvage claim on her ledger. "The claim I won off Bleakhold, the one you've been chasing for a month. It's yours, Tamsin |  | offered | develop_your_relationship | develop_your_relationship |
| a8 | 4 | I step around to the front of her stall and plant myself between Tamsin and the man by the chandlery. "Tell the dock boss's collectors she's |  | offered — **not what was wanted** | compel | develop_your_relationship |
| a10 | 4 | I stay planted at her stall, hand resting near my sidearm, and tell Tamsin, "Let them come. I'm standing here for you, and I'm not moving, t | Develop Your Relationship | rolled (asked, the reader says) | develop_your_relationship | develop_your_relationship |
| a11 | 5 | Tamsin, I want more than this job or the next. Stand with me for good, and I'll stand with you, whatever the dock boss sends. |  | offered | forge_a_bond | forge_a_bond |

Beats that came to their last resort (the move named, after plain lines brought nothing): 4, 5.

## Friction

12 actions, 6 lines of play, 0 waits, 3 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| confirmed the draft for Tamsin Vey, with its "Confirm" | 1 |
| accepted the proposed move | 5 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.5 s | 4.5 s | 4.5 s |
| callReaderAPI>readLine | 6 | 1.3 s | 3.3 s | 3.3 s |
| callNarratorAPI>narratePacedInput | 5 | 4.7 s | 4.9 s | 4.9 s |
| callHaiku>defaultCallDetectionAPI | 10 | 0.9 s | 1.9 s | 1.9 s |
| callHaiku>defaultCallTierAPI | 9 | 0.7 s | 1.6 s | 1.6 s |
| callChronicleAPI>writeChronicleEntry | 10 | 1.0 s | 1.6 s | 1.6 s |
| callNarratorAPI>narrateResolution | 5 | 4.3 s | 13.1 s | 13.1 s |
| the AI player | 12 | 2.4 s | 2.9 s | 2.9 s |

A line of play to its reply: p50 8.0 s, p95 10.7 s, longest 10.7 s over 6 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23358 | 23358 | 23358 | 0 |
| callReaderAPI>readLine | 6 | 32173 | 33527 | 33639 | 144 |
| callNarratorAPI>narratePacedInput | 5 | 24144 | 40457 | 40457 | 1790.9 |
| callHaiku>defaultCallDetectionAPI | 10 | 10620 | 11185 | 11201 | 79.8 |
| callHaiku>defaultCallTierAPI | 9 | 1507 | 2555 | 2555 | 99.8 |
| callChronicleAPI>writeChronicleEntry | 10 | 4304 | 4332 | 4443 | -10.8 |
| callNarratorAPI>narrateResolution | 5 | 32742 | 37709 | 37709 | 713.3 |
| the AI player | 12 | 6495 | 13054 | 13054 | 616.1 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 5 | 59764 | 23346 (39%) | 13962 | 22456 | $0.1297 | $0.0444 |
| callNarratorAPI>narrateResolution | 5 | 64336 | 34842 (54%) | 5074 | 24420 | $0.1132 | $0.0662 |
| the AI player | 12 | 58546 | 33022 (56%) | 3002 | 22522 | $0.0904 | $0.0627 |
| callReaderAPI>readLine | 6 | 70543 | 60180 (85%) | 0 | 10363 | $0.0363 | $0.1143 |
| callNarratorAPI>narrateSessionVignette | 1 | 8292 | 4471 (54%) | 2270 | 1551 | $0.0174 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 10 | 14854 | 11790 (79%) | 0 | 3064 | $0.0153 | $0.0224 |
| callHaiku>defaultCallDetectionAPI | 10 | 38406 | 0 (0%) | 0 | 38406 | $0.0046 | $0.0000 |
| callHaiku>defaultCallTierAPI | 9 | 6169 | 0 (0%) | 0 | 6169 | $0.0010 | $0.0000 |
| **All** | 58 | 320910 | 167651 (52%) | 24308 | 128951 | $0.4079 | $0.3185 |

Caches nothing: callHaiku>defaultCallDetectionAPI (38406 tokens over 10 call(s)); callHaiku>defaultCallTierAPI (6169 tokens over 9 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.3175 | 78% | 46 |
| The AI player | $0.0904 | 22% | 12 |
| **Total** | $0.4079 |  | 58 |

Per action: $0.0340. Per line of play: $0.0680.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

