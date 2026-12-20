// Layer 2, route tests. The Live HPC Files route (G169, G1, G7) against a stand-in ssh `run`: the
// token is checked before any run, and a cluster that `slurm.resource` does not name is refused by
// the route's own lookup (`connectionFor`) before any run; every name reaches every command the
// route builds as one word in single quotes after `--`, read back from the command the stand-in
// received and split by a local `sh` exactly as the remote shell splits it, and stands nowhere
// outside a quoted word: the text outside the quoted words of each command is the same as for a
// name with nothing a shell reads, and the name stands in the quoted words as often as that name
// does; a listing of the folders of the home tree and of a folder opened by Go to folder is one
// run, whose NUL-separated names list as they are; a read is one run answered as the file's bytes;
// a write is one run with the text on its input stream, refused `changed` when the cluster's
// command says the file changed and answered with the remote's own words when it fails; every
// other operation is one run. The section's store asks for every folder it holds of both roots in
// one request and one run on Refresh, and lists a deleted folder no more. The ssh runner itself
// joins the bytes of a character its child's output splits across two chunks before it decodes
// them, met with a stand-in child process. A cluster row's menu holds no Trash, undo or Reveal in
// Finder, and its Delete asks, naming the file, whether to delete it for good.
//
// It does not run ssh, which is the stand-in's place, nor the commands on a cluster, which
// hpc-files-shell.test.ts runs in a local `sh`, nor draw the section, which the look does.

import { EventEmitter } from 'node:events';
import { execFileSync, spawn } from 'node:child_process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clusterRoot } from '../../../src/lib/data/helpers/files/address.ts';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import { Hub } from '../../../src/lib/server/core/channels.ts';
import { connectionFor } from '../../../src/lib/server/machine/hpc/clusters/connections.ts';
import {
    handleHpcFiles,
    type HpcFilesTarget
} from '../../../src/lib/server/machine/hpc/files/route.ts';
import { CHANGED_CODE } from '../../../src/lib/server/machine/hpc/files/remote.ts';
import { run, type Runner } from '../../../src/lib/server/machine/hpc/ssh.ts';
import type { ExplorerStore } from '../../../src/lib/state/sources/explorer/ops.svelte.ts';
import type { FsStore } from '../../../src/lib/state/sources/fs.svelte.ts';
import type { TreeRow } from '../../../src/lib/state/sources/fs.ts';
import { createClusterFiles } from '../../../src/lib/state/sources/fs-parts/cluster-files.svelte.ts';
import { setCatalog, t } from '../../../src/lib/state/shared/words/text.ts';
import { rowFacts, rowMenu } from '../../../src/lib/views/shared/explorer/tree/menu/row-menu.ts';
import { askedWords } from '../../../src/lib/views/shared/explorer/tree/menu/row-ops.ts';

// The child process ssh.ts starts, stood in by the row that needs one; every other use of the
// module is the real one.
vi.mock('node:child_process', async (original) => {
    const actual = await original<typeof import('node:child_process')>();
    return { ...actual, spawn: vi.fn() };
});

const loaded = loadConfig(engineDir()).config;
setCatalog(textCatalog(loaded));

const HOME = clusterRoot('fixture', '');

/** The names every command is read back with. */
const NAMES = ['a b', "it's", '-rf', '$(x)', '`x`', '*', 'a\nb'];
/** The names as the Files tree lists a folder of files only: by name. */
const BY_NAME = [...NAMES].sort((left, right) => left.localeCompare(right));

/** The route over a stand-in run that answers `answer` and records every command it is given. */
function target(answer: Awaited<ReturnType<Runner>> = { stdout: '', stderr: '', code: 0 }) {
    const runs: { remote: string; input?: string }[] = [];
    const ssh = vi.fn<Runner>((_connection, remote, _timeout, _signal, input) => {
        runs.push({ remote, ...(input === undefined ? {} : { input }) });
        return Promise.resolve(answer);
    });
    const routed: HpcFilesTarget = {
        token: 'token',
        connection: (resource) =>
            resource === 'fixture'
                ? { connection: { resource, name: 'Fixture', host: 'fixture' } }
                : { missing: `${resource} is not listed`, unlisted: true },
        ssh
    };
    return { routed, runs };
}

