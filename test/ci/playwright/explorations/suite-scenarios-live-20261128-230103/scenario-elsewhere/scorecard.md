# scenario-elsewhere — scorecard

Run `scenario-elsewhere-live-20261128-233129` · live · class **pass** — 5 of 5 beats done; no check violated, no fact lost or refused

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
| Mechanics | 92 checks, 0 violated | the game's text (tests/helpers/sequence/rules.js), each roll from its own dice | high where a check ran; see what was never exercised |
| Continuity — the narrator | 0 recalled, 0 carried unasked, 0 lost, 0 refused, 0 not probed of 0 | fact × probe × layer; refusals; leaks | medium: presence of words, not comprehension — read each excerpt |
| Continuity — the helpers | 0 refusal(s) in summaries, Chronicle entries and recaps | each helper's writing against the ledger | medium: a refusal is a contradiction that was thought of |
| Agency | 0 sentence(s) that speak for the character | quoted speech given to "you" | low: a count to start reading from |
| Told, and written anyway | 0 instruction(s) written as prose; 0 stat(s) read aloud; 0 opening sentence(s) naming a crew role | each narrated sentence against the instructions' own words, a stat with its number, a crew role in an opening | medium for the first two; the third is to be read |
| Plain lines | 2 line(s) where a move was wanted: 1 rolled, 1 offered it, 0 read as another move, 0 narrated with nothing offered; 0 line(s) named a move; 0 beat(s) at last resort; 0 memory question(s) asked as play, 0 as @scene | each line of play's reading, from the readers' own replies — the line reader's, with the route the table took read off what the step posted, or, in a run before the switch, the two readers'; the move its beat wanted; a move's name looked for in the line | medium: a count — whether a line should have been a move is the charter's say for its move beats only, and a named move is a phrase match, to be read |
| Friction | 1.75 actions per line of play; the GM answered 3 prompt(s); 0 action(s) did not land | the player's actions and the GM's rules' answers | high |
| Narrator quality | no two scenes of one kind to compare | shared content words and repeated acts between scenes of one kind | medium for repetition; the rest is the reading |
| Set-pieces | 1 set-piece scene(s) (1 opening): 3 of 3 rolled results in their scene, 0 not, 0 with no fact block to say | each opening, closing and spotlight call: its MATERIAL's numbered results, and the words its reply's fact block gave for each (`builtFrom`) found in its prose; each Begin card's spotlight roll followed by its cutaway or by the note that it is the table's to envision | high for the arithmetic; whether a result is in the scene recognisably, and not only in the words given, is for the reading |
| Refrains | "stylus" in 4 of session-1's 5 narrations (3 in a row); 4 word(s) and phrase(s), names apart, in a third or more of a session's narrations (session-1: 4); scene by scene: no scene long enough to count; 3 of 5 narrations end on someone waiting, watching or still | each session's narrations of play, the opening and closing scenes and the @scene answers apart: the content words and the phrases by how many narrations hold them; the last two sentences of each | medium: it counts what is said in the same words — a device said in new words each time is for the reading |
| Scenes | session-1: 2 (session, 3; place, 2) — each scene's cause, and its narrations of play | the table after each step: a new scene id is a scene begun, its anchor (`sceneBegan`) says why; each card's scene stamp places its narration | high for the count; whether a scene turned where the story did is for the reading |
| One place | 0 to read | each narration and @scene answer against the ship's position record and the frame's where against the recorded place, at its step | low: a phrase list to start the cold read from |
| Reconciling in prose | 0 sentence(s) | each sentence of a narration of play against a phrase list ("no longer at", "though the scene frame", "still off …, so") | low: a phrase list, then the cold read |
| Colour told as fact | 2 sentence(s) of the summaries, the recap and the Chronicle hold a colour truth's own words (of 3 colour truth(s) the table held) | each helper sentence against each colour truth's words that no truth that binds and no player's line holds | medium: shared words, to be read |
| What binds | 7 truth(s) — session-1: player 2, dice 2, narrator 3; tags: 3 truth(s) tagged, 2 kept, 1 refused, 0 not found (and 3 state value(s) tagged) | every truth the ledger held, by its basis; each tagged truth of the narrator's recorded fact blocks against the basis it was stored with | high |
| Record sizes | no End a Session; the largest 18.8k characters | each Session Log page's `sessionRecord` as JSON, in characters, at the step each session closed and at the run's end | high |
| Speed | a line of play to its reply: p50 6.7 s, p95 9.9 s (4 lines) | each call's latency; the time from a line of play, and from a scene question, to the first narration after it | high |
| Length | callNarratorAPI>narratePacedInput: +1822.5 chars/action; the AI player: +681.3 chars/action | prompt size against the action number, per call kind | high |
| Caching | 58% of prompt tokens read from cache; saved $0.1799; 0 kind(s) write and never read | usage per call kind | high |
| Cost | $0.1932 — the module $0.1466 (76%), the test's own models $0.0466 (24%) | the budget's tally by role and the price table | high for tokens; prices are entered by hand |

