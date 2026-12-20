// Layer 1, data. The wire types of a hub's notes: one link and one tag of a note, one file or
// folder of a notes folder, and one hub's notes as GET /api/fs?notes=1 answers them. They are their
// own module because the notes folder is read by its own route and the Notes section, apart from
// the records of the portfolio.

/** One link of a note to another file of its notes folder: the file, the line and its text. */
export type NoteLinkRow = { to: string; line: number; text: string };

/** One place a note carries a tag: the tag's words and the line, counted from zero. */
type NoteTagRow = { tag: string; line: number };

/**
 * One file or folder of a hub's notes folder, by its path inside the folder: when it was written,
 * and for a note the files its links and embeds find and its tags.
 */
export type NoteEntry = {
    path: string;
    kind: 'file' | 'dir';
    modified: number;
    links?: NoteLinkRow[];
    tags?: NoteTagRow[];
};

/**
 * One hub's notes, as GET /api/fs?notes=1 answers them: the hub's key, whether it is the primary,
 * and its notes folder, the hub's `notes_dir`, by the workspace folder that holds it (`root`) and
 * its path inside that folder (`folder`), which is read (`ok`), not there yet (`none`), a link out
 * of that folder or a place no folder holds (`refused`) or unreadable (`unreadable`, with the
 * reason). The entries are in the order the Notes section lists them, each folder's together: its
 * folders by name, then its notes the order file does not name, newest first, then the ones it
 * names in its order, then its other files.
 */
export type HubNotes = {
    /** The key of the hub the notes are of. */
    hub: string;
    /** The workspace folder the notes folder lies in, by name; '' for a place no folder holds. */
    root: string;
    primary: boolean;
    folder: string;
    state: 'ok' | 'none' | 'refused' | 'unreadable';
    error: string;
    entries: NoteEntry[];
};
