// The deposit endpoint. A route module may export only its verbs, so everything it does lives in
// lib/server/git/deposit/deposit-routes.ts and this is the two lines that join them. The GET
// answers the Deposits view's rows, a deposit's changes, its reproduction check for Publish's
// confirm, a file's two texts and one mirror's state, and is same-origin only; the POST writes and
// carries the token ServerContext minted, as with /api/write, /api/git and /api/terminal. The
// machine's `downloads` rows are handed over for the Zenodo actions, which read their token from
// the row `deposit.zenodo.auth` names, and the write target carries the change log, so a press is
// in History. Take into Code Folder writes through the Files view's writer, over the roots the
// file browser serves and its write chain `opsWrites`, so a Take and a Files operation over one
// file are ordered and a Take can be undone. Suggest runs local.yml's `claude_bin` under the
// account `commit_message_account` names, as the git endpoint's Suggest does.

import { carriedOf, target } from '$lib/server/edit/writes';
import { defaultHistoryDir } from '$lib/server/files/fs/history';
import { handleDeposit, handleDepositState } from '$lib/server/git/deposit/deposit-routes';
import { knownIds } from '$lib/server/git/deposit/deposit-routes';
import { mirrorOf } from '$lib/server/git/deposit/deposit';
import { messageAccount } from '$lib/server/git/commit/git-message';
import { projectIds } from '$lib/server/sessions/stores/hooks';
import type { RequestHandler } from './$types';

const options = (locals: App.Locals) => {
    const server = locals.server;
    const config = locals.config().config;
    const carried = carriedOf(server);
    const into = target(server.engine, config, carried, server);
    const deposit = {
        into,
        config,
        credentials: server.credentials,
        downloads: () => server.local.downloads,
        ops: () => ({
            roots: server.workspace.open().roots,
            writes: server.opsWrites,
            changes: into.changes,
            history: server.local.history ?? defaultHistoryDir()
        })
    };
    return {
        idsFor: () => knownIds(projectIds(server.hub), server.engine, config, carried),
        claudeBin: server.local.claudeBin,
        account: messageAccount(server.local),
        running: server.gitRunning,
        checks: server.depositChecks,
        refresh: (id: string) => server.mirrors.refresh(mirrorOf(id, deposit)),
        deposit
    };
};

export const GET: RequestHandler = ({ request, locals }) =>
    handleDepositState(request, options(locals));

export const POST: RequestHandler = ({ request, locals }) =>
    handleDeposit(request, locals.server.token, options(locals));
