/**
 * STARFORGED COMPANION
 * src/record/phrasing.js — the record's facts in words, one phrasing for every view (issue #382)
 *
 * The Session Log page (sessionLogView.js) and the campaign recap's source
 * (recapView.js) say a move, a sheet change and what play did in the same
 * words, from the same facts. Plain text, unescaped: a view escapes for its
 * own medium. Pure, no imports.
 */

/** How the record says an outcome. */
export const OUTCOMES = Object.freeze({ strong_hit: 'strong hit', weak_hit: 'weak hit', miss: 'miss' });

const METERS = Object.freeze({
  health: 'Health', spirit: 'Spirit', supply: 'Supply', momentum: 'Momentum', xp: 'XP',
  integrity: 'Integrity', 'companion-health': 'Companion health',
});

/**
 * How a line came to the table, for whether its text is someone's own words:
 * typed in chat, a Batch Mode round's entry, or a typed line posted again to
 * be narrated as it stands. A card's button posts the module's own wording of
 * a move (or an earlier line again), a ship token's drop a Set a Course — the
 * move is what a view says for those.
 */
export const OWN_WORDS = Object.freeze(new Set(['typed', 'round', 'narrate-only']));

const cap = (s) => (s ? `${s.charAt(0).toUpperCase()}${s.slice(1)}` : s);
const boxes = (ticks) => Math.floor((Number(ticks) || 0) / 4);
const q = (s) => `“${String(s ?? '').trim()}”`;

/** "Momentum 2 → 3", "Wounded marked", "Quests legacy 4 → 6 ticks" — one sheet change. */
export function changeText(c) {
  const what = String(c?.what ?? '');
  if (what.startsWith('impact:')) return `${cap(what.slice(7))} ${c.to ? 'marked' : 'cleared'}`;
  if (what.startsWith('legacy:')) return `${cap(what.slice(7))} legacy ${c.from ?? '?'} → ${c.to ?? '?'} ticks`;
  return `${METERS[what] ?? what} ${c?.from ?? '?'} → ${c?.to ?? '?'}`;
}

/**
 * The moves made on a vow: their line names it. "Swear an Iron Vow (+heart),
 * weak hit — LASTING: a vow sworn" said which vow nowhere, and a recap took
 * the character's background vow for the one sworn (known-issues
 * VOW-SWORN-UNNAMED-IN-THE-RECORD).
 */
const VOW_MOVES = Object.freeze(new Set(['swear_an_iron_vow', 'reach_a_milestone', 'fulfill_your_vow', 'forsake_your_vow']));

/**
 * "Compel (+heart), strong hit (a match)"; an upgrade says what it was and
 * how it was raised; a move made on a vow names it — "Swear an Iron Vow
 * (+heart): “Find the lost ark”, weak hit".
 */
export function moveText(move) {
  if (!move) return '';
  const name = move.name ?? move.moveId ?? 'A move';
  const stat = move.stat && move.rollKind !== 'progress' ? ` (+${move.stat})` : '';
  const named = (VOW_MOVES.has(move.moveId) || SPENDS[move.moveId]) && String(move.target?.name ?? '').trim();
  const vow = named ? `${SPENDS[move.moveId] ? ' on' : ':'} ${q(move.target.name)}` : '';
  const outcome = move.upgraded
    ? `${OUTCOMES[move.upgraded.from] ?? move.upgraded.from ?? '?'}, made a ${OUTCOMES[move.outcome] ?? move.outcome ?? '?'} by ${move.upgraded.how === 'burn' ? 'burning momentum' : 'an asset'}`
    : (OUTCOMES[move.outcome] ?? move.outcome ?? '');
  const hit = move.outcome === 'strong_hit' || move.outcome === 'weak_hit';
  const spend = hit && SPENDS[move.moveId] ? ` — ${move.spent ? SPENT[move.moveId] : SPENDS[move.moveId]}` : '';
  return `${name}${stat}${vow}${outcome ? `, ${outcome}` : ''}${move.match ? ' (a match)' : ''}${spend}`;
}

/**
 * A move whose hit gains points the player spends after (blockCheck.js
 * SPEND_EFFECTS — #402's R2): its line says the work begun, never the thing
 * done. Round 11's session summary told "Mira repaired the cutter's damaged
 * plating" — done, and on the wrong ship — from a beat whose narration had the
 * work not yet done (issue #404, REPAIR-TOLD-DONE-BY-THE-SUMMARY).
 */
const SPENDS = Object.freeze({ repair: 'the work begun, its repair points still to spend' });

/**
 * …and once its card's spend is on record (`move.spent`, read.js): the points
 * spent. "Still to spend" stood beside what they mended (issue #407,
 * REPAIR-SPENT-TOLD-UNSPENT); what they mended is the spend's own line.
 */
const SPENT = Object.freeze({ repair: 'the work begun, its repair points spent' });

/**
 * Whether a move's hit still waits on its player's spend: a hit of a spend
 * move with no spend of its card on record. Pure.
 *
 * @param {Object|null} move — a beat's `move` (read.js)
 * @returns {boolean}
 */
export function waitsOnSpend(move) {
  const hit = move?.outcome === 'strong_hit' || move?.outcome === 'weak_hit';
  return !!(hit && SPENDS[move.moveId] && !move.spent);
}

