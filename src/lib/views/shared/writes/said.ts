// Layer 3, view helper. The words of the Settings view that depend on a value: a message of the
// rows module worded from the catalog and the default line of a row. Nothing here is drawn; the
// partials call these so each sentence is worded in one place, and so does every other view that
// writes a setting (Live HPC's days box), so a setting's refusal reads the same everywhere.

import { plural, t } from '$lib/state/shared/words/text';
import { oneStop, type Message } from '$lib/state/system/config/messages';
import { listShape, textShape, type ConfigRow } from '$lib/state/system/config/rows';

/** A message of the rows module worded, its values put in, ending with one full stop. */
export function said(message: Message): string {
    return oneStop(t(message.key, ...message.args));
}

/** A value as the words show it: a string as it is, a number or boolean spelled, else JSON. */
export function plainText(value: unknown): string {
    const scalar = textShape.safeParse(value);
    return scalar.success ? String(scalar.data) : JSON.stringify(value);
}

/** The line saying what a row's default is, or the empty string for a family, which has none. */
export function defaultWords(row: Pick<ConfigRow, 'control' | 'default'>): string {
    if (row.control === 'family') return '';
    const value = row.default;
    const items = listShape.safeParse(value);
    if (items.success) {
        if (items.data.length === 0) return t('workbench.settings_default_empty');
        const count = items.data.length;
        return plural('workbench.settings_default_items', count, count);
    }
    if (value === '' || value === null || value === undefined) {
        return t('workbench.settings_default_empty');
    }
    return t('workbench.settings_default', plainText(value));
}
