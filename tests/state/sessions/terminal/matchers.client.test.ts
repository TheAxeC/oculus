// Layer 2, client-state tests. The problem matchers an app declares, read against the output of a
// task terminal (state/sessions/terminal/pty/matchers.ts, wired by commands.svelte.ts): a pattern
// of several lines completes one problem, a looping last pattern completes one per following line,
// a background matcher forgets the problems of the round before when a new round begins, a hit that
// names a file outside the repository is dropped, and a command that names no matcher is read for
// the `file:line: error` shape. And what of the output is read: a line of any length, in however
// many parts it arrives, a colour code or a line break cut between two of them, and what a terminal
// says before the page lists it. These are the matcher rows of G77 for the problemMatchers point.
//
// The store is real; the terminals, the entities and the workspaces are stubs. What this does NOT
// cover: the server that lists the tasks and starts them (tests/server/machine/apps/tools).

import { describe, expect, it } from 'vitest';
import type {
    AppProblemMatcher,
    AppProblemPattern,
    CommandDiagnostic
} from '../../../../src/lib/data/model/index.ts';
import { createQueries } from '../../../../src/lib/state/client/queries/queries.svelte.ts';
import { stubbedCommands } from './commands-fixture.ts';
import {
    matchersFor,
    NO_LINE,
    readChunk,
    stepMatcher,
    FRESH
} from '../../../../src/lib/state/sessions/terminal/pty/matchers.ts';

const NONE: AppProblemPattern = {
    regexp: '',
    file: 0,
    location: 0,
    line: 0,
    column: 0,
    endLine: 0,
    endColumn: 0,
    severity: 0,
    code: 0,
    message: 0,
    loop: false
};

/** A matcher of an app with the patterns given. */
function matcher(
    name: string,
    patterns: Partial<AppProblemPattern>[],
    over: Partial<AppProblemMatcher> = {}
): AppProblemMatcher {
    return {
        name,
        owner: name,
        source: '',
        fileLocation: 'relative',
        patterns: patterns.map((one) => ({ ...NONE, ...one })),
        severity: 'error',
        background: null,
        ...over
    };
}

const SINGLE = matcher('single', [
    {
        regexp: '^(\\S+)\\((\\d+),(\\d+)\\): (warning|error) (\\w+): (.*)$',
        file: 1,
        line: 2,
        column: 3,
        severity: 4,
        code: 5,
        message: 6
    }
]);

const BLOCK = matcher('block', [
    { regexp: '^==> (\\S+)$', file: 1 },
    {
        regexp: '^\\s+(\\d+):(\\d+) (warning|error) (.*)$',
        line: 1,
        column: 2,
        severity: 3,
        message: 4,
        loop: true
    }
]);

const WATCH = matcher(
    'watch',
    [{ regexp: '^(\\S+):(\\d+): (.*)$', file: 1, line: 2, message: 3 }],
    {
        background: { activeOnStart: true, beginsPattern: '^compiling', endsPattern: '^done' }
    }
);

/**
 * A commands store whose terminal `t1` runs a command of the repository `/w/a` naming matchers.
 * `list` lists terminals running it in place of `t1`, and a pane reads the ones of `read`.
 */
function make(matchers: AppProblemMatcher[]) {
    let listed: unknown[] = [];
    const read = new Set(['t1']);
    const { commands, relisted } = stubbedCommands(
        () => listed,
        () => matchers,
        (id) => read.has(id)
    );
    createQueries();
    const list = (...ids: string[]): void => {
        listed = ids.map((id) => ({
            id,
            task: true,
            exit: null,
            pid: 1,
            job: { repo: '/w/a', name: 'build', source: 'app' }
        }));
        relisted();
    };
    list('t1');
    const rows = (): string[] =>
        commands
            .commandDiagnostics()
            .map(
                (one: CommandDiagnostic) =>
                    `${one.file}:${one.line}${one.column === undefined ? '' : `:${one.column}`} ${one.severity} ${one.message}`
            );
    return { commands, rows, list, read };
}

