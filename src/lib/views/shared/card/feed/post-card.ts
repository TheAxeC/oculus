// Layer 3, support of PostCard.svelte and of the post's page, views/feeds/post/Post.svelte. Where
// one post's source file sits in the hub and in the workspace folder that holds the hub, what
// opening it does, the state its page opens with and the file an idea became, apart from the card
// so they can be read without a rendering.

import type { LayoutStore } from '$lib/state/workbench/layout.svelte';
import { sourceTabState } from '$lib/state/sessions/source/draft';
import { hubFileName, type HubPlaceRef } from '$lib/state/shared/page/hubs';

/** A file by the workspace folder that holds it and its path inside that folder. */
type FileName = { root: string; path: string };

/** The state of the page of the post `file` of `hub`, `label` the words of its tab. */
export function postState(
    hub: string,
    file: string,
    label: string
): { hub: string; key: string; label: string } {
    return { hub, key: file, label };
}

/**
 * The numbered file among `files` that the idea `file` was renamed to by Mark posted, which keeps
 * the name after the hub's idea prefix `idea` (`linkedin_idea_prefix`), or null for a file that is
 * no idea or was not renamed. An empty prefix marks no file as an idea.
 */
export function promotedFile(file: string, files: readonly string[], idea: string): string | null {
    if (idea === '' || !file.startsWith(idea)) return null;
    const rest = file.slice(idea.length);
    return files.find((one) => /^\d+-/.test(one) && one.replace(/^\d+-/, '') === rest) ?? null;
}

/** The path of the post `file` in the hub, under the hub's LinkedIn folder `folder`. */
export function linkedinSourcePath(folder: string, file: string): string {
    return `${folder.replace(/\/$/, '')}/${file}`;
}

/**
 * The post `file` of the hub `hub` as the workspace serves it: the workspace folder that holds the
 * hub and the path inside it, the hub's path in front; null for a hub no folder holds.
 */
export function linkedinSource(
    hubs: readonly HubPlaceRef[],
    hub: string,
    folder: string,
    file: string
): FileName | null {
    return hubFileName(hubs, hub, linkedinSourcePath(folder, file));
}

/** Open a post's source file in a source tab; nothing for a post no folder holds. */
export function openLinkedinSource(layout: LayoutStore, source: FileName | null): void {
    if (source !== null) layout.openView('source', sourceTabState(source.root, source.path));
}
