// Layer 2, client state test. The order of the Sessions view's list (state/sessions/folds.ts
// `listGroups`, which lists its rows through `listedGroups` and orders its groups through
// `orderedGroups`): each session under the workspace it began in (`listedUnder`), the groups of
// the workspace's folders in the order the workspace file lists them, a group matched by a
// folder's written path or by its path with links followed; every other group after them by its
// name, then by its key, the group of no workspace last; and inside a group the sessions pinned to
// the top first, then the rest by when they started, newest first, a session with no start yet
// counting as the newest and two of one start told apart by id. A session's activity and its
// waiting for input move no row.
//
// What this does NOT cover: the names the view draws on each group and the Session view's picker,
// which lists the same groups and rows through `listedGroups` and is seen on screen.

import { describe, expect, it } from 'vitest';
import { listGroups } from '../../../src/lib/state/sessions/folds.ts';
import type { GroupedSession } from '../../../src/lib/data/model/index.ts';
import { area, record, workspace } from '../../fixtures/sessions-fixture.ts';

/** The folders of the workspace file, in its order; oculus is written through a link. */
const FOLDERS = [
    { key: 'research-hub', dir: '/u/workspace/research-hub', real: '/u/workspace/research-hub' },
    { key: 'cathedra', dir: '/u/workspace/cathedra', real: '/u/workspace/cathedra' },
    { key: 'oculus', dir: '/u/link/oculus', real: '/u/workspace/oculus' },
    { key: 'gone', dir: '/u/workspace/gone', real: '' }
];

const HOUR = 3600e3;
const NOW = Date.parse('2026-12-13T12:00:00.000Z');
/** The stamp of a moment `hours` before now. */
const ago = (hours: number): string => new Date(NOW - hours * HOUR).toISOString();

/** A session started `hours` ago, its last activity `active` hours ago. */
function session(
    id: string,
    hours: number | null,
    active: number,
    over: Partial<GroupedSession> = {}
): GroupedSession {
    const started = hours === null ? null : ago(hours);
    return record(id, { started, lastActivity: ago(active), ...over });
}

/** A workspace of the server's tree holding the sessions, each sitting in it. */
const sitting = (key: string, sessions: GroupedSession[]) =>
    workspace(
        key,
        [
            area(
                key,
                sessions.map((one) => ({ ...one, workspace: key }))
            )
        ],
        key === '' ? { name: '(unknown)' } : {}
    );

/**
 * A group of the server's tree holding the sessions, each listed under the workspace it sits in.
 */
const group = (key: string, ...sessions: GroupedSession[]) =>
    sitting(
        key,
        sessions.map((one) => ({ ...one, listedUnder: key }))
    );

const HUB = '/u/workspace/research-hub';
const OCULUS = '/u/workspace/oculus';
const WORKTREE = `${OCULUS}/.agents/worktrees/migration-step`;
const pinned = session('pinned', 24, 24);
const hourAgo = session('hour-ago', 1, 1);
const startedNow = session('now', 0, 0);

describe('the order of the Sessions list', () => {
    it.each([
        {
            input: 'three listed groups, the last listed the most recently active',
            tree: [
                group('/u/workspace/oculus', session('o', 2, 0)),
                group('/u/workspace/cathedra', session('c', 2, 1)),
                group(HUB, session('r', 2, 2))
            ],
            order: [`${HUB}: r`, '/u/workspace/cathedra: c', '/u/workspace/oculus: o']
        },
        {
            input: 'a listed folder written through a link, matched by its real path',
            tree: [
                group('/u/workspace/zeta', session('z', 1, 0)),
                group('/u/workspace/oculus', session('o', 1, 1))
            ],
            order: ['/u/workspace/oculus: o', '/u/workspace/zeta: z']
        },
        {
            input: 'groups on no list, by name then key, and the group of no workspace last',
            tree: [
                group('', session('u', 1, 0)),
                group('/u/workspace/zeta', session('z', 1, 0)),
                group('/u/b/x', session('bx', 1, 0)),
                group('/u/a/x', session('ax', 1, 0)),
                group('/u/workspace/oculus/.agents/worktrees/migration-step', session('w', 1, 0)),
                group(HUB, session('r', 1, 9))
            ],
            order: [
                `${HUB}: r`,
                '/u/workspace/oculus/.agents/worktrees/migration-step: w',
                '/u/a/x: ax',
                '/u/b/x: bx',
                '/u/workspace/zeta: z',
                ': u'
            ]
        },
        {
            input: 'a session that moved into its own worktree, listed under the checkout it began in',
            tree: [
                sitting(WORKTREE, [session('moved', 1, 0, { listedUnder: OCULUS })]),
                group(OCULUS, session('o', 2, 2))
            ],
            order: [`${OCULUS}: moved o`]
        },
        {
            input: 'a pinned session started yesterday, one an hour ago and one now',
            tree: [group(HUB, hourAgo, pinned, startedNow)],
            top: ['pinned'],
            order: [`${HUB}: pinned now hour-ago`]
        },
        {
            input: 'the session started an hour ago the most recently active',
            tree: [group(HUB, { ...hourAgo, lastActivity: ago(-0.01) }, pinned, startedNow)],
            top: ['pinned'],
            order: [`${HUB}: pinned now hour-ago`]
        },
        {
            input: 'the pinned session unpinned',
            tree: [group(HUB, hourAgo, pinned, startedNow)],
            order: [`${HUB}: now hour-ago pinned`]
        },
        {
            input: 'a session needing input started an hour ago beside one started now',
            tree: [
                group(
                    HUB,
                    session('waiting', 1, 1, {
                        live: true,
                        hook: { session: 'waiting', event: 'notification', at: ago(0) }
                    }),
                    session('now', 0, 0, { live: true })
                )
            ],
            order: [`${HUB}: now waiting`]
        },
        {
            input: 'a new session whose lines carry no stamp yet',
            tree: [
                group(
                    HUB,
                    hourAgo,
                    pinned,
                    startedNow,
                    session('fresh', null, 0, { lastActivity: null })
                )
            ],
            top: ['pinned'],
            order: [`${HUB}: pinned fresh now hour-ago`]
        },
        {
            input: 'the new session once its first stamp is read',
            tree: [group(HUB, hourAgo, pinned, startedNow, session('fresh', -0.01, -0.01))],
            top: ['pinned'],
            order: [`${HUB}: pinned fresh now hour-ago`]
        },
        {
            input: 'two sessions of one start',
            tree: [group(HUB, session('b', 1, 0), session('a', 1, 1))],
            order: [`${HUB}: a b`]
        }
    ])('orders $input', ({ tree, top = [], order }) => {
        const groups = listGroups(
            tree,
            { states: [], agents: [], query: '', active: 'any' },
            () => false,
            (row) => top.includes(row.id),
            FOLDERS,
            NOW
        );
        const drawn = groups.map((one) => `${one.key}: ${one.rows.map((row) => row.id).join(' ')}`);
        expect(drawn).toStrictEqual(order);
    });
});