const request = (body: unknown, token = 'token') =>
    new Request('http://127.0.0.1:8791/api/hpc/files', {
        method: 'POST',
        headers: {
            origin: 'http://127.0.0.1:8791',
            host: '127.0.0.1:8791',
            'x-oculus-token': token
        },
        body: JSON.stringify(body)
    });

/** The single-quoted word at the start of `text`, as `quoted` writes one, or null. */
function quotedWord(text: string): string | null {
    return /^'(?:[^']|'\\'')*'/.exec(text)?.[0] ?? null;
}

/** The words a local `sh` reads from shell text, each ended by a NUL byte. */
function shellWords(text: string): string[] {
    const printed = execFileSync('sh', ['-c', `printf '%s\\0' ${text}`], { encoding: 'utf8' });
    return printed.split('\0').slice(0, -1);
}

/**
 * Single-quoted words read back by one local `sh`, in order. Each is one word of the shell, so the
 * run prints one word for each.
 */
function readQuoted(quotedWords: string[]): string[] {
    return quotedWords.length === 0 ? [] : shellWords(quotedWords.join(' '));
}

/**
 * Every word written in single quotes right after a `-- ` of a command, in order, read back by a
 * local `sh`: the operands that follow the end of a program's options.
 */
function namesAfterDashes(remote: string): string[] {
    const quotedWords: string[] = [];
    let at = remote.indexOf('-- ');
    while (at >= 0) {
        let rest = remote.slice(at + 3);
        let word = quotedWord(rest);
        while (word !== null) {
            quotedWords.push(word);
            rest = rest.slice(word.length);
            word = rest.startsWith(' ') ? quotedWord(rest.slice(1)) : null;
            if (word !== null) rest = rest.slice(1);
        }
        at = remote.indexOf('-- ', at + 3);
    }
    return readQuoted(quotedWords);
}

/**
 * A command cut into its single-quoted words, read back by a local `sh`, and the text outside
 * them, each quoted word marked there by `''`.
 */
function splitQuoted(command: string): { words: string[]; outside: string } {
    const quotedWords: string[] = [];
    let outside = '';
    let at = 0;
    while (at < command.length) {
        const word = command[at] === "'" ? quotedWord(command.slice(at)) : null;
        if (word === null) {
            outside += command[at];
            at += 1;
        } else {
            quotedWords.push(word);
            outside += "''";
            at += word.length;
        }
    }
    return { words: readQuoted(quotedWords), outside };
}

/** How many times a name stands in the quoted words of a command, read back as `sh` reads them. */
function countInside(words: string[], name: string): number {
    return words.map((word) => word.split(name).length - 1).reduce((sum, count) => sum + count, 0);
}

/** A name with nothing a shell reads, which the commands of every other name are held against. */
const PLAIN = 'plain';

/**
 * The plain name's commands cut as each name's are: what each holds outside its quoted words, and
 * how often the name stands inside them.
 */
async function plainCommands(): Promise<{ outside: string[]; inside: number[] }> {
    const split = (await commandsFor(PLAIN)).map(splitQuoted);
    return {
        outside: split.map((one) => one.outside),
        inside: split.map((one) => countInside(one.words, PLAIN))
    };
}

/**
 * The remote command of every operation of the route for one name, in one order, the terminal's
 * as the remote shell receives it once the local shell has read its line.
 */
