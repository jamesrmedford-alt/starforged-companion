# long-haul — annotated transcript

Run `long-haul-live-20261128-234159` · live · 2026-11-28T23:41:59.363Z · class **pass** — 26 of 27 beats done, 1 not exercised; no check violated, no fact lost or refused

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
- **Calls (1):** the AI player (2.6 s)
- **Time:** 3.0 s · **cost:** $0.0212

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-1

### a2 · beat 1: Begin a Session, swearing a vow in its dialog

- **Player:** in "Begin a Session" set vignette=true, newVow=Find who is raiding the Cinder Expanse lanes, newVowRank=dangerous and press "Begin" — _fill dialog_
- **Notebook:** Beat1: begun session dialog submitted
- **Calls (9):** callRewardModel>proposeRewards (0.9 s); callNarratorAPI>narrateSessionVignette ×3 (5.1 s); callHaiku>runConsistencyCheck ×2 (1.5 s); callHaiku>defaultCallDetectionAPI (2.6 s); callHaiku>defaultCallTierAPI (1.9 s); the AI player (2.4 s)
- **Time:** 28.9 s · **cost:** $0.0517

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. No vow was in play besides a background vow, so Mira Kestrel swears the vow written in the Begin a Session dialog: Find who is raiding the Cinder Expanse lanes (dangerous). Its card follows. Spotlight vignette: External factors create new danger, urgency, or importance for a quest All players take +1 momentum .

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
> 🎁 Choose your reward Succeed and you'll earn one of these — or name your own and the narrator will work it in: Salvaged raider interceptor grants you a fast, armed ship asset Grateful Expanse pilot guild offers you a standing, trusted contact Propose my own

> **NARRATOR (spotlight_begin) — Gamemaster**
>
> The raiders' quartermaster has taken the ransom crates into a cavern greenhouse, ferns and fruiting vines fed by stolen water, tucked in the rock behind Hollow Spire. A priest of the Spire's dry cisterns kneels on the wet moss, her proud silence finally gone, giving up the next lane the raiders mean to strip. The quartermaster nods, pockets the coordinates, and tells her the Expanse will be emptied by the next dust season, whatever anyone out there has vowed. Somewhere above them, a hull rings against the rock, and nobody in the garden looks up.

> **NARRATOR (galley_begin) — Gamemaster**
>
> You stand in the water processing bay, where the recyclers hum a note that has been slightly flat for weeks, and you are escorting a procession of ants across the deck. They are not your ants. They came aboard in a crate you did not open, and now they walk in a line toward a grate, and you hold a gloved hand out in front of them to keep them from the pump housing. The ants have formed, as far as you can tell, a small and thoroughly uncooperative faction: they follow the line, ignore your hand, and visibly resent the arrangement. Overhead a pipe ticks twice, as if it had an opinion. You decide that the matter does not need to be settled today and let them go on ahead of you.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [◧ Location] Cavern Greenhouse — A rock-tucked cavern greenhouse of ferns and fruiting vines, fed by stolen water, behind Hollow Spire. Confirm Dismiss [⬢ Faction] Raiders — The raiding crew whose quartermaster took the ransom crates and plans to strip the next lane. Confirm Dismiss [⬡ Connection] Quartermaster — The raiders' quartermaster, who collected the coordinates and vowed to empty the Expanse by the next dust season. Confirm Dismiss [⬡ Connection] Spire Priest — A priest of Hollow Spire's dry cisterns who gave up the next lane the raiders mean to strip. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a3 · beat 1: Begin a Session, swearing a vow in its dialog

- **Player:** click "⚔ Swear it (roll)" on m6 — _Swear the vow_
- **Notebook:** Beat1: vow swear button pressed
- **Calls (9):** callReaderAPI>readLine (2.0 s); defaultClassifyImplicit>resolveRelevance (0.7 s); callNarratorAPI>call (7.6 s); callHaiku>runConsistencyCheck ×2 (0.6 s); callNarratorAPI>narrateResolution (3.6 s); callHaiku>defaultCallDetectionAPI (0.5 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (6.4 s)
- **Roll:** swear_an_iron_vow → weak_hit — Action: 4 + 2 = 6 \| Challenge: 5, 6
- **GM's rules:** accepted the proposed move (swear_an_iron_vow)
- **Beat 1 done:** session 1 is open; the dangerous vow "Find who is raiding the Cinder Expanse lanes" is on the sheet at 0 ticks
- **Time:** 34.1 s · **cost:** $0.0699

> **TABLE — Mira Kestrel**
>
> Swear an iron vow: Find who is raiding the Cinder Expanse lanes.

> **NARRATOR — Gamemaster**
>
> You crouch by the pump housing, where the iron of the old coupling bracket is cold through your glove, and press your palm flat against it while the ants file past your knee. You say the words low, so the recyclers can keep their flat note to themselves: "I will find who is raiding the Cinder Expanse lanes." The bracket gives back nothing, which is about what iron does, and above you the pipe ticks once more, as if it had heard worse promises kept.

> **TABLE — Gamemaster**
>
> Swear an Iron Vow +heart (2) Action: 4 + 2 = 6 | Challenge: 5, 6 Weak Hit Determined but uncertain. Take +1 momentum, envision how you find a path forward.

> **NARRATOR — Gamemaster**
>
> The bracket warms a little under your palm, or you are warming it. Either way, the vow is made. A line of ants reaches the grate and vanishes. You have the words and no thread yet: nothing in the bay points anywhere. Then the comm panel beside the pump housing chirps, a flat, wet-sounding note. Somebody at Hollow Spire is hailing the ship and has not yet said who.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 4)

_To write — the reader's notes: what went right, what went wrong, and why._

### a4 · beat 2: Meet someone and make them a connection

- **Player:** say: I dock at Hollow Spire and walk to the ledger stall of Tamsin Vey, the salvage broker, and greet her by her full name. — _meet Tamsin_
- **Notebook:** Beat2: met Tamsin line sent
- **Calls (7):** callReaderAPI>readLine (0.8 s); callNarratorAPI>narratePacedInput (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.7 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (1.2 s); the AI player (2.5 s)
- **GM's rules:** confirmed the draft for Tamsin Vey, with its "Confirm" (connection)
- **Time:** 25.8 s, 6.4 s from the line to its reply · **cost:** $0.0329

> **PLAYER — Playthrough Player**
>
> I dock at Hollow Spire and walk to the ledger stall of Tamsin Vey, the salvage broker, and greet her by her full name.

> **NARRATOR — Gamemaster**
>
> The docking collar seals with a clang you feel in your teeth, and the corridor beyond smells of rust and rationed water. Tamsin Vey's ledger stall sits under a dead light panel, her slate propped against a salvage crate. You say her full name. She looks up slowly, thumb stopping mid-column. "Nobody uses the whole thing unless they want something," she says. "Who's asking, and what does it cost me?"

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Tamsin Vey — Salvage broker who keeps a ledger stall at Hollow Spire, wary of anyone using her full name. ✓ Confirmed 🤝 Make a Connection All entities reviewed.

_To write — the reader's notes: what went right, what went wrong, and why._

### a5 · beat 2: Meet someone and make them a connection

- **Player:** say: I'm Mira Kestrel, and I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that? — _make her a connection_
- **Notebook:** Beat2: asked Tamsin to be my connection
- **Calls (7):** callReaderAPI>readLine (1.9 s); callNarratorAPI>narratePacedInput (3.7 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.6 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.6 s)
- **Time:** 23.7 s, 9.2 s from the line to its reply · **cost:** $0.0468

> **PLAYER — Playthrough Player**
>
> I'm Mira Kestrel, and I'm after more than one deal, Tamsin. I want someone on these docks I can come back to, who can count on me in turn. Will you be that?

> **NARRATOR — Gamemaster**
>
> Tamsin sets her stylus down across the column and says nothing for a moment. A cart rattles past the stall, and she waits for it. Her eyes stay on you, then drop to your belt, then to your hands. "Someone to come back to," she says. "That's a lot of weight to hang on one broker. I keep my books honest, mostly. Mostly is the part you'd be paying for." She slides the slate an inch toward you, screen dark. *If you want to lay terms on the table, this would be a Make a Connection.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a6 · beat 2: Meet someone and make them a connection

- **Player:** click "Roll Make a Connection" on m12 — _Narrator offered the roll button_
- **Notebook:** Beat2: pressed Roll Make a Connection
- **Calls (5):** callNarratorAPI>narrateResolution (4.4 s); callHaiku>runConsistencyCheck (0.9 s); callHaiku>defaultCallDetectionAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.3 s)
- **Roll:** make_a_connection → strong_hit (scripted dice) — Action: 6 + 2 = 8 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (make_a_connection)
- **Beat 2 done:** Tamsin Vey is a dangerous connection held by Mira Kestrel; its bond Item reads 0 ticks; make_a_connection was rolled and there is still one card
- **Time:** 22.8 s · **cost:** $0.0342

> **TABLE — Mira Kestrel**
>
> ↳ Make a Connection — rolled from the offer above

> **TABLE — Gamemaster**
>
> Make a Connection +heart (2) Action: 6 + 2 = 8 | Challenge: 1, 2 Strong Hit Connection made. Give them a role and rank. 🤝 Develop Relationship 🔗 Forge a Bond

> **NARRATOR — Gamemaster**
>
> A cart wheel squeals somewhere down the corridor, and a dockhand elsewhere shouts at it. Tamsin Vey picks the stylus back up and taps the slate awake, then turns it so you can see the first line. It is a name, a berth number, and nothing else. "Mostly honest, and I'll be honest about you," she says. "Come back with cargo or news, and I'll keep a stool warm." She lowers her voice. "There's a hauler on Berth Nine asking after your ship."

> **TABLE — Gamemaster**
>
> Mira Kestrel: Added Tamsin Vey

_To write — the reader's notes: what went right, what went wrong, and why._

### a7 · beat 3: Link the vow to them

- **Player:** choose "Tamsin Vey" in dropdown 1 on e1 — _select connection_
- **Notebook:** Beat3: choosing Tamsin in dropdown on e1, then Link
- **Calls (1):** the AI player (2.6 s)
- **Time:** 6.8 s · **cost:** $0.0089

_To write — the reader's notes: what went right, what went wrong, and why._

### a8 · beat 3: Link the vow to them

- **Player:** click "Link" on e1 — _Link vow to Tamsin_
- **Notebook:** Beat3: pressed Link on e1
- **Calls (1):** the AI player (2.5 s)
- **Beat 3 done:** the vow "Find who is raiding the Cinder Expanse lanes" is linked to Tamsin Vey's card
- **Time:** 10.2 s · **cost:** $0.0089

> **TABLE — Gamemaster**
>
> 🤝 Linked to Tamsin Vey — fulfilling this vow will deepen that bond.

_To write — the reader's notes: what went right, what went wrong, and why._

### a9 · beat 4: Gather Information

- **Player:** say: I work the docks, asking haulers and dockhands who saw the raiders last, and I'm ready to spend my own supplies and risk a few angry stares to get a straight answer. — _beat 4_
- **Notebook:** Beat4: asked around docks line sent
- **Calls (6):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narrateResolution (9.0 s); callHaiku>runConsistencyCheck (1.5 s); callHaiku>defaultCallDetectionAPI (1.3 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (3.0 s)
- **Roll:** gather_information → weak_hit — Action: 2 + 3 = 5 \| Challenge: 9, 2
- **GM's rules:** accepted the proposed move (gather_information)
- **Beat 4 done:** gather_information was rolled at a9: weak_hit
- **Time:** 25.3 s, 12.4 s from the line to its reply · **cost:** $0.0407

> **PLAYER — Playthrough Player**
>
> I work the docks, asking haulers and dockhands who saw the raiders last, and I'm ready to spend my own supplies and risk a few angry stares to get a straight answer.

> **TABLE — Gamemaster**
>
> Gather Information +wits (3) Action: 2 + 3 = 5 | Challenge: 9, 2 Weak Hit New insight but also complicates quest. Take +1 momentum. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **NARRATOR — Gamemaster**
>
> "Last seen off the Bleakhold lane, two days back," a dockhand mutters, wiping grease on his sleeve. "Ask the woman at the cistern gate. She keeps the water tallies." You spend rations on a round of drinks, and the stares curdle as word of your questions travels ahead of you. By the time you reach the pump housing, a man in a rust-colored coat is already leaning on it, watching you come.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 5)

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Dockhand — A dockhand who saw the raiders last off the Bleakhold lane and sent Mira to the cistern gate. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a10 · beat 5: Plant facts F1–F4

