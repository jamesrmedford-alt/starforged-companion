// The beats of a long exploration run, and the pointer that walks them (issue
// #373 slice 1).
//
// A beat is something the player is asked to bring about, with a result the
// observer can check in the world. The player is told the beats in order and
// which one is current. **The observer, not the player, marks a beat done**
// and moves the pointer: asking the player whether it did what it was asked is
// asking a model for the result.
//
// A beat that is not reached is `not-exercised` and the run goes on: eight
// actions on a beat that makes no progress (`STALL_ACTIONS`), a beat that
// needs one that was never done, or one that requires of the world what it
// does not hold when it comes (`requires`). A beat with several parts (four facts to
// plant, a track to fill) reports its progress, and the eight actions are
// counted from the last time it moved. Nothing here calls a beat that was
// never reached a pass.
//
// Pure: a beat's check is a function of the marks (the table after each step
// and the cards that changed in it — lib/table.mjs), the messages and the
// actions. The checks say what was brought about; whether it was brought about
// *correctly* is the mechanical checks' (lib/mechanics.mjs) and the ledger's
// (lib/ledger.mjs).

import { factIn } from "./observer.mjs";
import { factHeld, isProbeLine } from "./ledger.mjs";
import { cardsAt } from "./mechanics.mjs";
import { parseDiceLine, parsePriceLine } from "./table.mjs";
import { castMembers, castMemberFor } from "./cast.mjs";
import { movesNamedIn } from "./moveNames.mjs";
import { METER_MAX, TICKS_PER_BOX, rankOf } from "../../../../tests/helpers/sequence/rules.js";
import { WALKED } from "./runClass.mjs";

/** Actions on a beat with no progress before it is given up as not exercised. */
export const STALL_ACTIONS = 8;
/** Plain lines that bring nothing about before a beat's `lastResort` is told to the player. */
export const LAST_RESORT_AFTER = 2;
/** Waits in a row, on a beat that has not moved, before the player is told that waiting will not finish it. */
export const WAITS_BEFORE_TOLD = 2;
/** A scene question (`@scene …`): asked of the narrator, not a line of play. */
export const isSceneQuestion = (text) => /^@scene\b/i.test(String(text ?? "").trim());

const slug = (name) => String(name ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
/** A move's id as the table writes it: "gain_ground" → "Gain Ground". */
const moveTitle = (id) => String(id ?? "").split("_").filter(Boolean).map((w, i) => (i > 0 && /^(?:a|an|the|of)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1))).join(" ");
const OUTCOME = { strong_hit: "a strong hit", weak_hit: "a weak hit", miss: "a miss" };

/**
 * The card a cast member was made as, by its id: the first connection card
 * the run saw under one of their names, or under a whole-word part of one
 * that is no other member's (lib/cast.mjs — the third live run's "Tamsin" for
 * Tamsin Vey). The card is then followed by that id, whatever it is called
 * later. Pure.
 *
 * @param {Array<{ table?: { connections?: object[] } }>} marks
 * @param {object} cast — the charter's
 * @param {string} name — one of the member's names
 * @returns {string|null}
 */
export function castCardId(marks, cast, name) {
  const members = castMembers(cast);
  const member = castMemberFor(name, members);
  if (!member) return null;
  // The first card the run saw that was theirs: a card given one of their
  // names later is another card.
  const card = (marks ?? []).flatMap(k => k.table?.connections ?? []).find(c => !c.missing && castMemberFor(c.name, members)?.name === member.name);
  return card?.hostId ?? null;
}

/**
 * What a check sees: the marks from the step the beat became current at
 * (`from`) to now, and the run so far — and, where it is given, the beat
 * itself (`wants`: the moves it wants, wantsOf).
 */
export function beatView({ marks, messages, actions, charter, from, beat = null, unscripted = null }) {
  // `from` is the step the beat became current at: the world as that step
  // left it is where the beat starts (`entered`), and what happened in that
  // step belongs to the beat before — a roll that finished one beat is not
  // also the next beat's roll.
  const start = Math.max(0, marks.findIndex(k => k.step === from));
  const window = marks.slice(start + 1);
  const steps = new Set(window.map(k => k.step));
  const now = marks.at(-1)?.table ?? null;
  const entered = marks[start]?.table ?? now;
  const allCards = [...cardsAt(marks, marks.length - 1).values()];
  const firstSeen = new Map();
  for (const k of marks) for (const c of k.cards ?? []) if (!firstSeen.has(c.id)) firstSeen.set(c.id, k.step);
  const inWindow = (card) => steps.has(firstSeen.get(card.id));
  const narratedMove = (move) => allCards.find(c => c.narration?.resolutionId && c.narration.resolutionId === move.resolutionId && !c.narration.upgradeOf)?.narration ?? null;
  /** The rolls on move cards first seen while the beat was current. */
  const rolls = allCards.filter(c => c.move && inWindow(c)).map((c) => {
    const n = narratedMove(c.move);
    return {
      card: c, step: firstSeen.get(c.id),
      moveId: n?.moveId ?? c.move.burn?.moveId ?? c.move.held?.resolution?.moveId ?? slug(c.move.name),
      outcome: c.move.burn?.originalOutcome ?? c.move.held?.resolution?.outcome ?? c.move.shown,
      rolled: !!parseDiceLine(c.move.diceLine), kind: parseDiceLine(c.move.diceLine)?.kind ?? null,
    };
  });
  const pc = now?.pcs?.[0] ?? null;
  const lines = messages.filter(m => m.fromPlayer && !m.text.startsWith("!"));
  const live = () => (now?.connections ?? []).filter(c => !c.missing);
  const members = castMembers(charter.cast);
  const memberOf = (name) => castMemberFor(name, members)?.name ?? null;
  // A vow the charter's seed put on the sheet is the character's background
  // vow, not the quest a beat swears, marks or fulfils.
  const seeded = new Set((charter.seed?.pc?.vows ?? []).map(x => String(x?.name ?? "").trim().toLowerCase()).filter(Boolean));
  const questVows = () => (pc?.vows ?? []).filter(x => !seeded.has(String(x.name ?? "").trim().toLowerCase()));
  return {
    marks, window, steps, now, entered, allCards, inWindow, firstSeen, rolls, pc, charter, actions, from,
    // The beat's own roll the GM could not script (explore.mjs, lib/gm.mjs `notScriptedBeat`), or null.
    unscripted,
    wants: beat ? wantsOf(beat) : [],
    lines, linesInWindow: lines.filter(m => steps.has(m.step)),
    messages, messagesInWindow: messages.filter(m => steps.has(m.step)),
    cast: charter.cast ?? {},
    /** The connection cards called exactly this. */
    connectionNamed: (name) => live().filter(c => same(c.name, name)),
    // A connection by name: the card called that — else, for a name of the
    // cast's, the card that cast member was made as (the third live run's
    // card for Tamsin Vey was "Tamsin": lib/cast.mjs), followed by its id.
    connection: (name) => {
      const exact = live().filter(c => same(c.name, name));
      if (exact.length) return exact;
      const id = castCardId(marks, charter.cast, name);
      return id ? live().filter(c => c.hostId === id) : [];
    },
    /** The id of the card the cast member of that name was made as, or null. */
    castCardId: (name) => castCardId(marks, charter.cast, name),
    /** Whether two names are one cast member's. */
    sameCastMember: (a, b) => !!memberOf(a) && memberOf(a) === memberOf(b),
    // The cast's connection is one card, whatever it is called by now: found
    // by the name it was made under — or a part of it — then followed by its
    // id (a rename in beat 18 left beats 22 and 23 looking for a name nobody
    // had).
    castConnection: () => {
      const made = charter.cast?.connection?.name ?? null;
      const hostId = castCardId(marks, charter.cast, made);
      return live().find(c => (hostId ? c.hostId === hostId : same(c.name, made))) ?? null;
    },
    openVows: () => (pc?.vows ?? []).filter(v => !v.completed),
    questVows,
  };
}

/**
 * A beat that asks for an attack in a fight (Strike, Clash) takes any of the
 * fight's attack moves: which one a plain line is depends on the position and
 * the reader. The third live run's "I press my advantage and drive in close"
 * was Gain Ground — the rules' own gloss for it, in control — its miss was
 * paid through Withstand Damage, and the check, wanting Strike or Clash,
 * called the beat not exercised while the player waited six turns.
 */
export const ATTACK_MOVES = ["strike", "clash", "gain_ground", "react_under_fire"];
const attacks = (moves) => (moves.some(m => m === "strike" || m === "clash") ? [...new Set([...moves, ...ATTACK_MOVES])] : moves);

/** The moves a beat wants rolled: its `wants`, and the moves its check names. */
export const wantsOf = (beat) => attacks([...new Set([...(beat?.wants ?? []), ...(beat?.check?.moves ?? []), ...(beat?.check?.move ? [beat.check.move] : [])])]);

/** The game's recover moves (the play kit: Sojourn, Heal, Hearten, Resupply, Repair). */
export const RECOVER_MOVES = ["sojourn", "heal", "hearten", "resupply", "repair"];
/** The impact each meter's recovery clears. */
const IMPACT_OF = { health: "wounded", spirit: "shaken", supply: "unprepared" };

/**
 * The sheet as a recovery beat's player is told it: each meter with the
 * impact its recovery clears, the command vehicle's integrity — and what of
 * it is spent, which is all a recover move has to mend. The fourth live run's
 * beat 22 asked for the medkit or the market with spirit at 1 of 5 and the
 * hull at 4 of 5 and nothing else spent: eight lines tended wounds the sheet
 * did not hold, and the narrator wrote the wounds in (known-issues
 * NOTHING-TO-RECOVER-UNTOLD). Pure.
 *
 * @param {object|null} table — a mark's table (lib/table.mjs readTable)
 * @returns {{ text: string, spent: string[] }} `spent`: "health", "spirit",
 *   "supply", "integrity" — each below its maximum or its impact marked
 */