async function commandsFor(name: string): Promise<string[]> {
    const { routed, runs } = target();
    const answers: string[] = [];
    for (const body of [
        { op: 'list', root: HOME, folders: [{ root: HOME, path: name }] },
        { op: 'read', root: HOME, path: name },
        { op: 'write', root: HOME, path: name, content: 'x\n', base: 'a'.repeat(64) },
        { op: 'write', root: HOME, path: name, content: 'x\n', create: true },
        { op: 'make', root: HOME, path: name },
        { op: 'make', root: HOME, path: name, folder: true },
        { op: 'place', root: HOME, from: name, to: `d/${name}` },
        { op: 'place', root: HOME, from: name, to: `d/${name}`, copy: true },
        { op: 'place', root: HOME, from: name, to: `d/${name}`, replace: true },
        { op: 'delete', root: HOME, paths: [name] },
        { op: 'upload', root: HOME, path: name, data: 'AAEC' },
        { op: 'upload', root: HOME, path: name, data: 'AAEC', replace: true },
        { op: 'terminal', root: HOME, path: name }
    ]) {
        answers.push(await (await handleHpcFiles(request(body), routed)).text());
    }
    const { line } = JSON.parse(answers.at(-1) ?? '{}') as { line: string };
    return [...runs.map((one) => one.remote), shellWords(line).at(-1) ?? ''];
}

describe('the Live HPC Files route', () => {
    it('refuses a request without the token and runs no ssh (G1, G169)', async () => {
        const { routed, runs } = target();
        const response = await handleHpcFiles(
            request({ op: 'read', root: HOME, path: 'a' }, ''),
            routed
        );
        expect({ status: response.status, runs }).toEqual({ status: 403, runs: [] });
    });

    it('refuses a cluster slurm.resource does not name and runs no ssh (G169)', async () => {
        const { routed, runs } = target();
        const config = { ...loaded, slurm: { ...(loaded.slurm as object), resource: ['fixture'] } };
        const sources = { hub: new Hub(), primary: null, config: () => config, accounts: () => [] };
        const found = connectionFor(sources, 'elsewhere');
        const routedFor = { ...routed, connection: (key: string) => connectionFor(sources, key) };
        const root = clusterRoot('elsewhere', '');
        const response = await handleHpcFiles(request({ op: 'read', root, path: 'a' }), routedFor);
        const body: unknown = await response.json();
        expect({ status: response.status, body, runs }).toEqual({
            status: 404,
            body: {
                ok: false,
                error: 'missing' in found ? found.missing : '',
                refused: [{ field: 'root', reason: 'cluster' }]
            },
            runs: []
        });
    });

    it.each(NAMES)(
        'passes the name %j to every command as one quoted word after --, and nowhere outside a quoted word (G7, G169)',
        { tags: ['slow'] },
        async (name) => {
            const named = await commandsFor(name);
            const split = named.map(splitQuoted);
            const plain = await plainCommands();
            const moved = `d/${name}`;
            expect({
                operands: named.map(namesAfterDashes),
                outside: split.map((one) => one.outside),
                inside: split.map((one) => countInside(one.words, name))
            }).toEqual({
                operands: [
                    [name, name],
                    [name],
                    [name],
                    [name],
                    [name, name],
                    [name, name],
                    [moved, name, moved],
                    [moved, name, moved],
                    [moved, name, moved],
                    [name],
                    [name, name],
                    [name],
                    [name]
                ],
                outside: plain.outside,
                inside: plain.inside
            });
        }
    );

    it(
        'lists the folders of the home tree and of a folder opened by Go to folder in one run, their NUL-separated names as they are, in the order the Files tree lists a folder (G169)',
        { tags: ['slow'] },
        async () => {
            const away = clusterRoot('fixture', '/scratch/x');
            const listed = (at: number) =>
                `\x1e${String(at)}\0${NAMES.map((name) => `ff 3 1700000000.5 ${name}\0`).join('')}`;
            const { routed, runs } = target({ stdout: listed(0) + listed(1), stderr: '', code: 0 });
            const response = await handleHpcFiles(
                request({
                    op: 'list',
                    root: HOME,
                    folders: [
                        { root: HOME, path: '' },
                        { root: away, path: 'jobs' }
                    ]
                }),
                routed
            );
            const body = (await response.json()) as { folders: { entries: { name: string }[] }[] };
            expect({
                runs: runs.length,
                folders: runs.map((one) => namesAfterDashes(one.remote)),
                names: body.folders.map((one) => one.entries.map((entry) => entry.name))
            }).toEqual({
                runs: 1,
                folders: [['.', '.', '/scratch/x/jobs', '/scratch/x/jobs']],
                names: [BY_NAME, BY_NAME]
            });
        }
    );

    it('refuses a list naming a folder of another cluster and runs no ssh (G169)', async () => {
        const { routed, runs } = target();
        const other = clusterRoot('elsewhere', '');
        const response = await handleHpcFiles(
            request({ op: 'list', root: HOME, folders: [{ root: other, path: '' }] }),
            routed
        );
        expect({ status: response.status, runs }).toEqual({ status: 400, runs: [] });
    });

    it('reads a file in one run as its bytes (G169)', async () => {
        const bytes = Buffer.from('caf\u00e9\n', 'utf8');
        const { routed, runs } = target({ stdout: '', stderr: '', code: 0, bytes });
        const response = await handleHpcFiles(
            request({ op: 'read', root: HOME, path: 'a.txt' }),
            routed
        );
        const text = new TextDecoder().decode(await response.arrayBuffer());
        expect({ runs: runs.length, text }).toEqual({ runs: 1, text: 'caf\u00e9\n' });
    });

    it('writes in one run with the text on the input stream, refuses a changed file, and says the remote words of a failed write (G169)', async () => {
        const base = 'a'.repeat(64);
        const body = { op: 'write', root: HOME, path: 'a.txt', content: 'typed\n', base };
        const written = target();
        const saved: unknown = await (await handleHpcFiles(request(body), written.routed)).json();
        const refused = target({ stdout: '', stderr: '', code: CHANGED_CODE });
        const answer = await handleHpcFiles(request(body), refused.routed);
        const quota = 'tee: a.txt.oculus-save: Disk quota exceeded';
        const full = target({ stdout: '', stderr: `${quota}\n`, code: 1 });
        const failed: unknown = await (await handleHpcFiles(request(body), full.routed)).json();
        expect({
            runs: written.runs.map((one) => one.input),
            saved: (saved as { ok: boolean }).ok,
            status: answer.status,
            refusal: ((await answer.json()) as { error: string }).error,
            failed
        }).toEqual({
            runs: ['typed\n'],
            saved: true,
            status: 409,
            refusal: 'changed',
            failed: { ok: false, error: quota }
        });
    });

    it('makes, renames, copies, deletes and uploads in one run each (G169)', async () => {
        const { routed, runs } = target();
        for (const body of [
            { op: 'make', root: HOME, path: 'new.txt' },
            { op: 'make', root: HOME, path: 'new', folder: true },
            { op: 'place', root: HOME, from: 'a', to: 'b' },
            { op: 'place', root: HOME, from: 'a', to: 'dir/a', copy: true },
            { op: 'delete', root: HOME, paths: ['a', 'b'] },
            { op: 'upload', root: HOME, path: 'up.bin', data: 'AAEC' }
        ]) {
            const answer: unknown = await (await handleHpcFiles(request(body), routed)).json();
            expect(answer).toEqual({ ok: true });
        }
        expect(runs.length).toBe(6);
    });
});

