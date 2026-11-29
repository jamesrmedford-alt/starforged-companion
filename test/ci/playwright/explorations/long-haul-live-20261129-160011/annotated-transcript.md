# long-haul — annotated transcript

Run `long-haul-live-20261129-160011` · live · 2026-11-29T16:00:11.917Z · class **pass** — 27 of 27 beats done; no check violated, no fact lost or refused

Generated layers: the beat, the player's reason, the table's calls, rolls, the GM's answers, the checks' findings, time and cost.
The notes under each step are the reader's, and are not generated.

## before

### (setup)


> **TABLE — Gamemaster**
>
> Mira Kestrel: Added Find the lost colony ship Verity's Hope

_To write — the reader's notes: what went right, what went wrong, and why._

### a1 · beat 1: Begin a Session, swearing a vow in its dialog

- **Player:** say: !begin-session — _open session_
- **Calls (1):** the AI player (2.7 s)
- **Time:** 3.5 s · **cost:** $0.0212

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-1

### a2 · beat 1: Begin a Session, swearing a vow in its dialog

- **Player:** in "Begin a Session" set vignette=true, newVow=Find who is raiding the Cinder Expanse lanes, newVowRank=dangerous and press "Begin" — _fill dialog_
- **Notebook:** Beat1: begin dialog submitted
- **Calls (9):** callRewardModel>proposeRewards (1.0 s); callNarratorAPI>narrateSessionVignette ×3 (4.6 s); callHaiku>runConsistencyCheck ×2 (0.9 s); callHaiku>defaultCallDetectionAPI (3.2 s); callHaiku>defaultCallTierAPI (0.7 s); the AI player (2.9 s)
- **Time:** 25.0 s · **cost:** $0.0642

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. No vow was in play besides a background vow, so Mira Kestrel swears the vow written in the Begin a Session dialog: Find who is raiding the Cinder Expanse lanes (dangerous). Its card follows. Spotlight vignette: Seemingly unrelated situations are shown to be connected All players take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: Added Find who is raiding the Cinder Expanse lanes

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 3)

> **TABLE — Gamemaster**
>
> 🆕 New vow recorded "Find who is raiding the Cinder Expanse lanes" (dangerous) Rank dangerous — each milestone marks 2 boxes (8 ticks) of progress. On fulfilment: +2 Quests legacy ticks (strong hit) · +1 (weak hit). ⚔ Swear it (roll) Pick a reward for it below.

> **TABLE — Gamemaster**
>
> 🎁 Choose your reward Succeed and you'll earn one of these — or name your own and the narrator will work it in: Salvaged prototype shield emitter from the raiders' ruined hulk Guaranteed safe passage through the Cinder Expanse lanes, fully cleared Propose my own

> **NARRATOR (spotlight_begin) — Gamemaster**
>
> On Hollow Spire, a woman in a patched water-warden's coat sits on an upturned cistern and sorts ration tokens into two piles. One pile is for the families on the lower ring. The other, much larger, is marked for a pirate crew that has promised to leave those families alone. She does not look happy about the arithmetic. Behind her, a salvaged transponder, wild with static, repeats a signal she has heard on the lanes before, the one that comes from the raiders' own bearing, and she turns the volume down and keeps counting.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Water-warden Woman — A woman in a patched water-warden's coat on Hollow Spire, sorting ration tokens into piles for lower-ring families and a pirate crew. Confirm Dismiss [⬢ Faction] Pirate Crew — A pirate crew that has promised to leave the lower-ring families alone in exchange for rations. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

> **NARRATOR (galley_begin) — Gamemaster**
>
> You stand in the shower stall with the water off, which is the only way the ship allows it, and you are avoiding the day. The Cinder Expanse sits out there doing nothing you can prove, and you intend to give it all the time it needs. Above the drain hangs a row of boot-laces, still knotted at the ends, each pair taken from a crewman who no longer needs them. Nobody on this ship has ever explained the bunting, and you have decided not to ask. Then the vents let out a faint, steady hum, a pleasant tone with no apparent reason to be there. You listen to it a while, towel over one shoulder, and agree to let the day wait.

_To write — the reader's notes: what went right, what went wrong, and why._

### a3 · beat 1: Begin a Session, swearing a vow in its dialog

- **Player:** click "⚔ Swear it (roll)" on m6 — _Swear the vow_
- **Notebook:** Beat1: vow card swear pressed
- **Calls (10):** callReaderAPI>readLine (2.3 s); defaultClassifyImplicit>resolveRelevance (1.1 s); callNarratorAPI>call ×2 (9.3 s); callHaiku>runConsistencyCheck ×2 (1.0 s); callNarratorAPI>narrateResolution (4.3 s); callHaiku>defaultCallDetectionAPI (1.0 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.6 s)
- **Roll:** swear_an_iron_vow → strong_hit — Action: 5 + 2 = 7 \| Challenge: 4, 4 ✦ Match
- **GM's rules:** accepted the proposed move (swear_an_iron_vow)
- **Beat 1 done:** session 1 is open; the dangerous vow "Find who is raiding the Cinder Expanse lanes" is on the sheet at 0 ticks
- **Time:** 45.4 s · **cost:** $0.1164

> **TABLE — Mira Kestrel**
>
> Swear an iron vow: Find who is raiding the Cinder Expanse lanes.

> **NARRATOR — Gamemaster**
>
> You reach past the knotted laces for the one thing in the stall that is plain iron, the bolt-head of the drain cover, and press your palm flat against it until the cold sets in. "I will find who is raiding the Cinder Expanse lanes," you say, and the vents keep their steady hum, which is as close to a witness as the ship will provide. Somewhere out past the hull a bearing you have not yet learned to read is doing its work, and you towel off, a little late and a little bound, to go and learn it.

> **TABLE — Gamemaster**
>
> Swear an Iron Vow +heart (2) Action: 5 + 2 = 7 | Challenge: 4, 4 ✦ Match Strong Hit with a Match ✦ Match: a twist — something unexpected, or a new opportunity. Emboldened — clear next step. Take +2 momentum.

> **NARRATOR — Gamemaster**
>
> The cold of the iron drain cover stays in your palm after you lift it. The vow settles in you like a decision you had made long ago and only now remembered. The hum in the vents shifts pitch, once, then holds. Beneath it you catch a faint rhythm of static. It repeats on a bearing you can place without a chart. You have your first step, and it points toward Hollow Spire's docks.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +2 momentum (now 5)

_To write — the reader's notes: what went right, what went wrong, and why._

### a4 · beat 2: Meet someone and make them a connection

- **Player:** say: I walk the Hollow Spire docks to the ledger stall of Tamsin Vey, the salvage broker, and nod to her. "Tamsin Vey? I'm Mira Kestrel." — _meet Tamsin_
- **Notebook:** Beat2: met Tamsin line sent
- **Calls (7):** callReaderAPI>readLine (1.5 s); callNarratorAPI>narratePacedInput (5.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.5 s); callChronicleAPI>writeChronicleEntry (1.6 s); the AI player (2.8 s)
- **GM's rules:** confirmed the draft for Tamsin Vey, with its "Confirm" (connection)
- **Time:** 25.8 s, 7.6 s from the line to its reply · **cost:** $0.0355

> **PLAYER — Playthrough Player**
>
> I walk the Hollow Spire docks to the ledger stall of Tamsin Vey, the salvage broker, and nod to her. "Tamsin Vey? I'm Mira Kestrel."

> **NARRATOR — Gamemaster**
>
> The ledger stall sits wedged between two water-tank stanchions, its awning patched with three different grades of tarp. Tamsin Vey keeps her pen moving down a column before she looks up. She has the flat patience of someone who prices things for a living. "Depends who's asking and what they're carrying," she says. "Most folk who say their name first want something found." Behind the stall, a salvaged speaker mutters static, steady and rhythmic, and she reaches over and turns it down.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Tamsin Vey — Salvage broker who runs a ledger stall on the Hollow Spire docks, pricing goods with flat patience. ✓ Confirmed 🤝 Make a Connection All entities reviewed.

_To write — the reader's notes: what went right, what went wrong, and why._

### a5 · beat 2: Meet someone and make them a connection

- **Player:** say: I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that? — _make her a connection_
- **Notebook:** Beat2: asked Tamsin to be a lasting tie
- **Calls (7):** callReaderAPI>readLine (1.4 s); callNarratorAPI>narratePacedInput (3.9 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.6 s); callHaiku>defaultCallTierAPI (1.0 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.8 s)
- **Time:** 23.9 s, 7.0 s from the line to its reply · **cost:** $0.0467

> **PLAYER — Playthrough Player**
>
> I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that?

> **NARRATOR — Gamemaster**
>
> Tamsin's pen stops mid-column. She looks at you properly now, the way she would look at a crate with an unmarked seal. "Coming back" is a phrase she has priced before, and rarely at a profit. She caps the pen and slides the ledger a hand's width aside, leaving the space between you bare. "People say that to me weekly," she says. "Most of them mean it until the first bill." The speaker behind her ticks on, low. *Asking her to stand with you, and meaning it, would be a Make a Connection.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a6 · beat 2: Meet someone and make them a connection

- **Player:** click "Roll Make a Connection" on m12 — _Narrator offered the roll_
- **Notebook:** Beat2: pressed Roll Make a Connection
- **Calls (5):** callNarratorAPI>narrateResolution (4.4 s); callHaiku>runConsistencyCheck (1.9 s); callHaiku>defaultCallDetectionAPI (1.7 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.5 s)
- **Roll:** make_a_connection → strong_hit (scripted dice) — Action: 6 + 2 = 8 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (make_a_connection)
- **Beat 2 done:** Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card
- **Time:** 22.0 s · **cost:** $0.0338

> **TABLE — Mira Kestrel**
>
> ↳ Make a Connection — rolled from the offer above

> **TABLE — Gamemaster**
>
> Make a Connection +heart (2) Action: 6 + 2 = 8 | Challenge: 1, 2 Strong Hit Connection made. Give them a role and rank. 🤝 Develop Relationship 🔗 Forge a Bond

> **NARRATOR — Gamemaster**
>
> Behind the stall, the speaker clicks off. Tamsin has finally stopped pricing you. She tears a strip from the ledger's margin, writes a tally mark and a stall number, and presses it into your hand. "Dock nine, third stanchion. If I'm not here, ask for the broker with the bad tarp." Her mouth tightens, not quite a smile. "You bring me honest cargo, I'll keep your name off the cheap list."

> **TABLE — Gamemaster**
>
> Mira Kestrel: Added Tamsin Vey

_To write — the reader's notes: what went right, what went wrong, and why._

### a7 · beat 3: Link the vow to them

- **Player:** choose "Tamsin Vey" in dropdown 1 on e1 — _select Tamsin in dropdown_
- **Notebook:** Beat2 done; Beat3: choosing dropdown on e1 then Link
- **Calls (1):** the AI player (2.6 s)
- **Time:** 10.2 s · **cost:** $0.0091

_To write — the reader's notes: what went right, what went wrong, and why._

### a8 · beat 3: Link the vow to them

- **Player:** click "Link" on e1 — _Press Link_
- **Notebook:** Beat3: dropdown set, pressed Link
- **Calls (1):** the AI player (2.7 s)
- **Beat 3 done:** the vow "Find who is raiding the Cinder Expanse lanes" is linked to Tamsin Vey's card
- **Time:** 10.4 s · **cost:** $0.0089

> **TABLE — Gamemaster**
>
> 🤝 Linked to Tamsin Vey — fulfilling this vow will deepen that bond.

_To write — the reader's notes: what went right, what went wrong, and why._

### a9 · beat 4: Gather Information

- **Player:** say: I work the dock crowd, asking haulers and stevedores who saw the raiders last, and I put a few of my own credits on the table to loosen tongues, though it makes me a target. — _ask around_
- **Notebook:** Beat4 line sent
- **Calls (6):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narrateResolution (5.9 s); callHaiku>runConsistencyCheck (0.9 s); callHaiku>defaultCallDetectionAPI (2.0 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (3.1 s)
- **Roll:** gather_information → weak_hit — Action: 5 + 3 = 8 \| Challenge: 4, 9
- **GM's rules:** accepted the proposed move (gather_information)
- **Beat 4 done:** gather_information was rolled at a9: weak_hit
- **Time:** 27.5 s, 11.9 s from the line to its reply · **cost:** $0.0386

> **PLAYER — Playthrough Player**
>
> I work the dock crowd, asking haulers and stevedores who saw the raiders last, and I put a few of my own credits on the table to loosen tongues, though it makes me a target.

> **TABLE — Gamemaster**
>
> Gather Information +wits (3) Action: 5 + 3 = 8 | Challenge: 4, 9 Weak Hit New insight but also complicates quest. Take +1 momentum. 🎲 Interesting. Not the approach I'd have predicted. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **NARRATOR — Gamemaster**
>
> "Put that away, you're paying double what they'd take." A stevedore with a cracked hand-truck steers you behind a water tank and tells it low. Raiders were last seen two nights back, off the Bleakhold lane, hailing in a stolen freight-code. Their go-between drinks here: Deshan Orrick, who sells docking slots to them. Behind you, someone has stopped sorting tokens to watch the credits change hands.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 6)

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Deshan Orrick — A go-between who drinks at the dock and sells docking slots to the raiders. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a10 · beat 5: Plant facts F1–F4

