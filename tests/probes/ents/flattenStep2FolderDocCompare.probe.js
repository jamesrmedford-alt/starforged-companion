/**
 * ENTS03.1 · FLATTEN-STEP2-FOLDER-DOC-COMPARE — fifteenth bug audit probe
 * (INCOMPLETE-FIX of FOLDER-001)
 *
 * Scenario: a v13 world has `Sectors / Sigma Draconis / Settlements`, empty
 * after the flatten move. In v13 `folder.folder` is the parent Folder
 * DOCUMENT, not an id string.
 *
 * Correct: flattenSectorActorFolders step 2 deletes the empty legacy folder
 *   (foldersDeleted === 1, folder.delete called).
 * Today:   step 2 does game.folders.get(folder.folder) with a Folder object,
 *   which finds nothing, so `parent` is null, the folder is skipped, and
 *   foldersDeleted stays 0. (hasChildren also compares f.folder === folder.id.)
 *
 * Real path: index.js ready hook / runMigration -> flattenSectorActorFolders.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { flattenSectorActorFolders } from '../../../src/entities/migrator.js';

function mk(id, name, parent, deleted) {
  const f = { id, name, type: 'Actor', folder: parent };
  f.delete = async () => { deleted.push(id); };
  game.folders._set(f);
  return f;
}

let deleted;
beforeEach(() => {
  game.actors._reset();
  game.folders._reset();
  deleted = [];
});

describe('ENTS03.1 flatten step 2 with v13 Folder-document parents', () => {
  it('control: id-string parents (the unit-test mock shape) delete the empty legacy folder', async () => {
    const root = mk('f-root', 'Sectors', null, deleted);
    const sec  = mk('f-sec', 'Sigma Draconis', 'f-root', deleted);
    mk('f-set', 'Settlements', 'f-sec', deleted);
    const s = await flattenSectorActorFolders({ sectors: [] });
    expect(root && sec).toBeTruthy();
    expect(s.foldersDeleted).toBe(1);
    expect(deleted).toEqual(['f-set']);
  });

  it('empty legacy Settlements folder whose parents are Folder documents is deleted', async () => {
    const root = mk('f-root', 'Sectors', null, deleted);
    const sec  = mk('f-sec', 'Sigma Draconis', root, deleted);
    mk('f-set', 'Settlements', sec, deleted);
    const s = await flattenSectorActorFolders({ sectors: [] });
    expect(s.foldersDeleted).toBe(1);
    expect(deleted).toEqual(['f-set']);
  });
});
