// Layer 3, shell. The words the status bar's items share: the name each item is listed under in
// the bar's right-click menu and in its group's menu, a count packed as VS Code's bar packs it, and
// a notification's time. The items' ids and the order the bar draws them in are
// data/sources/config/sections/status-groups.ts's, handed on by
// state/workbench/navigation/status.ts.
//
// The order is VS Code's: on the left the repository with its branch and how far it is from its
// upstream, the problems, the findings and the debug item, then what the window is connected to
// (the server with its machine, the HPC poll and the usage accounts) and the LaTeX build item; on
// the right the editor's own items for the source tab on screen (the caret line's blame in a file
// of a repository, then the caret and the text's own items, then the items of a language server:
// its state, the Python interpreter, the compile database and the Svelte configuration, each made
// only for the language it belongs to, then the linters of the file, before the language itself),
// then the live sessions and the unsaved tabs, and the bell last.
//
// The server item is the connection to the server, and its hover names the machine the server runs
// on, its `os.hostname()` on the `config` channel's `ConfigPayload.host`, with its address. The
// repository item names the repository the bar follows and lists the repositories of the Files
// view; branch and sync are that repository's. The repository is the one holding the active tab's
// file, else the one holding the folder of the workbench on screen, else the one last chosen in the
// repository item, else the hub's (`repoStatus`). The branch picker switches through
// `switchBranch`, and the sync item pushes through `push` when the branch is only ahead and
// otherwise pulls and then pushes through `sync`, each asking a confirm that names the upstream or
// the remote before git runs, and a write git refuses opens the Repositories view on the
// repository, whose line says why. A branch with no upstream draws Publish Branch in the sync
// item's place. The blame item shows for a source tab over a file of a repository whether or not
// the tab draws blame in its gutter, worded as VS Code's `git.blame.statusBarItem.template` default
// `${authorName} (${authorDateAgo})`, or Not Committed Yet, and a tab over a file at HEAD or in the
// index shows its blame in the gutter alone. The problems item counts the errors, warnings and
// infos the Problems view lists, with the infos only when there are some, and a press shows that
// view or hides it. The findings item counts the open findings, those of the files and the audit's
// together, and opens Focus at its findings section. The debug item follows it once a debug
// session has run since the server started: the last configuration's name, and a press opens the
// configuration picker. The LaTeX item is the build state of the root of the active LaTeX file or
// PDF, and opens the TeX view.

import type { StatusItem } from '$lib/state/workbench/navigation/status';
import { t } from '$lib/state/shared/words/text';

/**
 * A count as VS Code's status bar packs it: as it is up to 999, whole thousands from 1000 (`1K`
 * to `9K`), and `10K+` from 10000.
 */
export function packNumber(count: number): string {
    if (count > 9999) return t('statusbar.packed_many');
    if (count > 999) return t('statusbar.packed_thousands', Math.floor(count / 1000));
    return String(count);
}

/** The name an item is listed under in the right-click menu and in its group's menu. */
export function itemName(item: StatusItem): string {
    switch (item) {
        case 'repository':
            return t('statusbar.item_repository');
        case 'branch':
            return t('statusbar.item_branch');
        case 'sync':
            return t('statusbar.item_sync');
        case 'problems':
            return t('statusbar.item_problems');
        case 'findings':
            return t('statusbar.item_findings');
        case 'debug':
            return t('statusbar.item_debug');
        case 'hpc':
            return t('statusbar.item_hpc');
        case 'usage':
            return t('statusbar.item_usage');
        case 'server':
            return t('statusbar.item_server');
        case 'latex':
            return t('statusbar.item_latex');
        case 'blame':
            return t('statusbar.item_blame');
        case 'caret':
            return t('statusbar.item_caret');
        case 'indent':
            return t('statusbar.item_indent');
        case 'encoding':
            return t('statusbar.item_encoding');
        case 'line_ending':
            return t('statusbar.item_line_ending');
        case 'language_server':
            return t('statusbar.item_language_server');
        case 'interpreter':
            return t('statusbar.item_interpreter');
        case 'compile_database':
            return t('statusbar.item_compile_database');
        case 'svelte_config':
            return t('statusbar.item_svelte_config');
        case 'linter':
            return t('statusbar.item_linter');
        case 'language':
            return t('statusbar.item_language');
        case 'sessions':
            return t('statusbar.item_sessions');
        case 'unsaved':
            return t('statusbar.item_unsaved');
        case 'bell':
            return t('statusbar.item_bell');
    }
}

/** A notification's time as the centre and a toast draw it, hours and minutes of the day. */
export function clockOf(at: number): string {
    const when = new Date(at);
    const pad = (value: number): string => String(value).padStart(2, '0');
    return `${pad(when.getHours())}:${pad(when.getMinutes())}`;
}