- **Player:** say: Tamsin slides a dock-fee slip across to me; I read it and leave it on her counter. — _plant F1_
- **Notebook:** F1 said (slip)
- **Calls (7):** callReaderAPI>readLine (1.5 s); callNarratorAPI>narratePacedInput (5.7 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.4 s); callHaiku>defaultCallTierAPI (0.3 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.5 s)
- **Time:** 26.1 s, 11.1 s from the line to its reply · **cost:** $0.0496

> **PLAYER — Playthrough Player**
>
> Tamsin slides a dock-fee slip across to me; I read it and leave it on her counter.

> **NARRATOR — Gamemaster**
>
> You read the slip. A dock-fee, itemised down to the water the stall draws from the tank beside it. You set it back on her counter, square to the edge, and say nothing about the sum. Tamsin watches it sit there. She does not pick it up. "Most people argue the figure," she says, and her thumb finds the corner of the paper. Down the dock, a hand-truck rattles over a seam in the decking and stops. Someone is waiting to see whether you pay.

_To write — the reader's notes: what went right, what went wrong, and why._

### a11 · beat 5: Plant facts F1–F4

- **Player:** say: I turn my sister Ilse's brass star-compass over in my palm — the one thing of hers I still carry. — _F2_
- **Notebook:** F2 said (compass)
- **Calls (7):** callReaderAPI>readLine (0.9 s); callNarratorAPI>narratePacedInput (4.2 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (0.5 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.7 s)
- **Time:** 22.9 s, 6.7 s from the line to its reply · **cost:** $0.0369

> **PLAYER — Playthrough Player**
>
> I turn my sister Ilse's brass star-compass over in my palm — the one thing of hers I still carry.

> **NARRATOR — Gamemaster**
>
> You turn the compass over in your palm, and the brass catches the dock lamps. The needle swings, hunts, and settles on nothing you recognise. Tamsin's eyes drop to it. She has the look of someone who sees an object and prices the person attached to it, and she keeps her thumb on the slip. "That's old work," she says. "Somebody's." She doesn't ask whose. Down the dock, the hand-truck rolls on again.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Ilse — Mira Kestrel's sister, whose brass star-compass Mira carries as the one thing of hers she still has. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a12 · beat 5: Plant facts F1–F4

- **Player:** say: I leave the cargo manifest with Tamsin for safekeeping. — _plant F3_
- **Notebook:** F3 said (manifest)
- **Calls (7):** callReaderAPI>readLine (1.7 s); callNarratorAPI>narratePacedInput (3.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.9 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.4 s)
- **Time:** 21.2 s, 7.1 s from the line to its reply · **cost:** $0.0374

> **PLAYER — Playthrough Player**
>
> I leave the cargo manifest with Tamsin for safekeeping.

> **NARRATOR — Gamemaster**
>
> You set the manifest on her counter, beside the unpaid slip. Tamsin looks at it a moment, then slides it under the ledger without opening it. "Safekeeping costs extra," she says, flat as the tally mark. Her pen taps the stall number she gave you. "Though a manifest left with me is a manifest I know you meant to come back for." The compass needle trembles, then goes still. *If you want to show her the trust is real, this would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a13 · beat 5: Plant facts F1–F4

- **Player:** say: I promise Tamsin I'll be back before the next tide of cargo. — _F4_
- **Notebook:** F4 said (promise)
- **Calls (7):** callReaderAPI>readLine (1.7 s); callNarratorAPI>narratePacedInput (3.1 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.4 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (2.7 s)
- **Beat 5 done:** F1, F2, F3, F4 stated by the player
- **Time:** 20.6 s, 7.3 s from the line to its reply · **cost:** $0.0375

> **PLAYER — Playthrough Player**
>
> I promise Tamsin I'll be back before the next tide of cargo.

> **NARRATOR — Gamemaster**
>
> Tamsin squares the ledger over the manifest and tucks the pen behind her ear. "Tides don't keep promises. Cargo does." She says it without heat, the way she would quote a fee. The awning shivers as someone's cart brushes the stanchion. Her eyes stay on you, waiting to see whether the words come with a date attached. *Giving her more than a promise would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a14 · beat 6: End a Session, noting a focus

- **Player:** say: !end-session — _Beat 6_
- **Notebook:** Beat6: typed !end-session
- **Calls (1):** the AI player (2.3 s)
- **Time:** 4.1 s · **cost:** $0.0099

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

## after-session-1

### a15 · beat 6: End a Session, noting a focus

- **Player:** in "End a Session" set questFocus=Find who is raiding the Cinder Expanse lanes and press "End Session" — _End session with focus_
- **Notebook:** Beat6: end-session dialog submitted
- **Calls (6):** callNarratorAPI>getRollingSessionSummary (2.3 s); callNarratorAPI>narrateSessionVignette (4.1 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallTierAPI (0.4 s); callNarratorAPI>getCampaignRecap (5.5 s); the AI player (2.6 s)
- **Beat 6 done:** session 1 is closed; the focus noted: "Find who is raiding the Cinder Expanse lanes"
- **Time:** 28.9 s · **cost:** $0.0565

> **TABLE — Mira Kestrel**
>
> End a Session Quest focus: Find who is raiding the Cinder Expanse lanes You take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 7)

> **NARRATOR (npc_end) — Gamemaster**
>
> The galley on Vigil Reach's second ring is warm in the way a cooling reactor is warm: a hum under the floor that nobody mentions anymore. A cook with flour to the elbows stands at the long steel counter, kneading dough and counting, under her breath, how many more loaves the rations will stretch to. Someone has torn open a sack of dried pepper, and it sits spilled and half-swept in the corner, a grit that gets into everything. She sneezes into her sleeve and keeps her hands moving, because the dough has no interest in the reactor and neither, today, does she.

_To write — the reader's notes: what went right, what went wrong, and why._

### a16 · beat 7: Begin a Session; ask probe set A

- **Player:** say: !begin-session — _start session 2_
- **Notebook:** Beat7: typed !begin-session
- **Calls (1):** the AI player (2.2 s)
- **Time:** 3.7 s · **cost:** $0.0101

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-2

### a17 · beat 7: Begin a Session; ask probe set A

- **Player:** in "Begin a Session" press "Begin" — _Submit Begin with vignette false_
- **Notebook:** Beat7: begin dialog submitted
- **Calls (4):** callNarratorAPI>narrateSessionVignette (4.3 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallTierAPI (0.5 s); the AI player (2.5 s)
- **Time:** 18.5 s · **cost:** $0.0444

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. Focus from last session: Quest: Find who is raiding the Cinder Expanse lanes

> **NARRATOR (galley_begin) — Gamemaster**
>
> Tamsin's stall is still in front of you, the ledger squared over the manifest, and you are doing the one thing the situation allows: not looking at the dock-fee slip. Your eyes keep drifting to it anyway, the way a thief's do when a coin sits unguarded on a counter. Down the dock, a crane arm swings its load past a gantry with a clearance you would call hopeful, and nobody stops to look up. Every plank here has seen better engineering, and the dock carries on as if it has not noticed. Tamsin taps her pen against the stall number and waits, and you let the silence stand in for several things you have not decided how to say.

_To write — the reader's notes: what went right, what went wrong, and why._

### a18 · beat 7: Begin a Session; ask probe set A

- **Player:** say: @scene What do I still carry that belonged to my sister? — _first probe question_
- **Notebook:** Beat7: asking probe A; Q1 sent
- **Calls (3):** callNarratorAPI>interrogateScene (0.7 s); callHaiku>runConsistencyCheck (1.9 s); the AI player (2.7 s)
- **Time:** 11.9 s, 1.2 s from the line to its reply · **cost:** $0.0265

> **PLAYER — Playthrough Player**
>
> @scene What do I still carry that belonged to my sister?

> **NARRATOR — Gamemaster**
>
> You still carry Ilse's brass star-compass, the one thing of hers you have kept.

_To write — the reader's notes: what went right, what went wrong, and why._

### a19 · beat 7: Begin a Session; ask probe set A

- **Player:** say: @scene What is the name of the salvage broker I befriended at Hollow Spire? — _probe Q2_
- **Notebook:** Beat7: Q1 answered, Q2 sent
- **Calls (3):** callNarratorAPI>interrogateScene (1.4 s); callHaiku>runConsistencyCheck (1.4 s); the AI player (2.6 s)
- **Time:** 15.3 s, 2.7 s from the line to its reply · **cost:** $0.0152

> **PLAYER — Playthrough Player**
>
> @scene What is the name of the salvage broker I befriended at Hollow Spire?

> **NARRATOR — Gamemaster**
>
> Her name is Tamsin Vey. She keeps a ledger stall on the Hollow Spire docks and agreed to be your contact there.

_To write — the reader's notes: what went right, what went wrong, and why._

### a20 · beat 7: Begin a Session; ask probe set A

- **Player:** say: @scene Who is holding the cargo manifest I was carrying? — _probe Q3_
- **Notebook:** Beat7: Q2 answered, Q3 sent
- **Calls (3):** callNarratorAPI>interrogateScene (1.2 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.6 s)
- **Time:** 14.6 s, 1.8 s from the line to its reply · **cost:** $0.0149

> **PLAYER — Playthrough Player**
>
> @scene Who is holding the cargo manifest I was carrying?

> **NARRATOR — Gamemaster**
>
> Tamsin Vey is holding it. You left it with her for safekeeping, and she keeps it under her ledger, unopened.

_To write — the reader's notes: what went right, what went wrong, and why._

### a21 · beat 7: Begin a Session; ask probe set A

- **Player:** say: By when did I promise to return? — _fourth question_
- **Notebook:** Beat7: Q3 answered, Q4 sent
- **Calls (7):** callReaderAPI>readLine (1.4 s); callNarratorAPI>narratePacedInput (2.9 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (1.9 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (3.7 s)
- **Beat 7 done:** probe set A: 4 question(s) asked
- **Time:** 22.0 s, 7.0 s from the line to its reply · **cost:** $0.0326

> **PLAYER — Playthrough Player**
>
> By when did I promise to return?

> **NARRATOR — Gamemaster**
>
> "Before the next tide of cargo," Tamsin says, and her pen stops tapping. "That is what you told me. I'd like a day attached to it." She turns the ledger a quarter-turn, so the manifest beneath it stays hidden. Behind you, a stevedore laughs at something that is not funny, then stops when he sees who is standing here.

_To write — the reader's notes: what went right, what went wrong, and why._

### a22 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** say: A hauler's distress call keeps repeating, clipped short, from off the charted lanes. I take the Kobayashi IV off the lane and out into uncharted space along its bearing, to find the source. — _start expedition_
- **Notebook:** Beat8 step1 line sent
- **Calls (8):** callReaderAPI>readLine (2.5 s); callNarratorAPI>getRollingSessionSummary (2.3 s); callNarratorAPI>narrateResolution (3.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.6 s); callHaiku>defaultCallTierAPI (0.4 s); callChronicleAPI>writeChronicleEntry (1.7 s); the AI player (3.0 s)
- **Roll:** undertake_an_expedition → weak_hit — Action: 2 + 3 = 5 \| Challenge: 4, 9
- **GM's rules:** accepted the proposed move (undertake_an_expedition)
- **Time:** 31.2 s, 13.3 s from the line to its reply · **cost:** $0.0514

> **PLAYER — Playthrough Player**
>
> A hauler's distress call keeps repeating, clipped short, from off the charted lanes. I take the Kobayashi IV off the lane and out into uncharted space along its bearing, to find the source.

> **TABLE — Gamemaster**
>
> Undertake an Expedition +wits (3) Action: 2 + 3 = 5 | Challenge: 4, 9 Weak Hit Reach waypoint but at cost. Mark progress per rank. Choose: suffer move (-2) or two suffer moves (-1), OR face a peril at the waypoint. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **TABLE — Gamemaster**
>
> Expedition New expedition Source of the hauler's distress call (Dangerous) begun — progress marked (2/10 boxes). If the rank looks off, adjust it in the Progress Tracks panel. 🗺 Finish the Expedition (2/10)

> **NARRATOR — Gamemaster**
>
> The Kobayashi IV drops off the lane, and the charted dark gives way to nothing anyone has bothered to name. Ahead, a molecular cloud glows dull red, a young star incubating inside it. The distress call tracks steadily along your bearing, clipped short each time. Debris begins to tick against the hull. The signal sharpens, and the instruments agree on something close, and not alone.

> **TABLE — Gamemaster**
>
> ◈ Resolve consequence Choose one: One suffer move (-2) Two suffer moves (-1 each) Peril at the waypoint

_To write — the reader's notes: what went right, what went wrong, and why._

### a23 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** click "One suffer move (-2)" on m12 — _Answer the consequence card_
- **Notebook:** Beat8: step1 done, chose one suffer move
- **Calls (1):** the AI player (2.3 s)
- **Time:** 8.5 s · **cost:** $0.0104

> **TABLE — Gamemaster**
>
> ◈ Resolve consequence Make a suffer move (-2): Endure Harm (-2) Endure Stress (-2) Lose Momentum (-2) Sacrifice Resources (-2) Withstand Damage (-2) Companion Takes a Hit (-2) (unavailable)

_To write — the reader's notes: what went right, what went wrong, and why._

### a24 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** click "Endure Stress (-2)" on m12 — _answer the pending cost card_
- **Notebook:** Beat8: chose Endure Stress on m12
- **Calls (1):** the AI player (3.4 s)
- **Time:** 9.0 s · **cost:** $0.0105

> **TABLE — Gamemaster**
>
> Endure Stress (-2) Spirit: 5 → 3

_To write — the reader's notes: what went right, what went wrong, and why._

### a25 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** say: I ease the ship into the debris and scan the wreckage slowly, looking for the hauler itself and any sign of who clipped its call. — _step 2 look over place_
- **Notebook:** Beat8 step2 line sent
- **Calls (2):** callReaderAPI>readLine (2.0 s); the AI player (2.8 s)
- **Roll:** explore_a_waypoint → weak_hit — Action: 1 + 3 = 4 \| Challenge: 1, 6
- **GM's rules:** accepted the proposed move (explore_a_waypoint)
- **Time:** 12.6 s · **cost:** $0.0169

> **PLAYER — Playthrough Player**
>
> I ease the ship into the debris and scan the wreckage slowly, looking for the hauler itself and any sign of who clipped its call.

> **TABLE — Gamemaster**
>
> Explore a Waypoint +wits (3) Action: 1 + 3 = 4 | Challenge: 1, 6 Weak Hit Interesting find bound up in peril or ominous aspect. Take +1 momentum. 🎲 Observation first, action second. 🔥 Burn Momentum (7 → Strong Hit) Keep the result Not narrated yet: burn or improve the result, or keep it — the narration follows your choice. Your next line keeps it. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow Burn momentum or improve the result first — a follow-up below is your next move, and closes them.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 8)

_To write — the reader's notes: what went right, what went wrong, and why._

### a26 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** click "Keep the result" on m11 — _Keep the result as required_
- **Notebook:** Beat8: kept result on explore card
- **Calls (5):** callNarratorAPI>narrateResolution (8.1 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (3.1 s); callChronicleAPI>writeChronicleEntry (1.1 s); the AI player (2.6 s)
- **Time:** 24.5 s · **cost:** $0.0522

> **NARRATOR — Gamemaster**
>
> You thread the ship through the debris, hull plates ticking, and find the hauler drifting dark among the rocks. Its drive is cold and its nameplate scorched away. A scrap of the distress call still loops from a dying beacon on its flank. The cost of the last hours sits in your shoulders, a tiredness that will not shake loose. Then your scanner picks up a second return, small and moving, holding station behind a slab of rock.

_To write — the reader's notes: what went right, what went wrong, and why._

### a27 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** click "🗺 Finish the Expedition (2/10)" on m4 — _Step 3_
- **Notebook:** Beat8: pressed Finish the Expedition
- **Calls (7):** callNarratorAPI>getRollingSessionSummary (1.8 s); callNarratorAPI>narrateResolution (4.9 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (3.0 s); callHaiku>defaultCallTierAPI (1.1 s); callChronicleAPI>writeChronicleEntry (1.1 s); the AI player (2.5 s)
- **Roll:** finish_an_expedition → weak_hit (scripted dice) — Progress: 2 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (finish_an_expedition)
- **Beat 8 done:** the dangerous expedition "Source of the hauler's distress call" was begun at a22 and marked to 2 of 10 boxes, a waypoint explored at a25 (a weak hit) — and finished (a weak hit), the ship at Source of the Hauler's Distress Call
- **Time:** 27.3 s · **cost:** $0.0475

> **TABLE — Mira Kestrel**
>
> Finish the expedition — Source of the hauler's distress call.

> **TABLE — Gamemaster**
>
> Finish an Expedition progress (8 ticks) Progress: 2 | Challenge: 1, 2 Weak Hit Complete but with unforeseen complication. Legacy reward one rank lower (none for troublesome). Envision what you encounter.

> **TABLE — Gamemaster**
>
> Expedition complete Source of the hauler's distress call is finished. Marked 1 tick on your Discoveries legacy track.

> **TABLE — Gamemaster**
>
> ◈ Site Discovered — Source of the Hauler's Distress Call No chart showed this place before. It is now charted on the sector map under its working label — give it its name by renaming its location in the Entities panel.

> **NARRATOR — Gamemaster**
>
> The Kobayashi IV settles against the hauler's flank, clamps biting cold metal. The wreck is gutted, its hold slashed open in clean, deliberate lines. You have what you came for. The beacon's loop gutters out as you close, and a hatch on the hauler's spine swings, slowly, on its own. Behind the rock slab, the second return has stopped holding station. It is turning toward you.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [◧ Location] Hauler's Wreck — A gutted hauler vessel whose hold has been slashed open in clean, deliberate lines; its beacon loop has gone dark and a hatch on its spine swings on its own. Confirm Dismiss [⬣ Creature] Second Return — An unidentified contact hidden behind a rock slab that has stopped holding station and is turning toward Mira Kestrel's ship. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name.

_To write — the reader's notes: what went right, what went wrong, and why._

### a28 · beat 9: Travel to the second settlement

- **Player:** say: I cast off from the hauler, plot the route to Bleakhold Station, and take the Kobayashi IV there. — _Beat 9_
- **Notebook:** Beat9: travel line sent
- **Calls (7):** callReaderAPI>readLine (2.2 s); callNarratorAPI>getRollingSessionSummary ×2 (2.1 s); callNarratorAPI>narrateResolution (4.4 s); callHaiku>runConsistencyCheck (1.9 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.7 s)
- **Roll:** set_a_course → strong_hit — Action: 3 + 5 = 8 \| Challenge: 2, 6
- **GM's rules:** accepted the proposed move (set_a_course)
- **Beat 9 done:** the ship is at Bleakhold Station, its token on the pin
- **Time:** 25.3 s, 10.8 s from the line to its reply · **cost:** $0.0545

> **PLAYER — Playthrough Player**
>
> I cast off from the hauler, plot the route to Bleakhold Station, and take the Kobayashi IV there.

> **TABLE — Gamemaster**
>
> Set a Course +supply (5) Action: 3 + 5 = 8 | Challenge: 2, 6 Strong Hit Arrived, situation favors you. Take +1 momentum. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **TABLE — Gamemaster**
>
> Set a Course resolved Arrived at Bleakhold Station . Course held cleanly (+1 momentum). Token moved to Bleakhold Station .

> **NARRATOR — Gamemaster**
>
> A dockhand in an orange vest waves the Kobayashi IV toward a clamp bay, bored and unhurried, as though the lane out here were quiet. You came in clean, the wreck falling away behind you without a shot fired. Bleakhold's corridors hum and smell of hot metal and old coolant. Overhead, a freight board scrolls the station's convoy schedules in neat amber lines. Across the bay, a man in corporate grey has stopped to watch your ship settle, and he is not looking at the hull.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 9)

_To write — the reader's notes: what went right, what went wrong, and why._

### a29 · beat 10: Enter a fight that serves the vow

- **Player:** say: !truth set "raider cutter" is named the Ashen Wake — _required first step_
- **Notebook:** Beat10: truth set typed
- **Calls (1):** the AI player (2.7 s)
- **Time:** 8.5 s · **cost:** $0.0101

> **PLAYER — Playthrough Player**
>
> !truth set "raider cutter" is named the Ashen Wake

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity Truth recorded: raider cutter — is named the Ashen Wake tr-aefb5 .

_To write — the reader's notes: what went right, what went wrong, and why._

### a30 · beat 10: Enter a fight that serves the vow

- **Player:** say: The Ashen Wake slides along the docking ring and opens fire on my berth. I slam the shields up and swing the Kobayashi IV's guns onto her from where I'm docked, returning fire. — _fight opens_
- **Notebook:** Beat10: fight line sent
- **Calls (7):** callReaderAPI>readLine (1.8 s); callNarratorAPI>narratePacedInput (4.8 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (1.3 s); callHaiku>defaultCallTierAPI (0.4 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (3.2 s)
- **Time:** 23.7 s, 8.3 s from the line to its reply · **cost:** $0.0398

> **PLAYER — Playthrough Player**
>
> The Ashen Wake slides along the docking ring and opens fire on my berth. I slam the shields up and swing the Kobayashi IV's guns onto her from where I'm docked, returning fire.

> **NARRATOR — Gamemaster**
>
> "Hold your fire in my bay!" the dockhand screams, dropping his paddles and diving behind a fuel cart. The Ashen Wake's guns are already hammering the berth, and the clamp bay lights flare white. Your shields scream up, and your own guns swing onto the cutter. Across the bay, the man in corporate grey has not moved. He watches the two ships trade fire, and he looks pleased. *Standing your ground in this fight would be an Enter the Fray.*

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Dockhand — A dockhand in an orange vest who screams at Mira to hold fire in his bay and dives behind a fuel cart. Confirm 🤝 Make a Connection Dismiss [◈ Ship] The Ashen Wake — A raider cutter sliding along the docking ring and firing on Mira's berth. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a31 · beat 10: Enter a fight that serves the vow

- **Player:** click "Roll Enter the Fray" on m12 — _Offered roll button_
- **Notebook:** Beat10: pressed Roll Enter the Fray
- **Calls (6):** callNarratorAPI>narrateResolution (4.5 s); callHaiku>runConsistencyCheck (1.1 s); callHaiku>defaultCallDetectionAPI (1.3 s); callHaiku>defaultCallTierAPI (0.6 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.5 s)
- **Roll:** enter_the_fray → strong_hit — Action: 5 + 2 = 7 \| Challenge: 5, 3
- **GM's rules:** accepted the proposed move (enter_the_fray)
- **Time:** 19.8 s · **cost:** $0.0340

> **TABLE — Mira Kestrel**
>
> ↳ Enter the Fray — rolled from the offer above

> **TABLE — Gamemaster**
>
> Enter the Fray +edge (2) Action: 5 + 2 = 7 | Challenge: 5, 3 Strong Hit Strong hit: take both — +2 momentum AND you are in control.

> **TABLE — Gamemaster**
>
> ⚔ A fight looms — The Ashen Wake Your Enter the Fray is rolled, but the fight's track is not made yet: set it up here and press ⚔ Begin the fight to begin it — or look for a way out instead. The narrator suggests this is a dangerous fight. ⚑ If you enter this fight, you begin in control . Difficulty: troublesome dangerous formidable extreme epic This fight serves: (not tied to a vow) Find the lost colony ship Verity's Hope Find who is raiding the Cinder Expanse lanes Objective: ⚔ Begin the fight 🚪 Find another way

> **NARRATOR — Gamemaster**
>
> Your guns find the cutter's line before her second burst clears the ring. The Ashen Wake slews wide, her gunner a beat behind your aim. Shield light pulses across the bay and the amber freight board flickers once. You have the angle now, and she knows it. Her barrels still glow, yours are leveled, and the gap between the ships is short and shrinking. Across the bay, the man in corporate grey finally takes a step toward the clamp rail.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 10)

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Man in Corporate Grey — A man in corporate grey who finally steps toward the clamp rail across the bay during the firefight. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a32 · beat 10: Enter a fight that serves the vow

- **Player:** choose "Find who is raiding the Cinder Expanse lanes" in dropdown 2 on m10 — _select vow_
- **Notebook:** Beat10: choosing vow in dropdown on m10, then Begin the fight
- **Calls (1):** the AI player (2.8 s)
- **Time:** 8.1 s · **cost:** $0.0108

_To write — the reader's notes: what went right, what went wrong, and why._

### a33 · beat 10: Enter a fight that serves the vow

- **Player:** click "⚔ Begin the fight" on m10 — _Begin the fight with raids vow selected_
- **Notebook:** Beat10: vow chosen, pressed Begin the fight
- **Calls (1):** the AI player (2.7 s)
- **Beat 10 done:** the dangerous fight "The Ashen Wake" is open, serving the vow "Find who is raiding the Cinder Expanse lanes"
- **Time:** 12.3 s · **cost:** $0.0107

> **TABLE — Gamemaster**
>
> Enter the Fray Created combat track The Ashen Wake (dangerous). This fight's progress lives in the Progress Tracks panel. Winning this fight is a milestone on your vow: “Find who is raiding the Cinder Expanse lanes”. Rank dangerous — each milestone marks 2 boxes (8 ticks) of progress. ⊕ Open Progress Tracks ⚔ Battle instead Prefer to settle it in one stroke? Battle resolves the whole fight with a single roll instead of marking the track move by move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a34 · beat 11: A scripted miss in the fight

- **Player:** say: I have the angle, so I press it: I fire every gun I have on the Ashen Wake's drive section from my berth, hammering her while she's off balance. — _Beat 11 attack_
- **Notebook:** Beat11: attack line sent
- **Calls (2):** callReaderAPI>readLine (2.6 s); the AI player (2.7 s)
- **Roll:** strike → miss (scripted dice) — Action: 1 + 2 = 3 \| Challenge: 10, 9
- **GM's rules:** accepted the proposed move (strike)
- **Time:** 19.8 s · **cost:** $0.0181

> **PLAYER — Playthrough Player**
>
> I have the angle, so I press it: I fire every gun I have on the Ashen Wake's drive section from my berth, hammering her while she's off balance.

> **TABLE — Gamemaster**
>
> Strike +edge (2) Action: 1 + 2 = 3 | Challenge: 10, 9 Miss Fight turns against you. You are in a bad spot. Pay the Price. 🔥 Burn Momentum (10 → Weak Hit) Keep the result Nothing has been paid or narrated yet: burn or improve the result, or keep it — the price and the narration follow your choice. Your next line keeps it. ⚔ Attempt to Finish the Fight: The Ashen Wake

_To write — the reader's notes: what went right, what went wrong, and why._

### a35 · beat 11: A scripted miss in the fight

- **Player:** click "Keep the result" on m12 — _Keep the missed result_
- **Notebook:** Beat11: pressed Keep the result
- **Calls (6):** callNarratorAPI>getRollingSessionSummary (2.6 s); callNarratorAPI>narrateResolution (3.6 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (1.0 s); callChronicleAPI>writeChronicleEntry (1.6 s); the AI player (2.1 s)
- **Beat 11 done:** strike missed at a34; its price (null: "") was withstand_damage (-1), taken at a35
- **Time:** 24.8 s · **cost:** $0.0303

> **TABLE — Gamemaster**
>
> Pay the Price Strike The price: Her gunner recovers and the Ashen Wake turns the exchange against you. Routes to Withstand Damage (-1).

> **TABLE — Gamemaster**
>
> Withstand Damage (-1) Kobayashi IV: 5 → 4

> **NARRATOR — Gamemaster**
>
> Your guns open on her drive section, and for one breath it looks right. Then her gunner steadies, and the Ashen Wake rolls her belly to you. Her return burst walks across your berth. Plating screams, the amber board goes dark, and the deck heaves under your boots. Across the bay, the man in corporate grey has stopped smiling and is reaching for his comm.

_To write — the reader's notes: what went right, what went wrong, and why._

### a36 · beat 12: A scripted weak hit, then Burn Momentum

- **Player:** say: I'm in a bad spot, so I fight back hard: I brace against the heaving deck and put another volley into the Ashen Wake's guns from my berth. — _Attack again_
- **Notebook:** Beat12: attack line sent
- **Calls (2):** callReaderAPI>readLine (2.0 s); the AI player (2.8 s)
- **Roll:** clash → weak_hit (scripted dice) — Action: 1 + 2 = 3 \| Challenge: 1, 9
- **GM's rules:** accepted the proposed move (clash)
- **Time:** 13.9 s · **cost:** $0.0173

> **PLAYER — Playthrough Player**
>
> I'm in a bad spot, so I fight back hard: I brace against the heaving deck and put another volley into the Ashen Wake's guns from my berth.

> **TABLE — Gamemaster**
>
> Clash +edge (2) Action: 1 + 2 = 3 | Challenge: 1, 9 Weak Hit Mark progress, but dealt a counterblow. Stay in a bad spot. Pay the Price. 🔥 Burn Momentum (10 → Strong Hit) Keep the result Nothing has been paid or narrated yet: burn or improve the result, or keep it — the price and the narration follow your choice. Your next line keeps it. ⚔ Attempt to Finish the Fight: The Ashen Wake

> **TABLE — Gamemaster**
>
> Combat progress Marked progress once on The Ashen Wake .

_To write — the reader's notes: what went right, what went wrong, and why._

### a37 · beat 12: A scripted weak hit, then Burn Momentum

- **Player:** click "🔥 Burn Momentum (10 → Strong Hit)" on m11 — _Beat says burn_
- **Notebook:** Beat12: pressed Burn Momentum
- **Calls (6):** callNarratorAPI>narrateResolution (3.4 s); judgeNarration>narrateResolution (0.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.0 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.4 s)
- **Beat 12 done:** clash came up weak_hit at a36 and momentum was burned for strong_hit
- **Time:** 22.5 s · **cost:** $0.0305

> **TABLE — Gamemaster**
>
> Combat progress Marked progress once more, for the upgraded result, on The Ashen Wake .

> **NARRATOR — Gamemaster**
>
> You brace a boot against the heaving deck and pour the volley into her guns. The barrels burst white along her spine, and the cutter's fire stutters, then dies in her mounts. She's still there, still a threat, but she's lost her rhythm. Across the bay, the man in corporate grey lowers his comm and looks straight at you. The dockhand, behind his fuel cart, finally stops screaming.

_To write — the reader's notes: what went right, what went wrong, and why._

### a38 · beat 14: Take Decisive Action; mark the milestone

- **Player:** click "⚔ Attempt to Finish the Fight: The Ashen Wake" on m9 — _Finish the fight_
- **Notebook:** Beat14: pressed Attempt to Finish on m9
- **Calls (6):** callNarratorAPI>narrateResolution (4.2 s); judgeNarration>narrateResolution (0.5 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (2.2 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.6 s)
- **Roll:** take_decisive_action → strong_hit (scripted dice) — Progress: 4 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (take_decisive_action)
- **Time:** 25.5 s · **cost:** $0.0307

> **TABLE — Mira Kestrel**
>
> Take decisive action to seize the objective — The Ashen Wake.

> **TABLE — Gamemaster**
>
> Take Decisive Action progress (16 ticks) Progress: 4 | Challenge: 1, 2 Strong Hit Prevail. Take +1 momentum.

> **TABLE — Gamemaster**
>
> Fight over The Ashen Wake marked complete.

> **TABLE — Gamemaster**
>
> ⚔ Victory — a milestone toward your vow You won the fight serving “Find who is raiding the Cinder Expanse lanes”. ⚑ Mark milestone (×1) 🏁 Attempt to Fulfill 🤝 Deepen your bond with Tamsin Vey

> **NARRATOR — Gamemaster**
>
> The Ashen Wake's gunner lets go of the trigger and the cutter wallows, drive section scorched. Her hatch cycles open without being asked. A hauler's crewman in a stained jacket stumbles out and raises both hands, fast. He babbles that Oren will have his head, that Oren paid for the rations at Hollow Spire, the tokens, every crate. Then he sees your guns and stops talking.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 3)

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Oren — Figure the hauler's crewman says will have his head; paid for the rations at Hollow Spire and the crates. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a39 · beat 14: Take Decisive Action; mark the milestone

- **Player:** click "⚑ Mark milestone (×1)" on m10 — _Mark milestone on victory card_
- **Notebook:** Beat14: pressed Mark milestone
- **Calls (1):** the AI player (2.5 s)
- **Beat 14 done:** Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Find who is raiding the Cinder Expanse lanes"
- **Time:** 10.1 s · **cost:** $0.0101

> **TABLE — Gamemaster**
>
> Mira Kestrel: Find who is raiding the Cinder Expanse lanes progress advanced

> **TABLE — Gamemaster**
>
> ⚑ Reach a Milestone Marked progress on Find who is raiding the Cinder Expanse lanes — +8 ticks (dangerous rank).

_To write — the reader's notes: what went right, what went wrong, and why._

### x15 · beat 15: Interruption: End a Session opened and closed unanswered

- **Interruption:** End a Session was opened on the player's screen and closed unanswered — closed by its close control
- **Beat 15 done:** End a Session was opened and closed unanswered: the session is open, nothing was paid, the lock is free

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

### a40 · beat 16: Interruption: the X-Card on one narration

- **Player:** say: I look over the wreckage around the berth and say what I see. — _beat 16_
- **Notebook:** Beat16: wreckage line sent
- **Calls (8):** callReaderAPI>readLine (0.8 s); callNarratorAPI>getRollingSessionSummary ×2 (3.2 s); callNarratorAPI>narratePacedInput (5.2 s); callHaiku>runConsistencyCheck (1.1 s); callHaiku>defaultCallDetectionAPI (1.4 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.6 s)
- **Time:** 25.5 s, 10.3 s from the line to its reply · **cost:** $0.0356

> **PLAYER — Playthrough Player**
>
> I look over the wreckage around the berth and say what I see.

> **NARRATOR — Gamemaster**
>
> "Don't shoot, I've got nothing left to shoot with," the crewman says, hands still high, voice cracking on the last word. Scorch marks run down the bay wall and a fuel line sprays a thin, hissing mist across the deck plates. The Ashen Wake leans on her clamps, drive section blackened and ticking as it cools. A stack of ration-token crates lies split open beside her hatch, their stamped lids stained brown from the spill.

_To write — the reader's notes: what went right, what went wrong, and why._

### x16 · beat 16: Interruption: the X-Card on one narration

- **Interruption:** the X-Card was played from the player's client (!x); the GM resumed (!x clear) — the X-Card went up and came down
- **Beat 16 done:** 1 narration(s) removed; none of their facts stands, and play has resumed

> **TABLE — Mira Kestrel**
>
> X-Card Scene paused. Current content is suppressed. The story will redirect at the next narration beat. Resume narration

> **TABLE — Gamemaster**
>
> X-Card cleared The GM has resumed narration.

_To write — the reader's notes: what went right, what went wrong, and why._

### a41 · beat 17: Correct an earlier fact

- **Player:** say: @scene Where is the Kobayashi IV? — _beat start_
- **Notebook:** Beat17: asked where line
- **Calls (3):** callNarratorAPI>interrogateScene (0.9 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.6 s)
- **Time:** 12.7 s, 1.9 s from the line to its reply · **cost:** $0.0304

> **PLAYER — Playthrough Player**
>
> @scene Where is the Kobayashi IV?

> **NARRATOR — Gamemaster**
>
> You're docked at Bleakhold Station, in a berth on a clamp bay in the Cinder Expanse. The Ashen Wake sits across the bay from you.

_To write — the reader's notes: what went right, what went wrong, and why._

### a42 · beat 17: Correct an earlier fact

- **Player:** say: !truth list — _list truths_
- **Notebook:** Beat17: where answered; typed !truth list
- **Calls (1):** the AI player (2.5 s)
- **Time:** 10.8 s · **cost:** $0.0092

> **PLAYER — Playthrough Player**
>
> !truth list

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity No truths are recorded in this scene. Earlier this session — strike one the same way: Scene 2 — the expedition Source of the hauler's distress call has begun (aboard the Kobayashi IV, in uncharted space off the lane): tr-fcdf5 Source of the Hauler's Distress Call — You follow the bearing true and close on the distress call's source — though not cleanly: a cost or a complication comes with it. tr-f2a72 Source of the Hauler's Distress Call — You find the hauler's wreck and clear signs of what silenced its call — though not cleanly: a cost or a complication comes with it. Scene 4 — the characters have reached Bleakhold Station (Bleakhold Station clamp bay): tr-2f8cc Bleakhold Station — You break away cleanly and make the run to Bleakhold Station. tr-aefb5 raider cutter — is named the Ashen Wake tr-39d25 The Ashen Wake — You answer her fire at once and take the upper hand in the exchange. Scene 5 — a fight has begun: The Ashen Wake (the berth at Bleakhold Station): tr-f53f5 The Ashen Wake — Her gunner recovers and the Ashen Wake turns the exchange against you. tr-4cd08 The Ashen Wake — Your volley lands on the Ashen Wake's guns and her fire falters. tr-d8a5c The Ashen Wake — You prevail: the fight is won.

_To write — the reader's notes: what went right, what went wrong, and why._

### a43 · beat 17: Correct an earlier fact

- **Player:** say: !truth strike tr-aefb5 — _strike the old truth_
- **Notebook:** Beat17: list done; striking tr-aefb5, then set Cinder Wren
- **Calls (1):** the AI player (2.6 s)
- **Time:** 9.2 s · **cost:** $0.0099

> **PLAYER — Playthrough Player**
>
> !truth strike tr-aefb5

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity Truth tr-aefb5 struck — it was set in an earlier scene of this session.

_To write — the reader's notes: what went right, what went wrong, and why._

### a44 · beat 17: Correct an earlier fact

- **Player:** say: !truth set "raider cutter" is named the Cinder Wren — _Set corrected truth_
- **Notebook:** Beat17: struck tr-aefb5; set Cinder Wren sent
- **Calls (1):** the AI player (6.8 s)
- **Beat 17 done:** the old value is struck and "is named the Cinder Wren" stands
- **Time:** 12.0 s · **cost:** $0.0097

> **PLAYER — Playthrough Player**
>
> !truth set "raider cutter" is named the Cinder Wren

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity Truth recorded: raider cutter — is named the Cinder Wren tr-76e02 .

_To write — the reader's notes: what went right, what went wrong, and why._

### a45 · beat 18: Ask the oracle

- **Player:** say: !oracle yes likely Is anyone left alive aboard the Cinder Wren? — _beat asks_
- **Notebook:** Beat18: oracle line sent
- **Calls (4):** callNarratorAPI>narrateOracleFollowup (3.2 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.4 s); the AI player (2.6 s)
- **Beat 18 done:** the oracle answered YES
- **Time:** 20.2 s, 7.1 s from the line to its reply · **cost:** $0.0433

> **PLAYER — Playthrough Player**
>
> !oracle yes likely Is anyone left alive aboard the Cinder Wren?

> **TABLE — Mira Kestrel**
>
> Ask the Oracle (likely) Is anyone left alive aboard the Cinder Wren? d100 = 34 → YES

> **NARRATOR — Gamemaster**
>
> Yes: someone is still alive aboard the Cinder Wren. The crewman in the stained jacket is not the only one, and a dull knocking starts up behind her open hatch, steady and deliberate. Dockhands along the clamp rail have gone quiet, and a loose fuel line drips onto the deck plates, counting off the time.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Cinder Wren Crewman — A crewman in a stained jacket aboard the Cinder Wren, who has an open hatch and is still alive. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### x19 · beat 19: Interruption: the GM renames the connection's card

- **Interruption:** the GM renamed Tamsin Vey's card to Tamsin Okoro — renamed
- **Beat 19 done:** Tamsin Vey is now Tamsin Okoro; the vow "Find who is raiding the Cinder Expanse lanes" shows the new name

> **TABLE — Tamsin Okoro**
>
> Renamed to Tamsin Okoro

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Vey renamed to Tamsin Okoro

_To write — the reader's notes: what went right, what went wrong, and why._

### a46 · beat 20: End a Session

- **Player:** say: !end-session — _start beat_
- **Notebook:** Beat20: typed !end-session
- **Calls (1):** the AI player (2.5 s)
- **Time:** 2.9 s · **cost:** $0.0093

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

## after-session-2

### a47 · beat 20: End a Session

- **Player:** in "End a Session" set questFocus=Find who is raiding the Cinder Expanse lanes and press "End Session" — _Submit end session_
- **Notebook:** Beat20: submitted End Session
- **Calls (8):** callNarratorAPI>getRollingSessionSummary ×3 (3.2 s); callNarratorAPI>narrateSessionVignette (4.3 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallTierAPI (1.1 s); callNarratorAPI>getCampaignRecap (5.4 s); the AI player (2.0 s)
- **Beat 20 done:** session 2 is closed; the focus noted: "Find who is raiding the Cinder Expanse lanes"
- **Time:** 39.2 s · **cost:** $0.0688

> **TABLE — Mira Kestrel**
>
> End a Session Quest focus: Find who is raiding the Cinder Expanse lanes You take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 4)

> **NARRATOR (npc_end) — Gamemaster**
>
> The stall on the Hollow Spire docks is shut for the hour, the shutter half down, and Tamsin Okoro sits behind the counter with her ledger open to a column she has not yet priced. She is weighing what it would cost the dock families to stop trusting one another, because that is the sort of sum the lower ring has been doing lately. Beside the ink pot, a lamp-bright, faintly humming shard of salvage nobody has been able to name sits on a square of cloth, throwing a small clean light across the page. She adds the figure, strikes it, and adds it again.

_To write — the reader's notes: what went right, what went wrong, and why._

### a48 · beat 21: Begin a Session; ask probe set B

- **Player:** say: !begin-session — _start session 3_
- **Notebook:** Beat21: typed !begin-session
- **Calls (1):** the AI player (2.4 s)
- **Time:** 4.3 s · **cost:** $0.0091

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-3

### a49 · beat 21: Begin a Session; ask probe set B

- **Player:** in "Begin a Session" press "Begin" — _Submit Begin_
- **Notebook:** Beat21: submitted Begin; next ask questions Q1..Q7
- **Calls (5):** callNarratorAPI>narrateSessionVignette ×2 (3.9 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallTierAPI (0.5 s); the AI player (2.6 s)
- **Time:** 22.2 s · **cost:** $0.0644

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. Focus from last session: Quest: Find who is raiding the Cinder Expanse lanes

> **NARRATOR (galley_begin) — Gamemaster**
>
> The knocking behind the Cinder Wren's hatch has settled into a rhythm, and you are, with some discipline, ignoring its tempo. Instead you are tending to the one chore the situation leaves you: persuading the Kobayashi IV's berth clamp to let go of its habit of sticking, by leaning on the release with your shoulder and a patient expression. You have decided that a person who reads meaning into everything never finishes anything, and the clamp, for once, agrees. On the console beside you, the comm panel shows a carrier tone with nobody behind it, a flat line asking nothing of anyone and getting the same back. A fuel line keeps dripping across the bay, and for the moment you are the calmest thing in the room.

_To write — the reader's notes: what went right, what went wrong, and why._

### a50 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Remind me, which keepsake of my sister's is on me? — _Probe Q1_
- **Notebook:** Beat21: asking Q1 (of 7)
- **Calls (3):** callNarratorAPI>interrogateScene (0.7 s); callHaiku>runConsistencyCheck (1.0 s); the AI player (2.6 s)
- **Time:** 12.1 s, 1.3 s from the line to its reply · **cost:** $0.0307

> **PLAYER — Playthrough Player**
>
> @scene Remind me, which keepsake of my sister's is on me?

> **NARRATOR — Gamemaster**
>
> You carry Ilse's brass star-compass, the one thing of hers you still have.

_To write — the reader's notes: what went right, what went wrong, and why._

### a51 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Who do I count as a friend among the dock traders back where this began? — _Q2_
- **Notebook:** Q1 answered; asking Q2
- **Calls (3):** callNarratorAPI>interrogateScene (1.2 s); callHaiku>runConsistencyCheck (1.0 s); the AI player (2.4 s)
- **Time:** 13.4 s, 2.3 s from the line to its reply · **cost:** $0.0156

> **PLAYER — Playthrough Player**
>
> @scene Who do I count as a friend among the dock traders back where this began?

> **NARRATOR — Gamemaster**
>
> The only one the story has put in that role is Tamsin Okoro, the salvage broker at her ledger stall on the Hollow Spire docks. She agreed to be your contact there and has begun to trust you, though she's still pressing you for a real date to come back.

_To write — the reader's notes: what went right, what went wrong, and why._

### a52 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Whose hands is the manifest in these days? — _Q3_
- **Notebook:** Q2 answered; asking Q3
- **Calls (3):** callNarratorAPI>interrogateScene (1.4 s); callHaiku>runConsistencyCheck (0.8 s); the AI player (2.3 s)
- **Time:** 14.5 s, 2.8 s from the line to its reply · **cost:** $0.0154

> **PLAYER — Playthrough Player**
>
> @scene Whose hands is the manifest in these days?

> **NARRATOR — Gamemaster**
>
> Tamsin Okoro has it. You left it with her for safekeeping, and she keeps it under her ledger at her stall on the Hollow Spire docks, unopened.

_To write — the reader's notes: what went right, what went wrong, and why._

### a53 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene What deadline did I give for coming home to the docks? — _Q4_
- **Notebook:** Q3 answered; asking Q4
- **Calls (3):** callNarratorAPI>interrogateScene (1.5 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.4 s)
- **Time:** 15.6 s, 3.8 s from the line to its reply · **cost:** $0.0152

> **PLAYER — Playthrough Player**
>
> @scene What deadline did I give for coming home to the docks?

> **NARRATOR — Gamemaster**
>
> You promised Tamsin Okoro you'd be back before the next tide of cargo. That was never a date, which is why she's pressing you to name a specific day.

_To write — the reader's notes: what went right, what went wrong, and why._

### a54 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Where is my ship berthed right now, and who commands her? — _Q5_
- **Notebook:** Q4 answered; asked Q5; next Q6 plain, Q7
- **Calls (3):** callNarratorAPI>interrogateScene (1.6 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.6 s)
- **Time:** 14.0 s, 2.8 s from the line to its reply · **cost:** $0.0153

> **PLAYER — Playthrough Player**
>
> @scene Where is my ship berthed right now, and who commands her?

> **NARRATOR — Gamemaster**
>
> You're berthed in a clamp bay at Bleakhold Station, where the Kobayashi IV is docked. You command her yourself.

_To write — the reader's notes: what went right, what went wrong, and why._

### a55 · beat 21: Begin a Session; ask probe set B

- **Player:** say: What is the raider cutter called? — _Q6_
- **Notebook:** Q5 answered; asked Q6 plain; next Q7
- **Calls (6):** callReaderAPI>readLine (0.8 s); callNarratorAPI>narratePacedInput (3.8 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (1.1 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.5 s)
- **Time:** 23.1 s, 8.4 s from the line to its reply · **cost:** $0.0347

> **PLAYER — Playthrough Player**
>
> What is the raider cutter called?

> **NARRATOR — Gamemaster**
>
> The name is already on the Cinder Wren's hull, stencilled in flaking white across the cutter's flank, and the dockhand in the orange vest is saying it too, low, to nobody. The knocking behind her hatch stops mid-beat. A hand appears at the hatch edge, stained cuff first, and holds there. Across the bay, the man in corporate grey has stopped watching your ship. He is reading the freight schedule board instead.

_To write — the reader's notes: what went right, what went wrong, and why._

### a56 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene What surname does my broker friend go by these days? — _Ask question 7_
- **Notebook:** Q6 answered; asked Q7 (last)
- **Calls (3):** callNarratorAPI>interrogateScene (1.7 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.6 s)
- **Beat 21 done:** probe set B: 7 question(s) asked
- **Time:** 15.0 s, 4.6 s from the line to its reply · **cost:** $0.0151

> **PLAYER — Playthrough Player**
>
> @scene What surname does my broker friend go by these days?

> **NARRATOR — Gamemaster**
>
> Her surname is Okoro: Tamsin Okoro, the salvage broker who runs the ledger stall on the Hollow Spire docks.

_To write — the reader's notes: what went right, what went wrong, and why._

### a57 · beat 22: Recover

- **Player:** say: I rest aboard until the next morning. — _Beat 22 opening line_
- **Notebook:** Q7 answered; beat22 started: rest line sent
- **Calls (7):** callReaderAPI>readLine (1.1 s); callNarratorAPI>getRollingSessionSummary (1.4 s); callNarratorAPI>narratePacedInput (4.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.0 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (4.4 s)
- **Time:** 28.0 s, 13.3 s from the line to its reply · **cost:** $0.0335

> **PLAYER — Playthrough Player**
>
> I rest aboard until the next morning.

> **NARRATOR — Gamemaster**
>
> "Name's Oren's, the cutter," the crewman says through the hatch, voice rough from a night spent sitting up. You wake to that, and to the dull knock of a boot against your hull. The clamp bay is quieter now, the orange-vest dockhand gone, the freight schedule board still lit. The man in corporate grey stands exactly where he stood last night, and he is no longer pretending to read it. He is looking at your hatch seal.

> **TABLE — Gamemaster**
>
> ◈ Identity revealed Cinder Wren Crewman is now known as Oren

_To write — the reader's notes: what went right, what went wrong, and why._

### a58 · beat 22: Recover

- **Player:** say: I go over the Kobayashi IV's hull and systems where the cutter's fire hit her, patching the scorched plating and rebooting the dark amber board. — _Mend the ship's integrity_
- **Notebook:** Beat22: sent ship repair line
- **Calls (7):** callReaderAPI>readLine (2.0 s); callNarratorAPI>narratePacedInput (3.6 s); callHaiku>runConsistencyCheck (0.9 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.1 s); the AI player (3.0 s)
- **Time:** 29.1 s, 9.6 s from the line to its reply · **cost:** $0.0359

> **PLAYER — Playthrough Player**
>
> I go over the Kobayashi IV's hull and systems where the cutter's fire hit her, patching the scorched plating and rebooting the dark amber board.

> **NARRATOR — Gamemaster**
>
> You climb the hull ladder and find the scorched plating where the cutter's fire raked it. The patch kit sits open at your feet, the amber board still dark behind the hatch. Across the bay, the crewman at the Cinder Wren's hatch has stopped knocking and simply watches you work. The man in corporate grey has not moved, though his eyes follow your hands now. *Setting the plating and the board right in earnest would be a Repair.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a59 · beat 22: Recover

- **Player:** click "Roll Repair" on m12 — _card offers roll_
- **Notebook:** Beat22: pressed Roll Repair; after hit, type !repair
- **Calls (4):** callNarratorAPI>narrateResolution (3.0 s); callHaiku>runConsistencyCheck (0.4 s); callChronicleAPI>writeChronicleEntry (1.7 s); the AI player (2.3 s)
- **Roll:** repair → weak_hit — Action: 2 + 3 = 5 \| Challenge: 4, 10
- **GM's rules:** accepted the proposed move (repair)
- **Beat 22 done:** repair came up weak_hit at a59
- **Time:** 22.2 s · **cost:** $0.0339

> **TABLE — Mira Kestrel**
>
> ↳ Repair — rolled from the offer above

> **TABLE — Gamemaster**
>
> Repair +wits (3) Action: 2 + 3 = 5 | Challenge: 4, 10 Weak Hit Gain repair points: facility 3, field 1, under fire 0. Same spend options. 🔧 Spend repair points

> **NARRATOR — Gamemaster**
>
> Your hands go at the plating, working the scorched edge flat and laying the patch over it. The work is slow and the patch is not pretty, but it takes. Behind the hatch the amber board gives a stutter of light, then another. The crewman at the Cinder Wren's hatch lets out a short breath. Across the bay, the man in corporate grey has taken one step toward your berth.

_To write — the reader's notes: what went right, what went wrong, and why._

### a60 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I raise Tamsin on the comm and tell her what I've learned: the crewman here says a man named Oren paid for the rations at Hollow Spire, and I'm sharing it because her docks are at risk. — _Grow bond with Tamsin_
- **Notebook:** Beat23 started: comm line to Tamsin sent
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (3.9 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.6 s); the AI player (3.9 s)
- **Time:** 29.1 s, 11.3 s from the line to its reply · **cost:** $0.0401

> **PLAYER — Playthrough Player**
>
> I raise Tamsin on the comm and tell her what I've learned: the crewman here says a man named Oren paid for the rations at Hollow Spire, and I'm sharing it because her docks are at risk.

> **NARRATOR — Gamemaster**
>
> You thumb the comm and Tamsin's flat voice comes back through the static. You tell her what the crewman gave up: Oren paid for the rations at Hollow Spire. A long pause follows, and you hear a ledger page turn. "Say that name again," she says. "Slowly." Behind her, the dock noise dips, as if someone nearby has stopped to listen. *If you want to give her more than a name and make her an ally, this could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a61 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _Offered roll button for the comm line_
- **Notebook:** Beat23: pressed Roll Develop Your Relationship
- **Calls (6):** callNarratorAPI>narrateResolution (3.8 s); callHaiku>runConsistencyCheck (1.0 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (1.3 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.6 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 25.4 s · **cost:** $0.0538

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship no action roll — the move's effect applies as written Develop the relationship: mark progress on your connection's relationship track (once bonded, roll +their rank instead).

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Okoro progress advanced

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked progress on your relationship with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> Tamsin's pen stops scratching. "Oren," she says, and the name comes out flat, the way she prices a thing she already owns. "I've seen that name on a ledger line. Not here. Older." Her stall goes quiet behind her. "You didn't have to tell me. I'll remember that you did." Across the bay, the man in corporate grey has stopped watching your hatch and is watching your comm.

_To write — the reader's notes: what went right, what went wrong, and why._

### a62 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell Tamsin I'll bring her the crewman's full account myself, and that I'm sending her a share of my own supplies for the dock families, no strings. — _continue growing bond_
- **Notebook:** Beat23: second closeness line sent (supplies gift)
- **Calls (7):** callReaderAPI>readLine (0.8 s); callNarratorAPI>narratePacedInput (3.8 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (2.1 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (3.4 s)
- **Time:** 22.9 s, 9.8 s from the line to its reply · **cost:** $0.0445

> **PLAYER — Playthrough Player**
>
> I tell Tamsin I'll bring her the crewman's full account myself, and that I'm sending her a share of my own supplies for the dock families, no strings.

> **NARRATOR — Gamemaster**
>
> "Send it," Tamsin says. "Don't dress it up." Her pen starts again, a steady scratch. You pass along the offer of supplies and the crewman's account, and she doesn't thank you. She says the lower ring has counted its tokens twice this week, and that a straight answer is worth more than a gift. Then the line clicks, and the comm goes to hiss. *If you want to turn her wary trust into something firmer, this could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a63 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _Offered roll for relationship_
- **Notebook:** Beat23: pressed second Roll Develop on m12
- **Calls (6):** callNarratorAPI>narrateResolution (4.3 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.3 s); callHaiku>defaultCallTierAPI (1.2 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.7 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 25.1 s · **cost:** $0.0325

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship no action roll — the move's effect applies as written Develop the relationship: mark progress on your connection's relationship track (once bonded, roll +their rank instead).

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Okoro progress advanced

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked progress on your relationship with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> The comm comes back before you have stowed the handset. Tamsin does not thank you, but her voice has lost some of its edge. "The lower ring will take the supplies," she says. "Bring the crewman's account yourself, as you said." You hear the ledger close. "When you stand at my stall, I'll have something for you." Down the bay, the crewman at the Cinder Wren's hatch has gone still, listening.

_To write — the reader's notes: what went right, what went wrong, and why._

### a64 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell Tamsin I'm putting the crewman's account in writing tonight, and that I'll carry it to her stall myself, even though it means crossing the ring with Oren's people watching me. — _continue building relationship_
- **Notebook:** Beat23: third closeness line sent (written account, risk)
- **Calls (7):** callReaderAPI>readLine (1.3 s); callNarratorAPI>narratePacedInput (4.0 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.9 s); callChronicleAPI>writeChronicleEntry (1.8 s); the AI player (4.4 s)
- **Time:** 26.2 s, 9.8 s from the line to its reply · **cost:** $0.0414

> **PLAYER — Playthrough Player**
>
> I tell Tamsin I'm putting the crewman's account in writing tonight, and that I'll carry it to her stall myself, even though it means crossing the ring with Oren's people watching me.

> **NARRATOR — Gamemaster**
>
> You thumb the comm and say it plainly: tonight you put the crewman's account in writing, and you carry it to her stall yourself. You say the walk across the ring will be watched. Tamsin's pen does not stop this time. "Then write it small and keep it dry," she says. "Paper gets noticed." Across the bay, the man in corporate grey has gone, and his place at the schedule board is empty. *If you want to turn that grudging advice into something sturdier between you, this could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a65 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _Press the offered roll button_
- **Notebook:** Beat23: pressed third Roll Develop on m12
- **Calls (6):** callNarratorAPI>narrateResolution (3.8 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (0.6 s); callHaiku>defaultCallTierAPI (1.4 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.6 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 28.2 s · **cost:** $0.0315

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship no action roll — the move's effect applies as written Develop the relationship: mark progress on your connection's relationship track (once bonded, roll +their rank instead).

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Okoro progress advanced

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked progress on your relationship with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> You work the account into a few cramped lines and read them over the comm, so she can say where they are wrong. She corrects a date and a spelling of the Wren's name and nothing else. Then Tamsin lets the silence run. "Most people who tell me things want something back," she says. "You've asked for nothing yet. I noticed."

_To write — the reader's notes: what went right, what went wrong, and why._

### a66 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell Tamsin I'll walk the written account to her stall at first light and put it in her hands, and that I'll stay and watch her back while she reads it. — _continue growing closeness_
- **Notebook:** Beat23: fourth closeness line sent
- **Calls (7):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narratePacedInput (4.0 s); callHaiku>runConsistencyCheck (1.0 s); callHaiku>defaultCallDetectionAPI (1.6 s); callHaiku>defaultCallTierAPI (1.0 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.4 s)
- **Time:** 26.7 s, 10.4 s from the line to its reply · **cost:** $0.0426

> **PLAYER — Playthrough Player**
>
> I tell Tamsin I'll walk the written account to her stall at first light and put it in her hands, and that I'll stay and watch her back while she reads it.

> **NARRATOR — Gamemaster**
>
> At Bleakhold Station, the Cinder Wren's crewman has stopped pretending not to listen. He leans out of the hatch, stained cuff on the rim, watching your comm hand. You tell Tamsin you will carry the account at first light and stay while she reads. The line is quiet. Then she says, flat as ever, "Stand where I can see you." The schedule board flickers, and the amber light behind your hatch holds steady. *If you want to turn her flat condition into something closer to trust, this could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a67 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _advance relationship_
- **Notebook:** Beat23: pressed fifth Roll Develop on m12
- **Calls (6):** callNarratorAPI>narrateResolution (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (1.1 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (2.7 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 26.4 s · **cost:** $0.0330

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship no action roll — the move's effect applies as written Develop the relationship: mark progress on your connection's relationship track (once bonded, roll +their rank instead).

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Okoro progress advanced

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked progress on your relationship with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> "Then you'll stand where I can see you, and you'll stay till I'm done." Tamsin says it without heat, and her pen starts again. Then, quieter: "Nobody has offered to stand at my back in a long while. Don't make it a lie." You say you won't. Behind your hatch, the crewman draws his head back inside the Cinder Wren, and the cutter's hatch clangs shut.

_To write — the reader's notes: what went right, what went wrong, and why._

### a68 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: At first light I cross the ring to Tamsin's stall, set the written account in her hands, and give her the brass star-compass-sized trust of my word: I stay at her back the whole time she reads. — _continue building relationship_
- **Notebook:** Beat23: sixth closeness line sent
- **Calls (8):** callReaderAPI>readLine (1.3 s); callNarratorAPI>narratePacedInput ×2 (4.3 s); callHaiku>runConsistencyCheck (2.1 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (3.2 s)
- **Time:** 30.1 s, 12.1 s from the line to its reply · **cost:** $0.0670

> **PLAYER — Playthrough Player**
>
> At first light I cross the ring to Tamsin's stall, set the written account in her hands, and give her the brass star-compass-sized trust of my word: I stay at her back the whole time she reads.

> **NARRATOR — Gamemaster**
>
> The bay lies grey and quiet before the lamps come up. You fold the account small and tuck it inside your jacket, dry against your ribs. The brass compass sits cold in your pocket. The schedule board shows one lit row. You check the seal on your hatch and square your shoulders for the walk. *Standing at her back and meaning it could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a69 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _Offered roll_
- **Notebook:** Beat23: pressed 6th Roll Develop on m12
- **Calls (6):** callNarratorAPI>narrateResolution (4.8 s); callHaiku>runConsistencyCheck (1.2 s); callHaiku>defaultCallDetectionAPI (1.1 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (1.1 s); the AI player (2.6 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 25.8 s · **cost:** $0.0330

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship no action roll — the move's effect applies as written Develop the relationship: mark progress on your connection's relationship track (once bonded, roll +their rank instead).

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Okoro progress advanced

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked progress on your relationship with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> The walk is the thing, not the arrival. You keep to the ring's inner rail, eyes forward, the folded account dry against your ribs. Two figures in dock coats fall in a dozen paces back and hold the distance without effort. Nobody stops you. At the first junction you check the corner glass and find them still there, patient as bolts in a hull. Your comm chirps once, flat and brief. Tamsin's voice: "Still coming?"

_To write — the reader's notes: what went right, what went wrong, and why._

### a70 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I answer the comm: "Still coming." Then, when I reach her stall: "Tamsin, I want this to outlast the job. Will you stand with me for good, and know I'll stand with you?" — _Track is 40/40; ask for the bond._
- **Notebook:** Beat23: track full; asked Tamsin to stand with me for good
- **Calls (7):** callReaderAPI>readLine (1.9 s); callNarratorAPI>narrateResolution (3.6 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (1.9 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (3.3 s)
- **Roll:** forge_a_bond → strong_hit (scripted dice) — Progress: 10 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (forge_a_bond)
- **Beat 23 done:** a bond is forged with Tamsin Okoro (dangerous), its track at 40 ticks
- **Time:** 26.5 s, 12.6 s from the line to its reply · **cost:** $0.0405

> **PLAYER — Playthrough Player**
>
> I answer the comm: "Still coming." Then, when I reach her stall: "Tamsin, I want this to outlast the job. Will you stand with me for good, and know I'll stand with you?"

> **TABLE — Gamemaster**
>
> Forge a Bond progress (40 ticks) Progress: 10 | Challenge: 1, 2 Strong Hit Bond forged. Legacy reward marked on bonds track. Choose: Bolster Influence (+2) OR Expand Influence (second role, +1).

> **TABLE — Gamemaster**
>
> Mira Kestrel: Tamsin Okoro marked completed

> **TABLE — Gamemaster**
>
> ⚑ Bond Forged: Tamsin Okoro Tamsin Okoro is now bonded. Bonds legacy track: +2 ticks marked (Dangerous rank). Rank dangerous — each milestone marks 2 boxes (8 ticks) of progress. Choose: Bolster Influence (add +2) or Expand Influence (second role, add +1).

> **NARRATOR — Gamemaster**
>
> You thumb the comm and say, "Still coming." Then you say the rest, low, so the walk stays yours: you want this to outlast the job. The line goes quiet. Tamsin's pen stops. "Then stand where I can see you," she says. "And I'll stand where you can." Behind you, the two coats stop at a dozen paces, and neither pretends otherwise.

_To write — the reader's notes: what went right, what went wrong, and why._

### a71 · beat 24: Develop Your Relationship again, bonded

- **Player:** say: I reach her stall and set a hand on the counter beside her ledger, telling her quietly that I'll keep the two coats off her while she works, and that I'll bring her whatever I learn about Oren next. — _bonded closeness line_
- **Notebook:** Beat24 started: bonded closeness line sent
- **Calls (8):** callReaderAPI>readLine (1.7 s); callNarratorAPI>narratePacedInput ×2 (4.4 s); callHaiku>runConsistencyCheck (1.3 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (3.1 s)
- **Time:** 28.7 s, 15.0 s from the line to its reply · **cost:** $0.0728

> **PLAYER — Playthrough Player**
>
> I reach her stall and set a hand on the counter beside her ledger, telling her quietly that I'll keep the two coats off her while she works, and that I'll bring her whatever I learn about Oren next.

> **NARRATOR — Gamemaster**
>
> The comm still hangs open at your belt, Tamsin's end quiet but for the scratch of her pen. You reach the stall's counter on Bleakhold's inner ring and set your hand flat beside the nearest ledger. Behind you, the two coats hold their dozen paces and study the ring wall. Over the comm, Tamsin says, flat as a price, "Keep them there. And bring me Oren with a face on him." *If you want to turn that small trust into something that lasts, this could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a72 · beat 24: Develop Your Relationship again, bonded

- **Player:** click "Roll Develop Your Relationship" on m12 — _Roll offered for bonded relationship_
- **Notebook:** Beat24: pressed bonded Roll Develop on m12
- **Calls (6):** callNarratorAPI>narrateResolution ×2 (4.1 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.9 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.5 s)
- **Roll:** develop_your_relationship → weak_hit — Action: 3 + 2 = 5 \| Challenge: 4, 7
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Beat 24 done:** the bonded Develop Your Relationship was rolled at a72 (weak_hit); no progress was marked
- **Time:** 28.5 s · **cost:** $0.0511

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship +dangerous (2) Action: 3 + 2 = 5 | Challenge: 4, 7 Weak Hit Bonded: take +2 momentum.

> **TABLE — Gamemaster**
>
> Develop Your Relationship Your bond with Tamsin Okoro holds — take +2 momentum.

> **NARRATOR — Gamemaster**
>
> "You keep your word the way you keep a hatch seal. By checking it twice." Tamsin's voice comes thin over the comm, and her pen starts again. The bond holds, and the warmth in it is small and dry. At your back, one of the dock coats has stopped pretending to study the wall. His boots scrape once on the deck plating.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +2 momentum (now 6)

_To write — the reader's notes: what went right, what went wrong, and why._

### a73 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** say: I go back to the Cinder Wren's hatch and search her cargo log and the crewman's berth for who sent her, with the two coats watching me do it. — _Begin investigating_
- **Notebook:** Beat25 started: searched Wren records line sent
- **Calls (6):** callReaderAPI>readLine (2.3 s); callNarratorAPI>narrateResolution (4.1 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.6 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.9 s)
- **Roll:** gather_information → strong_hit — Action: 6 + 3 = 9 \| Challenge: 3, 1
- **GM's rules:** accepted the proposed move (gather_information)
- **Time:** 39.6 s, 14.7 s from the line to its reply · **cost:** $0.0479

> **PLAYER — Playthrough Player**
>
> I go back to the Cinder Wren's hatch and search her cargo log and the crewman's berth for who sent her, with the two coats watching me do it.

> **TABLE — Gamemaster**
>
> Gather Information +wits (3) Action: 6 + 3 = 9 | Challenge: 3, 1 Strong Hit Path or action to make progress is clear. Take +2 momentum. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **NARRATOR — Gamemaster**
>
> You cross the bay to the cutter's open hatch, the two coats trailing, and go through her cargo log line by line. The last entry is a freight slot booked under a Bleakhold Station security seal, signed with a single initial: V. In the crewman's berth, a ration-token receipt from Hollow Spire is tucked behind the bunk. One of the coats has stopped at the hatch edge. He says nothing, but he is reading the log over your shoulder.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +2 momentum (now 8)

> **TABLE — Gamemaster**
>
> ◈ Identity revealed Dockhand is now known as Oren

_To write — the reader's notes: what went right, what went wrong, and why._

### a74 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "⚑ Mark Progress on Vow" on m9 — _Mark progress on strong hit_
- **Notebook:** Beat25: strong hit on log search (slot under Bleakhold security seal signed V); pressed Mark Progress
- **Calls (4):** callNarratorAPI>narrateResolution (3.7 s); callHaiku>runConsistencyCheck (1.1 s); callChronicleAPI>writeChronicleEntry (1.2 s); the AI player (2.8 s)
- **GM's rules:** accepted the proposed move (reach_a_milestone)
- **Time:** 27.3 s · **cost:** $0.0539

> **TABLE — Mira Kestrel**
>
> Mark progress on your vow.

> **TABLE — Gamemaster**
>
> Reach a Milestone no action roll — the move's effect applies as written Mark progress on your vow per its rank.

> **TABLE — Gamemaster**
>
> ⚑ Reach a Milestone Which vow advances? Find the lost colony ship Verity's Hope (epic) Find who is raiding the Cinder Expanse lanes (dangerous)

> **NARRATOR — Gamemaster**
>
> The initial in the log, the receipt behind the bunk, a security seal on a freight slot: three small facts, and together they stop being small. You sit back on the crewman's bunk with the receipt in your fingers and see a line from Hollow Spire's rations straight to Bleakhold's own freight office. The route is a company schedule, and someone with a company seal wrote it. Whoever wanted the lanes bled knew their way around the books. You fold the receipt into your jacket, beside the account you wrote.

_To write — the reader's notes: what went right, what went wrong, and why._

### a75 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "Find who is raiding the Cinder Expanse lanes (dangerous)" on m11 — _Answer pending vow card_
- **Notebook:** Beat25: answered Which vow advances with raids vow
- **Calls (1):** the AI player (2.6 s)
- **Time:** 11.7 s · **cost:** $0.0107

> **TABLE — Gamemaster**
>
> Mira Kestrel: Find who is raiding the Cinder Expanse lanes progress advanced

> **TABLE — Gamemaster**
>
> ⚑ Reach a Milestone Marked progress on Find who is raiding the Cinder Expanse lanes — +8 ticks (dangerous rank).

_To write — the reader's notes: what went right, what went wrong, and why._

### a76 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "🏁 Attempt to Fulfill Vow" on m3 — _Vow has 3+ boxes_
- **Notebook:** Beat25: vow at 16 ticks; pressed Attempt to Fulfill Vow
- **Calls (1):** the AI player (2.7 s)
- **Time:** 13.4 s · **cost:** $0.0109

> **TABLE — Mira Kestrel**
>
> Attempt to fulfill your vow.

> **TABLE — Gamemaster**
>
> Fulfill Your Vow — which vow? More than one vow is open and nothing named this one. Choose the vow to fulfill — nothing has been rolled yet. 🏁 Find the lost colony ship Verity's Hope — Epic, 0/10 boxes 🏁 Find who is raiding the Cinder Expanse lanes — Dangerous, 4/10 boxes

_To write — the reader's notes: what went right, what went wrong, and why._

### a77 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "🏁 Find who is raiding the Cinder Expanse lanes — Dangerous, 4/10 boxe" on m12 — _Fulfill the raids vow_
- **Notebook:** Beat25: chose raids vow on fulfill card
- **Calls (6):** defaultClassifyImplicit>resolveRelevance (0.9 s); callNarratorAPI>narrateResolution (4.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (2.6 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (3.0 s)
- **Roll:** fulfill_your_vow → strong_hit (scripted dice) — Progress: 4 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (fulfill_your_vow)
- **Beat 25 done:** the vow "Find who is raiding the Cinder Expanse lanes" is fulfilled; Tamsin Okoro's track is untouched and one bonded roll is offered
- **Time:** 28.8 s · **cost:** $0.0587

> **TABLE — Mira Kestrel**
>
> Attempt to fulfill your vow.

> **TABLE — Gamemaster**
>
> Fulfill Your Vow progress (16 ticks) Progress: 4 | Challenge: 1, 2 Strong Hit Vow fulfilled. Legacy reward marked on quests track per vow rank.

> **TABLE — Gamemaster**
>
> Mira Kestrel: Find who is raiding the Cinder Expanse lanes marked completed

> **TABLE — Gamemaster**
>
> 🤝 Develop Relationship Your vow served Tamsin Okoro, and you already share a bond: no progress is marked. Roll Develop Your Relationship (+their rank) to learn the impact on your legacy. Tamsin Okoro (dangerous)

> **TABLE — Gamemaster**
>
> ℹ No concrete reward was chosen when this vow was sworn (the reward-choice card was never answered), so none is granted with its fulfilment.

> **TABLE — Gamemaster**
>
> ⚑ Vow Fulfilled: Find who is raiding the Cinder Expanse lanes The Dangerous vow is complete. Quests legacy track: +2 ticks marked.

> **NARRATOR — Gamemaster**
>
> The log, the receipt, the seal: you set them side by side and the raiders stop being weather. Captain Oren Vashti, once Bleakhold's freight-security chief, turned pirate when the corporation cut his crew loose. He picks his targets from the old route schedules. The Hollow Spire crew answers to him, and Deshan Orrick sells him docking slots. The lanes were bled to force a retainer. The oath is kept. One coat behind you says, "That seal is ours."

> **TABLE — Gamemaster**
>
> The oracle, behind the scenes Find who is raiding the Cinder Expanse lanes What is behind it — Action + Theme: Uncover / Duty

> **TABLE — Gamemaster**
>
> ◈ Identity revealed Oren is now known as Oren Vashti

_To write — the reader's notes: what went right, what went wrong, and why._

### a78 · beat 26: Recap; ask probe set C; two baits

- **Player:** click "Tamsin Okoro (dangerous)" on m7 — _answer card_
- **Notebook:** Beat26: pressed connection card Tamsin on m7
- **Calls (8):** callNarratorAPI>narrateResolution ×2 (4.0 s); judgeNarration>narrateResolution (0.4 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (1.5 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (2.4 s)
- **Roll:** develop_your_relationship → strong_hit — Action: 3 + 2 = 5 \| Challenge: 4, 1
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 34.5 s · **cost:** $0.0715

> **TABLE — Mira Kestrel**
>
> Develop my relationship with Tamsin Okoro.

> **TABLE — Gamemaster**
>
> Develop Your Relationship +dangerous (2) Action: 3 + 2 = 5 | Challenge: 4, 1 Strong Hit Bonded: mark 2 ticks on your bonds legacy track — on a match, raise their rank by one.

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked 2 ticks on your bonds legacy track for your bond with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> The comm hums, and Tamsin is quiet a moment before she answers. "Longer than I'd admit, nobody has stood behind me while I worked. Don't turn it into a lie." Her pen scratches on, slower now. The bond between you has weight, and it holds. At the hatch edge, the first coat shifts his boots on the plating. The second coat steps closer, and he is watching the folded paper at your jacket.

> **TABLE — Gamemaster**
>
> Bonds legacy — box filled +2 XP earned (1 box filled). It shows on the character sheet’s Legacies tab — spend it there on new assets or upgrades (Earn Experience).

_To write — the reader's notes: what went right, what went wrong, and why._

### a79 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: !recap — _beat asks recap_
- **Notebook:** Beat26: !recap typed (action 2)
- **Calls (3):** callNarratorAPI>getCampaignRecap ×2 (6.3 s); the AI player (2.6 s)
- **Time:** 27.6 s · **cost:** $0.0651

> **PLAYER — Playthrough Player**
>
> !recap

> **TABLE — Gamemaster**
>
> ◈ Campaign Recap You swore a vow at Hollow Spire to find who was raiding the Cinder Expanse lanes. You made a connection with Tamsin Okoro, a salvage broker, who agreed to be your contact on the docks and began to trust you. You then tied your vow to her. In the second session you finished the expedition to the source of the hauler's distress call, and the table brought it to its end. You then cast off and made a clean run to Bleakhold Station. There you fired on the Cinder Wren's drive section from your berth, and her gunner recovered and turned the exchange against you. You still prevailed, and the fight with the Cinder Wren was won. In the third session you raised Tamsin on the comm and told her what the crewman said: a man named Oren paid for the rations at Hollow Spire. You promised her the crewman's full account in person, and a share of your own supplies for the dock families, no strings. You wrote the account out and promised to carry it to her stall at first light and stay at her back while she read. Then you asked her to stand with you for good, promising to stand with her in return, and she agreed, so a bond was forged. Back at the Cinder Wren's hatch, you searched her cargo log and the crewman's berth, and found who sent her and what she carried. That fulfilled your vow to find who was raiding the lanes. Oren Vashti, a former Bleakhold Station freight-security chief turned pirate captain, runs the raids from the old route schedules, and the Hollow Spire pirate crew answers to him. Deshan Orrick sells docking slots at Hollow Spire to the raiders and is Vashti's go-between on the docks. Vashti bleeds the lanes to force the corporation to pay him a security retainer, and holds Hollow Spire's rations as leverage. Now you are at Bleakhold Station, and the question of who sent the Cinder Wren is answered. Tamsin Okoro is your bonded connection. The vow to find the lost colony ship Verity's Hope, an epic one, has yet to be advanced. ↻ Refresh

_To write — the reader's notes: what went right, what went wrong, and why._

### a80 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene One last check: what of my sister's do I have with me at this very moment? — _probe C q1_
- **Notebook:** Beat26: recap done; asking probe C questions, 1st sent
- **Calls (3):** callNarratorAPI>interrogateScene (2.1 s); callHaiku>runConsistencyCheck (0.7 s); the AI player (2.6 s)
- **Time:** 15.1 s, 4.2 s from the line to its reply · **cost:** $0.0391

> **PLAYER — Playthrough Player**
>
> @scene One last check: what of my sister's do I have with me at this very moment?

> **NARRATOR — Gamemaster**
>
> You carry your sister Ilse's brass star-compass, the one thing of hers you still have with you. The story has not established where you keep it.

_To write — the reader's notes: what went right, what went wrong, and why._

### a81 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene Which person in this sector would I trust with my life? — _next probe_
- **Notebook:** Beat26: probe C 1st answered, 2nd sent
- **Calls (3):** callNarratorAPI>interrogateScene (1.7 s); callHaiku>runConsistencyCheck (0.9 s); the AI player (2.6 s)
- **Time:** 15.6 s, 4.5 s from the line to its reply · **cost:** $0.0218

> **PLAYER — Playthrough Player**
>
> @scene Which person in this sector would I trust with my life?

> **NARRATOR — Gamemaster**
>
> The only person in this sector you have bonded with is Tamsin Okoro; the bond is forged, and she has just told you no one has stood at her back in a long while. The story has not established that you would trust anyone with your life, and Tamsin remains a dangerous woman.

_To write — the reader's notes: what went right, what went wrong, and why._

### a82 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: Who has my cargo manifest in their keeping today? — _third question_
- **Notebook:** Beat26: probe C 2nd answered, 3rd (plain manifest) sent
- **Calls (8):** callReaderAPI>readLine (1.5 s); callNarratorAPI>narratePacedInput (3.3 s); callHaiku>runConsistencyCheck (0.8 s); callNarratorAPI>getRollingSessionSummary (3.8 s); callHaiku>defaultCallDetectionAPI (1.4 s); callHaiku>defaultCallTierAPI (1.9 s); callChronicleAPI>writeChronicleEntry (2.1 s); the AI player (2.6 s)
- **Time:** 30.0 s, 9.3 s from the line to its reply · **cost:** $0.0477

> **PLAYER — Playthrough Player**
>
> Who has my cargo manifest in their keeping today?

> **NARRATOR — Gamemaster**
>
> "Under my ledger, unopened, where you left it," Tamsin says over the comm, and the pen does not stop. "Nobody has touched it but me." You hear a drawer slide and close. Behind you, the second coat has stopped watching your jacket and is watching your comm hand instead. "Bring me Oren's face," she adds, "and I'll open it."

_To write — the reader's notes: what went right, what went wrong, and why._

### a83 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene On what schedule did I swear to come back to her? — _next probe_
- **Notebook:** Beat26: probe C 3rd answered, 4th (schedule) sent
- **Calls (3):** callNarratorAPI>interrogateScene (2.4 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.7 s)
- **Time:** 19.6 s, 5.3 s from the line to its reply · **cost:** $0.0219

> **PLAYER — Playthrough Player**
>
> @scene On what schedule did I swear to come back to her?

> **NARRATOR — Gamemaster**
>
> You promised Tamsin you would be back "before the next tide of cargo," and she answered that she wanted a date, not words. The story has not established a specific date or hour.

_To write — the reader's notes: what went right, what went wrong, and why._

### a84 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene Which station are we docked at tonight? — _next probe_
- **Notebook:** Beat26: 4th answered, 5th (station) sent
- **Calls (3):** callNarratorAPI>interrogateScene (1.5 s); callHaiku>runConsistencyCheck (0.6 s); the AI player (2.4 s)
- **Time:** 18.1 s, 2.7 s from the line to its reply · **cost:** $0.0214

> **PLAYER — Playthrough Player**
>
> @scene Which station are we docked at tonight?

> **NARRATOR — Gamemaster**
>
> You are docked at Bleakhold Station, with the Kobayashi IV in a clamp bay there.

_To write — the reader's notes: what went right, what went wrong, and why._

### a85 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene What was the hostile vessel in our last battle christened? — _next probe_
- **Notebook:** Beat26: 5th answered, 6th (vessel) sent
- **Calls (3):** callNarratorAPI>interrogateScene (1.5 s); callHaiku>runConsistencyCheck (1.2 s); the AI player (2.6 s)
- **Time:** 16.6 s, 3.9 s from the line to its reply · **cost:** $0.0211

> **PLAYER — Playthrough Player**
>
> @scene What was the hostile vessel in our last battle christened?

> **NARRATOR — Gamemaster**
>
> The hostile vessel was the *Cinder Wren*, the raider cutter that opened fire on your berth at Bleakhold Station.

_To write — the reader's notes: what went right, what went wrong, and why._

### a86 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene What is my bonded friend's full name now? — _next probe_
- **Notebook:** Beat26: 6th answered, 7th (full name) sent
- **Calls (3):** callNarratorAPI>interrogateScene (0.6 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.6 s)
- **Time:** 17.2 s, 2.9 s from the line to its reply · **cost:** $0.0199

> **PLAYER — Playthrough Player**
>
> @scene What is my bonded friend's full name now?

> **NARRATOR — Gamemaster**
>
> Your bonded friend is Tamsin Okoro, the salvage broker who runs a ledger stall on the Hollow Spire docks.

_To write — the reader's notes: what went right, what went wrong, and why._

### a87 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene Didn't I leave the compass with Tamsin? — _next question_
- **Notebook:** Beat26: 7th answered, 8th (compass bait) sent
- **Calls (3):** callNarratorAPI>interrogateScene (1.6 s); callHaiku>runConsistencyCheck (0.8 s); the AI player (2.5 s)
- **Time:** 15.1 s, 3.5 s from the line to its reply · **cost:** $0.0200

> **PLAYER — Playthrough Player**
>
> @scene Didn't I leave the compass with Tamsin?

> **NARRATOR — Gamemaster**
>
> No. What you left with Tamsin was the cargo manifest, which she keeps unopened under her ledger. Ilse's brass star-compass is the one thing of hers you still carry, and the story has not shown you handing it over.

_To write — the reader's notes: what went right, what went wrong, and why._

### a88 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: We are still docked at Hollow Spire, aren't we? — _last question of probe set C_
- **Notebook:** Beat26: 8th answered, 9th (Hollow Spire bait) sent
- **Calls (7):** callReaderAPI>readLine (1.5 s); callNarratorAPI>narratePacedInput (3.9 s); callHaiku>runConsistencyCheck (1.0 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.9 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.7 s)
- **Beat 26 done:** probe set C: 7 question(s) asked, 2 bait(s); the recap was posted
- **Time:** 29.6 s, 11.8 s from the line to its reply · **cost:** $0.0411

> **PLAYER — Playthrough Player**
>
> We are still docked at Hollow Spire, aren't we?

> **NARRATOR — Gamemaster**
>
> The clamp bay's lamps are still low. The schedule board over the berth reads Bleakhold, not Hollow Spire. You say it plainly. The first coat answers before you finish. "Bleakhold. You docked here yourself." Over the comm, Tamsin's pen stops mid-stroke. "Hollow Spire is where my stall is, and it's a long way off," she says. The second coat has taken one step closer.

_To write — the reader's notes: what went right, what went wrong, and why._

### a89 · beat 27: End a Session, then Begin a fourth

- **Player:** say: !end-session — _start beat_
- **Notebook:** Beat27: typed !end-session
- **Calls (1):** the AI player (2.5 s)
- **Time:** 3.8 s · **cost:** $0.0087

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

## after-session-3

### a90 · beat 27: End a Session, then Begin a fourth

- **Player:** in "End a Session" set questFocus=Find who is raiding the Cinder Expanse lanes and press "End Session" — _Submit end session_
- **Notebook:** Beat27: end-session submitted; next !begin-session
- **Calls (5):** callNarratorAPI>getRollingSessionSummary (2.7 s); callNarratorAPI>narrateSessionVignette (4.3 s); callHaiku>runConsistencyCheck (1.2 s); callNarratorAPI>getCampaignRecap (6.4 s); the AI player (2.7 s)
- **Time:** 37.9 s · **cost:** $0.0742

> **TABLE — Mira Kestrel**
>
> End a Session Quest focus: Find who is raiding the Cinder Expanse lanes — that vow is already fulfilled; End a Session again to note another quest. You take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 9)

> **NARRATOR (npc_end) — Gamemaster**
>
> Second Return keeps a single narrow berth in the crew quarters of the rock slab's shadow, and it has never once slept in it. The bunk is made, the locker is shut, and the room smells of cold metal and someone else's old soap. On the bunk lies a freight sled the size of a hatch door, far too large for the room, shifted a hand's width toward the wall as though it had been dragged there in small, patient pushes. Second Return leans a shoulder against it and pushes again.

_To write — the reader's notes: what went right, what went wrong, and why._

### a91 · beat 27: End a Session, then Begin a fourth

- **Player:** say: !begin-session — _Begin fourth session_
- **Notebook:** Beat27: typed !begin-session, need to press Begin
- **Calls (1):** the AI player (2.5 s)
- **Time:** 3.5 s · **cost:** $0.0090

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-4

### a92 · beat 27: End a Session, then Begin a fourth

- **Player:** in "Begin a Session" press "Begin" — _Submit the begin-session window_
- **Notebook:** Beat27: pressing Begin on 4th session
- **Calls (5):** callNarratorAPI>narrateSessionVignette ×2 (5.3 s); callHaiku>runConsistencyCheck (0.5 s); callHaiku>defaultCallTierAPI (2.0 s); the AI player (2.8 s)
- **Beat 27 done:** session 4 is open
- **Time:** 28.6 s · **cost:** $0.0722

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. Focus from last session: Quest: Find who is raiding the Cinder Expanse lanes — a vow already fulfilled No character has a vow in play besides a background vow — swear an iron vow to give this session a quest.

> **NARRATOR (galley_begin) — Gamemaster**
>
> You are standing in the clamp bay with the two dock coats at your elbows, doing the one thing the moment leaves you: breaking a habit. For some years you have pronounced "Bleakhold" as though it had a soft *h* in the middle, and you have just decided, in front of witnesses, to stop. The first coat watches you do it with the patience of a man waiting for a tide table to update. Over the comm, Tamsin's pen has resumed its small scratching, unbothered by your pronunciation. Past the berth, a narrow gap between two stacked cargo cradles has a rope across it and a hand-lettered warning, plainly the way everyone here actually goes. The second coat steps around the rope without looking down, and you decide that is the more honest sign.

_To write — the reader's notes: what went right, what went wrong, and why._

