// Layer 2, server. The reads of the open workspace on a worker thread held here (held.ts), as the
// workspace's handle (files/workspace/follow.ts) asks for them. It sits beside the held worker
// because server/files may not import it, so the server context hands it to the handle.

import { join } from 'node:path';
import type { WorkspaceReads } from '../../files/workspace/follow.ts';
import type { OpenWorkspace } from '../../files/workspace/open.ts';
import { ownFolder } from '../lsp/servers.ts';
import { HeldWorker } from './held.ts';

/** The reads of the workspace of `stateFolder` on a thread of their own. */
export const workspaceReads: WorkspaceReads = (stateFolder, told) => {
    const reads = new HeldWorker<'read', string, OpenWorkspace>({
        file: join(ownFolder(), 'src/lib/server/machine/threads/workspace-worker.ts'),
        request: () => {
            told.starting();
            return stateFolder;
        },
        join: () => 'read',
        answered: told.read,
        failed: (why) => {
            console.error(`workspace: the read on its thread failed: ${why}`);
            told.failed();
        }
    });
    return {
        ask: () => reads.ask('read'),
        close() {
            reads.close();
        }
    };
};
