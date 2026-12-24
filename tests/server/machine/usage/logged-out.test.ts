// Layer 4, server test. A usage refresher whose Claude Code says at its start that it is not logged
// in: the screen read as such, no `/usage` sent, the session stopped and the account published
// `logged_out`, kept so while a tick reads the screen and checked again at each tick; and the
// status bar's usage word and hover over accounts some of which are logged out. A wrong state here
// would hide a refresher that is down.

import { describe, expect, it } from 'vitest';
import type { UsagePayload } from '../../../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { paneReason, watchUsageRefresh } from '../../../../src/lib/server/machine/usage/refresh.ts';
import { setCatalog } from '../../../../src/lib/state/shared/words/text.ts';
import { statusWords } from '../../../../src/lib/state/workbench/navigation/status.ts';
import { scratchDir } from '../../../fixtures/scratch.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

/** The screen Claude Code draws at its start for an account whose login expired. */
const LOGGED_OUT = [
    ' Claude Code',
    ' Haiku 5.5 | Login expired',
    ' ~/workspace/research-hub',
    '',
    '-'.repeat(40),
    '\u276f ',
    '-'.repeat(40),
    '  Not logged in | run /login'
].join('\n');

/** A screen with the prompt and no word of a login. */
const READY = [' Claude Code', ' Haiku 5.5', '', '\u276f ', '  ? for shortcuts'].join('\n');

/** The sheet `/usage` opens. */
const SHEET = [' Settings  Status  Config  Usage', '', ' Current week', ' 12% used'].join('\n');

/** An account whose Claude folder holds no file, so no figure is read from the disk. */
const ACCOUNT = {
    tool: 'claude' as const,
    dir: '/oculus-test-no-such-folder/claude',
    label: 'backup'
};

/** The open workspace: a hub that is not there. */
const WORKSPACE = { primaryDir: '/oculus-test-no-such-folder', folders: [] };

/**
 * A tmux stand-in: the screen each capture shows, and every command of the usage sessions it was
 * given. The keeper of the remote folders asks beside them which sessions there are: none.
 */
function tmux(screen: () => string): {
    sent: string[][];
    run: (args: string[]) => Promise<string>;
} {
    const sent: string[][] = [];
    return {
        sent,
        run: (args) => {
            if (args[0] !== 'list-sessions') sent.push(args);
            return Promise.resolve(args.includes('capture-pane') ? screen() : '');
        }
    };
}

/** The tmux session the commands started. */
function started(sent: string[][]): string | undefined {
    const start = sent.find((args) => args.includes('new-session')) ?? [];
    return start.at(start.indexOf('-s') + 1);
}

/** Whether one of the commands typed `/usage`. */
function typedUsage(sent: string[][]): boolean {
    return sent.some((args) => args.includes('send-keys') && args.includes('/usage'));
}