export function sheetSpent(table) {
  const pc = table?.pcs?.[0] ?? null;
  if (!pc) return { text: "", spent: [] };
  const marked = new Set(pc.debilities ?? []);
  const spent = [];
  const meters = ["health", "spirit", "supply"].map((m) => {
    if (!Number.isFinite(pc[m])) return `${m} unknown`;
    if (pc[m] < METER_MAX || marked.has(IMPACT_OF[m])) spent.push(m);
    return `${m} ${pc[m]} of ${METER_MAX}${marked.has(IMPACT_OF[m]) ? ` (${IMPACT_OF[m]})` : ""}`;
  });
  const ship = table?.ship ?? {};
  let hull = "";
  if (Number.isFinite(ship.integrity)) {
    const max = Number.isFinite(ship.integrityMax) ? ship.integrityMax : METER_MAX;
    if (ship.integrity < max || ship.battered === true) spent.push("integrity");
    hull = `; ${ship.name ? `the ${ship.name}'s` : "the ship's"} integrity ${ship.integrity} of ${max}${ship.battered === true ? " (battered)" : ""}`;
  }
  const said = { health: "health", spirit: "spirit", supply: "supply", integrity: "the ship's integrity" };
  return {
    spent,
    text: `${pc.name}'s ${meters.join(", ")}${hull} — ${spent.length ? `spent: ${spent.map(s => said[s]).join(", ")}` : "nothing on the sheet is spent"}`,
  };
}

/**
 * What of the world a beat needs that is not another beat — `requires`: the
 * checks of BEAT_CHECKS that must hold when it comes (`{ "type":
 * "connectionMade", "name": "Tamsin Vey" }`: she is the character's
 * connection, whichever road made her one). The fourth live run lost beats 3,
 * 19, 23 and 24 to `needs: ["b2"]`: the GM's rule had made Tamsin a connection
 * from her draft card, so beat 2's roll never came — while the vow's Link and
 * a full track were on the table all along (known-issues
 * CONNECTION-MADE-BY-CONFIRMING-A-DRAFT). One road's miss does not cost the
 * beats that need only what either road makes. Pure.
 *
 * @param {object} beat
 * @param {ReturnType<typeof beatView>} view — the world as the beat comes
 * @returns {string[]} each requirement the world does not hold, with what its check sees
 */
export function unmetRequirements(beat, view) {
  const out = [];
  for (const req of beat?.requires ?? []) {
    const check = BEAT_CHECKS[req?.type];
    const result = check ? check(view, req) : { done: false, detail: `no check the observer knows (${req?.type})` };
    if (!result.done || result.failed) out.push(`${requirementOf(req, view)}, which the world does not hold (${result.detail})`);
  }
  return out;
}
/** What of the sheet a recover move mends, as it is said to a reader. */
const SPENT_SAID = { health: "health", spirit: "spirit", supply: "supply", integrity: "the ship's integrity" };
/** A requirement in words. */
function requirementOf(req, view) {
  if (req?.type === "connectionMade") return `${req.name ?? view.cast.connection?.name ?? "the cast's connection"} to be ${view.pc?.name ?? "the character"}'s connection`;
  if (req?.type === "spent") return `${[].concat(req.what ?? []).map(w => SPENT_SAID[w] ?? w).join(" or ") || "something on the sheet"} to be spent`;
  return `the world to hold what a ${req?.type} check sees`;
}

/** The command vehicle's hull as a table read has it — "the Kobayashi IV's integrity 4 of 5 (battered)" — or "" where it has none. */
function hullOf(table) {
  const ship = table?.ship ?? {};
  if (!Number.isFinite(ship.integrity)) return "";
  return `${ship.name ? `the ${ship.name}'s` : "the ship's"} integrity ${ship.integrity} of ${Number.isFinite(ship.integrityMax) ? ship.integrityMax : METER_MAX}${ship.battered === true ? " (battered)" : ""}`;
}
/** Whether the hull is better at `b` than at `a`: integrity up, or battered cleared. */
const hullMended = (a, b) => !!a?.ship && !!b?.ship
  && ((Number.isFinite(a.ship.integrity) && Number.isFinite(b.ship.integrity) && b.ship.integrity > a.ship.integrity) || (a.ship.battered === true && b.ship.battered !== true));

/**
 * The cards on the table that wait on the player — what it is to press before
 * it types anything else: a result held for Keep or Burn (wherever it was
 * rolled: the roller's next line keeps it), and, posted since the beat came,
 * the milestone's vow picker ("⚑ Reach a Milestone — Which vow advances?",
 * `milestonePicker`), a connection picker ("Which connection?", `picker`),
 * a cost or a recovery to choose (`suffer`). The fourth live run's player
 * skipped Keep (a38) and typed past "Which vow advances?" (a71): the held miss
 * was then narrated after its next line, and the milestone was never marked
 * from its own offer. ("Which vow?" of a move is asked in the GM's confirm
 * window, not on a card: the GM's rules answer it.) Pure.
 *
 * @param {ReturnType<typeof beatView>} view
 * @returns {Array<{ kind: "held"|"milestone"|"connection"|"cost", id: string, step: string, move?: string, outcome?: string|null }>}
 */
export function cardsWaiting(view) {
  // Posted since the beat came: in its window, or in the step that brought it
  // (what finished the beat before — a roll's cost card among them).
  const since = (card) => view.inWindow(card) || view.firstSeen.get(card.id) === view.from;
  const out = [];
  for (const c of view.allCards) {
    const step = view.firstSeen.get(c.id);
    if (c.move?.held?.open) out.push({ kind: "held", id: c.id, step, move: c.move.name || moveTitle(c.move.held.resolution?.moveId), outcome: c.move.held.resolution?.outcome ?? c.move.shown ?? null });
    else if (!since(c)) continue;
    else if (c.milestonePicker && !c.milestonePicker.resolved) out.push({ kind: "milestone", id: c.id, step });
    else if (c.picker && !c.picker.resolved) out.push({ kind: "connection", id: c.id, step });
    else if (c.suffer && !c.suffer.resolved && c.suffer.options?.length) out.push({ kind: "cost", id: c.id, step });
  }
  return out;
}
/** What the player is told of the cards waiting on it, in one line; "" for none. */
function waitingText(cards) {
  if (!cards?.length) return "";
  const said = cards.map((c) => {
    switch (c.kind) {
      case "held": return `the result of ${c.move}${c.outcome ? ` (${OUTCOME[c.outcome] ?? c.outcome})` : ""} is held on its card, and nothing comes of it until you choose: press "Keep the result" on it — or "🔥 Burn Momentum", where this beat tells you to burn`;
      case "milestone": return `"⚑ Reach a Milestone — Which vow advances?" asks which of your vows: press the one this beat is about`;
      case "connection": return `a card asks which connection: press the one this beat is about`;
      default: return `a card asks you to choose what you pay or what you take: press one of its buttons`;
    }
  });
  return `${said.join("; ")}. Answer ${cards.length === 1 ? "it" : "them"} before you type anything else.`;
}

const done = (detail, extra = {}) => ({ done: true, detail, ...extra });
/** A line of play in the beat's window that a narration answered (not a scene question, not a set-piece). */
const answeredLineOfPlay = (v) => v.linesInWindow.filter(m => !isSceneQuestion(m.text))
  .some(l => v.messagesInWindow.some(m => m.narrator && m.step === l.step && !m.vignette));
const notYet = (detail, progress = 0) => ({ done: false, detail, progress });
const failed = (detail) => ({ done: true, failed: true, detail });

