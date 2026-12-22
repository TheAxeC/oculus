// Layer 2, server tests, and layer 3 for the find bar's count. What the terminals and the process
// table carry whole: a page that attaches is given the pane's whole history, a process row its
// whole command line, a command its name however long, the find bar the count of every match, and
// an app's stream terminal its title however long.

import { describe, expect, it } from 'vitest';
import { streamAction } from '../../../src/lib/server/machine/apps/tools/run/stream-actions.ts';
import { captureArgs } from '../../../src/lib/server/machine/pty/panes/capture.ts';
import { entryOf, ttyProcessOf } from '../../../src/lib/server/machine/processes/table.ts';
import { nameProblem } from '../../../src/lib/server/machine/runs/commands/files.ts';
import { findCount } from '../../../src/lib/views/sessions/terminal/terminal-list.ts';
import { streamTerminal } from './pty/channel-fixture.ts';

/** A command line of 1500 characters. */
const LONG = `node ${'a'.repeat(1495)}`;

describe('a terminal and a process', () => {
    it("is given the pane's whole history to an attaching page", () => {
        expect(captureArgs('s')).toEqual(['capture-pane', '-p', '-e', '-J', '-S', '-', '-t', 's']);
    });

    it('keeps a command line of 1500 characters whole', () => {
        const row = `  12   1 axel Ss  0.0  1024 Mon Dec 21 09:00:00 2026 ${LONG}`;
        expect(entryOf(row)?.command).toBe(LONG);
        expect(ttyProcessOf(`  12  12 ${LONG}`)?.command).toBe(LONG);
    });

    it('takes a command name of 120 characters', () => {
        expect(nameProblem('n'.repeat(120))).toBeNull();
    });

    it('counts every match of a find, past a thousand', () => {
        const t = (key: string, ...args: (string | number)[]) => `${key}:${args.join('/')}`;
        expect(findCount({ resultIndex: 0, resultCount: 1500 }, t)).toBe(
            'sessions.find_count:1/1500'
        );
    });

    it("replays an app's stream terminal whole past a megabyte of output", async () => {
        const { streams, id, write } = streamTerminal();
        const lines = Array.from({ length: 300000 }, (_, at) => `line ${at}\r\n`);
        for (let at = 0; at < lines.length; at += 10000)
            write(lines.slice(at, at + 10000).join(''));
        await new Promise((resolve) => setImmediate(resolve));
        const replay = streams.replay(id).toString('utf8');
        expect([replay.length, replay.slice(0, 8)]).toEqual([lines.join('').length, 'line 0\r\n']);
    });

    it("gives an app's stream terminal a title of 120 characters", () => {
        const { streams, id } = streamTerminal();
        const title = 'T'.repeat(120);
        const answer = streamAction({ action: 'rename', id, title }, { streams, glyphs: () => [] });
        expect([answer?.status, streams.list().find((one) => one.id === id)?.title]).toEqual([
            200,
            title
        ]);
    });
});
