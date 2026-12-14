// Layer 3, view partial of Deposits.svelte. The dialog Set as Reproduced Commit, on a commit of the
// Graph, and Set HEAD as Reproduced Commit, on a deposit's row, both open: its title names the
// project, the line under it the commit's short hash and the first line of its message; a Date
// field filled with today on this machine's calendar, which the yes needs; a Note field of several
// lines filled with the project's `reproduced.note`, which it does not; and the buttons Set and
// Cancel. The yes hands the commit's full hash with what the two fields hold, and the write, with
// every refusal, is the deposit route's (server/git/deposit/deposit-reproduced.ts).
//
// The first line is cut from the commit's whole message, since git's subject joins the lines of a
// first paragraph with spaces. A commit of the graph carries its message; for HEAD, which the
// mirror's git state names with its subject alone, `headCommit` reads the message from the pages
// of the graph, as the Graph reads them.

import { readJson } from '$lib/data/shapes/shapes';
import { graphPageOf } from '$lib/state/sources/repositories/answers';
import { graphUrl } from '$lib/state/sources/repositories/repositories';
import { localDate } from '$lib/state/system/deposit-words';
import { t } from '$lib/state/shared/words/text';
import type { PromptRequest } from '$lib/ui/forms/prompt';

/** The commit the dialog sets: its full hash, its short hash and its whole message. */
type Commit = { hash: string; short: string; message: string };

/**
 * The dialog that sets `commit` as the reproduced commit of the project named `name`, its note
 * field filled with `note`; `set` is handed the commit's full hash, the date and the note.
 */
export function reproducedPrompt(
    name: string,
    commit: Commit,
    note: string,
    set: (fields: { commit: string; date: string; note: string }) => void
): PromptRequest {
    const first = commit.message.split('\n', 1)[0];
    return {
        message: t('deposits.set_reproduced_title', name),
        detail: t('deposits.set_reproduced_detail', commit.short, first),
        fields: [
            {
                label: t('deposits.set_reproduced_date'),
                value: localDate(new Date()),
                required: true
            },
            { label: t('deposits.set_reproduced_note'), value: note, lines: true }
        ],
        verb: t('deposits.set_reproduced_yes'),
        act: ([date, typed]) => set({ commit: commit.hash, date, note: typed })
    };
}

/**
 * The commit `hash` of the repository at `root` with its whole message, read from the graph's
 * pages in turn until one holds it; the sentence the read failed with, or, when every page was read
 * and none holds it, the sentence that HEAD's commit is no longer in the mirror's history.
 */
export async function headCommit(
    root: string,
    hash: string
): Promise<{ commit: Commit | null; failure: string }> {
    for (let skip = 0; ;) {
        let read: ReturnType<typeof graphPageOf>;
        try {
            const response = await fetch(graphUrl(root, skip));
            read = graphPageOf(response.ok, await readJson(response));
        } catch {
            return { commit: null, failure: t('repositories.graph_failed') };
        }
        if (read.page === null) return { commit: null, failure: read.failure };
        const found = read.page.commits.find((one) => one.hash === hash);
        if (found !== undefined) return { commit: found, failure: '' };
        if (!read.page.more || read.page.commits.length === 0) {
            return { commit: null, failure: t('deposits.set_reproduced_gone') };
        }
        skip += read.page.commits.length;
    }
}
