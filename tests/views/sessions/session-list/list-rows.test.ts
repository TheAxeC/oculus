// Layer 3, view-support tests. The rows the Sessions view's tree walks
// (views/sessions/session-list/session-list.ts `listRows`): Sessions and Terminals are two folds at
// the top of one tree, each closed on its own, the Show older row belongs to Sessions, and
// Terminals is there only while there is a terminal.

import { describe, expect, it } from 'vitest';
import {
    LIST_FOLD,
    OLDER_ROW,
    TERMINALS_FOLD,
    groupRow,
    listRows
} from '../../../../src/lib/views/sessions/session-list/session-list.ts';

const GROUPS = [{ key: '/hub', rows: ['session:a', 'session:b'] }];
const TERMINALS = ['terminal:1', 'terminal:2'];

/** Each row as its id under its parent, for a view whose closed folds are `closed`. */
function drawn(closed: string[], terminals = TERMINALS): string[] {
    return listRows(GROUPS, terminals, (key) => !closed.includes(key), true).map(
        (row) => `${row.parent ?? ''}>${row.id}`
    );
}

const SESSIONS_ROWS = [
    `>${LIST_FOLD}`,
    `${LIST_FOLD}>${groupRow('/hub')}`,
    `${groupRow('/hub')}>session:a`,
    `${groupRow('/hub')}>session:b`,
    `${LIST_FOLD}>${OLDER_ROW}`
];
const TERMINAL_ROWS = [`>${TERMINALS_FOLD}`, ...TERMINALS.map((id) => `${TERMINALS_FOLD}>${id}`)];

describe('the rows of the Sessions view', () => {
    it.each([
        { closed: [], rows: [...SESSIONS_ROWS, ...TERMINAL_ROWS] },
        { closed: [LIST_FOLD], rows: [SESSIONS_ROWS[0], ...TERMINAL_ROWS] },
        { closed: [TERMINALS_FOLD], rows: [...SESSIONS_ROWS, TERMINAL_ROWS[0]] }
    ])('hold two folds at the top, with $closed closed', ({ closed, rows }) => {
        expect(drawn(closed)).toEqual(rows);
    });

    it('hold no Terminals fold with no terminal', () => {
        expect(drawn([], [])).toEqual(SESSIONS_ROWS);
    });
});
