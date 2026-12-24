// Layer 2, route tests. The audit holds a hub to the conventions its own `audit:` setting names in
// its `.oculus/config.yml`, and to none it does not name: the files a project must hold, the
// headings a file must hold while a manifest key has a value and the folders a project at a stage
// is kept under. Each row is a hub in a scratch folder holding the setting and the projects' files,
// scanned with the setting read from that file (audit-fixture.ts); the open markers are
// audit-markers.test.ts's. A project of the tier `personal`, which
// `research_audit.skip_tiers` names, is held to none of them, and a part of the setting that is not
// of its shape is a finding of the hub while the rest of the setting runs.
//
// The website's three generated files are compared with what the hub's files give (G125): the files
// the generator writes give no finding, and a file that differs is one finding naming the file and
// the first place it differs at, the order of the sections, of the entries and of a links map
// counted and the order of the keys inside an entry not. The files are those the paths of
// `website.files` name; a path that cannot be used is one finding naming its key, and no file is
// read.
// @module-tag slow: its slowest case takes 1112 ms in a run of its own, and its cases time out
// under the load of a full run.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { parse, stringify } from 'yaml';
import type {
    AuditFinding,
    Collection,
    Person,
    Project
} from '../../../src/lib/data/model/index.ts';
import type {
    CvSection,
    CvWords,
    WebsiteKind
} from '../../../src/lib/data/sources/config/settings/files.ts';
import { auditRules, signatureOf } from '../../../src/lib/server/content/audit/rules.ts';
import { hubAuditSetting } from '../../../src/lib/server/content/audit/setting.ts';
import type { WebsiteCheck } from '../../../src/lib/server/content/audit/publications.ts';
import { websiteFiles } from '../../../src/lib/server/content/audit/website/files.ts';
import { readSite } from '../../../src/lib/server/content/audit/website/site.ts';
import { fixtureProject } from '../../fixtures/entities-fixture.ts';
import { it, plantScratch } from '../../fixtures/scratch.ts';
import { paperSettings } from '../../fixtures/hubs/website-hub.ts';
import { catalog, config, findingsOf, hubOf, projectAt, said } from './audit-fixture.ts';

/** A project read from a workspace repository in its own scratch folder holding the files given. */
function repositoryProject(files: Record<string, string>, folders: string[] = []): Project {
    const folder = plantScratch('oculus-audit-repo-', files, folders);
    return fixtureProject({
        id: 'hub:repository',
        root: 'hub',
        tier: 'research',
        stage: 'exploring',
        title: 'The repository',
        folder: '',
        file: '.oculus/project.yml',
        workspaceFolder: { root: folder, dir: folder }
    });
}

/** The scopes of the findings saying one sentence, at one place when `where` is given, sorted. */
function scopesSaying(found: AuditFinding[], message: string, where?: string): string[] {
    return found
        .filter((one) => one.message === message && (where === undefined || one.where === where))
        .map((one) => one.scope)
        .sort();
}

/**
 * The findings of a hub's projects of the kinds the setting raises, by scope: each catalog sentence
 * read as a pattern whose placeholders stand for any text, with the kind the rule files it under.
 */
function settingFindings(found: AuditFinding[], scope: string): AuditFinding[] {
    const ofSetting: [string, AuditFinding['kind']][] = [
        ['audit.msg_required_file', 'conform'],
        ['audit.msg_required_section', 'data'],
        ['audit.msg_stage_folder', 'manifest']
    ];
    const patterns = ofSetting.map(([key, kind]) => {
        const escaped = catalog[key].replace(/[.*+?^$()|[\]\\]/g, '\\$&');
        return { kind, pattern: new RegExp(`^${escaped.replace(/\{\d+\}/g, '.*')}$`) };
    });
    return found.filter(
        (one) =>
            one.scope === scope &&
            patterns.some(({ kind, pattern }) => one.kind === kind && pattern.test(one.message))
    );
}

