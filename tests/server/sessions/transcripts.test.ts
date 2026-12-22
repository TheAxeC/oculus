// Layer 2, server tests. foldFrom reads a transcript in pieces and readTurns asks it from a byte
// offset. A piece size far below the file's makes every line, and every multi-byte character, cross
// a piece boundary, which is what a file above Node's longest string does at 8 MiB. A sparse file
// of zero lines past that string length is read whole, which one buffer of the file cannot decode,
// and a limit far below it is how a line too long to decode is skipped.

import { constants } from 'node:buffer';
import {
    appendFileSync,
    closeSync,
    ftruncateSync,
    mkdirSync,
    openSync,
    readFileSync,
    writeFileSync,
    writeSync
} from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { it, scratchDir, test } from '../../fixtures/scratch.ts';
import { scanBatches } from '../../../src/lib/server/sessions/stores/transcripts.ts';
import { readerDigest } from '../../../src/lib/server/sessions/cache.ts';
import { readTurns } from '../../../src/lib/server/sessions/stores/turns.ts';
import { foldFrom } from '../../../src/lib/server/transcripts/pieces.ts';

let DIR = '';

test.beforeAll(() => {
    DIR = scratchDir('oculus-transcripts-');
});

/** One Claude record: a human question or an assistant answer holding `text`. */
function line(index: number, text: string): string {
    const at = new Date(1760000000000 + index * 1000).toISOString();
    return index % 2 === 0
        ? JSON.stringify({
              type: 'user',
              timestamp: at,
              origin: { kind: 'human' },
              message: { role: 'user', content: text }
          })
        : JSON.stringify({
              type: 'assistant',
              timestamp: at,
              message: { role: 'assistant', content: [{ type: 'text', text }] }
          });
}

/** Six records whose text holds a 3-byte and a 4-byte character, then an unfinished line. */
const TEXTS = [
    'one \u{20AC} euro',
    'two \u{1F600} face',
    'three',
    'four \u{20AC}\u{20AC}',
    'five',
    'six'
];
const WHOLE = TEXTS.map((text, index) => line(index, text)).join('\n') + '\n';
const UNFINISHED = '{"type":"user","timest';

/** The `text` of every record `foldFrom` applied, in order. */
function textsOf(records: Record<string, unknown>[]): string[] {
    return records.map((record) => {
        const message = record.message as { content: string | { text: string }[] };
        return typeof message.content === 'string' ? message.content : message.content[0].text;
    });
}

describe('foldFrom', () => {
    it.each([1, 2, 3, 5, 7, 16, 64, 100000])(
        'applies every record whole and answers the bytes of the complete lines at a piece of %i bytes',
        (piece) => {
            const path = join(DIR, `pieces-${piece}.jsonl`);
            writeFileSync(path, WHOLE + UNFINISHED);
            const records: Record<string, unknown>[] = [];
            const consumed = foldFrom(path, 0, (record) => records.push(record), piece);
            expect(textsOf(records)).toEqual(TEXTS);
            expect(consumed).toBe(Buffer.byteLength(WHOLE));
        }
    );

    it('starts the next read where the last stopped, and takes a line finished since', () => {
        const path = join(DIR, 'follow.jsonl');
        writeFileSync(path, WHOLE + UNFINISHED);
        const first = foldFrom(path, 0, () => undefined, 7);
        appendFileSync(path, line(6, 'seven').slice(UNFINISHED.length) + '\n');
        const records: Record<string, unknown>[] = [];
        const second = foldFrom(path, first, (record) => records.push(record), 7);
        expect(textsOf(records)).toEqual(['seven']);
        expect(first + second).toBe(Buffer.byteLength(WHOLE + line(6, 'seven') + '\n'));
    });

    it('skips a line longer than the limit and folds the lines on either side of it', () => {
        const path = join(DIR, 'long-line.jsonl');
        const long = line(1, 'x'.repeat(600));
        writeFileSync(path, [line(0, 'before'), long, line(2, 'after')].join('\n') + '\n');
        const records: Record<string, unknown>[] = [];
        const consumed = foldFrom(path, 0, (record) => records.push(record), 7, 300);
        expect(textsOf(records)).toEqual(['before', 'after']);
        expect(consumed).toBe(
            Buffer.byteLength([line(0, 'before'), long, line(2, 'after')].join('\n') + '\n')
        );
    });

    it(
        "reads a transcript longer than Node's longest string whole",
        { tags: ['slow'], timeout: 60000 },
        () => {
            const path = join(DIR, 'past-the-limit.jsonl');
            const first = line(0, 'first') + '\n';
            const last = line(1, 'last') + '\n';
            const hole = 1024 * 1024;
            const lines = Math.ceil(constants.MAX_STRING_LENGTH / hole) + 1;
            const handle = openSync(path, 'w');
            try {
                writeSync(handle, first);
                ftruncateSync(handle, first.length + lines * hole);
                for (let at = 1; at <= lines; at++) {
                    writeSync(handle, '\n', first.length + at * hole - 1);
                }
                writeSync(handle, last, first.length + lines * hole);
            } finally {
                closeSync(handle);
            }
            const records: Record<string, unknown>[] = [];
            const consumed = foldFrom(path, 0, (record) => records.push(record));
            expect(textsOf(records)).toEqual(['first', 'last']);
            expect(consumed).toBe(first.length + lines * hole + last.length);
        }
    );
});

