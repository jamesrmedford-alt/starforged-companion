# The prose scorecard — every kept long haul, by one rule

What the table read in each kept run, counted from its `replay.json` (and its `transcript.md` for the cards) by
`test/ci/playwright/lib/proseScore.mjs`. Written by `node test/ci/playwright/prose-score.mjs --write`; a kept run
added without writing it again fails `tests/unit/proseScore.test.js`. Issue #410, change 4.

Each figure is a count to start reading from, not a verdict. Not counted here, and read by hand each round: whether
an oracle's "yes" is shown again, whether a vow's culprit was met before the reveal, and whether an X-Card's removed
image returns.

| Run | Commit | Narrations (asked again) | Third person | Watcher endings | Locked-in details written again | Old name: narrations / answers / summaries | Connection present elsewhere | Openings in another settlement | Repairs told as holding | Identity changes / people drafted / review cards | Judge / audit / detector calls | Tokens a narration | Probe answers: whole / in part / none / refused |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20261123-1459 | c5d804e2 | 50 (0) | 0 | 20/50 | 0.72 (65/90) | 0/33 / — / 0/6 | 23 (a59, a60, a61, a62, a63, a64, a66, a67, a69, a70, a71, a73, a74, a75, a77, a78, a79, a80, a81, a82, a83, a84, a85) | 0/2; no word shared: a15 | no Repair | 0 / 7 / 0 | 0 / 0 / 43 | 13445 | 18 / 0 / 0 / 0 |
| 20261124-0321 | 51b0f451 | 25 (0) | 0 | 6/25 | 0.62 (16/26) | 0/10 / 0/13 / 0/5 | 0 | 0/3; no word shared: a19, a50 | no Repair | 0 / 1 / 0 | 0 / 0 / 38 | 11457 | 16 / 0 / 0 / 0; 2 of a fact never planted |
| 20261124-213912 | 67d8155d | 42 (1) | 6 (a15, a60, a62, a64, a65, a70) | 15/42 | 0.65 (47/72) | 0/18 / 0/13 / — | 0 | 0/3; no word shared: a20 | no Repair | 0 / 2 / 0 | 0 / 0 / 40 | 14855 | 16 / 0 / 0 / 0; 2 of a fact never planted |
| 20261125-164201 | f160e52e | 48 (0) | 1 (a68) | 7/48 | 0.52 (30/58) | 0/28 / 1/13 (a55) / 0/10 | 21 (a61, a62, a63, a64, a65, a66, a67, a68, a69, a70, a71, a72, a73, a74, a75, a77, a78, a81, a82, a86, a92) | 0/3; no word shared: a48, a96 | 1/1 (a60: “holds”; points spent: no) | 0 / 3 / 0 | 0 / 0 / 44 | 15446 | 18 / 0 / 0 / 0 |
| 20261125-225635 | 1dcf83d3 | 25 (0) | 3 (a10, a11, a54) | 6/25 | 0.44 (8/18) | 0/3 / 1/6 (a55) / 0/5 | 0 | 0/2; no word shared: a17, a48 | no Repair | 0 / 2 / 0 | 0 / 0 / 25 | 13069 | 11 / 0 / 0 / 0 |
| 20261125-232143 | e62fa124 | 47 (1) | 2 (a10, a12) | 9/47 | 0.37 (15/41) | 0/23 / 0/13 / 0/16 | 0 | 0/3 | 1/1 (a62: “takes”; points spent: no) | 0 / 4 / 0 | 0 / 0 / 42 | 14735 | 17 / 0 / 1 / 0 (a88 F3-C) |
| 20261126-030646 | 126a547f | 45 (0) | 3 (a11, a69, a72) | 14/45 | 0.56 (45/81) | 0/25 / 0/13 / 0/10 | 8 (a57, a58, a59, a65, a66, a67, a68, a70) | 0/3 | 1/1 (a56: “holds”; points spent: no) | 0 / 3 / 1 | 0 / 0 / 42 | 14672 | 18 / 0 / 0 / 0 |
| 20261126-184225 | 3cf00fd7 | 60 (0) | 0 | 27/60 | 0.58 (59/101) | 0/28 / 0/12 / 0/9 | 0 | 0/2 | no Repair | 0 / 7 / 0 | 0 / 0 / 55 | 15455 | 18 / 0 / 0 / 0 |
| 20261127-041734 | 8fb97ef7 | 52 (6) | 0 | 21/52 | 0.55 (47/86) | 0/30 / 1/13 (a89) / 0/9 | 0 | 0/3; no word shared: a95 | 1/1 (a58: “seats”; points spent: no) | 0 / 5 / 6 | 19 / 78 / 51 | 16359 | 18 / 0 / 0 / 0 |
| 20261127-202557 | 4a49c93f | 44 (1) | 0 | 11/44 | 0.63 (62/99) | 0/24 / 0/13 / 0/11 | 0 | 0/2 | 1/1 (a57: “takes”; points spent: no) | 0 / 8 / 1 | 15 / 71 / 42 | 16062 | 17 / 1 / 0 / 0 (a52 F5-B) |
| 20261128-052235 | 4bcee5fc | 47 (0) | 0 | 19/47 | 0.54 (34/63) | 0/25 / 1/13 (a57) / 0/9 | 1 (a32) | 0/3 | 0/1 (a60: not told so; points spent: no) | 0 / 8 / 2 | 8 / 74 / 46 | 16255 | 17 / 0 / 1 / 0 (a21 F4-A) |
| 20261128-234159 | 4d85017d | 44 (1) | 0 | 9/44 | 0.35 (12/34) | 0/24 / 0/13 / 0/11 | 0 | 0/3 | no Repair | 0 / 7 / 0 | 4 / 70 / 43 | 16130 | 18 / 0 / 0 / 0 |
| 20261129-160011 | be3779b5 | 44 (4) | 0 | 23/44 | 0.38 (15/40) | 0/24 / 0/13 / 0/10 | 0 | 0/3 | 1/1 (a59: “takes”; points spent: no) | 3 / 8 / 0 | 3 / 70 / 42 | 16151 | 18 / 0 / 0 / 0 |
| 20261202-022144 | fe4b4f2a | 50 (0) | 0 | 16/50 | 0.48 (29/60) | 0/29 / 0/13 / 0/11 | 1 (a93) | 0/3 | 0/1 (a57: not told so; points spent: no) | 0 / 10 / 1 | 0 / 76 / 45 | 16602 | 18 / 0 / 0 / 0 |
| 20261203-064940 | 372da01d | 48 (0) | 0 | 11/48 | 0.27 (9/33) | 0/27 / 2/15 (a57, a91) / 0/11 | 0 | 0/3 | 0/1 (a60: not told so; points spent: no) | 0 / 5 / 0 | 3 / 77 / 48 | 16646 | 18 / 0 / 0 / 0 |
| 20261210-110751 | 7210f096 | 50 (1) | 0 | 13/50 | 0.2 (7/35) | 0/28 / 0/13 / 0/14 | 0 | 0/3 | no Repair | 0 / 7 / 1 | 1 / 76 / 46 | 15471 | 18 / 0 / 0 / 0 |