describe('the required files of the audit', () => {
    const readme =
        'audit:\n  required_files:\n    - { file: README.md, stages: { not_flags: [terminal] } }\n';

    it('require a README of a project at a stage without the flag terminal, and of none at published or holding one', () => {
        const hub = hubOf(readme, { 'projects/c/README.md': '# C\n' });
        const projects = [
            projectAt('projects/a', { stage: 'nascent' }),
            projectAt('projects/b', { stage: 'published' }),
            projectAt('projects/c', { stage: 'nascent' })
        ];
        const found = findingsOf(hub, projects);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'README.md')).toEqual([
            'projects/a'
        ]);
    });

    it('require a file of a project at a stage a words list names, and of none at another stage', () => {
        const hub = hubOf(
            'audit:\n  required_files:\n    - { file: NOTES.md, stages: { words: [exploring] } }\n'
        );
        const projects = [
            projectAt('projects/a', { stage: 'exploring' }),
            projectAt('projects/b', { stage: 'nascent' })
        ];
        const found = findingsOf(hub, projects);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'NOTES.md')).toEqual([
            'projects/a'
        ]);
    });

    it('require a file a row with no condition names of every project lacking it', () => {
        const hub = hubOf('audit:\n  required_files:\n    - { file: LICENSE }\n', {
            'projects/c/LICENSE': 'MIT\n'
        });
        const projects = [
            projectAt('projects/a', { stage: 'nascent' }),
            projectAt('projects/b', { stage: 'published' }),
            projectAt('projects/c', { stage: 'nascent' })
        ];
        const found = findingsOf(hub, projects);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'LICENSE')).toEqual([
            'projects/a',
            'projects/b'
        ]);
    });

    it('require a file of a project at a flagged stage only while the project holds the folder the row names', () => {
        const hub = hubOf(
            'audit:\n  required_files:\n    - { file: code/README.md, stages: { flags: [live] }, folder: code }\n',
            {},
            ['projects/a/code', 'projects/c/code']
        );
        const projects = [
            projectAt('projects/a', { stage: 'exploring' }),
            projectAt('projects/b', { stage: 'exploring' }),
            projectAt('projects/c', { stage: 'nascent' })
        ];
        const found = findingsOf(hub, projects);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'code/README.md')).toEqual([
            'projects/a'
        ]);
    });

    it('require a file inside a folder of a hub project and of a workspace repository project holding the folder', () => {
        const hub = hubOf(
            'audit:\n  required_files:\n    - { file: code/README.md, folder: code }\n',
            {},
            ['projects/a/code']
        );
        const repository = repositoryProject({ 'code/main.py': 'print(1)\n' });
        const projects = [
            projectAt('projects/a', { stage: 'nascent' }),
            projectAt('projects/b', { stage: 'nascent' }),
            repository
        ];
        const found = findingsOf(hub, projects);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'code/README.md')).toEqual(
            [repository.workspaceFolder?.root ?? '', 'projects/a'].sort()
        );
    });

    it('require a file only of the hub projects under the folders a row names, and of no workspace repository project', () => {
        const hub = hubOf(
            'audit:\n  required_files:\n    - { file: README.md, folders: [{ root: hub, path: projects/manuscripts }] }\n'
        );
        const projects = [
            projectAt('projects/manuscripts/x', { stage: 'nascent' }),
            projectAt('projects/coauthor/y', { stage: 'nascent' }),
            repositoryProject({ 'code/main.py': 'print(1)\n' })
        ];
        const found = findingsOf(hub, projects);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'README.md')).toEqual([
            'projects/manuscripts/x'
        ]);
    });

    it('require a file of a project with no stage under a block that names only a not_ list', () => {
        const hub = hubOf(readme);
        const found = findingsOf(hub, [projectAt('projects/a')]);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'README.md')).toEqual([
            'projects/a'
        ]);
    });

    it('require no file of a project of the tier personal', () => {
        const hub = hubOf(readme);
        const found = findingsOf(hub, [
            projectAt('projects/a', { stage: 'nascent', tier: 'personal' })
        ]);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'README.md')).toEqual([]);
    });

    /** One row of a table of `tiers`: the row of the setting, the hub's projects, what it asks. */
    type TiersCase = {
        title: string;
        row: string;
        file: string;
        files: Record<string, string>;
        projects: Project[];
        scopes: string[];
    };

    it.each<TiersCase>([
        {
            title: 'of a project of a tier the words list names that lacks the file, and of no other',
            row: '{ file: present/present.yml, tiers: { words: [research] } }',
            file: 'present/present.yml',
            files: { 'projects/b/present/present.yml': 'title: B\n' },
            projects: [
                projectAt('projects/a', { stage: 'nascent' }),
                projectAt('projects/b', { stage: 'nascent' }),
                projectAt('projects/c', { stage: 'nascent', tier: 'software' })
            ],
            scopes: ['projects/a']
        },
        {
            title: 'of no project with no tier under a words list',
            row: '{ file: present/present.yml, tiers: { words: [research] } }',
            file: 'present/present.yml',
            files: {},
            projects: [projectAt('projects/a', { stage: 'nascent', tier: undefined })],
            scopes: []
        },
        {
            title: 'of a project of another tier and of one with no tier under a not_words list',
            row: '{ file: NOTES.md, tiers: { not_words: [software] } }',
            file: 'NOTES.md',
            files: {},
            projects: [
                projectAt('projects/a', { stage: 'nascent' }),
                projectAt('projects/b', { stage: 'nascent', tier: 'software' }),
                projectAt('projects/c', { stage: 'nascent', tier: undefined })
            ],
            scopes: ['projects/a', 'projects/c']
        },
        {
            title: 'only of a project meeting both the tiers and the stages of the row',
            row: '{ file: NOTES.md, tiers: { words: [research] }, stages: { words: [exploring] } }',
            file: 'NOTES.md',
            files: {},
            projects: [
                projectAt('projects/a', { stage: 'exploring' }),
                projectAt('projects/b', { stage: 'nascent' }),
                projectAt('projects/c', { stage: 'exploring', tier: 'software' })
            ],
            scopes: ['projects/a']
        },
        {
            title: 'of no project of a tier skip_tiers names, though the row names that tier',
            row: '{ file: NOTES.md, tiers: { words: [personal] } }',
            file: 'NOTES.md',
            files: {},
            projects: [projectAt('projects/a', { stage: 'nascent', tier: 'personal' })],
            scopes: []
        }
    ])('require a file $title', ({ row, file, files, projects, scopes }) => {
        const found = findingsOf(
            hubOf(`audit:\n  required_files:\n    - ${row}\n`, files),
            projects
        );
        expect(found.filter((one) => one.scope === '.oculus/config.yml')).toEqual([]);
        expect(scopesSaying(found, said('audit.msg_required_file'), file)).toEqual(scopes);
    });
});