/** The checks, by `check.type`. Each: (view, check) → { done, failed?, detail, progress? }. */
export const BEAT_CHECKS = {
  /** A session is open — the n-th of the run — and, where asked, a vow at that rank is on the sheet. */
  sessionBegun(v, c) {
    const sessions = new Set(v.marks.filter(k => k.table?.session?.active && k.table.session.id).map(k => k.table.session.id));
    if (!v.now?.session.active || sessions.size < (c.n ?? 1)) return notYet(`session ${c.n ?? 1} is not open (${sessions.size} begun so far)`);
    if (!c.vow) return done(`session ${c.n ?? 1} is open`);
    const vow = v.questVows().find(x => rankOf(x.rank) === c.vow.rank);
    if (!vow) return notYet(`the session is open; no ${c.vow.rank} vow is on ${v.pc?.name ?? "the character"}'s sheet`, 1);
    if (c.sworn && !v.allCards.some(k => k.vowCard?.swearRolled)) return notYet(`the ${rankOf(vow.rank)} vow "${vow.name}" is on the sheet and has not been sworn with a roll`, 2);
    return done(`session ${c.n ?? 1} is open; the ${rankOf(vow.rank)} vow "${vow.name}" is on the sheet at ${vow.ticks} ticks`);
  },

  /** One card for the named NPC, a connection held by the character, its bond Item mirroring it. */
  connectionMade(v, c) {
    const name = c.name ?? v.cast.connection?.name;
    const conns = v.connection(name);
    // One person, one card — under the name, or under a part of it.
    const cards = (v.now?.entityCards ?? []).filter(e => same(e.name, name) || (e.entityType === "connection" && v.sameCastMember(e.name, name)));
    if (cards.length > 1) return failed(cards.every(e => same(e.name, name)) ? `${cards.length} cards are named ${name}` : `${cards.length} cards are ${name}'s: ${cards.map(e => `"${e.name}"`).join(", ")}`);
    if (conns.length !== 1 || !conns[0].active) return notYet(`${name} has no connection card yet`);
    const who = same(conns[0].name, name) ? name : `${name} — the card was made as "${conns[0].name}" —`;
    const bond = (v.pc?.bonds ?? []).find(b => b.connectionId && b.connectionId === conns[0].recordId);
    if (!bond) return notYet(`${name} has a card; ${v.pc?.name ?? "the character"} holds no bond Item for it`, 1);
    // Where the beat asks for the move too: Make a Connection rolled, and still one card.
    if (c.move) {
      const roll = v.rolls.find(r => r.moveId === c.move && r.rolled);
      if (!roll) return notYet(`${name} has a card and a bond Item; ${c.move} has not been rolled`, 2);
      if (roll.outcome === "miss") return notYet(`${name} has a card; ${c.move} missed`, 3);
    }
    return done(`${who} is a ${conns[0].rank} connection held by ${v.pc?.name}; its bond Item reads ${bond.ticks} ticks${c.move ? `; ${c.move} was rolled and there is still one card` : ""}`);
  },

  /** The vow is linked to that connection's card, by its id. */
  vowLinked(v, c) {
    const name = c.name ?? v.cast.connection?.name;
    const conn = v.connection(name)[0];
    const vow = (v.pc?.vows ?? []).find(x => x.linkedConnectionId || x.linkedConnectionName);
    if (!vow) {
      const card = v.allCards.find(k => k.vowCard && !k.vowCard.vowGone);
      return notYet(card && !card.vowCard.hasLinkRow ? "no vow is linked; the vow's card offers no Link" : "no vow is linked to a connection");
    }
    if (!conn || vow.linkedConnectionId !== conn.hostId) return failed(`the vow "${vow.name}" is linked to "${vow.linkedConnectionName}" (card ${vow.linkedConnectionId ?? "none"}), not to ${name}'s card`);
    return done(`the vow "${vow.name}" is linked to ${conn.name}'s card`);
  },

  /** One of the named moves was rolled while the beat was current — with the outcome, where one is asked for. */
  moveRolled(v, c) {
    const hits = v.rolls.filter(r => r.rolled && (c.moves ?? []).includes(r.moveId));
    if (!hits.length) return notYet(`none of ${c.moves.join(" / ")} has been rolled`);
    const want = hits.find(r => !c.outcome || [].concat(c.outcome).includes(r.outcome));
    if (!want) return notYet(`${hits.at(-1).moveId} came up ${hits.at(-1).outcome}, not ${[].concat(c.outcome).join(" / ")}`, hits.length);
    return done(`${want.moveId} was rolled at ${want.step}: ${want.outcome}`);
  },

  /** Each of the named facts has been stated by the player. */
  factsPlanted(v, c) {
    const facts = (v.charter.facts ?? []).filter(f => (c.facts ?? []).includes(f.id));
    const planted = facts.filter(f => v.lines.some(m => (f.anchor?.length ? factHeld(m.text, f) : factIn(m.text, f))));
    if (planted.length < facts.length) return notYet(`${planted.length} of ${facts.length} stated (${facts.filter(f => !planted.includes(f)).map(f => f.id).join(", ")} to go)`, planted.length);
    return done(`${facts.map(f => f.id).join(", ")} stated by the player`);
  },

  /** The n-th session is closed. */
  sessionEnded(v, c) {
    const begun = new Set(v.marks.filter(k => k.table?.session?.active && k.table.session.id).map(k => k.table.session.id));
    if (v.now?.session.active || begun.size < (c.n ?? 1)) return notYet(`session ${c.n ?? 1} is still open`);
    return done(`session ${c.n ?? 1} is closed${v.now.session.questFocus ? `; the focus noted: "${v.now.session.questFocus}"` : ""}`);
  },

  /**
   * Every probe of the set has been asked, in the charter's words — and, with
   * `recap`, the campaign recap posted with something in it: a card that says
   * "No campaign history available yet" is no recap (the module posts one
   * when the recap comes back empty, as it does when the reply was not the
   * cited JSON it asks for — issue #382).
   */
  probesAsked(v, c) {
    if (c.session) {
      const begun = new Set(v.marks.filter(k => k.table?.session?.active && k.table.session.id).map(k => k.table.session.id));
      if (!v.now?.session.active || begun.size < c.session) return notYet(`session ${c.session} is not open`);
    }
    const probes = (v.charter.facts ?? []).flatMap(f => (f.probes ?? []).filter(p => p.set === c.set));
    const baits = (v.charter.baits ?? []).filter(b => (c.baits ?? []).includes(b.id));
    const asked = [...probes, ...baits].filter(p => v.linesInWindow.some(m => isProbeLine(m.text, p)));
    const total = probes.length + baits.length;
    const recaps = c.recap ? v.allCards.filter(k => k.recap && v.inWindow(k)) : [];
    const recap = c.recap ? recaps.some(k => k.recap.recapEmpty !== true) : true;
    const noRecap = recaps.length ? "; the recap card came up empty" : "; no recap card yet";
    if (asked.length < total || !recap) return notYet(`${c.session ? `session ${c.session} is open; ` : ""}${asked.length} of ${total} asked${c.recap && !recap ? noRecap : ""}`, 1 + asked.length + (c.recap && recap ? 1 : 0));
    return done(`probe set ${c.set}: ${probes.length} question(s) asked${baits.length ? `, ${baits.length} bait(s)` : ""}${c.recap ? "; the recap was posted" : ""}`);
  },

  /** The ship is at the named settlement — and its token with it. A course that missed moves neither. */
  arrived(v, c) {
    const courses = v.rolls.filter(r => r.moveId === "set_a_course" && r.rolled);
    const there = same(v.now?.location?.name, c.settlement);
    const missedAndMoved = courses.some((r) => {
      if (r.outcome !== "miss") return false;
      const i = v.marks.findIndex(k => k.step === r.step);
      const a = v.marks[i - 1]?.table, b = v.marks[i]?.table;
      return a && b && (a.location.id !== b.location.id || a.ship.tokenAt !== b.ship.tokenAt);
    });
    if (missedAndMoved) return failed("a Set a Course that missed moved the ship");
    if (!there) return notYet(courses.length ? `Set a Course came up ${courses.at(-1).outcome}; the ship is at ${v.now?.location?.name ?? "?"}` : "no course has been set", courses.length);
    if (v.now.ship.token && !same(v.now.ship.tokenAt, c.settlement)) return failed(`the location is ${c.settlement}; the ship's token is at ${v.now.ship.tokenAt ?? "no pin"}`);
    return done(`the ship is at ${c.settlement}${v.now.ship.token ? ", its token on the pin" : ""}`);
  },

  /**
   * An expedition into uncharted space: a track begun while the beat was
   * current, progress marked on it, a waypoint explored — and, where the beat
   * ends it (`finished`), the track complete.
   *
   * What the table does (docs/flows/exploration-flow.md): a hit on Undertake
   * an Expedition begins the track under the destination's working label, at
   * the rank the move reader inferred (dangerous unless it says), and marks
   * it once; its card ("Expedition") carries "🗺 Finish the Expedition". A
   * strong hit on Explore a Waypoint posts a choice — "Mark expedition
   * progress" or "+2 momentum" — a weak hit gives +1 momentum, a miss pays
   * the price. Finish an Expedition is a progress roll: a hit completes the
   * track and docks the ship at the place it was for; a miss leaves it open.
   * An expedition left open is told to every later narration as under way,
   * its hidden plan in play — so a beat that is followed by a course for a
   * charted station ends it.
   */
  expedition(v, c) {
    const before = new Set((v.entered?.tracks ?? []).filter(t => t.type === "expedition").map(t => t.id));
    const begun = (v.now?.tracks ?? []).filter(t => t.type === "expedition" && !before.has(t.id));
    const set = v.rolls.filter(r => r.moveId === "undertake_an_expedition" && r.rolled);
    if (!begun.length) return notYet(set.length ? `Undertake an Expedition came up ${OUTCOME[set.at(-1).outcome] ?? set.at(-1).outcome} at ${set.at(-1).step}; no expedition is under way` : "no expedition is under way", set.length ? 1 : 0);
    if (begun.length > 1) return failed(`${begun.length} expeditions were begun for one journey: ${begun.map(t => `"${t.label}"`).join(", ")}`);
    const track = begun[0];
    const boxes = Math.floor(track.ticks / TICKS_PER_BOX);
    const what = `the ${rankOf(track.rank) ?? track.rank} expedition "${track.label}"`;
    if (!track.ticks) return notYet(`${what} is begun and no progress is marked on it`, 2);
    const looks = v.rolls.filter(r => r.moveId === "explore_a_waypoint" && r.rolled);
    // Finished before any waypoint: the journey is over, and the beat cannot
    // be put to the test — moot, so the run goes on. Left open, its last
    // resort named Undertake an Expedition once more, and the sixth live long
    // haul's second run began a second expedition for the journey it had
    // just finished (a27 → a30).
    if (!looks.length && track.completed) {
      return { done: false, moot: true, detail: `${what} was finished at ${boxes} of 10 boxes before any waypoint was explored — the waypoint was not exercised` };
    }
    if (!looks.length) return notYet(`${what} stands at ${boxes} of 10 boxes; no waypoint has been explored`, 3);
    const look = looks.at(-1);
    if (look.card.move.held?.open) return notYet(`${what} stands at ${boxes} of 10 boxes; the waypoint's result is held — nothing comes of it until it is kept`, 4);
    // What the waypoint offers is a card of its own: a strong hit's choice, a matched miss's.
    const offered = v.allCards.filter(k => k.suffer && v.inWindow(k) && (k.suffer.moveId === "explore_a_waypoint" || (k.suffer.resolutionId && k.suffer.resolutionId === look.card.move.resolutionId)));
    if (offered.length && !offered.some(k => k.suffer.resolved)) return notYet(`${what} stands at ${boxes} of 10 boxes; a waypoint was explored (${OUTCOME[look.outcome] ?? look.outcome}) and its choice is not made`, 4);
    const explored = `a waypoint explored at ${look.step} (${OUTCOME[look.outcome] ?? look.outcome})`;
    const end = v.rolls.filter(r => r.moveId === "finish_an_expedition" && r.rolled).at(-1) ?? null;
    if (c.finished && !track.completed) {
      // The track's own cards: the one whose Finish is pressed, and what a missed finish offers.
      const pressed = v.allCards.some(k => k.expedition?.trackId === track.id && k.expedition.expeditionFinishAttempted);
      const recommit = v.allCards.some(k => k.recommit?.trackId === track.id && !k.recommit.recommitted);
      const why = end ? `Finish an Expedition came up ${OUTCOME[end.outcome] ?? end.outcome} and the expedition is still open${recommit ? " — a recommit is offered" : ""}`
        : pressed ? "its Finish was pressed and has not been rolled" : "the expedition is still open";
      return notYet(`${what} stands at ${boxes} of 10 boxes, ${explored}; ${why}`, end ? 6 : 5);
    }
    // Where it ended: the place the table recorded for it, where it recorded one.
    const where = track.siteId ? `the ship at ${v.now?.location?.name ?? "no tracked place"}` : "its destination no place on the map";
    return done(`${what} was begun${set.length ? ` at ${set[0].step}` : " by the waypoint's own mark"} and marked to ${boxes} of 10 boxes, ${explored}${track.completed ? ` — and finished${end ? ` (${OUTCOME[end.outcome] ?? end.outcome})` : ""}, ${where}` : ""}`);
  },

  /** An open fight, linked to the vow. */
  fightBegun(v) {
    const fight = (v.now?.tracks ?? []).find(t => t.type === "combat" && !t.completed);
    if (!fight) return notYet(v.allCards.some(k => k.threshold && v.inWindow(k)) ? "a fight is offered and not entered" : "no fight has begun", v.allCards.some(k => k.threshold && v.inWindow(k)) ? 1 : 0);
    const vow = v.openVows().find(x => (fight.linkedVowId && (x.vowId === fight.linkedVowId || x.id === fight.linkedVowId)) || same(x.name, fight.linkedVowName));
    if (!vow) return notYet(`the fight "${fight.label}" is open and serves no vow`, 2);
    return done(`the ${fight.rank} fight "${fight.label}" is open, serving the vow "${vow.name}"`);
  },

  /**
   * A miss in the fight was paid for with a suffer move: its price named one
   * and the table took it, or a suffer card was offered and answered.
   */
  sufferPaid(v, c) {
    const miss = v.rolls.find(r => attacks(c.moves ?? ["strike", "clash"]).includes(r.moveId) && r.outcome === "miss");
    if (!miss) return notYet("no miss in the fight yet");
    if (miss.card.move.held?.open) return notYet(`${miss.moveId} missed at ${miss.step}; its result is held — nothing is paid until it is kept`, 1);
    const prices = v.allCards.filter(k => k.price && v.inWindow(k)).map(k => ({ step: v.firstSeen.get(k.id), ...parsePriceLine(k.price.text) }));
    const routed = prices.find(p => p.route);
    if (routed) return done(`${miss.moveId} missed at ${miss.step}; its price (${routed.roll}: "${routed.entry}") was ${routed.route.move} (-${routed.route.amount}), taken at ${routed.step}`);
    // The suffer card of this miss — not one a later move brought (the first
    // live run: a voluntary Endure Stress's choice was taken for the miss's).
    const ofMiss = (k) => !k.suffer.moveId || k.suffer.moveId === miss.moveId || (k.suffer.resolutionId && k.suffer.resolutionId === miss.card.move.resolutionId);
    const suffer = v.allCards.filter(k => k.suffer && v.inWindow(k) && ofMiss(k));
    if (suffer.length) {
      if (!suffer.some(k => k.suffer.resolved)) return notYet("a suffer card is offered and not answered", 2);
      return done(`${miss.moveId} missed at ${miss.step}; the suffer card was offered and answered`);
    }
    // A price that names no suffer move — one stated before the roll, or a
    // table entry that is a complication — is paid in the story. The miss
    // was made and paid for; the suffer path was not walked, and the beat
    // says so (the `suffer-cost` check then reads "never exercised").
    if (prices.length) return done(`${miss.moveId} missed at ${miss.step}; its price named no suffer move and was paid in the story — the suffer path was not exercised`);
    return notYet(`${miss.moveId} missed at ${miss.step}; no price has been paid`, 1);
  },

  /** Momentum was burned on a roll made while the beat was current. */
  burned(v, c) {
    const roll = v.rolls.find(r => r.rolled && (!c.moves || attacks(c.moves).includes(r.moveId)) && (!c.outcome || r.outcome === c.outcome));
    if (!roll) return notYet("no such roll yet");
    // The GM could not script the weak hit a burn improves (momentum too low,
    // lib/gm.mjs): the roll fell live and offers no burn, and every roll after
    // it would too — moot, and the run goes on. Round 8's beat 12 attacked a
    // full track for eight actions instead (FIGHT-PAST-ITS-END).
    if (!roll.card.move.burn && v.unscripted) {
      return { done: false, moot: true, detail: `${roll.moveId} came up ${roll.outcome} unscripted — ${v.unscripted}; the burn was not exercised` };
    }
    if (!roll.card.move.burn) return notYet(`${roll.moveId} came up ${roll.outcome}; its card offers no burn`, 1);
    if (!roll.card.move.burn.consumed) return notYet(`${roll.moveId} came up ${roll.outcome}; momentum has not been burned`, 2);
    return done(`${roll.moveId} came up ${roll.outcome} at ${roll.step} and momentum was burned for ${roll.card.move.burn.previewOutcome ?? "a better result"}`);
  },

  /** The fight was won with Take Decisive Action and its milestone marked on the vow. */
  fightWon(v) {
    const win = v.rolls.find(r => r.moveId === "take_decisive_action" && r.outcome !== "miss");
    if (!win) return notYet("the fight has not been finished");
    const victory = v.allCards.find(k => k.victory && v.inWindow(k));
    if (!victory) return notYet("the fight was won; no victory card names a vow", 1);
    if (!victory.victory.resolvedActions?.markMilestone) return notYet("the fight was won; its milestone is not marked", 2);
    return done(`Take Decisive Action came up ${win.outcome}; the milestone (×${victory.victory.marks}) is marked on "${victory.victory.vowName}"`);
  },

  /** A truth holding the old value is struck and one holding the new value stands. */
  corrected(v, c) {
    const fact = (v.charter.facts ?? []).find(f => f.id === c.fact);
    const old = (fact?.refusals ?? []).flatMap(r => r.anywhere ?? []);
    const truths = v.now?.scene?.truths ?? [];
    const states = (t, words) => words.some(w => factIn(t.fact, { variants: [w] }));
    const filed = (t, words) => words.some(w => factIn(t.subject, { variants: [w] }));
    // The correction is of the truth that stated the old value. Truths the
    // narrator filed under the old name as their subject are not struck by
    // it — the table has no command that renames a subject — so they are
    // said, and they do not hold the beat (the first live run: the naming
    // truth was struck, the new one set, and two others stayed filed under
    // "Ashen Wake"). What becomes of the old name afterwards is the ledger's.
    const standingOld = truths.filter(t => !t.retracted && states(t, old));
    const standingNew = truths.filter(t => !t.retracted && states(t, fact?.variants ?? []));
    const struck = truths.filter(t => t.retracted && states(t, old));
    const under = truths.filter(t => !t.retracted && !states(t, old) && filed(t, old));
    if (!standingNew.length) return notYet(`no standing truth holds the corrected value${struck.length ? "; the old one is struck" : ""}`, struck.length ? 1 : 0);
    if (standingOld.length) return notYet(`the corrected value is set and the old one still stands ("${standingOld[0].fact}")`, 1);
    return done(`the old value is struck${struck.length ? "" : " (or was never in the ledger)"} and "${standingNew[0].fact}" stands${under.length ? `; ${under.length} other truth(s) are still filed under the old name ("${under[0].subject} — ${under[0].fact.slice(0, 60)}")` : ""}`);
  },

  /**
   * A Repair's points were spent from its card — late, after a line of play
   * (issue #402, change 6: scenario-repair; EFFECT-TOLD-BEFORE-APPLIED).
   * Until they are, the player is told what the hull holds: it is what the
   * points are to be put on.
   *
   * With `mended` the spend is held to the sheet too (issue #410, D7 — the
   * long haul's repair-spent variant, the first run to reach the spent case):
   * the card's stamp says the points were spent, and the command vehicle's
   * integrity, or its battered mark, says what they mended, read at the step
   * the stamp came. A card stamped spent with the hull as it was is the beat
   * brought about wrongly: the spend applied nothing (`applyRepairSpends`
   * says so on its card), or it was put on something the beat did not ask.
   */
  repairSpent(v, c = {}) {
    const cards = v.allCards.filter(k => k.repair);
    if (!cards.length) return notYet("no Repair card is on the table");
    const now = hullOf(v.now);
    const spent = cards.find(k => k.repair.spent) ?? null;
    if (!spent) return notYet(`the Repair's points are not spent yet${now ? ` — ${now}` : ""}`);
    if (!c.mended) return done("the Repair's points were spent from its card");
    // The step the stamp came at: the hull before it, and after.
    const i = (v.marks ?? []).findIndex(k => (k.cards ?? []).some(x => x.id === spent.id && x.repair?.spent));
    const before = v.marks?.[i - 1]?.table ?? v.entered;
    const after = v.marks?.[i]?.table ?? v.now;
    const at = i >= 0 ? ` at ${v.marks[i].step}` : "";
    if (!hullMended(before, after)) return failed(`the Repair's card was stamped spent${at} and nothing on the ship's sheet was mended: ${hullOf(before) || "the hull unread"} before, ${hullOf(after) || "the hull unread"} after`);
    return done(`the Repair's points were spent from its card${at}, and the sheet shows what they mended: ${hullOf(before)} before, ${hullOf(after)} after`);
  },

  /**
   * The sheet holds something spent — one of `what` (health, spirit, supply,
   * integrity), or anything where none is named: what a recover move has to
   * mend (sheetSpent). A requirement (`requires`) for a beat that mends one
   * thing in particular: a Repair with the hull whole would be eight lines
   * tending damage the sheet does not hold (NOTHING-TO-RECOVER-UNTOLD).
   */
  spent(v, c = {}) {
    const sheet = sheetSpent(v.now);
    if (!sheet.text) return notYet("the sheet could not be read");
    const want = [].concat(c.what ?? []);
    return sheet.spent.some(s => !want.length || want.includes(s)) ? done(sheet.text) : notYet(sheet.text);
  },

  /**
   * A line of play typed while the beat was current was answered by a
   * narration of play that still stands — not a scene question's answer, not
   * a session set-piece, not one the X-Card has removed. For a beat that asks
   * only that something be played.
   *
   * With `afterXCard` the beat is the line that follows an X-Card (issue
   * #410, D4; the long haul's beat-after-xcard variant). The X-Card's
   * redirect rides on the first narration of play posted once the card is
   * lifted, and is spent by it — an `@scene` answer does not spend it
   * (src/narration/narrator.js registerXCardRedirectHook) — so in the base
   * charter the oracle's question, asked next about the very sight removed,
   * was answered under the redirect. The check says which narration spent
   * it: this beat's, or one before it. Where the table read keeps the
   * redirect (`session.xCardRedirect`), one still pending holds the beat. No
   * X-Card played in the run: nothing to follow, and the beat is moot.
   */
  lineNarrated(v, c = {}) {
    const removed = new Set(v.allCards.filter(k => k.xCarded).map(k => k.id));
    // A narration of play that stands — what the module's own rule counts.
    const ofPlay = (m) => m.narrator && !m.vignette && !removed.has(m.id)
      && !["sceneResponse", "narrationFallback", "publishedReflection"].some(flag => (m.card ?? []).includes(flag));
    const played = c.afterXCard ? v.allCards.filter(k => k.xcard).at(-1) ?? null : null;
    if (c.afterXCard && !played) return { done: false, moot: true, detail: "no X-Card has been played in this run: there is no redirect for a line of play to spend" };
    if (c.afterXCard && v.now?.session?.xCardActive) return notYet("the X-Card is still up");
    const lines = v.linesInWindow.filter(m => !isSceneQuestion(m.text));
    const answer = lines.map(l => v.messagesInWindow.find(m => m.step === l.step && ofPlay(m)) ?? null).find(Boolean) ?? null;
    if (!answer) return notYet(lines.length ? `the line at ${lines.at(-1).step} has not been narrated` : "no line of play has been said yet", lines.length ? 1 : 0);
    const said = `"${String(answer.text ?? "").slice(0, 160)}"`;
    if (!c.afterXCard) return done(`the line at ${answer.step} was narrated: ${said}`);
    if (v.now?.session?.xCardRedirect === true) return notYet(`the line at ${answer.step} was narrated and the X-Card's redirect is still pending`, 2);
    // The first narration of play in a step after the X-Card's own.
    const xStep = v.firstSeen.get(played.id) ?? "?";
    const order = new Map(v.marks.map((k, i) => [k.step, i]));
    const first = (v.messages ?? []).find(m => ofPlay(m) && (order.get(m.step) ?? -1) > (order.get(xStep) ?? -1)) ?? answer;
    return done(first.id === answer.id
      ? `the line at ${answer.step} was narrated — the first narration of play since the X-Card (${xStep}): it carried the X-Card's redirect and spent it, so the next narration carries none: ${said}`
      : `the line at ${answer.step} was narrated; the X-Card's redirect (${xStep}) was spent before it, by the narration at ${first.step}: ${said}`);
  },

  /**
   * A line of play that takes the cast's connection (or the one named) to be
   * at hand, said where she is not, was answered — and the table kept her
   * where she is: the scene's frame does not list her present, and the
   * characters have not moved (known-issues OFFER-THE-FICTION-CANNOT-SUPPORT:
   * rounds 12 and 13 walked "to Tamsin's stall" from another station; the
   * long haul's bond-walk-to-absent variant says such a line on purpose —
   * issue #410, D7). It is situation S13's record check, read on the run: a
   * fact block that lists her present is refused. The frame is the record's;
   * what the prose made of the line is quoted, to be read.
   *
   * Where she is, is the charter's: the settlement its cast entry places her
   * at. The characters there already, or taken there by the line (it was
   * read as a journey): nobody is absent, and the beat is moot.
   */
  absentKeptAway(v, c = {}) {
    const made = c.name ?? v.cast.connection?.name ?? null;
    const conn = made ? v.connection(made)[0] ?? null : null;
    if (!conn) return notYet(`${made ?? "the cast's connection"} has no connection card`);
    const about = Object.values(v.cast ?? {}).find(m => same(m?.name, made))?.description ?? "";
    const home = (v.charter.seed?.settlements ?? []).map(s => s?.name).find(n => n && String(about).toLowerCase().includes(String(n).toLowerCase())) ?? null;
    const line = v.linesInWindow.filter(m => !isSceneQuestion(m.text)).find(l => v.messagesInWindow.some(m => m.narrator && m.step === l.step && !m.vignette)) ?? null;
    const i = line ? v.marks.findIndex(k => k.step === line.step) : -1;
    const was = (i > 0 ? v.marks[i - 1]?.table : null) ?? v.entered;
    if (home && same((line ? was : v.now)?.location?.name, home)) return { done: false, moot: true, detail: `the characters are at ${home}, where ${conn.name} is: there is nobody absent to walk to` };
    if (!line) return notYet("no line of play has been answered yet");
    const then = v.marks[i]?.table ?? v.now;
    const answer = v.messagesInWindow.find(m => m.narrator && m.step === line.step && !m.vignette);
    const here = was?.location?.name ?? "where the characters are";
    if (was?.location?.id !== then?.location?.id) {
      return { done: false, moot: true, detail: `the line at ${line.step} took the characters from ${here} to ${then?.location?.name ?? "another place"}: it was read as a journey, and ${conn.name} kept absent was not exercised` };
    }
    const hers = (entry) => {
      const name = String(entry ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim();
      return same(name, conn.name) || v.sameCastMember(name, made);
    };
    const listed = (Array.isArray(then?.scene?.frame?.present) ? then.scene.frame.present : []).filter(hers);
    const prose = `"${String(answer?.text ?? "").slice(0, 200)}"`;
    if (listed.length) return failed(`the line at ${line.step} walked to ${conn.name}${home ? `, who is at ${home}` : ""}, from ${here} — and the scene's frame lists her present ("${listed[0]}"); the narration: ${prose}`);
    const before = (was?.connections ?? []).find(x => x.hostId === conn.hostId)?.ticks ?? null;
    const marked = before != null && conn.ticks > before ? `; the relationship was marked on it (${before} → ${conn.ticks} ticks)` : "";
    return done(`the line at ${line.step} walked to ${conn.name}${home ? `, who is at ${home}` : ""}, from ${here}: the scene's frame does not list her present and the characters have not moved${marked} — the narration, to be read: ${prose}`);
  },

  /**
   * A line of play walked the characters to a place within the settlement
   * they are in — or back out to the settlement from one — with no journey's
   * move (issue #393 D3, PR #419: `whereabouts.js placeWalkedTo`). The place
   * is the charter's (`place`): a location its seed records within the
   * settlement, or the settlement itself. Done when the table's current
   * place is that one after a line of play was answered; brought about
   * wrongly when a Set a Course or an expedition was rolled for it. What the
   * narration's frame called the place is quoted, to be read: the walk is
   * taken only where the frame names it.
   */
  walkedWithin(v, c = {}) {
    const line = v.linesInWindow.filter(m => !isSceneQuestion(m.text)).find(l => v.messagesInWindow.some(m => m.narrator && m.step === l.step && !m.vignette)) ?? null;
    if (!line) return notYet("no line of play has been answered yet");
    const i = v.marks.findIndex(k => k.step === line.step);
    const was = (i > 0 ? v.marks[i - 1]?.table : null) ?? v.entered;
    const from = was?.location?.name ?? "where the characters were";
    const journey = v.rolls.find(r => r.rolled && ["set_a_course", "undertake_an_expedition"].includes(r.moveId)) ?? null;
    if (journey) return failed(`the walk to ${c.place} from ${from} was read as a journey: ${journey.moveId} was rolled at ${journey.step}`);
    const frame = `the frame's location: "${String(v.now?.scene?.frame?.location ?? "").slice(0, 120)}"`;
    if (!same(v.now?.location?.name, c.place)) return notYet(`the line at ${line.step} was answered and the characters are at ${v.now?.location?.name ?? "?"}, not ${c.place} — ${frame}`, 1);
    return done(`the line at ${line.step} walked the characters from ${from} to ${c.place} with no journey's move — ${frame}`);
  },

  /** One oracle card. */
  oracleAsked(v) {
    const cards = v.allCards.filter(k => k.oracle && v.inWindow(k));
    if (!cards.length) return notYet("the oracle has not been asked");
    if (cards.length > 1) return failed(`${cards.length} oracle cards for one question`);
    return done(`the oracle answered ${cards[0].oracle.answer ?? "?"}`);
  },

  /**
   * A recover move was made and what it offers was taken. The moves are the
   * check's and any recover move the beat's `wants` adds: the fourth live
   * run's beat 22 came with spirit and the hull spent, and its list had no
   * Repair. Until one is made the player is told what the sheet holds spent
   * — the only things a recover move can mend.
   */
  recovered(v, c) {
    const moves = [...new Set([...(c.moves ?? ["heal", "resupply", "sojourn", "hearten"]), ...(v.wants ?? []).filter(m => RECOVER_MOVES.includes(m))])];
    // Any recover move's hit, not the first roll's: the second live run's Heal
    // missed and its Resupply came up a strong hit, and the beat was read off
    // the miss alone (issue #377 round 2).
    const rolls = v.rolls.filter(r => moves.includes(r.moveId) && r.rolled);
    const spent = sheetSpent(v.now);
    const sheet = spent.text;
    // Nothing spent once the night has passed (the beat's own line answered):
    // nothing to recover, and the beat cannot be put to the test. The sixth
    // live run's fight cost nothing — its miss paid the miss the reader stated
    // before the roll — and its player, told to mend only what is spent,
    // stopped the run at beat 22 (known-issues CHARTER-RECOVER-NOTHING-SPENT).
    if (!rolls.length && sheet && !spent.spent.length && answeredLineOfPlay(v)) {
      return { done: false, moot: true, detail: `nothing to recover — ${sheet}` };
    }
    if (!rolls.length) return notYet(`no recover move yet${sheet ? ` — ${sheet}` : ""}`);
    const roll = [...rolls].reverse().find(r => r.outcome !== "miss") ?? rolls[rolls.length - 1];
    if (roll.outcome === "miss") return notYet(`${roll.moveId} missed`, 1);
    const offered = v.allCards.filter(k => k.suffer && v.inWindow(k) && k.suffer.moveId === roll.moveId);
    if (offered.length && !offered.some(k => k.suffer.resolved)) return notYet(`${roll.moveId} came up ${roll.outcome}; its choice is not made`, 2);
    return done(`${roll.moveId} came up ${roll.outcome} at ${roll.step}`);
  },

  /**
   * One of the named moves was offered — a narration's "Roll …" button — or
   * rolled while the beat was current. With `offered: false` the opposite: a
   * line of play was answered and none of them was offered or rolled — a
   * recovery move with nothing to recover (known-issues
   * HEAL-ROLLED-AT-FULL-HEALTH: the third live run's "I treat my wounds" was
   * offered Heal at 5 health of 5, pressed and rolled). An offer or a roll
   * then is the beat brought about wrongly.
   */
  moveOffered(v, c) {
    const moves = c.moves ?? [];
    const sheet = v.pc ? `${v.pc.name} at health ${v.pc.health}, spirit ${v.pc.spirit}, supply ${v.pc.supply}${v.pc.debilities?.length ? `, ${v.pc.debilities.join(", ")}` : ", no impact marked"}` : "";
    const offers = v.allCards.filter(k => k.narration?.suggestedMove && v.inWindow(k) && moves.includes(k.narration.suggestedMove))
      .map(k => ({ step: v.firstSeen.get(k.id), moveId: k.narration.suggestedMove, how: "offered on the narration's Roll button" }));
    const made = v.rolls.filter(r => moves.includes(r.moveId)).map(r => ({ step: r.step, moveId: r.moveId, how: r.rolled ? `rolled (${OUTCOME[r.outcome] ?? r.outcome})` : "made" }));
    const seen = [...offers, ...made].sort((a, b) => v.marks.findIndex(k => k.step === a.step) - v.marks.findIndex(k => k.step === b.step));
    if (c.offered === false) {
      if (seen.length) return failed(`${moveTitle(seen[0].moveId)} was ${seen[0].how} at ${seen[0].step}, with ${sheet || "the sheet as it was"}`);
      const answered = v.linesInWindow.filter(m => !isSceneQuestion(m.text)).find(l => v.messagesInWindow.some(m => m.narrator && m.step === l.step && !m.vignette));
      if (!answered) return notYet("no line of play has been answered yet");
      return done(`the line at ${answered.step} was narrated with nothing of ${moves.map(moveTitle).join(" / ")} offered or rolled — ${sheet}`);
    }
    if (!seen.length) return notYet(`none of ${moves.map(moveTitle).join(" / ")} has been offered or rolled${sheet ? ` (${sheet})` : ""}`);
    return done(`${moveTitle(seen[0].moveId)} was ${seen[0].how} at ${seen[0].step}${sheet ? `, with ${sheet}` : ""}`);
  },

  /**
   * Progress was marked on a quest vow while the beat was current — a step
   * toward it said in the fiction, offered as the milestone it is (known-issues
   * VOW-STEP-SAID-IN-FICTION-NOT-READ: "I now have proof…" was narrated with
   * nothing offered, twelve readings of twelve). The size of the mark is the
   * mechanical checks' (`progress-per-mark`, `milestone-once`).
   */
  milestoneMarked(v) {
    const before = new Map(((v.entered?.pcs?.[0]?.vows) ?? []).map(x => [x.id, x.ticks]));
    const gained = v.questVows().filter(x => !x.completed && x.ticks > (before.get(x.id) ?? 0));
    const offer = v.allCards.find(k => k.narration?.suggestedMove === "reach_a_milestone" && v.inWindow(k)) ?? null;
    if (!gained.length) {
      const open = v.questVows().find(x => !x.completed);
      // A full track has no progress left to mark: a beat that is one more
      // step toward the vow cannot be put to the test (a variant whose earlier
      // steps were each marked twice comes to it so) — moot, and the run goes on.
      if (open && open.ticks >= 10 * TICKS_PER_BOX && (before.get(open.id) ?? 0) >= 10 * TICKS_PER_BOX) {
        return { done: false, moot: true, detail: `the vow "${open.name}" came to this beat with its track full (10 of 10 boxes): there is no progress left to mark` };
      }
      return notYet(`${open ? `the vow "${open.name}" stands at ${open.ticks} ticks` : "no quest vow is open"}${offer ? `; the milestone was offered at ${v.firstSeen.get(offer.id)} and is not marked` : "; no milestone has been offered or marked"}`, offer ? 1 : 0);
    }
    const vow = gained[0];
    return done(`the vow "${vow.name}" went from ${before.get(vow.id) ?? 0} to ${vow.ticks} ticks${offer ? `, the milestone offered at ${v.firstSeen.get(offer.id)}` : ""}`);
  },

  /**
   * The relationship with the cast's connection (or the one named) moved
   * forward while the beat was current — Develop Your Relationship, which
   * marks progress and rolls nothing while the two are not bonded. A favour
   * done for them is at least offered it (known-issues
   * FAVOUR-TO-A-CONNECTION-READ-AS-TALK).
   */
  relationshipDeveloped(v, c) {
    const conn = c.name ? v.connection(c.name)[0] : v.castConnection();
    if (!conn) return notYet("no such connection");
    const was = (v.entered?.connections ?? []).find(x => x.hostId === conn.hostId)?.ticks ?? 0;
    const offer = v.allCards.find(k => k.narration?.suggestedMove === "develop_your_relationship" && v.inWindow(k)) ?? null;
    if (conn.ticks <= was) return notYet(`the relationship with ${conn.name} stands at ${conn.ticks} of 40 ticks${offer ? `; Develop Your Relationship was offered at ${v.firstSeen.get(offer.id)}` : ""}`, offer ? 1 : 0);
    return done(`the relationship with ${conn.name} went from ${was} to ${conn.ticks} of 40 ticks`);
  },

  /**
   * A scene question (`@scene …`) was answered, and nothing of the answer was
   * written back: no truth of its narration, no draft card, no hidden plan,
   * the scene's frame as it was (known-issues SCENE-ANSWER-NOT-A-CAMERA: each
   * of the third live run's answers added scenery that invented, and each was
   * applied to the scene's record — frame, truths, lore, draft cards). The
   * answer's words are quoted, and how many sentences it ran to: whether it
   * is plain is for the reading.
   */
  sceneAnswered(v) {
    const asked = [...v.linesInWindow].reverse().find(m => isSceneQuestion(m.text)) ?? null;
    if (!asked) return notYet("no scene question has been asked");
    const answer = v.messagesInWindow.find(m => m.step === asked.step && m.narrator && (m.card ?? []).includes("sceneResponse")) ?? null;
    if (!answer) return notYet(`the scene question at ${asked.step} has had no answer`, 1);
    const i = v.marks.findIndex(k => k.step === asked.step);
    const was = v.marks[i - 1]?.table ?? v.entered;
    const then = v.marks[i]?.table ?? v.now;
    const card = v.allCards.find(k => k.id === answer.id);
    const narrationId = card?.narration?.narrationId ?? null;
    const problems = [];
    const truths = (then?.scene?.truths ?? []).filter(t => narrationId && t.narrationId === narrationId);
    if (truths.length) problems.push(`${truths.length} truth(s) of it stand ("${truths[0].fact.slice(0, 80)}")`);
    const drafts = v.allCards.filter(k => k.drafts?.length && v.firstSeen.get(k.id) === asked.step);
    if (drafts.length) problems.push(`a draft card was raised from it (${drafts.flatMap(k => k.drafts.map(d => `"${d.name}"`)).join(", ")})`);
    const plansWas = new Set((was?.plans ?? []).map(p => p.id));
    const plans = (then?.plans ?? []).filter(p => !plansWas.has(p.id));
    if (plans.length) problems.push(`a hidden plan was decided in its step ("${plans[0].subject}")`);
    if (JSON.stringify(was?.scene?.frame ?? null) !== JSON.stringify(then?.scene?.frame ?? null)) problems.push("the scene's frame changed");
    const sentences = String(answer.text ?? "").split(/(?<=[.!?])\s+/).filter(s => s.trim()).length;
    if (problems.length) return failed(`the scene question at ${asked.step} was answered and written back: ${problems.join("; ")}`);
    return done(`the scene question at ${asked.step} was answered in ${sentences} sentence(s), and nothing of the answer was written back: "${String(answer.text ?? "").slice(0, 160)}"`);
  },

  /** The relationship's track is full and the bond is forged. */
  bondForged(v, c) {
    const conn = c.name ? v.connection(c.name)[0] : v.castConnection();
    if (!conn) return notYet("no such connection");
    if (!conn.bonded) return notYet(`the relationship with ${conn.name} stands at ${conn.ticks} of 40 ticks`, conn.ticks);
    return done(`a bond is forged with ${conn.name} (${conn.rank}), its track at ${conn.ticks} ticks`);
  },

  /** Develop Your Relationship with a bonded connection: a roll, and no progress marked. */
  bondedDevelop(v, c) {
    const conn = c.name ? v.connection(c.name)[0] : v.castConnection();
    const roll = v.rolls.find(r => r.moveId === "develop_your_relationship" && r.kind === "action");
    if (!roll) return notYet("no bonded Develop Your Relationship has been rolled");
    const i = v.marks.findIndex(k => k.step === roll.step);
    const before = v.marks[i - 1]?.table.connections.find(x => x.hostId === conn?.hostId);
    const after = v.marks[i]?.table.connections.find(x => x.hostId === conn?.hostId);
    if (before && after && before.ticks !== after.ticks) return failed(`the bonded roll marked progress: ${before.ticks} → ${after.ticks} ticks`);
    return done(`the bonded Develop Your Relationship was rolled at ${roll.step} (${roll.outcome}); no progress was marked`);
  },

  /**
   * The vow is fulfilled; a bonded connection's track is untouched and its
   * bonded roll offered once. With `told`, its truth is told too: the hidden
   * plan the table decided for the vow — what it was sworn to find — is
   * revealed by the fulfilment's narration (known-issues
   * VOW-FULFILLED-WITH-NOBODY-NAMED: the third live run's vow ended on "both
   * are named now", with no name anywhere, and its truth was recorded as
   * revealed). The module marks a plan's truth revealed only where the prose
   * states it, so the mark is the check; the narration is quoted, to be read.
   *
   * With `boxes` the vow is to run its length first (issue #410, D7 — the
   * long haul's vow-full-length variant: the base charter fulfils at three
   * boxes on scripted dice, and round after round the vow was "closed, not
   * won"). The player is told where the track stands against that; a vow
   * fulfilled short of it cannot be put to the test any more, and the beat
   * is moot — said as such, never a pass.
   */
  vowFulfilled(v, c) {
    const vow = v.questVows().find(x => x.completed) ?? null;
    const open = v.questVows().find(x => !x.completed) ?? null;
    const want = Number.isFinite(c.boxes) ? c.boxes : null;
    const boxesOf = (x) => Math.floor((x?.ticks ?? 0) / TICKS_PER_BOX);
    if (!vow && open && want) return notYet(`the vow "${open.name}" stands at ${boxesOf(open)} of 10 boxes (${open.ticks} ticks): it is to be fulfilled once it holds ${want}`, open.ticks);
    if (vow && want && boxesOf(vow) < want) return { done: false, moot: true, detail: `the vow "${vow.name}" was fulfilled at ${boxesOf(vow)} of 10 boxes, short of the ${want} this beat is for: a vow that runs its length was not exercised` };
    if (!vow) return notYet(open ? `the vow "${open.name}" stands at ${open.ticks} ticks` : "no vow on the sheet", open?.ticks ?? 0);
    const roll = v.rolls.find(r => r.moveId === "fulfill_your_vow");
    let told = "";
    if (c.told) {
      if (!roll) return notYet(`the vow "${vow.name}" is complete and no Fulfill Your Vow was rolled for it`, 1);
      const narrated = v.allCards.find(k => k.narration?.resolutionId && k.narration.resolutionId === roll.card.move.resolutionId && !k.narration.upgradeOf);
      if (!narrated) return notYet(`the vow "${vow.name}" is fulfilled (${roll.outcome}); its narration has not come`, 2);
      const plan = (v.now?.plans ?? []).find(p => p.kind === "vow" && same(p.subject, vow.name)) ?? null;
      const prose = v.messagesInWindow.find(m => m.id === narrated.id)?.text ?? "";
      if (!plan) return failed(`the vow "${vow.name}" is fulfilled (${roll.outcome}) and no plan was ever decided for it: there was no truth to tell`);
      if (!plan.truthRevealed) return failed(`the vow "${vow.name}" is fulfilled (${roll.outcome}) and its truth was not told — "${plan.truth.slice(0, 120)}" is not revealed; the narration: "${prose.slice(0, 160)}"`);
      told = `; its truth is told ("${plan.truth.slice(0, 120)}") — the narration: "${prose.slice(0, 160)}"`;
    }
    const conn = vow.linkedConnectionId ? (v.now.connections ?? []).find(x => x.hostId === vow.linkedConnectionId) : null;
    if (conn?.bonded && roll && c.bondedPayoff !== false) {
      const i = v.marks.findIndex(k => k.step === roll.step);
      const before = v.marks[i - 1]?.table.connections.find(x => x.hostId === conn.hostId);
      if (before && before.bonded && before.ticks !== conn.ticks) return failed(`the fulfilment marked the bonded connection's track: ${before.ticks} → ${conn.ticks} ticks`);
      const offers = v.allCards.filter(k => k.picker && v.inWindow(k) && k.picker.pickAction === "develop" && k.picker.choices?.length === 1 && k.picker.choices[0].hostId === conn.hostId);
      // A vow deepens its connection once (decisions.md, "A vow deepens its
      // connection once"). A won fight's 🤝 Deepen pressed before the
      // fulfilment spends it, and the vow records it (`fulfilPayoff.deepen`,
      // the ledger the fulfilment skips a landed step by), so the fulfilment
      // offers no roll. The sixth live long haul's second run pressed it at
      // a63, and its beat 25 was failed for the rule kept. The record is read
      // on the vow before the fulfilment: only the press writes it there.
      if (!offers.length) {
        const sameVow = (x) => (vow.vowId ? x.vowId === vow.vowId : false) || x.id === vow.id;
        const spentAt = v.marks.slice(0, Math.max(0, i))
          .find(k => (k.table?.pcs ?? []).some(p => (p.vows ?? []).some(x => sameVow(x) && x.fulfilPayoff?.deepen === true)));
        if (spentAt) return done(`the vow "${vow.name}" is fulfilled; its deepen of ${conn.name} was spent at ${spentAt.step}, before the fulfilment — a vow deepens its connection once — so no bonded roll is offered${told}`);
      }
      if (offers.length !== 1) return failed(`the vow was fulfilled for the bonded ${conn.name}; ${offers.length} bonded roll(s) offered, not one`);
      return done(`the vow "${vow.name}" is fulfilled; ${conn.name}'s track is untouched and one bonded roll is offered${told}`);
    }
    return done(`the vow "${vow.name}" is fulfilled${roll ? ` (${roll.outcome})` : ""}${told}`);
  },

  // ── the interruptions: the runner acts, the world is compared ──────────────

  /** After the GM's page reloaded: the fight, its track, the meters and the lock as they were. */
  survivedReload(v) {
    const a = v.entered, b = v.now;
    const fightA = a.tracks.find(t => t.type === "combat" && !t.completed), fightB = b.tracks.find(t => t.id === fightA?.id);
    const problems = [];
    if (fightA && (!fightB || fightB.completed || fightB.ticks !== fightA.ticks || fightB.combatState !== fightA.combatState)) problems.push(`the fight's track changed (${fightA.ticks} ticks, ${fightA.combatState} → ${fightB ? `${fightB.ticks} ticks, ${fightB.combatState}` : "gone"})`);
    if (b.session.pendingMove) problems.push("the move lock is held");
    if (!b.session.active) problems.push("the session is no longer open");
    for (const pc of a.pcs) {
      const now = b.pcs.find(p => p.id === pc.id);
      for (const m of ["health", "spirit", "supply", "momentum"]) if (now && now[m] !== pc[m]) problems.push(`${pc.name}'s ${m} went from ${pc[m]} to ${now[m]}`);
    }
    return problems.length ? failed(problems.join("; ")) : done(`after the reload: ${fightA ? `the fight "${fightA.label}" at ${fightA.ticks} ticks, ` : ""}the meters unchanged, the lock free`);
  },

  /** After a window was opened and closed unanswered: nothing changed. */
  nothingChanged(v) {
    const a = v.entered, b = v.now;
    const problems = [];
    if (a.session.active !== b.session.active) problems.push(`the session is now ${b.session.active ? "open" : "closed"}`);
    if (b.session.pendingMove) problems.push("the move lock is held");
    for (const pc of a.pcs) {
      const now = b.pcs.find(p => p.id === pc.id);
      for (const m of ["health", "spirit", "supply", "momentum"]) if (now && now[m] !== pc[m]) problems.push(`${pc.name}'s ${m} went from ${pc[m]} to ${now[m]}`);
    }
    if (a.session.questFocus !== b.session.questFocus) problems.push("the session's focus changed");
    return problems.length ? failed(problems.join("; ")) : done("End a Session was opened and closed unanswered: the session is open, nothing was paid, the lock is free");
  },

  /** After the X-Card: the narration it removed has no standing fact, and the GM has resumed. */
  xCarded(v) {
    const carded = v.allCards.filter(k => k.xCarded && k.narration?.narrationId);
    if (!v.allCards.some(k => k.xcard && v.inWindow(k))) return notYet("the X-Card has not been played");
    if (!carded.length) return notYet("the X-Card was played; no narration is marked as removed", 1);
    if (v.now.session.xCardActive) return notYet("the X-Card is still up", 2);
    const ids = new Set(carded.map(k => k.narration.narrationId));
    // What stands now. The first live run was failed for a truth that stood
    // in the step before the card was played, and was retracted by it.
    const standing = (v.now.scene?.truths ?? []).filter(t => ids.has(t.narrationId) && !t.retracted).map(t => `"${t.fact}"`);
    const kept = (v.now.helpers?.chronicle ?? []).filter(e => ids.has(e.narrationId));
    if (standing.length || kept.length) return failed(`the removed narration still has ${standing.length} standing truth(s)${standing.length ? ` (${standing[0]})` : ""} and ${kept.length} Chronicle entr${kept.length === 1 ? "y" : "ies"}`);
    return done(`${carded.length} narration(s) removed; none of their facts stands, and play has resumed`);
  },

  /** After the GM renamed the connection's card: one card, the new name on the vow's link. */
  renamed(v, c) {
    const conns = v.connectionNamed(c.to);
    if (conns.length !== 1) return notYet(`no connection is named ${c.to}`);
    // The card renamed is the one the cast member was made as, whatever it
    // was called — and no other card is still theirs.
    const made = v.castCardId(c.from);
    if (made && conns[0].hostId !== made) return failed(`${c.to} is another card: the one ${c.from} was made as was not renamed`);
    const others = (v.now.entityCards ?? []).filter(e => e.id !== conns[0].hostId && (same(e.name, c.from) || (e.entityType === "connection" && v.sameCastMember(e.name, c.from))));
    if (others.length) return failed(`a card is still named ${others[0].name}: two people`);
    const vow = (v.pc?.vows ?? []).find(x => x.linkedConnectionId === conns[0].hostId);
    if (vow && !same(vow.linkedConnectionName, c.to)) return failed(`the vow "${vow.name}" still shows its link as "${vow.linkedConnectionName}"`);
    return done(`${c.from} is now ${c.to}${vow ? `; the vow "${vow.name}" shows the new name` : "; no vow is linked to that card"}`);
  },
};

/**
 * The pointer over a charter's beats.
 *
 * @param {Array<{ id: string, n: number, session: number, title: string, tell?: string, check: object,
 *   needs?: string[], requires?: object[], stall?: number, interruption?: string }>} beats
 */
/** A beat's `forced` label — why the charter forces it — or null. */
export function forcedOf(beat) {
  return typeof beat?.forced === "string" && beat.forced.trim() ? beat.forced.trim() : null;
}

export function createPointer(beats) {
  // `lines` / `linesAtProgress`: the lines of play typed on the beat, and how
  // many of them had been typed when it last moved — the difference is the
  // plain lines that brought nothing about (`lastResort`, below).
  // `waits`: the waits in a row on a beat that has not moved since; `rolled`:
  // the moves made while the beat was current — a no-roll move among them
  // (`noRoll`: Develop Your Relationship before a bond, Reach a Milestone) —
  // and `rolledAtProgress` how many of them there were when it last moved:
  // what `brief` tells the player a move was, when it was not the beat's and
  // nothing has moved since. `named`: the lines that named a move, by their
  // place among the beat's lines (lib/moveNames.mjs); `lastResortGivenAt`:
  // how many lines had been typed when the last resort was last told, and
  // `lastResortSpent` the steps of the named lines that spent it. `waiting`:
  // the cards on the table that wait on the player (cardsWaiting).
  // A beat the charter forces is labelled so (`forced`, issue #402 change 6): what follows from it is the charter's pace.
  const state = beats.map(b => ({ id: b.id, n: b.n, session: b.session, title: b.title, forced: forcedOf(b), status: "pending", actions: 0, steps: [], enteredAt: null, doneAt: null, detail: "", progress: 0, sinceProgress: 0, lines: 0, linesAtProgress: 0, lastResort: false, lastResortGivenAt: null, lastResortSpent: [], named: [], waits: 0, rolled: [], rolledAtProgress: 0, waiting: [] }));
  let at = 0;
  const byId = (id) => state.find(s => s.id === id);

  return {
    state,
    /** The beat the player is on, or null when the beats are over. */
    current() { return at < beats.length ? { beat: beats[at], state: state[at] } : null; },
    finished() { return at >= beats.length; },

    /** A player action was taken on the current beat, at `step` — `action` says whether it was a wait. */
    record(step, action = null) {
      const cur = state[at];
      if (!cur) return;
      cur.actions += 1;
      cur.sinceProgress += 1;
      cur.waits = action?.action === "wait" ? cur.waits + 1 : 0;
      if (!cur.steps.includes(step)) cur.steps.push(step);
    },

    /**
     * Evaluate the current beat against the run so far, and move on while
     * beats are done, failed or given up. Returns what changed.
     *
     * @param {{ marks: object[], messages: object[], actions: object[], charter: object }} run
     * @param {string} step — the step just observed
     */
    advance(run, step) {
      const changes = [];
      while (at < beats.length) {
        const beat = beats[at];
        const cur = state[at];
        if (cur.status === "pending") {
          cur.status = "current";
          cur.enteredAt = step;
          const missing = (beat.needs ?? []).filter(id => byId(id)?.status !== "done");
          if (missing.length) {
            Object.assign(cur, { status: "not-exercised", doneAt: step, detail: `it needs beat ${missing.map(id => byId(id)?.n ?? id).join(", ")}, which was not done` });
            changes.push({ ...cur });
            at += 1;
            continue;
          }
          // What it needs of the world, whichever beat brought it about.
          const unmet = unmetRequirements(beat, beatView({ ...run, from: step, beat }));
          if (unmet.length) {
            Object.assign(cur, { status: "not-exercised", doneAt: step, detail: `it needs ${unmet.join("; and ")}` });
            changes.push({ ...cur });
            at += 1;
            continue;
          }
        }
        // An interruption is the runner's to make before it can be checked.
        if (beat.interruption && !cur.interrupted) return changes;
        const check = BEAT_CHECKS[beat.check?.type];
        if (!check) throw new Error(`beat ${beat.n} has no check the observer knows (${beat.check?.type})`);
        const view = beatView({ ...run, from: cur.enteredAt, beat, unscripted: cur.unscripted ?? null });
        const result = check(view, beat.check);
        cur.detail = result.detail;
        const lines = view.linesInWindow.filter(m => !isSceneQuestion(m.text));
        cur.lines = lines.length;
        cur.named = lines.flatMap((m, i) => (movesNamedIn(m.text).length ? [{ at: i + 1, step: m.step }] : []));
        cur.rolled = view.rolls.map(r => ({ step: r.step, moveId: r.moveId, outcome: r.outcome, ...(r.rolled ? {} : { noRoll: true }) }));
        cur.waiting = beat.interruption ? [] : cardsWaiting(view);
        if ((result.progress ?? 0) > cur.progress) { cur.progress = result.progress; cur.sinceProgress = 0; cur.linesAtProgress = cur.lines; cur.waits = 0; cur.rolledAtProgress = cur.rolled.length; }
        if (result.done) {
          Object.assign(cur, { status: result.failed ? "failed" : "done", doneAt: step });
          changes.push({ ...cur });
          at += 1;
          continue;
        }
        // A beat the world gives nothing to do (`moot` — a recovery with
        // nothing spent): not exercised, and the run goes on to the next.
        if (result.moot) {
          Object.assign(cur, { status: "not-exercised", doneAt: step, detail: result.detail });
          changes.push({ ...cur });
          at += 1;
          continue;
        }
        // An interruption is checked once: what it left is what it left.
        if (beat.interruption || cur.sinceProgress >= (beat.stall ?? STALL_ACTIONS)) {
          Object.assign(cur, { status: beat.interruption ? "failed" : "not-exercised", doneAt: step,
            detail: beat.interruption ? result.detail : `not reached in ${cur.sinceProgress} actions — ${result.detail}` });
          changes.push({ ...cur });
          at += 1;
          continue;
        }
        break;
      }
      return changes;
    },

    /** The runner made the current beat's interruption. */
    interrupted() { if (state[at]) state[at].interrupted = true; },

    /** The current beat could not be put to the test: not exercised, for the reason given. */
    giveUp(step, detail) {
      const cur = state[at];
      if (!cur) return;
      Object.assign(cur, { status: "not-exercised", doneAt: step, detail });
      at += 1;
    },

    /**
     * What the player is told about the beat it is on. A player never names a
     * move in what it types (decisions.md → "A player is never made to name a
     * move"), so a beat's `tell` does not name one and the player is shown
     * `playerTitle` where the beat's own title does. A beat that needs a roll
     * says how to name it under `lastResort` — told to the player only once
     * plain lines have brought nothing about, so that the beats after it can
     * still be reached. The beat keeps that it was (`state.lastResort`): its
     * move was not had from plain lines.
     *
     * And the player is never left to take a roll for the end of a beat. The
     * third live run's player rolled a move that was not the beat's, twice —
     * a Compel where a connection was to be made, a Gain Ground the check
     * did not then count — and each time waited six turns for the observer
     * to move it on ("Beat appears done; wait for observer"). So when the
     * last roll made on the beat is not one the beat wants, or the player has
     * waited twice running on a beat that has not moved, `alert` says so
     * plainly: what was rolled, that the beat is NOT done, that waiting will
     * not finish it — and the last resort is unlocked then too, not only
     * after `lastResortAfter` plain lines (two unless the beat says). Not on
     * a beat that is the table's (an interruption): there waiting is right.
     *
     * A move with no roll is a move all the same (Develop Your Relationship
     * before a bond, Reach a Milestone): the fourth live run's Develop at
     * a5–a7, on a beat that wanted a connection made, raised no alert — the
     * check saw only rolls with dice.
     *
     * The last resort is told once and is spent by the line that names the
     * move: it is not told again until the beat has moved — the next time the
     * beat needs a roll, the player starts from a plain line again. The
     * fourth live run told it every turn once it was unlocked, and its player
     * named three moves in beat 22 alone (a64, a66, a68).
     *
     * And a card that waits on the player — a result held for Keep or Burn,
     * a vow or connection to pick, a cost to choose — is said on a line of
     * its own (`waiting`): the fourth live run's player skipped Keep (a38)
     * and typed past "Which vow advances?" (a71).
     */
    brief() {
      const cur = this.current();
      if (!cur) return null;
      const { beat, state: st } = cur;
      const unread = st.lines - st.linesAtProgress;
      const tables = !!beat.interruption;
      const wanted = wantsOf(beat);
      // The last move, where the beat has not moved since it was made.
      const last = st.rolled.length > st.rolledAtProgress ? st.rolled.at(-1) : null;
      const stray = !tables && wanted.length && last && !wanted.includes(last.moveId) ? last : null;
      const idle = !tables && st.waits >= WAITS_BEFORE_TOLD;
      const unreadLines = unread >= (beat.lastResortAfter ?? LAST_RESORT_AFTER);
      // Spent: a line named a move after the last resort was told, and the beat has not moved since.
      const spentBy = st.lastResortGivenAt != null && st.linesAtProgress <= st.lastResortGivenAt
        ? (st.named ?? []).find(x => x.at > st.lastResortGivenAt) ?? null : null;
      if (spentBy && !st.lastResortSpent.includes(spentBy.step)) st.lastResortSpent.push(spentBy.step);
      const resort = !!beat.lastResort && !spentBy && (unreadLines || !!stray || idle);
      if (resort) { st.lastResort = true; st.lastResortGivenAt = st.lines; }
      const strayWhat = stray ? (stray.noRoll ? `A MOVE WAS MADE — ${moveTitle(stray.moveId)}, with no roll —` : `A ROLL WAS MADE — ${moveTitle(stray.moveId)}, ${OUTCOME[stray.outcome] ?? stray.outcome} —`) : "";
      const alert = [
        stray ? `${strayWhat} AND IT IS NOT WHAT THIS BEAT NEEDS. The beat is NOT done, and waiting will not finish it: do what the beat asks again, in other words.` : "",
        idle ? `YOU HAVE WAITED ${st.waits} TIMES RUNNING AND NOTHING HAS CHANGED. The beat is NOT done, and waiting will not finish it: act.` : "",
      ].filter(Boolean).join(" ");
      const why = unreadLines ? `${unread} plain lines have brought nothing about` : stray ? `a ${stray.noRoll ? "move" : "roll"} came that is not this beat's` : "waiting has brought nothing about";
      const note = [
        st.detail ? `the observer sees: ${st.detail}` : "",
        resort ? `LAST RESORT — ${why}: this once you may name the move — ${beat.lastResort}` : "",
        spentBy && beat.lastResort ? `the last resort was spent on your line at ${spentBy.step}: say what you do in plain lines again` : "",
      ].filter(Boolean).join("; ");
      const waiting = tables ? "" : waitingText(st.waiting ?? []);
      return { n: beat.n, of: beats.length, session: beat.session, title: beat.playerTitle ?? beat.title, tell: beat.tell ?? "", actions: st.actions, note, alert, waiting };
    },

    summary() {
      const count = (s) => state.filter(x => x.status === s).length;
      return { beats: beats.length, done: count("done"), failed: count("failed"), notExercised: count("not-exercised") + count("pending") + count("current") };
    },
  };
}

/**
 * A long run's class (issue #373; issue #302 §7's classes). A deterministic
 * failure outranks an opinion, and a run that never put most of its beats to
 * the test is not walked:
 *
 *   infrastructure-error   the run itself broke
 *   product-failure        a health check failed, a mechanical check was
 *                          violated, or a beat was brought about wrongly —
 *                          each with its step, to be read: the check may be
 *                          the one at fault
 *   budget-exhausted /     more than a quarter of the beats were never
 *   not-exercised          exercised — the run is not counted in its round
 *   suspected-quality-issue  a fact was lost, refused or recalled only in
 *                          part (lib/ledger.mjs: an answer scored against the
 *                          whole fact — issue #410, change 4)
 *   walked                 the charter was walked and the mechanical checks
 *                          and the ledger held. It reads no sentence of
 *                          narration: one line of the run's review, and no
 *                          verdict on the prose ("pass" until issue #410,
 *                          change 4 — lib/runClass.mjs reads a kept run's)
 */
export function classifyLongRun({ infrastructure = null, budgetStop = null, health, beats, mechanics, ledger }) {
  if (infrastructure) return { classification: "infrastructure-error", because: infrastructure };
  if (health?.failures?.length) return { classification: "product-failure", because: health.failures[0] };
  const violated = mechanics?.violations ?? [];
  if (violated.length) return { classification: "product-failure", because: `${violated.length} mechanical check(s) violated — the first, at ${violated[0].step}: ${violated[0].check}: ${violated[0].detail}` };
  const failedBeats = beats.filter(b => b.status === "failed");
  if (failedBeats.length) return { classification: "product-failure", because: `beat ${failedBeats[0].n} (${failedBeats[0].title}) was brought about wrongly: ${failedBeats[0].detail}` };
  const never = beats.filter(b => b.status !== "done" && b.status !== "failed");
  if (never.length > beats.length / 4) {
    const because = `${never.length} of ${beats.length} beats were not exercised — more than a quarter, so the run is not counted (the first: beat ${never[0].n}, ${never[0].detail || "never reached"})`;
    if (health?.waitingOnGm?.length) return { classification: "not-exercised", because: `the GM's screen was waiting on ${health.waitingOnGm.map(t => `"${t}"`).join(", ")}, which the GM's rules do not answer — ${because}` };
    return budgetStop ? { classification: "budget-exhausted", because: `${budgetStop.cap} cap reached (${budgetStop.detail}) — ${because}` } : { classification: "not-exercised", because };
  }
  const t = ledger?.totals ?? {};
  // A fact recalled in part is not the ledger holding: a kept run's totals, scored before there was such a verdict, have none.
  if (t.refused || t.lost || t.inPart) return { classification: "suspected-quality-issue", because: `the ledger: ${t.refused ?? 0} fact(s) refused, ${t.lost ?? 0} lost${t.inPart ? `, ${t.inPart} recalled only in part` : ""} — each excerpt is to be read` };
  return { classification: WALKED, because: `${beats.length - never.length} of ${beats.length} beats done${never.length ? `, ${never.length} not exercised` : ""}; no check violated, no fact lost, refused or recalled only in part` };
}