## Beats

| # | Beat | Status | Actions | At | Detail | Forced by the charter |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Begin a Session | done | 2 | a2 | session 1 is open |  |
| 2 | Meet someone and make them a connection | done | 3 | a5 | Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card |  |
| 3 | Interruption: the GM renames the connection's card | done | 0 | x3 | Tamsin Vey is now Tamsin Okoro; no vow is linked to that card |  |
| 4 | Travel to Bleakhold Station | done | 1 | a6 | the ship is at Bleakhold Station, its token on the pin |  |
| 5 | Raise her on the comm | done | 1 | a7 | the line at a7 was narrated with nothing of  offered or rolled — Mira Kestrel at health 5, spirit 5, supply 5, no impact marked |  |

## Mechanics

92 checks made.

| Check | Made | Violated |
| --- | --- | --- |
| roll-score | 2 | 0 |
| roll-outcome | 2 | 0 |
| roll-match | 2 | 0 |
| roll-cancelled-die | 2 | 0 |
| roll-narrated-as-rolled | 2 | 0 |
| dice-as-they-fell | 2 | 0 |
| progress-score | 0 | 0 |
| meter-bounds | 36 | 0 |
| track-bounds | 21 | 0 |
| progress-per-mark | 0 | 0 |
| expedition-progress | 0 | 0 |
| bond-mirror | 5 | 0 |
| link-mirror | 0 | 0 |
| legacy-reward | 0 | 0 |
| xp-per-box | 0 | 0 |
| move-momentum | 1 | 0 |
| milestone-once | 0 | 0 |
| suffer-cost | 0 | 0 |
| recover-amount | 0 | 0 |
| burn | 0 | 0 |
| session-momentum | 1 | 0 |
| lock-free | 9 | 0 |
| answered-once | 4 | 0 |
| held-narrated-in-turn | 0 | 0 |
| let-go-stays | 0 | 0 |
| scene-turned | 1 | 0 |
| colour-not-filed | 2 | 0 |

### Rolls

| Step | Move | Outcome | Dice | Scripted |
| --- | --- | --- | --- | --- |
| a5 | make_a_connection | strong_hit | Action: 6 + 2 = 8 \| Challenge: 1, 2 | yes |
| a6 | set_a_course | strong_hit | Action: 6 + 5 = 10 \| Challenge: 1, 2 | yes |

Never exercised: progress-score, progress-per-mark, expedition-progress, link-mirror, legacy-reward, xp-per-box, milestone-once, suffer-cost, recover-amount, burn, held-narrated-in-turn, let-go-stays.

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
| a2 | opening | 1 | What you (Mira Kestrel) are doing in this lull | Suppress Spirit (92, 81) | "keeping a small, steady lid on whatever you'd rather not feel" |
| a2 | opening | 2 | What the scene's eye rests on | Foreboding Monument (41, 55) | "scarred black and leaning out at you" |
| a2 | opening | 3 | Where aboard the ship this is | Equipment storage (Production) (89, 32) | "You are in the equipment store" |

## Refrains — what each session's narrations keep returning to

The words and the phrases that are in a third or more of a session's narrations of play (and at least three), with the longest run of narrations in a row that hold each — and how the narrations end. A name (a word the session never writes without its capital) is listed as one: who a session is about is no refrain. The opening and closing scenes are apart (above), and so are the answers to `@scene` questions — an answer is a camera on what the story holds; how many of them hold each is said beside it. A count to start reading from: what is said in the same words.

### session-1 — 5 narrations

|  | What | In | Longest run | At |
| --- | --- | --- | --- | --- |
| word | stylus | 4 of 5 (80%) | 3 | a3 a4 a5 a7 |
| name | tamsin | 4 of 5 (80%) | 3 | a3 a4 a5 a7 |
| word | folk | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | ledger | 3 of 5 (60%) | 3 | a3 a4 a5 |
| word | crate | 3 of 5 (60%) | 2 | a3 a4 a7 |

