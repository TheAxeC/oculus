// Layer 2, data test. The website's files built over a workspace of several hubs: the projects of
// every hub are listed, the primary hub's first among equals, a key a career row names is looked up
// in the primary hub first and in the others after it, the records of a hub of someone else that do
// not name the user are left out, and the audit compares the files on disk
// with the same files, naming the hub of a manifest it has a finding about.
//
// The primary hub is the copy of the demo hub tests/fixtures/hubs/website-hub.ts builds. The hubs
// `lab`, `annex` and `student` hold the manifests given here and Oculus's own settings alone.
// @module-tag slow: its cases run past the default timeout under the load of the whole suite.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { beforeAll, describe, expect } from 'vitest';
import type { AuditFinding, Collection } from '../../../src/lib/data/model/index.ts';
import { it } from '../../fixtures/scratch.ts';
import {
    build,
    CV_PATH,
    INDUSTRY_PATH,
    manifest,
    PAPERS_PATH,
    saying,
    SITE,
    SITE_PATH,
    websiteWorld,
    type Built
} from '../../fixtures/hubs/website-hub.ts';
import { published } from '../hubs/hubs-fixture.ts';

/** A manifest of a tool with a CV record: its key, title and period. */
const tool = (id: string, title: string, when: string): string =>
    `id: ${id}\ntier: personal\nstage: released\ntitle: ${title}\nlead: [rivera-lab]\ncv:\n  when: ${when}\n  url: https://example.org/${id}\n`;

/** A published paper the user leads. */
const paper = (id: string, more = ''): string =>
    manifest(id, 'published', 'conference', 'rivera-lab', `publication:\n  authors: Lab\n${more}`);

const LAB = {
    'lab-tool': tool('lab-tool', 'A tool of the lab', '2016'),
    'shared-tool': tool('shared-tool', 'The shared tool of the lab', '2015'),
    'lab-paper': paper('lab-paper'),
    'lab-stopped': manifest(
        'lab-stopped',
        'stopped',
        'journal',
        'rivera-lab',
        'publication:\n  authors: Lab\n'
    )
};
const ANNEX = { 'shared-tool': tool('shared-tool', 'The shared tool of the annex', '2014') };

/** A hub of someone else: a paper the user supervises, and a paper and a tool without the user. */
const STUDENT = {
    supervised: manifest(
        'supervised',
        'published',
        'journal',
        'dana-example',
        'supervisors: [rivera-lab]\npublication:\n  authors: Student\n'
    ),
    alone: manifest(
        'alone',
        'published',
        'conference',
        'dana-example',
        'publication:\n  authors: Student\n'
    ),
    'alone-stopped': manifest(
        'alone-stopped',
        'stopped',
        'journal',
        'dana-example',
        'publication:\n  authors: Student\n'
    ),
    'alone-tool': tool('alone-tool', 'A tool of the student', '2013').replace(
        'rivera-lab',
        'dana-example'
    )
};

/** The titles of the papers of a section of the publications. */
function papersOf(from: Built, key: string): string[] {
    const { papers } = from.files[PAPERS_PATH][key] as { papers: { title: string }[] };
    return papers.map((one) => one.title);
}

/** The files with two talks, one led by the user and one by `other`, in a collection of `hub`. */
function withTalks(hub: string, other: string): Built {
    const talk = (key: string, lead: string): Collection['entries'][number] => ({
        id: `${hub}:${key}`,
        root: hub,
        title: key,
        file: '',
        index: 0,
        fields: { title: key, cv_section: 'academic', lead: [lead] }
    });
    const talks = {
        id: `${hub}:talks`,
        root: hub,
        title: 'Talks',
        file: '',
        entries: [talk('talk-mine', 'rivera-lab'), talk('talk-other', other)]
    } as unknown as Collection;
    return build({ ...world.input, collections: [talks] });
}

let world: ReturnType<typeof websiteWorld>;
let built: Built;

/** The rows of a section of the CV, or of a section of the employer CV `employer`. */
function rowsOf(from: Built, key: string): Record<string, unknown>[] {
    return (from.files[CV_PATH][key] as { content: Record<string, unknown>[] }).content;
}

/** The files with an employer CV whose one project row names the record `key`. */
function naming(key: string): Built {
    const career = world.input.career;
    if (career === null) throw new Error('the copy holds a career file');
    const profiles = {
        employer: { projects: { content: [{ title: 'A row', records: [key] }] } }
    };
    return build({
        ...world.input,
        career: { ...career, sections: { ...career.sections, profiles } }
    });
}

/** The employer CV's project row of `naming`. */
function namedRow(from: Built): Record<string, unknown> {
    const { profiles } = from.files[INDUSTRY_PATH] as {
        profiles: { employer: { projects: { content: Record<string, unknown>[] } } };
    };
    return profiles.employer.projects.content[0];
}

