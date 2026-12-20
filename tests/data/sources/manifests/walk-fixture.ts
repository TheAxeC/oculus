// Layer 1, test helper. The synthetic hub the walk tests of manifests.test.ts read over, and the
// portfolio the watcher builds over it: oculus's own settings, a project's manifest, the files of
// the hub every row starts from with the ids of its projects, and the build of the primary hub
// with a second hub beside it.

import { readOtherHub } from '../../../../src/lib/data/index.ts';
import { buildHubs } from '../../../../src/lib/server/root/watch/build.ts';
import { engineDir, loadConfig } from '../../../../src/lib/data/sources/config.ts';
import { createChecker } from '../../../../src/lib/data/snapshot/schema/check.ts';
import { folderGlobs } from '../../../../src/lib/data/sources/documents/folder-globs.ts';
import type { Snapshot } from '../../../../src/lib/data/model/index.ts';
import type { OpenWorkspace } from '../../../../src/lib/server/files/workspace/open.ts';
import { primaryConfig } from '../../../../src/lib/server/files/roots.ts';

/** Oculus's own settings, as `loadConfig` merges them with no hub. */
export const MERGED = loadConfig(engineDir()).config;

/**
 * The portfolio the watcher builds over the primary `hub` of the workspace `open`, read with the
 * settings `merged`, and the second hub `lab` when there is one.
 */
export function built(
    hub: string,
    merged: Record<string, unknown>,
    open: OpenWorkspace,
    lab: string | null
): Snapshot {
    const portfolio = primaryConfig(merged, open);
    const others =
        lab === null
            ? []
            : [
                  readOtherHub(
                      { key: 'lab', dir: lab },
                      loadConfig(engineDir(), { hub: lab }),
                      portfolio
                  )
              ];
    const order = open.folders.map((one) => one.name);
    const primary = { key: 'hub', dir: hub, portfolio, workspace: null };
    const read = { primary, others, config: portfolio, order, self: '' };
    return buildHubs(read, 0, createChecker(), null, folderGlobs()).snapshot;
}

/** A project's manifest: its id, tier and stage, and `extra` lines after them. */
export const project = (id: string, tier = 'research', stage = 'nascent', extra = ''): string =>
    `id: ${id}\ntier: ${tier}\nstage: ${stage}\n${extra}`;

/** The hub every row is read over: two registries at oculus's own paths, and three projects. */
export const HUB_FILES: Record<string, string> = {
    '.oculus/data/research/venues.yml':
        'entries:\n  - { id: jmlr, name: Journal of Machine Learning }\n',
    '.oculus/data/people/people.yml': 'entries:\n  - { key: rivera, name: Ana Rivera }\n',
    'projects/ideas/tensor-spark/project.yml': project(
        'tensor-spark',
        'research',
        'nascent',
        'title: Tensor spark\n'
    ),
    'projects/ideas/beta/project.yml': project('beta', 'research', 'nascent', 'title: Beta\n'),
    'projects/active/loewner/project.yml': project(
        'loewner',
        'research',
        'exploring',
        'title: Loewner layers\n'
    )
};

/** The ids of the hub's own projects. */
export const HUB_IDS = ['hub:beta', 'hub:loewner', 'hub:tensor-spark'];