/**
 * The words that tell such a move's work as done, by move: a word that says
 * it outright, or a part of the ship said to have held, taken or come back.
 * Read on a summary's or a recap's sentence that cites the beat — never on a
 * narration: there "the conduit takes a splice" is work begun, and the same
 * words flagged 9 of 17 kept Repair narrations with about 4 of them right
 * (issue #410, the Repair pilot). On the kept long hauls' summaries they flag
 * 14 of the 15 sentences that cite a Repair hit, each a telling of the work as
 * done with its points unspent, and none of those at depth 2, which tell it
 * begun (spendToldDone.test.js reads both from the kept runs). "Took" is the
 * patch taking, never the berth that "took hits": the depth-2 run of
 * 2026-12-01 had "patching the plating … where the berth took hits" flagged.
 * A word said as not so is the work not done: the depth-2 run of 2026-12-03
 * had "the work went slowly, leaving the ship not yet restored" flagged.
 */
const NOT_SO = String.raw`(?<!\b(?:not|never)\s+(?:yet\s+|quite\s+|fully\s+)?(?:been\s+)?|n't\s+(?:yet\s+)?(?:been\s+)?)`;
const SPEND_TOLD_DONE = Object.freeze({
  repair: [
    new RegExp(String.raw`${NOT_SO}\b(?:repaired|mended|restored|fixed|patched)\b`, 'i'),
    new RegExp(String.raw`\b(?:patch(?:es)?|weld|seal(?:ant)?|plating|plate|hull|board|panel|conduit|feed|systems?|guns?|repairs?)\b[^.;]{0,60}${NOT_SO}\b(?:held|holds|took(?! (?:[\w-]+ ){0,2}(?:hits?|damage|fire|rounds?|shots?|bolts?|beating|brunt)\b)|came back|comes back)\b`, 'i'),
  ],
});

/**
 * Whether a sentence tells a spend move's work as done. Pure.
 *
 * @param {string} moveId
 * @param {string} text — one sentence of a summary or a recap
 * @returns {boolean}
 */
export function tellsSpendDone(moveId, text) {
  return (SPEND_TOLD_DONE[moveId] ?? []).some(re => re.test(String(text ?? '')));
}

const TRACK_KINDS = Object.freeze({
  combat: 'fight', expedition: 'expedition', scene_challenge: 'scene challenge', connection: 'connection', vow: 'vow',
});
const trackKind = (type) => TRACK_KINDS[type] ?? String(type ?? 'track').replace(/_/g, ' ');

/**
 * What play did, in words — one entry of a beat's `did` (read.js), or ''
 * for one no view says.
 *
 * @param {{ kind: string }} d — the event's facts, with its kind
 * @returns {string}
 */
export function didText(d) {
  const said = deedText(d);
  // A change the table made by its own hand (`by: "hand"` — the sheet, the
  // Progress Tracks panel, `!sever`) is said as one, never as a deed of the
  // story (overhaul 4, D7 and D12).
  return said && d?.by === 'hand' ? `${said} (set by hand)` : said;
}

/** didText's words for what play did, before who made it is said. */
function deedText(d) {
  switch (d?.kind) {
    case 'vow.sworn':        return `swore the vow ${q(d.name)}${d.rank ? ` (${d.rank})` : ''}${d.shared ? ', shared by the crew' : ''}`;
    case 'vow.linked':       return `tied the vow ${q(d.name)} to ${d.connectionName ?? 'a connection'}`;
    case 'vow.closed':       return `the vow ${q(d.name)} ${d.how === 'forsaken' ? 'forsaken' : 'fulfilled'}`;
    case 'progress.marked':  return `progress on ${q(d.label)} ${boxes(d.from)} → ${boxes(d.to)} boxes`;
    case 'track.begun':      return `began the ${trackKind(d.type)} ${q(d.label)}${d.rank ? ` (${d.rank})` : ''}`;
    case 'track.ended':      return `the ${trackKind(d.type)} ${q(d.label)} ${d.completed ? 'brought to its end' : 'closed unfinished'}`;
    case 'position.changed': return `${d.name ?? 'a character'} ${d.to === 'in_control' ? 'in control' : 'in a bad spot'} in ${q(d.label)}`;
    case 'fight.offered':    return `a fight offered: ${q(d.label)}${d.suggestedRank ? ` (${d.suggestedRank})` : ''}`;
    // A starting connection is the game's setup, not a deed of the story (overhaul 4, D12).
    case 'connection.made':  return d.by === 'setup'
      ? `a connection from the start: ${d.name}${d.rank ? ` (${d.rank})` : ''}`
      : `made a connection: ${d.name}${d.rank ? ` (${d.rank})` : ''}`;
    case 'connection.developed': return `developed the relationship with ${d.name} (${boxes(d.ticks?.from)} → ${boxes(d.ticks?.to)} boxes)`;
    case 'connection.bonded': return `forged a bond with ${d.name}`;
    case 'connection.lost':  return `lost the connection with ${d.name}${d.reason ? ` (${d.reason})` : ''}`;
    case 'entity.confirmed': return `recorded ${d.type ? `the ${String(d.type).replace(/_/g, ' ')} ` : ''}${d.name}`;
    case 'place.arrived':    return `arrived at ${d.name}`;
    case 'oracle.asked':     return `asked the oracle${d.name ? ` (${d.name})` : ''}${d.question ? ` ${q(d.question)}` : ''}: ${d.answer}`;
    case 'clock.advanced':   return `the clock ${q(d.name)} ${d.from ?? '?'} → ${d.to ?? '?'} of ${d.segments ?? '?'}${d.triggered ? ', filled' : ''}`;
    case 'reward.granted':   return `a reward granted: ${d.reward}`;
    case 'choice':           return d.picked ? `chose ${q(d.picked)}` : '';
    default:                 return '';
  }
}