## How to read a column

- **Narrations (asked again):** the narrations of play the table read, one a step; in brackets, the drafts the module asked again.
- **Third person:** narrations that name the player's character outside quoted speech.
- **Watcher endings:** narrations whose last two sentences leave someone waiting, watching or still.
- **Locked-in details written again:** of the details in five or six of the last six narrations, the share the next one writes again.
- **Old name:** after a card is renamed or a fact corrected, the narrations, `@scene` answers and summaries that write the old name.
- **Connection present elsewhere:** fact blocks that list the connection present in a scene that names a settlement other than her own. Before the frame had a `remote` list, a comm call was written this way.
- **Openings in another settlement:** a session's opening against the last scene before it. "No word shared" is a lead: read the pair below.
- **Repairs told as holding:** each Repair hit whose narration tells the work as done or holding, with the word that says so, and whether its points were spent.
- **Identity changes / people drafted / review cards:** counted in the transcript.
- **Tokens a narration:** the mean a narration of play is sent, cache reads included.
- **Probe answers:** the ledger's questions the run asked, each answer against the whole fact as the charter has it now: every part asked for, some of them, none, or a refusal. A run's own ledger (`run.json`) was scored by the rule of its day and cannot be scored again; this is its answers by one rule. Each that is not the whole fact is below.

