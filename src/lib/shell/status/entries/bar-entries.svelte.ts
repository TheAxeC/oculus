// Layer 3, shell. The bar's own items, those no part of the bar owns: the problems, the findings,
// the debug item, the server connection, the HPC poll, the usage accounts, the live sessions, the
// unsaved tabs and the bell. What they say comes from the words the page hands the bar
// (state/workbench/navigation/status.ts) and from the shell's own stores.
//
// The problems item is VS Code's: the error and warning counts after their icons, and the info
// count when there are infos, packed as `1K` from 1000 and `10K+` from 10000. Its tooltip names the
// severities that have problems, and a press shows the Problems view or hides it.
//
// The findings item counts the open findings under the flag glyph, and a press opens Focus, its
// one tab, at its findings section, unfolded and scrolled into view. With no finding at all there
// is no section to go to, so the press opens Focus alone and the tooltip says so. While
// `focus.sections` draws no findings section the item shows its count, takes no press, and its
// tooltip says the section is off.
//
// The debug item is made once a debug session has run since the server started: the name of the
// last configuration with the bug glyph, and a press lists the repository's configurations, whose
// pick starts it. The repository's launch file is read while the item is shown (`debugShown`).
//
// The server item stands for the machine and the connection to it: its glyph alone while connected,
// "server down" or "server waiting" otherwise. The HPC item says the jobs that run and wait, each
// count in the colour Live HPC marks such a job with, and its glyph stands alone with none. The
// usage item says each account's figures, each share in the colour the Usage view gives its bar
// (state/system/machine/usage/usage-bar.ts), and is drawn whole, since a cut would hide an account;
// its glyph stands alone with no figure. A glyph alone is named by the item's name and state.
//
// The usage item needs attention while a refresher is down, the server item while the socket is
// closed, and the HPC item while a cluster's poll fails; each is in the warning tone then, with a
// word that says why. The HPC item is busy while jobs run. A group a workspace puts them in says
// them by those words (groups.ts beside this file).
//
// The bell counts what the reader has not seen, and a press opens the notification centre
// (notices/Bell.svelte draws the centre and the toasts).

import { toggleView } from '$lib/shell/keys/keys';
import type { MenuItem, MenuWords } from '$lib/ui/menu/menu-items';
import { firstUnsaved, unsavedCount } from '$lib/state/workbench/navigation/pages';
import {
    findingsTip,
    hpcTip,
    openFocusFindings,
    type StatusWords
} from '$lib/state/workbench/navigation/status';
import { plural, t } from '$lib/state/shared/words/text';
import { useState } from '$lib/state/client/use';
import { itemName, packNumber } from '../status-items';
import { nameAndState, spoken, type StatusEntry } from './entry';

/** What the bar's own items are made from. */
type BarInput = {
    status: StatusWords;
    /** Whether the debug item is shown, alone or in its group. */
    debugShown: boolean;
    /** Whether the notification centre is open, and its press. */
    bellOpen: boolean;
    onbell: () => void;
};

/** The bell's three faces: nothing new, something unseen, and Do Not Disturb on. */
const BELL_GLYPH = 'bell';
const UNREAD_GLYPH = 'bell_unread';
const QUIET_GLYPH = 'bell_quiet';

