/**
 * STARFORGED COMPANION
 * tests/unit/planForQuestionByNewName.test.js
 *
 * Found fixing PLAN-SUBJECT-KEEPS-OLD-NAME (issue #407): the oracle's
 * consult of a plan (oracleConsult.js planForQuestion) matched a question by
 * the plan's stored subject name and its aliases only. A subject the table
 * renamed after its plan was filed — "Ashen Wake" corrected to "Cinder Wren"
 * — was told to the narrator in its new name (narratorPrompt.js
 * planSubjectName), so the player asks about the Cinder Wren, and no plan
 * set the odds. The question now finds the plan by the name it goes by now
 * too.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { installJournalMock } from '../helpers/fullStateFixture.js';
import { createSkeleton } from '../../src/world/secrets.js';
import { planForQuestion } from '../../src/oracles/oracleConsult.js';

const MODULE_ID = 'starforged-companion';

describe('a plan is found by the name its subject goes by now', () => {
  let journals;
  beforeEach(async () => {
    journals = installJournalMock();
    game.settings._store.set(`${MODULE_ID}.campaignState`, { currentSessionId: 'sess-2', currentSceneId: 'sc-1', nameChanges: [] });
    await createSkeleton({ kind: 'threat', subject: { type: 'name', id: null, name: 'Ashen Wake' },
      truth: 'The cutter sells Bleakhold\'s lane schedules to the raiders.', sceneId: 'sc-1', sessionId: 'sess-2' }, { byGm: true });
  });
  afterEach(() => journals.restore());

  it('control: by its stored name, as before; a question about someone else finds none', () => {
    expect(planForQuestion('Is the Ashen Wake still hunting me?')?.subject?.name).toBe('Ashen Wake');
    expect(planForQuestion('Is Tamsin still at her stall?')).toBeNull();
  });

  it('renamed by the table, the question in the new name finds it', () => {
    expect(planForQuestion('Is the Cinder Wren still hunting me?'), 'no rename yet: no plan').toBeNull();
    game.settings._store.set(`${MODULE_ID}.campaignState`, { currentSessionId: 'sess-2', currentSceneId: 'sc-1',
      nameChanges: [{ from: 'Ashen Wake', to: 'Cinder Wren', kind: 'corrected', about: 'raider cutter', sessionId: 'sess-2', at: 1 }] });
    expect(planForQuestion('Is the Cinder Wren still hunting me?')?.subject?.name).toBe('Ashen Wake');
  });
});