describe('the required sections of the audit', () => {
    const data =
        'audit:\n  required_sections:\n    - { file: README.md, heading: "## Data", key: datasets }\n';
    const message = said('audit.msg_required_section', 'datasets', 'README.md', '## Data');

    /** The scopes a datasets manifest and a README of the given text give the finding for. */
    function sectionScopes(readmes: Record<string, string | null>, manifest: string): string[] {
        const files: Record<string, string> = {};
        for (const [folder, text] of Object.entries(readmes)) {
            files[`${folder}/project.yml`] = manifest;
            if (text !== null) files[`${folder}/README.md`] = text;
        }
        const hub = hubOf(data, files);
        const projects = Object.keys(readmes).map((folder) =>
            projectAt(folder, { stage: 'nascent' })
        );
        return scopesSaying(findingsOf(hub, projects), message);
    }

    it('require the heading of a project whose manifest lists datasets, a line that is the heading or starts with it and a space holding it', () => {
        const scopes = sectionScopes(
            {
                'projects/none': null,
                'projects/other': '# Title\n\nNo data here.\n',
                'projects/exact': '# Title\n\n## Data\n',
                'projects/longer': '# Title\n\n## Data + reproduction\n',
                'projects/database': '# Title\n\n## Database\n',
                'projects/deeper': '# Title\n\n### Data notes\n'
            },
            'datasets: [d1]\n'
        );
        expect(scopes).toEqual([
            'projects/database',
            'projects/deeper',
            'projects/none',
            'projects/other'
        ]);
    });

    it('require no heading of a project whose manifest lists no dataset or does not parse', () => {
        expect(sectionScopes({ 'projects/a': '# A\n' }, 'datasets: []\n')).toEqual([]);
        expect(sectionScopes({ 'projects/a': '# A\n' }, 'title: A\n')).toEqual([]);
        expect(sectionScopes({ 'projects/a': '# A\n' }, 'datasets: [d1\n  : :\n')).toEqual([]);
    });

    it('require the heading by a dotted key holding a text, a number or true, and not false, a map or an empty text', () => {
        const row =
            'audit:\n  required_sections:\n    - { file: README.md, heading: "## Code", key: code_availability.status }\n';
        const values: Record<string, string> = {
            deposited: 'deposited',
            empty: '""',
            number: '3',
            yes: 'true',
            no: 'false',
            map: '{ at: x }'
        };
        const files: Record<string, string> = {};
        for (const [name, value] of Object.entries(values)) {
            files[`projects/${name}/project.yml`] = `code_availability:\n  status: ${value}\n`;
        }
        const hub = hubOf(row, files);
        const projects = Object.keys(values).map((name) =>
            projectAt(`projects/${name}`, { stage: 'nascent' })
        );
        const found = findingsOf(hub, projects);
        const key = said(
            'audit.msg_required_section',
            'code_availability.status',
            'README.md',
            '## Code'
        );
        expect(scopesSaying(found, key)).toEqual([
            'projects/deposited',
            'projects/number',
            'projects/yes'
        ]);
    });

    it('require the heading only of the projects under the folders a row names', () => {
        const row =
            'audit:\n  required_sections:\n    - { file: README.md, heading: "## Data", key: datasets, folders: [{ root: hub, path: projects/manuscripts }, { root: hub, path: projects/archive }] }\n';
        const hub = hubOf(row, {
            'projects/coauthor/published/2025/x/project.yml': 'datasets: [d1]\n',
            'projects/manuscripts/x/project.yml': 'datasets: [d1]\n'
        });
        const projects = [
            projectAt('projects/coauthor/published/2025/x', { stage: 'published' }),
            projectAt('projects/manuscripts/x', { stage: 'published' })
        ];
        expect(scopesSaying(findingsOf(hub, projects), message)).toEqual([
            'projects/manuscripts/x'
        ]);
    });

    it('require no heading of a project of the tier personal', () => {
        const hub = hubOf(data, { 'projects/a/project.yml': 'datasets: [d1]\n' });
        const project = projectAt('projects/a', { stage: 'nascent', tier: 'personal' });
        expect(scopesSaying(findingsOf(hub, [project]), message)).toEqual([]);
    });
});