describe('a logged-out usage refresher (G170)', () => {
    it('reads "Not logged in" and "Login expired" as login_required', () => {
        expect(paneReason(LOGGED_OUT)).toBe('login_required');
        expect(paneReason(' Claude Code\n  Not logged in\n\u276f ')).toBe('login_required');
        expect(paneReason(' Haiku 5.5 | Login expired\n\u276f ')).toBe('login_required');
        expect(paneReason(READY)).toBe('refresh_failed');
    });

    it('sends no /usage, stops its session and is published logged_out', async () => {
        const fake = tmux(() => LOGGED_OUT);
        let clock = 0;
        const watcher = watchUsageRefresh({
            accounts: [ACCOUNT],
            workspace: () => WORKSPACE,
            claudeBin: 'claude',
            model: 'haiku',
            refreshMin: 60,
            stateFolder: scratchDir('oculus-logged-out-'),
            run: fake.run,
            now: () => (clock += 100),
            pause: () => Promise.resolve()
        });
        try {
            await watcher.ready;
            expect(watcher.state(ACCOUNT)).toMatchObject({
                state: 'logged_out',
                reason: 'login_required'
            });
            expect(typedUsage(fake.sent)).toBe(false);
            expect(fake.sent.at(-1)).toEqual(['kill-session', '-t', started(fake.sent)]);
        } finally {
            watcher.close();
        }
    });

    it('checks the screen again at each tick, so a later login is seen', async () => {
        let screen = LOGGED_OUT;
        let typed = false;
        const fake = tmux(() => (typed ? SHEET : screen));
        const run = (args: string[]): Promise<string> => {
            if (args.includes('/usage')) typed = true;
            return fake.run(args);
        };
        let clock = 0;
        const watcher = watchUsageRefresh({
            accounts: [ACCOUNT],
            workspace: () => WORKSPACE,
            claudeBin: 'claude',
            model: 'haiku',
            refreshMin: 60,
            stateFolder: scratchDir('oculus-logged-out-'),
            run,
            now: () => (clock += 100),
            pause: () => Promise.resolve()
        });
        try {
            await watcher.ready;
            expect(watcher.state(ACCOUNT).state).toBe('logged_out');
            screen = READY;
            await watcher.refresh('backup');
            expect(typedUsage(fake.sent)).toBe(true);
            expect(watcher.state(ACCOUNT).state).toBe('running');
        } finally {
            watcher.close();
        }
    });

    it('stays logged out while its tick reads the screen', async () => {
        const other = {
            ...ACCOUNT,
            dir: '/oculus-test-no-such-folder/uhasselt',
            label: 'uhasselt'
        };
        const fake = tmux(() => LOGGED_OUT);
        /** Set while backup's tick waits on its screen, which `show` then lets through. */
        let held: { show: () => void } | null = null;
        let reached = (): void => undefined;
        /** Resolved the moment backup's tick reads its screen and is held there. */
        const reading = new Promise<void>((done) => {
            reached = done;
        });
        let waiting = false;
        const run = (args: string[]): Promise<string> => {
            if (
                !waiting ||
                !args.includes('capture-pane') ||
                !args.includes(started(fake.sent) ?? '')
            ) {
                return fake.run(args);
            }
            waiting = false;
            return new Promise((done) => {
                held = { show: () => void fake.run(args).then(done) };
                reached();
            });
        };
        let clock = 0;
        const watcher = watchUsageRefresh({
            accounts: [ACCOUNT, other],
            workspace: () => WORKSPACE,
            claudeBin: 'claude',
            model: 'haiku',
            refreshMin: 60,
            stateFolder: scratchDir('oculus-logged-out-'),
            run,
            now: () => (clock += 100),
            pause: () => Promise.resolve()
        });
        try {
            await watcher.ready;
            waiting = true;
            const tick = watcher.refresh('backup');
            await reading;
            const words = barWords(
                usage(
                    ['backup', watcher.state(ACCOUNT).state],
                    ['uhasselt', watcher.state(other).state]
                )
            );
            expect(words.usage).toBe('logged out');
            expect(words.usageTip).toBe(
                'Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage.'
            );
            (held as { show: () => void } | null)?.show();
            await tick;
            expect(watcher.state(ACCOUNT).state).toBe('logged_out');
        } finally {
            watcher.close();
        }
    });
});

/** A usage payload of accounts by label and refresher state. */
function usage(...accounts: [string, string][]): UsagePayload {
    return {
        accounts: accounts.map(([label, state]) => ({
            label,
            windows: [],
            refresher: { state, since: '', reason: '', lastRefresh: '', renewed: false }
        })),
        builtAt: ''
    } as unknown as UsagePayload;
}

/** The status bar's words over one usage payload, every other item empty. */
function barWords(payload: UsagePayload): { usage: string; usageTip: string } {
    return statusWords('open', payload, null, null, {
        host: null,
        findings: 0,
        anyFinding: false,
        findingsSection: true,
        problems: { errors: 0, warnings: 0, infos: 0 },
        repo: null,
        choices: []
    });
}

describe('the status bar over logged-out refreshers (G170)', () => {
    it.each([
        [
            'one running, two logged out',
            usage(['gmail', 'running'], ['backup', 'logged_out'], ['uhasselt', 'logged_out']),
            'ok',
            'Usage refreshers: ok. Logged out: backup, uhasselt. Open Usage.'
        ],
        [
            'one refreshing, two logged out',
            usage(['gmail', 'refreshing'], ['backup', 'logged_out'], ['uhasselt', 'logged_out']),
            'refreshing',
            'Usage refreshers: refreshing. Logged out: backup, uhasselt. Open Usage.'
        ],
        [
            'every refresher logged out',
            usage(['backup', 'logged_out'], ['uhasselt', 'logged_out']),
            'logged out',
            'Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage.'
        ],
        [
            'one down, one logged out',
            usage(['gmail', 'down'], ['backup', 'logged_out']),
            'down',
            'Usage refreshers: down. Logged out: backup. Open Usage.'
        ]
    ])('words %s', (_name, payload, word, tip) => {
        const words = barWords(payload);
        expect(words.usage).toBe(word);
        expect(words.usageTip).toBe(tip);
    });

    it('names no logged-out account when none is', () => {
        const words = barWords(usage(['gmail', 'running']));
        expect(words.usageTip).toBe(`Usage refreshers: ${words.usage}. Open Usage.`);
    });
});
