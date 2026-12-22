// Layer 2, server. The thread that reads the open workspace, which workspace-reads.ts holds. A read
// walks every folder of the workspace for its hubs, which would keep the server's one thread from
// every request and every key typed for as long as it takes.

import { openWorkspace } from '../../files/workspace/open.ts';
import { serve } from './serve.ts';

serve((stateFolder: string) => openWorkspace(stateFolder));
