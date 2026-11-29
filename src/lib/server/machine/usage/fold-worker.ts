// Layer 2, server. The thread of a usage rebuild, which watch.ts holds (threads/held.ts). It folds
// the week's transcripts, then reads what the disk holds of each account: a Claude account's
// account file and its status files of the last week, a Codex account's newest rollouts. A first
// fold reads every transcript of the week, gigabytes of them, each one after it lists the stores
// and reads what was appended, and a status folder holds a file per session, thousands of them; on
// the server's one thread either would take it from its requests for seconds at a time. The
// sessions scan has a thread of its own, so a long read holds neither. The accounts are read after
// the fold, within the same request, so the rows answered are read when the fold has ended, and a
// read that throws fails the request; once the watcher has closed, the request ends after the fold
// and reads no account, since its answer is never told. The thread keeps the fold's state, so a
// thread started after one that died reads the week once more.

import { serve } from '../threads/serve.ts';
import { readUsageAccounts } from './accounts.ts';
import { UsageTranscriptFold, type FoldAnswer, type FoldAsk } from './transcripts.ts';

/** The rebuild of this thread, over one fold state. */
function createRebuild(): (ask: FoldAsk, ended: AbortSignal) => Promise<FoldAnswer> {
    const transcripts = new UsageTranscriptFold();
    return async ({ accounts, now, usageRoot }, ended) => {
        const fold = await transcripts.fold(accounts, now, ended);
        if (ended.aborted) return { fold, accounts: [] };
        return { fold, accounts: readUsageAccounts(accounts, usageRoot, now) };
    };
}

serve(createRebuild());
