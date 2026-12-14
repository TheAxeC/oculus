// Layer 3, view partial of Deposits.svelte. The one rule of what the Deposits view names a project
// by, in its list, its head row, its menus, its questions and its lines: the name the project's
// card carries (state/boards/focus.ts `labelOf`, the short name, else the title), else its id;
// and the words that name shows on hover, the full title where the name drawn is another.

import { labelOf } from '$lib/state/boards/focus';

/** What a project is named by: its id, its title and its short name. */
type Named = { id: string; title: string; short: string };

/** The name the Deposits view gives a project everywhere it names one. */
export function depositName(row: Named): string {
    return labelOf(row) || row.id;
}

/** The words a project's name shows on hover: its full title where the name is another. */
export function depositHover(row: Named): string {
    return row.title !== '' && row.title !== depositName(row) ? row.title : '';
}
