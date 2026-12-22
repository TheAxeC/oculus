// Layer 3, view partial. What a drop on the Files tree does once the tree has decided where it
// landed: rows dragged from the tree move or copy into a folder, a move asking first, and files
// dragged in from Finder upload into it, a folder among them copied in whole (folder-walk.ts reads
// it, and the tree's line says once when entries could not be read, in VS Code's words). A folder
// of the dropped folder's name is merged into or replaced, as the reader answers VS Code's question
// (fileImportExport.ts `importResources`). The decision of where a drop lands and
// whether it moves or copies is state/sources/explorer/acts/drop.ts's; this carries it out over
// the explorer store, so a test hands in fakes, and each question is a call that answers it.

import {
    dropInto,
    dropVerdict,
    outsideVerdict,
    type DropRow
} from '$lib/state/sources/explorer/acts/drop';
import { nameOf, type RowRef } from '$lib/state/sources/fs';
import type { Confirm, ExplorerStore, Place, Placed } from '$lib/state/sources/explorer/ops.svelte';
import type { OutsideThing } from '../drag';
import { walkFolder, type FolderEntry, type Walked } from './folder-walk';
import {
    refusalLine,
    uploadLine,
    uploader,
    type AskedQuestion,
    type Upload,
    type Uploaded
} from './row-ops';

type Words = (key: string, ...args: (string | number)[]) => string;

/** The answer to the question about a folder of the dropped folder's name. */
export type FolderChoice = 'merge' | 'replace' | 'cancel';

/**
 * What a drop needs: the store's move, upload, create and move to the Trash, the tree's line, and
 * its questions.
 */
export type RowDropDeps = {
    explorer: Pick<ExplorerStore, 'drop' | 'upload' | 'create' | 'trash'>;
    /** Say a refusal or a result on the tree's line, `told` true for a whole upload. */
    say: (note: string, told?: boolean) => void;
    /** Ask a question and answer whether it was confirmed. */
    confirm: (question: AskedQuestion) => Promise<boolean>;
    /** Ask whether to merge a dropped folder into the folder of its name there, or replace it. */
    mergeOrReplace: (name: string) => Promise<FolderChoice>;
};

/** The name a folder is called in a question: its own, or its root's key for the root. */
function folderName(folder: RowRef): string {
    return folder.path === '' ? folder.root : nameOf(folder.path);
}