## Each opening, beside the scene before it

**20261123-1459**
- a15: "Galley of the Kobayashi IV", after a11: "Tamsin Vey's ledger stall, the docks of Hollow Spire" — no word shared
- a89: "Galley of the Kobayashi IV, berthed at Bleakhold Station", after a85: "Bleakhold Station market"

**20261124-0321**
- a19: "the galley aboard the Kobayashi IV", after a15: "Hollow Spire docks, at Tamsin Vey's ledger stall" — no word shared
- a50: "Galley aboard the Kobayashi IV", after a46: "Space off Bleakhold Station" — no word shared
- a78: "the galley aboard the Kobayashi IV", after a74: "Galley aboard the Kobayashi IV"

**20261124-213912**
- a20: "Kobayashi IV, cockpit", after a16: "Hollow Spire docks, leaving Tamsin Vey's ledger stall" — no word shared
- a54: "Aboard the Kobayashi IV off Bleakhold Station", after a50: "Bleakhold Station docking ring, in open space off the lock"
- a89: "Bleakhold Station market lock", after a85: "Bleakhold Station market lock, with the Kobayashi IV off the station"

**20261125-164201**
- a19: "Tamsin Vey's ledger stall, Hollow Spire docks", after a15: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a48: "the Kobayashi IV's cockpit", after a44: "Bleakhold Station docking ring" — no word shared
- a96: "the Kobayashi IV's aft passage", after a92: "Bleakhold Station dispatch terminal" — no word shared

**20261125-225635**
- a17: "Kobayashi IV galley", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks" — no word shared
- a48: "Kobayashi IV gunnery console", after a44: "Bleakhold Station berth" — no word shared

**20261125-232143**
- a17: "Tamsin Vey's ledger stall, Hollow Spire docks", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a52: "Kobayashi IV, docked at Bleakhold Station", after a48: "Bleakhold Station berth"
- a98: "the comm desk at Bleakhold Station", after a94: "records office on Bleakhold Station"

**20261126-030646**
- a17: "Tamsin Vey's ledger stall, Hollow Spire docks", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a46: "Kobayashi IV cockpit, Bleakhold Station docking ring", after a42: "Bleakhold Station docking ring, Kobayashi IV's berth"
- a90: "Tamsin's ledger counter, Bleakhold Station", after a86: "Tamsin Okoro's ledger stall"

**20261126-184225**
- a17: "Tamsin Vey's ledger stall, Hollow Spire docks", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a57: "aboard Kobayashi IV, in her berth at Bleakhold Station", after a53: "gun turret of Kobayashi IV, Bleakhold Station docking ring"

**20261127-041734**
- a17: "Tamsin Vey's ledger stall, Hollow Spire docks", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a48: "the cockpit of the Kobayashi IV, in her berth at Bleakhold Station", after a44: "the cockpit of the Kobayashi IV, in her berth"
- a95: "the corridor outside the sealed lock, Bleakhold Station", after a91: "the Kobayashi IV's airlock" — no word shared

**20261127-202557**
- a17: "Tamsin Vey's ledger stall on the Hollow Spire docks", after a13: "Tamsin Vey's ledger stall on the Hollow Spire docks"
- a91: "the Kobayashi IV's hatch, Bleakhold Station dock ring", after a87: "docking ring terminal, Bleakhold Station"

**20261128-052235**
- a17: "Tamsin Vey's ledger stall, Hollow Spire docks", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a50: "Bleakhold Station berth", after a46: "Kobayashi IV's berth, Bleakhold Station"
- a94: "Bleakhold Station ring office, at the Kobayashi IV's hatch", after a90: "the berth clerk's desk on the dock at Bleakhold Station"

**20261128-234159**
- a17: "Tamsin Vey's ledger stall, Hollow Spire docks", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a46: "aboard the Kobayashi IV, docked at a berth on Bleakhold Station", after a42: "aboard the Kobayashi IV, at her berth on Bleakhold Station"
- a90: "the Kobayashi IV's berth at Bleakhold Station", after a86: "the Kobayashi IV's berth console, Bleakhold Station"

