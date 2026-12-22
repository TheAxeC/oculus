// Layer 3, primitive. The name a screen reader hears for a control while it carries a mark, the
// control's label followed by the mark's words, the words of the dot MarkDot.svelte draws. A marked
// tool button (ui/controls/tool-button/ToolButton.svelte) and a marked menu item, the same button
// folded into a menu (ui/menu/list/MenuList.svelte), both say it from here, so the two cannot
// differ.

import { t } from '$lib/state/shared/words/text';

/** The accessible name of a control with the words `label` marked with the words `mark`. */
export function markedName(label: string, mark: string): string {
    return t('ui.marked_name', label, mark);
}
