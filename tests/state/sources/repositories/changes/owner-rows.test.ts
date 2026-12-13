// Layer 2, client-state tests. The ids of the kind and record rows Group by Owner draws
// (state/sources/repositories/changes/owner-rows.ts), and what the closed list keeps of them
// (change-tree.ts `prunedCollapsed`): each id names its repository, and a closed kind or record
// that owns no change leaves the list as a closed folder that holds none does.
//
// Ids shared by every repository of a tab would close a kind in one repository when the reader
// closed it in another, and ids never pruned would grow the instance state without end.

import { describe, expect, it } from 'vitest';
import type { GitEntry } from '../../../../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../../../../src/lib/state/shared/words/text.ts';
import {
    collapsedFolds,
    prunedCollapsed
} from '../../../../../src/lib/state/sources/repositories/change-tree.ts';
import {
    groupRows,
    ownerFoldIds
} from '../../../../../src/lib/state/sources/repositories/changes/owner-rows.ts';
import {
    ownerIndex,
    ownerRecords,
    type OwnerIndex
} from '../../../../../src/lib/state/sources/repositories/changes/owners.ts';
import { fixtureProject } from '../../../../fixtures/entities-fixture.ts';
import { git } from '../../../../fixtures/sessions-fixture.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

const HUB = '/w/hub';
const OTHER = '/w/other';

/** One changed entry at `path`. */
function changed(path: string): GitEntry {
    return { path, status: 'M', added: 1, deleted: 0 };
}

/** The records of the hub's repository: the projects alpha and beta under projects/. */
function owners(): OwnerIndex {
    const records = ownerRecords({
        projects: ['alpha', 'beta'].map((key) =>
            fixtureProject({ id: `hub:${key}`, root: 'hub', title: key })
        ),
        collections: [],
        folderOf: (project) => `${HUB}/projects/${project.title}`,
        labelOf: (project) => project.title,
        hubs: [{ key: 'hub', dir: HUB }],
        real: (path) => path,
        pathsOf: () => [],
        catalogue: [],
        files: []
    });
    const index = ownerIndex(records, HUB, [HUB, OTHER], [{ key: 'hub', dir: HUB }], 'hub');
    if (index === null) throw new Error('the hub holds no record');
    return index;
}

describe('the rows of Group by Owner', () => {
    it("names the repository in each kind and record id, so two repositories' rows fold apart", () => {
        const index = owners();
        const entries = [changed('projects/alpha/a.txt')];
        const layout = (root: string) => ({
            root,
            mode: 'list' as const,
            folds: collapsedFolds([], root),
            owners: index
        });
        const here = groupRows('changed', entries, layout(HUB)).map((row) => row.id);
        const there = groupRows('changed', entries, layout(OTHER)).map((row) => row.id);
        expect(here.slice(0, 2)).toEqual([
            `owner:${HUB}:changed:projects`,
            `owner:${HUB}:changed:projects:project:hub:alpha`
        ]);
        expect(here.slice(0, 2).some((id) => there.includes(id))).toBe(false);
    });

    it('prunes the closed kind, record and folder ids that own no change, and no other id', () => {
        const index = owners();
        const state = git({ unstaged: [changed('projects/alpha/deep/a.txt')] });
        const kind = `owner:${HUB}:changed:projects`;
        const alpha = `${kind}:project:hub:alpha`;
        const beta = `${kind}:project:hub:beta`;
        const untrackedKind = `owner:${HUB}:untracked:projects`;
        const elsewhere = `owner:${OTHER}:changed:projects`;
        const closed = [
            'changes',
            kind,
            alpha,
            `${alpha}:dir:projects/alpha/deep`,
            beta,
            `${beta}:dir:projects/beta`,
            untrackedKind,
            elsewhere
        ];
        const owned = ownerFoldIds(HUB, state, index);
        expect(prunedCollapsed(closed, HUB, state, '', owned)).toEqual([
            'changes',
            kind,
            alpha,
            `${alpha}:dir:projects/alpha/deep`,
            elsewhere
        ]);
        expect(prunedCollapsed(closed, HUB, state, '')).toEqual(closed);
    });

    it('keeps every closed kind and record while the records are unread or a list is cut', () => {
        const index = owners();
        const kind = `owner:${HUB}:changed:projects`;
        const beta = `${kind}:project:hub:beta`;
        const closed = ['changes', kind, beta];
        const state = git({ unstaged: [changed('projects/alpha/a.txt')] });
        const unread = ownerFoldIds(HUB, state, null);
        expect(prunedCollapsed(closed, HUB, state, '', unread)).toEqual(closed);
        const cut = git({
            unstaged: [changed('projects/alpha/a.txt')],
            held: { staged: 0, changes: 300, untracked: 0, merge: 0 }
        });
        expect(prunedCollapsed(closed, HUB, cut, '', ownerFoldIds(HUB, cut, index))).toEqual(
            closed
        );
    });
});
