// The git endpoint. A route module may export only its verbs, so everything it does lives in
// lib/server/git/git-routes.ts and this is the few lines that join them. The GET reads (the branch
// listing, one file's diff, a worktree's diff) and is same-origin only; the POST writes and carries
// the token ServerContext minted, as with /api/write and /api/terminal.
//
// Discarding untracked files moves them to the Trash, so the request is joined to what the Files
// view's operations hold: the roots the file browser serves and the write chain `opsWrites`, so a
// discard and a Files operation over one file are ordered.
//
// A root under the deposit mirrors folder is a mirror of the Deposits view, or a worktree of one:
// the route is handed the projects whose mirror it is and the deposit checks, so it refuses a
// commit there and holds the mirror against the checks (deposit/mirror-root.ts), and such a root is
// read again by the watcher of the `mirrors` channel, never by the one of the `git` channel.

import { below } from '$lib/server/core/paths';
import { carriedOf, target } from '$lib/server/edit/writes';
import { everyDeposit } from '$lib/server/git/deposit/deposit';
import { defaultMirrorsDir } from '$lib/server/git/deposit/deposit-git';
import { handleGit, handleGitGet } from '$lib/server/git/git-routes';
import { messageAccount } from '$lib/server/git/commit/git-message';
import { allowedRoots } from '$lib/server/git/git-write';
import { gitRoots } from '$lib/server/sessions/stores/hooks';
import type { RequestHandler } from './$types';

const options = (locals: App.Locals) => {
    const server = locals.server;
    const config = locals.config().config;
    const mirrorsDir = defaultMirrorsDir();
    const deposits = () =>
        everyDeposit({
            into: target(server.engine, config, carriedOf(server), server),
            credentials: server.credentials
        });
    return {
        config,
        claudeBin: server.local.claudeBin,
        account: messageAccount(server.local),
        rootsFor: () =>
            allowedRoots([
                ...gitRoots(server.hub),
                ...server.workspace.open().roots.map((root) => root.dir)
            ]),
        refresh: (root: string) =>
            below(root, mirrorsDir) ? server.mirrors.refresh(root) : server.git.refresh(root),
        mirrors: {
            dir: mirrorsDir,
            ids: (root: string) =>
                deposits()
                    .filter((one) => root === one.at.dir || below(root, one.at.dir))
                    .map((one) => one.id),
            checks: server.depositChecks
        },
        writes: server.opsWrites,
        running: server.gitRunning,
        fetchFailures: server.fetchFailures,
        credentials: server.credentials
    };
};

export const GET: RequestHandler = ({ request, locals }) => handleGitGet(request, options(locals));

export const POST: RequestHandler = ({ request, locals }) =>
    handleGit(request, locals.server.token, options(locals));
