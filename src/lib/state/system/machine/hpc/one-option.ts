// Layer 2, client state, pure. One number option of a defaults file read and checked by its own
// entry of the options catalog outside the Settings view, as Live HPC's days box reads and writes
// `slurm.days`: the value in force, the entry's default where no file sets it or the value set is
// refused, and the value a typed text makes, by the rules the Settings row of the option checks it
// by (state/system/config/editors/fields.ts `numberValue`), so the two accept the same values and
// refuse the rest with the same reason.

import { catalogOf } from '../../../../data/sources/config/catalog/options.ts';
import { settingReader } from '../../../../data/sources/config/settings/reader.ts';
import { numberValue, type Committed } from '../../config/editors/fields.ts';

/**
 * The number option `key` of the defaults file `file` in force in the merged config, null before
 * the config holds its options catalog.
 */
export function numberInForce(
    config: Record<string, unknown>,
    file: string,
    key: string
): number | null {
    try {
        return settingReader(config, [], file).number(key);
    } catch {
        return null;
    }
}

/**
 * The value a typed text makes for the number option `key` of `file`, or why none is, by the
 * option's own entry; nothing for an option the catalog does not hold.
 */
export function typedNumber(
    config: Record<string, unknown>,
    file: string,
    key: string,
    input: string
): Committed {
    const catalog = catalogOf(config);
    const entries = Object.hasOwn(catalog, file) ? catalog[file] : {};
    return Object.hasOwn(entries, key) ? numberValue(entries[key], input) : { write: false };
}
