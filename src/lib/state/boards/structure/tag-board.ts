// Layer 2, client state. The board a press on a tag opens, over every project that has the tag. A
// tag is the same tag in any case (data/model/entities/tags.ts), so a tab's state names it by its
// key, which is also the tab's `id`: a press on the tag in any spelling, on any project or entry,
// is the same tab, and the spelling pressed last is its title.
//
// The ids are computed from the live portfolio each time the board is drawn, over the projects of
// every hub at every stage: a project that loses the tag leaves the board, and a tag no project has
// gives no ids. A press takes out every filter of the tab as a press on a record's total does
// (record-board.ts `pressedState`).
// Pure over the snapshot it is given, so it is read without a browser.

import { z } from 'zod';
import { tagKey, tagsIn, type Id, type Snapshot } from '../../../data/model/index.ts';
import { readAs } from '../../../data/shapes/shapes.ts';

/** The state of a tab of a tag's board, which names the tab by its `id`, the key of its tag. */
export type TagTab = {
    id: string;
    /** The key of the tag the board holds the projects of (`tagKey`). */
    tag: string;
    /** The tab's title: the tag as it was last pressed. */
    label: string;
};

/** The fields of a saved tab state of a tag's board. */
const tagTabShape = z.object({ tag: z.string(), label: z.string() });

/** The tab state of the board of the tag written `words`, and null for a tag of no words. */
export function tagTab(words: string): TagTab | null {
    const key = tagKey(words);
    return key === '' ? null : { id: key, tag: key, label: words.trim() };
}

/**
 * The tab state a tab of a tag's board holds, and null for a tab opened with none or with one that
 * does not parse (from the palette, or a saved layout), which takes no project.
 */
export function tagTabOf(state: unknown): TagTab | null {
    const held = readAs(tagTabShape, state);
    const tab = held === null ? null : tagTab(held.tag);
    if (held === null || tab === null) return null;
    return held.label.trim() === '' ? tab : { ...tab, label: held.label };
}

/** The ids of the projects that have the tag a tab names, of every hub and at every stage. */
export function tagIds(snapshot: Snapshot, tab: TagTab): Id[] {
    return Object.values(snapshot.entities.projects)
        .filter((project) => tagsIn(project.tags).some((tag) => tagKey(tag) === tab.tag))
        .map((project) => project.id);
}
