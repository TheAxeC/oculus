// Layer 3, shell. The status bar's items of a language server, made for the source tab on screen
// while a server serves its file (the tab says so in `status.served`), and the item of the linters
// that take its file (`status.linters`), made whether or not a server serves it. The server's
// state for any served language, and an item for each kind of choice its entry in
// data/prose/lsp-servers.ts asks for: the Python interpreter, the compile database of a C or C++
// file, and the approval of a Svelte repository's configuration. Each is one fact, as VS Code's
// status bar draws them.
//
// The server item reads starting, indexing with its count, ready, not found or failed, and its
// press opens a menu of Restart Language Server and Show Language Server Output, which the tab
// performs as its own actions. A language that several servers serve (Oculus's own and the ones the
// acting apps registered) lists each server with its state at the head of the menu, and Restart
// Language Server and Show Language Server Output open a submenu of the servers, so the reader
// says which. The interpreter item reads the interpreter's version and the folder name of its
// environment, as `3.13.4 (.venv)`, and the compile database item the configuration's name or the
// database's folder, as `build/debug`, or `No compile database`; a press on either opens the
// palette on that choice's list. While the repository's `.oculus/cpp.yml` has findings the compile
// database item is in the warning tone and its tooltip lists them. The Svelte item reads reduced
// mode while the repository's configuration is not approved, in the warning tone, and trusted once
// it is; a press on it opens the list that approves or takes the approval back. The choices of the
// tab's root are asked of the relay once its server has said anything, and arrive again after each
// choice.
//
// The linter item draws a button per linter: the linter's name when it ran, and `not found`,
// `failed`, `timed out` or `not approved` in the warning tone otherwise; its tooltip says why and,
// for a program that is not found, how to install it and which setting names its path. A linter
// that has not answered for the file, that is switched off or that has no configuration for the
// file draws nothing. A press runs the tab's linters again, and on `not approved` opens the list
// that approves the repository's ESLint configuration. The linters share the one status item
// `linter`, which hides them all.

import type { MenuItem } from '$lib/ui/menu/menu-items';
import type { ServerEntry } from '$lib/state/system/machine/lsp/lsp.svelte';
import type { EditorStatus } from '$lib/state/workbench/navigation/editor-status.svelte';
import { factsForLanguage } from '$lib/data/prose/lsp-servers';
import { lintName } from '$lib/state/system/machine/lint/lint-words';
import {
    databaseInForce,
    findingLine,
    interpreterInForce,
    interpreterLabel
} from '$lib/state/system/machine/lsp/lsp.svelte';
import { plural, t } from '$lib/state/shared/words/text';
import { useState } from '$lib/state/client/use';
import { itemName } from '../status-items';
import type { EntryButton, StatusEntry } from './entry';
import type { SourceInput } from './source-entries.svelte';

type Lint = NonNullable<EditorStatus['linters']>['items'][number];

/** What a linter's failure says: its own line, or the sentence for a failure of Oculus's. */
function failedTip(name: string, reason: string | undefined): string {
    if (reason === undefined) return t('statusbar.lint_tip_no_answer', name);
    if (reason === 'unreadable') return t('statusbar.lint_tip_unreadable', name);
    if (reason === 'stopped') return t('statusbar.lint_tip_stopped', name);
    return t('statusbar.lint_tip_failed', name, reason);
}

/** One linter's button: the words it reads, its tooltip, and whether it is in the warning tone. */
function lintItem(one: Lint): { words: string; tip: string; warning: boolean } | null {
    const name = lintName(one.id);
    switch (one.state) {
        case 'off':
        case 'no_config':
            return null;
        case 'ok':
            return { words: name, tip: t('statusbar.lint_tip_ran', name), warning: false };
        case 'not_found':
            return {
                words: t('statusbar.lint_not_found', name),
                tip: t(`statusbar.lint_tip_not_found_${one.id}`),
                warning: true
            };
        case 'timeout':
            return {
                words: t('statusbar.lint_timeout', name),
                tip: t('statusbar.lint_tip_timeout', name),
                warning: true
            };
        case 'not_approved':
            return {
                words: t('statusbar.lint_not_approved'),
                tip: t('statusbar.lint_tip_not_approved'),
                warning: true
            };
        case 'failed':
            return {
                words: t('statusbar.lint_failed', name),
                tip: failedTip(name, one.reason),
                warning: true
            };
    }
}

/** A server's state as one word. */
function stateOf(one: ServerEntry): string {
    const { state, done, total } = one.view;
    if (state === 'indexing') return t('statusbar.ls_state_indexing', done, total);
    if (state === 'ready') return t('statusbar.ls_state_ready');
    if (state === 'starting') return t('statusbar.ls_state_starting');
    if (state === 'not_found') return t('statusbar.ls_state_not_found');
    return t('statusbar.ls_state_failed');
}

