// Layer 2, server. The build of a workspace's portfolio that the portfolio watcher publishes
// (server/root/watch/portfolio/portfolio.ts): every hub read and built with its own settings by the
// steps of data/index.ts and merged as one (`buildHubs`), and the schemas of the files whose
// readers live in the server added to the set the build hands the YAML server (`withOwnSchemas`).
//
// The server's own schemas are those of an app's `app.yml` and a repository's
// `.oculus/commands.yml` and `.oculus/launch.yml`. Each is the JSON Schema of the whole-file zod
// shape its reader checks the file with, matched to the files by path inside any served root. They
// depend on no file of the hub, so they are the same for every build and are added to the set each
// build generates. A workspace file's schema depends on the options of the merged config, so the
// build makes it with the config's schemas (data/sources/config/catalog/schemas/engine.ts).

import { join } from 'node:path';
import {
    buildFolderProjects,
    builtHub,
    readFolders,
    readHubBeforeDecks,
    withDecks,
    type EngineConfigIn,
    type HubBuild,
    type HubRoot,
    type OtherHub,
    type PortfolioBuild
} from '../../../data/index.ts';
import type { PortfolioConfig, RegistryName } from '../../../data/model/index.ts';
import type { FolderGlobs } from '../../../data/sources/documents/folder-globs.ts';
import { mergeHubs, type HubPart } from '../../../data/snapshot/hubs/merge.ts';
import { markSelf } from '../../../data/snapshot/hubs/self.ts';
import type { SettingsFile } from '../../../data/snapshot/references/build.ts';
import type { Checker } from '../../../data/snapshot/schema/check.ts';
import { REGISTRIES, hubLists, unreadSources } from '../../../data/snapshot/schema/lists.ts';
import { shapeSchema } from '../../../data/snapshot/schema/json.ts';
import { localFile } from '../../../data/sources/config/local.ts';
import {
    joinedSchemas,
    hubAt,
    scopedSchemas,
    withSchemas,
    type NamedSchema,
    type SchemaSet
} from '../../../data/snapshot/schema/set.ts';
import { launchFileShape } from '../../machine/debug/launch/read.ts';
import { appShape } from '../../machine/apps/read/manifest.ts';
import { commandsFileShape } from '../../machine/runs/commands/files.ts';

/** The shapes and the files each one governs, relative to a served root. */
const OWN = [
    { name: 'app', shape: appShape, globs: ['.oculus/apps/*/app.yml'] },
    { name: 'commands', shape: commandsFileShape, globs: ['.oculus/commands.yml'] },
    { name: 'launch', shape: launchFileShape, globs: ['.oculus/launch.yml'] }
];

/** The schemas of the shapes that have one. */
const SCHEMAS: NamedSchema[] = OWN.flatMap((one) => {
    const schema = shapeSchema(one.shape);
    return schema === null ? [] : [{ name: one.name, schema, rule: { every: one.globs } }];
});

/** A set with the server-side schemas added to the one a build generated. */
export function withOwnSchemas(set: SchemaSet): SchemaSet {
    return withSchemas(set, SCHEMAS);
}

/** The primary hub as the build reads it: its name, its folder, settings and settings file. */
type PrimaryHub = HubRoot & { portfolio: PortfolioConfig; workspace: SettingsFile | null };

/**
 * A workspace as its build reads it: the primary hub, or null for none; every other hub, read with
 * its own settings; the settings the project folders of a workspace with no primary are read with,
 * whose `repositories` name them; the names of the workspace's folders in its order; and the key
 * `self` of the primary's `.oculus/local.yml`, empty for none.
 */
export type WorkspaceRead = {
    primary: PrimaryHub | null;
    others: readonly OtherHub[];
    config: PortfolioConfig;
    order: readonly string[];
    self: string;
};

/** The keys of one build's records by source, for the other hubs' builds to resolve against. */
type HubLists = Record<string, string[]>;

/** The keys every list but the one at `at` holds, by source. */
function othersOf(lists: readonly HubLists[], at: number): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    lists.forEach((one, index) => {
        if (index === at) return;
        for (const [source, keys] of Object.entries(one)) {
            out[source] = [...(out[source] ?? []), ...keys];
        }
    });
    return out;
}

/** The registries the hub's list leaves out, by the key of Oculus's own entry of each. */
function unlistedRegistries(config: PortfolioConfig): Record<string, RegistryName> {
    const left = config.targets.filter((one) => !config.collections.includes(one));
    return Object.fromEntries(
        left.flatMap((one) =>
            REGISTRIES.filter((name) => name === one.registry).map((name) => [one.key, name])
        )
    );
}

/** The absolute path of each registry file of the hub at `dir`. */
function registryPaths(dir: string, config: PortfolioConfig): Record<RegistryName, string> {
    return Object.fromEntries(
        REGISTRIES.map((name) => [name, join(dir, config.registries[name])])
    ) as Record<RegistryName, string>;
}

/** No registry file, for a part read from no hub. */
const NO_FILES = Object.fromEntries(REGISTRIES.map((name) => [name, ''])) as Record<
    RegistryName,
    string
>;

/**
 * The build of the project folders of a workspace with no primary, one part per project, each
 * named by the workspace folder that holds it (its id when no workspace folder does); the findings
 * of the build ride on the first, each finding about a project naming that project's part as its
 * hub, since the merge names a finding's record by the part it rides on.
 */