describe('readTurns', () => {
    it('answers every turn and the offset of the last complete line, and the next read starts there', async () => {
        const path = join(DIR, 'turns.jsonl');
        writeFileSync(path, WHOLE + UNFINISHED);
        const first = await readTurns(path, 'claude', 0);
        expect(first.turns.map((turn) => turn.text)).toEqual(TEXTS);
        expect(first.offset).toBe(Buffer.byteLength(WHOLE));
        appendFileSync(path, line(6, 'seven').slice(UNFINISHED.length) + '\n');
        const second = await readTurns(path, 'claude', first.offset);
        expect(second.turns.map((turn) => turn.text)).toEqual(['seven']);
        expect(second.offset).toBe(Buffer.byteLength(WHOLE + line(6, 'seven') + '\n'));
    });

    /** One Claude user record at `second`, with the fields given laid over it. */
    function user(second: number, content: unknown, fields: Record<string, unknown> = {}): string {
        return JSON.stringify({
            type: 'user',
            timestamp: new Date(1760000000000 + second * 1000).toISOString(),
            entrypoint: 'cli',
            message: { role: 'user', content },
            ...fields
        });
    }

    /** One assistant record at `second` calling the tool `id`. */
    function call(second: number, id: string): string {
        return JSON.stringify({
            type: 'assistant',
            timestamp: new Date(1760000000000 + second * 1000).toISOString(),
            message: {
                role: 'assistant',
                content: [{ type: 'tool_use', id, name: 'Bash', input: { command: 'ls' } }]
            }
        });
    }

    /** One user record at `second` answering the call `id` with `content`. */
    function result(second: number, id: string, content: unknown, failed = false): string {
        return user(second, [{ type: 'tool_result', tool_use_id: id, content, is_error: failed }]);
    }

    it('reads a coordinator line and a peer line of another session as message turns, and leaves out a hand-back and a notification', async () => {
        const path = join(DIR, 'messages.jsonl');
        const peer = (from: string) => ({ isMeta: true, origin: { kind: 'peer', from } });
        writeFileSync(
            path,
            [
                user(0, 'the prompt', { origin: { kind: 'human' } }),
                user(1, 'keep going', { isMeta: true, origin: { kind: 'coordinator' } }),
                user(2, '[Subagent hand-back] done', peer('aagent1')),
                user(3, 'from the titled session', peer('session-two')),
                user(4, 'from the untitled session', peer('session-three')),
                user(5, '<task-notification>ended</task-notification>', {
                    isMeta: true,
                    origin: { kind: 'task-notification' }
                })
            ].join('\n') + '\n'
        );
        const titles: Record<string, string> = { 'session-two': 'The other session' };
        const { turns } = await readTurns(path, 'claude', 0, {
            agents: new Set(['aagent1']),
            titleOf: (id) => titles[id] ?? null
        });
        expect(turns.map(({ role, from, text }) => ({ role, from, text }))).toEqual([
            { role: 'user', from: null, text: 'the prompt' },
            { role: 'message', from: 'coordinator', text: 'keep going' },
            { role: 'message', from: 'The other session', text: 'from the titled session' },
            { role: 'message', from: 'session-three', text: 'from the untitled session' }
        ]);
    });

    it('reads the first said line of an agent read from its head as its brief, and only there', async () => {
        const path = join(DIR, 'agent-brief.jsonl');
        const head = `${user(0, 'You are the builder.')}\n`;
        writeFileSync(
            path,
            head + [call(1, 'tb'), result(2, 'tb', 'ok'), user(3, 'a later line')].join('\n') + '\n'
        );
        const whole = await readTurns(path, 'claude', 0, { agent: true });
        expect(whole.turns.map(({ role, from, text }) => ({ role, from, text }))).toEqual([
            { role: 'message', from: 'brief', text: 'You are the builder.' },
            { role: 'tool', from: null, text: '' }
        ]);
        const later = await readTurns(path, 'claude', Buffer.byteLength(head), { agent: true });
        expect(later.turns.map((turn) => turn.role)).toEqual(['tool']);
        const session = await readTurns(path, 'claude', 0);
        expect(session.turns.map((turn) => turn.role)).toEqual(['tool']);
    });

    it('keeps the whole text of each result on its tool turn, and a result of a later read in results', async () => {
        const path = join(DIR, 'results.jsonl');
        const long = 'x'.repeat(30000);
        const many = Array.from({ length: 42 }, (_, at) => `line ${String(at)} ${long}`).join('\n');
        const image = { type: 'image', source: { type: 'base64', media_type: 'image/png' } };
        const first = [
            call(1, 'tmany'),
            result(2, 'tmany', many),
            call(3, 'tfail'),
            result(4, 'tfail', 'boom', true),
            call(5, 'timage'),
            result(6, 'timage', [{ type: 'text', text: 'seen\ntwice' }, image]),
            call(7, 'tempty'),
            result(8, 'tempty', ''),
            call(9, 'ttwice'),
            result(10, 'ttwice', 'first'),
            result(11, 'ttwice', 'second'),
            call(12, 'tlate'),
            user(13, long, { origin: { kind: 'human' } })
        ];
        writeFileSync(path, first.join('\n') + '\n');
        const read = await readTurns(path, 'claude', 0);
        expect(read.turns.map((turn) => [turn.tool?.id, turn.tool?.ok, turn.tool?.result])).toEqual(
            [
                ['tmany', true, { text: many, lines: 42 }],
                ['tfail', false, { text: 'boom', lines: 1 }],
                ['timage', true, { text: 'seen\ntwice', lines: 2 }],
                ['tempty', true, { text: '', lines: 0 }],
                ['ttwice', true, { text: 'second', lines: 1 }],
                ['tlate', null, null],
                [undefined, undefined, undefined]
            ]
        );
        expect(read.turns.at(-1)?.text).toBe(long);
        appendFileSync(path, `${result(14, 'tlate', 'at last')}\n`);
        const next = await readTurns(path, 'claude', read.offset);
        expect([next.turns, next.results]).toEqual([
            [],
            { tlate: { ok: true, result: { text: 'at last', lines: 1 } } }
        ]);
    });
});

