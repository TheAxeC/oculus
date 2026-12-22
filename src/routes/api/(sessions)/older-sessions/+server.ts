// The older sessions endpoint: a page asks the sessions watcher to read the sessions it wants
// besides what is read (every session since a moment, every archived one, or the next batch of
// older ones), which reaches every page on the `sessions` channel. A route module may export only
// its verbs, so everything it does lives in lib/server/root/hooks.ts (`handleOlderSessions`); it
// carries the write token and passes the origin guard.

import { textCatalog } from '$lib/data/sources/config';
import { handleOlderSessions } from '$lib/server/root/hooks';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ request, locals }) =>
    handleOlderSessions(
        request,
        locals.token,
        () => textCatalog(locals.config().config),
        (ask) => locals.server.olderSessions(ask)
    );