describe("the Files section's store", () => {
    afterEach(() => vi.unstubAllGlobals());

    it('lists every folder of both roots again in one request and one run on Refresh, and lists a deleted folder no more (G169)', async () => {
        const away = clusterRoot('fixture', '/scratch/x');
        const { routed, runs } = target();
        const lists: unknown[] = [];
        vi.stubGlobal('fetch', async (_url: string, init: { body: string }) => {
            const body = JSON.parse(init.body) as { op: string; folders?: unknown };
            if (body.op === 'list') lists.push(body.folders);
            return handleHpcFiles(request(body), routed);
        });
        const store = createClusterFiles({
            cluster: () => 'fixture',
            roots: () => [
                { key: HOME, dir: '~' },
                { key: away, dir: '/scratch/x' }
            ],
            fs: {} as FsStore,
            explorer: {} as ExplorerStore,
            tokens: { writeToken: () => 'token', renewToken: () => Promise.resolve() }
        });
        // Each wait is on the store's own signal: a read and a refresh settle once the answer of
        // the send that carries their folders is held.
        await Promise.all([
            store.fs.readListing(HOME, ''),
            store.fs.readListing(HOME, 'jobs'),
            store.fs.readListing(away, '')
        ]);
        const first = { lists: lists.length, runs: runs.length };
        lists.length = 0;
        runs.length = 0;
        await store.refresh();
        const refreshed = { lists: [...lists], runs: runs.length };
        await store.explorer.trash([{ root: HOME, path: 'jobs' }], () => Promise.resolve(true));
        // The trash lists its folder again behind it; a refresh asked now goes with that send or
        // after it, so once it settles that send is recorded.
        await store.refresh();
        lists.length = 0;
        await store.refresh();
        expect({ first, refreshed, after: lists }).toEqual({
            first: { lists: 1, runs: 1 },
            refreshed: {
                lists: [
                    [
                        { root: HOME, path: '' },
                        { root: HOME, path: 'jobs' },
                        { root: away, path: '' }
                    ]
                ],
                runs: 1
            },
            after: [
                [
                    { root: HOME, path: '' },
                    { root: away, path: '' }
                ]
            ]
        });
    });
});

