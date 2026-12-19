Every item of the brief and of repair round 1 is built. Not done: the looks of the drawn changes (card mark, record page section, Focus findings section, Settings lines and the scope bar line, Apps rows, the Present tile line with its mute control, the collection and Career lines, the status bar items). The step's rules bar any page or browser, so each was checked through the state it reads and `npm run check`, not by a look. The Present tile's line and its mute control have no automated test (a component; the store field it reads is checked by `npm run check` only).

# O232 report

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md` (read with `sed -n 202,205p`), the section "Open items":

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

The list holds no entry. This step raises none: the one visible choice the round leaves to the builder (the edge colour of Focus's findings section, under "Judgment calls") is named there with its before and after.

## Repair round 1, item by item

| Item | State | Check and output |
| --- | --- | --- |
| 1 Owner order | DONE | `findingOwner` (`src/lib/state/system/findings/owner.ts:66-81`): record, then the open workspace file (or a finding with no file) to "Workspace", then oculus's `config/` to "Oculus", then the innermost workspace folder holding the file, a hub by its name and any other folder by its name, then a hub's data file, else "Workspace". Real-layout cases in the case program below: missing_dir of `~/workspace/research-hub/.oculus/workspaces/research-hub.yml` gives `{"kind":"workspace"} -> group "Workspace"`; a file under `side-projects/theaxec.github.io` gives `{"kind":"folder","folder":"theaxec.github.io"} -> group "theaxec.github.io"`; the hub's `.oculus/config.yml` gives `{"kind":"hub","hub":"research-hub"} -> group "research-hub"`; oculus's `config/defaults/behavior.yml` gives `{"kind":"oculus"} -> group "Oculus"`. The same four cases, plus oculus's `package.json` (folder oculus), a file of no folder (Workspace), the workspace file under `~/.oculus` (Workspace) and a record finding, are in `tests/state/findings/owner.test.ts`: 8 passed |
| 2 Apps by the finding's folder | DONE | `Finding.appFolder` (`model-entities.ts`), set by `scan.ts` (`note(..., folder)`, `about(folder, ...)`; the second path of a folder reached twice) and by `read/across/ids.ts`, `languages.ts`, `key-notes.ts`; `FindingRow.appFolder`; `apps.ts` places by it, `folderOf` and the `appFolder()` export are gone. Case program: `apps[ordo/ordo]` is the row labelled `ordo`; `apps[clock]` under `app:clock`; `apps[repo/]` (folder_outside) carries no folder and is in no Apps row. Tests: `tests/server/machine/apps/manifest/app-folder.test.ts` 3 passed, `tests/state/findings/apps.test.ts` 2 passed. The Apps view has no line per root (`grep -n "{#each" src/lib/views/apps/Apps.svelte`: the title rows, the apps, the refused folders), so such a finding is drawn in Focus only |
| 3 Identity, not words | DONE | `missingCollection(findings, key, hubs)` (`places.ts:15-28`) matches scope, hub, kind `data`, no file and no record; the message parameter is gone and `Collection.svelte:184-186` no longer passes it. Case program: with the message changed to "the venues file is gone", the missing finding is drawn and an entry finding of the same scope and words is not. The tile finds its row by signature: `findings.signatureOf(mark.finding)` (`Tile.svelte:118-128`), the finding the Present store wrote for the slide's place (`TallMark.finding`, `present.svelte.ts:232-237`) |
| 4 Tile mute control | DONE | `Tile.svelte:187-196`: the line is a `div data-tall` after the Card inside the tile, holding the message and `<MuteFinding row={found} />`; `pressed()` ignores a press inside `button, [data-tall]`, so the line and its control never show the slide. `npm run check` 0 errors |
| 5 Uncovered user-file findings in Settings | DONE | `settingsFindings` returns `file` (`config/view/findings.ts`): a finding of the user's file a row of the scope reads, with no row covering its key. `Settings.svelte` places once and hands `placed` to the list and the scope bar; `ScopeBar.svelte` draws each under the bar that names the file. Case program: a `folders[3]` finding of the workspace file goes under no row and no file line, and under the scope bar's file line. `tests/state/findings/settings.test.ts` 3 passed. O234 has not landed, so the file's line is the scope bar's |
| 6 Unruled visible parts | DONE | `FindingsMark.svelte:18` tip is the messages alone; `finding.card_count_tip` removed. The `warn` glyph removed from `FindingsSection.svelte` and `FocusFindings.svelte`, with `finding.page_heading_glyph` and `focus.findings.heading_glyph`. `FindingsGroup.svelte:160` message `--c-red-txt`. `grep -rn "card_count_tip\|page_heading_glyph\|findings.heading_glyph" src tests docs config --exclude=local.yml`: no output. `tests/checks` (catalog keys among them) 23 files passed |
| 7 Logged-out tick | DONE | `refresh.ts:218-223` and `:287`: `start` publishes `refreshing` only for an account not last published `logged_out`; such an account is published `refreshing` once the screen shows the prompt without the login words, just before `/usage` is sent. Test 'stays logged out while its tick reads the screen' in `tests/server/machine/usage/logged-out.test.ts`: backup's tick held on its screen read, bar "logged out", hover "Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage."; the file: 9 passed |
| 8 Paths accepted | DONE | no change |
| 9 Write the website | DONE | stated under "Visible changes"; no code change. Base: `git show b310b49ee:src/lib/views/system/findings/AuditSection.svelte`, lines 160-168, the per-row button; now `src/lib/views/academic/career/Career.svelte:153-156`, the toolbar's |
| 10 First runs on the base copy | DONE | section "First runs on the base copy" |
| 11 The report | DONE | this file |

## The round's case program

Run on the built tree with `TMPDIR= nice -n 10 npx vitest run --config .agents/scratch/case.config.ts .agents/scratch/round1.case.ts .agents/scratch/built.case.ts --maxWorkers 1` ("Test Files 2 passed (2)"), after the last source change. The config, written with Write:

```ts
// Case-run config: the repository's config with the include list pointed at the case files.
import base from '../../vite.config.ts';
import { defineConfig } from 'vitest/config';
export default defineConfig(async (env) => {
    const config = await (base as unknown as (e: typeof env) => Promise<Record<string, any>>)(env);
    config.test = { ...config.test, projects: undefined, include: ['.agents/scratch/**/*.case.ts'] };
    return config;
});
```

Source of `round1.case.ts`, whole:

```ts
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from 'vitest';
import { findingOwner } from '../../src/lib/state/system/findings/owner.ts';
import { findingGroups } from '../../src/lib/state/system/findings/groups.ts';
import { appFindings } from '../../src/lib/state/system/findings/apps.ts';
import { missingCollection } from '../../src/lib/state/system/findings/places.ts';
import { settingsGroups } from '../../src/lib/state/system/config/groups.ts';
import { settingsFindings } from '../../src/lib/state/system/config/view/findings.ts';
import type { FindingRow } from '../../src/lib/state/system/findings/findings.svelte.ts';
import { t } from '../../src/lib/state/shared/words/text.ts';
import { it, plantScratch } from '../../tests/fixtures/scratch.ts';
import { MANIFEST, PAGE, again } from '../../tests/server/machine/apps/manifest/manifest-fixture.ts';
import { config, shipped, text } from '../../tests/state/system/settings/fixture.ts';

const HOME = '/Users/reader';
const HUB = `${HOME}/workspace/research-hub`;
const SITE = `${HUB}/side-projects/theaxec.github.io`;
const OCULUS = `${HOME}/workspace/oculus`;
const WORKSPACE = `${HUB}/.oculus/workspaces/research-hub.yml`;

const row = (over: Partial<FindingRow> & { file: string; key: string; message: string }): FindingRow => ({
    id: `${over.file}:${over.key}:${over.message}`,
    signature: 'x',
    muted: false,
    owner: { kind: 'workspace' },
    place: over.file,
    opens: null,
    chip: null,
    ...over
});