/** Transcript lines, one record to a line. */
function lines(records: Record<string, unknown>[]): string {
    return records.map((record) => JSON.stringify(record)).join('\n') + '\n';
}

/**
 * A headless session (`claude -p`), whose records carry the entrypoint `sdk-cli`: its prompt and
 * its meta record carry no origin.
 */
const HEADLESS = lines([
    {
        type: 'user',
        isMeta: true,
        entrypoint: 'sdk-cli',
        timestamp: new Date(1760000000000).toISOString(),
        cwd: '/ws/project',
        message: {
            role: 'user',
            content: '<local-command-caveat>Caveat</local-command-caveat>'
        }
    },
    {
        type: 'user',
        entrypoint: 'sdk-cli',
        timestamp: new Date(1760000001000).toISOString(),
        cwd: '/ws/project',
        message: { role: 'user', content: 'Summarise the build log' }
    },
    {
        type: 'assistant',
        entrypoint: 'sdk-cli',
        timestamp: new Date(1760000002000).toISOString(),
        message: { role: 'assistant', content: [{ type: 'text', text: 'The build passed.' }] }
    }
]);

/**
 * An interactive session, whose records carry the entrypoint `cli`: a compaction summary and a
 * command's record, neither with an origin, before the prompt a person wrote.
 */