/** The id of the tab's action that does `what` to a server. */
function actionOf(what: 'restart' | 'output', one: ServerEntry | undefined): string {
    return one === undefined || one.id === ''
        ? `oculus.lsp.${what}`
        : `oculus.lsp.${what}:${one.id}`;
}

/** The items of the tab's language server and linters, none while no source tab is on screen. */
export function languageEntries(input: () => SourceInput | null): {
    readonly entries: StatusEntry[];
} {
    const {
        editorStatus: { ask },
        lsp
    } = useState();

    const source = $derived(input());
    const served = $derived(source?.status.served ?? null);
    const server = $derived(served === null ? null : lsp.server(served.root, served.language));
    const servers = $derived(served === null ? [] : lsp.servers(served.root, served.language));
    const choices = $derived(served === null ? null : lsp.choices(served.root, served.language));
    const facts = $derived(served === null ? undefined : factsForLanguage(served.language));
    const asks = $derived(facts?.choices ?? []);
    const name = $derived(
        facts === undefined ? (servers.at(0)?.name ?? served?.language ?? '') : t(facts.words.name)
    );
    const where = $derived(served?.root ?? '');
    /** The command that installs the server's program, empty for a server that has none named. */
    const install = $derived(facts?.words.install === undefined ? '' : t(facts.words.install));

    // The relay answers a root's choices on request, and only for a root it holds a server of.
    $effect(() => {
        if (served !== null && server !== null && choices === null) {
            lsp.askChoices(served.root, served.language);
        }
    });

    /** The server's state in words. */
    const words = $derived.by(() => {
        if (server === null) return t('statusbar.ls_waiting', name);
        switch (server.state) {
            case 'starting':
                return t('statusbar.ls_starting', name);
            case 'indexing':
                return t('statusbar.ls_indexing', name, server.done, server.total);
            case 'ready':
                return t('statusbar.ls_ready', name);
            case 'not_found':
                return t('statusbar.ls_not_found', name);
            case 'failed':
                return server.code === 'root_gone'
                    ? t('statusbar.ls_root_gone', name)
                    : t('statusbar.ls_failed', name);
        }
    });

    /** What the server item's tooltip says: the state, and for a failure why. */
    const tip = $derived.by(() => {
        if (server === null) return t('statusbar.ls_tip_waiting', name, where);
        switch (server.state) {
            case 'starting':
                return t('statusbar.ls_tip_starting', name, where);
            case 'indexing':
                return plural(
                    'statusbar.ls_tip_indexing',
                    server.total,
                    name,
                    where,
                    server.done,
                    server.total
                );
            case 'ready':
                return t('statusbar.ls_tip_ready', name, where);
            case 'not_found':
                return install === ''
                    ? t('statusbar.ls_tip_not_found', name, where)
                    : t('statusbar.ls_tip_not_found_install', name, where, install);
            case 'failed':
                switch (server.code) {
                    case 'refused':
                        return t('statusbar.ls_tip_refused', name, where);
                    case 'no_answer':
                        return t('statusbar.ls_tip_no_answer', name, where);
                    case 'lsp_folder':
                        return t('statusbar.ls_tip_lsp_folder', name, where);
                    case 'root_gone':
                        return t('statusbar.ls_tip_root_gone', name, where);
                    default:
                        return t('statusbar.ls_tip_exited', name, where);
                }
        }
    });

    /**
     * A server's name as the menu lists it: Oculus's own by its entry's words, an app's by its own.
     */
    function nameOf(one: ServerEntry): string {
        return one.id === '' && facts !== undefined ? t(facts.words.name) : one.name;
    }

    const menu: MenuItem[] = $derived.by(() => {
        if (servers.length < 2) {
            return [
                { id: actionOf('restart', servers.at(0)), label: t('statusbar.ls_restart') },
                { id: actionOf('output', servers.at(0)), label: t('statusbar.ls_output') }
            ];
        }
        return [
            ...servers.map((one) => ({
                id: `server:${one.id}`,
                label: nameOf(one),
                badge: stateOf(one),
                disabled: true
            })),
            {
                id: 'restart',
                label: t('statusbar.ls_restart'),
                rule: true,
                items: servers.map((one) => ({ id: actionOf('restart', one), label: nameOf(one) }))
            },
            {
                id: 'output',
                label: t('statusbar.ls_output'),
                items: servers.map((one) => ({ id: actionOf('output', one), label: nameOf(one) }))
            }
        ];
    });

    /** The interpreter in force, as `3.13.4 (.venv)`. */
    const interpreter = $derived(interpreterInForce(choices));
    const interpreterWords = $derived.by(() => {
        if (choices === null || interpreter === null) return t('statusbar.interpreter_none');
        const base = interpreterLabel(interpreter);
        return interpreter.approved ? base : t('statusbar.interpreter_unapproved', base);
    });
    const interpreterTip = $derived.by(() => {
        if (interpreter === null) return t('statusbar.interpreter_none_tip');
        return interpreter.approved
            ? t('statusbar.interpreter_tip', interpreter.path)
            : t('statusbar.interpreter_unapproved_tip', interpreter.path);
    });

    /** Whether the repository's Svelte and Vite configuration is approved on this machine. */
    const approved = $derived(choices?.config?.approved === true);
    const configTip = $derived.by(() => {
        if (!approved) return t('statusbar.svelte_config_reduced_tip');
        return choices?.config?.svelte === true
            ? t('statusbar.svelte_config_trusted_tip')
            : t('statusbar.svelte_config_trusted_own_tip');
    });

    /** The compile database in force, by its name. */
    const database = $derived(databaseInForce(choices));
    /** The findings of the repository's `.oculus/cpp.yml`, which the item's tone and tip say. */
    const findings = $derived(choices?.findings ?? []);
    const databaseTip = $derived.by(() => {
        const base =
            database === null
                ? t('statusbar.database_none_tip')
                : t('statusbar.database_tip', database.name);
        if (findings.length === 0) return base;
        return [base, t('statusbar.database_findings_tip'), ...findings.map(findingLine)].join(
            '\n'
        );
    });

    /** The linters that take the tab's file and have something to say, one button each. */
    const linters = $derived.by((): EntryButton[] => {
        if (source === null) return [];
        const { instance, onpalette } = source;
        return (source.status.linters?.items ?? []).flatMap((one) => {
            const item = lintItem(one);
            if (item === null) return [];
            return [
                {
                    key: one.id,
                    label: item.words,
                    title: item.tip,
                    warning: item.warning,
                    // A press runs the linters again, or approves the ESLint configuration.
                    act: () => {
                        if (one.state === 'not_approved') onpalette(':eslint-config ');
                        else ask(instance, { kind: 'action', id: 'oculus.lint.rerun' });
                    }
                }
            ];
        });
    });

    const entries = $derived.by((): StatusEntry[] => {
        if (source === null) return [];
        const { instance, onpalette } = source;
        const made: StatusEntry[] = [];
        if (served !== null) {
            made.push({
                id: 'language_server',
                name: itemName('language_server'),
                glyph: 'language_server',
                words,
                label: itemName('language_server'),
                title: tip,
                attention: null,
                row: words,
                list: { items: menu, pick: (id) => ask(instance, { kind: 'action', id }) }
            });
            if (asks.includes('interpreter')) {
                made.push({
                    id: 'interpreter',
                    name: itemName('interpreter'),
                    glyph: 'interpreter',
                    label: interpreterWords,
                    title: interpreterTip,
                    attention: null,
                    row: interpreterWords,
                    act: () => onpalette(':interpreter ')
                });
            }
            if (asks.includes('database')) {
                const named = database === null ? t('statusbar.database_none') : database.name;
                made.push({
                    id: 'compile_database',
                    name: itemName('compile_database'),
                    glyph: 'compile_database',
                    label: named,
                    title: databaseTip,
                    warning: findings.length > 0,
                    attention:
                        findings.length > 0 ? t('statusbar.attention_compile_database') : null,
                    alert: named,
                    row: named,
                    act: () => onpalette(':compile-database ')
                });
            }
            if (asks.includes('config')) {
                const said = approved
                    ? t('statusbar.svelte_config_trusted')
                    : t('statusbar.svelte_config_reduced');
                const warning = !approved && choices !== null;
                made.push({
                    id: 'svelte_config',
                    name: itemName('svelte_config'),
                    glyph: 'svelte_config',
                    label: said,
                    title: configTip,
                    warning,
                    attention: warning ? said : null,
                    row: said,
                    act: () => onpalette(':svelte-config ')
                });
            }
        }
        if (linters.length > 0) {
            const warned = linters.find((one) => one.warning);
            const said = linters.map((one) => one.label).join(t('statusbar.linter_join'));
            made.push({
                id: 'linter',
                name: itemName('linter'),
                glyph: 'linter',
                label: said,
                title: linters.map((one) => one.title).join('\n'),
                warning: warned !== undefined,
                attention: warned === undefined ? null : warned.label,
                row: said,
                each: linters
            });
        }
        return made;
    });

    return {
        get entries() {
            return entries;
        }
    };
}
