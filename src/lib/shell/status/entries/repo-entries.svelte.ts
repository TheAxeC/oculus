// Layer 3, shell. The status bar's repository, branch and sync items, for the repository the bar
// follows (state/workbench/navigation/status.ts, `repoStatus`): the one holding the file of the tab
// on screen, else the one holding the folder of the workbench on screen, else the one last chosen
// here, else the hub's, as VS Code draws branch and sync for the active editor's repository.
//
// The repository item names the repository and says in its tooltip which folder it is and why it
// is the one followed. A press lists the repositories of the Files view and marks the one followed;
// a pick is kept in the ui store and followed as soon as no file and no workbench decides, which
// the list's heading says while one does. The branch item names the branch checked out, or the
// commit a detached head is at, and opens a picker of the repository's branches; a choice is
// checked out through the same confirm the Repositories view asks, since the server takes a switch
// only with it. The sync item draws how far the branch is behind and ahead of its upstream, once it
// has one, and a press synchronizes as VS Code's does: a branch only ahead is pushed, and any other
// is pulled and then pushed, each after the question the Repositories view asks
// (state/sources/repositories/questions.ts). A branch git pushes to another place than its upstream
// is pushed at 0 commits ahead too, while it is not behind, since the counts say nothing of that
// place. A branch with no upstream that holds a commit draws Publish Branch in the sync item's
// place, which pushes it to a remote and makes that its upstream; with several remotes it lists
// them. A branch with no commit, an orphan branch among them, draws neither, since a publish would
// send nothing. A write git refuses opens the Repositories view on the repository, whose line says
// why. The writes are the page's, handed in, since the shell may not write; the confirm is the
// bar's (`ask`).
//
// While a push, a pull, a fetch, a sync or a publish runs on any root of the repository, from the
// press to its answer, whatever other action runs on another of its roots, the sync item draws the
// sync glyph turning in place of the behind and ahead glyphs, its counts kept, and the action's
// words (Pushing...) as its hover words; while a publish runs, the Publish item, for one remote or
// several, draws the sync glyph turning and the same words, and is waiting: drawn disabled, it
// takes no press and opens no list until the answer, and it stays the same button, in the focus
// order, so the focus the confirm gives back lands on it. The glyph does not turn under the
// system's reduce-motion setting. The page says which of those actions runs (`git.running`, asked
// for those actions alone), as it does the writes.
//
// While the repository's last fetch has failed (`fetchFailure` on the root's state, set by the
// automatic fetch and the reader's Fetch and cleared by a fetch, a pull or a sync that succeeds),
// the sync item is drawn in the warning tone and its hover words say the failure first: the kind
// and the fix the hub's `connections.failures` tell it apart by, else the line ssh or git wrote.

import type { MenuItem } from '$lib/ui/menu/menu-items';
import {
    fetchFailureWords,
    publishWords,
    pushWords,
    reachOf,
    syncWords,
    type RepoChoice,
    type RepoStatus,
    type RepoWhy,
    type StatusGit
} from '$lib/state/workbench/navigation/status';
import { plural, t } from '$lib/state/shared/words/text';
import { useState } from '$lib/state/client/use';
import { itemName } from '../status-items';
import type { Ask, StatusEntry } from './entry';

/** What the repository's items are made from. */
type RepoInput = {
    repo: RepoStatus | null;
    git: StatusGit;
    /** The repositories the repository item lists. */
    choices: RepoChoice[];
    /** Raise the bar's confirm for a write. */
    ask: (asking: Ask) => void;
};

/** The repository item's glyph, the branch item's, and the commit's for a detached head. */
const REPOSITORY_GLYPH = 'repositories';
const BRANCH_GLYPH = 'branch';
const DETACHED_GLYPH = 'commit';

/** The actions that move the branch against its upstream, which the sync item shows. */
const SYNC_ACTIONS: readonly string[] = ['push', 'pull', 'fetch', 'sync', 'publish'];

/** The words that say why the repository is the one followed, by the rule that chose it. */
function whyWords(why: RepoWhy): string {
    if (why === 'file') return t('statusbar.repository_why_file');
    if (why === 'workbench') return t('statusbar.repository_why_workbench');
    if (why === 'chosen') return t('statusbar.repository_why_chosen');
    return t('statusbar.repository_why_hub');
}

/** The picker's heading: what a pick comes to while a file or workbench decides. */
function headingWords(why: RepoWhy): string {
    if (why === 'file') return t('statusbar.repository_heading_file');
    if (why === 'workbench') return t('statusbar.repository_heading_workbench');
    return t('statusbar.repository_heading');
}