describe('the website of the audit', () => {
    /** The user, the person the website is written for. */
    const me: Person = {
        id: 'hub:me',
        root: 'hub',
        name: 'A. Me',
        family: 'Me',
        affiliations: [],
        links: [],
        self: true,
        projectIds: []
    };
    const self = new Set([me.id]);
    /** The website's sections: journal papers and conference papers, by form. */
    const kinds: WebsiteKind[] = [
        { kind: 'journal', forms: ['journal'] },
        { kind: 'conference', forms: ['conference'] }
    ];
    /** The CV's one section, its words empty, since no row here prints a period. */
    const cvSections: CvSection[] = [{ key: 'news', fields: ['title'] }];
    const cvWords: CvWords = { months: [], open_end: '', award_time: '' };
    /** The four paths of `website.files` the check reads unless a case names its own. */
    const PATHS = {
        site: '_data/website.yml',
        cv: '_data/data.yml',
        papers: '_data/publications.yml',
        industry: '_data/industry.yml'
    };
    const { site: SITE_PATH, cv: CV_PATH, papers: PAPERS_PATH } = PATHS;
    /** A published paper the user leads, of the form given, ranked in its section by `rank`. */
    const paper = (folder: string, form: string, rank: number): Project =>
        projectAt(folder, {
            stage: 'published',
            form,
            lead: [me.id],
            publication: { authors: `A. Me and the authors of ${folder}`, book: 'A venue', rank }
        });
    const projects = [
        paper('projects/first', 'journal', 1),
        paper('projects/second', 'journal', 2),
        paper('projects/third', 'conference', 1)
    ];
    /** The website's own file. */
    const siteText = 'programs: {}\n';
    const papersPath = PAPERS_PATH;

    /** The three files the hub's files give, by their path in the website's folder. */
    function generated(
        paths = PATHS,
        from: readonly Project[] = projects,
        site = readSite(parse(siteText), paths.site, 'programs')
    ): Record<string, string> {
        const built = websiteFiles({
            primary: 'hub',
            projects: from,
            collections: [],
            people: [me],
            career: null,
            self,
            roles: auditRules(config).roles,
            kinds,
            cvSections,
            cvWords,
            ...paperSettings,
            rulesOf: () => auditRules(config),
            site,
            paths
        });
        return Object.fromEntries(built.files.map((file) => [file.name, file.text]));
    }

    /**
     * A hub whose website folder `site` holds the website's own file, its text `own` at the path
     * `at`, and the files given.
     */
    function siteHub(files: Record<string, string>, own = siteText, at = SITE_PATH): string {
        const placed: Record<string, string> = { [`site/${at}`]: own };
        for (const [name, text] of Object.entries(files)) placed[`site/${name}`] = text;
        return hubOf('', placed, ['site']);
    }

    /** The check of the website in the folder `folder` of the hub, with the paths given. */
    function checkOf(hub: string, folder = 'site', files = PATHS): WebsiteCheck {
        return {
            setting: {
                folder: folder === '' ? null : { path: folder },
                cv: '',
                kinds,
                cvSections,
                cvWords,
                files,
                ...paperSettings
            },
            dir: folder === '' ? '' : join(hub, folder),
            hubs: new Map(),
            projects,
            collections: [],
            people: [me],
            career: null
        };
    }

    /** The website's findings of the audit of a hub with the check and the collections given. */
    function websiteFindings(
        hub: string,
        check: WebsiteCheck,
        user = self,
        collections: Collection[] = []
    ): AuditFinding[] {
        const all = findingsOf(hub, projects, true, { ...check, collections }, user, collections);
        return all.filter((one) => one.kind === 'publink');
    }

    /**
     * The signature of the finding that the publications file differs, first at `place`: the place
     * is no part of the sentence, so the signature is what tells one place from another.
     */
    function differsAt(place: string): string {
        return signatureOf('website', papersPath, 'publink', 'audit.msg_site_differs', [
            papersPath,
            place
        ]);
    }

    /** The publications file with its value changed by `change`, as a YAML text. */
    function papersWith(
        change: (value: Record<string, unknown>) => Record<string, unknown>
    ): string {
        return stringify(change(parse(generated()[papersPath]) as Record<string, unknown>));
    }

    /** A section of the publications file's value, as the generator writes it. */
    type Section = { papers: Record<string, unknown>[] };

    it('find nothing when the three files on disk are the files the hub gives', () => {
        const hub = siteHub(generated());
        expect(websiteFindings(hub, checkOf(hub))).toEqual([]);
    });

    it('say the row and the section of an entry naming a section website.cv_sections lacks', () => {
        const hub = siteHub(generated());
        const talks = {
            id: 'hub:talks',
            root: 'hub',
            title: 'Talks',
            file: '',
            entries: [
                {
                    id: 'hub:a-talk',
                    root: 'hub',
                    title: 'A talk',
                    file: '',
                    index: 0,
                    fields: { lead: ['me'], cv_section: 'nowhere' }
                }
            ]
        } as Collection;
        const found = websiteFindings(hub, checkOf(hub), self, [talks]);
        expect(found.map((one) => [one.scope, one.where, one.message])).toEqual([
            ['website', 'site', said('audit.msg_cv_unknown_section', 'talks.a-talk', 'nowhere')]
        ]);
    });

    it('name a file whose authors differ at the first place they differ, offering Write the website', () => {
        const files = generated();
        const changed = papersWith((value) => {
            const journal = value.journal as Section;
            journal.papers[0].authors = 'Someone else';
            return value;
        });
        const hub = siteHub({ ...files, [papersPath]: changed });
        const found = websiteFindings(hub, checkOf(hub));
        expect(
            found.map((one) => [one.where, one.message, one.signature, one.action, one.file])
        ).toEqual([
            [
                papersPath,
                said('audit.msg_site_differs'),
                differsAt('journal.papers.0.authors'),
                'website',
                `site/${papersPath}`
            ]
        ]);
    });

    it('name a file that differs and offer no action while website.cv_sections holds no section', () => {
        const changed = papersWith((value) => {
            const journal = value.journal as Section;
            journal.papers[0].authors = 'Someone else';
            return value;
        });
        const hub = siteHub({ ...generated(), [papersPath]: changed });
        const held = checkOf(hub);
        const found = websiteFindings(hub, {
            ...held,
            setting: { ...held.setting, cvSections: [] }
        });
        expect(found.map((one) => one.message)).toContain(
            said('audit.msg_site_differs_no_cv', papersPath, 'website.cv_sections')
        );
        expect(found.filter((one) => one.action === 'website')).toEqual([]);
    });

    it('name a file that differs and offer no action while website.paper_fields holds no row', () => {
        const changed = papersWith((value) => {
            const journal = value.journal as Section;
            journal.papers[0].authors = 'Someone else';
            return value;
        });
        const hub = siteHub({ ...generated(), [papersPath]: changed });
        const held = checkOf(hub);
        const found = websiteFindings(hub, {
            ...held,
            setting: { ...held.setting, paperFields: [] }
        });
        expect(found.find((one) => one.where === papersPath)?.message).toBe(
            said('audit.msg_site_differs_no_cv', papersPath, 'website.paper_fields')
        );
        expect(found.filter((one) => one.action === 'website')).toEqual([]);
    });

    it('count the order of the sections and of the entries, and not the order of the keys inside an entry', () => {
        const files = generated();
        const keysTurned = papersWith((value) => {
            const journal = value.journal as Section;
            journal.papers = journal.papers.map((entry) =>
                Object.fromEntries(Object.entries(entry).reverse())
            );
            return value;
        });
        const turned = siteHub({ ...files, [papersPath]: keysTurned });
        expect(websiteFindings(turned, checkOf(turned))).toEqual([]);

        const entriesSwapped = papersWith((value) => {
            const journal = value.journal as Section;
            journal.papers.reverse();
            return value;
        });
        const swapped = siteHub({ ...files, [papersPath]: entriesSwapped });
        expect(websiteFindings(swapped, checkOf(swapped)).map((one) => one.signature)).toEqual([
            differsAt('journal.papers.0.authors')
        ]);

        const sectionsSwapped = papersWith(({ journal, ...rest }) => ({ ...rest, journal }));
        const moved = siteHub({ ...files, [papersPath]: sectionsSwapped });
        expect(websiteFindings(moved, checkOf(moved)).map((one) => one.signature)).toEqual([
            differsAt('journal')
        ]);
    });

    it('name a file that is missing or does not parse as differing as a whole', () => {
        const files = generated();
        const hub = siteHub({ ...files, [papersPath]: 'journal: [a\n  : :\n', [CV_PATH]: '' });
        const found = websiteFindings(hub, checkOf(hub));
        expect(found.map((one) => one.message).sort()).toEqual(
            [
                said('audit.msg_site_differs_whole', CV_PATH),
                said('audit.msg_site_differs_whole', papersPath)
            ].sort()
        );
    });

    it('check nothing while the setting names no folder, and name a folder that is not there', () => {
        const hub = siteHub({});
        expect(websiteFindings(hub, checkOf(hub, ''))).toEqual([]);
        const missing = websiteFindings(hub, checkOf(hub, 'elsewhere'));
        expect(missing.map((one) => [one.where, one.message])).toEqual([
            ['elsewhere', said('audit.msg_site_no_folder', 'elsewhere')]
        ]);
    });

    it('name a user who is not known and compare no file', () => {
        const hub = siteHub({});
        const found = websiteFindings(hub, checkOf(hub), new Set());
        expect(found.map((one) => one.message)).toEqual([said('audit.msg_site_no_person')]);
    });

    it("raise nothing about a title or a CV value of the website's own file", () => {
        const own = `${siteText}sections:\n  publications: A title\ncv:\n  author: An author\n`;
        const hub = siteHub(generated(), own);
        expect(websiteFindings(hub, checkOf(hub))).toEqual([]);
    });

    it('compare the file website.files names, and leave the path it replaces alone', () => {
        const paths = { ...PATHS, papers: 'data/papers.yml' };
        const files = generated(paths);
        const hub = siteHub({ ...files, 'data/papers.yml': 'journal: []\n' });
        expect(websiteFindings(hub, checkOf(hub, 'site', paths)).map((one) => one.where)).toEqual([
            'data/papers.yml'
        ]);
        const same = siteHub(files);
        expect(websiteFindings(same, checkOf(same, 'site', paths))).toEqual([]);
    });

    it("name the configured path of the website's own file for a research line its programs: lacks", () => {
        const paths = { ...PATHS, site: 'data/own.yml' };
        const lined: Project = projectAt('projects/lined', {
            stage: 'published',
            form: 'journal',
            lead: [me.id],
            publication: { authors: 'A. Me', book: 'A venue', rank: 3, program: ['a-line'] }
        });
        const site = readSite(parse(siteText), paths.site, 'programs');
        const hub = siteHub(generated(paths, [lined], site), siteText, paths.site);
        const check = { ...checkOf(hub, 'site', paths), projects: [lined] };
        const found = findingsOf(hub, [lined], true, check, self);
        expect(
            scopesSaying(found, said('audit.msg_site_program', 'a-line', 'data/own.yml'))
        ).toEqual(['projects/lined']);
    });

    /** The paths of each case of a path that cannot be used, and the key its finding names. */
    const BAD: { row: string; files: Partial<typeof PATHS>; key: string; value: string }[] = [
        {
            row: 'a path out of the folder',
            files: { cv: '../outside.yml' },
            key: 'website.files.cv',
            value: '../outside.yml'
        },
        {
            row: 'an empty path',
            files: { papers: '' },
            key: 'website.files.papers',
            value: ''
        },
        {
            row: 'two keys naming one file',
            files: { site: CV_PATH },
            key: 'website.files.site',
            value: CV_PATH
        }
    ];

    for (const { row, files, key, value } of BAD) {
        it(`give one finding naming the key of a path that cannot be used and read no file: ${row}`, () => {
            // A website's own file that does not parse is a finding of its own once it is read.
            const hub = siteHub(generated(), 'programs: [a\n  : :\n');
            const check = checkOf(hub, 'site', { ...PATHS, ...files });
            expect(websiteFindings(hub, check).map((one) => [one.where, one.message])).toEqual([
                [key, said('audit.msg_site_bad_path', key, value)]
            ]);
        });
    }
});

