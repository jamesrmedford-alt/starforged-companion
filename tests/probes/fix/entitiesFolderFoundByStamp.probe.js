/**
 * FIX14.1 · ENTITY-AND-ART-FOLDERS-FOUND-BY-NAME — fifteenth bug audit probe
 * (INCOMPLETE-FIX of AC48 WJ-FOLDER-BY-NAME-RECREATED)
 *
 * Scenario: the module makes the "Starforged Entities" journal folder for the
 * first connection/faction/creature entry. The GM renames it in the sidebar.
 * After a reload (module-level cache empty) the next entity is created.
 *
 * Correct: the folder is found by a stamp made when it was created (as AC48
 *   does for the World Journal folder), so the renamed folder is reused and no
 *   second folder appears.
 * Today:   the lookup is `f.name === "Starforged Entities"` only, finds
 *   nothing, and Folder.create makes a second, empty folder; new entities
 *   land there while the old ones stay in the renamed one.
 *
 * Real path: getOrCreateEntitiesFolder (faction.js:102, creature.js:95) ->
 *   getOrCreateJournalEntitiesFolder. (Art Cache folder, storage.js
 *   getOrCreateArtFolder, has the same by-name lookup but is not exported.)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { getOrCreateEntitiesFolder, _resetFolderCache } from '../../../src/entities/folder.js';

beforeEach(() => {
  game.folders._reset();
  _resetFolderCache();
});

describe('FIX14.1 — the Starforged Entities folder survives a GM rename', () => {
  it('control: a second call in the same session reuses the folder', async () => {
    const first = await getOrCreateEntitiesFolder();
    const second = await getOrCreateEntitiesFolder();
    expect(second).toBe(first);
    expect(game.folders.contents).toHaveLength(1);
  });

  it('control: a reload with the folder unrenamed reuses it', async () => {
    const first = await getOrCreateEntitiesFolder();
    _resetFolderCache();
    expect(await getOrCreateEntitiesFolder()).toBe(first);
    expect(game.folders.contents).toHaveLength(1);
  });

  it('after a rename and a reload, the renamed folder is reused and none is made', async () => {
    const first = await getOrCreateEntitiesFolder();
    game.folders.get(first).name = 'My NPCs and Factions';   // GM renames in the sidebar
    _resetFolderCache();                                      // reload

    const next = await getOrCreateEntitiesFolder();

    expect(game.folders.contents.length, 'folders in the world').toBe(1);
    expect(next).toBe(first);
  });
});
