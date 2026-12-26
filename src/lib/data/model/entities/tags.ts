// Layer 1, data, pure. What a tag is: the one rule every reader of a `tags` field goes through, so
// a card, a board, a filter group, a board's `match:` and a form's suggestions never disagree on
// which tags are the same. Two tags are the same when their words are equal once the spaces around
// them are taken off and the case is set aside; nothing else is folded, so `federated learning` and
// `federated-learning` are two tags. A tag of no words is none.
//
// A record shows a tag in the words it writes itself. A list over many projects (a filter group, a
// form's suggestions) shows it in the spelling most projects write (`tagSpellings`), whatever list
// it is, so one tag reads the same in every list.

/** What a tag is compared by: its words without the spaces around them and without their case. */
export function tagKey(tag: string): string {
    return tag.trim().toLowerCase();
}

/** Whether two words are one tag. */
export function sameTag(left: string, right: string): boolean {
    return tagKey(left) === tagKey(right);
}

/** The field of a record that holds its tags. */
const TAGS_FIELD = 'tags';

/**
 * Whether a schema's field holds free tags: the field `tags` with no list of its own to take its
 * words from. One with `options` or a `foreign_key:` holds the keys of that list, and a field of
 * the type `tags` under another name (`links`) holds what its name says, so neither holds tags.
 */
export function freeTags(field: {
    field: string;
    options?: readonly unknown[];
    foreign_key?: unknown;
}): boolean {
    return (
        field.field === TAGS_FIELD &&
        (field.options ?? []).length === 0 &&
        field.foreign_key === undefined
    );
}

/**
 * The tags a `tags` value holds: the texts and numbers of a list, or one text or number as one
 * tag, each trimmed and each tag once, in the place and the spelling of the first. Any other value,
 * and any other item of a list, holds none.
 */
export function tagsIn(value: unknown): string[] {
    const held = new Map<string, string>();
    for (const item of Array.isArray(value) ? (value as unknown[]) : [value]) {
        if (typeof item !== 'string' && typeof item !== 'number') continue;
        const words = String(item).trim();
        const key = tagKey(words);
        if (key !== '' && !held.has(key)) held.set(key, words);
    }
    return [...held.values()];
}

/** The alphabetical order of two spellings, by their code units where the alphabet ties them. */
function alphabetical(left: string, right: string): number {
    return left.localeCompare(right) || (left < right ? -1 : left > right ? 1 : 0);
}

/**
 * The spelling of each tag of the records whose `tags` values are `lists`, by the tag's key: the
 * one most of the records write, and between equally many the first in alphabetical order, so the
 * order the records are read in changes nothing.
 */
export function tagSpellings(lists: Iterable<unknown>): Map<string, string> {
    const counts = new Map<string, Map<string, number>>();
    for (const list of lists) {
        for (const words of tagsIn(list)) {
            const key = tagKey(words);
            const held = counts.get(key) ?? new Map<string, number>();
            held.set(words, (held.get(words) ?? 0) + 1);
            counts.set(key, held);
        }
    }
    return new Map(
        [...counts].map(([key, held]) => {
            const ranked = [...held].sort(
                (left, right) => right[1] - left[1] || alphabetical(left[0], right[0])
            );
            return [key, ranked[0][0]];
        })
    );
}

/**
 * The tags in use, each once, in alphabetical order: those of the projects whose `tags` values are
 * `projects`, in the spelling most of them write, then those only the entries write, whose `tags`
 * values are `entries`, in the first of their spellings in alphabetical order.
 */
export function tagsInUse(projects: Iterable<unknown>, entries: Iterable<unknown>): string[] {
    const spelled = tagSpellings(projects);
    const written = [...entries].flatMap(tagsIn).sort(alphabetical);
    for (const words of written) {
        const key = tagKey(words);
        if (!spelled.has(key)) spelled.set(key, words);
    }
    return [...spelled.values()].sort(alphabetical);
}