it('round 1 cases', () => {
    const out: Record<string, unknown> = {};

    // Item 1: the owner and the Focus group name of the real layout.
    const places = {
        folders: [
            { key: 'research-hub', dir: HUB, hub: true },
            { key: 'oculus', dir: OCULUS },
            { key: 'theaxec.github.io', dir: SITE }
        ],
        hubFiles: new Map<string, string>(),
        workspace: [WORKSPACE],
        config: `${OCULUS}/config`
    };
    const named: [string, string, string][] = [
        ['missing_dir of the workspace file', WORKSPACE, 'folders[3]'],
        ['a file under theaxec.github.io', `${SITE}/_data/publications.yml`, ''],
        ["the hub's .oculus/config.yml", `${HUB}/.oculus/config.yml`, 'portfolio_deck'],
        ["oculus's config/defaults/behavior.yml", `${OCULUS}/config/defaults/behavior.yml`, 'x']
    ];
    for (const [name, file, key] of named) {
        const owner = findingOwner({ file }, places);
        const [group] = findingGroups([row({ file, key, message: 'm', owner })], () => null, []);
        const label =
            group.kind === 'workspace'
                ? t('focus.findings.group_workspace')
                : group.kind === 'oculus'
                  ? t('focus.findings.group_oculus')
                  : group.label;
        out[`owner: ${name}`] = `${JSON.stringify(owner)} -> group "${label}"`;
    }

    // Item 2: the Apps rows of a real read.
    const base = plantScratch(
        'oculus-round1-apps-',
        {
            'machine/clock/app.yml': 'name: clock\ntitle: Clock\nbridge: 1\nglyph: nonesuch\n',
            'machine/clock/index.html': PAGE,
            'ordo/.oculus/apps/ordo/app.yml': 'name: todo\ntitle: Ordo\nbridge: 1\n',
            'ordo/.oculus/apps/ordo/index.html': PAGE,
            'outside/notes/app.yml': MANIFEST,
            'outside/notes/index.html': PAGE
        },
        ['repo/.oculus']
    );
    symlinkSync(join(base, 'outside'), join(base, 'repo', '.oculus', 'apps'));
    const scanned = again(base, join(base, 'machine'), [
        { key: 'ordo', dir: join(base, 'ordo') },
        { key: 'repo', dir: join(base, 'repo') }
    ]);
    const rows = scanned.findings.map((one) =>
        row({
            file: one.file,
            key: one.key,
            message: one.message,
            ...(one.appFolder === undefined ? {} : { appFolder: one.appFolder })
        })
    );
    const found = appFindings(
        rows,
        scanned.apps.map((app) => app.row)
    );
    out['apps: every finding [key, carries a folder]'] = scanned.findings.map((one) => [
        one.key,
        one.appFolder !== undefined
    ]);
    out['apps: findings under an app [app id, keys]'] = scanned.apps.map((app) => [
        app.id,
        (found.apps.get(app.row.folder) ?? []).map((one) => one.key)
    ]);
    out['apps: "not an app" rows [label, keys]'] = found.folders.map((one) => [
        one.name,
        one.findings.map((f) => f.key)
    ]);

    // Item 3: the collection-missing line by identity, its words changed.
    const audit = (over: Record<string, unknown>) =>
        row({
            file: '',
            key: '',
            message: String(over.message),
            audit: {
                hub: 'research-hub',
                scope: 'venues',
                where: 'data/venues.yml',
                file: '',
                kind: 'data',
                message: String(over.message),
                signature: 'x',
                ...over
            } as never
        });
    const missing = audit({ message: 'the venues file is gone' });
    const entry = audit({
        message: 'the venues file is gone',
        where: 'entry #2',
        file: 'data/venues.yml',
        record: { hub: 'research-hub', collection: 'venues', id: 'bspc' }
    });
    out['collection: drawn at the top of Venues'] = missingCollection(
        [missing, entry],
        'venues',
        ['research-hub']
    ).map((one) => one.audit?.where);

    // Item 5: a finding of the workspace file no row covers.
    const groups = settingsGroups(shipped, config, {
        hubFile: { text: text('{}\n'), present: true },
        workspace: null
    });
    const folders = row({
        file: WORKSPACE,
        key: 'folders[3]',
        message: 'folders[3]: the folder ~/workspace/gone is not there',
        opens: { root: 'research-hub', path: '.oculus/workspaces/research-hub.yml' }
    });
    const placed = settingsFindings([folders], groups, {
        target: () => ({ root: 'research-hub', path: '.oculus/workspaces/research-hub.yml' }),
        config: `${OCULUS}/config`
    });
    out['settings: under a row'] = [...placed.rows.values()].flat().length;
    out['settings: under a file line'] = [...placed.lines.values()].flat().length;
    out['settings: under the scope bar file line'] = placed.file.map((one) => one.message);

    process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
    expect(Object.keys(out)).toHaveLength(11);
});
```

Its output:

```
{
 "owner: missing_dir of the workspace file": "{\"kind\":\"workspace\"} -> group \"Workspace\"",
 "owner: a file under theaxec.github.io": "{\"kind\":\"folder\",\"folder\":\"theaxec.github.io\"} -> group \"theaxec.github.io\"",
 "owner: the hub's .oculus/config.yml": "{\"kind\":\"hub\",\"hub\":\"research-hub\"} -> group \"research-hub\"",
 "owner: oculus's config/defaults/behavior.yml": "{\"kind\":\"oculus\"} -> group \"Oculus\"",
 "apps: every finding [key, carries a folder]": [
  [
   "apps[clock]",
   true
  ],
  [
   "apps[ordo/ordo]",
   true
  ],
  [
   "apps[repo/]",
   false
  ]
 ],
 "apps: findings under an app [app id, keys]": [
  [
   "app:clock",
   [
    "apps[clock]"
   ]
  ]
 ],
 "apps: \"not an app\" rows [label, keys]": [
  [
   "ordo",
   [
    "apps[ordo/ordo]"
   ]
  ]
 ],
 "collection: drawn at the top of Venues": [
  "data/venues.yml"
 ],
 "settings: under a row": 0,
 "settings: under a file line": 0,
 "settings: under the scope bar file line": [
  "folders[3]: the folder ~/workspace/gone is not there"
 ]
}
```

The status bar mid-tick case of item 7 runs a stand-in for tmux, so it is the test 'stays logged out while its tick reads the screen' (`tests/server/machine/usage/logged-out.test.ts:126-177`) rather than a line of this program: two accounts, backup and uhasselt, both published `logged_out`; backup's `refresh` is held while its capture-pane is read; `barWords` over the two states gives `usage` "logged out" and `usageTip` "Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage."; released, backup ends `logged_out`. `npx vitest run tests/server/machine/usage/logged-out.test.ts tests/state/findings tests/server/machine/apps/manifest/app-folder.test.ts --reporter verbose --maxWorkers 2`: "Test Files 5 passed (5); Tests 25 passed (25)".

## The step's cases on the built tree

Run in the same command as above. Source of `built.case.ts`, whole:

```ts
import { expect, it } from 'vitest';
import { paneReason } from '../../src/lib/server/machine/usage/refresh.ts';
import { findingsTip, statusWords } from '../../src/lib/state/workbench/navigation/status.ts';
import { focusSections } from '../../src/lib/data/shapes/boards/focus-sections.ts';
import { focusFindings } from '../../src/lib/data/sources/config/sections/focus.ts';
import { countsFindings } from '../../src/lib/data/sources/config/sections/counts.ts';
import { catalogOf } from '../../src/lib/data/sources/config/catalog/options.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../src/lib/state/shared/words/text.ts';
import { findingSignature } from '../../src/lib/data/helpers/findings/signature.ts';
import { auditOwner, findingOwner } from '../../src/lib/state/system/findings/owner.ts';
import { findingGroups, recordShown } from '../../src/lib/state/system/findings/groups.ts';
import { appFindings } from '../../src/lib/state/system/findings/apps.ts';
import { missingCollection, websiteFindings } from '../../src/lib/state/system/findings/places.ts';
import { findingSearch } from '../../src/lib/state/system/findings/audit.ts';
import { settingsFindings } from '../../src/lib/state/system/config/view/findings.ts';
import { labelOf } from '../../src/lib/state/boards/focus.ts';

const HOME = '/Users/me';
const HUB = `${HOME}/workspace/research-hub`;
const TEACH = `${HOME}/workspace/teaching`;
const OCULUS = `${HOME}/workspace/oculus`;
const CONFIG = `${OCULUS}/config`;
const STATE = `${HOME}/.oculus`;
const ORDO = `${HOME}/workspace/ordo`;
const WS = `${HOME}/.oculus/workspaces/research-hub.yml`;
const ROOTS = [
    { key: 'research-hub', dir: HUB, hub: true as const },
    { key: 'teaching', dir: TEACH, hub: true as const },
    { key: 'oculus', dir: OCULUS },
    { key: 'oculus-state', dir: STATE },
    { key: 'ordo', dir: ORDO }
];
const PLACES = { folders: ROOTS, hubFiles: new Map<string, string>(), workspace: [WS], config: CONFIG };
const SIGNED = { roots: ROOTS, primary: 'research-hub', home: HOME, config: CONFIG };

let n = 0;
type F = { file: string; key: string; message: string; record?: { hub: string; collection: string; id: string }; worded?: { id: string; args: string[] }; appFolder?: string };
function fileRow(f: F, muted = new Set<string>(), places = PLACES) {
    const signature = findingSignature(f, SIGNED);
    return {
        id: `r${String(n++)}`, signature, muted: muted.has(signature), owner: findingOwner(f, places),
        message: f.message, place: f.file, file: f.file, key: f.key,
        opens: f.file.startsWith(HUB) ? { root: 'research-hub', path: f.file.slice(HUB.length + 1) } : null,
        chip: null,
        ...(f.appFolder === undefined ? {} : { appFolder: f.appFolder })
    };
}
function auditRow(a: Record<string, unknown>, muted = new Set<string>()) {
    const signature = String(a.signature);
    return {
        id: `r${String(n++)}`, signature, muted: muted.has(signature), owner: auditOwner(a as never),
        message: String(a.message), place: String(a.where), file: String(a.file ?? ''), key: '',
        opens: null, chip: String(a.hub), audit: a as never
    };
}
const P = (hub: string, collection: string, id: string) => ({ hub, collection, id });