/** The bar's own items, made again whenever what they are made from changes. */
export function barEntries(input: () => BarInput): { readonly entries: StatusEntry[] } {
    const { debug, layout, notices, ui } = useState();
    const { activateInstance, hosts, openView, switchPage } = layout;

    const held = $derived(hosts());
    const dirty = $derived(unsavedCount(held, ui.unsaved));

    /** The repository's launch file is read while the debug item is shown. */
    const debugRepo = $derived(debug.ran() && input().debugShown ? debug.repo() : null);
    $effect(() => {
        const path = debugRepo;
        if (path === null) return undefined;
        return debug.watch(path);
    });
    const debugListed = $derived(debugRepo === null ? null : debug.launches(debugRepo));
    const debugChosen = $derived(debugRepo === null ? null : debug.chosen(debugRepo, debugListed));
    /** The configurations the item lists; a repository with none offers the open file. */
    const debugChoices = $derived<MenuItem[]>(
        debugListed === null || debugListed.configurations.length === 0
            ? [{ id: '', label: t('debug.default_name') }]
            : debugListed.configurations.map((one) => ({
                  id: one.name,
                  label: one.name,
                  active: one.name === debugChosen?.name
              }))
    );
    /** The configuration that ran last, which the server names in the session it holds. */
    const debugName = $derived(debug.payload().session?.name ?? t('debug.default_name'));

    function debugPicked(name: string): void {
        if (debugRepo !== null && name !== '') debug.choose(debugRepo, name);
        void debug.start();
    }

    /**
     * Show the first tab holding unsaved text: `switchPage` goes to the page, or brings forward the
     * float, that holds it.
     */
    function openUnsaved(): void {
        const found = firstUnsaved(held, ui.unsaved);
        if (found === null) return;
        switchPage(found.page);
        activateInstance(found.instance, found.page);
    }

    const entries = $derived.by((): StatusEntry[] => {
        const { status, bellOpen, onbell } = input();
        const counts = status.problems;
        const parts = [
            counts.errors > 0 ? t('statusbar.problems_part_errors', counts.errors) : '',
            counts.warnings > 0 ? t('statusbar.problems_part_warnings', counts.warnings) : '',
            counts.infos > 0 ? t('statusbar.problems_part_infos', counts.infos) : ''
        ].filter((part) => part !== '');
        /** The problems' tooltip: the severities that have problems, as VS Code words them. */
        const problems =
            parts.length === 0
                ? t('statusbar.problems_none')
                : parts.join(t('statusbar.problems_join'));
        const problemWords: MenuWords = [
            packNumber(counts.errors),
            { glyph: 'warn' },
            packNumber(counts.warnings),
            ...(counts.infos > 0 ? [{ glyph: 'info' }, packNumber(counts.infos)] : [])
        ];
        const findings = plural('statusbar.findings_name', status.findings, status.findings);
        const sessions = plural('statusbar.sessions_name', status.live, status.live);
        const unsaved = plural('statusbar.unsaved_name', dirty, dirty);
        const count = notices.unread();
        const quiet = ui.statusQuiet();
        const bellTip =
            count > 0
                ? plural('statusbar.bell_unread', count, count)
                : quiet === true
                  ? t('statusbar.bell_quiet')
                  : t('statusbar.bell_tip');
        const { server, hpc } = status;
        const serverWords = t('statusbar.server_words', server.short);
        const hpcWords = t('statusbar.hpc_words', hpc.short);
        /** The HPC item's name, then its counts, each in its colour, by commas. */
        const hpcCounts: MenuWords = [
            itemName('hpc'),
            ...hpc.counts.map((one, at) =>
                at === hpc.counts.length - 1
                    ? one
                    : { ...one, text: t('statusbar.hpc_listed', one.text) }
            )
        ];
        const figures = spoken(status.usageFigures);
        /** The usage figures as text, the refreshers' state while there is none to say. */
        const usageState = figures === '' ? status.usage : figures;
        const made: StatusEntry[] = [
            {
                id: 'problems',
                name: itemName('problems'),
                glyph: 'cross',
                words: problemWords,
                label: problems,
                title: problems,
                attention: null,
                row: problems,
                act: () => toggleView(layout, ui, 'problems', layout.readerPage().id)
            },
            {
                id: 'findings',
                name: itemName('findings'),
                glyph: 'flag',
                words: [String(status.findings)],
                label: findings,
                title: findingsTip(status.findings, status.findingsSection, status.anyFinding),
                inert: !status.findingsSection,
                attention: null,
                row: findings,
                act: () => openFocusFindings(openView, ui)
            },
            {
                id: 'server',
                name: itemName('server'),
                glyph: 'server',
                compact: server.alone,
                label: server.alone ? nameAndState(itemName('server'), server.short) : serverWords,
                title: server.tip,
                warning: server.down,
                attention: server.down ? serverWords : null,
                alert: server.short,
                row: server.row,
                act: () => openView('status')
            },
            {
                id: 'hpc',
                name: itemName('hpc'),
                glyph: 'hpc',
                compact: hpc.alone,
                ...(hpc.counts.length > 0 ? { words: hpcCounts } : {}),
                label: hpc.alone ? nameAndState(itemName('hpc'), hpc.short) : hpcWords,
                title: hpcTip(hpc.long),
                warning: hpc.warning,
                attention: hpc.warning ? hpcWords : null,
                alert: hpc.short,
                ...(hpc.running > 0 ? { busy: [itemName('hpc'), ...hpc.counts.slice(0, 1)] } : {}),
                row: hpc.short,
                act: () => openView('hpc')
            },
            {
                id: 'usage',
                name: itemName('usage'),
                glyph: 'usage',
                compact: figures === '',
                words: status.usageFigures,
                label: nameAndState(itemName('usage'), usageState),
                title: status.usageTip,
                warning: status.usageNeeds !== '',
                whole: true,
                attention: status.usageNeeds === '' ? null : status.usageNeeds,
                alert: status.usage,
                row: usageState,
                act: () => openView('usage')
            },
            {
                id: 'sessions',
                name: itemName('sessions'),
                glyph: 'agents',
                words: [String(status.live)],
                label: sessions,
                title: plural('statusbar.sessions_tip', status.live, status.live),
                attention: null,
                row: sessions,
                act: () => openView('session-list')
            },
            {
                id: 'unsaved',
                name: itemName('unsaved'),
                glyph: 'save',
                words: [String(dirty)],
                label: unsaved,
                title:
                    dirty === 0
                        ? t('statusbar.unsaved_none')
                        : plural('statusbar.unsaved_tip', dirty, dirty),
                disabled: dirty === 0,
                attention: null,
                row: unsaved,
                act: openUnsaved
            },
            {
                id: 'bell',
                name: itemName('bell'),
                glyph: quiet === true ? QUIET_GLYPH : count > 0 ? UNREAD_GLYPH : BELL_GLYPH,
                words: [count > 0 ? String(count) : ''],
                label: itemName('bell'),
                title: bellTip,
                expanded: bellOpen,
                attention: null,
                row: bellTip,
                act: onbell
            }
        ];
        if (debug.ran()) {
            made.push({
                id: 'debug',
                name: itemName('debug'),
                glyph: 'debug',
                words: debugName,
                label: t('statusbar.debug_name', debugName),
                title: t('statusbar.debug_tip', debugName),
                attention: null,
                row: debugName,
                list: { items: debugChoices, pick: debugPicked }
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
