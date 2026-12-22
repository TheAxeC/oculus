// Layer 2, server. Which name a Claude session is shown under, as a rule over what its two sides
// say: the name Claude has for it, from its registry entry while it runs or from the last
// `custom-title` line of its transcript once it has ended, and the name given in Oculus, from its
// entry of the overrides file. The scan (stores/transcripts.ts) lays the name shown on each record
// by it, and the write, the hook and the end of a wait (session-names.ts) decide by it, so no two
// of them name one session differently. Nothing here reads a file.
//
// A given name is one a person gave. Claude also makes names by itself, a title for a session
// (`auto`) and a stand-in for one with no title (`derived`), and those are no given names. The
// registry marks a name read from the lines Oculus wrote in the transcript as `auto` too, so a name
// equal to the transcript's last `custom-title` is given whatever its source says.

import type { LiveEntry } from '../../../data/model/index.ts';
import type { Override } from './overrides.ts';

/** The words of `nameSource` for a name Claude made by itself. */
const MADE = ['auto', 'derived'];

/** What Claude calls a session: the name as it stands, '' for none, and that name when given. */
export type ClaudeName = { name: string; given: string | null };

/**
 * What Claude calls a session: by its registry entry (`live`) while it runs, else by the name of
 * the last `custom-title` line of its transcript (`written`, null for no such line, '' for a line
 * with an empty name, which gives none).
 */
export function claudeName(
    live: Pick<LiveEntry, 'name' | 'nameSource'> | null,
    written: string | null
): ClaudeName {
    if (live === null) return { name: written ?? '', given: written === '' ? null : written };
    const { name, nameSource } = live;
    const named = name === written || (nameSource !== '' && !MADE.includes(nameSource));
    return { name, given: name !== '' && named ? name : null };
}

/** The name an entry of the overrides file holds, and the names it replaces while it waits. */
export type HeldName = { title: string | null; replaces: string[] | null };

/** The name and the wait of one entry, each null when it holds none of that type. */
export function heldName(entry: Override | undefined): HeldName {
    const title = entry?.title;
    const replaces: unknown = entry?.replaces;
    return {
        title: typeof title === 'string' && title !== '' ? title : null,
        replaces: Array.isArray(replaces)
            ? replaces.filter((one): one is string => typeof one === 'string')
            : null
    };
}

/**
 * Where the wait of a name stands: `none` waits, Claude has the name (`taken`), Claude has not
 * taken it (`stands`), or Claude was given another one since (`overtaken`).
 */
type Wait = 'none' | 'taken' | 'stands' | 'overtaken';

/** The name in force, null when the session has only its own title, and where the wait stands. */
export type NameInForce = { shown: string | null; wait: Wait };

/**
 * The name in force. With nothing waiting it is Claude's given name, else the one Oculus holds.
 * While a name waits it is that name, until Claude has a given name that is neither it nor one it
 * replaces. A waiting name that is null is a cleared one, which Claude has taken when it has no
 * given name.
 */
export function nameInForce(claude: ClaudeName, held: HeldName): NameInForce {
    const { given, name } = claude;
    const { title, replaces } = held;
    if (replaces === null) return { shown: given ?? title, wait: 'none' };
    if (title === null ? given === null : name === title) return { shown: title, wait: 'taken' };
    if (given === null || replaces.includes(given)) return { shown: title, wait: 'stands' };
    return { shown: given, wait: 'overtaken' };
}
