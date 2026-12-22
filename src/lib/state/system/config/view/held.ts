// Layer 2, client state, pure. The groups of the Settings view made anew, with every part whose
// content is unchanged handed back as the object the view already draws. The view makes all of its
// rows again whenever one file, listing or setting they are made from arrives, and the page runs
// what is drawn from a row again when the row is another object: the nested lists of one family
// alone are thousands of values. So a row, a file line, a section and a group keep their object
// while they hold the same, and a list keeps its own while each of its parts does.

import { isEqual } from 'lodash-es';
import type { Group, Section } from '../groups.ts';

/** `next` with each item the held list has equal in content, by its key, as the held object. */
function heldList<T>(
    held: readonly T[],
    next: T[],
    key: (item: T) => string,
    same: (held: T, next: T) => T
): T[] {
    const by = new Map(held.map((item) => [key(item), item]));
    const items = next.map((item) => {
        const old = by.get(key(item));
        return old === undefined ? item : same(old, item);
    });
    const unchanged = held.length === items.length && items.every((item, at) => item === held[at]);
    return unchanged ? (held as T[]) : items;
}

/** The held object when the two hold the same, else the new one. */
function heldOf<T>(held: T, next: T): T {
    return isEqual(held, next) ? held : next;
}

/** A section with its unchanged rows held, or the held section when nothing of it changed. */
function heldSection(held: Section, next: Section): Section {
    const rows = heldList(held.rows, next.rows, (row) => row.id, heldOf);
    return rows === held.rows && held.title === next.title ? held : { ...next, rows };
}

/** A group with its unchanged parts held, or the held group when nothing of it changed. */
function heldGroup(held: Group, next: Group): Group {
    const lines = heldList(held.lines, next.lines, (line) => line.file, heldOf);
    const sections = heldList(held.sections, next.sections, (one) => one.id, heldSection);
    const unchanged =
        lines === held.lines &&
        sections === held.sections &&
        held.title === next.title &&
        held.about === next.about &&
        isEqual(held.said, next.said);
    return unchanged ? held : { ...next, lines, sections };
}

/** The groups made anew, each part that holds the same as the held one being the held object. */
export function heldGroups(held: Group[], next: Group[]): Group[] {
    return heldList(held, next, (group) => group.id, heldGroup);
}
