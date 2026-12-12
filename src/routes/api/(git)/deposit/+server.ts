// The deposit endpoint. A route module may export only its verbs, so everything it does lives in
// lib/server/git/deposit/deposit-routes.ts and this is the two lines that join them. The GET
// answers one mirror's state and is same-origin only; the POST writes and carries the token
// ServerContext minted, as with /api/write, /api/git and /api/terminal. The machine's `downloads`
// rows are handed over for the Zenodo actions, which read their token from the row
// `deposit.zenodo.auth` names, and the write target carries the change log, so a press is in
// History.

import { carriedOf, target } from '$lib/server/edit/writes';
import { handleDeposit, handleDepositState } from '$lib/server/git/deposit/deposit-routes';
import { knownIds } from '$lib/server/git/deposit/deposit-routes';
import { projectIds } from '$lib/server/sessions/stores/hooks';
import type { RequestHandler } from './$types';

const options = (locals: App.Locals) => {
    const server = locals.server;
    const config = locals.config().config;
    const carried = carriedOf(server);
    return {
        idsFor: () => knownIds(projectIds(server.hub), server.engine, config, carried),
        running: server.gitRunning,
        checks: server.depositChecks,
        deposit: {
            plans: server.depositPlans,
            into: target(server.engine, config, carried, server),
            config,
            credentials: server.credentials,
            downloads: () => server.local.downloads
        }
    };
};

export const GET: RequestHandler = ({ request, locals }) =>
    handleDepositState(request, options(locals));

export const POST: RequestHandler = ({ request, locals }) =>
    handleDeposit(request, locals.server.token, options(locals));
