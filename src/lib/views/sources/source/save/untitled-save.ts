// Layer 3, view partial of Source.svelte. The first Save of an untitled text (New Text File) or of
// the copy of a dropped file: it asks which served root of the current workspace and what name to
// make the file under, makes it there, writes the draft to it and turns the tab into a tab over
// that file. The question of a copy names its file. A name with folders in it makes them, as the
// Files view's New File does; a name that leaves the root is refused. A copy whose text the reader
// left as it was dropped is written from the dropped file's own bytes, through the Files view's
// upload, so the file saved is the file dropped byte for byte, whatever its size and whether or not
// its bytes are UTF-8 text throughout.

import type { PromptRequest } from '$lib/ui/forms/prompt';
import type { ClientState } from '$lib/state/client/context';
import type { Outcome } from '$lib/state/sources/explorer/ops.svelte';
import { refusalSentence } from '$lib/state/shared/answers/answers';
import { sourceTabState } from '$lib/state/sessions/source/draft';
import { t } from '$lib/state/shared/words/text';

/** What the first Save of one untitled tab reads of the tab and calls on it. */
export type UntitledDeps = {
    id: string;
    /** The tab's title, which the name field shows as its placeholder. */
    title: () => string;
    /** Whether the tab holds the copy of a dropped file, whose question names the file. */
    copy?: boolean;
    /** The roots of the current workspace, which the question offers as a choice. */
    roots: () => { key: string }[];
    create: ClientState['explorer']['create'];
    /** The file a copy was dropped as while its text is as dropped, else null. */
    dropped: () => File | null;
    /** Write a file's bytes under a name into a folder, refusing a name that is taken. */
    upload: (into: { root: string; path: string }, name: string, body: Blob) => Promise<Outcome>;
    saveDraft: (id: string, root: string, path: string) => Promise<boolean>;
    restate: (id: string, state: unknown) => void;
    /** Show a sentence under the editor. */
    said: (words: string) => void;
    /** Show the question, or take it away with null. */
    ask: (request: PromptRequest | null) => void;
};

/**
 * The first Save of an untitled tab: asks for the root, the first one selected, and the file's
 * name under it, and acts on the answer.
 */
export function askUntitledName(deps: UntitledDeps): void {
    const roots = deps.roots();
    const first = roots.at(0);
    if (first === undefined) {
        deps.said(t('source.untitled_no_root'));
        return;
    }
    deps.ask({
        message:
            deps.copy === true ? t('source.save_copy_as', deps.title()) : t('source.untitled_save'),
        detail: t('source.untitled_where'),
        fields: [
            {
                label: t('source.untitled_root'),
                value: first.key,
                choices: roots.map((root) => ({ id: root.key, label: root.key }))
            },
            { label: t('source.untitled_name'), value: '', placeholder: deps.title() }
        ],
        verb: t('editor.save'),
        act: ([root, name]) => {
            deps.ask(null);
            void saveAs(deps, root, name.trim());
        }
    });
}

/** Whether a name leaves the root it is made under: it starts with a slash or holds `..`. */
function leavesRoot(name: string): boolean {
    return /^[\\/]/.test(name) || name.split(/[\\/]/).includes('..');
}

/** Make the file the prompt named, write the draft to it, and become a tab over it. */
async function saveAs(deps: UntitledDeps, into: string, name: string): Promise<void> {
    if (name === '') return;
    if (leavesRoot(name)) {
        deps.said(t('source.untitled_outside'));
        return;
    }
    const file = deps.dropped();
    if (file !== null) {
        await uploadDropped(deps, into, name, file);
        return;
    }
    const made = await deps.create({ root: into, path: '' }, name, false);
    if (!made.ok) {
        refused(deps, made.error);
        return;
    }
    const created = made.paths.at(0) ?? name;
    await deps.saveDraft(deps.id, into, created);
    deps.restate(deps.id, sourceTabState(into, created));
}

/** Say why the Save was refused. */
function refused(deps: UntitledDeps, error: Extract<Outcome, { ok: false }>['error']): void {
    deps.said(error === 'network' ? t('files.refused_network') : refusalSentence(error));
}

/**
 * Write the dropped file's bytes to the name the prompt gave: the folders the name holds made
 * first (one that is there already is kept), then the file uploaded into the last of them.
 */
async function uploadDropped(
    deps: UntitledDeps,
    root: string,
    name: string,
    file: File
): Promise<void> {
    const parts = name.split(/[\\/]/).filter((one) => one !== '');
    const leaf = parts.pop() ?? name;
    const folder = parts.join('/');
    if (folder !== '') {
        const made = await deps.create({ root, path: '' }, folder, true);
        if (!made.ok && made.error !== 'exists') {
            refused(deps, made.error);
            return;
        }
    }
    const written = await deps.upload({ root, path: folder }, leaf, file);
    if (!written.ok) {
        refused(deps, written.error);
        return;
    }
    const path = written.paths.at(0) ?? (folder === '' ? leaf : `${folder}/${leaf}`);
    deps.restate(deps.id, sourceTabState(root, path));
}
