/**
 * STARFORGED COMPANION
 * tests/unit/renameOntoPendingDraftRefused.test.js
 *
 * Issue #410, slice 7: the gate on the detector's renames.
 *
 * A rename the detector proposed was applied when it came back. Only a
 * recorded name refused it: a pending draft's name was no bar, and whether the
 * narration wrote the new name was read and stored but gated nothing. Round 13
 * (long-haul-live-20261129-160011) applied three:
 *
 *   a57  "Cinder Wren Crewman" → "Oren"   the narration: "Name's Oren's, the
 *        cutter," the crewman says — the cutter is Oren's; "Oren" was a third
 *        person, already pending
 *   a73  "Dockhand" → "Oren"              the narration never writes "Oren"
 *   a77  "Oren" → "Oren Vashti"           "Captain Oren Vashti, once Bleakhold's
 *        freight-security chief" — right
 *
 * The first two merged a crewman and a dockhand into the vow's culprit. Two
 * rules stop them and keep the third: a pending draft takes a new name only
 * when the narration wrote it, and never the name of another person still
 * pending. The GMs are told of the second; whether two pending people are one
 * is theirs to say.
 *
 * - **Round 13's three, replayed from the kept run.**
 * - **A recorded placeholder's rename is held to the second rule too.**
 */

import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { applyEntityRenames } from '../../src/entities/entityExtractor.js';
import { nameGivenIn } from '../../src/entities/nameMatch.js';

const MODULE = 'starforged-companion';
const CS = () => ({ connectionIds: ['npc-hood'], dismissedEntities: [], sceneTruths: [], sceneState: { bySubject: {}, sceneId: null } });

let n = 0;
/** A draft card with pending people on it, as the detection posts one. */
function draftCard(people) {
  n += 1;
  const message = {
    id: `msg-${n}`, content: '',
    flags: { [MODULE]: { draftEntityCard: true, narrationId: `nar-${n}`,
      drafts: people.map((name, index) => ({ index, type: 'connection', name, description: `${name}, as the narration showed them`, status: 'pending' })) } },
    async update(change) {
      const next = change?.flags?.[MODULE];
      if (next) this.flags[MODULE] = { ...this.flags[MODULE], ...next };
      if (typeof change?.content === 'string') this.content = change.content;
      return this;
    },
    async setFlag(scope, key, value) { this.flags[scope] = { ...(this.flags[scope] ?? {}), [key]: value }; return this; },
  };
  global.game.messages.contents.push(message);
  return message;
}
const pending = () => global.game.messages.contents.flatMap(m => m.flags?.[MODULE]?.drafts ?? []).filter(d => d.status === 'pending').map(d => d.name);
const refusedNotices = () => global.ChatMessage._created.filter(m => /Identity revealed — not renamed/.test(String(m.content ?? '')));
const revealNotices  = () => global.ChatMessage._created.filter(m => m.flags?.[MODULE]?.entityRenameCard);

beforeEach(() => {
  global.game.actors._reset();
  global.game.user = { isGM: true, id: 'gm-1' };
  global.game.users = [{ id: 'gm-1', isGM: true, active: true }];
  global.ChatMessage._reset();
  const contents = [];
  global.game.messages = { contents, get: (id) => contents.find(m => m.id === id) ?? null };
  global.game.settings._store.clear();
  global.game.settings._store.set(`${MODULE}.campaignState`, CS());
});

// ── round 13's three, from the kept run ──────────────────────────────────────

