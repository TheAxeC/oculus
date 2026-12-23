// Layer 4, test. The Deposits tab of a workbench page, made from the shipped `workbench:` key of
// config/defaults/layout.yml: present, after Repositories and limited to its project's deposit,
// for a project with a deposit; absent for a project with none and for a folder opened for no
// project; present again when Reset layout remakes the page of a project that has one.

import { describe, expect, it } from 'vitest';
import type { Project } from '../../../../src/lib/data/model/index.ts';
import { engineDir, loadConfig } from '../../../../src/lib/data/sources/config.ts';
import type {
    FolderItem,
    FolderRef,
    Page
} from '../../../../src/lib/state/workbench/layout/index.ts';
import { tabsOf } from '../../../../src/lib/state/workbench/layout/index.ts';
import {
    createFolderPages,
    type FolderPagesDeps
} from '../../../../src/lib/state/workbench/layout/open/float/folder-opener.ts';
import type { FolderLayout } from '../../../../src/lib/state/workbench/layout/open/float/folder-store.ts';

const { config } = loadConfig(engineDir());

const FOLDER: FolderRef = { root: 'hub', path: 'projects/alpha' };

/** A project with the fields a deposit reads; the rest of the record is left out. */
function projectWith(fields: Partial<Project>): Project {
    return { id: 'hub:alpha', root: 'hub', title: 'Alpha', ...fields } as Project;
}

/** The pages made so far, and what Reset layout asked to remake, in place of the layout store. */
function harness(projects: Record<string, Project>) {
    const made: FolderLayout[] = [];
    const pages: Page[] = [];
    const folders = createFolderPages({
        config: () => config,
        roots: () => [{ key: 'hub', dir: '/hub' }],
        project: (id) => projects[id],
        layout: {
            openFolderPage: (spec) => {
                const layout = spec.make();
                if (layout === null) return null;
                made.push(layout);
                pages.push({
                    id: 'page',
                    label: spec.label,
                    workbench: layout.workbench,
                    folder: spec.folder,
                    item: spec.item
                });
                return { id: 'page', how: 'made' };
            },
            resetFolderPage: (_id, layout) => {
                made.push(layout);
                return true;
            },
            pageOf: (id) => pages.find((page) => page.id === id) ?? null,
            openView: () => ''
        } satisfies FolderPagesDeps['layout']
    });
    return { folders, made };
}

/** The views of the page made last, in order. */
function viewsOf(made: FolderLayout[]): string[] {
    const last = made.at(-1);
    return last === undefined ? [] : tabsOf(last.workbench.root).map((tab) => tab.view);
}

/** The project tab a page is opened for: the project `alpha` of the hub `hub`, by hub and key. */
function projectItem(): FolderItem {
    return { view: 'project', state: { hub: 'hub', key: 'alpha' } };
}

const WITH_DEPOSIT: [string, Partial<Project>][] = [
    ['a code folder', { codeFolder: true }],
    [
        'a code folder and a code_availability url',
        { codeFolder: true, codeAvailability: { url: 'https://github.com/a/b' } }
    ]
];

const WITHOUT_DEPOSIT: [string, Partial<Project>][] = [
    ['no code folder and no code_availability', {}],
    [
        'a code_availability url and no code folder',
        { codeAvailability: { url: 'https://github.com/a/b' } }
    ],
    ['a code_availability repo and no code folder', { codeAvailability: { repo: 'alpha-code' } }]
];

describe('the Deposits tab of a workbench page', () => {
    it.each(WITH_DEPOSIT)('follows Repositories for a project with %s', (_name, fields) => {
        const { folders, made } = harness({ 'hub:alpha': projectWith(fields) });
        folders.open(FOLDER, { item: projectItem() });
        const views = viewsOf(made);
        expect(views.indexOf('deposits')).toBe(views.indexOf('repositories') + 1);
        const tab = tabsOf(made[0].workbench.root).find((one) => one.view === 'deposits');
        expect(made[0].states[tab?.id ?? '']).toEqual({ project: 'hub:alpha' });
    });

    it.each(WITHOUT_DEPOSIT)('is absent for a project with %s', (_name, fields) => {
        const { folders, made } = harness({ 'hub:alpha': projectWith(fields) });
        folders.open(FOLDER, { item: projectItem() });
        expect(viewsOf(made)).not.toContain('deposits');
        expect(viewsOf(made)).toContain('repositories');
    });

    it('is absent for a folder opened for no project', () => {
        const { folders, made } = harness({ 'hub:alpha': projectWith({ codeFolder: true }) });
        folders.open(FOLDER);
        expect(viewsOf(made)).not.toContain('deposits');
    });

    it('is absent for a project the portfolio does not hold', () => {
        const { folders, made } = harness({});
        folders.open(FOLDER, { item: projectItem() });
        expect(viewsOf(made)).not.toContain('deposits');
    });

    it('comes back when Reset layout remakes the page of a project that has a deposit', () => {
        const { folders, made } = harness({ 'hub:alpha': projectWith({ codeFolder: true }) });
        folders.open(FOLDER, { item: projectItem() });
        expect(folders.reset('page')).toBe(true);
        expect(made).toHaveLength(2);
        expect(viewsOf(made)).toContain('deposits');
    });
});
