// Layer 3, primitive support. The hover words of a tree row that is text, which nothing presses
// (ui/tree/TreeItem.svelte): its title, and for a row that says an error or a warning its label
// before it, since the row cuts the label at its own width. A row a reader types into has none.

import type { TreeItemProps } from '../item-props.ts';

/** The hover words of a row of text, or the empty text for none. */
export function rowTip({
    label,
    tone,
    title,
    field
}: Pick<TreeItemProps, 'label' | 'tone' | 'title' | 'field'>): string {
    if (field !== undefined) return '';
    const said = tone === 'error' || tone === 'warn' ? [label] : [];
    return [...said, ...(title === undefined || said[0] === title ? [] : [title])].join('\n');
}
