// Layer 2, client state tests. The lines the Deposits view hands the Focus command center: every
// deposit with work not pushed or that the deposit check found behind its code folder, and every
// reproduction behind its deposit, read from the marks and checks of the `deposits` channel.

import { beforeAll, describe, expect, it } from 'vitest';
import { createRailBadges } from '../../../src/lib/state/workbench/rail-badges/rail-badges.svelte.ts';
import { setCatalog } from '../../../src/lib/state/shared/words/text.ts';
import type { DepositCheck, DepositMark, DepositRow } from '../../../src/lib/data/model/index.ts';
import { CATALOG, project, snapshotOf } from '../boards/board/board-fixture.ts';

const CURRENT: DepositCheck = { at: '', commit: '', deposit: { state: 'current' } };
const BEHIND: DepositCheck = {
    ...CURRENT,
    deposit: { state: 'behind', paths: [{ path: 'a.py', letter: 'M' }] }
};
const OLDER: DepositCheck = {
    ...CURRENT,
    commit: 'abc',
    reproduction: { state: 'older', commit: 'abc', count: 1, paths: [] }
};
const CLEAN: DepositMark = { tag: null, changes: 0, ahead: 0 };

/** The lines for one deposit per entry, each project's manifest naming the commit `held`. */
function linesOf(
    checks: Record<string, DepositCheck>,
    marks: Record<string, DepositMark>,
    held = 'abc'
): { key: string; label: string; items: string[] }[] {
    const ids = Object.keys(checks);
    const portfolio = snapshotOf(
        ids.map((id) => project(id, { reproduced: { status: 'yes', commit: held } }))
    );
    const none = {} as never;
    const entities = { portfolio: () => portfolio, deposits: () => ({ checks, marks }) } as never;
    const badges = createRailBadges(entities, none, none, none, none, none, none);
    const rows = ids.map((id) => ({ id }) as DepositRow);
    return badges
        .depositLines(rows, (row) => row.id)
        .map((line) => ({
            key: line.key,
            label: line.label,
            items: (line.items ?? []).map((item) => item.label)
        }));
}

describe("the Deposits view's lines on Focus", () => {
    beforeAll(() => setCatalog(CATALOG));

    it('name a deposit the check found behind that has nothing to commit or push', () => {
        expect(linesOf({ one: BEHIND, two: CURRENT }, { one: CLEAN, two: CLEAN })).toEqual([
            { key: 'one', label: 'one: 1 file differs from the deposit', items: [] }
        ]);
    });

    it('name a deposit found behind before its mark arrives', () => {
        expect(linesOf({ one: BEHIND }, {}).map((line) => line.key)).toEqual(['one']);
    });

    it('gather the deposits and the reproductions behind on a line each', () => {
        const lines = linesOf(
            { one: { ...OLDER, deposit: BEHIND.deposit }, two: OLDER },
            { one: CLEAN, two: { tag: 'unpushed', changes: 0, ahead: 2 } }
        );
        expect(lines.map((line) => [line.key, line.label, line.items.length])).toEqual([
            ['all', '2 deposits with work not pushed', 2],
            ['reproductions', '2 reproductions behind their deposit', 2]
        ]);
    });

    it('draw no reproduction once the manifest names another commit', () => {
        expect(linesOf({ one: OLDER }, { one: CLEAN }, 'def')).toEqual([]);
    });
});