describe('the ssh runner', () => {
    it('decodes a character its child splits across two chunks whole (G169)', async () => {
        const child = Object.assign(new EventEmitter(), {
            stdout: new EventEmitter(),
            stderr: new EventEmitter(),
            stdin: Object.assign(new EventEmitter(), { end: vi.fn() }),
            kill: vi.fn(),
            exitCode: null,
            signalCode: null
        });
        vi.mocked(spawn).mockReturnValueOnce(child as unknown as ReturnType<typeof spawn>);
        const answer = run({ host: 'fixture' }, 'head -c 6 -- a.txt', 1000);
        const word = Buffer.from('caf\u00e9\n', 'utf8');
        child.stdout.emit('data', word.subarray(0, 4));
        child.stdout.emit('data', word.subarray(4));
        child.emit('close', 0);
        const { stdout, code } = await answer;
        expect({ stdout, code }).toEqual({ stdout: 'caf\u00e9\n', code: 0 });
    });
});

describe("a cluster row's menu", () => {
    const row = (over: Partial<TreeRow>): TreeRow => ({
        root: HOME,
        path: 'run.sh',
        name: 'run.sh',
        kind: 'file',
        size: 0,
        depth: 1,
        open: false,
        ...over
    });
    const explorer = { clipboard: () => null, compareFile: () => null, panelOpen: () => false };
    const ids = (target: TreeRow): string[] =>
        rowMenu(rowFacts(target, [], false, explorer, new Map()), t)
            .map((one) => one.id)
            .filter((id) => id !== '');

    it('holds no Trash, undo or Reveal in Finder, and deletes for good (G169)', () => {
        expect({
            file: ids(row({})),
            folder: ids(row({ kind: 'dir', path: 'jobs', name: 'jobs' })),
            delete: rowMenu(rowFacts(row({}), [], false, explorer, new Map()), t).find(
                (one) => one.id === 'delete'
            )?.label
        }).toEqual({
            file: [
                'open-side',
                'terminal',
                'cut',
                'copy',
                'copy-path',
                'copy-relative',
                'rename',
                'delete'
            ],
            folder: [
                'new-file',
                'new-folder',
                'terminal',
                'cut',
                'copy',
                'paste',
                'upload',
                'copy-path',
                'copy-relative',
                'rename',
                'delete'
            ],
            delete: t('files.menu_delete_for_good')
        });
    });

    it('asks first, naming the file and saying it cannot be undone (G169)', () => {
        const words = askedWords(
            { kind: 'delete', name: 'run.sh', folder: false, unsaved: false, forGood: true },
            t
        );
        expect(words).toEqual({
            message: t('files.delete_for_good_question', 'run.sh'),
            detail: t('files.delete_for_good_detail'),
            confirm: t('files.delete_for_good_button'),
            forgettable: false
        });
    });
});
