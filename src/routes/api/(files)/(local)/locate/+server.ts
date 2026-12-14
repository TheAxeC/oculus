// Layer 2, server route. The locate endpoint: where each path a terminal line or the palette's
// query names is, a file under the workspace folder that holds it or under the `:local` root, a
// folder, or nothing. It only joins Kit's request, the token, the roots and the terminal panes to
// lib/server/files/source/local-root.ts, because a route module may export only its verbs. A
// relative path is read from the folder the named terminal's pane is in when the request arrives.

import { textCatalog } from '$lib/data/sources/config';
import { handleLocate } from '$lib/server/files/source/local-root';
import { paneFolder } from '$lib/server/machine/pty/edit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ request, locals }) =>
    handleLocate(
        request,
        locals.token,
        () => textCatalog(locals.config().config),
        locals.server.workspace.open().roots,
        // An ended task the server holds is read from the folder its pane was in at its end.
        (terminal) => paneFolder(terminal, { ended: locals.server.terminals.ended })
    );
