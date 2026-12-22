// Layer 3, view test in a DOM. The grid a terminal is drawn in keeps its history: a program that
// writes more rows than xterm keeps by itself (1000) has its first row in the grid's buffer, and
// scrolling to the top shows it.
//
// It does not cover the drawing of the rows, since the grid is not opened in the page.
//
// @module-tag slow: the terminal writes 3000 rows.

import { expect, it, onTestFinished } from 'vitest';
import { buildGrid } from '../../../../src/lib/views/sessions/terminal/grid/grid-look.ts';

it('keeps the first of 3000 rows written, and scrolling to the top shows it', async () => {
    const { term } = await buildGrid(undefined, {}, false);
    onTestFinished(() => term.dispose());
    const rows = Array.from({ length: 3000 }, (_, at) => `row ${String(at)}`);
    await new Promise<void>((resolve) => term.write(rows.join('\r\n'), resolve));
    const { active } = term.buffer;
    const topRow = (): string => active.getLine(active.viewportY)?.translateToString(true) ?? '';
    const atEnd = topRow();
    term.scrollToTop();
    expect({ kept: active.getLine(0)?.translateToString(true), atEnd, top: topRow() }).toEqual({
        kept: 'row 0',
        atEnd: `row ${String(3000 - term.rows)}`,
        top: 'row 0'
    });
});
