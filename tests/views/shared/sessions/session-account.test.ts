// Layer 3, view tests. The account a session ran under, where the page says it: in the hover words
// of the session's row in the Sessions view (views/sessions/session-list/session-list.ts
// `sessionRowWords`), after its agent, and as the account row of the Session group of Details
// (sections/details/detail-facts.ts), under the id. A session that names no account leaves the part
// out of its hover words and has no such row.

import { beforeAll, describe, expect, it } from 'vitest';
import type { GroupedSession } from '../../../../src/lib/data/model/index.ts';
import { sessionRowWords } from '../../../../src/lib/views/sessions/session-list/session-list.ts';
import { detailFacts } from '../../../../src/lib/views/shared/sessions/sections/details/detail-facts.ts';
import { record } from '../../../fixtures/sessions-fixture.ts';
import { installRealText } from '../real-text.ts';

beforeAll(installRealText);

const FILE = { tool: 'Edit', count: 1, last: null, edited: true, real: '' };

/** A session of three files and twelve prompts under the account `account`. */
const session = (account: string | null): GroupedSession =>
    record('s1', {
        account,
        model: 'claude-opus-5-6',
        files: ['a', 'b', 'c'].map((path) => ({ ...FILE, path })),
        prompts: 12
    });

describe('the hover words of a session row', () => {
    it('name the account after the agent', () => {
        expect(sessionRowWords(session('backup'), 'working')).toBe(
            'Claude | backup | Opus 5.6 | 3 files | 12 prompts'
        );
    });

    it('name it under what a session waits for', () => {
        const hook = { event: 'notification', kind: 'permission_prompt', message: 'May I?' };
        const waiting = { ...session('backup'), hook } as GroupedSession;
        expect(sessionRowWords(waiting, 'input')).toBe(
            'May I?\nClaude | backup | Opus 5.6 | 3 files | 12 prompts'
        );
    });

    it('leave the part out with no account', () => {
        expect(sessionRowWords(session(null), 'working')).toBe(
            'Claude | Opus 5.6 | 3 files | 12 prompts'
        );
    });
});

describe('the Session group of Details', () => {
    /** The first rows of the group, each its name, its value and its hover words. */
    const rows = (account: string | null): string[][] =>
        detailFacts({
            session: session(account),
            window: 200000,
            now: 0,
            renaming: false,
            terminal: null
        })
            .session.slice(0, 4)
            .map((one) => [one.name, one.value, one.tip]);

    it('has the account under the id', () => {
        expect(rows('backup')).toEqual([
            ['title', 's1', 's1'],
            ['id', 's1', 's1'],
            ['account', 'backup', 'backup'],
            ['folder', '/ws', '/ws']
        ]);
    });

    it('has no account row with no account', () => {
        expect(rows(null).map(([name]) => name)).toEqual(['title', 'id', 'folder', 'branch']);
    });
});
