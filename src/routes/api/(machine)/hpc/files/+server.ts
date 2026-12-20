// The Live HPC Files endpoint (G169): the reads and writes of a cluster's folders and files, which
// the Files section of Live HPC lists and the editor opens, each one ssh run on the connection of
// the cluster of `slurm.resource` the request's root names (clusters/connections.ts). A route
// module may export only its verbs, so everything it does lives in
// lib/server/machine/hpc/files/route.ts and this is the one POST that joins them.

import { connectionFor } from '$lib/server/machine/hpc/clusters/connections';
import { handleHpcFiles } from '$lib/server/machine/hpc/files/route';
import { run } from '$lib/server/machine/hpc/ssh';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ request, locals }) => {
    const server = locals.server;
    const sources = {
        hub: server.hub,
        primary: server.workspace.open().primary,
        config: () => locals.config().config,
        accounts: () => server.local.clusters
    };
    return handleHpcFiles(request, {
        token: server.token,
        connection: (resource) => connectionFor(sources, resource),
        ssh: run
    });
};
