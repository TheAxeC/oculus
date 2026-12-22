// Layer 1, data. What the two channels about files on the disk carry: the `files` channel, which
// says where a write landed, and a `source:<root>/<path>` channel, which says what one open file
// holds now.

/**
 * The payload of the `files` channel: what on the disk the file browser reads has just changed. A
 * message naming a root says a write landed somewhere under that root, so every file listing taken
 * under it may be stale. The portfolio snapshot does not say this: it is rebuilt only for a file
 * the config names, and a file written inside a project folder moves no version of it.
 *
 * `folders` names the folders of that root the writes landed in, each relative to the root and `''`
 * for the root's own top; a message without it concerns the whole root, and one whose list is empty
 * concerns nothing. A message with `bookmarks` is the reader's own bookmarks file, which lies under
 * no root and is watched on its own, and one with `workspaces` says the roots the file browser
 * serves may have changed (the open workspace file, the state file or the configuration moved);
 * both name no root, and the page reads the bookmarks or the workspaces again for them.
 */
export type FilesPayload = {
    root: string;
    folders?: string[];
    bookmarks?: boolean;
    workspaces?: boolean;
};

/**
 * What a `source:<root>/<path>` channel carries: the SHA-256 of the file's bytes as lower-case hex,
 * or null when nothing readable is there (deleted, a folder, outside every root); and whether the
 * name's root key is among the served roots.
 */
export type OpenFileMessage = { hash: string | null; served: boolean };