Endings that leave someone waiting, watching or still: 3 of 5 — a5: …"What are you really bringing back to Hollow Spire?"; a6: …antry, a clerk in a grey vest is already walking toward your hatch with a scanner in hand.; a7: …At your hatch, the clerk's scanner chirps twice and stops..

## Overhaul 2's counts, against run 4

The counts the fourth live run's findings asked the next run for (issue #386 §14). A count with "to read" is a list to start the cold read from.

| Count | This run | Run 4 |
| --- | --- | --- |
| Refrains per narration of play | "stylus" in 4 of session-1's 5 (3 running) | session 3: "light" 15 of 17 (12 running) |
| Questions re-set on a let-go subject | 0 (of 0 questions set while play had let one go) | 4 (a65, a69, a73, a85) |
| Scenes a session, and their causes | session-1: 2 (session, 3; place, 2) — each scene's cause, and its narrations of play | one a session, besides the cutaways |
| Location contradictions a session | 0 to read cold | session 3: a59, a65, a81, a85 |
| Reconciliation sentences | 0 | 3 (a15, a59, a65) |
| Colour told as fact | 2 sentence(s) | session 1's summary's amber light; the fee slip in session 2 (a20, a24, a33) |
| Facts by provenance; tags refused | 7 truth(s) — session-1: player 2, dice 2, narrator 3; tags: 3 truth(s) tagged, 2 kept, 1 refused, 0 not found (and 3 state value(s) tagged) | — |
| Openings against where it stopped | none told where a last session stopped | 2 of 3 contradicted (a20, a89) |
| The ledger's recalls | 0 recalled, 0 lost | 5 recalled, 0 lost |

## Scenes

Each session's scenes in order: why each began (its anchor's cause, and its words) and how many narrations of play it had. A scene turns when its place or its situation changes (overhaul 2 §4).

| Session | Began at | Cause | Why | Narrations of play |
| --- | --- | --- | --- | --- |
| session-1 | a2 | session | the session begins | 3 |
| session-1 | a6 | place | the characters have reached Bleakhold Station | 2 |

## Colour told as fact — each to be read

| Where | Sentence | The colour truth | Its words |
| --- | --- | --- | --- |
| a Chronicle entry | Tamsin Vey agreed to a standing account with Mira Kestrel, a dock contact Mira can return to and rely on, though Tamsin is dangerous. | agreed to be a standing contact the PC can return to and rely on at Hollow Spire; entered the PC's name in her ledger as a standing account | standing, contact, account |
| a Chronicle entry | Mira Kestrel called Tamsin from the Kobayashi IV's berth at Bleakhold; Tamsin will keep minding the crate and warned her to keep her hatch shut. | keeps the PC's name in her ledger margin as a standing account; told the PC to keep the hatch shut until the clerk's purpose is known | hatch, shut |

## Tags refused

| At | Tagged | The truth |
| --- | --- | --- |
| a5 | line | agreed to be a standing contact the PC can return to and rely on at Hollow Spire; entered the PC's name in her ledger as a standing account |

## Record sizes

Each Session Log page's session record (`sessionRecord`) as JSON, in characters, at the step each session closed and at the run's end.

| When | Page | Characters |
| --- | --- | --- |
| at the end ((after)) | Session 1 | 18757 |

## What each line of play became

A player is never made to name a move: a plain line that sets about one should be rolled, or offered it on a button. Each line the player typed that was not a command or a scene question — how it was read, and whether its beat wanted a move.

| At | Beat | Line | Named | Became | Move | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| a3 | 2 | I walk up to Tamsin Vey at her ledger stall on the Hollow Spire docks and ask her to keep a crate of my salvage under her stall until I'm ba |  | narrated |  |  |
| a4 | 2 | Tamsin, I'm after more than one deal. I want someone on these docks I can come back to, and who can count on me in turn. Will you be that? |  | offered | make_a_connection | make_a_connection |
| a6 | 4 | I plot the route to Bleakhold Station, climb into the Kobayashi IV, and take her out of Hollow Spire toward it. |  | rolled | set_a_course | set_a_course |
| a7 | 5 | From the Kobayashi IV's berth I raise Tamsin on the comm: "Tamsin, it's Mira. I made Bleakhold safely. The crate's still yours to mind till  |  | narrated |  |  |

## Friction

7 actions, 4 lines of play, 0 waits, 2 draft card(s).

