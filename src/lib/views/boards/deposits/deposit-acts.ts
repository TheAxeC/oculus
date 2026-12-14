// Layer 3, view partial of Deposits.svelte. What a pick of a deposit row's right-click or `...`
// menu does (DepositList.svelte draws the menus): a shell in the code folder, Reveal in Finder of
// the code folder, Add Command... over the project folder, Close Repository and Close Other
// Repositories, which the view answers; Update GitHub Details and Publish to GitHub behind their
// questions; Add Remote... through its form; and Set HEAD as Reproduced Commit, which reads the
// whole message of the commit the mirror is on and opens the dialog of reproduced-prompt.ts
// beside it, the dialog Set as Reproduced Commit on a commit of the Graph opens too. Every write
// goes through the Source Control store on the deposit's mirror, which the view routes as the
// deposit (state/system/deposit.svelte.ts `depositRoute`).

import type { PromptRequest } from '$lib/ui/forms/prompt';
import type { RepositoriesStore } from '$lib/state/sources/repositories/repositories.svelte';
import type { GitState } from '$lib/state/client/selectors.svelte';
import type { DepositRow } from '$lib/state/system/deposit.svelte';
import { t } from '$lib/state/shared/words/text';
import { repoPick } from '$lib/views/shared/changes/refs/repo-menu';
import { depositName } from './deposit-names';
import { headCommit, reproducedPrompt } from './reproduced-prompt';

/** A commit as the dialog of Set as Reproduced Commit names it. */
type Named = { hash: string; short: string; message: string };

/** What the picks need from the view. */
type Host = {
    repositories: Pick<RepositoriesStore, 'write' | 'shellIn' | 'busy' | 'say'>;
    ask: (message: string, detail: string, act: () => void) => void;
    prompt: (request: PromptRequest | null) => void;
    /** Reveal a folder in Finder, saying a refusal over the list. */
    reveal: (path: string) => void;
    /** Open the form of a new command of the project folder of a row. */
    addCommand: (row: DepositRow) => void;
    close: (id: string) => void;
    closeOthers: (id: string) => void;
    /** The mirror's state, or null before it is read. */
    mirrorFor: (mirror: string) => GitState | null;
    /** The note the project's reproduced commit carries, or the empty text. */
    noteOf: (id: string) => string;
};

type DepositActs = {
    /** One pick of a row's right-click or `...` menu, by its id. */
    picked: (row: DepositRow, pick: string) => void;
    /** Set as Reproduced Commit on `commit` of the deposit of `row`: the dialog, then the write. */
    reproduce: (row: DepositRow, commit: Named) => void;
};

export function depositActs(host: Host): DepositActs {
    const { repositories, ask, prompt } = host;

    /** A write the view's dialog confirmed, on the deposit of `row`. */
    function confirmed(row: DepositRow, action: string): void {
        void repositories.write(row.mirror, action, {}, true);
    }

    function reproduce(row: DepositRow, commit: Named): void {
        prompt(
            reproducedPrompt(depositName(row), commit, host.noteOf(row.id), (fields) => {
                prompt(null);
                void repositories.write(row.mirror, 'setReproduced', fields);
            })
        );
    }

    /** The presses of Set HEAD as Reproduced Commit; only the latest one's read opens a dialog. */
    let headAsked = 0;

    /**
     * Set HEAD as Reproduced Commit on the row `row`: the dialog on the commit its mirror is on,
     * whose whole message is read first; a read that fails is said on the message line. A read a
     * later press overtook opens nothing, and nor does one that answers while a write runs on the
     * deposit.
     */
    async function reproduceHead(row: DepositRow): Promise<void> {
        const head = host.mirrorFor(row.mirror)?.log.at(0);
        if (head === undefined) return;
        headAsked += 1;
        const mine = headAsked;
        const read = await headCommit(row.mirror, head.hash);
        if (mine !== headAsked || repositories.busy(row.mirror)) return;
        if (read.commit === null) {
            repositories.say(row.mirror, read.failure);
            return;
        }
        reproduce(row, read.commit);
    }

    function picked(row: DepositRow, pick: string): void {
        const title = depositName(row);
        const asked = repoPick(pick);
        if (asked === 'terminal') void repositories.shellIn(row.mirror, row.code, title);
        else if (asked === 'reveal') host.reveal(row.code);
        else if (asked === 'add-command') host.addCommand(row);
        else if (asked === 'close') host.close(row.id);
        else if (asked === 'close-others') host.closeOthers(row.id);
        else if (pick === 'githubDetails') {
            ask(
                t('deposits.github_details_confirm', title),
                t('deposits.github_details_detail'),
                () => confirmed(row, 'githubDetails')
            );
        } else if (pick === 'githubCreate') {
            ask(t('deposits.push_github_confirm', title), t('deposits.push_github_detail'), () =>
                confirmed(row, 'githubCreate')
            );
        } else if (pick === 'addRemote') {
            prompt({
                message: t('deposits.add_remote_title', title),
                fields: [{ label: t('deposits.add_remote_address'), value: '', required: true }],
                verb: t('deposits.add_remote'),
                act: ([address]) => {
                    prompt(null);
                    void repositories.write(row.mirror, 'addRemote', { address });
                }
            });
        } else if (pick === 'setReproducedHead') {
            void reproduceHead(row);
        }
    }

    return { picked, reproduce };
}