const INTERACTIVE = lines([
    {
        type: 'user',
        isCompactSummary: true,
        entrypoint: 'cli',
        timestamp: new Date(1760000000000).toISOString(),
        cwd: '/ws/project',
        message: { role: 'user', content: 'This session is being continued from a summary.' }
    },
    {
        type: 'user',
        entrypoint: 'cli',
        timestamp: new Date(1760000001000).toISOString(),
        cwd: '/ws/project',
        message: { role: 'user', content: '<command-name>/model</command-name>' }
    },
    {
        type: 'user',
        origin: { kind: 'human' },
        entrypoint: 'cli',
        timestamp: new Date(1760000002000).toISOString(),
        cwd: '/ws/project',
        message: { role: 'user', content: 'Rename the helper' }
    },
    {
        type: 'assistant',
        entrypoint: 'cli',
        timestamp: new Date(1760000003000).toISOString(),
        message: { role: 'assistant', content: [{ type: 'text', text: 'Renamed.' }] }
    }
]);

/** One scan of a store holding `transcript`, with the cache at `cachePath`. */
function scanned(store: string, cachePath: string) {
    return scanBatches({
        stores: [store],
        codexStores: [],
        registries: [],
        cachePath,
        overridesPath: join(DIR, 'overrides.json'),
        probe: { running: () => false, starts: () => new Map() },
        windowDays: 0
    }).records;
}

describe('a headless session', () => {
    it('is listed with its prompt and the title it opens with, and its prompt is a turn', async () => {
        const store = join(DIR, 'headless-store');
        const path = join(store, 'project', 'headless.jsonl');
        mkdirSync(join(store, 'project'), { recursive: true });
        writeFileSync(path, HEADLESS);
        const [record] = scanned(store, join(DIR, 'headless-cache.json'));
        const prompts = record.turns.flatMap((one) => (one.prompt === null ? [] : [one.prompt]));
        expect([record.title, record.prompts, prompts]).toEqual([
            'Summarise the build log',
            1,
            ['Summarise the build log']
        ]);
        const { turns } = await readTurns(path, 'claude', 0);
        expect(turns.map((turn) => turn.text)).toEqual([
            'Summarise the build log',
            'The build passed.'
        ]);
    });
});

describe('an interactive session', () => {
    it('takes neither a compaction summary nor a command record for a prompt or a title', async () => {
        const store = join(DIR, 'interactive-store');
        const path = join(store, 'project', 'interactive.jsonl');
        mkdirSync(join(store, 'project'), { recursive: true });
        writeFileSync(path, INTERACTIVE);
        const [record] = scanned(store, join(DIR, 'interactive-cache.json'));
        const prompts = record.turns.flatMap((one) => (one.prompt === null ? [] : [one.prompt]));
        expect([record.title, record.prompts, prompts]).toEqual([
            'Rename the helper',
            1,
            ['Rename the helper']
        ]);
        const { turns } = await readTurns(path, 'claude', 0);
        expect(turns.map((turn) => turn.text)).toEqual(['Rename the helper', 'Renamed.']);
    });
});

describe('the sessions cache', () => {
    it('serves a record from the cache its reader wrote, and folds it again for another reader', () => {
        const store = join(DIR, 'cached-store');
        mkdirSync(join(store, 'project'), { recursive: true });
        writeFileSync(join(store, 'project', 'cached.jsonl'), HEADLESS);
        const cachePath = join(DIR, 'cached-cache.json');
        scanned(store, cachePath);
        // The cache as a reader that read another prompt left it, once under the version this
        // tree's reader wrote, the digest of its code, and once under another reader's.
        const held = JSON.parse(readFileSync(cachePath, 'utf8')) as {
            version: string;
            entries: Record<string, { acc: Record<string, unknown> }>;
        };
        expect(held.version).toBe(readerDigest());
        for (const entry of Object.values(held.entries)) entry.acc.firstPrompt = 'an older reading';
        const listed = (version: string): unknown => {
            writeFileSync(cachePath, JSON.stringify({ ...held, version }));
            return scanned(store, cachePath)[0].title;
        };
        expect([listed(held.version), listed('another reader')]).toEqual([
            'an older reading',
            'Summarise the build log'
        ]);
    });
});
