// Layer 2, server route. The file operations of the Files view and the comparison of two files.
// A route module may export only its verbs, so everything the request does is in
// lib/server/files/fs/ops.ts and this is the few lines that join Kit's request to it. The POST
// creates, renames, trashes, deletes, pastes, uploads and replaces under the served roots, and
// reads one file with a replace applied (`preview`) as the Replace Preview reads it, behind the
// token ServerContext minted; the GET reads two files as the diff pane reads a change.
//
// The roots are the open workspace's folders, so a folder the reader added in the file browser is a
// folder these operations reach and no other is; each hub among them is marked with its
// `secrets_dir`, the folder no language server's edit or writing fix writes in, and its
// `notes_dir`, the notes folder, where a name landing in it takes the notes' naming rule. The
// operations wait on the process's own write chain `opsWrites`, apart from the one the workspaces,
// bookmarks and notes wait on. The change log, the hub and the history folder come from the same
// target the write route uses, so a file operation is recorded where every other write is.

import { searchSettings } from '$lib/data/sources/config';
import { withNotes, withSecrets } from '$lib/data/helpers/files/private-folders';
import { carriedOf, target } from '$lib/server/edit/writes';
import { defaultHistoryDir } from '$lib/server/files/fs/history';
import { handleCompare, handleOps } from '$lib/server/files/fs/ops';
import type { RequestHandler } from './$types';

/** The roots this request may name: the folders of the open workspace. */
const roots = (locals: App.Locals) => locals.server.workspace.open().roots;

/** Milliseconds one file's search is given by a replace or its preview. */
const searchTimeout = (locals: App.Locals) =>
    searchSettings(locals.config().config).timeoutS * 1000;

export const GET: RequestHandler = ({ url, locals }) =>
    handleCompare(url, roots(locals), locals.server.local.history ?? defaultHistoryDir());

export const POST: RequestHandler = ({ request, locals }) => {
    const held = target(
        locals.server.engine,
        locals.config().config,
        carriedOf(locals.server),
        locals.server
    );
    return handleOps(request, locals.token, {
        roots: withNotes(
            withSecrets(
                roots(locals),
                locals.server.workspace.open().hubs,
                locals.server.secretsDir
            ),
            locals.server.workspace.open().hubs,
            locals.server.notesDir
        ),
        writes: locals.server.opsWrites,
        changes: held.changes,
        history: locals.server.local.history ?? defaultHistoryDir(),
        searchTimeout: searchTimeout(locals)
    });
};