/** The two drops of the tree, over the calls handed in. */
export function rowDropper(deps: RowDropDeps, t: Words) {
    const asked: Confirm = (question) => deps.confirm(question);
    const uploading = uploader(deps, t);
    /** The uploads of a folder's copy, which replace a file of their name without asking. */
    const merging = uploader({ ...deps, confirm: () => Promise.resolve(true) }, t);

    /**
     * Rows dragged from the tree onto a row: a move after the question, a copy at once, and nothing
     * where the drop would put a folder into itself, a row where it already is, or onto a name
     * being typed.
     */
    async function rows(
        dragged: readonly DropRow[],
        target: DropRow,
        copy: boolean,
        typing: boolean
    ): Promise<void> {
        const verdict = dropVerdict(dragged, target, copy, typing);
        if (verdict.kind === 'nothing') return;
        if (verdict.kind === 'move') {
            const sure = await deps.confirm({
                kind: 'move',
                names: verdict.items.map((one) => nameOf(one.path)),
                into: folderName(verdict.into)
            });
            if (!sure) return;
        }
        const outcome = await deps.explorer.drop(
            verdict.items,
            verdict.into,
            verdict.kind === 'copy',
            asked
        );
        deps.say(refusalLine(outcome, t));
    }

    /** The place of `path` under `into`. */
    const below = (into: Place, path: string): Place => ({
        root: into.root,
        path: into.path === '' ? path : `${into.path}/${path}`
    });

    /**
     * Copy a walked folder into the folder `name` under `into`, made already or merged into:
     * every folder under it made, parents first, one that is there already kept, and every file
     * uploaded into its own, replacing a file of its name without a question, as Merge says it
     * does. Answers how many files landed, and each folder that could not be made and each file's
     * refusal, in that order; whether the walk left entries out is the caller's to say.
     */
    async function copyInto(into: Place, name: string, walked: Walked): Promise<Uploaded> {
        const from = walked.folders.at(0) ?? '';
        const at = (dir: string): Place => below(into, name + dir.slice(from.length));
        const refused: string[] = [];
        /** The folders that could not be made, whose files and folders are left out. */
        const lost: string[] = [];
        const under = (dir: string): boolean =>
            lost.some((one) => dir === one || dir.startsWith(`${one}/`));
        for (const dir of walked.folders.slice(1)) {
            if (under(dir)) continue;
            const parent = dir.slice(0, dir.lastIndexOf('/'));
            const made = await deps.explorer.create(at(parent), nameOf(dir), true);
            if (made.ok || made.error === 'exists') continue;
            lost.push(dir);
            refused.push(t('files.upload_refused', dir, refusalLine(made, t)));
        }
        const files = walked.files.filter((one) => !under(one.dir));
        return merging(
            files.map((one) => ({ into: at(one.dir), file: one.file })),
            refused
        );
    }

    /**
     * A folder dropped from Finder copied in whole into `into`. When a folder of its name is there
     * the question VS Code asks comes first (fileImportExport.ts `confirmMergeOrReplace`): Cancel
     * copies nothing; Merge copies into the folder there, folder by folder; Replace moves the
     * folder there to the Trash, then copies. Answers how many files landed, the refusals met, and
     * whether the walk left entries out.
     */
    async function copied(
        into: Place,
        entry: FolderEntry
    ): Promise<Uploaded & { inaccessible: boolean }> {
        const name = entry.name;
        const refusal = (outcome: Placed) => ({
            landed: 0,
            refused: [t('files.upload_refused', name, refusalLine(outcome, t))],
            inaccessible: false
        });
        const made = await deps.explorer.create(into, name, true);
        if (!made.ok && made.error !== 'exists') return refusal(made);
        if (!made.ok) {
            const choice = await deps.mergeOrReplace(name);
            if (choice === 'cancel') return refusal(made);
            if (choice === 'replace') {
                const trashed = await deps.explorer.trash([below(into, name)], asked);
                if (!trashed.ok) return refusal(trashed);
                const again = await deps.explorer.create(into, name, true);
                if (!again.ok) return refusal(again);
            }
        }
        const walked = await walkFolder(entry);
        const copy = await copyInto(into, name, walked);
        return { ...copy, inaccessible: walked.failed.length > 0 };
    }

    /**
     * Things dropped from Finder onto a row: the files upload into the folder the row stands for,
     * and each folder among them is copied there in whole, every folder under it made and every
     * file uploaded into its own; the line says how many files landed and each refusal.
     */
    async function outside(
        things: readonly OutsideThing[],
        target: DropRow,
        typing: boolean
    ): Promise<void> {
        if (typing || things.length === 0) return;
        const into = dropInto(target);
        const verdict = outsideVerdict(things);
        const files: Upload[] = verdict.upload.flatMap((at) => {
            const file = things[at]?.file ?? null;
            return file === null ? [] : [{ into, file }];
        });
        const sent = await uploading(files);
        let inaccessible = false;
        for (const at of verdict.folders) {
            const entry = things[at]?.entry ?? null;
            if (entry === null) continue;
            const copy = await copied(into, entry);
            sent.landed += copy.landed;
            sent.refused.push(...copy.refused);
            inaccessible ||= copy.inaccessible;
        }
        if (inaccessible) sent.refused.push(t('files.refused_inaccessible'));
        const said = uploadLine(sent, t);
        deps.say(said.text, said.told);
    }

    return { rows, outside };
}