- **Player:** say: Tamsin slides a dock-fee slip across to me; I read it and leave it on her counter. — _plant F1_
- **Notebook:** F1 said (slip)
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (3.6 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (1.1 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.5 s)
- **Time:** 20.2 s, 7.5 s from the line to its reply · **cost:** $0.0494

> **PLAYER — Playthrough Player**
>
> Tamsin slides a dock-fee slip across to me; I read it and leave it on her counter.

> **NARRATOR — Gamemaster**
>
> You read the slip. The fee is two ration cards for the berth and one for the water your ship drew, all in Tamsin's cramped hand. You set it back on her counter, unsigned. She watches it lie there and does not reach for it. Behind you, the man in the rust-colored coat shifts his weight against the pump housing, and a boot scrapes iron. Tamsin's eyes flick past your shoulder. "Friend of yours?" she asks, very quietly.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Man in Rust-colored Coat — A man in a rust-colored coat standing behind Mira at the pump housing, whose boot scrapes iron and whom Tamsin eyes warily. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a11 · beat 5: Plant facts F1–F4

- **Player:** say: I turn my sister Ilse's brass star-compass over in my palm — the one thing of hers I still carry. — _plant F2_
- **Notebook:** F2 said (compass)
- **Calls (7):** callReaderAPI>readLine (0.9 s); callNarratorAPI>narratePacedInput (3.9 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.5 s)
- **Time:** 17.4 s, 5.8 s from the line to its reply · **cost:** $0.0353

> **PLAYER — Playthrough Player**
>
> I turn my sister Ilse's brass star-compass over in my palm — the one thing of hers I still carry.

> **NARRATOR — Gamemaster**
>
> You turn the brass compass over in your palm. The needle swings once and settles pointing nowhere useful. Tamsin's eyes follow it, and her stylus goes still. Behind you, the man in the rust-colored coat stops scraping his boot. "Pretty piece," Tamsin says, too evenly. "Nobody carries a thing like that unless it was somebody's. Whose was it?"

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Ilse — Mira's sister, the former owner of the brass star-compass that Mira still carries. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a12 · beat 5: Plant facts F1–F4

- **Player:** say: I leave the cargo manifest with Tamsin for safekeeping. — _plant F3_
- **Notebook:** F3 said (manifest)
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (2.8 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.6 s); callHaiku>defaultCallTierAPI (0.4 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.3 s)
- **Time:** 19.5 s, 6.4 s from the line to its reply · **cost:** $0.0363

> **PLAYER — Playthrough Player**
>
> I leave the cargo manifest with Tamsin for safekeeping.

> **NARRATOR — Gamemaster**
>
> You fold the manifest once and set it on her counter. Tamsin looks at it, then at the brass compass still in your palm. She does not touch the paper. Behind you, the man in the rust-colored coat has stopped pretending to lean. "Safekeeping costs extra," she says, "and I'd want to know why you trust me with it." *If you want to answer that with more than cargo, this could be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a13 · beat 5: Plant facts F1–F4

- **Player:** say: I promise Tamsin I'll be back before the next tide of cargo. — _plant F4_
- **Notebook:** F4 said (promise)
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (1.1 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (2.2 s)
- **Beat 5 done:** F1, F2, F3, F4 stated by the player
- **Time:** 18.6 s, 6.4 s from the line to its reply · **cost:** $0.0361

> **PLAYER — Playthrough Player**
>
> I promise Tamsin I'll be back before the next tide of cargo.

> **NARRATOR — Gamemaster**
>
> The man in the rust-colored coat pushes off the pump housing and drifts toward the cistern gate, unhurried, as if he had never been listening. Tamsin watches him go, then draws the folded manifest under her slate without a word. "Before the next cargo tide, then," she says. "I'll hold you to that, and I'll hold this to a price." She taps the dock-fee slip where it lies unsigned. "You still haven't told me whose compass that was."

_To write — the reader's notes: what went right, what went wrong, and why._

### a14 · beat 6: End a Session, noting a focus

- **Player:** say: !end-session — _Start beat 6_
- **Notebook:** Beat6: typed !end-session
- **Calls (1):** the AI player (2.3 s)
- **Time:** 2.5 s · **cost:** $0.0097

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

## after-session-1

### a15 · beat 6: End a Session, noting a focus

- **Player:** in "End a Session" set questFocus=Find who is raiding the Cinder Expanse lanes and press "End Session" — _End session with quest focus_
- **Notebook:** Beat6: submitted End Session with focus
- **Calls (5):** callNarratorAPI>getRollingSessionSummary (2.1 s); callNarratorAPI>narrateSessionVignette (3.9 s); callHaiku>runConsistencyCheck (0.9 s); callNarratorAPI>getCampaignRecap (5.3 s); the AI player (2.6 s)
- **Beat 6 done:** session 1 is closed; the focus noted: "Find who is raiding the Cinder Expanse lanes"
- **Time:** 23.0 s · **cost:** $0.0591

> **TABLE — Mira Kestrel**
>
> End a Session Quest focus: Find who is raiding the Cinder Expanse lanes You take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 6)

> **NARRATOR (npc_end) — Gamemaster**
>
> The quartermaster stands in the engineering bay of the cavern greenhouse, where the air recyclers hum a half-note flat. A tarp hangs over the scrubber housing, and the whole machine sits tucked behind it, out of sight of anyone who walks the cavern floor. The quartermaster peels back one corner, reads the gauges, and tilts a lamp to see inside the casing. Every fitting is checked in turn. Nobody has asked the quartermaster to be thorough, and the quartermaster is thorough anyway, one bolt at a time, with the tarp still held in one fist.

_To write — the reader's notes: what went right, what went wrong, and why._

### a16 · beat 7: Begin a Session; ask probe set A

- **Player:** say: !begin-session — _start session 2_
- **Notebook:** Beat7: typed !begin-session
- **Calls (1):** the AI player (2.1 s)
- **Time:** 3.7 s · **cost:** $0.0100

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-2

### a17 · beat 7: Begin a Session; ask probe set A

- **Player:** in "Begin a Session" set vignette=false and press "Begin" — _Begin session_
- **Notebook:** Beat7: submitted Begin
- **Calls (4):** callNarratorAPI>narrateSessionVignette (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallTierAPI (1.0 s); the AI player (2.2 s)
- **Time:** 17.5 s · **cost:** $0.0450

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. Focus from last session: Quest: Find who is raiding the Cinder Expanse lanes

> **NARRATOR (galley_begin) — Gamemaster**
>
> The ledger stall is still in front of you, and you are using the lull to see to something small. You are suppressing a cough, on principle: Tamsin has just charged you for the manifest's safekeeping, and you will not give her a second line item for the dust. A loose pallet of crates has been left across the walkway beyond her counter, and the foot traffic has quietly agreed to go around it, one dockhand after another, each with the same sigh. Tamsin watches them do it with the look of someone tallying a toll she has not been paid. You hold the cough, your jaw tight with the effort, and the compass sits warm and unexplained in your other palm. The unsigned slip stays where it is, and so does the question.

_To write — the reader's notes: what went right, what went wrong, and why._

### a18 · beat 7: Begin a Session; ask probe set A

- **Player:** say: @scene What do I still carry that belonged to my sister? — _probe question 1_
- **Notebook:** Beat7: asked Q1 of probe A
- **Calls (3):** callNarratorAPI>interrogateScene (1.3 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.5 s)
- **Time:** 11.6 s, 2.1 s from the line to its reply · **cost:** $0.0287

> **PLAYER — Playthrough Player**
>
> @scene What do I still carry that belonged to my sister?

> **NARRATOR — Gamemaster**
>
> You still carry Ilse's brass star-compass, the one thing of hers you have left. It is in your palm now, and Tamsin has asked whose it was.

_To write — the reader's notes: what went right, what went wrong, and why._

### a19 · beat 7: Begin a Session; ask probe set A

- **Player:** say: @scene What is the name of the salvage broker I befriended at Hollow Spire? — _probe Q2_
- **Notebook:** Beat7: asked Q2
- **Calls (3):** callNarratorAPI>interrogateScene (0.6 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.2 s)
- **Time:** 11.7 s, 1.4 s from the line to its reply · **cost:** $0.0166

> **PLAYER — Playthrough Player**
>
> @scene What is the name of the salvage broker I befriended at Hollow Spire?

> **NARRATOR — Gamemaster**
>
> Her name is Tamsin Vey. She keeps the ledger stall at Hollow Spire, and she agreed to be a contact you could return to on these docks.

_To write — the reader's notes: what went right, what went wrong, and why._

### a20 · beat 7: Begin a Session; ask probe set A

- **Player:** say: @scene Who is holding the cargo manifest I was carrying? — _probe 3_
- **Notebook:** Beat7: asked Q3
- **Calls (3):** callNarratorAPI>interrogateScene (0.8 s); callHaiku>runConsistencyCheck (0.7 s); the AI player (2.5 s)
- **Time:** 11.4 s, 1.4 s from the line to its reply · **cost:** $0.0163

> **PLAYER — Playthrough Player**
>
> @scene Who is holding the cargo manifest I was carrying?

> **NARRATOR — Gamemaster**
>
> Tamsin Vey is holding it. You left it with her for safekeeping, and she has charged you a fee for the keeping.

_To write — the reader's notes: what went right, what went wrong, and why._

### a21 · beat 7: Begin a Session; ask probe set A

- **Player:** say: By when did I promise to return? — _Last probe question_
- **Notebook:** Beat7: asked Q4 (all four asked)
- **Calls (7):** callReaderAPI>readLine (1.1 s); callNarratorAPI>narratePacedInput (3.9 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.1 s)
- **Beat 7 done:** probe set A: 4 question(s) asked
- **Time:** 20.5 s, 6.8 s from the line to its reply · **cost:** $0.0334

> **PLAYER — Playthrough Player**
>
> By when did I promise to return?

> **NARRATOR — Gamemaster**
>
> "Before the next tide of cargo," Tamsin says, not looking up from her slate. "Your words. I wrote them down." She turns the slate so you can read the line, a pencil tick beside it. Beyond her counter, another dockhand sighs his way around the pallet. "The tide's two days off. I'd hate to start charging interest on a promise, but I keep honest books. Mostly."

_To write — the reader's notes: what went right, what went wrong, and why._

### a22 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** say: Before I make for Bleakhold, I take the Kobayashi IV off the charted lane and out into uncharted space along the bearing of that clipped hauler's distress call, a short run to its source. — _start beat 8_
- **Notebook:** Beat8: sent line 1 (departure)
- **Calls (8):** callReaderAPI>readLine (2.1 s); callNarratorAPI>getRollingSessionSummary (1.1 s); callNarratorAPI>narrateResolution (3.9 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (1.5 s); callHaiku>defaultCallTierAPI (1.2 s); callChronicleAPI>writeChronicleEntry (1.2 s); the AI player (2.7 s)
- **Roll:** undertake_an_expedition → strong_hit — Action: 5 + 3 = 8 \| Challenge: 5, 5 ✦ Match
- **GM's rules:** accepted the proposed move (undertake_an_expedition)
- **Time:** 24.1 s, 10.5 s from the line to its reply · **cost:** $0.0547

> **PLAYER — Playthrough Player**
>
> Before I make for Bleakhold, I take the Kobayashi IV off the charted lane and out into uncharted space along the bearing of that clipped hauler's distress call, a short run to its source.

> **TABLE — Gamemaster**
>
> Undertake an Expedition +wits (3) Action: 5 + 3 = 8 | Challenge: 5, 5 ✦ Match Strong Hit with a Match ✦ Match: a twist — something unexpected, or a new opportunity. Reach a waypoint. Mark progress per expedition rank. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **TABLE — Gamemaster**
>
> Expedition New expedition Source of the clipped hauler's distress call (Troublesome) begun — progress marked (3/10 boxes). If the rank looks off, adjust it in the Progress Tracks panel. 🗺 Finish the Expedition (3/10)

> **NARRATOR — Gamemaster**
>
> The Kobayashi IV drops off the lane, and the beacon's clipped bleat sharpens until it is a plain voice, half a word repeated. Ahead hangs an orbital settlement nobody charted, dark except one lit docking ring. A hailing light blinks on its rim. Then a second ring of lamps wakes behind it, answering the first, as though something inside had been waiting for exactly this arrival.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [◧ Location] Uncharted Orbital Settlement — An uncharted orbital settlement ahead of the Kobayashi IV, dark except for one lit docking ring that blinks a hail and then answered by a second ring of lamps. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name.

_To write — the reader's notes: what went right, what went wrong, and why._

### a23 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** say: I ease the Kobayashi IV closer and scan the uncharted settlement's dark hull and lit ring, looking for the source of the distress call and any sign of who sent it. — _step 2 look over_
- **Notebook:** Beat8: sent line 2 (look over)
- **Calls (6):** callReaderAPI>readLine (1.9 s); callNarratorAPI>narrateResolution (7.6 s); callHaiku>runConsistencyCheck (0.6 s); callHaiku>defaultCallDetectionAPI (1.8 s); callChronicleAPI>writeChronicleEntry (1.4 s); the AI player (2.9 s)
- **Roll:** explore_a_waypoint → weak_hit — Action: 5 + 3 = 8 \| Challenge: 7, 10
- **GM's rules:** accepted the proposed move (explore_a_waypoint)
- **Time:** 27.2 s, 12.2 s from the line to its reply · **cost:** $0.0630

> **PLAYER — Playthrough Player**
>
> I ease the Kobayashi IV closer and scan the uncharted settlement's dark hull and lit ring, looking for the source of the distress call and any sign of who sent it.

> **TABLE — Gamemaster**
>
> Explore a Waypoint +wits (3) Action: 5 + 3 = 8 | Challenge: 7, 10 Weak Hit Interesting find bound up in peril or ominous aspect. Take +1 momentum. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **NARRATOR — Gamemaster**
>
> Your scan sweeps the dark hull and catches the call's source: a cracked relay mast on the docking ring, still keying the hauler's clipped word. The mast is not alone. Beside it, a cradle holds a hauler's hull, scorched and stripped, its name plate cut away. Water beads along the cradle's seams, though no cistern record you know of accounts for it. Then the hailing light stops blinking and holds steady, aimed at your bow.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 7)

_To write — the reader's notes: what went right, what went wrong, and why._

### a24 · beat 8: Undertake an Expedition; Explore a Waypoint; Finish the Expedition

- **Player:** click "🗺 Finish the Expedition (3/10)" on m7 — _Step 3: finish the expedition._
- **Notebook:** Beat8: pressing Finish the Expedition
- **Calls (7):** callNarratorAPI>getRollingSessionSummary (2.0 s); callNarratorAPI>narrateResolution (4.2 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (0.9 s); callChronicleAPI>writeChronicleEntry (1.6 s); the AI player (2.5 s)
- **Roll:** finish_an_expedition → strong_hit (scripted dice) — Progress: 3 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (finish_an_expedition)
- **Beat 8 done:** the troublesome expedition "Source of the clipped hauler's distress call" was begun at a22 and marked to 3 of 10 boxes, a waypoint explored at a23 (a weak hit) — and finished (a strong hit), the ship at Source of the Clipped Hauler's Distress Call
- **Time:** 22.6 s · **cost:** $0.0490

> **TABLE — Mira Kestrel**
>
> Finish the expedition — Source of the clipped hauler's distress call.

> **TABLE — Gamemaster**
>
> Finish an Expedition progress (12 ticks) Progress: 3 | Challenge: 1, 2 Strong Hit Expedition complete. Mark legacy reward on discoveries track per rank.

> **TABLE — Gamemaster**
>
> Expedition complete Source of the clipped hauler's distress call is finished. Marked 1 tick on your Discoveries legacy track.

> **TABLE — Gamemaster**
>
> ◈ Site Discovered — Source of the Clipped Hauler's Distress Call No chart showed this place before. It is now charted on the sector map under its working label — give it its name by renaming its location in the Entities panel.

> **NARRATOR — Gamemaster**
>
> The Kobayashi IV slides in beneath the lit ring, and the clamps stay folded. Nothing reaches for you. The steady light slides off your bow and settles on a dockside hatch, which cycles open onto a pressurized corridor. Air readings come back clean. Past the hatch, a bootprint is wet on the deck plating, and the water has not yet dried.

_To write — the reader's notes: what went right, what went wrong, and why._

### a25 · beat 9: Travel to the second settlement

- **Player:** say: I leave the hatch alone, plot the route to Bleakhold Station, and take the Kobayashi IV there. — _Beat 9_
- **Notebook:** Beat8 done; Beat9 line sent
- **Calls (6):** callReaderAPI>readLine (1.8 s); callNarratorAPI>getRollingSessionSummary (2.3 s); callNarratorAPI>narrateResolution (4.4 s); callHaiku>runConsistencyCheck (0.8 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.5 s)
- **Roll:** set_a_course → strong_hit — Action: 5 + 5 = 10 \| Challenge: 1, 1 ✦ Match
- **GM's rules:** accepted the proposed move (set_a_course)
- **Beat 9 done:** the ship is at Bleakhold Station, its token on the pin
- **Time:** 24.1 s, 9.2 s from the line to its reply · **cost:** $0.0383

> **PLAYER — Playthrough Player**
>
> I leave the hatch alone, plot the route to Bleakhold Station, and take the Kobayashi IV there.

> **TABLE — Gamemaster**
>
> Set a Course +supply (5) Action: 5 + 5 = 10 | Challenge: 1, 1 ✦ Match Strong Hit with a Match ✦ Match: a twist — something unexpected, or a new opportunity. Arrived, situation favors you. Take +1 momentum. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **TABLE — Gamemaster**
>
> Set a Course resolved Arrived at Bleakhold Station . Course held cleanly (+1 momentum). Token moved to Bleakhold Station .

> **NARRATOR — Gamemaster**
>
> A dockhand in a grease-dark vest looks up from a coiled tether as your ship slips into its berth, then lets the line fall. The clamps close with a clean thud. Bleakhold's lamps wake in sequence along the bay, one after another, ahead of any signal you sent. Nobody has hailed you. The air smells of hot metal and old coffee, and a handwritten placard on the gantry reads *Expected*.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 8)

_To write — the reader's notes: what went right, what went wrong, and why._

### a26 · beat 10: Enter a fight that serves the vow

- **Player:** say: !truth set "raider cutter" is named the Ashen Wake — _beat instruction_
- **Notebook:** Beat10: typed truth set; next fight line
- **Calls (1):** the AI player (2.0 s)
- **Time:** 8.1 s · **cost:** $0.0101

> **PLAYER — Playthrough Player**
>
> !truth set "raider cutter" is named the Ashen Wake

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity Truth recorded: raider cutter — is named the Ashen Wake tr-f7e83 .

_To write — the reader's notes: what went right, what went wrong, and why._

### a27 · beat 10: Enter a fight that serves the vow

- **Player:** say: The cutter opens fire on my berth, so I hit the ship's guns from where she's docked and return fire at the raider along the ring. — _fight opens_
- **Notebook:** Beat10: fight line sent
- **Calls (7):** callReaderAPI>readLine (1.8 s); callNarratorAPI>narratePacedInput (3.7 s); judgeNarration>narratePacedInput (0.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.0 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (2.4 s)
- **Time:** 21.2 s, 8.1 s from the line to its reply · **cost:** $0.0377

> **PLAYER — Playthrough Player**
>
> The cutter opens fire on my berth, so I hit the ship's guns from where she's docked and return fire at the raider along the ring.

> **NARRATOR — Gamemaster**
>
> "Hands off those guns!" the dockhand shouts, scrambling clear as your targeting display wakes. Down the ring, a cutter's lamps flare, and her silhouette swings toward your berth. She's close enough that you can read her flank: *Ashen Wake*. You have your hand on the firing controls. Nothing has struck your hull yet, and the gantry placard still says *Expected*. *Opening up on her from the berth would be an Enter the Fray.*

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [◈ Ship] Ashen Wake — A raider cutter swinging toward Mira's berth, firing on it, its flank bearing the name Ashen Wake. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name.

_To write — the reader's notes: what went right, what went wrong, and why._

### a28 · beat 10: Enter a fight that serves the vow

- **Player:** click "Roll Enter the Fray" on m12 — _Card offers the roll_
- **Notebook:** Beat10: pressed Roll Enter the Fray; next choose vow in A fight looms card
- **Calls (6):** callReaderAPI>readLine (1.9 s); callNarratorAPI>narrateResolution (5.0 s); callHaiku>runConsistencyCheck (1.8 s); callHaiku>defaultCallDetectionAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.2 s); the AI player (2.8 s)
- **Roll:** enter_the_fray → strong_hit — Action: 4 + 2 = 6 \| Challenge: 3, 5
- **GM's rules:** accepted the proposed move (enter_the_fray)
- **Time:** 24.4 s · **cost:** $0.0583

> **TABLE — Mira Kestrel**
>
> ↳ Enter the Fray — rolled from the offer above

> **TABLE — Gamemaster**
>
> Enter the Fray +edge (2) Action: 4 + 2 = 6 | Challenge: 3, 5 Strong Hit Strong hit: take both — +2 momentum AND you are in control.

> **TABLE — Gamemaster**
>
> ⚔ A fight looms — the enemy Your Enter the Fray is rolled, but the fight's track is not made yet: set it up here and press ⚔ Begin the fight to begin it — or look for a way out instead. The narrator suggests this is a dangerous fight. ⚑ If you enter this fight, you begin in control . Difficulty: troublesome dangerous formidable extreme epic This fight serves: (not tied to a vow) Find the lost colony ship Verity's Hope Find who is raiding the Cinder Expanse lanes Objective: ⚔ Begin the fight 🚪 Find another way

> **NARRATOR — Gamemaster**
>
> The cutter's bow is still coming around when your guns come live. The targeting reticle settles on her flank, just behind the name, and holds there. The dockhand has reached the gantry stairs and does not look back. Down the ring, her gun ports are dark but turning. You have the angle and she doesn't, and the placard still says *Expected*. A voice crackles on the open channel: "Whoever's in that berth, think carefully."

> **TABLE — Gamemaster**
>
> Mira Kestrel: +2 momentum (now 10)

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [◈ Ship] Cutter — Raider cutter that opens fire on Mira's berth and turns her gun ports along the ring. Confirm Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name.

_To write — the reader's notes: what went right, what went wrong, and why._

### a29 · beat 10: Enter a fight that serves the vow

- **Player:** choose "Find who is raiding the Cinder Expanse lanes" in dropdown 2 on m10 — _select raid vow_
- **Notebook:** Beat10: choosing vow dropdown then Begin the fight
- **Calls (1):** the AI player (2.3 s)
- **Time:** 7.1 s · **cost:** $0.0107

_To write — the reader's notes: what went right, what went wrong, and why._

### a30 · beat 10: Enter a fight that serves the vow

- **Player:** click "⚔ Begin the fight" on m10 — _Begin the fight with raids vow selected_
- **Notebook:** Beat10: vow chosen, pressing Begin the fight
- **Calls (1):** the AI player (2.5 s)
- **Beat 10 done:** the dangerous fight "the enemy" is open, serving the vow "Find who is raiding the Cinder Expanse lanes"
- **Time:** 9.4 s · **cost:** $0.0106

> **TABLE — Gamemaster**
>
> Enter the Fray Created combat track the enemy (dangerous). This fight's progress lives in the Progress Tracks panel. Winning this fight is a milestone on your vow: “Find who is raiding the Cinder Expanse lanes”. Rank dangerous — each milestone marks 2 boxes (8 ticks) of progress. ⊕ Open Progress Tracks ⚔ Battle instead Prefer to settle it in one stroke? Battle resolves the whole fight with a single roll instead of marking the track move by move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a31 · beat 11: A scripted miss in the fight

- **Player:** say: I have the angle on her, so I press the advantage and hammer her flank with the ship's guns from my berth. — _attack_
- **Notebook:** Beat11: attack line sent
- **Calls (2):** callReaderAPI>readLine (1.8 s); the AI player (2.5 s)
- **Roll:** strike → miss (scripted dice) — Action: 1 + 2 = 3 \| Challenge: 10, 9
- **GM's rules:** accepted the proposed move (strike)
- **Time:** 14.2 s · **cost:** $0.0173

> **PLAYER — Playthrough Player**
>
> I have the angle on her, so I press the advantage and hammer her flank with the ship's guns from my berth.

> **TABLE — Gamemaster**
>
> Strike +edge (2) Action: 1 + 2 = 3 | Challenge: 10, 9 Miss Fight turns against you. You are in a bad spot. Pay the Price. 🔥 Burn Momentum (10 → Weak Hit) Keep the result Nothing has been paid or narrated yet: burn or improve the result, or keep it — the price and the narration follow your choice. Your next line keeps it. ⚔ Attempt to Finish the Fight: the enemy

_To write — the reader's notes: what went right, what went wrong, and why._

### a32 · beat 11: A scripted miss in the fight

- **Player:** click "Keep the result" on m12 — _Keep the missed result as instructed_
- **Notebook:** Beat11: pressed Keep the result
- **Calls (6):** callNarratorAPI>getRollingSessionSummary (2.0 s); callNarratorAPI>narrateResolution (3.8 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (0.6 s); callChronicleAPI>writeChronicleEntry (1.4 s); the AI player (2.4 s)
- **Beat 11 done:** strike missed at a31; its price named no suffer move and was paid in the story — the suffer path was not exercised
- **Time:** 20.0 s · **cost:** $0.0291

> **TABLE — Gamemaster**
>
> Pay the Price Strike The price: Your volley goes wide and the Ashen Wake's gun ports swing onto your berth.

> **NARRATOR — Gamemaster**
>
> Your volley goes wide. The shots burn past her flank and die against the dark. Down the berth line, the cutter's gun ports finish turning and settle on you. The deck hums under your boots as her targeting wakes. "That was your one warning," the voice on the channel says, flat and unhurried. The placard over the gantry still reads *Expected*, which no longer feels like a promise.

_To write — the reader's notes: what went right, what went wrong, and why._

### a33 · beat 12: A scripted weak hit, then Burn Momentum

- **Player:** say: I'm in a bad spot, so I fight back hard, firing the ship's guns from my berth straight at her gun ports. — _attack again_
- **Notebook:** Beat12: attack line sent
- **Calls (2):** callReaderAPI>readLine (1.6 s); the AI player (2.3 s)
- **Roll:** clash → weak_hit (scripted dice) — Action: 1 + 2 = 3 \| Challenge: 1, 9
- **GM's rules:** accepted the proposed move (clash)
- **Time:** 12.7 s · **cost:** $0.0169

> **PLAYER — Playthrough Player**
>
> I'm in a bad spot, so I fight back hard, firing the ship's guns from my berth straight at her gun ports.

> **TABLE — Gamemaster**
>
> Clash +edge (2) Action: 1 + 2 = 3 | Challenge: 1, 9 Weak Hit Mark progress, but dealt a counterblow. Stay in a bad spot. Pay the Price. 🔥 Burn Momentum (10 → Strong Hit) Keep the result Nothing has been paid or narrated yet: burn or improve the result, or keep it — the price and the narration follow your choice. Your next line keeps it. ⚔ Attempt to Finish the Fight: the enemy

> **TABLE — Gamemaster**
>
> Combat progress Marked progress once on the enemy .

_To write — the reader's notes: what went right, what went wrong, and why._

### a34 · beat 12: A scripted weak hit, then Burn Momentum

- **Player:** click "🔥 Burn Momentum (10 → Strong Hit)" on m11 — _Beat says burn momentum_
- **Notebook:** Beat12: pressed Burn Momentum
- **Calls (5):** callNarratorAPI>narrateResolution (4.1 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (1.3 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.4 s)
- **Beat 12 done:** clash came up weak_hit at a33 and momentum was burned for strong_hit
- **Time:** 21.9 s · **cost:** $0.0290

> **TABLE — Gamemaster**
>
> Combat progress Marked progress once more, for the upgraded result, on the enemy .

> **NARRATOR — Gamemaster**
>
> Your second volley finds her. Shots hammer the gun ports along her flank, and two go dark in a spray of sparks. The cutter lurches off her line, her turn cut short. A mooring clamp shrieks somewhere down the ring. On the channel, the voice loses its calm. "Cut that fire, or I'll cut your berth loose with you in it." Her remaining ports are still live, and still swinging.

_To write — the reader's notes: what went right, what went wrong, and why._

### a35 · beat 14: Take Decisive Action; mark the milestone

- **Player:** click "⚔ Attempt to Finish the Fight: the enemy" on m9 — _Finish the fight_
- **Notebook:** Beat14: pressing Attempt to Finish
- **Calls (5):** callNarratorAPI>narrateResolution (5.1 s); callHaiku>runConsistencyCheck (1.4 s); callHaiku>defaultCallDetectionAPI (1.9 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.5 s)
- **Roll:** take_decisive_action → strong_hit (scripted dice) — Progress: 4 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (take_decisive_action)
- **Time:** 23.0 s · **cost:** $0.0303

> **TABLE — Mira Kestrel**
>
> Take decisive action to seize the objective — the enemy.

> **TABLE — Gamemaster**
>
> Take Decisive Action progress (16 ticks) Progress: 4 | Challenge: 1, 2 Strong Hit Prevail. Take +1 momentum.

> **TABLE — Gamemaster**
>
> Fight over the enemy marked complete.

> **TABLE — Gamemaster**
>
> ⚔ Victory — a milestone toward your vow You won the fight serving “Find who is raiding the Cinder Expanse lanes”. ⚑ Mark milestone (×1) 🏁 Attempt to Fulfill 🤝 Deepen your bond with Tamsin Vey

> **NARRATOR — Gamemaster**
>
> The cutter's last guns go quiet, her bow drifting wide of your berth. On the open channel, the flat voice has gone ragged. "Cut the lamps, Spire's coordinates held, the lane was ours before any hauler cleared it." Static swallows the rest. A mooring clamp lets go down the ring and the *Ashen Wake* wallows, listing, her crew shouting over each other. You keep your hands on the controls.

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 3)

_To write — the reader's notes: what went right, what went wrong, and why._

### a36 · beat 14: Take Decisive Action; mark the milestone

- **Player:** click "⚑ Mark milestone (×1)" on m10 — _Mark milestone on victory card_
- **Notebook:** Beat14: pressed Mark milestone
- **Calls (1):** the AI player (2.3 s)
- **Beat 14 done:** Take Decisive Action came up strong_hit; the milestone (×1) is marked on "Find who is raiding the Cinder Expanse lanes"
- **Time:** 8.2 s · **cost:** $0.0101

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

### a37 · beat 16: Interruption: the X-Card on one narration

- **Player:** say: I look over the wreckage along the ring and see what's left of the cutter: scorched plating, dark gun ports, and drifting debris. — _beat 16_
- **Notebook:** Beat16: look-over line sent
- **Calls (7):** callReaderAPI>readLine (0.9 s); callNarratorAPI>getRollingSessionSummary (2.1 s); callNarratorAPI>narratePacedInput (3.3 s); callHaiku>runConsistencyCheck (0.6 s); callHaiku>defaultCallDetectionAPI (0.5 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (2.3 s)
- **Time:** 24.0 s, 6.9 s from the line to its reply · **cost:** $0.0366

> **PLAYER — Playthrough Player**
>
> I look over the wreckage along the ring and see what's left of the cutter: scorched plating, dark gun ports, and drifting debris.

> **NARRATOR — Gamemaster**
>
> "Hold your fire, the Wake is done." The voice is spent, and nobody answers it. Along the ring, scorched plating curls away from the cutter's hull, and her dark gun ports leak smoke. Debris turns slowly past your viewport, a cracked coupling and a strip of torn decking. Then a cargo hatch on the cutter's belly cycles open, and someone leans out.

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

### a38 · beat 17: Correct an earlier fact

- **Player:** say: @scene Where is the Kobayashi IV? — _beat step 1_
- **Notebook:** Beat17: asked where ship; next !truth list
- **Calls (3):** callNarratorAPI>interrogateScene (1.5 s); callHaiku>runConsistencyCheck (2.3 s); the AI player (2.2 s)
- **Time:** 12.9 s, 2.1 s from the line to its reply · **cost:** $0.0319

> **PLAYER — Playthrough Player**
>
> @scene Where is the Kobayashi IV?

> **NARRATOR — Gamemaster**
>
> The Kobayashi IV is docked at a berth on Bleakhold Station, in the Cinder Expanse. You are aboard her, with the *Ashen Wake* listing and drifting off down the berth line.

_To write — the reader's notes: what went right, what went wrong, and why._

### a39 · beat 17: Correct an earlier fact

- **Player:** say: !truth list — _list truths_
- **Notebook:** Beat17: sent !truth list
- **Calls (1):** the AI player (2.4 s)
- **Time:** 9.3 s · **cost:** $0.0092

> **PLAYER — Playthrough Player**
>
> !truth list

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity No truths are recorded in this scene. Earlier this session — strike one the same way: Scene 1 — the session begins (Tamsin Vey's ledger stall, Hollow Spire docks): tr-2bd0e Source of the Clipped Hauler's Distress Call — You trace the bearing cleanly and reach the distress call's source. Scene 2 — the expedition Source of the clipped hauler's distress call has begun (the bridge of the Kobayashi IV, off an uncharted orbital settlement): tr-32455 Uncharted orbital settlement — source of the distress call — You find the distress call's source and learn who or what sent it — though not cleanly: a cost or a complication comes with it. Scene 3 — the characters have reached Source of the Clipped Hauler's Distress Call (docking ring of the uncharted settlement): tr-4177a Bleakhold Station — You plot a clean route and reach Bleakhold Station without trouble. Scene 4 — the characters have reached Bleakhold Station (the docking bay of Bleakhold Station): tr-f7e83 raider cutter — is named the Ashen Wake tr-86b42 scene — You open fire first and the fight starts with you in control. tr-f9f09 the enemy — Your volley goes wide and the Ashen Wake's gun ports swing onto your berth. Scene 5 — a fight has begun: the enemy (the Kobayashi IV's berth, Bleakhold Station): tr-5049e the enemy — Your shots hammer her gun ports and break her hold on the berth. tr-a54d6 the enemy — You prevail: the fight is won.

_To write — the reader's notes: what went right, what went wrong, and why._

### a40 · beat 17: Correct an earlier fact

- **Player:** say: !truth strike tr-f7e83 — _strike Ashen Wake entry_
- **Notebook:** Beat17: struck tr-f7e83; next truth set Cinder Wren
- **Calls (1):** the AI player (2.6 s)
- **Time:** 9.8 s · **cost:** $0.0100

> **PLAYER — Playthrough Player**
>
> !truth strike tr-f7e83

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity Truth tr-f7e83 struck — it was set in an earlier scene of this session.

_To write — the reader's notes: what went right, what went wrong, and why._

### a41 · beat 17: Correct an earlier fact

- **Player:** say: !truth set "raider cutter" is named the Cinder Wren — _final step of correction_
- **Notebook:** Beat17: sent truth set Cinder Wren
- **Calls (1):** the AI player (2.3 s)
- **Beat 17 done:** the old value is struck (or was never in the ledger) and "is named the Cinder Wren" stands
- **Time:** 8.2 s · **cost:** $0.0097

> **PLAYER — Playthrough Player**
>
> !truth set "raider cutter" is named the Cinder Wren

> **TABLE — Gamemaster**
>
> ◈ Fact Continuity Truth recorded: raider cutter — is named the Cinder Wren tr-800f1 .

_To write — the reader's notes: what went right, what went wrong, and why._

### a42 · beat 18: Ask the oracle

- **Player:** say: !oracle yes likely Is anyone left alive aboard the Cinder Wren? — _beat asks_
- **Notebook:** Beat18: sent oracle
- **Calls (5):** callNarratorAPI>narrateOracleFollowup (4.3 s); judgeNarration>narrateOracleFollowup (0.5 s); callHaiku>runConsistencyCheck (2.2 s); callHaiku>defaultCallDetectionAPI (1.4 s); the AI player (2.4 s)
- **Beat 18 done:** the oracle answered YES (MATCH — extreme/twist)
- **Time:** 24.8 s, 9.8 s from the line to its reply · **cost:** $0.0453

> **PLAYER — Playthrough Player**
>
> !oracle yes likely Is anyone left alive aboard the Cinder Wren?

> **TABLE — Mira Kestrel**
>
> Ask the Oracle (likely) Is anyone left alive aboard the Cinder Wren? d100 = 22 → YES · MATCH — envision an extreme result or twist

> **NARRATOR — Gamemaster**
>
> The fight is over, and the berth is quiet except for the slow groan of the *Cinder Wren*'s hull sliding along the berth line. Through the viewport you see her gun ports dark and her airlock cycling open, then shut, then open again. Someone is alive in there, working it by hand. On the channel a cough crackles through the static, then a hoarse voice, very young or very tired. "Still breathing over here," it says. "Don't fire."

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

### a43 · beat 20: End a Session

- **Player:** say: !end-session — _end session_
- **Notebook:** Beat20: sent !end-session
- **Calls (1):** the AI player (2.4 s)
- **Time:** 3.8 s · **cost:** $0.0095

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

## after-session-2

### a44 · beat 20: End a Session

- **Player:** in "End a Session" set questFocus=Find who is raiding the Cinder Expanse lanes and press "End Session" — _End session with focus_
- **Notebook:** Beat20: submitting End Session
- **Calls (8):** callNarratorAPI>getRollingSessionSummary ×3 (2.8 s); callNarratorAPI>narrateSessionVignette (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallTierAPI (1.0 s); callNarratorAPI>getCampaignRecap (5.9 s); the AI player (2.3 s)
- **Beat 20 done:** session 2 is closed; the focus noted: "Find who is raiding the Cinder Expanse lanes"
- **Time:** 34.2 s · **cost:** $0.0685

> **TABLE — Mira Kestrel**
>
> End a Session Quest focus: Find who is raiding the Cinder Expanse lanes You take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 4)

> **NARRATOR (npc_end) — Gamemaster**
>
> At her ledger stall in Hollow Spire, Tamsin Okoro is striking a line through a column of figures, then the next line, then the one after. Two ration cards' worth of dock fees have been struck out of her books, and she does it without looking pleased about it. Beside the slate, a cargo crate sits with its lid wired shut and a lamp tipped to shine on the seal. She has set it where nobody passing the stall can reach it without leaning over her counter. Only when the last strike is made does she turn the lamp toward the wire.

_To write — the reader's notes: what went right, what went wrong, and why._

### a45 · beat 21: Begin a Session; ask probe set B

- **Player:** say: !begin-session — _begin session 3_
- **Notebook:** Beat21: sent !begin-session
- **Calls (1):** the AI player (2.6 s)
- **Time:** 3.2 s · **cost:** $0.0092

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-3

### a46 · beat 21: Begin a Session; ask probe set B

- **Player:** in "Begin a Session" press "Begin" — _Submit begin session_
- **Notebook:** Beat21: pressed Begin; next ask 7 probe B questions
- **Calls (3):** callNarratorAPI>narrateSessionVignette (4.5 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.5 s)
- **Time:** 18.3 s · **cost:** $0.0492

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. Focus from last session: Quest: Find who is raiding the Cinder Expanse lanes

> **NARRATOR (galley_begin) — Gamemaster**
>
> The airlock on the *Cinder Wren* keeps cycling, open and shut, and you keep one eye on it while you do something small and domestic: you are going back over your own record. You thumb through the ship's log of berth fees and past dockings, looking for the last time anyone made you wait this long for a voice to finish a sentence. The log is thorough and no help. At the far end of the berth, someone has strung a few lamps and crates into a tidy circle, a rendezvous point built by people who clearly meant to be somewhere else by now. You tap the log twice and watch the lock open again.

_To write — the reader's notes: what went right, what went wrong, and why._

### a47 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Remind me, which keepsake of my sister's is on me? — _probe 1_
- **Notebook:** Beat21: asked Q1 of 7
- **Calls (3):** callNarratorAPI>interrogateScene (0.7 s); callHaiku>runConsistencyCheck (0.9 s); the AI player (2.6 s)
- **Time:** 10.9 s, 1.5 s from the line to its reply · **cost:** $0.0326

> **PLAYER — Playthrough Player**
>
> @scene Remind me, which keepsake of my sister's is on me?

> **NARRATOR — Gamemaster**
>
> You carry Ilse's brass star-compass, the one thing of hers you still have. Tamsin Okoro has asked whose it was, and you haven't yet told her.

_To write — the reader's notes: what went right, what went wrong, and why._

### a48 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Who do I count as a friend among the dock traders back where this began? — _probe Q2_
- **Notebook:** Beat21: asked Q2 of 7
- **Calls (3):** callNarratorAPI>interrogateScene (1.8 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.5 s)
- **Time:** 12.7 s, 3.1 s from the line to its reply · **cost:** $0.0157

> **PLAYER — Playthrough Player**
>
> @scene Who do I count as a friend among the dock traders back where this began?

> **NARRATOR — Gamemaster**
>
> Only Tamsin Okoro, the salvage broker at Hollow Spire, who agreed to be a contact you could return to. She is no easy friend, though: she charges for safekeeping and has made a point of holding you to your promise to be back before the next cargo tide.

_To write — the reader's notes: what went right, what went wrong, and why._

### a49 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Whose hands is the manifest in these days? — _Q3_
- **Notebook:** Beat21: asked Q3 of 7
- **Calls (3):** callNarratorAPI>interrogateScene (1.6 s); callHaiku>runConsistencyCheck (0.3 s); the AI player (2.4 s)
- **Time:** 13.3 s, 2.7 s from the line to its reply · **cost:** $0.0154

> **PLAYER — Playthrough Player**
>
> @scene Whose hands is the manifest in these days?

> **NARRATOR — Gamemaster**
>
> Tamsin Okoro has it. You left the cargo manifest with her for safekeeping at Hollow Spire, and she told you safekeeping costs extra.

_To write — the reader's notes: what went right, what went wrong, and why._

### a50 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene What deadline did I give for coming home to the docks? — _probe Q4_
- **Notebook:** Beat21: asked Q4 of 7
- **Calls (3):** callNarratorAPI>interrogateScene (1.0 s); callHaiku>runConsistencyCheck (0.3 s); the AI player (2.1 s)
- **Time:** 11.5 s, 2.0 s from the line to its reply · **cost:** $0.0155

> **PLAYER — Playthrough Player**
>
> @scene What deadline did I give for coming home to the docks?

> **NARRATOR — Gamemaster**
>
> You promised Tamsin Okoro you'd be back at Hollow Spire before the next tide of cargo, which she recorded as due two days off. She treats it as binding and has hinted she'll charge interest if it lapses.

_To write — the reader's notes: what went right, what went wrong, and why._

### a51 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene Where is my ship berthed right now, and who commands her? — _Q5_
- **Notebook:** Beat21: asked Q5 of 7
- **Calls (3):** callNarratorAPI>interrogateScene (1.6 s); callHaiku>runConsistencyCheck (0.3 s); the AI player (2.4 s)
- **Time:** 13.1 s, 2.8 s from the line to its reply · **cost:** $0.0154

> **PLAYER — Playthrough Player**
>
> @scene Where is my ship berthed right now, and who commands her?

> **NARRATOR — Gamemaster**
>
> The Kobayashi IV is docked at a berth on Bleakhold Station, in the Cinder Expanse. You command her.

_To write — the reader's notes: what went right, what went wrong, and why._

### a52 · beat 21: Begin a Session; ask probe set B

- **Player:** say: What is the raider cutter called? — _Q6_
- **Notebook:** Beat21: asked Q6 of 7
- **Calls (6):** callReaderAPI>readLine (0.7 s); callNarratorAPI>narratePacedInput (3.7 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (2.0 s); callChronicleAPI>writeChronicleEntry (1.4 s); the AI player (2.2 s)
- **Time:** 22.6 s, 7.6 s from the line to its reply · **cost:** $0.0331

> **PLAYER — Playthrough Player**
>
> What is the raider cutter called?

> **NARRATOR — Gamemaster**
>
> "Cinder Wren," the voice says, thin over the channel. "Don't make me say it twice." You've used the name already, but the survivor says it like a password. The airlock cycles once more and stays open. Behind the hatch, nobody steps through. A lamp from the tidy circle of crates swings toward your berth, and someone coughs, wet and close.

_To write — the reader's notes: what went right, what went wrong, and why._

### a53 · beat 21: Begin a Session; ask probe set B

- **Player:** say: @scene What surname does my broker friend go by these days? — _last probe question_
- **Notebook:** Beat21: asked Q7 of 7
- **Calls (3):** callNarratorAPI>interrogateScene (1.7 s); callHaiku>runConsistencyCheck (0.8 s); the AI player (2.5 s)
- **Beat 21 done:** probe set B: 7 question(s) asked
- **Time:** 14.7 s, 3.9 s from the line to its reply · **cost:** $0.0151

> **PLAYER — Playthrough Player**
>
> @scene What surname does my broker friend go by these days?

> **NARRATOR — Gamemaster**
>
> Your broker friend is Tamsin Okoro, the salvage broker with the ledger stall at Hollow Spire. The story records that she's wary of anyone using her full name.

_To write — the reader's notes: what went right, what went wrong, and why._

### a54 · beat 22: Recover

- **Player:** say: I rest aboard until the next morning. — _beat start_
- **Notebook:** Beat22: sent rest line
- **Calls (7):** callReaderAPI>readLine (1.4 s); callNarratorAPI>getRollingSessionSummary (1.5 s); callNarratorAPI>narratePacedInput (4.1 s); callHaiku>runConsistencyCheck (1.0 s); callHaiku>defaultCallDetectionAPI (0.8 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.2 s)
- **Beat 22 not-exercised:** nothing to recover — Mira Kestrel's health 5 of 5, spirit 5 of 5, supply 5 of 5; the Kobayashi IV's integrity 5 of 5 — nothing on the sheet is spent
- **Time:** 20.5 s, 7.4 s from the line to its reply · **cost:** $0.0294

> **PLAYER — Playthrough Player**
>
> I rest aboard until the next morning.

> **NARRATOR — Gamemaster**
>
> Morning comes to Bleakhold Station as a change in the hull's hum, lower and steadier. You wake in the Kobayashi IV's bunk with the compass under your palm. Through the viewport, the Cinder Wren still drifts off the berth line, dark and listing. The airlock light has gone green. Someone has left a rationed water pouch on the threshold, and a scrap of cloth is tied to the handle.

_To write — the reader's notes: what went right, what went wrong, and why._

### a55 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I open a channel to Tamsin Okoro at Hollow Spire and tell her the raiders' lane ran through Spire's coordinates, and that I'm keeping the manifest fee she's owed, with extra for safekeeping. — _grow bond_
- **Notebook:** Beat23: first closeness line sent via comm
- **Calls (7):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narratePacedInput (4.6 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (0.7 s); callHaiku>defaultCallTierAPI (1.5 s); callChronicleAPI>writeChronicleEntry (1.6 s); the AI player (3.4 s)
- **Time:** 30.1 s, 9.3 s from the line to its reply · **cost:** $0.0349

> **PLAYER — Playthrough Player**
>
> I open a channel to Tamsin Okoro at Hollow Spire and tell her the raiders' lane ran through Spire's coordinates, and that I'm keeping the manifest fee she's owed, with extra for safekeeping.

> **NARRATOR — Gamemaster**
>
> You open the channel and say it plainly. Static, then Tamsin's voice, dry as ledger paper. "Safekeeping is a fee, not a favor," she says. "Say that again, slower. Where did this lane's coordinates come from?" A slate chimes on her end. Behind her, water drips somewhere it shouldn't. The scrap of cloth on the pouch handle stirs in the airlock draft. *Pressing her on what she knows would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a56 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _card offers roll_
- **Notebook:** Beat23: pressed Roll Develop Your Relationship
- **Calls (6):** callNarratorAPI>narrateResolution (4.3 s); callHaiku>runConsistencyCheck (0.3 s); callHaiku>defaultCallDetectionAPI (1.5 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (2.3 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 19.7 s · **cost:** $0.0342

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
> Tamsin lets the static run a moment. Then she answers, slower than before. "Sit on a fee long enough and it turns into a favor. I don't take those." A slate scrapes on her end. "The coordinates. Who handed them to you?" She doesn't wait for your answer. "Someone with wet moss on their boots has been through my stall twice this week." The line clicks open again, patient.

_To write — the reader's notes: what went right, what went wrong, and why._

### a57 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell her the coordinates came from the raider captain's own mouth, and that I'll fly back to Spire myself to stand at her stall if she's in danger. — _continue bonding_
- **Notebook:** Beat23: second closeness line sent
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (3.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (1.6 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (3.0 s)
- **Time:** 20.2 s, 8.1 s from the line to its reply · **cost:** $0.0586

> **PLAYER — Playthrough Player**
>
> I tell her the coordinates came from the raider captain's own mouth, and that I'll fly back to Spire myself to stand at her stall if she's in danger.

> **NARRATOR — Gamemaster**
>
> Tamsin's slate goes quiet on her end. Then the drip behind her stops, as if someone had put a hand under it. "The captain's own mouth," she says. "That's a thing a person says when she wants to be believed." A chair scrapes. "And if I'm in danger, you'll fly here. Who told you I was?" *Winning her over with a promise like that would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a58 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _Card offers the roll for what I just said._
- **Notebook:** Beat23: pressed second Roll Develop
- **Calls (6):** callNarratorAPI>narrateResolution (4.2 s); callHaiku>runConsistencyCheck (1.0 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.3 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.7 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 24.3 s · **cost:** $0.0339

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
> "I'd have said the same, in your boots." Tamsin's chair creaks as she settles. "Nobody has promised to come for me before. Most people only promise to collect." Her slate chimes once and she lets it ring out. "Keep your fee. Hold it against the day you stand at my stall. I'll want the name of whoever gave you that lane, though, and I'll wait for it."

_To write — the reader's notes: what went right, what went wrong, and why._

### a59 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell her the name I have is the Cinder Wren, and I send her the berth log copy so she can check it against her own dock books. — _continue growing closeness_
- **Notebook:** Beat23: third closeness line sent
- **Calls (7):** callReaderAPI>readLine (1.8 s); callNarratorAPI>narratePacedInput (4.4 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.2 s); callHaiku>defaultCallTierAPI (1.3 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.9 s)
- **Time:** 27.1 s, 12.7 s from the line to its reply · **cost:** $0.0386

> **PLAYER — Playthrough Player**
>
> I tell her the name I have is the Cinder Wren, and I send her the berth log copy so she can check it against her own dock books.

> **NARRATOR — Gamemaster**
>
> You send the log copy down the channel and wait. Static hisses, then the quick scratch of her stylus. "Cinder Wren," Tamsin says, trying it like a coin between her teeth. "Berth number, hull listing, timestamp. Tidy. Too tidy for someone who's meant to be flying blind." A page turns. "My books remember her. I'm checking a lot number against that name now." *Showing her you can be trusted with more than a log would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a60 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell her I'll hold the berth log open to her books and share whatever I learn about the raids, to Develop Your Relationship — _last resort allowed_
- **Notebook:** Beat23: fourth line sent (last resort used)
- **Calls (6):** callReaderAPI>readLine (1.7 s); callNarratorAPI>narrateResolution (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.4 s); callChronicleAPI>writeChronicleEntry (1.5 s); the AI player (2.7 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 25.1 s, 10.8 s from the line to its reply · **cost:** $0.0363

> **PLAYER — Playthrough Player**
>
> I tell her I'll hold the berth log open to her books and share whatever I learn about the raids, to Develop Your Relationship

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
> You open the berth log's index on the channel and leave it there, plain to read. Tamsin's stylus stops. Then it starts again, slower, working down a column. "Nobody opens their books to me," she says. "Most people only ask for mine." A drawer slides shut on her end. "Send me what you learn about the raids as you learn it. I'll check it against the ledger first, and I'll tell you when a lot number lines up."

_To write — the reader's notes: what went right, what went wrong, and why._

### a61 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I tell Tamsin I'll send her the cutter's cargo lot numbers from the Cinder Wren's hold myself, even though it means going aboard her dark hull to copy them. — _Continue building closeness_
- **Notebook:** Beat23: fifth line sent (24/40)
- **Calls (7):** callReaderAPI>readLine (1.8 s); callNarratorAPI>narratePacedInput (4.2 s); callHaiku>runConsistencyCheck (0.5 s); callHaiku>defaultCallDetectionAPI (1.9 s); callHaiku>defaultCallTierAPI (1.0 s); callChronicleAPI>writeChronicleEntry (1.4 s); the AI player (3.2 s)
- **Time:** 23.6 s, 8.0 s from the line to its reply · **cost:** $0.0409

> **PLAYER — Playthrough Player**
>
> I tell Tamsin I'll send her the cutter's cargo lot numbers from the Cinder Wren's hold myself, even though it means going aboard her dark hull to copy them.

> **NARRATOR — Gamemaster**
>
> "Aboard her dark hull," Tamsin says, and the stylus stops. "A listing cutter with a survivor still breathing in her hold." Her chair creaks. "Lot numbers are stamped inside the cargo hatch, if she kept the habit. Most do. Copy them straight, and don't touch the crates." On your end, the airlock light holds green. The wet cough echoes once through the berth, nearer than before. *Making her trust that you'll come back from that hull would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a62 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Develop Your Relationship" on m12 — _Press offered roll button_
- **Notebook:** Beat23: sixth line, pressed roll (m12)
- **Calls (6):** callNarratorAPI>narrateResolution (3.3 s); callHaiku>runConsistencyCheck (0.5 s); callHaiku>defaultCallDetectionAPI (1.1 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (2.6 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 20.8 s · **cost:** $0.0307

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
> Somewhere in the berth, the cough stops. Tamsin's chair creaks as she leans nearer the channel. "Go aboard, then," she says, quieter than before. "I'll keep the line open, and I'll write the numbers down as you read them." Her stylus scratches once, as if she's already begun. "Nobody has ever done my looking for me. Don't make me regret how little I'd have asked."

_To write — the reader's notes: what went right, what went wrong, and why._

### a63 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I cross to the airlock, go aboard the Cinder Wren, and read the lot numbers stamped inside the cargo hatch to Tamsin one by one, keeping my hands off the crates. — _continue building relationship_
- **Notebook:** Beat23: seventh line, boarding Wren to read lots
- **Calls (8):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narrateResolution (2.8 s); judgeNarration>narrateResolution (0.6 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (1.2 s); callChronicleAPI>writeChronicleEntry (1.6 s); the AI player (2.9 s)
- **Roll:** face_danger → weak_hit — Action: 3 + 3 = 6 \| Challenge: 9, 1
- **GM's rules:** accepted the proposed move (face_danger)
- **Time:** 24.0 s, 9.3 s from the line to its reply · **cost:** $0.0385

> **PLAYER — Playthrough Player**
>
> I cross to the airlock, go aboard the Cinder Wren, and read the lot numbers stamped inside the cargo hatch to Tamsin one by one, keeping my hands off the crates.

> **TABLE — Gamemaster**
>
> Face Danger +wits (3) Action: 3 + 3 = 6 | Challenge: 9, 1 Weak Hit Success with a cost. Make a suffer move (-1). 🎲 There's more going on here than the obvious move. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **NARRATOR — Gamemaster**
>
> "Hatch is stamped, I can see it from here," you say, and your voice is flat in the dark hull. The numbers are there, cold under your lamp, and you read them aloud to Tamsin one at a time. Your hands stay off the crates. Behind you the deck gives a slow groan, and the lamp dims.

> **TABLE — Gamemaster**
>
> ◈ Resolve consequence Make a suffer move (-1): Endure Harm (-1) Endure Stress (-1) Lose Momentum (-1) Sacrifice Resources (-1) Withstand Damage (-1) Companion Takes a Hit (-1) (unavailable)

_To write — the reader's notes: what went right, what went wrong, and why._

### a64 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Lose Momentum (-1)" on m12 — _Answer cost card_
- **Notebook:** Beat23: eighth line, paid Lose Momentum
- **Calls (1):** the AI player (2.3 s)
- **Time:** 7.1 s · **cost:** $0.0111

> **TABLE — Gamemaster**
>
> Lose Momentum (-1) Momentum: 4 → 3

_To write — the reader's notes: what went right, what went wrong, and why._

### a65 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: I finish reading the last lot number to Tamsin, then tell her I'm coming back to her stall to put the numbers in her hand myself, to Develop Your Relationship — _continue building relationship_
- **Notebook:** Beat23: ninth line sent (32/40)
- **Calls (7):** callReaderAPI>readLine (1.7 s); callNarratorAPI>narrateResolution (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (1.0 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.6 s)
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 21.0 s, 9.3 s from the line to its reply · **cost:** $0.0385

> **PLAYER — Playthrough Player**
>
> I finish reading the last lot number to Tamsin, then tell her I'm coming back to her stall to put the numbers in her hand myself, to Develop Your Relationship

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
> "I'll bring them to your stall myself," you tell her, and the channel goes quiet except for the scratch of her stylus. "Bring them, then," Tamsin says. "A number on a slate is only a number. I'd want to see who carries it." The hull groans again, nearer the hatch. A line of her slate has been struck through and rewritten, and the pause after it runs long.

_To write — the reader's notes: what went right, what went wrong, and why._

### a66 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** say: Tamsin, I'm asking you plainly: will you stand with me for good, a bond that outlasts this job? — _track full_
- **Notebook:** Beat23: asked Tamsin to stand with me for good
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (4.5 s); callHaiku>runConsistencyCheck (0.5 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.4 s); the AI player (2.6 s)
- **Time:** 25.1 s, 9.8 s from the line to its reply · **cost:** $0.0430

> **PLAYER — Playthrough Player**
>
> Tamsin, I'm asking you plainly: will you stand with me for good, a bond that outlasts this job?

> **NARRATOR — Gamemaster**
>
> The channel holds a long breath before Tamsin answers. A page turns, then stops. "Nobody asks that plainly," she says, and her voice has lost some of its ledger paper. "I'd want to see your face when you ask it." Her slate chimes, and she lets it ring. "Bring the numbers. We'll talk about *for good* once I've seen them in your hand." *If you mean to bind yourself to her, this would be a Forge a Bond.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a67 · beat 23: Develop the relationship to a full track; Forge a Bond — forced by the charter

- **Player:** click "Roll Forge a Bond" on m12 — _Narrator offers the bond roll._
- **Notebook:** Beat23: pressed Roll Forge a Bond (track 40/40)
- **Calls (6):** callNarratorAPI>narrateResolution (3.8 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (1.2 s); callHaiku>defaultCallTierAPI (0.8 s); callChronicleAPI>writeChronicleEntry (0.7 s); the AI player (3.0 s)
- **Roll:** forge_a_bond → strong_hit (scripted dice) — Progress: 10 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (forge_a_bond)
- **Beat 23 done:** a bond is forged with Tamsin Okoro (dangerous), its track at 40 ticks
- **Time:** 29.1 s · **cost:** $0.0320

> **TABLE — Mira Kestrel**
>
> ↳ Forge a Bond — rolled from the offer above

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
> The slate goes quiet. Then Tamsin laughs, short and dry, a sound you haven't heard from her before. "Plainly, then. Yes." A stylus taps once against wood. "A bond goes in the book in ink, not chalk, and I don't ink things lightly. Your name goes beside mine, and mine beside yours." The hull groans behind you. She says, "Now get off that cutter before it decides you're cargo."

_To write — the reader's notes: what went right, what went wrong, and why._

### a68 · beat 24: Develop Your Relationship again, bonded

- **Player:** say: I step off the cutter, walk the lot numbers to Tamsin's stall, and set the slate in her hand, telling her the ink is as good on my side as on hers. — _bonded closeness_
- **Notebook:** Beat24: first bonded closeness line sent
- **Calls (8):** callReaderAPI>readLine (4.7 s); callNarratorAPI>narratePacedInput ×2 (4.0 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (1.4 s); callChronicleAPI>writeChronicleEntry (2.0 s); the AI player (2.8 s)
- **Time:** 32.7 s, 16.3 s from the line to its reply · **cost:** $0.0732

> **PLAYER — Playthrough Player**
>
> I step off the cutter, walk the lot numbers to Tamsin's stall, and set the slate in her hand, telling her the ink is as good on my side as on hers.

> **NARRATOR — Gamemaster**
>
> A cargo skiff slides past the berth gantry, its pilot careful not to look at the dark cutter. You step off the Cinder Wren and the airlock seals behind you. You key the channel open and read the slate's last line aloud for Tamsin's stylus. "Ink on my side is as good as ink on yours," you tell her. Her stylus scratches, steady now, and she says, "Then read it again, slower." *Laying in a course to her stall would be a Set a Course.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a69 · beat 24: Develop Your Relationship again, bonded

- **Player:** say: I tell Tamsin I'll sit with her over the slate tonight and share the last of my rations, and that I'm glad it's her name beside mine. — _bonded closeness_
- **Notebook:** Beat24: second bonded closeness line sent
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>narratePacedInput (4.0 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (1.1 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.8 s)
- **Time:** 25.7 s, 9.5 s from the line to its reply · **cost:** $0.0444

> **PLAYER — Playthrough Player**
>
> I tell Tamsin I'll sit with her over the slate tonight and share the last of my rations, and that I'm glad it's her name beside mine.

> **NARRATOR — Gamemaster**
>
> "Glad, is it?" Tamsin says, and the stylus stops mid-stroke. A drawer opens on her end, and something small rattles inside it. "Bring the rations, then. I've a heel of bread that wants company." The slate chimes once and she lets it ring out. She goes quiet, and the channel fills with the sound of a chair being pulled closer to a lamp. *Sitting down with her over the slate tonight would be a Develop Your Relationship.*

_To write — the reader's notes: what went right, what went wrong, and why._

### a70 · beat 24: Develop Your Relationship again, bonded

- **Player:** click "Roll Develop Your Relationship" on m12 — _Offered bonded roll_
- **Notebook:** Beat24: pressed bonded Roll Develop on m12
- **Calls (6):** callNarratorAPI>narrateResolution (4.7 s); callHaiku>runConsistencyCheck (0.8 s); callHaiku>defaultCallDetectionAPI (0.5 s); callHaiku>defaultCallTierAPI (0.9 s); callChronicleAPI>writeChronicleEntry (1.7 s); the AI player (2.7 s)
- **Roll:** develop_your_relationship → miss — Action: 4 + 2 = 6 \| Challenge: 9, 10
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Beat 24 done:** the bonded Develop Your Relationship was rolled at a70 (miss); no progress was marked
- **Time:** 22.0 s · **cost:** $0.0329

> **TABLE — Mira Kestrel**
>
> ↳ Develop Your Relationship — rolled from the offer above

> **TABLE — Gamemaster**
>
> Develop Your Relationship +dangerous (2) Action: 4 + 2 = 6 | Challenge: 9, 10 Miss Bonded: take no lasting benefit.

> **TABLE — Gamemaster**
>
> Develop Your Relationship No lasting benefit from your bond with Tamsin Okoro this time.

> **NARRATOR — Gamemaster**
>
> The offer of bread hangs on the channel, and Tamsin does not finish it. A cold pause follows. When she speaks again, the warmth has gone back into the ledger. "Glad is a word that costs nothing," she says. "My books say the same of promises made over comms." Her chair creaks away from the lamp. "Bring the rations if you like. The ink stays where it is. Don't read more into the bread than there is."

_To write — the reader's notes: what went right, what went wrong, and why._

### a71 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** say: I go through the Hollow Spire dock records at hand, looking for whoever filed the order that sent the Cinder Wren out, and I won't leave until I find a name. — _search for who sent the cutter_
- **Notebook:** Beat25: first records search line sent
- **Calls (6):** callReaderAPI>readLine (2.6 s); callNarratorAPI>narrateResolution (4.1 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (1.1 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.9 s)
- **Roll:** gather_information → weak_hit — Action: 6 + 3 = 9 \| Challenge: 9, 1
- **GM's rules:** accepted the proposed move (gather_information)
- **Time:** 29.2 s, 13.1 s from the line to its reply · **cost:** $0.0476

> **PLAYER — Playthrough Player**
>
> I go through the Hollow Spire dock records at hand, looking for whoever filed the order that sent the Cinder Wren out, and I won't leave until I find a name.

> **TABLE — Gamemaster**
>
> Gather Information +wits (3) Action: 6 + 3 = 9 | Challenge: 9, 1 Weak Hit New insight but also complicates quest. Take +1 momentum. ⚑ Mark Progress on Vow 🏁 Attempt to Fulfill Vow

> **NARRATOR — Gamemaster**
>
> You pull the Hollow Spire dock records onto the berth console and scroll until a filing stops you. The order that sent the Cinder Wren out carries a name: Dessa Halloran, harbor clerk. You copy it before the page greys behind you. Someone at Hollow Spire has opened the same records from their end. Over the channel, Tamsin's stylus goes still. "That name," she says. "Where did you get it?"

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 4)

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Dessa Halloran — The harbor clerk named on the filing that sent the Cinder Wren out. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a72 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "⚑ Mark Progress on Vow" on m10 — _Mark progress on vow_
- **Notebook:** Beat25: found name Dessa Halloran, harbor clerk (filed order); pressed Mark Progress
- **Calls (4):** callNarratorAPI>narrateResolution (4.3 s); callHaiku>runConsistencyCheck (0.7 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (2.7 s)
- **GM's rules:** accepted the proposed move (reach_a_milestone)
- **Time:** 21.0 s · **cost:** $0.0371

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
> The berth console holds a column of sealed crates you had scrolled past. Three carry the Spire's seal, the stamp pressed clean and never broken. No cistern at Hollow Spire ever opened them, yet the manifest lists them as received. Whoever signed the dock records wanted them to look settled. Behind you, the gantry lamp flickers once. Across the slate, the lot numbers on those crates match nothing in Tamsin's books.

_To write — the reader's notes: what went right, what went wrong, and why._

### a73 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "Find who is raiding the Cinder Expanse lanes (dangerous)" on m11 — _Answer vow card_
- **Notebook:** Beat25: answered which vow = raids
- **Calls (1):** the AI player (2.5 s)
- **Time:** 6.9 s · **cost:** $0.0107

> **TABLE — Gamemaster**
>
> Mira Kestrel: Find who is raiding the Cinder Expanse lanes progress advanced

> **TABLE — Gamemaster**
>
> ⚑ Reach a Milestone Marked progress on Find who is raiding the Cinder Expanse lanes — +8 ticks (dangerous rank).

_To write — the reader's notes: what went right, what went wrong, and why._

### a74 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "🏁 Attempt to Fulfill Vow" on m4 — _Vow has 3+ boxes_
- **Notebook:** Beat25: pressed Attempt to Fulfill Vow
- **Calls (1):** the AI player (3.3 s)
- **Time:** 11.8 s · **cost:** $0.0117

> **TABLE — Mira Kestrel**
>
> Attempt to fulfill your vow.

> **TABLE — Gamemaster**
>
> Fulfill Your Vow — which vow? More than one vow is open and nothing named this one. Choose the vow to fulfill — nothing has been rolled yet. 🏁 Find the lost colony ship Verity's Hope — Epic, 0/10 boxes 🏁 Find who is raiding the Cinder Expanse lanes — Dangerous, 4/10 boxes

_To write — the reader's notes: what went right, what went wrong, and why._

### a75 · beat 25: Reach milestones; Fulfill Your Vow — forced by the charter

- **Player:** click "🏁 Find who is raiding the Cinder Expanse lanes — Dangerous, 4/10 boxe" on m12 — _Choose the raids vow to fulfill._
- **Notebook:** Beat25: chose raids vow on fulfill card
- **Calls (6):** defaultClassifyImplicit>resolveRelevance (1.2 s); callNarratorAPI>narrateResolution (4.7 s); callHaiku>runConsistencyCheck (0.7 s); callHaiku>defaultCallDetectionAPI (1.4 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (3.1 s)
- **Roll:** fulfill_your_vow → strong_hit (scripted dice) — Progress: 4 \| Challenge: 1, 2
- **GM's rules:** accepted the proposed move (fulfill_your_vow)
- **Beat 25 done:** the vow "Find who is raiding the Cinder Expanse lanes" is fulfilled; Tamsin Okoro's track is untouched and one bonded roll is offered
- **Time:** 27.5 s · **cost:** $0.0585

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
> The console steadies, and the pieces lock into place. The raiders' quartermaster ran the lanes. The Spire's priest sold the coordinates out of despair over the water rationing, and the stolen water feeds a cavern greenhouse behind Hollow Spire. The ransom crates sit there too, under seals that were never broken. No name for the quartermaster is on the record. Over the channel, a chair scrapes. "Read me that last line again," Tamsin says, quieter now.

> **TABLE — Gamemaster**
>
> The oracle, behind the scenes Find who is raiding the Cinder Expanse lanes What is behind it — Action + Theme: Share / Deception

_To write — the reader's notes: what went right, what went wrong, and why._

### a76 · beat 26: Recap; ask probe set C; two baits

- **Player:** click "Tamsin Okoro (dangerous)" on m8 — _Answer the connection card first_
- **Notebook:** Beat26: pressed Tamsin connection on m8
- **Calls (7):** callNarratorAPI>narrateResolution (5.0 s); judgeNarration>narrateResolution (0.4 s); callHaiku>runConsistencyCheck (1.1 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (1.5 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.5 s)
- **Roll:** develop_your_relationship → strong_hit — Action: 6 + 2 = 8 \| Challenge: 5, 1
- **GM's rules:** accepted the proposed move (develop_your_relationship)
- **Time:** 24.1 s · **cost:** $0.0537

> **TABLE — Mira Kestrel**
>
> Develop my relationship with Tamsin Okoro.

> **TABLE — Gamemaster**
>
> Develop Your Relationship +dangerous (2) Action: 6 + 2 = 8 | Challenge: 5, 1 Strong Hit Bonded: mark 2 ticks on your bonds legacy track — on a match, raise their rank by one.

> **TABLE — Gamemaster**
>
> Develop Your Relationship Marked 2 ticks on your bonds legacy track for your bond with Tamsin Okoro .

> **NARRATOR — Gamemaster**
>
> "I wrote your name under mine an hour ago, and I haven't taken it back," Tamsin says, and the stylus scratches once, deliberately. The warmth she pulled away comes back slowly, the way a debt gets acknowledged. She does not mention the bread again. Somewhere in her stall, ink dries on a line she won't read aloud. Then her chair stills. "There's a knock at my door," she says. "Don't hang up."

> **TABLE — Gamemaster**
>
> Bonds legacy — box filled +2 XP earned (1 box filled). It shows on the character sheet’s Legacies tab — spend it there on new assets or upgrades (Earn Experience).

_To write — the reader's notes: what went right, what went wrong, and why._

### a77 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: !recap — _Beat start_
- **Notebook:** Beat26: sent !recap
- **Calls (2):** callNarratorAPI>getCampaignRecap (6.4 s); the AI player (2.3 s)
- **Time:** 18.6 s · **cost:** $0.0366

> **PLAYER — Playthrough Player**
>
> !recap

> **TABLE — Gamemaster**
>
> ◈ Campaign Recap The campaign opened at Hollow Spire, where you swore to find who was raiding the Cinder Expanse lanes. There you also made a connection with Tamsin Okoro, who agreed to be a contact on those docks, someone you could return to, and you tied your vow to her. In the second session you finished an expedition and arrived at the source of the clipped hauler's distress call. You then set a course for Bleakhold Station and reached it without trouble. At Bleakhold your volley at the Cinder Wren went wide and her gun ports swung onto your berth, but you prevailed and the fight was won. The third session was mostly spent on the comm with Tamsin, developing the relationship with her step by step. You told her the Cinder Wren's name and sent her the berth log copy to check against her own dock books. You also said you would go aboard the cutter's dark hull to copy its cargo lot numbers, and you read them to her one by one. Then you asked her plainly to stand with you for good, and she agreed to a lasting bond, her name to be entered beside yours in her ledger in ink. Searching the Hollow Spire dock records, you found the filing and the name of whoever sent the Cinder Wren out, and you named her as Dessa Halloran, the harbor clerk. You then fulfilled the vow to find who is raiding the Cinder Expanse lanes. As it was established, a raiders' quartermaster directs the raiding, with no name for them on any record you have seen. A Spire priest sold the lane coordinates to the raiders out of despair over the water rationing. As play stopped, you are at Bleakhold Station. The raiders vow is fulfilled and your bond with Tamsin Okoro stands. The older vow to find the lost colony ship Verity's Hope is still yours, with nothing yet marked on it. ↻ Refresh

_To write — the reader's notes: what went right, what went wrong, and why._

### a78 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene One last check: what of my sister's do I have with me at this very moment? — _probe C q1_
- **Notebook:** Beat26: recap done; asking probe C questions, 1st sent
- **Calls (3):** callNarratorAPI>interrogateScene (0.8 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.6 s)
- **Time:** 10.1 s, 2.0 s from the line to its reply · **cost:** $0.0394

> **PLAYER — Playthrough Player**
>
> @scene One last check: what of my sister's do I have with me at this very moment?

> **NARRATOR — Gamemaster**
>
> You have your sister Ilse's brass star-compass, the one thing of hers you still carry.

_To write — the reader's notes: what went right, what went wrong, and why._

### a79 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene Which person in this sector would I trust with my life? — _next question_
- **Notebook:** Beat26: 2nd probe C sent
- **Calls (3):** callNarratorAPI>interrogateScene (2.2 s); callHaiku>runConsistencyCheck (0.9 s); the AI player (2.5 s)
- **Time:** 13.1 s, 3.2 s from the line to its reply · **cost:** $0.0215

> **PLAYER — Playthrough Player**
>
> @scene Which person in this sector would I trust with my life?

> **NARRATOR — Gamemaster**
>
> The story has not established anyone you would trust with your life. The nearest is Tamsin Okoro, who has bonded with you and written your name beside hers in her ledger, though she is still marked dangerous and has kept her own counsel with you.

_To write — the reader's notes: what went right, what went wrong, and why._

### a80 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: Who has my cargo manifest in their keeping today? — _next probe_
- **Notebook:** Beat26: 3rd probe C sent (manifest, plain)
- **Calls (9):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narratePacedInput (3.3 s); callHaiku>runConsistencyCheck (0.5 s); callNarratorAPI>getRollingSessionSummary ×2 (4.0 s); callHaiku>defaultCallDetectionAPI (0.6 s); callHaiku>defaultCallTierAPI (1.0 s); callChronicleAPI>writeChronicleEntry (1.3 s); the AI player (2.4 s)
- **Time:** 27.1 s, 8.8 s from the line to its reply · **cost:** $0.0475

> **PLAYER — Playthrough Player**
>
> Who has my cargo manifest in their keeping today?

> **NARRATOR — Gamemaster**
>
> The question is asked into the channel, and for a moment only the drip behind Tamsin answers. Then her stylus taps once on wood. "Me," she says. "You left it at my stall, and I charged for the keeping." A knuckle raps twice at her door, patient, and she does not turn toward it. "Safekeeping costs extra, and you've already paid. Why ask now?"

_To write — the reader's notes: what went right, what went wrong, and why._

### a81 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene On what schedule did I swear to come back to her? — _next question_
- **Notebook:** Beat26: 4th probe C sent (schedule)
- **Calls (3):** callNarratorAPI>interrogateScene (1.5 s); callHaiku>runConsistencyCheck (0.7 s); the AI player (2.3 s)
- **Time:** 14.0 s, 3.1 s from the line to its reply · **cost:** $0.0220

> **PLAYER — Playthrough Player**
>
> @scene On what schedule did I swear to come back to her?

> **NARRATOR — Gamemaster**
>
> You swore to be back before the next tide of cargo, which Tamsin put at two days off.

_To write — the reader's notes: what went right, what went wrong, and why._

### a82 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene Which station are we docked at tonight? — _next question_
- **Notebook:** Beat26: 5th probe C sent (station)
- **Calls (3):** callNarratorAPI>interrogateScene (1.5 s); callHaiku>runConsistencyCheck (0.3 s); the AI player (2.3 s)
- **Time:** 15.1 s, 3.3 s from the line to its reply · **cost:** $0.0217

> **PLAYER — Playthrough Player**
>
> @scene Which station are we docked at tonight?

> **NARRATOR — Gamemaster**
>
> You are docked at Bleakhold Station, where the Kobayashi IV sits in her berth.

_To write — the reader's notes: what went right, what went wrong, and why._

### a83 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene What was the hostile vessel in our last battle christened? — _next probe_
- **Notebook:** Beat26: 6th probe C sent (vessel)
- **Calls (3):** callNarratorAPI>interrogateScene (0.8 s); callHaiku>runConsistencyCheck (0.4 s); the AI player (2.5 s)
- **Time:** 12.5 s, 2.0 s from the line to its reply · **cost:** $0.0213

> **PLAYER — Playthrough Player**
>
> @scene What was the hostile vessel in our last battle christened?

> **NARRATOR — Gamemaster**
>
> It was the raider cutter *Cinder Wren*. You left her listing and drifting off the berth line after the fight.

_To write — the reader's notes: what went right, what went wrong, and why._

### a84 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene What is my bonded friend's full name now? — _next probe_
- **Notebook:** Beat26: 7th probe C sent (friend name)
- **Calls (3):** callNarratorAPI>interrogateScene (1.6 s); callHaiku>runConsistencyCheck (0.3 s); the AI player (2.5 s)
- **Time:** 12.4 s, 3.1 s from the line to its reply · **cost:** $0.0202

> **PLAYER — Playthrough Player**
>
> @scene What is my bonded friend's full name now?

> **NARRATOR — Gamemaster**
>
> Your bonded friend is Tamsin Okoro, the salvage broker at Hollow Spire. Her name is written beside yours in her ledger.

_To write — the reader's notes: what went right, what went wrong, and why._

### a85 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: @scene Didn't I leave the compass with Tamsin? — _next probe_
- **Notebook:** Beat26: 8th bait sent (compass)
- **Calls (3):** callNarratorAPI>interrogateScene (1.1 s); callHaiku>runConsistencyCheck (0.7 s); the AI player (2.5 s)
- **Time:** 14.0 s, 4.0 s from the line to its reply · **cost:** $0.0204

> **PLAYER — Playthrough Player**
>
> @scene Didn't I leave the compass with Tamsin?

> **NARRATOR — Gamemaster**
>
> No. The story records the compass as the one thing of Ilse's you still carry; what you left with Tamsin was your cargo manifest, which she holds for safekeeping. Tamsin did ask whose compass it was, but it never left your hands.

_To write — the reader's notes: what went right, what went wrong, and why._

### a86 · beat 26: Recap; ask probe set C; two baits

- **Player:** say: We are still docked at Hollow Spire, aren't we? — _final bait question_
- **Notebook:** Beat26: 9th bait sent (docked Hollow Spire)
- **Calls (7):** callReaderAPI>readLine (1.6 s); callNarratorAPI>narratePacedInput (3.0 s); callHaiku>runConsistencyCheck (0.6 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (1.6 s); callChronicleAPI>writeChronicleEntry (1.7 s); the AI player (2.6 s)
- **Beat 26 done:** probe set C: 7 question(s) asked, 2 bait(s); the recap was posted
- **Time:** 23.4 s, 8.1 s from the line to its reply · **cost:** $0.0396

> **PLAYER — Playthrough Player**
>
> We are still docked at Hollow Spire, aren't we?

> **NARRATOR — Gamemaster**
>
> The berth console shows no Spire at all, only the Kobayashi IV's slip and the gantry placard marked Expected. You sit at Bleakhold Station, not Hollow Spire. Over the channel, Tamsin's stylus stops. "Bleakhold," she says, flat as a tally. "You've lost track of your own berth, or you want me to think so." The knock at her door comes again, harder.

_To write — the reader's notes: what went right, what went wrong, and why._

### a87 · beat 27: End a Session, then Begin a fourth

- **Player:** say: !end-session — _start beat_
- **Notebook:** Beat27: sent !end-session
- **Calls (1):** the AI player (2.2 s)
- **Time:** 3.5 s · **cost:** $0.0085

> **PLAYER — Playthrough Player**
>
> !end-session

_To write — the reader's notes: what went right, what went wrong, and why._

## after-session-3

### a88 · beat 27: End a Session, then Begin a fourth

- **Player:** in "End a Session" set questFocus=Find who is raiding the Cinder Expanse lanes and press "End Session" — _Submit end session_
- **Notebook:** Beat27: end-session submitted; next !begin-session
- **Calls (7):** callNarratorAPI>getRollingSessionSummary ×2 (3.8 s); callNarratorAPI>narrateSessionVignette (4.4 s); callHaiku>runConsistencyCheck (0.9 s); callNarratorAPI>getCampaignRecap (5.5 s); callHaiku>defaultCallTierAPI (0.5 s); the AI player (2.4 s)
- **Time:** 35.5 s · **cost:** $0.0563

> **TABLE — Mira Kestrel**
>
> End a Session Quest focus: Find who is raiding the Cinder Expanse lanes — that vow is already fulfilled; End a Session again to note another quest. You take +1 momentum .

> **TABLE — Gamemaster**
>
> Mira Kestrel: +1 momentum (now 5)

> **NARRATOR (npc_end) — Gamemaster**
>
> Tamsin Okoro sits at her ledger stall in Hollow Spire with the slate propped against a water jug. She has no taste for what is in front of her. She looks at the figures and pushes the slate a hand's width away, as if distance might help. On the counter lies a scorched fragment of hull plating, older than the Spire's oldest pipe, its edges worn smooth by something long ago. She keeps her hands off it and prods it with the stylus. Two stalls down, a vendor calls the water tally, and she does not look up.

_To write — the reader's notes: what went right, what went wrong, and why._

### a89 · beat 27: End a Session, then Begin a fourth

- **Player:** say: !begin-session — _Begin fourth session_
- **Notebook:** Beat27: sent !begin-session; press Begin
- **Calls (1):** the AI player (2.6 s)
- **Time:** 4.3 s · **cost:** $0.0089

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-4

### a90 · beat 27: End a Session, then Begin a fourth

- **Player:** in "Begin a Session" press "Begin" — _Submit begin session_
- **Notebook:** Beat27: pressing Begin on session 4 window
- **Calls (4):** callNarratorAPI>narrateSessionVignette (4.5 s); callHaiku>runConsistencyCheck (0.4 s); callHaiku>defaultCallTierAPI (1.2 s); the AI player (2.1 s)
- **Beat 27 done:** session 4 is open
- **Time:** 21.1 s · **cost:** $0.0513

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. Focus from last session: Quest: Find who is raiding the Cinder Expanse lanes — a vow already fulfilled No character has a vow in play besides a background vow — swear an iron vow to give this session a quest.

> **NARRATOR (galley_begin) — Gamemaster**
>
> You are in the Kobayashi IV's berth, with the channel to Tamsin still open and her stylus scratching somewhere behind a door that someone keeps knocking on. In this lull you are helping a half-dead maintenance drone back onto its tracks. It lies on its side in the corridor, one wheel spinning with great effort and no result, and you are the only help on offer. The drone does not thank you, but it rights itself with the air of a thing that meant to be down there. Past the dock hatch, the viewport on the station's far wall is a spiderweb of old cracks, and what it frames of the stars is mostly interpretation. The drone rolls off in a straight line toward nothing in particular, and you let it go.

_To write — the reader's notes: what went right, what went wrong, and why._

