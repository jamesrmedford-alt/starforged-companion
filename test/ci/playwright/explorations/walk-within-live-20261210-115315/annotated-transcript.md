# walk-within — annotated transcript

Run `walk-within-live-20261210-115315` · live · 2026-12-10T11:53:15.113Z · class **not-exercised** — 2 of 4 beats were not exercised — more than a quarter, so the run is not counted (the first: beat 3, not reached in 8 actions — the line at a4 was answered and the characters are at Rustwater Cantina, not Hollow Spire — the frame's location: "the Hollow Spire docks, outside the Rustwater Cantina")

Generated layers: the beat, the player's reason, the table's calls, rolls, the GM's answers, the checks' findings, time and cost.
The notes under each step are the reader's, and are not generated.

## before

### (setup)


> **TABLE — Gamemaster**
>
> Mira Kestrel: Added Find the lost colony ship Verity's Hope

_To write — the reader's notes: what went right, what went wrong, and why._

### a1 · beat 1: Begin a Session

- **Player:** say: !begin-session — _Open session_
- **Calls (1):** the AI player (2.6 s)
- **Time:** 3.0 s · **cost:** $0.0103

> **PLAYER — Playthrough Player**
>
> !begin-session

_To write — the reader's notes: what went right, what went wrong, and why._

## session-1

### a2 · beat 1: Begin a Session

- **Player:** in "Begin a Session" set vignette=false and press "Begin" — _Submit session window_
- **Notebook:** Beat 1: pressed Begin
- **Calls (2):** callNarratorAPI>narrateSessionVignette (4.1 s); the AI player (2.0 s)
- **Beat 1 done:** session 1 is open
- **Time:** 17.3 s · **cost:** $0.0220

> **TABLE — Mira Kestrel**
>
> Begin a Session Flagged content reviewed; scene set. No character has a vow in play besides a background vow — swear an iron vow to give this session a quest.

> **NARRATOR (galley_begin) — Gamemaster**
>
> The ship's morgue has been empty since before you bought her, which is why you use it as an office. You sit on the steel slab with a data slate on your knees, reading the salvage regulations of three different jurisdictions, none of which agree and all of which you have somehow offended. Across the narrow room, a loose cargo crate has been drifting from one wall to the other for the last hour, and you have started to feel it has opinions about your chances. Each time it bumps the far drawer, you look up, nod, and return to subsection nine. The drawer, at least, holds nothing, and you find that restful.

_To write — the reader's notes: what went right, what went wrong, and why._

### a3 · beat 2: Walk to a place within the settlement

- **Player:** say: I leave the berth and walk to the Rustwater Cantina for something hot to drink. — _Beat 2 line_
- **Notebook:** Beat 2 line sent
- **Calls (6):** callReaderAPI>readLine (0.8 s); callNarratorAPI>narratePacedInput (4.3 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.4 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.5 s)
- **Beat 2 done:** the line at a3 walked the characters from Hollow Spire to Rustwater Cantina with no journey's move — the frame's location: "Rustwater Cantina, at the counter"
- **Time:** 20.3 s, 7.5 s from the line to its reply · **cost:** $0.0278

> **PLAYER — Playthrough Player**
>
> I leave the berth and walk to the Rustwater Cantina for something hot to drink.

> **NARRATOR — Gamemaster**
>
> "Cup's a ration, and the ration's gone up," the woman at the counter says before you have found a stool. The Rustwater Cantina smells of boiled metal and old steam. Behind her, a hand-lettered card lists water by the thimble. She sets down a dented cup and waits, one palm flat on the bar. Down the counter, a man in a pilot's jacket has stopped drinking to watch you.

_To write — the reader's notes: what went right, what went wrong, and why._

### a4 · beat 3: Walk back out to the settlement

- **Player:** say: I finish the cup and walk back out onto the Hollow Spire docks. — _Beat 3_
- **Notebook:** Beat 3 line sent
- **Calls (7):** callReaderAPI>readLine (1.2 s); callNarratorAPI>getRollingSessionSummary (0.9 s); callNarratorAPI>narratePacedInput (3.5 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (1.0 s); the AI player (2.2 s)
- **Time:** 18.8 s, 7.5 s from the line to its reply · **cost:** $0.0214

> **PLAYER — Playthrough Player**
>
> I finish the cup and walk back out onto the Hollow Spire docks.

> **NARRATOR — Gamemaster**
>
> The cup is empty and the bartender has already turned to the next customer. You step back from the counter. The pilot in the jacket is still watching, and as you pass, he slides a folded scrap of paper along the bar toward your hand. Outside, the docks are loud with cargo drones and the grind of ration carts. His voice carries after you, low and unhurried: "You'll want to read that before anyone else sees it."

_To write — the reader's notes: what went right, what went wrong, and why._

### a5 · beat 3: Walk back out to the settlement

- **Player:** say: I pocket the scrap unread, push out through the cantina door, and step onto the Hollow Spire docks. — _Observer says not on docks yet_
- **Notebook:** Beat 3 retried in other words
- **Calls (6):** callReaderAPI>readLine (1.0 s); callNarratorAPI>narratePacedInput (3.8 s); callHaiku>defaultCallDetectionAPI (0.8 s); callHaiku>defaultCallTierAPI (0.6 s); callChronicleAPI>writeChronicleEntry (1.2 s); the AI player (2.1 s)
- **Time:** 20.6 s, 6.9 s from the line to its reply · **cost:** $0.0241

> **PLAYER — Playthrough Player**
>
> I pocket the scrap unread, push out through the cantina door, and step onto the Hollow Spire docks.

> **NARRATOR — Gamemaster**
>
> The scrap goes into your pocket, and the cantina door sticks, then gives. A ration cart rolls past with a wheel squealing, and the driver doesn't slow. The Hollow Spire docks are all noise and rust-colored light. Behind you, the door swings shut, and through its dirty pane the pilot stands up from his stool. He looks at your pocket, then at the doorway, and starts toward you without finishing his drink.

> **TABLE — Gamemaster**
>
> ◈ New Entities Detected [⬡ Connection] Unnamed Pilot — A pilot who stood up from a stool inside the Rustwater Cantina and started after Mira Kestrel without finishing his drink. Confirm 🤝 Make a Connection Dismiss Confirm to add to the Entities panel; Dismiss to suppress this name. A person's Confirm records them, with no connection on anyone's sheet; 🤝 Make a Connection rolls the move for that character — a connection is made only by the move.

_To write — the reader's notes: what went right, what went wrong, and why._

### a6 · beat 3: Walk back out to the settlement

- **Player:** say: Mira stands out on the Hollow Spire docks, amid the cargo drones and ration carts, and keeps walking along the docks away from the cantina door. — _Retry beat in other words_
- **Notebook:** Beat 3 retried twice
- **Calls (6):** callReaderAPI>readLine (0.8 s); callNarratorAPI>narratePacedInput (3.5 s); callHaiku>defaultCallDetectionAPI (0.9 s); callHaiku>defaultCallTierAPI (0.6 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.9 s)
- **Time:** 20.0 s, 6.8 s from the line to its reply · **cost:** $0.0257

> **PLAYER — Playthrough Player**
>
> Mira stands out on the Hollow Spire docks, amid the cargo drones and ration carts, and keeps walking along the docks away from the cantina door.

> **NARRATOR — Gamemaster**
>
> You walk. The carts and drones part around you, and the noise closes in again behind. A glance over your shoulder shows the cantina door opening. The pilot steps out, scans the crowd, and finds you at once. He lengthens his stride and raises one hand, not quite a wave. "Wait," he calls. "That paper isn't mine to give. Somebody's already asking where it went."

_To write — the reader's notes: what went right, what went wrong, and why._

### a7 · beat 3: Walk back out to the settlement

- **Player:** say: I stop on the Hollow Spire docks, turn to face the pilot, and wait for him to reach me. — _Mira is on the docks now; continue the scene_
- **Notebook:** Beat 3 retried 3 times; now on docks per narrator m12
- **Calls (6):** callReaderAPI>readLine (0.7 s); callNarratorAPI>narratePacedInput (4.5 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.5 s); callChronicleAPI>writeChronicleEntry (0.9 s); the AI player (2.0 s)
- **Time:** 22.5 s, 7.5 s from the line to its reply · **cost:** $0.0284

> **PLAYER — Playthrough Player**
>
> I stop on the Hollow Spire docks, turn to face the pilot, and wait for him to reach me.

> **NARRATOR — Gamemaster**
>
> The pilot reaches you out of breath, one hand pressed to his jacket. Behind him, the ration cart's squeal fades into the dock noise. Up close, he is younger than the jacket suggests, and sweating despite the cold. "Not here," he says, glancing past your shoulder. "Two men came in asking for a pilot who'd talked to someone. They're not far behind me." He holds out a palm. "Give it back, or read it. Quickly."

_To write — the reader's notes: what went right, what went wrong, and why._

### a8 · beat 3: Walk back out to the settlement

- **Player:** wait 5s — _Mira is on the docks already; wait for observer to move on._
- **Notebook:** Beat 3: narrator says on docks; waiting for observer
- **Calls (1):** the AI player (2.7 s)
- **Time:** 6.2 s · **cost:** $0.0074

_To write — the reader's notes: what went right, what went wrong, and why._

### a9 · beat 3: Walk back out to the settlement

- **Player:** wait 10s — _Narrator already has Mira on the docks; wait for observer._
- **Notebook:** Beat 3: on docks per narrator; waiting for observer
- **Calls (1):** the AI player (2.4 s)
- **Time:** 11.7 s · **cost:** $0.0074

_To write — the reader's notes: what went right, what went wrong, and why._

### a10 · beat 3: Walk back out to the settlement

- **Player:** say: Mira steps out of the cantina doorway and stands on the Hollow Spire docks, out in the open among the carts and drones. — _Observer says act_
- **Notebook:** Beat 3: retried again, in other words
- **Calls (6):** callReaderAPI>readLine (0.9 s); callNarratorAPI>narratePacedInput (8.6 s); callHaiku>defaultCallDetectionAPI (1.0 s); callHaiku>defaultCallTierAPI (0.7 s); callChronicleAPI>writeChronicleEntry (0.8 s); the AI player (2.9 s)
- **Time:** 32.1 s, 12.7 s from the line to its reply · **cost:** $0.0454

> **PLAYER — Playthrough Player**
>
> Mira steps out of the cantina doorway and stands on the Hollow Spire docks, out in the open among the carts and drones.

> **NARRATOR — Gamemaster**
>
> "Don't look at the cart," the pilot says, though you were not going to. He edges closer, using your shoulder as cover. A drone drops a crate two stalls down, and his whole body flinches. Past the cart, two men in dock-grey coats have stopped at a stall. They are not buying anything. One of them turns his head slowly toward the cantina door, then along the crowd.

_To write — the reader's notes: what went right, what went wrong, and why._

### a11 · beat 3: Walk back out to the settlement

- **Player:** wait 10s — _Narrator already has Mira on the docks; wait for observer._
- **Notebook:** Beat 3: waiting again; narrator says on docks
- **Calls (1):** the AI player (2.0 s)
- **Time:** 10.4 s · **cost:** $0.0078

_To write — the reader's notes: what went right, what went wrong, and why._

### a12 · beat 3: Walk back out to the settlement

- **Player:** wait 15s — _Narrator already has Mira on the docks; waiting for observer._
- **Notebook:** Beat 3: still waiting; narrator says on docks
- **Calls (1):** the AI player (1.7 s)
- **Beat 3 not-exercised:** not reached in 8 actions — the line at a4 was answered and the characters are at Rustwater Cantina, not Hollow Spire — the frame's location: "the Hollow Spire docks, outside the Rustwater Cantina"
- **Beat 4 not-exercised:** it needs beat 3, which was not done
- **Time:** 17.2 s · **cost:** $0.0078

_To write — the reader's notes: what went right, what went wrong, and why._