describe('the lines a matcher reads', () => {
    it('completes a problem from one line, with its file, place, severity and message', () => {
        const env = make([SINGLE]);
        env.commands.note('t1', 'src/a.ts(3,7): warning TS1: unused value\n', false);
        expect(env.rows()).toEqual(['src/a.ts:3:7 warning unused value']);
    });

    it('completes a problem from several lines, and one more for every line a looping pattern reads', () => {
        const env = make([BLOCK]);
        env.commands.note(
            't1',
            '==> src/b.ts\n  1:2 error first\n  4:5 warning second\nplain line\n',
            false
        );
        expect(env.rows()).toEqual(['src/b.ts:1:2 error first', 'src/b.ts:4:5 warning second']);
    });

    it('drops what the lines before held when a line does not match the pattern it waits for', () => {
        const run = stepMatcher(BLOCK, FRESH, '==> src/b.ts');
        const broken = stepMatcher(BLOCK, run.run, 'unrelated');
        const again = stepMatcher(BLOCK, broken.run, '  1:2 error orphan');
        expect([run.run.next, broken.run.next, again.hit]).toEqual([1, 0, null]);
    });

    it('forgets the problems of the round before when a background matcher reads the line that begins a round', () => {
        const env = make([WATCH]);
        env.commands.note('t1', 'compiling\nsrc/c.ts:1: first round\n', false);
        const first = env.rows();
        env.commands.note('t1', 'done\ncompiling\nsrc/c.ts:9: second round\n', false);
        expect([first, env.rows()]).toEqual([
            ['src/c.ts:1 error first round'],
            ['src/c.ts:9 error second round']
        ]);
    });

    it('drops a hit that names a file outside the repository, and keeps one inside it', () => {
        const env = make([WATCH]);
        env.commands.note(
            't1',
            '../other/x.ts:2: above\n/etc/passwd:1: absolute\nsrc/in.ts:4: inside\n',
            false
        );
        expect(env.rows()).toEqual(['src/in.ts:4 error inside']);
    });

    it('reads the file:line: error shape when the command names no matcher', () => {
        const env = make([]);
        env.commands.note('t1', 'src/d.ts:5:2: error: broken\n', false);
        expect(env.rows()).toEqual(['src/d.ts:5:2 error broken']);
    });

    it('reads a pattern whose expression does not compile as one that never matches', () => {
        const broken = matcher('broken', [{ regexp: '(', file: 1 }]);
        expect(stepMatcher(broken, FRESH, 'anything').hit).toBeNull();
    });
});