/** The repository's items, made again whenever what they are made from changes. */
export function repoEntries(input: () => RepoInput): { readonly entries: StatusEntry[] } {
    const {
        ui: { setStatusRepository }
    } = useState();

    const entries = $derived.by(() => {
        const { repo, git, choices, ask } = input();
        return repo === null ? [] : made(repo, git, choices, ask);
    });

    /** The items of one repository. */
    function made(
        repo: RepoStatus,
        git: StatusGit,
        listed: RepoChoice[],
        ask: (asking: Ask) => void
    ): StatusEntry[] {
        const detached = repo.branch === '';
        const upstream = repo.upstream === '' ? t('statusbar.sync_upstream') : repo.upstream;
        /** Where a push of the branch goes. */
        const reach = reachOf(repo, 'push', upstream);
        /**
         * Whether a press of the sync item pushes: the branch is not behind, and is ahead or goes
         * to another place than the upstream the counts are against.
         */
        const pushes = repo.behind === 0 && (repo.ahead > 0 || reach.elsewhere);
        /** The action that moves the branch running on any root of the repository, or null. */
        const syncing = git.running(repo.root, SYNC_ACTIONS);
        const publishing = syncing?.action === 'publish';
        const root = repo.root;

        /** A pick of the repository list makes that repository the last chosen, by its place. */
        function chooseRepository(id: string): void {
            const place = listed.find((one) => one.root === id)?.place ?? null;
            if (place !== null) setStatusRepository(place);
        }

        /** A branch picked from the list, checked out once the reader confirms. */
        function picked(name: string): void {
            if (name === repo.branch) return;
            ask({
                message: t('git.branch_switch_confirm', name),
                detail: t('git.branch_switch_detail'),
                verb: t('repositories.switch'),
                act: () => void git.switchBranch(root, name),
                from: 'branch'
            });
        }

        function synced(): void {
            ask(
                pushes
                    ? {
                          ...pushWords(repo, repo.ahead, upstream),
                          verb: t('git.push'),
                          act: () => void git.push(root),
                          from: 'sync'
                      }
                    : {
                          ...syncWords(repo, upstream),
                          verb: t('repositories.sync'),
                          act: () => void git.sync(root),
                          from: 'sync'
                      }
            );
        }

        /** Publish the branch to a remote, once the reader confirms. */
        function publish(remote: string): void {
            ask({
                ...publishWords(repo, remote),
                verb: t('repositories.publish'),
                act: () => void git.publish(root, remote),
                from: 'sync'
            });
        }

        /** The sync item's hover words while nothing runs: what a press pushes or syncs. */
        function syncTip(): string {
            if (!pushes) return t('statusbar.sync_tip_sync', repo.behind, repo.ahead, upstream);
            if (reach.elsewhere) return t('statusbar.sync_tip_push_to', repo.branch, reach.place);
            return plural('statusbar.sync_tip_push', repo.ahead, repo.ahead, upstream);
        }

        const failure = repo.fetchFailure;
        /** Hover words with the repository's failed fetch said first. */
        const failed = (tip: string): string =>
            failure === null ? tip : `${fetchFailureWords(failure)}\n${tip}`;

        const repository: StatusEntry = {
            id: 'repository',
            data: { repo: root },
            name: itemName('repository'),
            glyph: REPOSITORY_GLYPH,
            words: repo.name,
            label: t('statusbar.repository_menu', repo.name),
            title: t('statusbar.repository_tip', repo.name, root, whyWords(repo.why)),
            attention: null,
            row: repo.name,
            press: t('statusbar.press_repository'),
            list: {
                heading: headingWords(repo.why),
                items: listed.map((one) => ({
                    id: one.root,
                    label: one.label,
                    active: one.root === root
                })),
                pick: chooseRepository
            }
        };
        const branchWords = detached ? repo.head : repo.branch;
        const branch: StatusEntry = {
            id: 'branch',
            data: { repo: root },
            name: itemName('branch'),
            glyph: detached ? DETACHED_GLYPH : BRANCH_GLYPH,
            words: branchWords,
            label: t('statusbar.branch_menu', repo.name),
            title: detached
                ? t('statusbar.branch_detached_tip', repo.head, repo.name)
                : t('statusbar.branch_tip', repo.branch, repo.name),
            attention: null,
            row: branchWords,
            press: t('statusbar.press_branch'),
            list: {
                items: repo.branches.map(({ name }): MenuItem => ({
                    id: name,
                    label: name,
                    active: name === repo.branch
                })),
                pick: picked
            }
        };
        const made: StatusEntry[] = [repository, branch];
        if (repo.tracked && !detached) {
            const behind = String(repo.behind);
            const ahead = String(repo.ahead);
            made.push({
                id: 'sync',
                data: failure === null ? {} : { 'fetch-failed': '' },
                name: itemName('sync'),
                rowGlyph: 'sync',
                turning: syncing !== null,
                words:
                    syncing !== null
                        ? [{ glyph: 'sync', turning: true }, behind, ahead]
                        : [{ glyph: 'behind' }, behind, { glyph: 'ahead' }, ahead],
                label: t('statusbar.sync_name', repo.behind, repo.ahead),
                title: syncing !== null ? syncing.words : failed(syncTip()),
                warning: syncing === null && failure !== null,
                attention:
                    syncing === null && failure !== null ? t('statusbar.attention_sync') : null,
                alert: failure === null ? undefined : fetchFailureWords(failure),
                row: t('statusbar.sync_name', repo.behind, repo.ahead),
                press: pushes ? t('statusbar.press_push') : t('statusbar.press_sync'),
                act: synced
            });
        } else if (!detached && repo.committed && repo.remotes.length > 0) {
            const many = repo.remotes.length > 1;
            const title = publishing
                ? syncing.words
                : many
                  ? t('statusbar.publish_tip_many', repo.branch)
                  : t('statusbar.publish_tip', repo.branch, repo.remotes[0].name);
            made.push({
                id: 'sync',
                as: 'publish',
                name: itemName('sync'),
                glyph: publishing ? 'sync' : 'publish',
                turning: publishing,
                waiting: publishing,
                compact: true,
                label: t('repositories.publish'),
                title,
                attention: null,
                row: t('repositories.publish'),
                ...(many
                    ? {
                          list: {
                              items: repo.remotes.map(({ name }) => ({
                                  id: name,
                                  label: t('repositories.publish_to', name)
                              })),
                              pick: publish
                          }
                      }
                    : { act: () => publish(repo.remotes[0].name) })
            });
        }
        return made;
    }

    return {
        get entries() {
            return entries;
        }
    };
}