beforeAll(() => {
    world = websiteWorld({ lab: LAB, annex: ANNEX, student: STUDENT });
    built = build(world.input);
});

describe('the website of a workspace of several hubs', () => {
    it('lists the tools and the papers of every hub', () => {
        expect(rowsOf(built, 'projects').map((one) => [one.title, one.duration])).toEqual([
            ['A tool of the lab', '2016'],
            ['The shared tool of the lab', '2015'],
            ['The shared tool of the annex', '2014']
        ]);
        const { papers } = built.files[PAPERS_PATH].conference as { papers: { title: string }[] };
        expect(papers.map((one) => one.title)).toContain('The paper lab-paper');
    });

    it('takes from a hub of someone else the records that name the user alone, with no finding', () => {
        expect(papersOf(built, 'journal')).toContain('The paper supervised');
        expect(papersOf(built, 'conference')).not.toContain('The paper alone');
        expect(rowsOf(built, 'projects').map((one) => one.title)).not.toContain(
            'A tool of the student'
        );
        expect(built.problems.filter((one) => one[0].startsWith('student:'))).toEqual([]);
        expect(saying(built, 'audit.msg_cv_no_self')).toEqual([]);
    });

    it('leaves an entry that does not name the user off the CV, a finding in the primary hub', () => {
        const own = withTalks('hub', 'dana-example');
        expect(rowsOf(own, 'academic').map((one) => one.title)).toEqual(['talk-mine']);
        expect(saying(own, 'audit.msg_cv_no_self')).toEqual([['talks.talk-other']]);
    });

    it('reports a record that forgets the user in another hub that holds one the user leads', () => {
        const from = withTalks('student', 'dana-example');
        expect(rowsOf(from, 'academic').map((one) => one.title)).toEqual(['talk-mine']);
        expect(saying(from, 'audit.msg_cv_no_self')).toEqual([
            ['talks.talk-other (student)'],
            ['projects.alone-tool (student)']
        ]);
        const papers = from.problems.filter((one) => one[1] === 'audit.msg_site_no_self');
        expect(papers.map((one) => one[0])).toContain('student:alone');
    });

    it("keeps the primary hub's entries before those of the hubs listed before it", () => {
        const { projects } = world.input;
        const turned = build({ ...world.input, projects: [...projects].reverse() });
        const { papers } = turned.files[PAPERS_PATH].conference as { papers: { title: string }[] };
        expect(papers.at(-1)?.title).toBe('The paper lab-paper');
    });

    it('fills a career row from the record of the one other hub that holds the key it names', () => {
        const from = naming('lab-tool');
        expect(namedRow(from)).toEqual({
            title: 'A row',
            url: 'https://example.org/lab-tool',
            duration: '2016'
        });
        expect(saying(from, 'audit.msg_cv_unknown_record')).toEqual(
            saying(built, 'audit.msg_cv_unknown_record')
        );
    });

    it('takes nothing from a key two other hubs hold, and names both with their hubs', () => {
        const from = naming('shared-tool');
        expect(namedRow(from)).toEqual({ title: 'A row' });
        expect(saying(from, 'audit.msg_cv_key_twice')).toEqual([
            [
                'shared-tool',
                'projects.shared-tool (annex)',
                'projects.shared-tool (lab)',
                'profiles.employer.projects.0'
            ]
        ]);
    });

    it("takes the primary hub's record of a key another hub holds too", () => {
        const own = world.input.projects.find((one) => one.id === 'lab:shared-tool');
        if (own === undefined) throw new Error('the lab holds the shared tool');
        const mine = { ...own, id: 'hub:shared-tool', root: 'hub', cv: { when: '2020' } };
        const held = world.input;
        world = { ...world, input: { ...held, projects: [...held.projects, mine] } };
        const from = naming('shared-tool');
        world = { ...world, input: held };
        expect(namedRow(from)).toEqual({ title: 'A row', duration: '2020' });
        expect(saying(from, 'audit.msg_cv_key_twice')).toEqual([]);
    });

    it('is compared by the audit with the files of every hub, a finding naming the hub it is of', () => {
        const plant = (name: string, text: string): void => {
            const path = join(world.hub, 'site', name);
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(path, text);
        };
        plant(SITE_PATH, SITE);
        for (const [name, text] of Object.entries(built.texts)) plant(name, text);
        const { audit } = published(world.folders, 'hub');
        const of = (test: (one: AuditFinding) => boolean): AuditFinding[] =>
            audit.findings.filter((one) => one.kind === 'publink' && test(one));
        expect(of((one) => one.action === 'website')).toEqual([]);
        expect(
            of((one) => one.scope === 'lab-stopped').map((one) => [one.hub, one.root, one.file])
        ).toEqual([['lab', 'lab', 'lab-stopped/project.yml']]);
    });
});