it('cases', () => {
    const { config } = loadConfig(engineDir());
    setCatalog(textCatalog(config));
    const out: Record<string, unknown> = {};

    const bttd = P('research-hub', 'projects', 'bttd');
    const neurips = P('research-hub', 'venues', 'neurips');
    const shared = P('research-hub', 'datasets', 'neurips');
    const teach = P('teaching', 'projects', 'course');
    const gone = P('research-hub', 'projects', 'deleted');
    const hidden = P('research-hub', 'projects', 'hidden');
    const rows = [
        fileRow({ file: `${HUB}/projects/bttd/project.yml`, key: 'stage', message: 'stage is no stage word', record: bttd }),
        auditRow({ hub: 'research-hub', scope: 'bttd', where: 'BTTD source EEG', file: 'projects/bttd/project.yml', kind: 'lead', message: t('audit.msg_no_lead'), signature: 'aaaaaaaaaaaa', record: bttd }),
        fileRow({ file: `${HUB}/.oculus/data/research/venues.yml`, key: 'entries[3]', message: 'entries[3]: a bad field', record: neurips }),
        auditRow({ hub: 'research-hub', scope: 'venues', where: 'NeurIPS', file: '', kind: 'data', message: 'a data finding', signature: 'bbbbbbbbbbbb', record: neurips }),
        fileRow({ file: `${HUB}/.oculus/data/research/data.yml`, key: 'entries[0]', message: 'a dataset finding', record: shared }),
        fileRow({ file: `${TEACH}/projects/course/project.yml`, key: 'stage', message: 'teaching finding', record: teach }),
        fileRow({ file: `${HUB}/projects/deleted/project.yml`, key: 'stage', message: 'about a deleted record', record: gone }),
        fileRow({ file: `${HUB}/projects/hidden/project.yml`, key: 'stage', message: 'about a hidden record', record: hidden }),
        fileRow({ file: `${HUB}/.oculus/config.yml`, key: 'website.folder', message: 'website.folder: no folder' }),
        fileRow({ file: WS, key: 'folders[2]', message: t('findings.workspace.missing_dir', 'x') }),
        fileRow({ file: `${CONFIG}/defaults/behavior.yml`, key: 'focus.sections', message: 'oculus default finding' }),
        fileRow({ file: `${OCULUS}/package.json`, key: '', message: 'oculus package finding' }),
        fileRow({ file: `${STATE}/page-state.json`, key: '', message: 'page state unreadable' }),
        fileRow({ file: `${ORDO}/.oculus/apps/ordo/app.yml`, key: 'apps[ordo/ordo]', message: 'app.yml: a fault', appFolder: `${ORDO}/.oculus/apps/ordo` })
    ];
    const projects: Record<string, { title: string; short?: string }> = {
        'research-hub:bttd': { title: 'BTTD source EEG' },
        'research-hub:hidden': { title: 'Hidden one' },
        'teaching:course': { title: 'A course', short: 'Course' }
    };
    const entries = (ids: string[]) => ids.map((id) => ({ id: `research-hub:${id}`, root: 'research-hub', title: id === 'neurips' ? 'NeurIPS' : '' }));
    const snap = (keep: boolean) => ({
        entities: {
            projects: keep ? projects : { 'research-hub:bttd': projects['research-hub:bttd'], 'teaching:course': projects['teaching:course'] },
            collections: {
                'research-hub:venues': { root: 'research-hub', id: 'research-hub:venues', entries: entries(['neurips']) },
                'research-hub:datasets': { root: 'research-hub', id: 'research-hub:datasets', entries: entries(['neurips']) }
            }
        }
    });
    const read = { whole: snap(true) as never, kept: snap(false) as never, feedTitle: () => null, projectLabel: labelOf };
    const folders = ['oculus', 'oculus-state', 'ordo'];
    const show = (groups: ReturnType<typeof findingGroups>) => groups.map((g) => `${g.kind}:${g.label || g.key} (${String(g.rows.length)})`);
    const groups = findingGroups(rows as never, (about) => recordShown(about, read), folders);
    out['groups'] = show(groups);
    out['owner of the workspace file finding'] = rows[9].owner;
    out['owner of oculus config/defaults/behavior.yml'] = rows[10].owner;
    out['owner of oculus/package.json'] = rows[11].owner;
    out['owner of ~/.oculus/page-state.json, folder listed'] = rows[12].owner;
    const noState = { ...PLACES, folders: ROOTS.filter((r) => r.key !== 'oculus-state') };
    out['owner of ~/.oculus/page-state.json, no folder for it'] = findingOwner({ file: `${STATE}/page-state.json` }, noState);
    out['drawn rows (sum of groups) vs rows minus the hidden record'] = [groups.reduce((s, g) => s + g.rows.length, 0), rows.length - 1];

    const mutedSet = new Set([rows[0].signature]);
    const muted = [fileRow({ file: `${HUB}/projects/bttd/project.yml`, key: 'stage', message: 'stage is no stage word', record: bttd }, mutedSet), ...rows.slice(1)];
    out['groups, bttd field finding muted'] = show(findingGroups(muted as never, (about) => recordShown(about, read), folders)).filter((g) => g.startsWith('record:BTTD') || g.startsWith('muted'));
    out['open count, muted'] = muted.filter((r) => !r.muted).length;
    const a = findingSignature({ file: `${HUB}/.oculus/config.yml`, key: 'website.folder', message: 'm' }, SIGNED);
    const b = findingSignature({ file: `${TEACH}/.oculus/config.yml`, key: 'website.folder', message: 'm' }, SIGNED);
    out['two hubs, one config finding: signatures differ'] = a !== b;
    const en = findingSignature({ file: WS, key: 'folders[2]', message: 'english', worded: { id: 'findings.workspace.missing_dir', args: ['x'] } }, SIGNED);
    const nl = findingSignature({ file: WS, key: 'folders[2]', message: 'nederlands', worded: { id: 'findings.workspace.missing_dir', args: ['x'] } }, SIGNED);
    out['two display languages, one signature'] = en === nl;
    out['raised twice: one signature'] = fileRow({ file: WS, key: 'k', message: 'm' }).signature === fileRow({ file: WS, key: 'k', message: 'm' }).signature;

    out['search "venue"'] = findingSearch(rows as never, 'VENUE').map((r: { message: string }) => r.message);

    const row = (id: string, file: string, key: string) => ({ kind: 'config', id, file, key });
    const groupsS = [
        { id: 'hub', lines: [], sections: [{ rows: [row('website.folder', 'config.yml', 'website.folder'), row('website', 'config.yml', 'website')] }] },
        { id: 'machine', lines: [], sections: [{ rows: [row('downloads', 'local.yml', 'downloads')] }] },
        { id: 'catalogs', lines: [{ file: 'catalogs/vocab.yml' }], sections: [{ rows: [] }] }
    ];
    const target = (r: { file: string }) => (r.file === 'config.yml' ? { root: 'research-hub', path: '.oculus/config.yml' } : r.file === 'local.yml' ? { root: 'research-hub', path: '.oculus/local.yml' } : null);
    const sRows = [
        rows[8],
        fileRow({ file: `${HUB}/.oculus/local.yml`, key: 'downloads[0].label', message: 'downloads[0].label: bad' }),
        fileRow({ file: `${CONFIG}/catalogs/vocab.yml`, key: 'statuses', message: 'statuses: bad' }),
        fileRow({ file: `${HUB}/.oculus/config.yml`, key: 'folders_extra', message: 'folders_extra: no setting' })
    ];
    const placed = settingsFindings(sRows as never, groupsS as never, { target: target as never, config: CONFIG });
    out['settings rows'] = [...placed.rows].map(([k, v]) => `${k}: ${v.map((r) => r.key).join(', ')}`);
    out['settings lines'] = [...placed.lines].map(([k, v]) => `${k}: ${v.map((r) => r.key).join(', ')}`);
    out['settings scope bar'] = placed.file.map((r) => r.key);

    const appRows = [rows[13], fileRow({ file: `${HOME}/.oculus/apps/clock/app.yml`, key: 'apps[clock]', message: 'clock: one finding', appFolder: `${HOME}/.oculus/apps/clock` })];
    const found = appFindings(appRows as never, [{ folder: `${HOME}/.oculus/apps/clock` }]);
    out['apps: by app'] = [...found.apps].map(([k, v]) => `${k}: ${v.map((r) => r.message).join(', ')}`);
    out['apps: not an app'] = found.folders.map((f) => `${f.name}: ${f.findings.map((r) => r.message).join(', ')}`);

    const miss = auditRow({ hub: 'research-hub', scope: 'funding', where: 'funding', file: '', kind: 'data', message: t('audit.msg_collection_missing'), signature: 'cccccccccccc' });
    const site = auditRow({ hub: 'research-hub', scope: 'website', where: 'site/index.md', file: '', kind: 'publink', message: 'a website file differs', signature: 'dddddddddddd', action: 'website' });
    out['funding missing, owner'] = miss.owner;
    out['funding view lines'] = missingCollection([miss, site] as never, 'funding', ['research-hub']).map((r) => r.message);
    out['career lines'] = websiteFindings([miss, site, ...rows] as never).map((r) => r.message);

    out['no finding: groups'] = findingGroups([], () => null, folders).length;

    const entry = catalogOf(config)['behavior.yml']?.['focus.sections'];
    for (const sections of [['command_center', 'findings'], ['findings', 'findings'], ['command_center', 'tasks']]) {
        const c = { ...config, focus: { ...(config.focus as object), sections } };
        out[`focus.sections ${JSON.stringify(sections)}: drawn`] = focusSections(c, entry as never).sections;
        out[`focus.sections ${JSON.stringify(sections)}: findings`] = focusFindings(c, () => 'behavior.yml', textCatalog(config)).map((f) => f.message);
    }
    out['default focus.sections'] = (config.focus as Record<string, unknown>).sections;
    out['counts findings, shipped layout'] = countsFindings(config, 'layout.yml', textCatalog(config));
    out['counts has findings row'] = Object.hasOwn(config.counts as object, 'findings');
    out['findings item tip, section on'] = findingsTip(3, true);
    out['findings item tip, section off'] = findingsTip(3, false);

    const BACKUP_START = [' Claude Code', ' Haiku 5.5 \u00b7 Login expired', ' ~/workspace/research-hub', '', '\u2500'.repeat(40), '\u276f ', '\u2500'.repeat(40), '  Not logged in \u00b7 run /login'].join('\n');
    const PLAIN = [' Claude Code', ' Haiku 5.5', '', '\u276f ', '  ? for shortcuts'].join('\n');
    out['usage: paneReason(backup start screen)'] = paneReason(BACKUP_START);
    out['usage: paneReason(prompt, no login words)'] = paneReason(PLAIN);
    const acct = (label: string, state: string) => ({ label, refresher: { state } });
    const bar = (...a: ReturnType<typeof acct>[]) => {
        const w = statusWords('open', { accounts: a } as never, null, null, { host: null, findings: 0, findingsSection: true, problems: { errors: 0, warnings: 0, infos: 0 }, repo: null, choices: [] });
        return `${w.usage} | ${w.usageTip}`;
    };
    out['usage bar: gmail refreshing, backup and uhasselt logged out'] = bar(acct('gmail', 'refreshing'), acct('backup', 'logged_out'), acct('uhasselt', 'logged_out'));
    out['usage bar: gmail running, two logged out'] = bar(acct('gmail', 'running'), acct('backup', 'logged_out'), acct('uhasselt', 'logged_out'));
    out['usage bar: every refresher logged out'] = bar(acct('backup', 'logged_out'), acct('uhasselt', 'logged_out'));
    out['usage bar: one down, one logged out'] = bar(acct('gmail', 'down'), acct('backup', 'logged_out'));
    out['usage view line, backup'] = t('usage.refresher', t('usage.refresher_logged_out', '00:22'));
    process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
    expect(Object.keys(out).length).toBeGreaterThan(0);
});
```

Its output:

```
{
 "groups": [
  "record:BTTD source EEG (2)",
  "record:Course (1)",
  "record:NeurIPS (2)",
  "record:NeurIPS (1)",
  "hub:research-hub (2)",
  "workspace:workspace (1)",
  "oculus:oculus (1)",
  "folder:oculus (1)",
  "folder:oculus-state (1)",
  "folder:ordo (1)"
 ],
 "owner of the workspace file finding": {
  "kind": "workspace"
 },
 "owner of oculus config/defaults/behavior.yml": {
  "kind": "oculus"
 },
 "owner of oculus/package.json": {
  "kind": "folder",
  "folder": "oculus"
 },
 "owner of ~/.oculus/page-state.json, folder listed": {
  "kind": "folder",
  "folder": "oculus-state"
 },
 "owner of ~/.oculus/page-state.json, no folder for it": {
  "kind": "workspace"
 },
 "drawn rows (sum of groups) vs rows minus the hidden record": [
  13,
  13
 ],
 "groups, bttd field finding muted": [
  "record:BTTD source EEG (1)",
  "muted:muted (1)"
 ],
 "open count, muted": 13,
 "two hubs, one config finding: signatures differ": true,
 "two display languages, one signature": true,
 "raised twice: one signature": true,
 "search \"venue\"": [
  "entries[3]: a bad field"
 ],
 "settings rows": [
  "website.folder: website.folder",
  "downloads: downloads[0].label"
 ],
 "settings lines": [
  "catalogs:catalogs/vocab.yml: statuses"
 ],
 "settings scope bar": [
  "folders_extra"
 ],
 "apps: by app": [
  "/Users/me/.oculus/apps/clock: clock: one finding"
 ],
 "apps: not an app": [
  "ordo: app.yml: a fault"
 ],
 "funding missing, owner": {
  "kind": "hub",
  "hub": "research-hub"
 },
 "funding view lines": [
  "collection file missing"
 ],
 "career lines": [
  "a website file differs"
 ],
 "no finding: groups": 0,
 "focus.sections [\"command_center\",\"findings\"]: drawn": [
  "command_center",
  "findings"
 ],
 "focus.sections [\"command_center\",\"findings\"]: findings": [],
 "focus.sections [\"findings\",\"findings\"]: drawn": [
  "findings"
 ],
 "focus.sections [\"findings\",\"findings\"]: findings": [
  "focus.sections names findings more than once; it is drawn once"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: drawn": [
  "command_center",
  "tasks"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: findings": [],
 "default focus.sections": [
  "command_center",
  "tasks",
  "findings",
  "quick_add",
  "awaiting",
  "band",
  "lanes"
 ],
 "counts findings, shipped layout": [],
 "counts has findings row": false,
 "findings item tip, section on": "3 findings: the errors in the files and the configuration, and what the audit has open. Open the findings section of Focus.",
 "findings item tip, section off": "3 findings: the errors in the files and the configuration, and what the audit has open. Focus's findings section is turned off in focus.sections.",
 "usage: paneReason(backup start screen)": "login_required",
 "usage: paneReason(prompt, no login words)": "refresh_failed",
 "usage bar: gmail refreshing, backup and uhasselt logged out": "refreshing | Usage refreshers: refreshing. Logged out: backup, uhasselt. Open Usage.",
 "usage bar: gmail running, two logged out": "ok | Usage refreshers: ok. Logged out: backup, uhasselt. Open Usage.",
 "usage bar: every refresher logged out": "logged out | Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage.",
 "usage bar: one down, one logged out": "down | Usage refreshers: down. Logged out: backup. Open Usage.",
 "usage view line, backup": "refresher: logged out since 00:22: Claude Code is not logged in"
}
```

## First runs on the base copy

The base copy `.agents/worktrees/migration-O232-base/` holds `config/`, `src/`, `tests/`, `utils/` and `unused-exports.txt` (`ls -a`), no `package.json` and no `node_modules`. For each run, `ln -s <worktree>/node_modules ../migration-O232-base/node_modules` was made and removed after (`rm ../migration-O232-base/node_modules`); `ls -a ../migration-O232-base` after the last run lists `. .. config src tests unused-exports.txt utils`. Nothing else in the base or the tree was changed for it.

The run config, `.agents/scratch/first.config.ts`, written with Write, sends every import of a worktree `src/` file to the same path in the base, and answers the base's `engineDir` with the base copy, so the run reads the base's `config/` (without it, `engineDir` walks up past the base, which has no `package.json`, to another checkout):

```ts
// First-run config: the repository's config, with the include list set to the tests this round
// adds or changes (or, with FIRST_CASE=1, to the case program), every import of a file under this
// worktree's src/ sent to the same path under the unchanged base copy, and the base's engineDir
// answering the base copy, which holds config/ but no package.json, so the run reads the base's
// config and no other checkout's.
import { dirname, resolve } from 'node:path';
import base from '../../vite.config.ts';
import { defineConfig, type Plugin } from 'vitest/config';

const WT = resolve(import.meta.dirname, '../..');
const BASE = resolve(WT, '../migration-O232-base');
const WT_SRC = `${WT}/src/`;
const BASE_SRC = `${BASE}/src/`;
const ENGINE = '\0first-run:engine-dir';

const toBase: Plugin = {
    name: 'first-run:to-base',
    enforce: 'pre',
    async resolveId(source, importer) {
        if (importer === undefined) return null;
        const wanted = source.startsWith('.') ? resolve(dirname(importer), source) : source;
        const moved = wanted.startsWith(WT_SRC)
            ? BASE_SRC + wanted.slice(WT_SRC.length)
            : wanted;
        if (moved.startsWith(BASE_SRC) && /\/data\/places\/engine-dir(\.ts)?$/.test(moved)) {
            return ENGINE;
        }
        if (moved === wanted) return null;
        const found = await this.resolve(moved, importer, { skipSelf: true });
        return found ?? moved;
    },
    load(id) {
        if (id !== ENGINE) return null;
        return `export function engineDir() { return ${JSON.stringify(BASE)}; }\n`;
    }
};

export default defineConfig(async (env) => {
    const config = await (base as unknown as (e: typeof env) => Promise<Record<string, any>>)(env);
    config.plugins = [toBase, ...(config.plugins ?? [])];
    config.test = {
        ...config.test,
        projects: undefined,
        include:
            process.env.FIRST_CASE === '1'
                ? ['.agents/scratch/first.case.ts']
                : [
                      'tests/state/findings/owner.test.ts',
                      'tests/state/findings/apps.test.ts',
                      'tests/state/findings/settings.test.ts',
                      'tests/server/machine/apps/manifest/app-folder.test.ts',
                      'tests/server/machine/usage/logged-out.test.ts'
                  ]
    };
    return config;
});
```

### The tests this round adds or changes

`TMPDIR= nice -n 10 npx vitest run --config .agents/scratch/first.config.ts --maxWorkers 2`, on the final test files: "Test Files 5 failed (5); Tests 9 failed (9)". Each file's line:

```
FAIL  tests/state/findings/owner.test.ts
Error: Cannot find module '.../migration-O232-base/src/lib/state/system/findings/owner.ts' imported from .../migration-O232/tests/state/findings/owner.test.ts
FAIL  tests/state/findings/apps.test.ts
Error: Cannot find module '.../migration-O232-base/src/lib/state/system/findings/apps.ts' imported from .../migration-O232/tests/state/findings/apps.test.ts
FAIL  tests/state/findings/settings.test.ts
Error: Cannot find module '.../migration-O232-base/src/lib/state/system/config/view/findings.ts' imported from .../migration-O232/tests/state/findings/settings.test.ts
FAIL  tests/server/machine/apps/manifest/app-folder.test.ts
Error: Cannot find module '.../migration-O232-base/src/lib/data/helpers/findings/finding-text.ts' imported from .../migration-O232/tests/server/machine/apps/manifest/manifest-fixture.ts
FAIL  logged-out.test.ts > reads "Not logged in" and "Login expired" as login_required
AssertionError: expected 'refresh_failed' to be 'login_required'
FAIL  logged-out.test.ts > sends no /usage, stops its session and is published logged_out
AssertionError: expected { state: 'down', ...(4) } to match object { state: 'logged_out', ...(1) }
FAIL  logged-out.test.ts > checks the screen again at each tick, so a later login is seen
AssertionError: expected 'running' to be 'logged_out'
FAIL  logged-out.test.ts > stays logged out while its tick reads the screen
AssertionError: expected 'down' to be 'logged out'
FAIL  logged-out.test.ts > words one running, two logged out
AssertionError: expected undefined to be 'Usage refreshers: ok. Logged out: bac...'
FAIL  logged-out.test.ts > words one refreshing, two logged out
AssertionError: expected undefined to be 'Usage refreshers: refreshing. Logged ...'
FAIL  logged-out.test.ts > words every refresher logged out
AssertionError: expected 'ok' to be 'logged out'
FAIL  logged-out.test.ts > words one down, one logged out
AssertionError: expected undefined to be 'Usage refreshers: down. Logged out: b...'
FAIL  logged-out.test.ts > names no logged-out account when none is
AssertionError: expected undefined to be 'Usage refreshers: ok. Open Usage.'
```

(`...` stands for the worktree path `/Users/axelfaes/workspace/oculus/.agents/worktrees`.) `app-folder.test.ts` cannot load there because the base has no `finding-text.ts` at its new place; `scan.ts` there carries no `appFolder` (`grep -c appFolder src/lib/data/model/model-entities.ts` in the base: 0).

### The step's cases on the base

`FIRST_CASE=1 TMPDIR= nice -n 10 npx vitest run --config .agents/scratch/first.config.ts --maxWorkers 1`: "Tests 1 passed (1)". Source of `first.case.ts`, written with Write:

```ts
import { expect, it } from 'vitest';
import { hasPrompt, paneReason } from '../../src/lib/server/machine/usage/refresh.ts';
import { usageWords } from '../../src/lib/state/workbench/navigation/status.ts';
import { focusSections } from '../../src/lib/data/shapes/boards/focus-sections.ts';
import { focusFindings } from '../../src/lib/data/sources/config/sections/focus.ts';
import { countsFindings } from '../../src/lib/data/sources/config/sections/counts.ts';
import { catalogOf } from '../../src/lib/data/sources/config/catalog/options.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';

const BACKUP_START = [
    ' Claude Code',
    ' Haiku 5.5 \u00b7 Login expired',
    ' ~/workspace/research-hub',
    '',
    '\u2500'.repeat(40),
    '\u276f ',
    '\u2500'.repeat(40),
    '  Not logged in \u00b7 run /login'
].join('\n');
const SHEET = [' Settings  Status  Config  Usage', '', ' Session', ' Total cost: $0.00', ' Esc to cancel'].join('\n');
const PLAIN = [' Claude Code', ' Haiku 5.5', '', '\u276f ', '  ? for shortcuts'].join('\n');

it('cases', () => {
    const { config } = loadConfig(engineDir());
    setCatalog(textCatalog(config));
    const entry = catalogOf(config)['behavior.yml']?.['focus.sections'];
    const out: Record<string, unknown> = {};
    out['config folder read'] = engineDir();
    out['usage: hasPrompt(backup start screen)'] = hasPrompt(BACKUP_START);
    out['usage: paneReason(backup start screen)'] = paneReason(BACKUP_START);
    out['usage: paneReason(the sheet /usage opens, no login words)'] = paneReason(SHEET);
    out['usage: hasPrompt(prompt, no login words)'] = hasPrompt(PLAIN);
    const acct = (state: string) => ({ refresher: { state } });
    out['usage: usageWords(running, down, down)'] = usageWords({ accounts: [acct('running'), acct('down'), acct('down')] } as never);
    out['usage: usageWords(running, logged_out, logged_out)'] = usageWords({ accounts: [acct('running'), acct('logged_out'), acct('logged_out')] } as never);
    for (const sections of [['command_center', 'findings'], ['findings', 'findings'], ['command_center', 'tasks']]) {
        const c = { ...config, focus: { ...(config.focus as object), sections } };
        out[`focus.sections ${JSON.stringify(sections)}: drawn`] = focusSections(c, entry as never).sections;
        out[`focus.sections ${JSON.stringify(sections)}: findings`] = focusFindings(c, () => 'behavior.yml', textCatalog(config)).map((f) => f.message);
    }
    out['default focus.sections'] = (config.focus as Record<string, unknown>).sections;
    out['counts findings, shipped layout'] = countsFindings(config, 'layout.yml', textCatalog(config));
    out['counts has findings row'] = Object.hasOwn(config.counts as object, 'findings');
    process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
    expect(Object.keys(out).length).toBeGreaterThan(0);
});
```

Its output on the base:

```
{
 "config folder read": "/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O232-base",
 "usage: hasPrompt(backup start screen)": true,
 "usage: paneReason(backup start screen)": "login_required",
 "usage: paneReason(the sheet /usage opens, no login words)": "prompt_missing",
 "usage: hasPrompt(prompt, no login words)": true,
 "usage: usageWords(running, down, down)": "down",
 "usage: usageWords(running, logged_out, logged_out)": "ok",
 "focus.sections [\"command_center\",\"findings\"]: drawn": [
  "command_center"
 ],
 "focus.sections [\"command_center\",\"findings\"]: findings": [
  "focus.sections names findings, which is no section of the Focus board; it is not drawn"
 ],
 "focus.sections [\"findings\",\"findings\"]: drawn": [],
 "focus.sections [\"findings\",\"findings\"]: findings": [
  "focus.sections names findings, which is no section of the Focus board; it is not drawn",
  "focus.sections names findings, which is no section of the Focus board; it is not drawn"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: drawn": [
  "command_center",
  "tasks"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: findings": [],
 "default focus.sections": [
  "command_center",
  "tasks",
  "quick_add",
  "awaiting",
  "band",
  "lanes"
 ],
 "counts findings, shipped layout": [],
 "counts has findings row": true
}
```

The greps of the base for the places the cases name (run in `migration-O232-base`):

```
grep -ci finding src/lib/views/shared/card/record/RecordCard.svelte: 0
grep -ci finding src/lib/views/shared/card/record/RecordPage.svelte: 0
grep -ci finding src/lib/views/system/workbench/settings/Item.svelte: 0
grep -ci finding src/lib/views/system/workbench/settings/List.svelte: 0
grep -ci finding src/lib/views/system/workbench/settings/scopes/ScopeBar.svelte: 0
grep -ci finding src/lib/views/apps/Apps.svelte: 0
grep -ci finding src/lib/views/academic/career/Career.svelte: 0
grep -ci finding src/lib/views/boards/collection/Collection.svelte: 0
grep -ci finding src/lib/views/boards/focus/Focus.svelte: 0
grep -n too_tall src/lib/views/academic/present/arrange/Tile.svelte:
169:                            label={t('present.too_tall')}
170:                            glyph={t('present.too_tall_glyph')}
grep -c 'record?:' src/lib/data/model/model-entities.ts: 0
grep -c appFolder src/lib/data/model/model-entities.ts: 0
grep -n "logged_out\|'refreshing'" src/lib/server/machine/usage/refresh.ts:
161:            state: 'refreshing',
205:        publish(account, 'refreshing', '');
```

Case by case on the base: no finding carried a record, so no card, page, Focus group, Settings line, scope bar line, Apps row, collection line or Career line drew one; the slide too tall was the Too tall chip; `[command_center, findings]` drew `[command_center]` with a finding and `[findings, findings]` nothing with two; the counts row held `findings`; the backup start screen read `login_required`, and the bar with one running and two logged-out refreshers said "ok" only because `logged_out` was no state the base publishes (the refresher was published `down`, and the bar said "down"); the refresher published `refreshing` at every tick's start.

## Verification after the last change

| Check | State | Command and output |
| --- | --- | --- |
| prettier | DONE | `npx prettier --check <201 changed files under src tests config>`: "All matched files use Prettier code style!" |
| eslint | DONE | `npx eslint <changed .ts/.svelte files>`: no output, exit 0 |
| ASCII gate | DONE | the spec's perl command over `src tests config` (the tree has no `bin`): no output, exit 0 |
| npm run check | DONE | "COMPLETED 4844 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| unused exports | DONE | `sh utils/unused-exports.sh` against `../migration-O232-base/unused-exports.txt`: only `src/lib/state/system/audit.svelte.ts: AuditKind` becoming `src/lib/state/system/findings/audit.svelte.ts: AuditKind`, the moved file's line |
| folder-check | DONE | `sh utils/tree/folder-check.sh`: no output, exit 0 |
| npm run diagrams | DONE | exit 0; `docs/diagrams/` rewritten; `tests/checks/diagrams` in the run below |
| tests/checks | DONE | `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2`: "Test Files 23 passed (23); Tests 345 passed, 9 skipped (354)" (the skips: OCULUS_TEST_HUB is not set) |
| Guarded, usage and related test files | DONE | 48 test files that import a module this round changed (found by `grep -rlE` over `tests` for each changed module and for the fixtures that import them), with `tests/routes/edit/audit-mute.test.ts` (G1's mute row), `tests/data/sources/config/settings/focus-sections.test.ts` (G13), `tests/data/sources/config/boards.test.ts`, `counts.test.ts`, `tests/state/workbench/count-row.test.ts` (G116) and the usage files `refresh.test.ts`, `logged-out.test.ts`, `--maxWorkers 2`: "Test Files 1 failed, 52 passed (53); Tests 1 failed, 832 passed (833)". The one failure is `tests/checks/tree/boundaries.test.ts`, "Test timed out in 5000ms", while the load average was 15.45 (`uptime`); it passed in the `tests/checks` run above (timeout 0) and run alone after: "Test Files 1 passed (1); Tests 11 passed (11)". G12's config tests are in `tests/checks` |
| Round-1 tests | DONE | the verbose run of item 7 above: 5 files, 25 passed |
| Looks | NOT DONE | the step's rules bar a page or browser |
| No process left running | DONE | every `node` or `npm` process's working folder from `lsof -a -p <pid> -d cwd`: none in `migration-O232` or `migration-O232-base`. The vitest processes running now are in `.agents/worktrees/migration-O234` and in a `base-run` folder of the session scratch folder, which this builder did not start |
| Scratch removed | DONE | `.agents/scratch/` deleted; `ls -a .agents` lists `plan.yaml` only |

## Files and line counts

`git status --porcelain`: 186 modified, 11 deleted, 15 untracked entries (folders counted once; three of them the ledger files `briefs/O232-round-1.md`, `reviews/O232-refuter.md` and this report). The new files of the tree, `wc -l`:

```
    9 config/text/views/shared/findings.yml
  194 src/lib/data/helpers/findings/finding-text.ts (moved from data/helpers/)
   20 src/lib/data/helpers/findings/record.ts
   78 src/lib/data/helpers/findings/signature.ts
  118 src/lib/state/system/config/view/findings.ts
   60 src/lib/state/system/findings/apps.ts
   25 src/lib/state/system/findings/audit.svelte.ts (moved)
   63 src/lib/state/system/findings/audit.ts (moved)
  227 src/lib/state/system/findings/findings.svelte.ts
  149 src/lib/state/system/findings/groups.ts
   75 src/lib/state/system/findings/key-choice.ts (moved from state/boards/collection/)
   88 src/lib/state/system/findings/owner.ts
   40 src/lib/state/system/findings/places.ts
  167 src/lib/views/boards/focus/findings/FindingsGroup.svelte
  232 src/lib/views/boards/focus/findings/FocusFindings.svelte
   70 src/lib/views/boards/focus/findings/KeyChoice.svelte (moved from views/system/findings/)
  308 src/lib/views/boards/focus/lanes/Band.svelte (moved from views/boards/focus/)
   74 src/lib/views/shared/card/record/findings/FindingLine.svelte
   36 src/lib/views/shared/card/record/findings/FindingsMark.svelte
   63 src/lib/views/shared/card/record/findings/FindingsSection.svelte
   59 src/lib/views/shared/card/record/findings/MuteFinding.svelte
   18 src/lib/views/shared/card/record/findings/open-finding.ts
   50 src/lib/views/shared/card/record/page/RecordDetails.svelte (moved)
  128 src/lib/views/shared/card/record/page/RecordPage.svelte (moved)
   55 tests/data/sources/config/settings/focus-sections.test.ts
   51 tests/server/machine/apps/manifest/app-folder.test.ts
  238 tests/server/machine/usage/logged-out.test.ts
   49 tests/state/findings/apps.test.ts
   63 tests/state/findings/owner.test.ts
   57 tests/state/findings/settings.test.ts
```

Deleted: `config/text/views/system/findings.yml`, `src/lib/views/system/findings/Findings.svelte`, `AuditSection.svelte`, and the old places of the moved files above.

Files at or near a limit: `src/lib/data/model/model-entities.ts` 880 and `src/lib/state/life/present.svelte.ts` 880 (limit 880); `src/lib/data/index.ts`, `src/lib/server/root/context.ts`, `src/lib/state/client/context.ts`, `tests/data/sources/manifests/manifests.test.ts` 879. Largest changed components: `Settings.svelte` 518, `Collection.svelte` 495, `ProjectCard.svelte` 492 (limit 520). `config/defaults/behavior.yml` 1044 and `config/options/behavior.yml` 2195 have those lengths at the base too (`git show b310b49ee:<file> | wc -l`). `tests/state/findings` holds 3 items and `tests/state` 10, since `tests/state/system` holds 10 already.

Paths outside the write lists, each needed:

- `docs/palette.md`: the generated palette page lost its line `| Findings | findings |`, written by `npm run docs:palette`; `tests/checks/diagrams/palette.test.ts` fails while the page names a view that does not exist. Accepted by round 1 item 8.
- `config/options/behavior.yml:975`, the help of `editor.languages`, which named the Findings view. Accepted by round 1 item 8.
- `src/lib/server/machine/apps/read/across/ids.ts`, `languages.ts`, `key-notes.ts`: they raise app findings too, so each carries `appFolder: app.row.folder`. `across/stored.ts` raises findings about stored values in the settings file, drawn in Settings, and carries none.
- `src/lib/state/system/findings/findings.svelte.ts`: `FindingRow.appFolder`, and `signatureOf` for the tile, which takes the place of `ofFile` (no reader: `grep -rn "ofFile" src tests` named only that file).
- `src/lib/views/apps/Apps.svelte`: the new `apps.ts` shape and the row's name.
- `src/lib/views/boards/collection/Collection.svelte:184-186`: the call of `missingCollection` without the message.
- `src/lib/state/life/present.svelte.ts`: `TallMark.finding`, the finding written for the slide's place.
- `tests/state/findings/apps.test.ts`, `settings.test.ts`, `tests/server/machine/apps/manifest/app-folder.test.ts`: the tests of items 2 and 5.
- `docs/diagrams/*`: written by `npm run diagrams`.

## Raise sites given an owner

File findings (`record` set at the raise site; the hub name written by `partFindings`, `src/lib/data/snapshot/hubs/merge.ts:306`, and by `src/lib/server/root/watch/build.ts:122` for a repository's project):

- `src/lib/data/snapshot/validate.ts`: `projectRecord` :50; manifest findings :115, :168, :188, :219, :238, :371, :410; collection field findings :287 (`recordOf`); a reference :466; registry rows :516, :545.
- `src/lib/data/snapshot/validate-kinds.ts`: :29 (`recordAbout`), :49, :70.
- `src/lib/data/snapshot/schema/check.ts:427`: an entry of a checked document, through the document's `owner`.
- `src/lib/data/snapshot/schema/run.ts`: :218 (an entry of a collection), :590 (a project's file).
- `src/lib/data/sources/collections.ts:367`: an entry of a collection file.
- `src/lib/data/sources/documents/places.ts:167`: a project's places.
- `src/lib/data/sources/documents/feeds.ts`: the lead findings by the feed's primary key (`identityFindings(..., 'leads')`, `leadStatusFindings(..., primaryKey)`).

Audit findings (`record` written with the hub at `src/lib/server/content/audit/rules.ts:340-344`):

- `src/lib/server/content/audit/projects.ts`: project findings :147, :198, :216, :231, :247, :259, :305, :368, :393, :430, :479, :508, :521; entry findings :161, :567, :579, :588, :599 (`entryAbout`, `rules.ts:313-319`).
- `src/lib/server/content/audit/freshness.ts:143`: a project's deposit and reproduction findings.

Each line above was printed with `sed -n <line>p` in this round. Findings left with no record, each about no one record: a file that does not parse, a schema block, a collection's own list entry, the config findings, the apps findings, the workspace file's findings, the deck findings (`present.yml`), the docs findings, the Career source findings, the audit's hub-wide kinds (a missing collection, a website file). Each goes to the workspace, Oculus, its folder or its hub by `findingOwner`.

## Kind files of the card

`grep -c -E 'findingAbout|projectAbout|findingsOf'` over each kind file: 2 for each that hands its record, 0 for the rest; `RecordCard.svelte:347` draws `<FindingsMark about={findingsOf} />`.

| Kind file | Hands its record |
| --- | --- |
| `views/shared/card/project/ProjectCard.svelte` | yes, `projectAbout(item.project)` |
| `views/shared/forms/entry/card/EntryCard.svelte` (entries of every collection, people included) | yes |
| `views/shared/card/record/registry/VenueCard.svelte` | yes |
| `views/shared/card/record/registry/DatasetCard.svelte` | yes |
| `views/shared/card/record/registry/DomainCard.svelte` | yes |
| `views/shared/card/record/registry/LineCard.svelte` (pillar line) | yes |
| `views/shared/card/feed/LeadCard.svelte` | yes, collection `leads` |
| `views/shared/card/feed/RadarCard.svelte` (Lit Watch paper) | yes, collection `radar` |
| `views/shared/card/feed/PostCard.svelte` (LinkedIn post) | yes, collection `linkedin` |
| `views/shared/card/record/sets/ArchivalCard.svelte`, `OrphansCard.svelte`, `NoFundingCard.svelte` | no: a set is no record |
| `views/feeds/literature/LiteratureCard.svelte` | no: a search result, not a record of a file |
| `views/feeds/inbox/InboxCard.svelte`, `views/academic/career/CareerCard.svelte`, `views/system/status/Gallery.svelte` | no: no record of a hub |

Pages: `Project.svelte`, `Entry.svelte`, `Person.svelte` and `Post.svelte` hand `findingsOf` to `RecordPage`; `Listing.svelte` has no record.

## Doc text

The current lines, printed with `sed -n <line>p` this round:

- `docs/HELP.md:45` now: "- Eleven views exist once: Settings, Focus, Usage, Live HPC, Findings, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is." Should read: "- Ten views exist once: Settings, Focus, Usage, Live HPC, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is."
- `docs/HELP.md:101` now: "- Its sections, and their order, are `focus.sections` of `config/defaults/behavior.yml`: the command center, the tasks, the quick add, the Awaiting box, the band and the lanes." Should read: "- Its sections, and their order, are `focus.sections` of `config/defaults/behavior.yml`: the command center, the tasks, the findings, the quick add, the Awaiting box, the band and the lanes."
- `docs/HELP.md:386` now: "- The entries of a file with no primary key are read-only, and the Findings view offers Set as primary key on it." Should read: "- The entries of a file with no primary key are read-only, and its finding in Focus's findings section offers Set as primary key on it."
- `docs/HELP.md:540-546` (the section "Findings") should read:

  ```
  ### Findings

  The problems found in the hubs' files and the configuration, each with its file and line, and what the audit finds a hub is missing, are drawn where they belong: a record's finding on its card ("2 findings", each message on hover) and at the top of its page; a setting's finding under its row in Settings, and a finding of the scope's file that no setting covers under the file the scope bar names; an app's under its row in Apps, and a folder that is no app as its own row, named by the folder, saying "not an app"; a slide drawn taller than its frame as a line under its tile in Present, with its mute control; a missing collection file at the top of its view; a website file at the top of Career. Every finding is also in Focus's findings section, grouped by the record, hub, workspace, Oculus or folder it is about, with the muted ones last. The status bar counts the open ones and opens that section.

  - Each convention under `audit:` ([the hub's settings](data-map.md#the-hubs-settings)) applies once the hub sets it.
  - Mute, on any finding's row, writes the finding's signature to `audit_ignore:` in the open workspace file's `settings:`; a muted finding leaves every count and every place but the group Muted.
  - A website finding of a generated file that differs is drawn at the top of Career, whose toolbar holds Write the website while `website.cv_sections` holds a section, `website.cv_lists` a row, every key of `website.cv_fields` a word, `website.paper_fields` a row and `website.paper_list` a word.
  ```
- `docs/data-map.md:15` now: "A finding is a fault in a hub's files that oculus reports in the Findings view, with the file and the line." Should read: "A finding is a fault in a hub's files that oculus reports with the file and the line, on the record it is about and in Focus's findings section."
- `docs/decks.md:13` ends now: "... one that lacks it is a finding: a fault oculus reports in the Findings view, with the file and the line." Should end: "... one that lacks it is a finding: a fault oculus reports with the file and the line in Focus's findings section."
- `docs/apps.md:119` now: "A fault makes the folder no app; the Findings view names it as `apps[<name>]` with a sentence. An unknown `glyph` is the one fault that still offers the app." Should read: "A fault makes the folder no app; Apps lists the folder as its own row, named by the folder, saying "not an app", with each finding under it, and Focus's findings section names it as `apps[<name>]`. An unknown `glyph` is the one fault that offers the app all the same."
- `docs/apps.md:846`, the last cell: "look for `apps[<name>]` in Findings" should read "look for the folder's row in Apps, or `apps[<name>]` in Focus's findings section".
- `docs/apps.md:860`, the last cell: "read `apps[<name>]` in Findings" should read "read the lines under the app's row in Apps".
- `docs/templates.md:79`: "(the Findings view's Set as primary key" should read "(the Set as primary key of the file's finding in Focus's findings section".
- `README.md:51` now: "- **System**: change settings and look at oculus itself: its views, pages, processes, status, findings, audit and the history of its writes." Should read: "- **System**: change settings and look at oculus itself: its views, pages, processes, status and the history of its writes."

## Data change

Files outside the repository that name the view `findings`. None was opened: the step's rules bar reading `~/.oculus/` and any hub, so what each holds is not verified.

- `~/.oculus/layouts.json`: a saved layout made from the shipped System page holds, in that page's pane, the tab entry for the view `findings` (`{ "view": "findings", "pinned": true }` in its shipped form), and a page's view list may name `findings`. The landing removes those entries once (`grep -n '"findings"' ~/.oculus/layouts.json` shows them). Left in place, the tab opens as a tab of a view that does not exist, with no code added for it.
- A hub's `.oculus/config.yml` that overrides `counts` whole with a `findings` row: that row is a finding of the config check ("counts.findings names no view that draws a count; the row is not read"). The landing takes the row out where one exists (`grep -n "findings:" <hub>/.oculus/config.yml`).
- A workspace file or hub setting that sets `focus.sections` to a list without `findings`: the section is not drawn there, and the status bar item shows its count with no press. Add `findings` to the list to draw it.

## Visible changes, before and after

Before is the base (`b310b49ee`), after is this worktree.

- Focus, a `missing_dir` finding of the workspace file `~/workspace/research-hub/.oculus/workspaces/research-hub.yml` (round 1 item 1): before, a row of the Findings view; after, a row in the group "Workspace" of Focus's findings section.
- Focus, a finding of a file under `~/workspace/research-hub/side-projects/theaxec.github.io` (item 1): before, a row of the Findings view; after, a row in the group "theaxec.github.io".
- Focus, a finding of the hub's `.oculus/config.yml` (item 1): before, a row of the Findings view; after, a row in the group "research-hub".
- Focus, a finding of oculus's `config/defaults/behavior.yml` (item 1): before, a row of the Findings view; after, a row in the group "Oculus".
- Apps, a root folder `ordo/.oculus/apps/ordo` refused as an app (item 2): before, not listed; after, a row "ordo" with "not an app" in the error colour and its findings under it.
- Apps, a root's apps folder that is a link out of its root, or one folder reached through two roots (item 2): before, not listed; after, not listed either, and the finding is a row in Focus's findings section only.
- Present tile of a slide too tall (item 4): before, a "Too tall" chip; after, the line "slide too tall: <title> runs past its frame by 12% of the frame's height" under the caption, cut to the tile and whole on hover, with the mute control at its end; a press on the line or the control does not show the slide; once muted, the line is gone.
- Settings, Workspace scope, a finding of the workspace file's `folders:` entry (item 5): before, nothing; after, the finding's line (message, place, mute control) under the scope bar that names the workspace file. The same holds for a finding of a hub's `.oculus/config.yml` that no setting covers, in that hub's scope.
- A record's card mark hover (item 6): before, no mark; after, the messages of the open findings, one to a line, with no heading line.
- A record's page (item 6): before, nothing; after, a section headed "Findings" in the error colour with no glyph, one line per open finding.
- Focus's findings section heading (item 6): before, no section; after, "Findings" with its count and a search box, with no glyph.
- Focus's findings section, each row's message (item 6): before, no section; after, in the error colour (`--c-red-txt`), as every other finding line.
- Focus's findings section, its left edge: before, no section; after, the error colour (`--c-red`). See "Judgment calls".
- Status bar usage item, backup and uhasselt logged out, backup's tick reading its screen (item 7): before, "down", hover "Usage refreshers: down. Open Usage."; after, "logged out", hover "Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage." The Usage view's line for backup stays "refresher: logged out since 00:22: Claude Code is not logged in" through the tick (before: "refresher: down since 00:22: Claude Code needs a login", and "refreshing" while each tick ran).
- Write the website (Behaviour 6, round 1 item 9): before, a "Write the website" button on each website row of the Findings view's Audit section (`AuditSection.svelte:160-168` at the base) and one in the Career toolbar; after, the Findings view and its rows are gone, so only the Career toolbar's button remains (`Career.svelte:153-156`).
- A collection whose file is missing: before, nothing in its view; after, the finding's line at the top.
- Career: before, nothing; after, each website finding as a line under its toolbar.
- System page: before, a pinned Findings tab and the System rail button counting findings; after, no Findings tab, no findings count on any tab or rail button.
- Status bar findings item: before, a press opened the Findings view; after, it opens Focus at its findings section, unfolded and scrolled into view; with the section off, it shows its count, takes no press, and its hover ends "Focus's findings section is turned off in focus.sections."
- Status bar usage item, gmail running and backup and uhasselt logged out: before "down", hover "Usage refreshers: down. Open Usage."; after "ok", hover "Usage refreshers: ok. Logged out: backup, uhasselt. Open Usage."
- Status bar findings item hover, three findings: before "3 findings: the errors in the hub's files and the configuration, and what the audit has open. Open Findings."; after "3 findings: the errors in the files and the configuration, and what the audit has open. Open the findings section of Focus."
- A finding's mute control hover: before "Park this finding. It stays true and moves to the muted section."; after "Mute this finding. It stays true, leaves every count, and moves to the group Muted of Focus's findings section."
- No finding at all: before (the Findings view) "No findings: every id resolves, every status is in the vocabulary, and the audit has nothing open: no markers, no data gaps or missing sections, no missing required files, no status chip or project folder out of place, no readability warnings and no website file that differs from what the hub's files give."; after (Focus's findings section) "No findings: every id resolves, every status is in the vocabulary, and the audit has nothing open."
- Settings help of `audit_ignore`: before "The finding signatures the reader has parked, each the twelve hex characters the mute control of the Audit section of Findings writes here. A parked finding stays true and is drawn in the muted section."; after "The signatures of the findings the reader has muted, each the twelve hex characters the mute control on a finding's row writes here. A muted finding stays true, leaves every count, and is drawn only in the group Muted of Focus's findings section."
- Settings help of `focus.sections`: the list gains "findings (every open finding, grouped by what it is about, with the muted ones last)" after tasks, and the sentence "Without findings, the status bar's findings item shows its count and opens nothing."; its choices gain `findings`.
- Settings help of `editor.languages`, `latex.literate_recipes`, `latex.program_recipes`, `latex.recipes`, `latex.tools`: before "... is listed in the Findings view"; after "... is a finding, drawn under this setting's row and in Focus's findings section".
- The comment of `counts` in `config/defaults/layout.yml:317`, which Show Defaults shows: the clause "Findings its file findings and the open findings of its Audit section," is gone (`git grep` finds it at the base, `grep -rln` over `config` finds it nowhere now).
- The Settings list `audit_ignore` refusal: before "This list only drops items; an item is added from the Audit section of Findings"; after "This list only drops items; an item is added by the mute control on a finding's row".
- A write to a file whose schema does not read: before "... the Audit section of Findings names the fault; correct the schema"; after "... Focus's findings section names the fault; correct the schema" (server sentence and the collection view's banner).
- Present, a deck whose `present.yml` does not parse: before "... The Audit section of Findings says where."; after "... Focus's findings section says where."

## Judgment calls

- The left edge of Focus's findings section is the error colour (`FocusFindings.svelte:204`, `--c-red`), the edge `FindingsSection.svelte` draws on a record's page, so no finding place draws amber; the round named the row's message, not the edge. The tasks section's edge is teal (`Tasks.svelte:186`). If Axel wants another edge, it is one token.
- The tile finds its row by signature through the finding the store writes for the slide's place, not one per deck: a slide drawn in two decks (its project's and the portfolio) is one finding, and its key or message may differ between the decks (a repeated key gets `~2`, `read.ts:671-679`), so each tile reads the one written finding.
- The uncovered user-file findings of Settings are drawn under the scope bar, the one line that names the scope's file until O234's file box lands. A user file read by no row of the scope (another hub's file) is drawn in Focus only.
- `missingCollection` matches by scope, hub, kind `data`, no file and no record. Every other finding the audit raises for a collection's scope is about an entry of a file that is there, so it names the file (`fileOf`) and, for an entry with a key, its record (`projects.ts:563-603`).
- The record's hub is written at the merge (`partFindings`) and for a repository's project at the build, since a check reads one hub's files and does not know the hub's name.
- Signatures of non-audit findings are computed on the page (`signature.ts`), FNV-1a 64-bit cut to twelve hex characters, the length of an audit signature, so `audit_ignore:` holds both kinds. A finding carrying its catalog key (`worded`) is signed by the key and arguments, so a mute holds in every display language.
- Muted is the union of the audit's muted list and the merged `audit_ignore:`.
- The mute words stay in `audit.yml`; the shared finding words are in `config/text/views/shared/findings.yml`.
- Record groups are ordered by their label, as the lanes name a record (`labelOf`, short title else title), handed in by the view (`RecordReader.projectLabel`), so `state/system` imports nothing from `state/boards`.
- `key-choice.ts` moved from `state/boards/collection/` to `state/system/findings/`, beside the store that reads it.
- The Muted group's heading draws no count.
- A press on a refused folder's row in Apps opens its first finding.
- Website lines include `publink` findings about a record, which also show on the record.
- `recordAbout` and `recordPart` live in `data/helpers/findings/record.ts`, which keeps `model-entities.ts` at 880 lines.
- `addRow` (`state/system/findings/audit.ts`) is the one way the store, Settings and Apps gather rows under a key.
- `loggedOut`, `usageTip`, `signedPlace`, `FINDINGS_REVEAL`, `outOf`, `markWords`, `sourceFile` and `inUserFile` are module-private (`grep -rn -E "(const|function) <name>"`: no `export`), so no export is added without an importer.

## Wrong premises

- The brief's visible-change line for the usage item says gmail refreshing with two logged out gives "ok". The step keeps "refreshing" while a refresher runs, so that combination gives "refreshing" with the hover naming backup and uhasselt; gmail running gives "ok" (case output above).
- `Listing.svelte` shows a set of projects, which is no record, so it hands no record to its page.
- The docs findings (`data/sources/documents/docs.ts`) are about config documents, not records, so they carry none.
- The tasks section draws no empty line of its own, so the findings section has its own (`focus.findings.none`, `none_match`).
- No check raises a finding about a LinkedIn post; the post card and page hand their record.
- Round 1 item 2: the Apps view has no line per root, so a finding about a root's apps folder is drawn in Focus only.

## Limitations

- Pre-existing, not changed: `RecordPage.svelte:121` uses `--danger`, which no token defines (`grep -rn -- "--danger:" src config`: no output).

## Unused-exports lines added

None. The only difference from the base list is the moved file's existing line (`AuditKind`).

## History-words grep

Over the added lines of `src tests config` and the new files: `grep -E "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands|\b[OQDZXG][0-9]+[a-z]?\b|20[0-9][0-9]-[0-9][0-9]"` on comment, test-title and test-case-title lines. Hits, each judged:

```
+// themselves, a bad id or an unknown chip; this is what is true of the files and still wants
+     * name their files under; empty before the server has answered.
+    /** The message of the slide's finding, empty while the slide fits and before it is laid out. */
+    // the dated lines, in place of its blocks. A kind that hands `deleting` has the question before
+// a catalog string with and the one the server words every finding with before the snapshot
+// holds one, and the server formats every finding before it goes on the wire as a plain `message`.
+ * forms and the key before it holding an `other` form. A display language and a workspace's
+ * The record of one hub's files a check names, before the merge writes the hub's name into it: the
+    // each column hides; a column that had cards before the filter is drawn with its count and
```

Each "before" is an order at run time (before the server answers, before a slide is laid out, before the merge writes), and "still wants doing" in `scan.ts` means "remains to be done"; none compares with an earlier state of the code.

## Edits to existing assertions and test titles

- `tests/checks/config/config-folder.test.ts`: the expected file list, before `'views/system/findings.yml'`, after `'views/shared/findings.yml'`.
- `tests/checks/tree/layer-rows.ts` (`ALLOWED`, state row): before `'data/helpers/finding-text'`, after `'data/helpers/findings/finding-text'` and `'data/helpers/findings/signature'`.
- `tests/data/sources/config/counts.test.ts`: a row added, `{ findings: { tab: true, rail: true } }` giving `['counts.findings: counts.findings names no view that draws a count; the row is not read']` (G116).
- `tests/routes/docs/primary-key.test.ts`: describe title, before 'the choices the Findings view offers', after "the choices a finding's row offers"; its import of `keyChoicesOf` points at the moved file.
- `tests/server/root/workspace-follow.test.ts`: test title, before 'keeps the port in force and gives the Findings view a finding naming the key and the restart', after 'keeps the port in force and gives the config payload a finding naming the key and the restart'.
- Comment and title edits naming the removed view: `config.test.ts:197`, `workspace-follow.test.ts:5`, `hub-portfolio.test.ts:78`, `decks.test.ts:3`, `primary-key.test.ts:8-10`.
- Fixtures, no assertion: `tests/views/system/workbench/workbench-fixture.ts` hands `findings: []` to Item; `tests/state/sessions/served-roots.client.test.ts` gains `config: ''`.
- Import paths only (the moved `finding-text.ts`, `key-choice.ts` and fixtures): 21 test files, counted by `git diff -U0` per file with import lines left out.
- `tests/server/machine/usage/logged-out.test.ts` (new in this step): the test 'stays logged out while its tick reads the screen', `vi` imported, and its head comment saying the state is kept while a tick reads the screen.

## Commands that wrote files

Every edit of the tree's source, tests, config and the ledger report was made with the Edit and Write tools. Besides those:

- `npx prettier --write` formatted, after edits: `Tile.svelte`, `present.svelte.ts`, `places.ts`, `Collection.svelte`, `Apps.svelte`, `apps.ts`, `scan.ts`, `owner.ts`, `refresh.ts`, `logged-out.test.ts`, `Settings.svelte`, `List.svelte`, `ScopeBar.svelte`, `config/view/findings.ts`, `findings.svelte.ts`, `app-folder.test.ts`, `tests/state/findings/apps.test.ts`, `settings.test.ts`, `owner.test.ts`.
- `npm run diagrams` wrote `docs/diagrams/*`; `npm run docs:palette` wrote `docs/palette.md`.
- Shell redirects wrote run outputs under `.agents/scratch/` (`first-run.txt`, `first-case-run.txt`, `round1-run.txt`, `built-run.txt`, `cases-final.txt`) and under the session scratch folder (the changed-file list, eslint, check, unused-exports and test-run outputs); all deleted before this report. The case files and the two configs under `.agents/scratch/` were written with Write and are deleted.
- `ln -s` and `rm` of the `node_modules` link in the base copy, three times, as round 1 item 10 says.
- Read only, against spec.md's list of git commands: one `git ls-files --others --exclude-standard` listed the untracked files; it changed nothing.