const RUN = path.resolve(__dirname, '../../test/ci/playwright/explorations/long-haul-live-20261129-160011/replay.json');
const { recording } = JSON.parse(fs.readFileSync(RUN, 'utf8'));
const textOf = (x) => (typeof x?.response === 'object' ? (x.response?.content ?? []).map(c => c.text ?? '').join('') : String(x?.response ?? ''));
/** A step's detection: the renames its reply proposed, and the narration and line it read. */
function detectionAt(step) {
  const x = recording.exchanges.find(e => e.step === step && /DetectionAPI/.test(e.kind) && /"renames"\s*:\s*\[\s*\{/.test(textOf(e)));
  const told = String(x.user).slice(String(x.user).indexOf("PLAYER'S LINE:"));
  const renames = JSON.parse(/\{[\s\S]*\}/.exec(textOf(x))[0]).renames;
  return { renames: renames.map(r => ({ ...r, named: nameGivenIn(r.to, told) })), told };
}

describe('round 13\'s three renames of pending people, replayed (issue #410, slice 7)', () => {
  it('reads the kept run (setup): what each detection proposed, and whether its narration wrote the name', () => {
    expect(detectionAt('a57').renames).toEqual([{ from: 'Cinder Wren Crewman', to: 'Oren', named: true }]);
    expect(detectionAt('a57').told).toContain('"Name\'s Oren\'s, the cutter," the crewman says');
    expect(detectionAt('a73').renames).toEqual([{ from: 'Dockhand', to: 'Oren', named: false }]);
    expect(detectionAt('a77').renames).toEqual([{ from: 'Oren', to: 'Oren Vashti', named: true }]);
  });

  it('a57: the crewman is not renamed onto "Oren", another person still pending — and the GMs are told', async () => {
    draftCard(['Cinder Wren Crewman', 'Dockhand']);
    draftCard(['Oren']);
    const applied = await applyEntityRenames(detectionAt('a57').renames, CS());
    expect(applied).toEqual([]);
    expect(pending()).toEqual(['Cinder Wren Crewman', 'Dockhand', 'Oren']);
    expect(revealNotices()).toEqual([]);
    expect(refusedNotices()).toHaveLength(1);
    expect(refusedNotices()[0].content).toContain('<strong>Cinder Wren Crewman</strong> as <strong>Oren</strong> — the name of someone else still waiting on a draft card');
    expect(refusedNotices()[0].whisper, 'the GMs\' alone').toEqual(['gm-1']);
  });

  it('a73: the dockhand takes no name the narration never wrote — nothing changes, and no notice is owed', async () => {
    draftCard(['Cinder Wren Crewman', 'Dockhand']);
    const applied = await applyEntityRenames(detectionAt('a73').renames, CS());
    expect(applied).toEqual([]);
    expect(pending()).toEqual(['Cinder Wren Crewman', 'Dockhand']);
    expect(global.ChatMessage._created).toEqual([]);
  });

  it('a77: "Oren" becomes "Oren Vashti" — a name the narration gave, and no one else\'s', async () => {
    draftCard(['Cinder Wren Crewman', 'Dockhand']);
    draftCard(['Oren']);
    const applied = await applyEntityRenames(detectionAt('a77').renames, CS());
    expect(applied).toEqual([{ from: 'Oren', to: 'Oren Vashti', id: null }]);
    expect(pending()).toEqual(['Cinder Wren Crewman', 'Dockhand', 'Oren Vashti']);
    expect(revealNotices()).toHaveLength(1);
    expect(refusedNotices()).toEqual([]);
  });

  it('all three in order leave three people, the culprit named in full — where round 13 had the crewman and the dockhand both "Oren"', async () => {
    draftCard(['Cinder Wren Crewman', 'Dockhand']);
    draftCard(['Oren']);
    for (const step of ['a57', 'a73', 'a77']) await applyEntityRenames(detectionAt(step).renames, CS());
    expect(pending()).toEqual(['Cinder Wren Crewman', 'Dockhand', 'Oren Vashti']);
  });
});

// ── the rules ────────────────────────────────────────────────────────────────

describe('what a rename of a pending person is held to', () => {
  it('a row\'s own name with its article is no other person: "The Stranger" → "Stranger Vale" is taken', async () => {
    draftCard(['The Stranger']);
    const applied = await applyEntityRenames([{ from: 'The Stranger', to: 'Stranger Vale', named: true }], CS());
    expect(applied.map(a => a.to)).toEqual(['Stranger Vale']);
  });

  it('a name met only at a sentence\'s start is not decided against (named: null), nor is a rename with no reading', async () => {
    draftCard(['Hatchway Figure']);
    expect((await applyEntityRenames([{ from: 'Hatchway Figure', to: 'Dalen', named: null }], CS())).map(a => a.to)).toEqual(['Dalen']);
    draftCard(['Dock Watcher']);
    expect((await applyEntityRenames([{ from: 'Dock Watcher', to: 'Ilse Varn' }], CS())).map(a => a.to)).toEqual(['Ilse Varn']);
  });
});

describe('a recorded placeholder is not renamed onto a pending person\'s name either', () => {
  const npc = (id, name) => global.makeTestActor({ id, type: 'character', name,
    flags: { [MODULE]: { entityType: 'connection', connection: { _id: `rec-${id}`, name, active: true, generativeTier: [] } } } });
  const nameOf = (id) => global.game.actors.get(id)?.getFlag(MODULE, 'connection')?.name;

  it('"Hooded Figure" stays as it is while "Vex" waits on a draft card; with no such row it is renamed', async () => {
    global.game.actors._set('npc-hood', npc('npc-hood', 'Hooded Figure'));
    draftCard(['Vex']);
    expect(await applyEntityRenames([{ from: 'Hooded Figure', to: 'Vex', named: true }], CS())).toEqual([]);
    expect(nameOf('npc-hood')).toBe('Hooded Figure');
    expect(refusedNotices()).toHaveLength(1);
    // Control: the same rename with no one pending under the name.
    global.game.messages.contents.length = 0;
    expect((await applyEntityRenames([{ from: 'Hooded Figure', to: 'Vex', named: true }], CS())).map(a => a.to)).toEqual(['Vex']);
    expect(nameOf('npc-hood')).toBe('Vex');
  });
});
