// Layer 3, primitive. The layout options of a diff editor (DiffEditor.svelte): its two sides side
// by side or in one column, as the editor is told, at every width, and its gutters by the width of
// its box. Monaco draws a side by side diff in one column in a narrow box only while
// `useInlineViewWhenSpaceIsLimited` holds, which the editor turns off, and whenever `compactMode`
// holds and the diff is only insertions or only deletions, so `compactMode` is given to the inline
// layout alone. At and under TIGHT pixels the gutters narrow so the text keeps most of the box: the
// inline layout draws one column of line numbers (`compactMode`, which hides the original side's
// numbers), and either layout draws its numbers two characters wide, a narrow decorations column,
// no folding marks, no overview ruler of the diff and none of either side's editor
// (`overviewRulerLanes` 0, which Monaco draws as nothing; the diff editor does not hand that option
// to its two editors, so each is given it). Over TIGHT every one is Monaco's default again.
// Monaco turns word wrap off on the original side while the diff is inline (`wordWrapOverride2`)
// and, going back to side by side, puts back only `wordWrapOverride1`, so the original side would
// stay unwrapped beside a wrapped modified side; side by side, the original side is given
// `wordWrapOverride2` 'inherit' again, so both sides wrap as the editor's `wordWrap` says.

import type * as Monaco from 'monaco-editor';

/** The width in pixels at and under which a diff editor narrows its gutters. */
const TIGHT = 400;

/** The options of a diff editor in a layout, side by side or not, in a box tight or not. */
function layoutOptions(side: boolean, tight: boolean): Monaco.editor.IDiffEditorOptions {
    const layout = { renderSideBySide: side, compactMode: tight && !side };
    return tight
        ? {
              ...layout,
              renderOverviewRuler: false,
              lineNumbersMinChars: 2,
              lineDecorationsWidth: 4,
              folding: false
          }
        : {
              ...layout,
              renderOverviewRuler: true,
              lineNumbersMinChars: 5,
              lineDecorationsWidth: 10,
              folding: true
          };
}

/** The watch of a diff editor's box, told the layout again with `layout`. */
export type NarrowWatch = Monaco.IDisposable & { layout: (side: boolean) => void };

/**
 * Give `made` and its two editors the options of the layout `side` says and of `box`'s width, now,
 * whenever the width crosses TIGHT and whenever `layout` is told another layout.
 */
export function narrowWatch(
    box: HTMLElement,
    made: Pick<
        Monaco.editor.IStandaloneDiffEditor,
        'updateOptions' | 'getOriginalEditor' | 'getModifiedEditor'
    >,
    side: boolean
): NarrowWatch {
    let wanted = side;
    let was: { side: boolean; tight: boolean } | null = null;
    const read = (): void => {
        const tight = box.clientWidth <= TIGHT;
        if (was !== null && was.side === wanted && was.tight === tight) return;
        was = { side: wanted, tight };
        made.updateOptions(layoutOptions(wanted, tight));
        const lanes = { overviewRulerLanes: tight ? 0 : 3 };
        made.getOriginalEditor().updateOptions(
            wanted ? { ...lanes, wordWrapOverride2: 'inherit' } : lanes
        );
        made.getModifiedEditor().updateOptions(lanes);
    };
    read();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(read);
    watch?.observe(box);
    return {
        layout: (next) => {
            wanted = next;
            read();
        },
        dispose: () => watch?.disconnect()
    };
}