describe('the output that is read, however long and however it arrives', () => {
    const LONG = 'm'.repeat(20_000);

    it('finds a problem in a line of 20000 characters', () => {
        const env = make([SINGLE]);
        env.commands.note('t1', `src/a.ts(3,7): warning TS1: ${LONG}\n`, false);
        expect(env.rows()).toEqual([`src/a.ts:3:7 warning ${LONG}`]);
    });

    it('finds the problem of a line of 20000 characters that arrives in 200 pieces', () => {
        for (const [matchers, start] of [
            [[SINGLE], 'src/a.ts(3,7): warning TS1: '],
            [[], 'src/a.ts:3:7: warning: ']
        ] as const) {
            const env = make([...matchers]);
            env.commands.note('t1', start, false);
            for (let at = 0; at < 200; at += 1) env.commands.note('t1', 'm'.repeat(100), false);
            expect(env.rows()).toEqual([]);
            env.commands.note('t1', '\n', false);
            expect(env.rows()).toEqual([`src/a.ts:3:7 warning ${LONG}`]);
        }
    });

    it('finds the problem of a line whose colour code is cut between two pieces', () => {
        const env = make([]);
        env.commands.note('t1', 'src/d.ts:5:2: \u001b[3', false);
        env.commands.note('t1', '1merror\u001b[0m: broken\n', false);
        expect(env.rows()).toEqual(['src/d.ts:5:2 error broken']);
    });

    it('finds the problem of each line that names its file as a link', () => {
        const env = make([]);
        const link = (file: string): string => `\u001b]8;;file:///w/a/${file}\u001b\\${file}`;
        const line = (file: string): string =>
            `${link(file)}\u001b]8;;\u001b\\:5:2: error: broken\n`;
        env.commands.note('t1', `${line('src/d.ts')}${line('src/e.ts')}`, false);
        expect(env.rows()).toEqual(['src/d.ts:5:2 error broken', 'src/e.ts:5:2 error broken']);
    });

    it('reads a line break cut between two pieces as one', () => {
        const env = make([BLOCK]);
        env.commands.note('t1', '==> src/b.ts\r', false);
        env.commands.note('t1', '\n  1:2 error first\r\n', false);
        expect(env.rows()).toEqual(['src/b.ts:1:2 error first']);
    });

    it('ends a line at a carriage return and at a move to the first column, as a redrawn line has', () => {
        const env = make([]);
        env.commands.note('t1', 'built 1 of 2\r', false);
        env.commands.note('t1', 'built 2 of 2\u001b[2K\u001b[1G', false);
        env.commands.note('t1', 'src/d.ts:5:2: error: broken\n', false);
        expect(env.rows()).toEqual(['src/d.ts:5:2 error broken']);
    });

    it('ends a line at a move of the cursor back or to another place, and drops the move', () => {
        const moves = [
            '\b',
            '\u001b[H',
            '\u001b[4;1H',
            '\u001b[4;1f',
            '\u001b[1A',
            '\u001b[9G',
            '\u001b8'
        ];
        for (const move of moves) {
            const env = make([]);
            env.commands.note('t1', `built 1${move}src/d.ts:5:2: error: broken\n`, false);
            expect(env.rows(), JSON.stringify(move)).toEqual(['src/d.ts:5:2 error broken']);
        }
    });

    it('ends a line at a move of the cursor cut between two pieces', () => {
        const move = '\u001b[12;1H';
        for (let cut = 1; cut < move.length; cut += 1) {
            const env = make([]);
            env.commands.note('t1', `built 1${move.slice(0, cut)}`, false);
            env.commands.note('t1', `${move.slice(cut)}src/d.ts:5:2: error: broken\n`, false);
            expect(env.rows(), String(cut)).toEqual(['src/d.ts:5:2 error broken']);
        }
    });

    it('holds one drawing of a line that is drawn again without end', () => {
        for (const redraw of ['\u001b[Hbuilding', '\b\b/-', '\u001b[3Dabc', '\rbuilding']) {
            let open = NO_LINE;
            for (let at = 0; at < 1000; at += 1) open = readChunk(open, redraw).open;
            expect(open.text.length, JSON.stringify(redraw)).toBeLessThanOrEqual(redraw.length);
        }
    });

    it('finds the first problem of nine terminals that printed it before they were listed', () => {
        const env = make([]);
        const ids = Array.from({ length: 9 }, (_, at) => `n${String(at)}`);
        for (const id of ids) {
            env.read.add(id);
            env.commands.note(id, `src/${id}.ts:1:1: error: `, true);
            env.commands.note(id, 'first\n', false);
        }
        env.list('t1');
        expect(env.rows()).toEqual([]);
        env.list(...ids);
        expect(env.rows()).toEqual(ids.map((id) => `src/${id}.ts:1:1 error first`));
    });

    it('lets go of the output of an unlisted terminal that no pane reads', () => {
        const env = make([]);
        env.read.add('gone');
        env.commands.note('gone', 'src/d.ts:5:2: error: broken\n', false);
        env.read.delete('gone');
        env.list('t1');
        env.list('gone');
        expect(env.rows()).toEqual([]);
    });
});

describe('the matchers a command names', () => {
    const declaring = [
        {
            name: 'notes',
            root: '',
            contributes: { problemMatchers: [matcher('shared', [{ regexp: 'a' }])] }
        },
        {
            name: 'other',
            root: '',
            contributes: {
                problemMatchers: [
                    matcher('shared', [{ regexp: 'b' }]),
                    matcher('only', [{ regexp: 'c' }])
                ]
            }
        }
    ];

    it('are looked up in the app that runs the command first, then in the others, and a name no app declares is left out', () => {
        const found = matchersFor(['$shared', '$only', '$absent'], 'app:other', declaring);
        const first = matchersFor(['$shared'], 'app:notes', declaring);
        expect([found.map((one) => one.patterns[0].regexp), first[0].patterns[0].regexp]).toEqual([
            ['b', 'c'],
            'a'
        ]);
    });
});
