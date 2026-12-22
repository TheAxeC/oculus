// Layer 2, route tests. What the /api/search route answers. The route itself is a few lines handing
// the request to lib/server/files/search/search-routes.ts with the token ServerContext minted,
// which is what this calls.
//
// Nothing here runs ripgrep: the handler takes its runner as an option, so every case hands it a
// stub the test owns, the roots are names rather than directories, and no file is read anywhere.
// What the binary does with a well-formed query is tests/server/files/search.test.ts.

import { describe, expect, it } from 'vitest';
import {
    handleSearch,
    type SearchRouteOptions
} from '../../../src/lib/server/files/search/search-routes.ts';
import { mintToken } from '../../../src/lib/server/core/auth.ts';
import type { RunOutcome } from '../../../src/lib/server/files/search/search.ts';

const TOKEN = mintToken();
const HOST = '127.0.0.1:8791';

/** The two roots every case may name. They are names: nothing opens them. */
const ROOTS = [
    { key: 'hub', dir: '/hub' },
    { key: 'notes', dir: '/notes' }
];

/** The records of one `rg --json` stream over one file. */
const BEGIN = JSON.stringify({ type: 'begin', data: { path: { text: './src/a.ts' } } });

const MATCH = JSON.stringify({
    type: 'match',
    data: {
        path: { text: './src/a.ts' },
        lines: { text: 'the needle here\n' },
        line_number: 12,
        submatches: [{ match: { text: 'needle' }, start: 4, end: 10 }]
    }
});

const END = JSON.stringify({
    type: 'end',
    data: { path: { text: './src/a.ts' }, stats: { matched_lines: 1 } }
});

/** One stream over one file with one match. */
const STREAM = [BEGIN, MATCH, END].join('\n');

/** What ran, so a case can assert that a refusal refused before the process. */
let ran: string[] = [];

function options(answer: Partial<RunOutcome> & { stdout?: string } = {}): SearchRouteOptions {
    ran = [];
    const { stdout = STREAM, ...rest } = answer;
    return {
        roots: ROOTS,
        skipFolders: [],
        now: () => 0,
        run: (dir, _args, onLine) => {
            ran.push(dir);
            let stopped = false;
            for (const line of stdout.split('\n')) {
                if (!onLine(line)) {
                    stopped = true;
                    break;
                }
            }
            return Promise.resolve({ code: 0, stderr: '', stopped, ...rest });
        }
    };
}

/** The records of one `rg --json` stream over the file at `path`, with one match. */
function streamOf(path: string): string {
    return [BEGIN, MATCH, END].map((one) => one.replaceAll('./src/a.ts', path)).join('\n');
}

/** The events of a streamed answer, each line one JSON value, read to its end. */
async function events(response: Response): Promise<unknown[]> {
    const text = await response.text();
    return text
        .split('\n')
        .filter((line) => line !== '')
        .map((line) => JSON.parse(line) as unknown);
}

/** The one hit of a file of STREAM, as the answer carries it. */
const HIT = { line: 12, column: 5, length: 6, text: 'the needle here', at: 4 };

/** A request as the page makes it, with whatever query and headers a case wants instead. */
function request(query: string, headers: Record<string, string> = {}): Request {
    return new Request(`http://${HOST}/api/search?${query}`, {
        headers: {
            host: HOST,
            origin: `http://${HOST}`,
            'sec-fetch-site': 'same-origin',
            'x-oculus-token': TOKEN,
            ...headers
        }
    });
}

describe('the gates', () => {
    it('refuses a request without the write token', async () => {
        const response = handleSearch(
            request('q=needle', { 'x-oculus-token': 'stale' }),
            TOKEN,
            options()
        );
        expect(response.status).toBe(403);
        expect(await response.json()).toEqual({ error: 'token' });
        expect(ran).toEqual([]);
    });
});

describe('a search and a list of names, streamed', () => {
    it('answers every hit, 1200 files of one each, a file a line and then the end', async () => {
        const stdout = Array.from({ length: 1200 }, (_, at) => streamOf(`./f${String(at)}.ts`));
        const response = handleSearch(
            request('q=needle&root=hub'),
            TOKEN,
            options({ stdout: stdout.join('\n') })
        );
        const all = await events(response);
        expect([response.headers.get('content-type'), all.length, all[0], all.at(-1)]).toEqual([
            'application/x-ndjson',
            1201,
            { file: { root: 'hub', path: 'f0.ts', hits: [HIT] } },
            { done: { total: 1200, ms: 0, failed: [] } }
        ]);
    });

    it('sends a file before the root has finished, and the end after', async () => {
        let finish = (): void => undefined;
        const held = new Promise<void>((settle) => (finish = settle));
        const response = handleSearch(request('q=needle&root=hub'), TOKEN, {
            ...options(),
            run: async (_dir, _args, onLine) => {
                for (const line of STREAM.split('\n')) onLine(line);
                await held;
                return { code: 0, stderr: '', stopped: false };
            }
        });
        const reader = response.body?.getReader();
        const first = new TextDecoder().decode((await reader?.read())?.value);
        finish();
        let rest = '';
        for (let part = await reader?.read(); part?.done === false; part = await reader?.read()) {
            rest += new TextDecoder().decode(part.value);
        }
        expect([JSON.parse(first) as unknown, JSON.parse(rest) as unknown]).toEqual([
            { file: { root: 'hub', path: 'src/a.ts', hits: [HIT] } },
            { done: { total: 1, ms: 0, failed: [] } }
        ]);
    });

    it('ends the run of a search whose request is aborted', async () => {
        const gone = new AbortController();
        let heard: AbortSignal | null = null;
        const response = handleSearch(
            new Request(request('q=needle&root=hub'), { signal: gone.signal }),
            TOKEN,
            {
                ...options(),
                run: (_dir, _args, _onLine, signal) => {
                    heard = signal;
                    return new Promise((settle) =>
                        signal.addEventListener('abort', () =>
                            settle({ code: 0, stderr: '', stopped: true })
                        )
                    );
                }
            }
        );
        gone.abort();
        await response.text().catch(() => '');
        expect((heard as AbortSignal | null)?.aborted).toBe(true);
    });

    it('lists every name of a root, 1200 of them, and then the end', async () => {
        const names = Array.from({ length: 1200 }, (_, at) => `./n${String(at)}.md`);
        const response = handleSearch(
            request('list=names&root=hub'),
            TOKEN,
            options({ stdout: names.join('\n') })
        );
        const all = await events(response);
        const listed = all.flatMap(
            (one) => (one as { names?: { paths: string[] } }).names?.paths ?? []
        );
        expect([listed.length, listed[0], listed.at(-1), all.at(-1)]).toEqual([
            1200,
            'n0.md',
            'n1199.md',
            { done: { failed: [] } }
        ]);
    });
});