describe('the collection files of the audit', () => {
    /** A collection of the hub with no entries, read from the file given. */
    const collectionOf = (id: string, file: string): Collection => ({
        id: `hub:${id}`,
        root: 'hub',
        title: id,
        file,
        entries: []
    });

    it('name a collection file that is not there, and give none for the hubs collection, which names no file', () => {
        const hub = hubOf('');
        const found = findingsOf(hub, [], true, null, new Set<string>(), [
            collectionOf('talks', join(hub, '.oculus/data/talks.yml')),
            collectionOf('hubs', '')
        ]);
        expect(
            found
                .filter((one) => one.message === said('audit.msg_collection_missing'))
                .map((one) => one.scope)
        ).toEqual(['talks']);
    });
});

describe('the stage folders of the audit', () => {
    const row = (folder: string): string =>
        `audit:\n  stage_folders:\n    - { stages: { words: [published] }, folders: [{ root: hub, path: ${folder} }, { root: hub, path: projects/coauthor }] }\n`;
    const message = said(
        'audit.msg_stage_folder',
        'published',
        "['projects/archive/published', 'projects/coauthor']"
    );

    it('name a published project under none of the folders, matched by whole path segments, with the folder written with or without its trailing slash', () => {
        for (const folder of ['projects/archive/published', 'projects/archive/published/']) {
            const projects = [
                projectAt('projects/active/x', { stage: 'published' }),
                projectAt('projects/archive/published/x', { stage: 'published' }),
                projectAt('projects/coauthor/published/2025/x', { stage: 'published' }),
                projectAt('projects/archive/published-old/x', { stage: 'published' })
            ];
            expect(scopesSaying(findingsOf(hubOf(row(folder)), projects), message)).toEqual([
                'projects/active/x',
                'projects/archive/published-old/x'
            ]);
        }
    });

    it('name no project at a stage the row does not name, and no workspace repository project', () => {
        const projects = [
            projectAt('projects/active/x', { stage: 'submitted' }),
            { ...repositoryProject({ 'README.md': '# R\n' }), stage: 'published' }
        ];
        const found = findingsOf(hubOf(row('projects/archive/published')), projects);
        const folders = "['projects/archive/published', 'projects/coauthor']";
        for (const stage of ['submitted', 'published']) {
            expect(scopesSaying(found, said('audit.msg_stage_folder', stage, folders))).toEqual([]);
        }
    });

    it('name no project of the tier personal', () => {
        const project = projectAt('projects/active/x', { stage: 'published', tier: 'personal' });
        expect(
            scopesSaying(findingsOf(hubOf(row('projects/archive/published')), [project]), message)
        ).toEqual([]);
    });
});

