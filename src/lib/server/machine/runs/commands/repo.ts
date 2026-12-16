// Layer 2, server. Which folder a request may call a repository: an absolute folder that exists,
// whose real path is a served root or a git repository inside one. Everything else is refused
// before a file under it is read, so a request cannot make the server list or run commands of a
// folder the file browser does not serve.
//
// The commands of a folder (`/api/commands` and the run of a command) are also kept for a project
// folder under a served root, one that holds a `project.yml` regular file, which is how the
// Deposits view lists a project inside the hub: `commandFolderOf` takes such a folder as its own,
// with its own `.oculus/commands.yml`, also when a git repository holds it. A folder whose
// `project.yml` is a folder or a symbolic link is no project folder, so a link cannot make a
// folder one.

import { existsSync, lstatSync, statSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { inside, realPath } from '../../../core/paths.ts';

/**
 * The real path of an absolute folder that exists under a served root, its served roots' real
 * paths beside it, or the sentence that refuses the folder.
 */
function servedFolder(
    folder: unknown,
    roots: string[]
): { repo: string; served: string[] } | { error: string } {
    if (typeof folder !== 'string' || folder === '' || !isAbsolute(folder)) {
        return { error: 'repo must be an absolute path' };
    }
    const repo = realPath(folder);
    if (repo === null || !statSync(repo).isDirectory()) {
        return { error: 'repo is not a folder that exists' };
    }
    const served = roots.map((root) => realPath(root)).filter((root) => root !== null);
    if (!served.some((root) => inside(repo, root))) {
        return { error: 'repo is not under a root the file browser serves' };
    }
    return { repo, served };
}

/** The repository's real path, or the sentence that refuses the folder. */
export function repositoryOf(
    folder: unknown,
    roots: string[]
): { repo: string } | { error: string } {
    const found = servedFolder(folder, roots);
    if ('error' in found) return found;
    const { repo, served } = found;
    if (served.includes(repo) || existsSync(join(repo, '.git'))) return { repo };
    return { error: 'repo is not a served root or a git repository' };
}

/** Whether a folder holds a `project.yml` that is a regular file, not a folder or a link. */
function holdsProject(folder: string): boolean {
    try {
        return lstatSync(join(folder, 'project.yml')).isFile();
    } catch {
        return false;
    }
}

/**
 * The folder whose commands a request reads, writes or runs: a project folder under a served root
 * as itself, else what `repositoryOf` takes; or the sentence that refuses the folder.
 */
export function commandFolderOf(
    folder: unknown,
    roots: string[]
): { repo: string } | { error: string } {
    const found = servedFolder(folder, roots);
    if ('error' in found) return found;
    if (holdsProject(found.repo)) return { repo: found.repo };
    return repositoryOf(folder, roots);
}
