// Layer 2, client state test. The groups of the Settings view made anew
// (state/system/config/view/held.ts): what holds the same stays the object the view draws, so the
// page runs nothing drawn from it again, and what changed is the new object with the new content.
// The groups are written here with the parts the compare reads.

import { describe, expect, it } from 'vitest';
import type { ConfigRow } from '../../../../src/lib/state/system/config/rows.ts';
import type { Group } from '../../../../src/lib/state/system/config/groups.ts';
import { heldGroups } from '../../../../src/lib/state/system/config/view/held.ts';

/** A row of a file as far as the compare reads it, with a nested value of its own. */
function row(id: string, value: unknown): ConfigRow {
    const made: Partial<ConfigRow> = { kind: 'config', id, file: 'a.yml', key: id, value };
    return made as ConfigRow;
}

/** Two groups made from nothing held: every object in them is new at each call. */
function made(changed: unknown = { list: [1, 2] }): Group[] {
    const line = { file: 'a.yml', title: 'A', defaults: null, description: '', local: false };
    const group = (id: string, value: unknown): Group => ({
        id,
        title: id,
        about: '',
        lines: [{ ...line }],
        said: null,
        sections: [
            { id: `${id}.one`, title: '', rows: [row(`${id}.a`, value), row(`${id}.b`, { x: 1 })] },
            { id: `${id}.two`, title: 'Two', rows: [row(`${id}.c`, 'text')] }
        ]
    });
    return [group('first', changed), group('second', { list: [1, 2] })];
}

describe('the groups of Settings made anew', () => {
    it('are the held groups when nothing changed', () => {
        const held = made();
        expect(heldGroups(held, made())).toBe(held);
    });

    it('hold every part but the changed row, its section and its group', () => {
        const held = made();
        const next = heldGroups(held, made({ list: [1, 3] }));
        expect(next).toEqual(made({ list: [1, 3] }));
        const [first, second] = next;
        expect([
            first === held[0],
            first.lines === held[0].lines,
            first.sections[0].rows[0] === held[0].sections[0].rows[0],
            first.sections[0].rows[1] === held[0].sections[0].rows[1],
            first.sections[1] === held[0].sections[1],
            second === held[1]
        ]).toEqual([false, true, false, true, true, true]);
    });

    it('follow a row added, a row gone and a new order', () => {
        const held = made();
        const next = made();
        next[0].sections[0].rows = [row('first.new', 1), row('first.b', { x: 1 })];
        next.reverse();
        const wanted = structuredClone(next);
        const got = heldGroups(held, next);
        expect(got).toEqual(wanted);
        expect(got[1].sections[0].rows[1]).toBe(held[0].sections[0].rows[1]);
    });
});
