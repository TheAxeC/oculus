// Layer 4, test helper. A hub under the temporary directory with projects `p` and `q`, `p` holding
// the files a case gives in its code folder, and the deps Submit's planner and runner are given:
// the copy and the ssh runner record their calls and start no process. The code folder's files are
// listed from disk unless a case hands in `keptFiles`, which runs git.

import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';
import {
    planSubmit,
    submitState,
    type SubmitDeps
} from '../../../../src/lib/server/machine/hpc/submit.ts';
import { portfolioConfigFrom } from '../../../../src/lib/data/index.ts';
import type { SubmitPlan } from '../../../../src/lib/data/model/index.ts';
import type { Connection } from '../../../../src/lib/server/machine/hpc/ssh.ts';
import { engineDir, loadConfig, slurmSettings } from '../../../../src/lib/data/sources/config.ts';
import { hubPlaces } from '../../../../src/lib/data/sources/documents/places.ts';
import { fixtureProject } from '../../../fixtures/entities-fixture.ts';
import { plantScratch } from '../../../fixtures/scratch.ts';

export const SCRIPT = '#!/bin/bash\n#SBATCH --job-name=a\nScratchDir="/local/${SLURM_JOB_ID}"\n';

/**
 * The hub's settings file: the cluster folder a project with no `paths.cluster` is copied to, the
 * files of the code folder a Submit leaves out, and the scratch folder of the cluster `utwente`
 * alone, as a hub of the cases sets them.
 */
const HUB_SETTINGS = [
    'slurm:',
    "  cluster_folder: '~/projects/{id}'",
    "  unsent: [__pycache__, '*.npy', 'results/**', 'logs/**']",
    '  scratch_roots: { utwente: /local }',
    ''
].join('\n');
export const OK = { stdout: '', stderr: '', code: 0 };

/** The files under a folder, relative to it, as a `kept` list reads them: every file, no git. */
export function listed(code: string): Promise<{ ok: true; value: string[] }> {
    const found: string[] = [];
    const walk = (dir: string): void => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const path = join(dir, entry.name);
            if (entry.isDirectory()) walk(path);
            else found.push(path.slice(code.length + 1));
        }
    };
    walk(code);
    return Promise.resolve({ ok: true, value: found });
}

/**
 * A hub with projects `p` and `q`, `p` holding the given files in its code folder, its settings
 * file `settings`, and deps.
 */
export function world(
    files: Record<string, string>,
    manifest = 'id: p\n',
    kept: SubmitDeps['kept'] = listed,
    settings = HUB_SETTINGS
) {
    const planted: Record<string, string> = {
        '.oculus/config.yml': settings,
        'projects/p/project.yml': manifest,
        'projects/q/project.yml': 'id: q\n',
        'projects/q/code/hpc/a.slurm': SCRIPT,
        'loose/code/hpc/a.slurm': SCRIPT
    };
    for (const [path, text] of Object.entries(files)) planted[`projects/p/code/${path}`] = text;
    const hub = plantScratch('oculus-submit-', planted);
    const code = join(hub, 'projects', 'p', 'code');
    // The hub's layout and scratch folders, read from its merged settings as the server's config
    // cache holds them.
    const merged = loadConfig(engineDir(), { hub }).config;
    const layout = portfolioConfigFrom(merged).layout;
    // Each project's places as the build gives a manifest with no `paths`: the hub's.
    const places = hubPlaces(layout, merged);
    const scratchRoots = slurmSettings(merged).scratchRoots;
    const copy = vi.fn((_input: unknown) => Promise.resolve(OK));
    const ssh = vi.fn(
        (_connection: Connection, _remote: string, _timeout: number, _signal?: AbortSignal) =>
            Promise.resolve({ stdout: '12345;utwente\n', stderr: '', code: 0 })
    );
    const deps: SubmitDeps = {
        roots: () => [{ key: 'hub', dir: hub, hubs: [''] }],
        hubs: () => [{ name: 'hub', dir: hub }],
        projects: () => [
            fixtureProject({
                id: 'hub:p',
                root: 'hub',
                folder: 'projects/p',
                file: join(hub, 'projects', 'p', 'project.yml'),
                places
            }),
            fixtureProject({
                id: 'hub:q',
                root: 'hub',
                folder: 'projects/q',
                file: join(hub, 'projects', 'q', 'project.yml'),
                places
            })
        ],
        catalog: () => ({}),
        layout: () => layout,
        connection: (resource) =>
            resource === 'utwente' || resource === 'b'
                ? { connection: { resource, name: resource, host: resource } }
                : { missing: `${resource} is not listed`, unlisted: true },
        scratchRoot: (resource) => scratchRoots.get(resource) ?? '',
        clusters: () => [
            { resource: 'utwente', name: 'utwente', id: 'hub:utwente' },
            { resource: 'b', name: 'b', id: 'hub:b' }
        ],
        kept,
        copy,
        ssh,
        submits: submitState(),
        refresh: vi.fn(() => Promise.resolve()),
        say: vi.fn()
    };
    return { hub, code, deps, copy, ssh };
}

/** The plan of the script, which the table rows then send back to run. */
export async function planned(
    deps: SubmitDeps,
    path = 'projects/p/code/hpc/a.slurm',
    resource = 'utwente'
): Promise<SubmitPlan> {
    const answer = await planSubmit({ root: 'hub', path, resource }, deps);
    if (answer.status !== 'ok') throw new Error(`no plan: ${answer.reason}`);
    return answer.plan;
}
