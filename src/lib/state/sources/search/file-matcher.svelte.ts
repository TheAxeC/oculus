// Layer 2, client state. The page's end of the palette file mode's matching: one matcher per list
// of names, which hands each part of the list to a web worker (file-match.worker.ts) as it arrives,
// posts each query with a number, and keeps the rows of the newest query's answer. The worker
// prepares and matches the names, so the page's own thread does neither.
//
// An answer to an older query that arrives after a newer query was posted is dropped, and the rows
// of the last answer stay until the newest query is answered, so the list does not blank or flicker
// between keystrokes. A part that arrives after a query was answered asks the newest query again,
// so the rows grow as the names do. A matcher is ended when the palette's file mode closes or a
// later list replaces it: the worker stops, and what it answers afterwards is not read. The worker
// starts through a dynamic import, so no server bundle and no page that never opens the file mode
// carries it.

import type { NamesRoot } from '../../../data/model/index.ts';
import {
    type FileMatch,
    type FileSummary,
    type FileWorkerIn,
    type FileWorkerOut
} from './file-match.ts';

/** A started worker as the matcher uses it: post to it, hear it, stop it. */
export type MatcherPort = {
    post: (message: FileWorkerIn) => void;
    /** Call `answer` with each answer and `broke` once if the worker fails. */
    listen: (answer: (out: FileWorkerOut) => void, broke: () => void) => void;
    end: () => void;
};

/** The names of one list, matched in a worker as they arrive. */
export type FileMatcher = {
    /** What the names that have arrived hold. */
    summary: () => FileSummary;
    /** Whether names may still arrive. */
    listing: () => boolean;
    /** Hand the matcher a part of the names. */
    add: (part: NamesRoot) => void;
    /** Say the list has ended, with the roots whose list failed. */
    done: (failed: string[]) => void;
    /** The rows of the newest query that has been answered, none before the first answer. */
    rows: () => FileMatch[];
    /** The text of the query the rows answer, or null before the first answer. */
    answered: () => string | null;
    /** Whether the worker did not start or failed. */
    failed: () => boolean;
    /** Post a query; its answer replaces the rows if no newer query was posted by then. */
    ask: (query: string) => void;
    /** Stop the worker; nothing it answers after this is read. */
    end: () => void;
};

/** Start the file-matching worker. */
async function startFileWorker(): Promise<MatcherPort> {
    const { default: Made } = await import('./file-match.worker.ts?worker');
    const worker = new Made();
    return {
        post: (message) => worker.postMessage(message),
        listen: (answer, broke) => {
            worker.onmessage = (event: MessageEvent<FileWorkerOut>) => answer(event.data);
            worker.onerror = broke;
        },
        end: () => worker.terminate()
    };
}

/**
 * A matcher for a list of names that arrives in parts. `spawn` starts the worker, which is
 * asynchronous; the parts that arrive before it has started, and the newest query asked by then,
 * are posted when it has.
 */
export function createFileMatcher(
    spawn: () => Promise<MatcherPort> = startFileWorker
): FileMatcher {
    let rows = $state.raw<FileMatch[]>([]);
    let answered = $state<string | null>(null);
    let failed = $state(false);
    let count = $state(0);
    let listing = $state(true);
    let partial = $state.raw<string[]>([]);
    let rootCount = $state(0);
    const named = new Set<string>();
    let newest = 0;
    let wanted: string | null = null;
    let port: MatcherPort | null = null;
    let ended = false;
    let early: NamesRoot[] = [];

    /** Post the newest query again under a new number, for names that arrived after it. */
    function askAgain(): void {
        if (wanted === null || port === null) return;
        newest += 1;
        port.post({ kind: 'query', id: newest, query: wanted });
    }

    spawn().then(
        (made) => {
            if (ended) {
                made.end();
                return;
            }
            port = made;
            made.listen(
                (out) => {
                    if (ended || out.id !== newest) return;
                    rows = out.rows;
                    answered = wanted;
                },
                () => {
                    failed = true;
                }
            );
            if (early.length > 0) made.post({ kind: 'more', roots: early });
            early = [];
            if (wanted !== null) made.post({ kind: 'query', id: newest, query: wanted });
        },
        () => {
            failed = true;
        }
    );

    return {
        summary: () => ({ count, roots: rootCount, partial }),
        listing: () => listing,
        add(part) {
            if (ended || part.paths.length === 0) return;
            count += part.paths.length;
            named.add(part.root);
            rootCount = named.size;
            if (port === null) {
                early.push(part);
                return;
            }
            port.post({ kind: 'more', roots: [part] });
            askAgain();
        },
        done(roots) {
            listing = false;
            partial = roots;
        },
        rows: () => rows,
        answered: () => answered,
        failed: () => failed,
        ask(query) {
            newest += 1;
            wanted = query;
            port?.post({ kind: 'query', id: newest, query });
        },
        end() {
            ended = true;
            port?.end();
            port = null;
        }
    };
}
