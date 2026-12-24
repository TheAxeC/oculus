// Layer 2, server. The audit's publications section: the website's three generated files, built in
// memory from the files of every hub of the workspace (website/files.ts), against the files on disk
// at the paths `website.files` gives. A file that differs is one finding filed under the file, its
// signature reading the first place it differs at; while every setting the files are written from
// is set (`website.cv_sections`, `website.cv_lists`, `website.cv_fields`, `website.paper_fields`
// and `website.paper_list`) the finding offers Write the website, and otherwise it names the first
// of them unset. A manifest, a career row or a research line the website cannot be written with is
// a finding of its own, a research line in the Missing data section, the rest here; one about a
// manifest is of the hub that holds the manifest. The section runs for the primary hub alone, whose
// `website.folder` names the website: an empty folder checks nothing, a folder that is not there is
// one finding naming it, and a path of `website.files` that cannot be used is one finding naming
// its key, with none of the four files read.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse, YAMLError } from 'yaml';
import { rootOf } from '../../../data/helpers/hub-names.ts';
import type { Career, Collection, Person, Project } from '../../../data/model/index.ts';
import {
    cvSettingsHeld,
    type WebsiteSettings
} from '../../../data/sources/config/settings/files.ts';
import {
    fileIn,
    fileOf,
    isFolder,
    type AuditInput,
    type FindingHub,
    type Raised,
    sentence,
    scopeOf,
    slurp
} from './rules.ts';
import { differences, websiteFiles } from './website/files.ts';
import type { StageRules } from './website/papers.ts';
import { badPaths, readSite, websiteWhere, type Problem, type SiteFile } from './website/site.ts';

/** A hub of the workspace whose records the website lists: its folder, its place, its stages. */
export type SiteHub = FindingHub & { rules: StageRules };

/**
 * What the section checks: the website's setting, its folder on disk (the empty text when the
 * setting names none), the hubs of the workspace by their key, the projects and the collections of
 * all of them, and the people and the career file the CV is built from.
 */
export type WebsiteCheck = {
    setting: WebsiteSettings;
    dir: string;
    hubs: ReadonlyMap<string, SiteHub>;
    projects: readonly Project[];
    collections: readonly Collection[];
    people: readonly Person[];
    career: Career | null;
};

/** The scope a finding about the website itself is filed under. */
const WEBSITE = 'website';

/**
 * The website's own file at `at` in its folder, its research lines under `key`, read; when it does
 * not parse, the line the YAML parser stopped at, or `?` for an error that carries no position.
 */
function siteOf(dir: string, at: string, key: string): SiteFile | { unreadable: string } {
    const path = join(dir, at);
    if (!existsSync(path)) return readSite(undefined, at, key);
    try {
        return readSite(parse(slurp(path)), at, key);
    } catch (error) {
        return {
            unreadable:
                error instanceof YAMLError && error.linePos !== undefined
                    ? String(error.linePos[0].line)
                    : '?'
        };
    }
}

/**
 * The first setting the website's files cannot be written without, in the order a reader sets them
 * up, or the empty text when every one is set.
 */
function unsetSetting(setting: WebsiteSettings): string {
    if (setting.cvSections.length === 0) return 'website.cv_sections';
    if (!cvSettingsHeld(setting)) {
        return setting.cvLists.length === 0 ? 'website.cv_lists' : 'website.cv_fields';
    }
    if (setting.paperFields.length === 0) return 'website.paper_fields';
    if (setting.paperList === '') return 'website.paper_list';
    return '';
}

/** The manifest's key a finding about a manifest's record names. */
const RECORD = 'publication';

/**
 * A problem of the build as a finding: of its manifest when it names one, in the hub that holds the
 * manifest, else of the website.
 */
function raised(
    input: AuditInput,
    hubs: WebsiteCheck['hubs'],
    problem: Problem,
    where: string
): Raised {
    const { about } = problem;
    const of = about === null ? undefined : hubs.get(rootOf(about));
    return {
        ...(of === undefined ? {} : { of }),
        scope: about === null ? WEBSITE : scopeOf(about),
        where: about === null ? where : RECORD,
        kind: problem.kind ?? 'publink',
        ...(about === null ? { file: '' } : fileIn(of?.dir ?? input.hub, about, about.file)),
        ...sentence(problem.key, ...problem.args)
    };
}

/** The website's generated files against the files on disk, for the primary hub alone. */
export function publications(input: AuditInput, add: (f: Raised) => void): void {
    const check = input.website;
    if (check === null) return;
    if (check.setting.folder === null) return;
    const where = websiteWhere(check.setting.folder);
    if (!isFolder(check.dir)) {
        add({
            scope: WEBSITE,
            where,
            kind: 'publink',
            file: '',
            ...sentence('audit.msg_site_no_folder', where)
        });
        return;
    }
    const { files } = check.setting;
    const bad = badPaths(check.dir, files).at(0);
    if (bad !== undefined) {
        add({
            scope: WEBSITE,
            where: bad.key,
            kind: 'publink',
            file: '',
            ...sentence('audit.msg_site_bad_path', bad.key, bad.value)
        });
        return;
    }
    const site = siteOf(check.dir, files.site, check.setting.sitePrograms);
    if ('unreadable' in site) {
        add({
            scope: WEBSITE,
            where: files.site,
            kind: 'publink',
            file: fileOf(input.hub, join(check.dir, files.site)),
            ...sentence('audit.msg_site_unreadable', files.site, site.unreadable)
        });
        return;
    }
    const built = websiteFiles({
        primary: input.root,
        projects: check.projects,
        collections: check.collections,
        people: check.people,
        career: check.career,
        self: input.self,
        roles: input.rules.roles,
        kinds: check.setting.kinds,
        cvSections: check.setting.cvSections,
        cvLists: check.setting.cvLists,
        cvEntryFields: check.setting.cvEntryFields,
        cvFields: check.setting.cvFields,
        cvWords: check.setting.cvWords,
        paperFields: check.setting.paperFields,
        paperList: check.setting.paperList,
        codeLinkName: check.setting.codeLinkName,
        authorPlaces: check.setting.authorPlaces,
        codeStatuses: check.setting.codeStatuses,
        doiOrigin: check.setting.doiOrigin,
        fileHeader: check.setting.fileHeader,
        sitePrograms: check.setting.sitePrograms,
        rulesOf: (hub) => check.hubs.get(hub)?.rules ?? input.rules,
        site,
        paths: files
    });
    for (const problem of built.problems) add(raised(input, check.hubs, problem, where));
    const unset = unsetSetting(check.setting);
    const writable = unset === '';
    for (const file of built.files) {
        const path = join(check.dir, file.name);
        const found = differences(file.text, slurp(path), check.setting.paperFields);
        if (found.length === 0) continue;
        const place = found[0].place;
        add({
            scope: WEBSITE,
            where: file.name,
            kind: 'publink',
            file: fileOf(input.hub, path),
            ...(writable ? { action: 'website' as const } : {}),
            ...(place === ''
                ? writable
                    ? sentence('audit.msg_site_differs_whole', file.name)
                    : sentence('audit.msg_site_differs_whole_no_cv', file.name, unset)
                : writable
                  ? sentence('audit.msg_site_differs', file.name, place)
                  : sentence('audit.msg_site_differs_no_cv', file.name, unset, place))
        });
    }
}