| What the GM's rules answered | Times |
| --- | --- |
| confirmed the draft for Tamsin Vey, with its "Confirm" | 1 |
| accepted the proposed move | 2 |

## Speed

| Call kind | Calls | p50 | p95 | Longest |
| --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 4.3 s | 4.3 s | 4.3 s |
| callReaderAPI>readLine | 4 | 1.3 s | 1.6 s | 1.6 s |
| callNarratorAPI>narratePacedInput | 3 | 3.8 s | 4.2 s | 4.2 s |
| callHaiku>defaultCallDetectionAPI | 4 | 0.6 s | 0.9 s | 0.9 s |
| callHaiku>defaultCallTierAPI | 3 | 0.8 s | 1.2 s | 1.2 s |
| callChronicleAPI>writeChronicleEntry | 5 | 0.8 s | 1.6 s | 1.6 s |
| callNarratorAPI>narrateResolution | 2 | 3.1 s | 3.8 s | 3.8 s |
| callNarratorAPI>getRollingSessionSummary | 1 | 1.7 s | 1.7 s | 1.7 s |
| the AI player | 7 | 2.4 s | 2.7 s | 2.7 s |

A line of play to its reply: p50 6.7 s, p95 9.9 s, longest 9.9 s over 4 lines.

## Prompt length against the action number

| Call kind | Calls | First | Last | Largest | Chars per action |
| --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narrateSessionVignette | 1 | 23381 | 23381 | 23381 | 0 |
| callReaderAPI>readLine | 4 | 32197 | 33016 | 33539 | 233 |
| callNarratorAPI>narratePacedInput | 3 | 23806 | 32488 | 32488 | 1822.5 |
| callHaiku>defaultCallDetectionAPI | 4 | 10647 | 10612 | 10665 | -12.4 |
| callHaiku>defaultCallTierAPI | 3 | 1493 | 1958 | 1958 | 110.7 |
| callChronicleAPI>writeChronicleEntry | 5 | 4420 | 4094 | 4433 | -40.2 |
| callNarratorAPI>narrateResolution | 2 | 31867 | 30628 | 31867 | -1239 |
| callNarratorAPI>getRollingSessionSummary | 1 | 4468 | 4468 | 4468 | 0 |
| the AI player | 7 | 6313 | 10338 | 10338 | 681.3 |

## Caching, by call kind

| Call kind | Calls | Prompt tokens | Read from cache | Written | Sent uncached | Cost | Saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| callNarratorAPI>narratePacedInput | 3 | 30847 | 16041 (52%) | 4493 | 10313 | $0.0547 | $0.0305 |
| the AI player | 7 | 29441 | 17772 (60%) | 2962 | 8707 | $0.0466 | $0.0338 |
| callNarratorAPI>narrateResolution | 2 | 22435 | 10390 (46%) | 4284 | 7761 | $0.0419 | $0.0197 |
| callReaderAPI>readLine | 4 | 46557 | 40120 (86%) | 0 | 6437 | $0.0225 | $0.0762 |
| callNarratorAPI>narrateSessionVignette | 1 | 8298 | 4471 (54%) | 2269 | 1558 | $0.0174 | $0.0085 |
| callChronicleAPI>writeChronicleEntry | 5 | 7546 | 5895 (78%) | 0 | 1651 | $0.0078 | $0.0112 |
| callHaiku>defaultCallDetectionAPI | 4 | 15048 | 0 (0%) | 0 | 15048 | $0.0017 | $0.0000 |
| callNarratorAPI>getRollingSessionSummary | 1 | 1600 | 0 (0%) | 0 | 1600 | $0.0003 | $0.0000 |
| callHaiku>defaultCallTierAPI | 3 | 1838 | 0 (0%) | 0 | 1838 | $0.0002 | $0.0000 |
| **All** | 30 | 163610 | 94689 (58%) | 14008 | 54913 | $0.1931 | $0.1799 |

Caches nothing: callHaiku>defaultCallDetectionAPI (15048 tokens over 4 call(s)); callNarratorAPI>getRollingSessionSummary (1600 tokens over 1 call(s)); callHaiku>defaultCallTierAPI (1838 tokens over 3 call(s)).

## Cost

|  | Dollars | Share | Calls |
| --- | --- | --- | --- |
| The module's own calls | $0.1466 | 76% | 23 |
| The AI player | $0.0466 | 24% | 7 |
| **Total** | $0.1932 |  | 30 |

Per action: $0.0276. Per line of play: $0.0483.

## The reading

_To write — the reader's notes: what went right, what went wrong, and why._

