// Layer 2, route. The Usage view's Remote Control endpoint, which connects or disconnects a folder,
// delegates its POST to the injectable server handler.
import type { RequestHandler } from './$types';
import { handleUsageRemote } from '$lib/server/machine/usage/routes';

export const POST: RequestHandler = ({ request, locals }) =>
    handleUsageRemote(request, {
        token: locals.server.token,
        connect: (label, folder) => locals.server.usageRefresh.connectRemote(label, folder),
        disconnect: (terminal) => locals.server.usageRefresh.disconnectRemote(terminal)
    });
