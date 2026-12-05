// The shown endpoint: a page says the reader showed the terminals of these sessions with the page
// focused, so they are not waiting on the reader. A route module may export only its verbs, so
// everything it does lives in lib/server/root/hooks.ts (`handleShown`). Unlike the hook beside it,
// this is a page's write: it carries the write token and passes the origin guard.

import { textCatalog } from '$lib/data/sources/config';
import { handleShown } from '$lib/server/root/hooks';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ request, locals }) =>
    handleShown(
        request,
        locals.token,
        () => textCatalog(locals.config().config),
        locals.server.hooks
    );
