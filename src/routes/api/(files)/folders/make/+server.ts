// Layer 2, server route. The make items of the Files view: Make Folder a Hub..., Make Folder a
// Project, Make Folder a Git Repository and Add Repository Configuration.... A route module may
// export only its verbs, so everything the request does is in lib/server/files/project/make.ts
// and this is the line that joins Kit's request, the process token, the open workspace's folders,
// oculus's own folder, which holds the templates, and the real git, which Make Folder a Git
// Repository runs `git init -q` with, to it. A make waits on the write chain of the file
// operations, `opsWrites`, and is recorded in the change log the write route and the file
// operations use, so History lists it beside New File. Make Folder a Project checks its id against
// the projects of every hub of the workspace (`allHubs`), read only when that make is pressed.

import { carriedOf, target } from '$lib/server/edit/writes';
import { allHubs } from '$lib/server/files/roots';
import { handleMake } from '$lib/server/files/project/make';
import { cloneGit, LOCAL_TIMEOUT_MS } from '$lib/server/git/clone/clone-git';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ request, locals }) => {
    const merged = locals.config().config;
    const held = target(locals.server.engine, merged, carriedOf(locals.server), locals.server);
    const open = locals.server.workspace.open();
    return handleMake(request, locals.token, {
        roots: open.roots,
        engine: locals.server.engine,
        writes: locals.server.opsWrites,
        changes: held.changes,
        initGit: (folder) =>
            cloneGit(locals.server.credentials)(['-C', folder, 'init', '-q'], LOCAL_TIMEOUT_MS),
        hubs: () => allHubs(merged, open, locals.server.configCache.hub),
        primary: open.primary,
        text: held.config.text
    });
};
