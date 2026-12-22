// Layer 2, server tests. The account each session of the `sessions` payload names
// (sessions/folders.ts `sessionNamer`): by the last owner line of its transcript, else by the
// registry that holds it while it is live, else by its folder when one account alone has it, and no
// account where none of the three settles it. The scan is given the accounts as the server gives
// them (`sessionFolders`), a session longer than one read is scanned by the thread's own scanner,
// and the watcher is given an account another sign-in moves and an account the settings rename.
//
// Every account, id and address here is invented, and every folder is made under the system
// temporary directory.
//
// What this does NOT cover: Claude Code's default folder, whose account file stands in the home
// folder, since a case that wrote one would write the reader's own.

import { mkdirSync, openSync, closeSync, symlinkSync, writeFileSync, writeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import { describe, expect, vi } from 'vitest';
import type { SessionsPayload } from '../../../../src/lib/data/model/index.ts';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { watchSessions } from '../../../../src/lib/server/root/watch/sessions.ts';
import { sessionFolders } from '../../../../src/lib/server/sessions/folders.ts';
import { sessionBatches } from '../../../../src/lib/server/sessions/index.ts';
import { createScanner } from '../../../../src/lib/server/sessions/stores/changes.ts';
import { it, plantFile, plantScratch, scratchDir } from '../../../fixtures/scratch.ts';
import { meta, promptAndAnswer } from '../../sessions/transcript-fixture.ts';
import { watchOptions } from './watch-options.ts';

const MAIN = '00000000-0000-4000-8000-00000000000a';
const BACKUP = '00000000-0000-4000-8000-00000000000b';
const NOBODY = '00000000-0000-4000-8000-00000000000c';

/** One account of a case: its tool, its folder's name and its label. */
type Account = { tool: 'claude' | 'codex'; dir: string; label: string };

/** The line Claude Code writes when the account `id` runs the session. */
const owner = (id: string): string =>
    `${JSON.stringify({ type: 'session-owner', accountUuid: id })}\n`;

/** Claude Code's account file of the account `id`. */
const accountFile = (id: string): string =>
    JSON.stringify({ oauthAccount: { accountUuid: id, emailAddress: 'reader@example.org' } });

/** Write a transcript of `lines` as session `id` under the account folder `dir`. */
function transcript(dir: string, id: string, ...lines: string[]): void {
    plantFile(dir, join('projects', 'ws', `${id}.jsonl`), lines.join(''));
}

/**
 * The folders of two Claude accounts, `main` and `backup`, signed in as MAIN and as BACKUP. With
 * `shared` the second's `projects` is a link to the first's.
 */
function two(shared: boolean): { root: string; accounts: Account[] } {
    const root = plantScratch(
        'oculus-session-accounts-',
        { 'main/.claude.json': accountFile(MAIN), 'backup/.claude.json': accountFile(BACKUP) },
        ['main/projects', 'main/sessions', 'backup/sessions']
    );
    if (shared) symlinkSync(join(root, 'main/projects'), join(root, 'backup/projects'));
    else mkdirSync(join(root, 'backup/projects'));
    return {
        root,
        accounts: ['main', 'backup'].map((label) => ({
            tool: 'claude' as const,
            dir: join(root, label),
            label
        }))
    };
}

/** The payload of one scan of the accounts, every registry entry's process running. */
function payloadOf(accounts: Account[]): SessionsPayload {
    const state = scratchDir('oculus-session-accounts-state-');
    return sessionBatches({
        ...sessionFolders(accounts),
        cachePath: join(state, 'cache.json'),
        overridesPath: join(state, 'overrides.json'),
        probe: { running: () => true, starts: () => new Map() },
        codexProbe: { commands: () => [] },
        version: 'one case',
        windowDays: 0
    }).payload;
}

/** The account each session names, by the session's id. */
function named(payload: SessionsPayload): Record<string, string | null> {
    return Object.fromEntries(payload.records.map((one) => [one.id, one.account]));
}

/** A registry entry of a live session `id`. */
const registered = (id: string): string => JSON.stringify({ sessionId: id, pid: 4242 });

const NOW = Date.now();
const turns = (id: string): string => promptAndAnswer(id, NOW);

describe('the account a session ran under', () => {
    it('is named by the owner line, for two accounts whose projects are one folder', () => {
        const { root, accounts } = two(true);
        transcript(join(root, 'main'), 'of-main', owner(MAIN), turns('of-main'));
        transcript(join(root, 'main'), 'of-backup', owner(BACKUP), turns('of-backup'));
        expect(named(payloadOf(accounts))).toEqual({ 'of-main': 'main', 'of-backup': 'backup' });
    });

    it('is the one the last owner line names', () => {
        const { root, accounts } = two(false);
        const lines = [owner(MAIN), turns('moved'), owner(BACKUP), turns('moved')];
        transcript(join(root, 'main'), 'moved', ...lines);
        expect(named(payloadOf(accounts))).toEqual({ moved: 'backup' });
    });

    it('is the first in the order of the file when two accounts hold the id', () => {
        const { root, accounts } = two(true);
        writeFileSync(join(root, 'backup/.claude.json'), accountFile(MAIN));
        transcript(join(root, 'main'), 'twice', owner(MAIN), turns('twice'));
        const names = [accounts, [...accounts].reverse()].map((rows) => named(payloadOf(rows)));
        expect(names).toEqual([{ twice: 'main' }, { twice: 'backup' }]);
    });

    it('is not named for an id no account holds, nor for no id in a shared folder', () => {
        const { root, accounts } = two(true);
        transcript(join(root, 'main'), 'unknown', owner(NOBODY), turns('unknown'));
        transcript(join(root, 'main'), 'unsaid', turns('unsaid'));
        expect(named(payloadOf(accounts))).toEqual({ unknown: null, unsaid: null });
    });

    it('is not taken from the folder for an id no account holds', () => {
        const { root, accounts } = two(false);
        transcript(join(root, 'main'), 'unknown', owner(NOBODY), turns('unknown'));
        expect(named(payloadOf(accounts))).toEqual({ unknown: null });
    });

    it('is the account of the folder for no id in a folder of its own', () => {
        const { root, accounts } = two(false);
        transcript(join(root, 'main'), 'in-main', turns('in-main'));
        transcript(join(root, 'backup'), 'in-backup', turns('in-backup'));
        expect(named(payloadOf(accounts))).toEqual({ 'in-main': 'main', 'in-backup': 'backup' });
    });

    it('is the account whose registry holds the session while it is live, for no id', () => {
        const { root, accounts } = two(true);
        transcript(join(root, 'main'), 'live', turns('live'));
        transcript(join(root, 'main'), 'ended', turns('ended'));
        writeFileSync(join(root, 'backup/sessions/4242.json'), registered('live'));
        expect(named(payloadOf(accounts))).toEqual({ live: 'backup', ended: null });
    });

    it('is the account of the folder for a Codex session', () => {
        const { root, accounts } = two(false);
        const codex = ['work', 'home'].map((label) => ({
            tool: 'codex' as const,
            dir: join(root, label),
            label
        }));
        const id = '11111111-0000-4000-8000-000000000001';
        const day = join(root, 'home/sessions/2026/12/22');
        const rollout = `${meta(id, {})}\n`;
        plantFile(day, `rollout-2026-12-22T10-00-00-${id}.jsonl`, rollout);
        expect(named(payloadOf([...accounts, ...codex]))).toEqual({ [id]: 'home' });
        symlinkSync(join(root, 'home'), join(root, 'work'));
        expect(named(payloadOf([...accounts, ...codex]))).toEqual({ [id]: null });
    });

    it('reaches the page by its label, with no id and no address of an account', () => {
        const { root, accounts } = two(true);
        transcript(join(root, 'main'), 'of-main', owner(MAIN), turns('of-main'));
        transcript(join(root, 'main'), 'unknown', owner(NOBODY), turns('unknown'));
        const sent = JSON.stringify(payloadOf(accounts));
        const private_ = [MAIN, BACKUP, NOBODY, 'accountUuid', '@'];
        expect(private_.filter((one) => sent.includes(one))).toEqual([]);
    });
});

/** The text of one answer of a long transcript: 1 MiB, of the 8 MiB a scan reads at once. */
const PADDING = `${JSON.stringify({
    type: 'assistant',
    message: { role: 'assistant', content: [{ type: 'text', text: 'x'.repeat(1024 * 1024) }] }
})}\n`;

/** Write a transcript of `lines`, a number standing for so many answers of PADDING. */
function long(dir: string, id: string, lines: (string | number)[]): void {
    const path = join(dir, 'projects', 'ws', `${id}.jsonl`);
    mkdirSync(dirname(path), { recursive: true });
    const handle = openSync(path, 'w');
    try {
        for (const one of lines) {
            if (typeof one === 'string') writeSync(handle, one);
            else for (let at = 0; at < one; at += 1) writeSync(handle, PADDING);
        }
    } finally {
        closeSync(handle);
    }
}

describe('the account of a session longer than one read', () => {
    it(
        'is named once the part that was read holds it, and by the whole file at the latest',
        { tags: ['slow'], timeout: 60000 },
        async () => {
            const { root, accounts } = two(false);
            const dir = join(root, 'main');
            long(dir, 'at-the-start', [owner(BACKUP), turns('at-the-start'), 20]);
            long(dir, 'at-the-end', [owner(MAIN), turns('at-the-end'), 20, owner(BACKUP)]);
            long(dir, 'inside', [turns('inside'), 10, owner(BACKUP), 10]);
            long(dir, 'nowhere', [turns('nowhere'), 20]);
            const state = scratchDir('oculus-session-accounts-long-');
            const ask = {
                ...sessionFolders(accounts),
                cachePath: join(state, 'cache.json'),
                overridesPath: join(state, 'overrides.json'),
                windowDays: 2,
                maxSessions: 40,
                projectFolders: []
            };
            const scan = createScanner();
            const { signal } = new AbortController();
            const held: Record<string, string | null> = {};
            const scanned = (): boolean => {
                const answer = scan(ask, signal);
                for (const one of answer.records) held[one.id] = one.account;
                return answer.folding;
            };
            expect(scanned()).toBe(true);
            expect(held).toEqual({
                'at-the-start': 'backup',
                'at-the-end': 'backup',
                inside: null,
                nowhere: null
            });
            do await nextMacrotask();
            while (scanned());
            expect(held).toEqual({
                'at-the-start': 'backup',
                'at-the-end': 'backup',
                inside: 'backup',
                nowhere: 'main'
            });
        }
    );
});

describe('the accounts a sessions watcher follows', () => {
    it('are named anew when another account signs in to a folder', { tags: ['slow'] }, async () => {
        const { root, accounts } = two(true);
        transcript(join(root, 'main'), 'of-backup', owner(BACKUP), turns('of-backup'));
        transcript(join(root, 'main'), 'of-other', owner(NOBODY), turns('of-other'));
        const hub = new Hub();
        const state = scratchDir('oculus-session-accounts-watch-');
        const watcher = watchSessions(hub, {
            ...watchOptions(root, state),
            ...sessionFolders(accounts),
            debounce: 20
        });
        const names = (): Record<string, string | null> | null => {
            const latest = hub.latest('sessions');
            return latest === undefined ? null : named(latest.payload as SessionsPayload);
        };
        try {
            await vi.waitFor(
                () => expect(names()).toEqual({ 'of-backup': 'backup', 'of-other': null }),
                { timeout: 15000 }
            );
            writeFileSync(join(root, 'backup/.claude.json'), accountFile(NOBODY));
            await vi.waitFor(
                () => expect(names()).toEqual({ 'of-backup': null, 'of-other': 'backup' }),
                { timeout: 15000 }
            );
        } finally {
            watcher.close();
        }
    });

    it('are named by the label the settings give', { tags: ['slow'] }, async () => {
        const { root, accounts } = two(true);
        transcript(join(root, 'main'), 'of-backup', owner(BACKUP), turns('of-backup'));
        const hub = new Hub();
        const state = scratchDir('oculus-session-accounts-rename-');
        const started = (rows: Account[]) =>
            watchSessions(hub, { ...watchOptions(root, state), ...sessionFolders(rows) });
        const label = async (word: string): Promise<void> => {
            await vi.waitFor(
                () => {
                    const payload = hub.latest('sessions')?.payload as SessionsPayload | undefined;
                    expect(payload && named(payload)).toEqual({ 'of-backup': word });
                },
                { timeout: 15000 }
            );
        };
        const first = started(accounts);
        try {
            await label('backup');
        } finally {
            first.close();
        }
        const second = started(accounts.map((one) => ({ ...one, label: `${one.label} plan` })));
        try {
            await label('backup plan');
        } finally {
            second.close();
        }
    });
});
