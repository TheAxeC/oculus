// Layer 2, server. The comments of a code file, found by a worker thread. A comment is a place the
// writing rules mark and code is not, and only a grammar tells the two apart: a `#` inside a
// string, a `//` inside a regular expression and the text of a JSX element are not comments, and
// a block comment or a Python docstring spans lines. The grammar is Shiki's, the one the editor
// colours with, and tokenising a large file takes it hundreds of milliseconds, so it runs in the
// thread of comment-worker.mjs and never in the route's.
//
// `HeldComments` is the client of that thread, one per server (the server context makes it and
// closes it; nothing is held in a module). The first request starts the thread, two requests that
// arrive together start one, and the thread loads each grammar once. A request waits for its answer
// whatever time the grammar takes, so a file of long minified lines has every comment found. A
// request after `close` fails, and so does a request whose signal fires; when the thread was
// reading that request, the thread is ended and a new one is given the requests still waiting, so
// the next answer does not wait on a reading no one wants. The thread reads every line, a long one
// included.
//
// `languageOf` is the Shiki id of a path's extension. The map is written here because the server
// imports nothing from `ui/`, where the editor keeps the names of its own languages
// (`ui/controls/editor/kit/languages/grammars.ts`); `.tsx` and `.jsx` have grammars of their own so
// that the text of an element carries no comment scope.

import { Worker } from 'node:worker_threads';
import { extname, join } from 'node:path';
import { ownFolder } from '../../../lsp/servers.ts';

/** The Shiki grammar of each extension the writing rules read comments of. */
const LANGUAGES: Record<string, string> = {
    '.py': 'python',
    '.pyi': 'python',
    '.ts': 'typescript',
    '.mts': 'typescript',
    '.cts': 'typescript',
    '.tsx': 'tsx',
    '.js': 'javascript',
    '.mjs': 'javascript',
    '.cjs': 'javascript',
    '.jsx': 'jsx',
    '.svelte': 'svelte',
    '.sh': 'shellscript',
    '.bash': 'shellscript',
    '.zsh': 'shellscript',
    '.slurm': 'shellscript',
    '.css': 'css',
    '.scss': 'scss',
    '.c': 'c',
    '.cpp': 'cpp',
    '.cc': 'cpp',
    '.cxx': 'cpp',
    '.hpp': 'cpp',
    '.hh': 'cpp',
    '.hxx': 'cpp',
    '.h': 'cpp',
    '.lua': 'lua',
    '.tex': 'latex',
    '.latex': 'latex'
};

/** The Shiki grammar of a code file, or null when its comments are not read. */
export function languageOf(path: string): string | null {
    return LANGUAGES[extname(path).toLowerCase()] ?? null;
}

/** A comment or a Python docstring: its offsets in the text, the end not included. */
export type CommentRange = { from: number; to: number; docstring: boolean };

/**
 * Why a request gave no ranges. `detail` is the thread's first line of why the request failed for
 * `grammar`, a grammar that could not be loaded among them.
 */
export type CommentFailure = {
    kind: 'grammar' | 'ended' | 'closed' | 'stopped';
    detail?: string;
};

/** What a request came to: the ranges of every comment of the text, or the failure. */
export type CommentRun =
    { ok: true; ranges: CommentRange[] } | { ok: false; failure: CommentFailure };

/** The answer of the thread to one request, as comment-worker.mjs writes it. */
type Answer = {
    id: number;
    ranges?: number[];
    error?: string;
};

/** What a test may set: another thread file. */
export type HeldCommentsOptions = {
    /** The worker file; comment-worker.mjs beside this module unless a test names another. */
    file?: string;
};

/** A request on the thread, as it is posted, and what settles it. */
type Waiting = {
    request: { id: number; language: string; text: string };
    settle: (run: CommentRun) => void;
};

/** The thread that reads comments and the requests waiting on it. */
export class HeldComments {
    #file: string;
    #worker: Worker | null = null;
    /** The requests not yet answered, in the order they were posted. */
    #waiting = new Map<number, Waiting>();
    #next = 1;
    #closed = false;

    constructor(options: HeldCommentsOptions = {}) {
        this.#file =
            options.file ??
            join(ownFolder(), 'src/lib/server/machine/runs/lint/writing/comment-worker.mjs');
    }

    /** The comments of `text`, a file's text up to some line's end, read as `language`. */
    read(text: string, language: string, signal: AbortSignal): Promise<CommentRun> {
        if (this.#closed) return Promise.resolve(fail('closed'));
        if (signal.aborted) return Promise.resolve(fail('stopped'));
        const worker = this.#worker ?? this.#start();
        if (worker === null) return Promise.resolve(fail('ended'));
        const id = this.#next++;
        return new Promise((resolve) => {
            const onAbort = (): void => {
                if (!this.#waiting.has(id)) return;
                settle(fail('stopped'));
                this.#restart();
            };
            const settle = (run: CommentRun): void => {
                if (!this.#waiting.delete(id)) return;
                signal.removeEventListener('abort', onAbort);
                resolve(run);
            };
            const request = { id, language, text };
            this.#waiting.set(id, { request, settle });
            signal.addEventListener('abort', onAbort, { once: true });
            worker.postMessage(request);
        });
    }

    /** End the thread; every request waiting on it fails as closed, and later ones too. */
    close(): void {
        this.#closed = true;
        this.#end(fail('closed'));
    }

    #start(): Worker | null {
        let worker: Worker;
        try {
            worker = new Worker(this.#file);
        } catch {
            return null;
        }
        worker.unref();
        this.#worker = worker;
        worker.on('message', (answer: Answer) => this.#answer(answer));
        worker.on('error', (error: Error) => this.#lost(worker, error.message));
        worker.on('exit', () => this.#lost(worker, undefined));
        return worker;
    }

    /**
     * End the thread a stopped request was posted to, and give a new thread the requests still
     * waiting, in their order, so none of them waits on the reading of the stopped one.
     */
    #restart(): void {
        const old = this.#worker;
        this.#worker = null;
        if (old !== null) void old.terminate();
        if (this.#waiting.size === 0) return;
        const worker = this.#start();
        if (worker === null) {
            this.#settleAll(fail('ended'));
            return;
        }
        for (const one of this.#waiting.values()) worker.postMessage(one.request);
    }

    #answer(answer: Answer): void {
        const settle = this.#waiting.get(answer.id)?.settle;
        if (settle === undefined) return;
        if (answer.error !== undefined) {
            settle(fail('grammar', answer.error));
            return;
        }
        const flat = answer.ranges ?? [];
        const ranges: CommentRange[] = [];
        for (let at = 0; at + 2 < flat.length; at += 3) {
            ranges.push({ from: flat[at], to: flat[at + 1], docstring: flat[at + 2] === 1 });
        }
        settle({ ok: true, ranges });
    }

    /** The thread ended by itself: the requests waiting on it fail and the next starts another. */
    #lost(worker: Worker, detail: string | undefined): void {
        if (this.#worker !== worker) return;
        this.#worker = null;
        this.#settleAll(fail('ended', detail));
    }

    #end(failure: CommentRun): void {
        const worker = this.#worker;
        this.#worker = null;
        if (worker !== null) void worker.terminate();
        this.#settleAll(failure);
    }

    #settleAll(run: CommentRun): void {
        for (const one of [...this.#waiting.values()]) one.settle(run);
    }
}

function fail(kind: CommentFailure['kind'], detail?: string): CommentRun {
    return { ok: false, failure: detail === undefined ? { kind } : { kind, detail } };
}
