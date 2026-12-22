// Layer 3, view partial. The groups the Settings view draws for the scope on screen, and the open
// findings placed under them. Every row is made from the options catalog of the merged
// configuration, the user's files the scopes read, the listings of Oculus's own catalog, schema
// and text folders, and the acting apps' settings, the machine's own file in the This machine
// scope (`made`); the Hub scope's hub is laid over them, a Repository scope's folder stands in
// the place of the workspace's, and the scope keeps the rows its file takes (`groups`), a row
// that holds what it held staying the same object (state/system/config/view/held.ts). The open
// findings of the scope are placed once (state/system/config/view/findings.ts): under a row, a
// file's line or the scope bar's file (`placed`). Settings.svelte draws them; they are apart from
// it as the part that reads the stores and the files.

import { untrack } from 'svelte';
import { OCULUS_CONFIG_ROOT } from '$lib/state/sources/fs';
import { appSettingRows } from '$lib/state/system/config/other-rows/app-rows';
import { CATALOGS, SCHEMAS, openTarget } from '$lib/state/system/config/config-files';
import { settingsFindings } from '$lib/state/system/config/view/findings';
import { catalogOf, settingsGroups, type Group } from '$lib/state/system/config/groups';
import { REPO_OPTION, repoRow } from '$lib/state/system/config/rows';
import { scopeGroups } from '$lib/state/system/config/scopes/rows';
import type { Scope, ScopeGround } from '$lib/state/system/config/scopes/scope';
import { withHubs, type HubReader } from '$lib/state/system/config/view/hub-settings.svelte';
import { listedFiles } from '$lib/state/system/config/view/folders';
import { heldGroups } from '$lib/state/system/config/view/held';
import { useState } from '$lib/state/client/use';
import type { ScopeFiles } from './scopes/files';

/** The folder of the text files, under Oculus's config folder like the catalogs'. */
const TEXT = 'text';

/**
 * The fold id of the Workspace scope's own section (scopes/WorkspaceRows.svelte), under `folded`
 * of the tab's state beside the ids of the groups and sections, which never start with `@`.
 */
export const WORKSPACE_SECTION = '@workspace';

/** What the groups are made from, each read where it changes. */
type GroupsInput = {
    /** The merged configuration of the config channel, under the primary's settings. */
    merged: () => Record<string, unknown>;
    scope: () => Scope;
    ground: () => ScopeGround;
    /** The key of the primary hub, or null while there is none. */
    primary: () => string | null;
    /** The hub other than the primary whose settings the Hub scope reads, or null. */
    scopeHub: () => string | null;
    files: ScopeFiles;
    reader: HubReader;
};

/**
 * The groups of the scope on screen, every row made before the scope keeps its own, and the
 * findings.
 */
export function scopeGroupsOf(input: GroupsInput): {
    readonly made: Group[];
    readonly groups: Group[];
    readonly placed: ReturnType<typeof settingsFindings>;
} {
    const {
        appShell,
        findings,
        fs: { listing, workspaces }
    } = useState();
    const { files, reader } = input;

    /** The catalog of the merged configuration. */
    const catalog = $derived(catalogOf(input.merged()));

    /** The groups of every row, made for the scope's file, before the scope keeps its own. */
    const made = $derived.by(() => {
        const scope = input.scope();
        const merged = input.merged();
        return settingsGroups(
            catalog,
            merged,
            files.userFiles(),
            {
                catalogs: listedFiles(CATALOGS, (path) => listing(OCULUS_CONFIG_ROOT, path)),
                schemas: listedFiles(SCHEMAS, (path) => listing(OCULUS_CONFIG_ROOT, path)),
                texts: listedFiles(TEXT, (path) => listing(OCULUS_CONFIG_ROOT, path))
            },
            appSettingRows(appShell.acting(), merged),
            scope.kind === 'local'
                ? {
                      hub: scope.hub,
                      primary: scope.hub === input.primary(),
                      file: workspaces().machine.files[scope.hub],
                      machine: { ...workspaces().machine, primary: input.primary() }
                  }
                : undefined
        );
    });

    /** The row of the Repository scope's folder, in the place of the workspace's. */
    const repo = $derived.by(() => {
        const scope = input.scope();
        if (scope.kind !== 'repo') return undefined;
        const entries = Object.hasOwn(catalog, REPO_OPTION.file) ? catalog[REPO_OPTION.file] : {};
        if (!Object.hasOwn(entries, REPO_OPTION.key)) return undefined;
        return repoRow(entries[REPO_OPTION.key], scope.root, files.repo(scope.root));
    });

    /** The groups drawn last, whose unchanged rows the next ones keep. */
    let drawn: Group[] = [];

    const groups = $derived.by(() => {
        const hub = input.scopeHub();
        const scope = input.scope();
        const next = scopeGroups(
            hub === null
                ? made
                : withHubs(made, {
                      hub,
                      config: input.merged(),
                      read: (one) => reader.read(one),
                      file: (one) => files.settingsOf(one)
                  }),
            scope,
            input.ground(),
            files.read(scope),
            repo
        );
        // The compare is no dependency: the rows above were made from every value it reads.
        drawn = untrack(() => heldGroups(drawn, next));
        return drawn;
    });

    /** The open findings of the scope: under a row, a file's line or the scope bar's file. */
    const placed = $derived(
        settingsFindings(findings.open(), groups, {
            target: (row) => openTarget(row.place.root, row.place.path, workspaces()),
            config: workspaces().config
        })
    );

    return {
        get made() {
            return made;
        },
        get groups() {
            return groups;
        },
        get placed() {
            return placed;
        }
    };
}
