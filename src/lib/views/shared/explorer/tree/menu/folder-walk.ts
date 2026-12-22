// Layer 3, view partial. The walk of a folder dropped from Finder onto the Files tree, through the
// browser's file system entries (`webkitGetAsEntry` at the drop, then each folder's reader), which
// Chrome and the app both give: every folder under it, parents first, and every file with the
// folder it is in, each path starting at the dropped folder's own name. A folder's reader hands its
// entries over a batch at a time and ends with an empty batch, so each folder is read until then.
// A file or a folder that cannot be read is listed with its path and the walk goes on with the
// rest. row-drop.ts makes the folders, uploads the files and names what was left out.

/**
 * As much of a browser file system entry as the walk reads: its name, whether it is a file or a
 * folder, a file's read and a folder's reader.
 */
export type FolderEntry = {
    name: string;
    isFile: boolean;
    isDirectory: boolean;
    file?: (ok: (file: File) => void, failed?: (error: unknown) => void) => void;
    createReader?: () => {
        readEntries: (
            ok: (entries: FolderEntry[]) => void,
            failed?: (error: unknown) => void
        ) => void;
    };
};

/**
 * An entry the walk could not read: its path from the dropped folder, and whether it is a folder.
 */
type Unread = { path: string; folder: boolean };

/**
 * What a walk finds: the folders, parents first, the files with the folder each is in, and the
 * entries it could not read, a folder among them listed with the entries it did read.
 */
export type Walked = { folders: string[]; files: { dir: string; file: File }[]; failed: Unread[] };

/** The file an entry holds. */
function fileOf(entry: FolderEntry): Promise<File> {
    return new Promise((resolve, reject) => {
        if (entry.file === undefined) reject(new Error('no file'));
        else entry.file(resolve, reject);
    });
}

/**
 * Every entry a folder holds, read batch after batch until the reader hands over none, and whether
 * the reader failed before the end.
 */
async function entriesOf(entry: FolderEntry): Promise<{ entries: FolderEntry[]; whole: boolean }> {
    const reader = entry.createReader?.();
    const entries: FolderEntry[] = [];
    if (reader === undefined) return { entries, whole: false };
    for (;;) {
        try {
            const batch = await new Promise<FolderEntry[]>((resolve, reject) =>
                reader.readEntries(resolve, reject)
            );
            if (batch.length === 0) return { entries, whole: true };
            entries.push(...batch);
        } catch {
            return { entries, whole: false };
        }
    }
}

/**
 * The folders and files under a dropped folder, the folder itself first. An entry that cannot be
 * read is listed in `failed` and the walk goes on with the rest.
 */
export async function walkFolder(entry: FolderEntry): Promise<Walked> {
    const walked: Walked = { folders: [], files: [], failed: [] };
    const walk = async (folder: FolderEntry, dir: string): Promise<void> => {
        walked.folders.push(dir);
        const below: { entry: FolderEntry; dir: string }[] = [];
        const { entries, whole } = await entriesOf(folder);
        if (!whole) walked.failed.push({ path: dir, folder: true });
        for (const one of entries) {
            const path = `${dir}/${one.name}`;
            if (one.isDirectory) below.push({ entry: one, dir: path });
            if (!one.isFile) continue;
            try {
                walked.files.push({ dir, file: await fileOf(one) });
            } catch {
                walked.failed.push({ path, folder: false });
            }
        }
        for (const next of below) await walk(next.entry, next.dir);
    };
    await walk(entry, entry.name);
    return walked;
}
