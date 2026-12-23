// Layer 2, server tests. A rename in Oculus only adds to Claude's session file (G183): `writeName`
// over files of the case's own in a scratch folder, each compared whole and as bytes with what it
// held at its start and exactly what the case adds after it.
//
// Nothing here reads or writes a session file of the person running the test: every path is under
// the system temporary directory, and the accounts' `projects` folders are the case's own.

import { existsSync, readFileSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    readGivenName,
    writeName,
    type NamedTranscript,
    type NameRead
} from '../../../../src/lib/server/sessions/names/transcript-name.ts';
import { it, plantFile, scratchDir } from '../../../fixtures/scratch.ts';

const ID = '0b9e7c1a-2f4d-4c55-9a51-6f1f0a3b7d20';

/** The session's file in an account's `projects` folder. */
const FILE = `-work/${ID}.jsonl`;

/** A line of a message, which holds text outside ASCII and quotes a name line. */
const MESSAGE =
    '{"type":"user","message":"caf\u00e9 \u2013 \\"custom-title\\" \u{1f600}","sessionId":"s"}\n';

/** The `custom-title` line that gives the session a name. */
function titleLine(name: string): string {
    return `{"type":"custom-title","customTitle":${JSON.stringify(name)},"sessionId":"${ID}"}\n`;
}

/** The two lines a rename adds, in their order. */
function added(name: string): string {
    const agent = `{"type":"agent-name","agentName":${JSON.stringify(name)},"sessionId":"${ID}"}\n`;
    return titleLine(name) + agent;
}

/** An account's `projects` folder of the case's own, with the session's file when it holds one. */
function account(held?: string): { store: string; path: string } {
    const store = join(scratchDir('oculus-names-'), 'projects');
    if (held !== undefined) plantFile(store, FILE, held);
    return { store, path: join(store, FILE) };
}

/** Rename the session of `path`, given the `projects` folders in `stores`. */
function rename(
    path: string,
    stores: string[],
    name: string,
    how: Partial<Pick<NamedTranscript, 'running' | 'read'>> = {}
): void {
    writeName({ id: ID, path, stores, running: false, read: null, ...how }, name);
}

/** The read a rename is decided by, as its callers make it, and none. */
const READS: [string, (path: string) => NameRead | null][] = [
    ['no read', () => null],
    ["its callers' read", (path) => readGivenName(path, null)]
];

describe("a rename adds at the end of Claude's session file and changes nothing before it", () => {
    type Row = { title: string; held: string; running: boolean; name: string; adds: string };
    const rows: Row[] = [
        {
            title: 'a running session, its file ending in a newline: the two lines',
            held: MESSAGE + MESSAGE,
            running: true,
            name: 'mine',
            adds: added('mine')
        },
        {
            title: 'a running session, its last line not finished: nothing',
            held: `${MESSAGE}{"type":"user","mess`,
            running: true,
            name: 'mine',
            adds: ''
        },
        {
            title: 'an ended session, its last line with no newline: a newline and the two lines',
            held: MESSAGE + MESSAGE.trimEnd(),
            running: false,
            name: 'mine',
            adds: `\n${added('mine')}`
        },
        {
            title: 'the last name line has the name: nothing',
            held: titleLine('other') + MESSAGE + added('mine') + MESSAGE,
            running: false,
            name: 'mine',
            adds: ''
        },
        {
            title: 'an earlier name line has the name and a later one another: the two lines',
            held: added('mine') + MESSAGE + added('other') + MESSAGE,
            running: false,
            name: 'mine',
            adds: added('mine')
        },
        {
            title: 'an empty name over a given one: the two lines with the empty name',
            held: added('mine') + MESSAGE,
            running: false,
            name: '',
            adds: added('')
        }
    ];
    for (const { title, held, running, name, adds } of rows) {
        it.for(READS)(`${title} (%s)`, ([, readOf]) => {
            const { store, path } = account(held);
            rename(path, [store], name, { running, read: readOf(path) });
            expect(readFileSync(path)).toEqual(Buffer.from(held + adds));
        });
    }

    it('writes any name as two lines of JSON that read back as the name', () => {
        const name = 'say "hi" \\ there\nna\u00efve \u2013 \u{1f600}';
        const { store, path } = account(MESSAGE);
        rename(path, [store], name);
        const bytes = readFileSync(path);
        const start = Buffer.from(MESSAGE);
        expect(bytes.subarray(0, start.length)).toEqual(start);
        const lines = bytes.subarray(start.length).toString('utf8').split('\n');
        expect(lines).toHaveLength(3);
        expect(lines[2]).toBe('');
        expect(lines.slice(0, 2).map((line) => JSON.parse(line) as unknown)).toEqual([
            { type: 'custom-title', customTitle: name, sessionId: ID },
            { type: 'agent-name', agentName: name, sessionId: ID }
        ]);
    });
});

describe("a rename touches no file but a session's own of a given account", () => {
    it("leaves a link to a session's file and the file it names", () => {
        const { store, path } = account(MESSAGE);
        const link = join(store, 'link.jsonl');
        symlinkSync(path, link);
        rename(link, [store], 'mine');
        expect(readFileSync(path)).toEqual(Buffer.from(MESSAGE));
        rename(path, [store], 'mine');
        expect(readFileSync(path)).toEqual(Buffer.from(MESSAGE + added('mine')));
    });

    it('leaves a file outside the given folders, and names it once its folder is given', () => {
        const { store, path } = account(MESSAGE);
        const other = account(MESSAGE);
        rename(path, [other.store], 'mine');
        expect(readFileSync(path)).toEqual(Buffer.from(MESSAGE));
        rename(path, [other.store, store], 'mine');
        expect(readFileSync(path)).toEqual(Buffer.from(MESSAGE + added('mine')));
        expect(readFileSync(other.path)).toEqual(Buffer.from(MESSAGE));
    });

    it('names a file under a given folder that is itself a link', () => {
        const { store, path } = account(MESSAGE);
        const link = join(scratchDir('oculus-names-'), 'projects');
        symlinkSync(store, link);
        rename(join(link, FILE), [link], 'mine');
        expect(readFileSync(path)).toEqual(Buffer.from(MESSAGE + added('mine')));
    });

    it("leaves a file alone for the name of Oculus's own usage session", () => {
        const { store, path } = account(MESSAGE);
        rename(path, [store], 'oculus-usage-gmail');
        expect(readFileSync(path)).toEqual(Buffer.from(MESSAGE));
    });

    it('makes no file at a path with none', () => {
        const { store, path } = account();
        rename(path, [store], 'mine');
        expect(existsSync(path)).toBe(false);
    });
});
