// Layer 2, server. How the git watcher, the automatic fetch and the deposit checks are built for
// the running server: which roots the watcher is handed (the folders of the workspace and the
// folders the projects are cloned into), the hubs whose nested repositories it lists, the text
// catalog and the repository scan depths it reads with them (the global one and the folders' own),
// and the re-read the fetch asks of the watcher in force. They are read from the open workspace and
// the configuration at each call, so a folder added to the workspace, a changed depth and a changed
// catalog are in force when the move that follows reaches the watcher. The configuration is the
// parse the server context's config cache keeps, which is parsed again only when one of its files
// changed. The watcher and the fetch are handed the one store of failed fetches the server keeps,
// so a watcher built again reads what was kept, the two watchers the one store of the remotes it
// holds, and all of them the server context's git credentials, which every git they start runs
// with. The deposit checks are built once for the server's life, so the automatic fetch built again
// runs the same checks, and so is the watcher of the deposit mirrors (repos/mirrors.ts).

import { repositoryScanDepth, textCatalog, worktreesDir } from '../../../../data/sources/config.ts';
import type { Hub } from '../../../core/channels.ts';
import type { RemotesStore } from '../../../core/git/remotes/remotes.ts';
import type { FetchFailures } from '../../../core/git/state.ts';
import { project, projectIds } from '../../../sessions/stores/hooks.ts';
import { hubRepositories, repositoryDepths, repositoryRoots } from '../../../files/roots.ts';
import type { Workspace } from '../../../files/workspace/follow.ts';
import type { AutofetchOptions, AutofetchWatcher } from '../autofetch.ts';
import type { GitCredentials } from '../../../core/git/credentials.ts';
import { cloneGit } from '../../../git/clone/clone-git.ts';
import { syncNested } from '../../../git/clone/exclude.ts';
import type { DepositChecks, DepositChecksOptions } from '../../../git/deposit/compare/checks.ts';
import type { WriteTarget } from '../../../edit/writes.ts';
import type { GitWatcher, GitWatchOptions } from '../git.ts';
import type { NestedFound } from './nested.ts';
import type { MirrorsWatchOptions, MirrorsWatcher } from './mirrors.ts';
import { defaultMirrorsDir } from '../../../git/deposit/deposit-git.ts';

/** What the git watcher's start takes from the process: the watchers it builds. */
export type GitStart = {
    watchGit: (hub: Hub, options: GitWatchOptions) => GitWatcher;
    watchAutofetch: (hub: Hub, options: AutofetchOptions) => AutofetchWatcher;
    watchDepositChecks: (options: DepositChecksOptions) => DepositChecks;
    watchMirrors: (hub: Hub, options: MirrorsWatchOptions) => MirrorsWatcher;
};

/**
 * The folders that hold a clone of a project of the last published portfolio, whatever their depth,
 * so a clone at the bottom of a hub is on the channel.
 */
function clonedFolders(hub: Hub): string[] {
    return projectIds(hub).flatMap((id) => project(hub, id)?.repository?.clones ?? []);
}

/**
 * What the git watcher's lists of nested repositories leave with the server: the repositories of
 * the workspace, which the portfolio reads to tell a project's clones, and the write of the exclude
 * blocks in flight, which the next write waits for.
 */
export type NestedHold = { repositories: readonly string[]; write: Promise<void> };

/**
 * The `found` option of the git watcher: hold the repositories of the workspace, write the block of
 * nested repositories into the exclude file of each hub's repository, one write at a time, and ask
 * for the portfolio to be read again, since the clones of its projects are among them.
 */
export function nestedFound(
    hold: NestedHold,
    rescan: () => void,
    credentials: GitCredentials
): (found: NestedFound) => void {
    return (found) => {
        hold.repositories = found.repositories;
        hold.write = hold.write
            .then(() => syncNested(found.hubs, cloneGit(credentials)))
            .then(() => undefined)
            .catch((error: unknown) => {
                const said = error instanceof Error ? error.message : String(error);
                console.error(`nested repositories: the exclude was not written: ${said}`);
            });
        rescan();
    };
}

/**
 * Every folder of the open workspace is on the `git` channel, so the Repositories view is over the
 * repositories the reader listed and not only the ones a session is working in. A write in a
 * root's own `.oculus/settings.yml` calls `settingsWritten`.
 */
export function startGit(
    make: GitStart,
    hub: Hub,
    config: () => Record<string, unknown>,
    workspace: Pick<Workspace, 'open' | 'subscribe'>,
    found: (found: NestedFound) => void,
    fetchFailures: FetchFailures,
    remotes: RemotesStore,
    credentials: GitCredentials,
    settingsWritten: () => void
): GitWatcher {
    return make.watchGit(hub, {
        fetchFailures,
        remotes,
        credentials,
        settingsWritten,
        roots: () => repositoryRoots(workspace.open()),
        text: () => textCatalog(config()),
        depth: () => repositoryScanDepth(config()),
        worktreesDir: () => worktreesDir(config()),
        rootDepths: () => repositoryDepths(workspace.open()),
        cloned: () => clonedFolders(hub),
        hubs: () => hubRepositories(workspace.open()),
        found,
        follow: (listener) => workspace.subscribe(listener)
    });
}

/**
 * The timer reads the `config` and `git` channels, so it is started after the git watcher has its
 * roots, keeps each fetch's outcome in `failures`, which the git watcher reads, re-reads a root's
 * state through the git watcher `current` returns after each fetch, and runs a round of the
 * deposit checks `deposits` after each round of fetches, a fetch of every mirror first.
 */
export function startAutofetch(
    make: GitStart,
    hub: Hub,
    current: () => GitWatcher,
    failures: FetchFailures,
    credentials: GitCredentials,
    deposits: Pick<DepositChecks, 'checkAll'>
): AutofetchWatcher {
    return make.watchAutofetch(hub, {
        refresh: (root) => current().refresh(root),
        failures,
        credentials,
        deposits: () => deposits.checkAll(true)
    });
}

/**
 * The deposit checks of the running server, over the deposits the write target `into` reads at
 * each run (every hub of the workspace and its repositories) with the server's git credentials,
 * asking `reaudit` to build the audit again when a run ends. They start their first run when the
 * first portfolio is published.
 */
export function startDepositChecks(
    make: GitStart,
    hub: Hub,
    into: () => WriteTarget,
    credentials: GitCredentials,
    reaudit: () => void
): DepositChecks {
    return make.watchDepositChecks({
        hub,
        deposit: () => ({ into: into(), credentials }),
        reaudit
    });
}

/**
 * The watcher of the `mirrors` channel, over the machine's mirrors folder, with the catalog and the
 * worktrees folder of the configuration at each read, the server's git credentials and the remotes
 * it holds.
 */
export function startMirrors(
    make: GitStart,
    hub: Hub,
    config: () => Record<string, unknown>,
    credentials: GitCredentials,
    remotes: RemotesStore
): MirrorsWatcher {
    return make.watchMirrors(hub, {
        dir: defaultMirrorsDir,
        text: () => textCatalog(config()),
        worktreesDir: () => worktreesDir(config()),
        credentials,
        remotes
    });
}