describe('the shape of the audit setting', () => {
    const broken = `audit:
  required_files:
    - { stages: { flags: [live] } }
    - { file: README.md }
  required_sections: x
  stage_folders:
    - { stages: { words: [published] } }
  deposit_freshness: 3
  colour: 1
`;
    const keys = [
        'audit.required_files.0.file',
        'audit.required_sections',
        'audit.stage_folders.0.folders',
        'audit.deposit_freshness',
        'audit.colour'
    ];

    /** The dotted keys the hub's shape findings name, each saying the hub's settings file. */
    function shapeKeys(found: AuditFinding[]): string[] {
        const shaped = found.filter((one) => one.scope === '.oculus/config.yml');
        for (const one of shaped) {
            expect(one.message).toBe(
                said('audit.msg_setting_shape', '.oculus/config.yml', one.where)
            );
        }
        return shaped.map((one) => one.where).sort();
    }

    it('give a hub that sets no audit: none of the findings of the setting', () => {
        const hub = hubOf('', { 'projects/a/project.yml': 'datasets: [d1]\n' }, [
            'projects/a/code'
        ]);
        const projects = [
            projectAt('projects/a', { stage: 'nascent' }),
            projectAt('projects/active/b', { stage: 'published' })
        ];
        const found = findingsOf(hub, projects);
        expect(found.filter((one) => one.kind === 'conform' || one.kind === 'publink')).toEqual([]);
        expect(settingFindings(found, 'projects/a')).toEqual([]);
        expect(settingFindings(found, 'projects/active/b')).toEqual([]);
    });

    it('name each part that is not of its shape in the hub settings file and run the rows that are, on the primary hub and on another', () => {
        for (const primary of [true, false]) {
            const hub = hubOf(broken);
            const found = findingsOf(hub, [projectAt('projects/a', { stage: 'nascent' })], primary);
            expect(shapeKeys(found)).toEqual([...keys].sort());
            expect(scopesSaying(found, said('audit.msg_required_file'), 'README.md')).toEqual([
                'projects/a'
            ]);
        }
    });

    it.each(['true', 'false'])('take deposit_freshness: %s as a part of its shape', (value) => {
        const found = findingsOf(hubOf(`audit:\n  deposit_freshness: ${value}\n`), []);
        expect(shapeKeys(found)).toEqual([]);
    });

    it("take deposit_freshness from the shipped configuration for a hub that does not set it, and the hub's own value over it", () => {
        const silent = hubOf('');
        const set = hubOf('audit:\n  deposit_freshness: true\n');
        const shipped = (value: boolean): Record<string, unknown> => ({
            audit: { deposit_freshness: value }
        });
        expect([
            hubAuditSetting(silent, shipped(false)).depositFreshness,
            hubAuditSetting(silent, shipped(true)).depositFreshness,
            hubAuditSetting(set, shipped(false)).depositFreshness
        ]).toEqual([false, true, true]);
    });

    it.each([
        { name: 'a list in place of a block', tiers: '[research]' },
        { name: 'a block naming flags', tiers: '{ flags: [default] }' }
    ])('name $name under tiers and run the next row of required_files', ({ tiers }) => {
        const setting = `audit:
  required_files:
    - { file: present/present.yml, tiers: ${tiers} }
    - { file: README.md }
`;
        const found = findingsOf(hubOf(setting), [projectAt('projects/a', { stage: 'nascent' })]);
        expect(shapeKeys(found)).toEqual(['audit.required_files.0.tiers']);
        expect(scopesSaying(found, said('audit.msg_required_file'), 'present/present.yml')).toEqual(
            []
        );
        expect(scopesSaying(found, said('audit.msg_required_file'), 'README.md')).toEqual([
            'projects/a'
        ]);
    });

    it('hold a project of the tier personal to no key of the setting set at once', () => {
        const all = `audit:
  required_files:
    - { file: README.md, stages: { not_flags: [terminal] } }
    - { file: LICENSE }
    - { file: code/README.md, folder: code }
  required_sections:
    - { file: README.md, heading: "## Data", key: datasets }
  stage_folders:
    - { stages: { words: [published] }, folders: [{ root: hub, path: projects/archive }] }
`;
        const hub = hubOf(all, { 'projects/active/x/project.yml': 'datasets: [d1]\n' }, [
            'projects/active/x/code'
        ]);
        const personal = projectAt('projects/active/x', {
            stage: 'published',
            form: 'journal',
            tier: 'personal'
        });
        expect(settingFindings(findingsOf(hub, [personal]), 'projects/active/x')).toEqual([]);
    });
});
