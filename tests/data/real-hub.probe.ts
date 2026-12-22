// A read-only probe, not a test: no `.test.` in the name, so `npm test` never runs it. It points
// the data sources at the hub the environment variable OCULUS_TEST_HUB names and prints what they
// found, so the counts and the findings can be compared against the real tree. It opens files for
// reading only, and prints one line and stops when the variable is unset.
//
// Run it from Oculus's folder with `OCULUS_TEST_HUB=<hub> node tests/data/real-hub.probe.ts`.

import {
    engineDir,
    loadConfig,
    localDefaults,
    worktreesDir
} from '../../src/lib/data/sources/config.ts';
import { readHubRecords } from '../../src/lib/data/sources/records/manifests.ts';
import { readRegistries } from '../../src/lib/data/sources/registries.ts';
import { readCollections } from '../../src/lib/data/sources/collections.ts';
import { projectDocs } from '../../src/lib/data/sources/documents/docs.ts';
import { projectDocList } from '../../src/lib/data/sources/config/settings/hub-rows.ts';
import { portfolioConfigFrom } from '../../src/lib/data/index.ts';
import { buildOneHub } from '../fixtures/hubs/hub-build.ts';
import { ENTITY_KINDS } from '../../src/lib/data/snapshot/normalise.ts';
import { sessionBatches } from '../../src/lib/server/sessions/index.ts';
import { sessionFolders } from '../../src/lib/server/sessions/folders.ts';
import { readState } from '../../src/lib/server/core/git/state.ts';
import { noCredentials } from '../fixtures/doubles.ts';
import type { Finding, RegistryName } from '../../src/lib/data/model/index.ts';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hubOf, realHub, skipLine } from '../fixtures/hubs/real-hub.ts';
import { TEXT } from '../server/text.ts';

const REGISTRIES: RegistryName[] = ['venues', 'datasets', 'pillars', 'domains', 'funding'];

function report(label: string, findings: Finding[]): void {
    console.log(`${label} findings: ${findings.length}`);
    for (const f of findings) console.log(`  ${f.file} [${f.key}] ${f.message}`);
}

const engine = engineDir();
const local = localDefaults();
const real = realHub();
if (!real.asked) {
    console.log(skipLine('real-hub.probe'));
    process.exit(0);
}
const hub = hubOf(real);
console.log(`hub: ${hub}`);

// The hub's layout as the copied config/ describes it. Nothing is typed by hand here any more.
const config = loadConfig(engine, { hub });
const portfolio = portfolioConfigFrom(config.config);
const COLLECTIONS = portfolio.collections;

const { manifests, findings } = readHubRecords(
    hub,
    { folders: [], hubs: [], own: '', primary: null },
    portfolio.text,
    { collections: { keys: COLLECTIONS.map((one) => one.key), projects: 'projects' } }
);
console.log(`manifests: ${manifests.length}`);
for (const tier of new Set(manifests.map((one) => String(one.tier)))) {
    console.log(`  ${tier}: ${manifests.filter((one) => String(one.tier) === tier).length}`);
}
report('manifest', findings);

const registries = readRegistries(hub, portfolio.registries, portfolio.text);
for (const name of REGISTRIES) {
    const reg = registries[name];
    console.log(
        `${name}: ${reg.entries.length} entries, meta keys ${Object.keys(reg.meta).join(', ')}`
    );
}
report('registry', registries.findings);

const collections = readCollections(hub, COLLECTIONS, portfolio.text);
console.log('collections:');
for (const asked of COLLECTIONS) {
    const coll = collections.collections[asked.key];
    console.log(
        `  ${asked.key}: ${coll.entries.length} entries, meta keys ${Object.keys(coll.meta).join(', ')}`
    );
}
report('collection', collections.findings);

// Document presence over every manifest's folder, counted per document the hub's `project_docs`
// names.
const docs = projectDocList(config.config);
const counts = new Map<string, number>(docs.map(({ name }) => [name, 0]));
for (const manifest of manifests) {
    for (const doc of projectDocs(join(hub, manifest.folder), docs)) {
        if (doc.present) counts.set(doc.name, (counts.get(doc.name) ?? 0) + 1);
    }
}
console.log(`project documents, over ${manifests.length} project folders:`);
for (const { name } of docs) console.log(`  ${name}: ${counts.get(name)}`);

console.log(`config keys: ${Object.keys(config.config).join(', ')}`);
report('config', config.findings);

// The whole of layer 1: read, validate, normalise. Read only, like everything above it.
const snapshot = buildOneHub(hub, portfolio).snapshot;
console.log(`snapshot version: ${snapshot.version}`);
console.log('entities:');
for (const [kind, entities] of Object.entries(snapshot.entities)) {
    if (!ENTITY_KINDS.includes(kind)) continue;
    console.log(`  ${kind}: ${Object.keys(entities as object).length}`);
}
console.log(`feeds: ${JSON.stringify(snapshot.entities.feeds)}`);
console.log(
    `career milestone: ${snapshot.entities.career?.milestone ?? ''} ${snapshot.entities.career?.milestoneDate ?? ''}`
);
console.log('relations:');
for (const [name, table] of Object.entries(snapshot.relations)) {
    console.log(`  ${name}: ${table.length}`);
}
report('snapshot', snapshot.findings);

// The session stores, read only. The cache and the overrides live in a temporary directory, never
// in ~/.oculus: a probe measures what a scan costs and leaves no state of its own behind. This file
// has no runner and no hook, so it removes its own directory when the run ends, however it ends.
const scratch = mkdtempSync(join(tmpdir(), 'oculus-probe-'));
process.on('exit', () => rmSync(scratch, { recursive: true, force: true }));
const options = {
    ...sessionFolders(local.accounts),
    hub,
    cachePath: join(scratch, 'transcript-cache.json'),
    overridesPath: join(scratch, 'sessions.json')
};
const cold = Date.now();
const first = sessionBatches(options).payload;
const coldMs = Date.now() - cold;
const warm = Date.now();
const second = sessionBatches(options).payload;
const warmMs = Date.now() - warm;

const count = (tool: string): number => first.records.filter((r) => r.tool === tool).length;
const live = first.records.filter((record) => record.live).length;
console.log(
    `sessions: ${first.records.length} records (claude ${count('claude')}, codex ${count('codex')}), ` +
        `${live} live, ${first.workspaces.length} workspaces, ${coldMs} ms cold, ${warmMs} ms warm`
);
console.log(`sessions warm read: ${second.records.length} records, cache at ${options.cachePath}`);
for (const workspace of first.workspaces) {
    const areas = workspace.areas.map((area) => `${area.short} ${area.sessions.length}`).join(', ');
    console.log(`  ${workspace.name || '(unknown)'}: ${areas}`);
}

// The hub's own git state, through server/core/git/state.ts's four read-only commands and nothing
// else. It reads the repository and changes nothing in it, like everything else in this file.
const state = (
    await readState(noCredentials(), hub, TEXT, worktreesDir(loadConfig(engineDir()).config))
).state;
console.log(
    `git ${hub}: branch ${state.branch || '(none)'}, ahead ${state.ahead}, behind ${state.behind}, ` +
        `staged ${state.staged.length}, unstaged ${state.unstaged.length}, ` +
        `untracked ${state.untracked.length}, error ${state.error ?? 'none'}`
);