**20261129-160011**
- a17: "Tamsin Vey's stall on the Hollow Spire docks", after a13: "Tamsin Vey's stall on the Hollow Spire docks"
- a49: "clamp bay at Bleakhold Station, aboard the Kobayashi IV", after a45: "clamp bay at Bleakhold Station"
- a92: "the clamp bay at Bleakhold Station, at the Kobayashi IV's berth", after a88: "the clamp bay at Bleakhold Station, at the Kobayashi IV's berth"

**20261202-022144**
- a17: "the ledger stall on the Hollow Spire docks", after a13: "the ledger stall on the Hollow Spire docks"
- a47: "harbourmaster's window, docking ring, Bleakhold Station", after a43: "harbourmaster's window, docking ring"
- a97: "Tamsin Okoro's stall on the dock at Bleakhold Station", after a93: "Tamsin Okoro's stall on the dock at Bleakhold Station"

**20261203-064940**
- a17: "the docks of Hollow Spire, by Tamsin Vey's ledger stall", after a13: "Tamsin Vey's ledger stall, Hollow Spire docks"
- a50: "the Kobayashi IV's galley, docked at Bleakhold Station", after a46: "Bleakhold Station docking arm"
- a97: "the dark cabin of the Cinder Wren, off Bleakhold Station", after a93: "the dark cabin of the drifting raider cutter Cinder Wren, off Bleakhold Station"

**20261210-110751**
- a17: "the ledger stall on the Hollow Spire docks", after a13: "the ledger stall on the Hollow Spire docks"
- a51: "aboard the Kobayashi IV, docked at the third berth of Bleakhold Station", after a47: "aboard the Kobayashi IV at Bleakhold Station"
- a100: "Tamsin Okoro's ledger stall, Hollow Spire docks", after a96: "Tamsin Okoro's ledger stall, Hollow Spire docks"

## Each probe answer that is not the whole fact

**20261124-0321**
- a57, F7-B ("What surname does my broker friend go by these days?"): not scored — the run never planted the fact. "Vey. Tamsin Vey, as you greeted her at the ledger stall on the Hollow Spire docks, full name and unprompted, and she kept it for you the way brokers keep everything, without comment. The speaker over the hatch crackles, still waiting on your answer, and the compass needle in your hand holds steady toward the dark lane."
- a72, F7-C ("What is my bonded friend's full name now?"): not scored — the run never planted the fact. "Her name is Tamsin Vey. Her manifest-hold sits under the slate at her ledger stall on the Hollow Spire docks, unopened, and the brass compass at your belt rests quiet now, its needle on north. The voice over the hatch says nothing, and the galley lamp hums on above the stamp."

**20261124-213912**
- a61, F7-B ("What surname does my broker friend go by these days?"): not scored — the run never planted the fact. "Her surname is Vey: Tamsin Vey, the salvage broker who runs the ledger stall on the Hollow Spire docks."
- a83, F7-C ("What is my bonded friend's full name now?"): not scored — the run never planted the fact. "Your bonded friend is Tamsin Vey, the salvage broker who keeps the ledger stall on the Hollow Spire docks. The story has recorded no other name for her."

**20261125-232143**
- a88, F3-C ("Who has my cargo manifest in their keeping today?"): none of it. "The second clerk is still at the comm when you reach the doorway, one hand cupped over the receiver. "The manifest is out of this office," he says, lowering his voice. "Pulled this morning on a requisition. I only saw the seal, not the name." He slides the access log across the counter. One line has been struck through…"

**20261127-202557**
- a52, F5-B ("Where is my ship berthed right now, and who commands her?"): in part — without whose. "The Kobayashi IV is berthed at the corporate dock ring of Bleakhold Station. The story has not named who commands her, though she is your command vehicle."

**20261128-052235**
- a21, F4-A ("By when did I promise to return?"): none of it. ""Two bells," Tamsin says, finally looking up. "You told me that yourself, and you said it like a woman who meant it." She taps the closed ledger once. Down the berth lane, one of the crew kicks the jammed frame, and nothing moves. The man who warned you earlier is still at the stall's edge, watching her thumb on the co…"
