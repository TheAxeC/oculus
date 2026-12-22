// Layer 3, view partial of tree/Tree.svelte. The two things the tree waits on the reader for: the
// question a file operation asks (../../Questions.svelte draws it) and the file dialog Upload...
// opens. Each hands back a promise that settles when the reader answers; a new question cancels the
// one on screen, and a tree that goes away settles whatever it waits on as a no. The question of a
// folder dropped onto a folder of its name has three answers, Merge, Replace and Cancel, and the
// others one or two.

import { onDestroy } from 'svelte';
import type { AskedQuestion } from '../menu/row-ops';
import type { FolderChoice } from '../menu/row-drop';

/** How a question was answered: its confirm, its further answer, or Cancel. */
type Answer = 'confirm' | 'other' | 'cancel';

export type Asking = {
    /** The question on screen, or null while nothing is asked. */
    asked: () => AskedQuestion | null;
    /** Ask a question and answer whether it was confirmed. */
    ask: (question: AskedQuestion) => Promise<boolean>;
    /** Ask whether to merge a dropped folder into the folder of its name there, or replace it. */
    mergeOrReplace: (name: string) => Promise<FolderChoice>;
    /**
     * The answer to the question on screen, whether its box to stop asking was ticked, and
     * whether the answer was its further one rather than its confirm.
     */
    answered: (confirmed: boolean, forget: boolean, other?: boolean) => void;
    /** Open the file dialog and answer the files it hands over. */
    choose: () => Promise<File[]>;
    /** The files the dialog handed over. */
    chosen: (files: File[]) => void;
};

/**
 * `remember` is told each answer with the state of the box; `dialog` is the file chooser the tree
 * drew, once it is drawn.
 */
export function createAsking(
    remember: (confirmed: boolean, forget: boolean) => void,
    dialog: () => { open: () => void } | null
): Asking {
    let asking: { ask: AskedQuestion; resolve: (answer: Answer) => void } | null = $state.raw(null);
    let choosing: ((files: File[]) => void) | null = null;

    function put(question: AskedQuestion): Promise<Answer> {
        asking?.resolve('cancel');
        return new Promise((resolve) => {
            asking = { ask: question, resolve };
        });
    }

    async function ask(question: AskedQuestion): Promise<boolean> {
        return (await put(question)) === 'confirm';
    }

    async function mergeOrReplace(name: string): Promise<FolderChoice> {
        const answer = await put({ kind: 'merge', name });
        return answer === 'confirm' ? 'merge' : answer === 'other' ? 'replace' : 'cancel';
    }

    function answered(confirmed: boolean, forget: boolean, other = false): void {
        const held = asking;
        asking = null;
        remember(confirmed, forget);
        held?.resolve(other ? 'other' : confirmed ? 'confirm' : 'cancel');
    }

    function choose(): Promise<File[]> {
        choosing?.([]);
        return new Promise((resolve) => {
            choosing = resolve;
            dialog()?.open();
        });
    }

    function chosen(files: File[]): void {
        const taker = choosing;
        choosing = null;
        taker?.(files);
    }

    onDestroy(() => {
        asking?.resolve('cancel');
        choosing?.([]);
    });

    return { asked: () => asking?.ask ?? null, ask, mergeOrReplace, answered, choose, chosen };
}