function folderParts(build: HubBuild): HubPart[] {
    const { snapshot } = build;
    const projects = Object.values(snapshot.entities.projects);
    const keyOf = (project: (typeof projects)[number]): string =>
        project.workspaceFolder?.root ?? project.id;
    const keys = new Map(projects.map((project) => [project.id, keyOf(project)]));
    const findings = snapshot.findings.map((finding) => {
        const hub = finding.record === undefined ? undefined : keys.get(finding.record.id);
        return hub === undefined || finding.record === undefined
            ? finding
            : { ...finding, record: { ...finding.record, hub } };
    });
    return projects.map((project, at) => ({
        key: keyOf(project),
        files: NO_FILES,
        unlisted: {},
        snapshot: {
            ...snapshot,
            entities: { ...snapshot.entities, projects: { [project.id]: project } },
            findings: at === 0 ? findings : []
        }
    }));
}

/**
 * The portfolio of a workspace as one build. Each hub is read with its own settings, its decks once
 * the records of every hub are read (`withDecks`), so a project's facts name a record of another
 * hub as the merge resolves it, and built on its own once the keys every other hub holds are
 * known, so a reference its hub does not hold is kept for the merge (snapshot/hubs/merge.ts),
 * which gives every record its id `<hub>:<key>` and resolves each reference in its own hub, then
 * in the others. The project folders of a workspace with no primary are built together and merged
 * one part per folder, the folder's name its hub. The YAML server's schemas and reference index
 * join each hub's, the primary's as they are and another hub's under its own name. The primary hub
 * alone reads the workspace's repositories, its settings file, its own `.oculus/local.yml` for the
 * index and Oculus's own config folder `engine`. The user is marked once over the merge, the
 * person the key `self` of the primary's `local.yml` names as the primary resolves it
 * (snapshot/hubs/self.ts). The decks' folder globs are read through `globs`, the store the
 * server holds for the process, so a rebuild walks only the patterns whose keys an event dropped.
 * The hubs share `checker`, which drops the validators no hub used once every hub is built.
 */
export function buildHubs(
    read: WorkspaceRead,
    version: number,
    checker: Checker,
    engine: EngineConfigIn | null,
    globs: FolderGlobs
): PortfolioBuild {
    const { primary } = read;
    const hubs = withDecks(
        [
            ...(primary === null
                ? []
                : [
                      {
                          ...primary,
                          read: readHubBeforeDecks(primary.dir, primary.portfolio, primary.key)
                      }
                  ]),
            ...read.others.map((one) => ({
                ...one,
                workspace: null,
                read: readHubBeforeDecks(one.dir, one.portfolio, one.key)
            }))
        ],
        globs
    );
    const folders = primary === null ? readFolders(read.config) : null;
    const lists = [
        ...hubs.map((one) => hubLists(one.read.raw)),
        ...(folders === null ? [] : [hubLists(folders)])
    ];
    const built = hubs.map((one, at) => ({
        one,
        build: builtHub(one.read, {
            version,
            checker,
            engine: one === hubs[0] && primary !== null ? engine : null,
            workspace: one.workspace,
            others: othersOf(lists, at),
            otherSettings: hubs
                .filter((other) => other !== one)
                .map((other) => other.portfolio.merged),
            local: one === hubs[0] && primary !== null
        })
    }));
    checker.dropUnused();
    const folderBuild =
        folders === null
            ? null
            : buildFolderProjects(folders, read.config, {
                  version,
                  engine,
                  others: othersOf(lists, hubs.length),
                  otherSettings: hubs.map((one) => one.portfolio.merged)
              });
    const parts = [
        ...built.map(({ one, build }) => ({
            key: one.key,
            files: registryPaths(one.dir, one.portfolio),
            unlisted: unlistedRegistries(one.portfolio),
            snapshot: build.snapshot
        })),
        ...(folderBuild === null ? [] : folderParts(folderBuild))
    ];
    const place = (part: HubPart): number => {
        const at = read.order.indexOf(part.key);
        return at < 0 ? read.order.length : at;
    };
    const text = (primary?.portfolio ?? read.config).text;
    const merged = mergeHubs(
        [...parts].sort((one, other) => place(one) - place(other)),
        text,
        version
    );
    const snapshot = markSelf(
        merged,
        {
            primary: primary?.key ?? null,
            key: read.self,
            file: primary === null ? '' : localFile(primary.dir),
            order: read.order,
            read: hubs.every(
                (one) =>
                    !unreadSources(one.read.raw, one.read.hub, one.portfolio.registries).has(
                        'people'
                    )
            )
        },
        text
    );
    const sets = built.map(({ one, build }) =>
        one === hubs[0] && primary !== null
            ? build.schemas
            : scopedSchemas(
                  one.key,
                  build.schemas,
                  hubAt(one.dir, one.key, read.config.workspaceFolders).root
              )
    );
    const builds = [
        ...built.map(({ build }) => build),
        ...(folderBuild === null ? [] : [folderBuild])
    ];
    return {
        snapshot,
        schemas: joinedSchemas([...(folderBuild === null ? [] : [folderBuild.schemas]), ...sets]),
        references: { files: builds.flatMap((one) => one.references.files) }
    };
}
