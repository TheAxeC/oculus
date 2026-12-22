// Layer 2, server. The /api/search endpoint. A route module may export only its verbs, so
// everything the request does is here and src/routes/api/(files)/search/+server.ts is the few lines
// that join them, the pattern lib/server/git/git-routes.ts already holds.
//
// A search is a request with an answer rather than a state the server keeps, so it is a GET. It is
// same-origin only, as every read here is, and it carries the write token as well: a search reads
// every file of every served root, which is more than any other read of this server gives away, and
// the auth rule puts that behind the token minted at start and delivered to the page once.
//
// Nothing is searched outside a served root. The roots are the list the route composed, the same
// one the file route and the source route compose, and a `root` that is not one of their keys is
// refused before any process starts.
//
// The same route lists names: `?list=names` answers the paths of the files of one served root or of
// all of them (server/files/search/search.ts `runNames`), behind the same origin check and token,
// since a list of every file name of every root is as much as a search gives away. A `list` that is
// empty, repeated or any other value is refused as the word `list`, and a root that is not served
// as `unknown_root`, both before any process starts. The folders no name is listed from are the
// machine's private ones (`privateFolders`: the folder of secrets every hub's `secrets_dir` names,
// which the route marks the hubs among the roots with, and `~/.oculus`), which the language server
// relay and the writing rules leave out too, and a search leaves them out as well. A search reads
// each hub's notes folder (its `notes_dir`, which the route marks the hubs with too) beside the
// rest of the hub, and nothing else of its `.oculus/` folder.
//
// A refusal is answered as a word (data/helpers/search/query.ts SearchRefusal) and the page says it
// in the catalog's sentence for that word. A pattern ripgrep could not read is the word `pattern`
// with ripgrep's own one-line reason beside it, which the sentence carries.
//
// Both answers are streamed, one JSON value a line (`application/x-ndjson`), so the page draws what
// has been found while the rest is still being read: a search sends `{ file }` for each file with
// every hit of it, then `{ done }` with the count, the time and the roots ripgrep could not run, or
// `{ error: 'pattern', reason }` when no root answered and ripgrep refused the pattern; a list
// sends `{ names: { root, paths } }` as the names of a root are read, then `{ done: { failed } }`
// with the roots whose list failed. A run goes on to its end and is ended only when the request is
// gone or the page stops reading the stream. A refusal before any process starts is a 400 with its
// word.

import { homedir } from 'node:os';
import { json } from '@sveltejs/kit';
import { hasToken } from '../../core/auth.ts';
import { privateFolders } from '../../../data/helpers/files/private-folders.ts';
import { namesRefusal, requestFrom } from '../../../data/helpers/search/query.ts';
import { runNames, runSearch, searchRefused, type SearchOptions } from './search.ts';
import type { Root } from '../files.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';

export type SearchRouteOptions = SearchOptions & {
    /** Every root this request may search, each hub marked with its folder of secrets. */
    roots: Root[];
    /** The repositories of the workspace, each listed with its own ignore rules. */
    repositories?: readonly string[];
    /**
     * The server's git credentials, for the check that leaves out a repository lying under a
     * folder the repository holding it ignores.
     */
    credentials?: GitCredentials;
};

/** What every answer of this route carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/** The headers of a streamed answer. */
const STREAMED = { ...NO_STORE, 'content-type': 'application/x-ndjson' };

const encoder = new TextEncoder();

/**
 * A streamed answer: `work` writes its values through `send`, one a line, and the stream ends when
 * the work does, in an error when the work fails. The work's signal fires when the request is gone
 * or the reader cancels the stream, which ends the runs it started.
 */
function streamed(
    request: Request,
    work: (send: (value: unknown) => void, signal: AbortSignal) => Promise<void>
): Response {
    const gone = new AbortController();
    // A stream the reader cancelled is closed already; one whose request went is closed here.
    let cancelled = false;
    if (request.signal.aborted) gone.abort();
    else request.signal.addEventListener('abort', () => gone.abort(), { once: true });
    const body = new ReadableStream<Uint8Array>({
        start(controller) {
            const send = (value: unknown): void => {
                if (!gone.signal.aborted) {
                    controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
                }
            };
            work(send, gone.signal).then(
                () => {
                    if (!cancelled) controller.close();
                },
                (reason: unknown) => {
                    if (!cancelled) controller.error(reason);
                }
            );
        },
        cancel() {
            cancelled = true;
            gone.abort();
        }
    });
    return new Response(body, { headers: STREAMED });
}

/**
 * GET /api/search: one query over one served root or over all of them, or with `list=names` the
 * names of the files of one root or all of them. The order is the order of the refusals: the
 * token, the request's own bounds, and only then ripgrep, whose answer is streamed.
 */
export function handleSearch(
    request: Request,
    token: string,
    options: SearchRouteOptions
): Response {
    if (!hasToken(request, token)) {
        return json({ error: 'token' }, { status: 403, headers: NO_STORE });
    }
    const asked = requestFrom(new URL(request.url).searchParams);
    if (asked.kind === 'refused') {
        return json({ error: asked.refused }, { status: 400, headers: NO_STORE });
    }
    const withheld = privateFolders(options.roots, homedir());
    if (asked.kind === 'names') {
        const refused = namesRefusal(
            asked.root,
            options.roots.map((one) => one.key)
        );
        if (refused !== null) return json({ error: refused }, { status: 400, headers: NO_STORE });
        return streamed(request, async (send, signal) => {
            const listed = await runNames(options.roots, asked.root, {
                ...(options.run === undefined ? {} : { run: options.run }),
                skipFolders: options.skipFolders,
                withheld,
                repositories: options.repositories ?? [],
                ...(options.credentials === undefined ? {} : { credentials: options.credentials }),
                signal,
                onNames: (root, paths) => send({ names: { root, paths } })
            });
            const failed = listed.ok
                ? listed.answer.roots
                      .filter((one) => one.error !== undefined)
                      .map((one) => one.root)
                : [];
            send({ done: { failed } });
        });
    }
    const query = asked.query;
    const refused = searchRefused(options.roots, query, options.skipFolders);
    if (refused !== null) return json({ error: refused }, { status: 400, headers: NO_STORE });
    return streamed(request, async (send, signal) => {
        const outcome = await runSearch(options.roots, query, {
            ...options,
            withheld,
            signal,
            onFile: (file) => send({ file })
        });
        if (outcome.ok) {
            const { total, ms, failed } = outcome.answer;
            send({ done: { total, ms, failed } });
        } else {
            send(
                'refused' in outcome
                    ? { error: outcome.refused }
                    : { error: 'pattern', reason: outcome.error }
            );
        }
    });
}
