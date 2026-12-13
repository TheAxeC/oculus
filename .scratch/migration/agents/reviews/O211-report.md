# O211 builder report

NOT done as written: A4's sentence "`RowIcon.svelte` takes the open glyph as a prop" (the open glyph reaches the row through the `glyph` prop `RowIcon` already has, chosen in `FileRow.svelte`; evidence under the last heading). Two departures from the brief's text, both needed by a listed change and named under the last heading: `src/lib/ui/tree/TreeItem.svelte` changed (2 lines changed, still 520 lines) because the boundaries check refuses the style A3 asks for, and `src/lib/server/files/workspace/folders.ts` not changed because the page already receives each folder's `real` path. Every other part of "What to build" is built and every check of "Verify before you report" ran green.

## The cases' first run

The non-look cases were run on the unchanged tree with one case-run program, `node --import ./.agents/scratch/runes.mjs .agents/scratch/cases.ts` (a shim defining the Svelte runes, since `folds.ts` imports `.svelte.ts` modules), run again after the change. The program and the shim lived in `.agents/scratch/`, which is removed; the program's source is quoted at the end of this section. The program loads the shipped config with `loadConfig(engineDir())`, calls the reader (or `settingReader(...).text(...)` while the reader did not exist), `iconFindings`, `behaviorFindings`, `settingFindings`, `readIconTheme`, `themedFolderIcon`, `hasOpenFolderIcon` when present, reads the two catalog lines, calls `listGroups(tree, filter, () => false, top, folders)` over workspace trees with `folders` research-hub, cathedra, and oculus written as `~/link/oculus` with real path `~/workspace/oculus`, and folds two Claude records (`/repos/alpha` then `/repos/beta`) through `foldClaude`, `finish` and `group`.

First run (unchanged tree), output as printed:

```
folder_arrows absent: {"value":"threw: config/options/behavior.yml holds no entry, or no default that reads, for files.folder_arrows, so files.folder_arrows cannot be read","problems":[]}
folder_arrows sideways: {"value":"threw: config/options/behavior.yml holds no entry, or no default that reads, for files.folder_arrows, so files.folder_arrows cannot be read","problems":[]}
findings naming folder_arrows: []
theme folder and different folderExpanded: {"hides":"no field","ownOpen":"no function","closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"b.svg"}}
theme folder only: {"hides":"no field","ownOpen":"no function","closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"a.svg"}}
theme folderExpanded same definition as folder: {"hides":"no field","ownOpen":"no function","closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"a.svg"}}
theme folderExpanded only in light, light colour theme: {"hides":"no field","ownOpen":"no function","closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"b.svg"}}
theme hidesExplorerArrows true: {"hides":"no field","ownOpen":"no function","closed":null,"open":null}
theme hidesExplorerArrows false: {"hides":"no field","ownOpen":"no function","closed":null,"open":null}
theme hidesExplorerArrows absent: {"hides":"no field","ownOpen":"no function","closed":null,"open":null}
theme hidesExplorerArrows "true" (not a boolean): {"hides":"no field","ownOpen":"no function","closed":null,"open":null}
glyphs.yml folder_open: "absent"
icons.yml folder_open: "absent"
groups research-hub, oculus, cathedra; cathedra newest: ["~/workspace/cathedra[c1]","~/workspace/research-hub[r1]","~/workspace/oculus[o1]"]
unlisted O209, zeta, unknown: ["[u1]","~/workspace/zeta[z1]","~/workspace/oculus/.agents/worktrees/migration-O209[w1]","~/workspace/research-hub[r1]"]
listed folder whose path is a link (dir ~/link/oculus, real ~/workspace/oculus); server key is the real path: ["~/workspace/oculus[o1]","~/workspace/zeta[z1]","~/workspace/research-hub[r1]"]
pinned yesterday, hour ago, now: ["~/workspace/research-hub[pinned-yesterday,now,hour-ago]"]
hour-ago session writes a line: ["~/workspace/research-hub[pinned-yesterday,hour-ago,now]"]
needs input started an hour ago beside one started now: ["~/workspace/research-hub[waiting,now]"]
new session with no stamp yet: ["~/workspace/research-hub[pinned-yesterday,now,hour-ago,fresh]"]
the fresh session gets its first stamp: ["~/workspace/research-hub[pinned-yesterday,fresh,now,hour-ago]"]
pinned-yesterday unpinned: ["~/workspace/research-hub[now,hour-ago,pinned-yesterday]"]
ties by id (same start): ["~/workspace/research-hub[b,a]"]
moved session: cwd and first folder: {"cwd":"/repos/beta","first":"no field"}
moved session: its group: ["/repos/beta"]
```

No case was one the brief's own rules get wrong, so the build went on without a stop.

After the change, the same program, output as printed:

```
folder_arrows absent: {"value":"theme","problems":[]}
folder_arrows sideways: {"value":"theme","problems":["files.folder_arrows: choice"]}
shipped config: icon, behavior and setting findings (count): 0
shipped config: findings naming folder_: []
sideways: the worded finding: [{"file":".../config/defaults/behavior.yml","key":"files.folder_arrows","message":"files.folder_arrows must be one of theme, shown, hidden, not \"sideways\"; the default is used" ...
theme folder and different folderExpanded: {"hides":false,"ownOpen":true,"closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"b.svg"}}
theme folder only: {"hides":false,"ownOpen":false,"closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"a.svg"}}
theme folderExpanded same definition as folder: {"hides":false,"ownOpen":false,"closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"a.svg"}}
theme folderExpanded only in light, light colour theme: {"hides":false,"ownOpen":true,"closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"b.svg"}}
theme hidesExplorerArrows true: {"hides":true,"ownOpen":false,"closed":null,"open":null}
theme hidesExplorerArrows false: {"hides":false,"ownOpen":false,"closed":null,"open":null}
theme hidesExplorerArrows absent: {"hides":false,"ownOpen":false,"closed":null,"open":null}
theme hidesExplorerArrows "true" (not a boolean): {"hides":false,"ownOpen":false,"closed":null,"open":null}
glyphs.yml folder_open: "  folder_open: \"[o]\""
icons.yml folder_open: "    folder_open: folder-open"
groups research-hub, oculus, cathedra; cathedra newest: ["~/workspace/research-hub[r1]","~/workspace/cathedra[c1]","~/workspace/oculus[o1]"]
unlisted O209, zeta, unknown: ["~/workspace/research-hub[r1]","~/workspace/oculus/.agents/worktrees/migration-O209[w1]","~/workspace/zeta[z1]","[u1]"]
listed folder whose path is a link (dir ~/link/oculus, real ~/workspace/oculus); server key is the real path: ["~/workspace/research-hub[r1]","~/workspace/oculus[o1]","~/workspace/zeta[z1]"]
pinned yesterday, hour ago, now: ["~/workspace/research-hub[pinned-yesterday,now,hour-ago]"]
hour-ago session writes a line: ["~/workspace/research-hub[pinned-yesterday,now,hour-ago]"]
needs input started an hour ago beside one started now: ["~/workspace/research-hub[now,waiting]"]
new session with no stamp yet: ["~/workspace/research-hub[pinned-yesterday,fresh,now,hour-ago]"]
the fresh session gets its first stamp: ["~/workspace/research-hub[pinned-yesterday,fresh,now,hour-ago]"]
pinned-yesterday unpinned: ["~/workspace/research-hub[now,hour-ago,pinned-yesterday]"]
ties by id (same start): ["~/workspace/research-hub[a,b]"]
moved session: cwd and first folder: {"cwd":"/repos/beta","first":"/repos/alpha"}
moved session: its group: ["/repos/alpha"]
```

(The finding's `file` path is shortened here to `...`; the message is as printed.)

Each case, with what checked it:

| Case | First run (unchanged) | Check after the change |
| --- | --- | --- |
| `files.folder_arrows` absent | threw: no entry for the key | program: `theme`, no finding; G13 row 'nothing set' (over synthetic.ts) |
| `files.folder_arrows: sideways` | threw: no entry for the key | program: `theme`, problem `choice`, finding "files.folder_arrows must be one of theme, shown, hidden, not "sideways"; the default is used"; G13 row 'a word outside the three (G13)' |
| `theme`, Seti (look) | arrows drawn | reading: built-in Seti is no theme held, `iconThemeHidesArrows()` answers false, `hidesFolderArrows(config, false)` is false for `theme`. Look: Files view, Settings `files.folder_arrows: theme`, `file_icons: seti`: every folder row has its arrow, as on main |
| `shown`, Seti (look) | arrows drawn | reading: `hidesFolderArrows` false; `Tree.svelte` `arrowless` follows `file_icon_at_arrow` as on main. Look: Files view with `shown`, toggle `file_icon_at_arrow`: arrows on folders, a file's slot follows the setting |
| `hidden`, Seti (look) | no such setting | reading: `foldless` sets `--tree-twisty: none` and `--tree-leaf-twisty: none` on the rows list; `FileRow` draws glyph `folder` closed, `folder_open` open, no theme name handed. Look: Files view with `hidden`: no arrow and no empty slot on any row, closed folder `folder` icon, open folder the open-folder icon, a depth-2 row indented two levels |
| `hidden`, multi-root (look) | as above | reading: root rows are `FileRow` rows in the same list. Look: a workspace with two folders: each root row with no arrow and the glyph pair |
| `hidden`, a file with nested files (look) | as above | reading: its twisty is hidden by `--tree-twisty`. Look: a nesting file, opened with Right: no arrow, nested files under it. A mouse press on it opens the file (see judgment calls) |
| `hidden`, the new-name row (look) | as above | reading: `NameInput` is in the rows list, its slot hidden; `arrowless` is false under hidden, so `file_icon_at_arrow` plays no part. Look: New Folder inside a folder: the input row has no slot |
| `hidden`, theme with `folder` and a different `folderExpanded` | no `hasOpenFolderIcon` | program: ownOpen true, closed a.svg, open b.svg; `FileRow` hands the folder name, `RowIcon` draws the theme's two icons |
| `hidden`, `folder` only, or `folderExpanded` the same definition | no function | program: ownOpen false both; `FileRow` hands no folder name, so the glyph pair draws |
| `hidden`, `folderExpanded` only in `light`, light colour theme | no function | program: ownOpen true, open b.svg |
| `theme`, `hidesExplorerArrows` true / false / absent / not a boolean | no field | program: hides true, false, false, false; `hidesFolderArrows` hides only for `theme` with true |
| `theme`, icon theme changed while open (look) | no setting | reading: `arrowsHidden` is a `$derived` of `configMap()` and `iconThemeHidesArrows()` (reads `held.theme`, a `$state`). Look: Files view open, switch the file icon theme in Settings between a theme with `hidesExplorerArrows: true` and Seti: arrows go and come, icons redraw, no reload |
| `hidden`, click on a closed folder, Right, Left (look) | unchanged code | reading: `pressing.ts:53` toggles a `dir` row on any press; the keys are not touched. Look: Files view with `hidden`: click opens and draws `folder_open`, Right opens, Left closes |
| `hidden`, project card tree, Repositories tree mode, Outline (look) | unchanged | reading: `arrowsHidden` defaults to false in `Tree.svelte` and `RootedTree.svelte`; only `Files.svelte` and `Notes.svelte` hand it. Look: those three surfaces with `hidden`: arrows shown |
| `hidden`, workspace header (look) | unchanged | reading: `WorkspaceHeader.svelte` is drawn outside the `ul.rows` that carries `foldless`. Look: Files view header keeps its arrow |
| `hidden`, Notes section (look) | unchanged | reading: `Notes.svelte` hands `arrowsHidden`. Look: Notes section with `hidden`: no arrows |
| Settings view Files section (look) | no row | reading: `config/options/behavior.yml` entry `files.folder_arrows`, `control: choice`, `options: [theme, shown, hidden]`, default `theme`; `file_icon_at_arrow` help names the case. Look: Settings, Files section: row "Files: Folder arrows" with the three values, `theme` chosen; the icon-place row's help ends with the hidden-arrows sentence |
| `glyphs.yml`, `icons.yml` with `folder_open` | absent | program: `folder_open: "[o]"`, `folder_open: folder-open`, 0 findings; `glyph-config.test.ts` and `config.test.ts` pass |
| Sessions, research-hub / oculus / cathedra, cathedra newest | cathedra, research-hub, oculus | program: research-hub, cathedra, oculus; G163 row 1 |
| Sessions, `migration-O209`, `zeta`, "(unknown)" | (unknown), zeta, O209, research-hub | program: research-hub, migration-O209, zeta, (unknown); G163 row 3 |
| Sessions, a listed folder written through a link | oculus first (server order) | program: research-hub, oculus, zeta; G163 row 2 |
| Sessions, pinned yesterday / hour ago / now, hour-ago writes | after the write: pinned, hour-ago, now | program: pinned, now, hour-ago both times; G163 rows 4 and 5 |
| Sessions, needing input an hour ago beside one started now | waiting, now | program: now, waiting; the row's state is untouched (`rowState` unchanged); G163 row 7 |
| Sessions, new session with no stamp | last, then jumps first | program: first after the pin both times; G163 rows 8 and 9 |
| Sessions, a row unpinned | now, hour-ago, pinned | program: same; G163 row 6 |
| Sessions, a session that changes repository | grouped by its latest folder `/repos/beta` | program: `cwd` `/repos/beta`, `firstCwd` `/repos/alpha`, group `/repos/alpha` |
| Sessions, `folders:` reordered (look) | server order | reading: `listGroups` takes `workspaces().folders`, a reactive read. Look: Sessions view, reorder the workspace file's `folders:`: the groups follow |
| Sessions limited to a folder | server order | reading: `SessionList.svelte:192-193` limits the tree with `sessionsInFolder` before `listGroups`, so the same rule orders it |
| Session view's picker (look) | server order | reading: `SessionPicker.svelte:43` draws `sessionsByWorkspace(false)`, which now orders through `orderedGroups`. Look: the Session view's picker menu: groups in the Sessions view's order |

The case-run program's source (`.agents/scratch/cases.ts`, as run after the change):

```ts
// Case-run program of O211: prints the result of each non-look case of the brief for its input.
import { readFileSync } from 'node:fs';
import { engineDir, loadConfig } from '../../src/lib/data/sources/config.ts';
import { settingReader } from '../../src/lib/data/sources/config/settings/reader.ts';
import * as catalogs from '../../src/lib/data/sources/config/catalogs.ts';
import * as files from '../../src/lib/data/sources/config/settings/files.ts';
import * as theme from '../../src/lib/ui/display/icon-theme/theme.ts';
import * as folds from '../../src/lib/state/sessions/folds.ts';
import { newAcc, finish } from '../../src/lib/server/sessions/record.ts';
import { foldClaude } from '../../src/lib/server/sessions/fold.ts';
import { group } from '../../src/lib/server/sessions/group.ts';

const say = (name: string, value: unknown) => console.log(`${name}: ${JSON.stringify(value)}`);
const tryIt = (run: () => unknown) => {
    try {
        return run();
    } catch (error) {
        return `threw: ${(error as Error).message}`;
    }
};

const loaded = loadConfig(engineDir());
const config = loaded.config;
const map = (held: Record<string, unknown>) => ({
    ...config,
    files: { ...(config.files as object), ...held }
});
const reader = (files as Record<string, unknown>).folderArrows as
    | ((c: Record<string, unknown>, p: unknown[]) => unknown)
    | undefined;
for (const [name, held] of [
    ['folder_arrows absent', {}],
    ['folder_arrows sideways', { folder_arrows: 'sideways' }]
] as const) {
    const problems: unknown[] = [];
    const value =
        reader === undefined
            ? tryIt(() => settingReader(map(held), problems).text('files.folder_arrows'))
            : reader(map(held), problems);
    say(name, { value, problems: (problems as { key: string; problem?: { kind: string } }[]).map((p) => `${p.key}: ${p.problem?.kind}`) });
}
const where = { engine: engineDir(), hub: null, from: loaded.from };
const shipped = [
    ...catalogs.iconFindings(engineDir(), config),
    ...catalogs.behaviorFindings(where as never, config),
    ...catalogs.settingFindings(where as never, config)
];
say('shipped config: icon, behavior and setting findings (count)', shipped.length);
say('shipped config: findings naming folder_', shipped.filter((f) => JSON.stringify(f).includes('folder_')));
say('sideways: the worded finding', catalogs.settingFindings(where as never, map({ folder_arrows: 'sideways' })).filter((f) => JSON.stringify(f).includes('folder_arrows')));

const def = (src: string) => ({ iconPath: src });
const themes: [string, Record<string, unknown>, boolean][] = [
    ['folder and different folderExpanded', { iconDefinitions: { a: def('a.svg'), b: def('b.svg') }, folder: 'a', folderExpanded: 'b' }, true],
    ['folder only', { iconDefinitions: { a: def('a.svg') }, folder: 'a' }, true],
    ['folderExpanded same definition as folder', { iconDefinitions: { a: def('a.svg') }, folder: 'a', folderExpanded: 'a' }, true],
    ['folderExpanded only in light, light colour theme', { iconDefinitions: { a: def('a.svg'), b: def('b.svg') }, folder: 'a', light: { folderExpanded: 'b' } }, false],
    ['hidesExplorerArrows true', { iconDefinitions: {}, hidesExplorerArrows: true }, true],
    ['hidesExplorerArrows false', { iconDefinitions: {}, hidesExplorerArrows: false }, true],
    ['hidesExplorerArrows absent', { iconDefinitions: {} }, true],
    ['hidesExplorerArrows "true" (not a boolean)', { iconDefinitions: {}, hidesExplorerArrows: 'true' }, true]
];
const own = (theme as Record<string, unknown>).hasOpenFolderIcon as
    | ((t: unknown, name: string, dark: boolean) => boolean)
    | undefined;
for (const [name, raw, dark] of themes) {
    const read = theme.readIconTheme(raw)!;
    say(`theme ${name}`, {
        hides: (read as Record<string, unknown>).hidesExplorerArrows ?? 'no field',
        ownOpen: own === undefined ? 'no function' : own(read, 'src', dark),
        closed: theme.themedFolderIcon(read, 'src', false, dark),
        open: theme.themedFolderIcon(read, 'src', true, dark)
    });
}

const glyphs = readFileSync('config/catalogs/glyphs.yml', 'utf8');
const icons = readFileSync('config/catalogs/icons.yml', 'utf8');
say('glyphs.yml folder_open', glyphs.match(/^ *folder_open:.*$/m)?.[0] ?? 'absent');
say('icons.yml folder_open', icons.match(/^ *folder_open:.*$/m)?.[0] ?? 'absent');

// Sessions.
const H = '/Users/x';
const now = Date.parse('2026-12-13T12:00:00Z');
const at = (ms: number) => new Date(now - ms).toISOString();
const HOUR = 3600e3;
type Row = Record<string, unknown>;
const row = (id: string, started: string | null, last: string | null, extra: Row = {}): Row => ({
    id, title: id, lastPrompt: '', workspace: '', branch: null, timeline: [], live: true,
    state: 'idle', liveStatus: null, hook: null, tool: 'claude', started, lastActivity: last, ...extra
});
const ws = (key: string, rows: Row[]) => ({
    key, name: key === '' ? '(unknown)' : key.split('/').at(-1), lastActivity: null,
    areas: [{ key, short: '', full: '', known: false, lastActivity: null, sessions: rows }]
});
const filter = { states: [], agents: [], query: '' };
const folders = [
    { key: 'research-hub', dir: `${H}/workspace/research-hub`, real: `${H}/workspace/research-hub` },
    { key: 'cathedra', dir: `${H}/workspace/cathedra`, real: `${H}/workspace/cathedra` },
    { key: 'oculus', dir: `${H}/link/oculus`, real: `${H}/workspace/oculus` }
];
const listGroups = folds.listGroups as unknown as (...a: unknown[]) => { key: string; rows: Row[] }[];
const run = (tree: unknown[], top: (r: Row) => boolean = () => false) =>
    listGroups(tree, filter, () => false, top, folders).map((g) => `${g.key.replace(H, '~')}[${g.rows.map((r) => r.id).join(',')}]`);
// The server's tree order is newest workspace first.
say('groups research-hub, oculus, cathedra; cathedra newest', run([
    ws(`${H}/workspace/cathedra`, [row('c1', at(HOUR), at(0))]),
    ws(`${H}/workspace/research-hub`, [row('r1', at(HOUR), at(HOUR / 2))]),
    ws(`${H}/workspace/oculus`, [row('o1', at(HOUR), at(HOUR))])
]));
say('unlisted O209, zeta, unknown', run([
    ws('', [row('u1', at(0), at(0))]),
    ws(`${H}/workspace/zeta`, [row('z1', at(0), at(0))]),
    ws(`${H}/workspace/oculus/.agents/worktrees/migration-O209`, [row('w1', at(0), at(0))]),
    ws(`${H}/workspace/research-hub`, [row('r1', at(0), at(0))])
]));
say('listed folder whose path is a link (dir ~/link/oculus, real ~/workspace/oculus); server key is the real path', run([
    ws(`${H}/workspace/oculus`, [row('o1', at(0), at(0))]),
    ws(`${H}/workspace/zeta`, [row('z1', at(0), at(0))]),
    ws(`${H}/workspace/research-hub`, [row('r1', at(HOUR), at(HOUR))])
]));
const pinnedYesterday = row('pinned-yesterday', at(24 * HOUR), at(24 * HOUR));
const hourAgo = row('hour-ago', at(HOUR), at(HOUR));
const startedNow = row('now', at(0), at(0));
const pin = (r: Row) => r.id === 'pinned-yesterday';
say('pinned yesterday, hour ago, now', run([ws(`${H}/workspace/research-hub`, [hourAgo, pinnedYesterday, startedNow])], pin));
say('hour-ago session writes a line', run([ws(`${H}/workspace/research-hub`, [{ ...hourAgo, lastActivity: at(-60e3) }, pinnedYesterday, startedNow])], pin));
say('needs input started an hour ago beside one started now', run([ws(`${H}/workspace/research-hub`, [startedNow, row('waiting', at(HOUR), at(HOUR), { hook: { event: 'notification' } })])]));
say('new session with no stamp yet', run([ws(`${H}/workspace/research-hub`, [hourAgo, pinnedYesterday, startedNow, row('fresh', null, null)])], pin));
say('the fresh session gets its first stamp', run([ws(`${H}/workspace/research-hub`, [hourAgo, pinnedYesterday, startedNow, row('fresh', at(-60e3), at(-60e3))])], pin));
say('pinned-yesterday unpinned', run([ws(`${H}/workspace/research-hub`, [hourAgo, pinnedYesterday, startedNow])]));
say('ties by id (same start)', run([ws(`${H}/workspace/research-hub`, [row('b', at(HOUR), at(HOUR)), row('a', at(HOUR), at(HOUR))])]));

// A session that changes into another repository's folder while it works.
const acc = newAcc('s1', '/t/s1.jsonl', 'slug', 'claude');
foldClaude(acc, { type: 'user', cwd: '/repos/alpha', timestamp: at(HOUR), message: { role: 'user', content: 'hi' } });
foldClaude(acc, { type: 'assistant', cwd: '/repos/beta', timestamp: at(0), message: { role: 'assistant', content: [] } });
const record = finish(acc, 'idle');
say('moved session: cwd and first folder', { cwd: record.cwd, first: (record as Record<string, unknown>).firstCwd ?? 'no field' });
say('moved session: its group', group([record], [], ['/repos']).map((w) => w.key));
```

On the first run the program's two lines that read `hasOpenFolderIcon` and `firstCwd` were named `ownOpenFolder` and `startCwd`, both absent on the unchanged tree, so they printed "no function" and "no field" either way; on the first run it printed one findings line ("findings naming folder_arrows") where the later run prints three.

## DONE / NOT DONE

| Part or check | State | Output as printed |
| --- | --- | --- |
| A1 setting, catalog row, reader, registration, `desc_behavior` | DONE | program above; G13 rows pass |
| A2 `hidesExplorerArrows`, `iconThemeHidesArrows`, `ownOpenFolder` / `hasOpenFolderIcon` | DONE | program above |
| A3 hidden arrows in the Files tree and Notes, prop on `Tree.svelte`, style of `Tree.svelte` | DONE (the style sets a variable `TreeItem` reads; see last heading) | boundaries test passes |
| A4 icons under hidden arrows, `folder_open` glyph and icon | DONE except the `RowIcon` prop mechanism | program above |
| A5 `file_icon_at_arrow` help; read only while arrows show | DONE | `arrowless = $derived(!arrowsHidden && fileIconAtArrow(...) === true)` |
| A6 click, Enter, Left, Right as today | DONE (no change to `pressing.ts` or the keys) | by reading |
| A7 `docs/apps.md` | DONE | |
| B1 `orderedGroups` in `folds.ts`, used by `listGroups` and `sessionsByWorkspace` | DONE | G163 rows 1 to 3 |
| B2 row order, `needsInput` out of the rank | DONE | G163 rows 4 to 10 |
| B3 first working folder (`firstCwd`), `group.ts` groups by it | DONE | program above |
| B4 comments of `folds.ts` `:162`, `:171-173` | DONE | |
| C two `docs/HELP.md` lines, word for word | DONE | `docs/HELP.md:206` and `:227` |
| D G163 and G13 tests | DONE | unchanged-tree failures quoted below |
| 1 vitest | green | "Test Files  29 passed (29) / Tests  484 passed / 2 skipped (486)", and a second set "Test Files  9 passed (9) / Tests  162 passed (162)" |
| 2 prettier | green | "All matched files use Prettier code style!" |
| 3 eslint | green | no output (exit 0) |
| 4 ASCII gate | green | no output; `LC_ALL=C grep -c '[^ -~]' docs/HELP.md docs/apps.md` printed `docs/HELP.md:0`, `docs/apps.md:0` |
| 5 `npm run check` | green | "COMPLETED 4757 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| 6 `npm run diagrams`, `npm run docs:palette` | run after the last change | `docs/diagrams/layer-state`, `layer-views`, `layers` (.dot and .svg) changed by edge counts; `docs/palette.md` unchanged |
| 7 unused exports | no line added | see below |
| 8 tests run on the unchanged tree and after | done | below |

Vitest set 1 (`npx vitest run --maxWorkers=4`, TMPDIR unset): `tests/state/sessions/list-order.test.ts`, `tests/data/sources/config/settings/settings.test.ts`, `writing.test.ts`, `tests/state/sessions/served-roots.client.test.ts`, `terminal/reading-tab.test.ts`, `terminal/ending.client.test.ts`, `tests/server/sessions/hooks.test.ts`, `transcripts.test.ts`, `transcript-routes.test.ts`, `background-agents.test.ts`, `overrides.test.ts`, `usage-sessions.test.ts`, `tests/server/git/folder.test.ts`, `tests/state/sources/repositories/changes/limited.test.ts`, `owner-rows.test.ts`, `tests/views/shared/changes/discard-untracked.test.ts`, `tests/views/sources/repositories/diff/diff-read.test.ts`, `tests/routes/sessions/terminal.test.ts`, `compose.test.ts`, `terminal-chat.test.ts`, `tests/data/hubs/website-files.test.ts`, `tests/checks/config/config.test.ts`, `config-folder.test.ts`, `glyph-config.test.ts`, `tests/checks/source/catalog-file-keys.test.ts`, `keys.test.ts`, `tests/data/sources/config/layers/catalogs.test.ts`, `tests/checks/tree/boundaries.test.ts`, `size.test.ts`. Set 2: `tests/data/website/cv-fields.test.ts`, `paper-fields.test.ts`, `tests/routes/docs/audit.test.ts`, `tests/server/machine/hpc/submit.test.ts`, `tests/server/machine/apps/tools/language-features.test.ts`, `scm.test.ts`, `decorations.test.ts`, `languages.test.ts`, `terminals/host-end.test.ts` (each imports `settings/files.ts` or `problems.ts`, directly or through a helper). The two skipped tests are `config-folder.test.ts`'s cases over a real hub: "config-folder: the cases over a real hub skipped, since OCULUS_TEST_HUB is not set".

Unused exports, `diff ../migration-O211-base/unused-exports.txt <now>`:

```
270c270
< src/lib/server/root/context.ts: OculusRequest, ContextDependencies
---
> src/lib/server/root/context.ts: ContextDependencies
```

No line is added. The one changed line drops `OculusRequest`, in a file this step does not touch (`git diff src/lib/server/root/ src/app.d.ts | wc -l` printed 0), so it comes from the base list, not from this step. Every new export has an importer: `folderArrows` (problems.ts, the test), `hidesFolderArrows` (Files.svelte, Notes.svelte), `hasOpenFolderIcon` (held.svelte.ts), `iconThemeHidesArrows` and `ownOpenFolder` (Files, Notes, FileRow, NameInput), `orderedGroups` (selectors.svelte.ts), `workIn` (fold.ts, codex.ts). `folderArrows` is not re-exported from `config.ts`; the type `FolderArrows` is module-local.

Tests on the unchanged tree, output as printed:

```
 <heavy right-pointing angle quotation mark> |unit| tests/state/sessions/list-order.test.ts (10 tests | 7 failed) 16ms
     <multiplication sign> orders 'three listed groups, the last listed <horizontal ellipsis>' 5ms
     <multiplication sign> orders 'a listed folder written through a lin<horizontal ellipsis>' 1ms
     <multiplication sign> orders 'groups on no list, by name then key, <horizontal ellipsis>' 0ms
     <multiplication sign> orders 'the session started an hour ago the m<horizontal ellipsis>' 0ms
     <multiplication sign> orders 'a session needing input started an ho<horizontal ellipsis>' 0ms
     <multiplication sign> orders 'a new session whose lines carry no st<horizontal ellipsis>' 0ms
     <multiplication sign> orders 'two sessions of one start' 0ms
-   "/u/workspace/research-hub: r",
-   "/u/workspace/cathedra: c",
+   "/u/workspace/cathedra: c",
+   "/u/workspace/research-hub: r",
-   "/u/workspace/research-hub: pinned now hour-ago",
+   "/u/workspace/research-hub: pinned hour-ago now",
-   "/u/workspace/research-hub: now waiting",
+   "/u/workspace/research-hub: waiting now",
AssertionError: expected { Object (threw) } to strictly equal { value: 'shown', problems: [] }
+   "threw": "(0 , __vite_ssr_import_2__.folderArrows) is not a function",
```

The three G163 rows that passed on the unchanged tree are behaviour the change keeps: 'a pinned session started yesterday, ...', 'the pinned session unpinned', 'the new session once its first stamp ...'. The three G13 rows failed with "folderArrows is not a function". After the change all 13 rows pass (`npx vitest run ... -t "order of the Sessions list|folderArrows"`: "Tests  13 passed | 76 skipped (89)"). The row 'groups on no list' named its worktree group `migration-O209` on the unchanged run; the test now names it `migration-step` (no plan step's name in a test), which sorts in the same place.

Edits to existing tests: no existing assertion was changed. `settings.test.ts`: head comment names folder arrows, `folderArrows` imported, one new `describe`. `synthetic.ts`: the default row `'files.folder_arrows': 'shown'` added to `DEFAULTS` (the synthetic catalog's default differs from the shipped `theme`, as for every other key). `tests/fixtures/sessions-fixture.ts`: `firstCwd: '/ws'` added to `record()`, which `SessionRecord` now requires.

## Files with line counts

`wc -l` after the change (+added / -removed from `git diff --numstat`):

| File | Lines | +/- |
| --- | --- | --- |
| config/catalogs/glyphs.yml | 283 | +1 |
| config/catalogs/icons.yml | 282 | +1 |
| config/defaults/behavior.yml | 1043 | +2 -1 |
| config/options/behavior.yml | 2182 | +7 -1 |
| config/text/views/sources/files.yml | 348 | +1 |
| config/text/views/system/workbench.yml | 322 | +1 -1 |
| docs/HELP.md | 648 | +2 -1 |
| docs/apps.md | 862 | +1 |
| docs/diagrams/ (6 files) | | +12 -12 |
| src/lib/data/model/model-sessions.ts | 880 | +2 |
| src/lib/data/sources/config/settings/files.ts | 600 | +31 -7 |
| src/lib/data/sources/config/settings/problems.ts | 100 | +2 |
| src/lib/server/sessions/fold.ts | 400 | +2 -1 |
| src/lib/server/sessions/group.ts | 434 | +6 -3 |
| src/lib/server/sessions/record.ts | 392 | +15 |
| src/lib/server/sessions/stores/codex.ts | 438 | +4 -3 |
| src/lib/state/client/selectors.svelte.ts | 874 | +10 -5 |
| src/lib/state/sessions/folds.ts | 380 | +51 -12 |
| src/lib/state/sources/explorer/rows/tree-rows.ts | 238 | +14 -1 |
| src/lib/ui/display/icon-theme/held.svelte.ts | 124 | +19 -3 |
| src/lib/ui/display/icon-theme/theme.ts | 267 | +37 -1 |
| src/lib/ui/tree/TreeItem.svelte | 520 | +2 -2 |
| src/lib/views/sessions/session-list/SessionList.svelte | 508 | +6 -5 |
| src/lib/views/shared/explorer/RootedTree.svelte | 136 | +8 -1 |
| src/lib/views/shared/explorer/tree/FileRow.svelte | 263 | +20 -2 |
| src/lib/views/shared/explorer/tree/NameInput.svelte | 118 | +13 -2 |
| src/lib/views/shared/explorer/tree/Tree.svelte | 464 | +22 -3 |
| src/lib/views/shared/explorer/tree/control/tree-props.ts | 81 | +5 |
| src/lib/views/sources/files/Files.svelte | 427 | +10 -1 |
| src/lib/views/sources/files/sections/Notes.svelte | 148 | +6 -1 |
| tests/data/sources/config/settings/settings.test.ts | 762 | +28 -3 |
| tests/data/sources/config/settings/synthetic.ts | 156 | +1 |
| tests/fixtures/sessions-fixture.ts | 171 | +1 |
| tests/state/sessions/list-order.test.ts (new) | 155 | new |

`model-sessions.ts` is at 880, the cap; `TreeItem.svelte` at 520, the cap; `SessionList.svelte` 507 to 508. `diff -rq` of `src tests utils config` against `.agents/worktrees/migration-O211-base/` lists exactly the src, tests and config files above (no `utils/` file). `tests/state/sessions/` holds 8 items, `src/lib/state/sessions/` 10 (`ls | wc -l`); `sh utils/tree/folder-check.sh` exit 0.

Paths outside the write list, each needed by a listed change:

- `src/lib/ui/tree/TreeItem.svelte`: the `--tree-twisty` variable (see last heading).
- `src/lib/views/shared/explorer/tree/control/tree-props.ts`: the type of `Tree.svelte`'s props, which takes `arrowsHidden`.
- `src/lib/views/shared/explorer/RootedTree.svelte`: the Files view draws `Tree.svelte` through it, so it passes `arrowsHidden` on (default false for its other users).
- `src/lib/server/sessions/stores/codex.ts`: Codex sessions set their folder through it; it now calls `workIn` so a Codex session also keeps its first folder.
- `src/lib/data/model/model-sessions.ts`: `SessionRecord` carries `firstCwd` to `group.ts`.
- `config/text/views/sources/files.yml`: the text key `folder_open_glyph` beside `folder_glyph`, which `FileRow` reads through `t()`.
- `tests/data/sources/config/settings/synthetic.ts`, `tests/fixtures/sessions-fixture.ts`: as under "Edits to existing tests".

Other notes on the spec: the case-run program in `.agents/scratch/` was edited once with `sed -i ''` (renaming two identifiers in that scratch file); every repository file was edited with Edit and Write, and two test files were formatted with `npx prettier --write`. Grep of the added lines for history words found: "asks before a delete" (the existing `desc_behavior` sentence, a runtime order), "the readers the page calls before the config" (`files.ts` head, rewrapped, a runtime order), the fixture date `2026-12-13T12:00:00.000Z` and "a moment `hours` before now" in `list-order.test.ts` (test clock), none of them history; "the latest folder still votes for the area" in `group.ts` was reworded to "the latest folder votes for the area".

## The tests of G163

- G163: `tests/state/sessions/list-order.test.ts`, describe 'the order of the Sessions list', the table case 'orders $input', every row (10 rows: 'three listed groups, the last listed ...', 'a listed folder written through a link ...', 'groups on no list, by name then key, and the group of no workspace last', 'a pinned session started yesterday, ...', 'the session started an hour ago the most recently active ...', 'the pinned session unpinned', 'a session needing input started an hour ago ...', 'a new session whose lines carry no stamp ...', 'the new session once its first stamp ...', 'two sessions of one start').
- G13 row: `tests/data/sources/config/settings/settings.test.ts`, describe 'folderArrows', the table case 'reads $input', rows 'nothing set', 'one of the three words', 'a word outside the three (G13)'.

## Judgment calls

1. Order applied twice on the Sessions view: `sessionsByWorkspace` orders the server tree through `orderedGroups`, and `listGroups` orders its groups through it again, since B1 names both. The second sort is a no-op on an ordered input and costs one sort of a few groups.
2. `sessionsByWorkspace` is now ordered for every caller: the Sessions view, the picker, `Customizations.svelte` and `Composer.svelte` (both pass it to `composerPlaces`, which sorts its own output, `composer.ts:302`), and `Terminal.svelte` (`terminalChoices`, whose choice list now follows the folder order).
3. A group on no list is ordered by its `name` as the server sends it (the folder's last part, "(unknown)" for `''`), then by its key, in code-point order (`byText`), not locale order, so it is the same on every machine.
4. A folder that does not exist arrives with `real: ''`; `folderPlace` never matches the key `''`, so "(unknown)" stays last.
5. Rows: pinned first, then `newestStart` (null start counts as newest), then id in code-point order. `needsInput` stays in `folds.ts` for `rowState`.
6. The first folder is a new wire field `firstCwd: string | null` on `SessionRecord`, set once by `workIn` (`acc.firstCwd ??= cwd`), carried in the acc cache shape as optional. `group.ts` places the workspace by `firstCwd`; the area vote still counts the latest `cwd` twice, so a moved session stays in its workspace while its area can follow where it works. The acc cache is refolded on any change under `src/lib/server/sessions` (`cache.ts` reader folders), so no stored record lacks the field.
7. `hasOpenFolderIcon` compares the open face with the closed face by value (`sameFace`: same image address, or same font character, family, colour and size), so a theme that points two ids at one picture counts as having none.
8. Under hidden arrows, the new-name row of a folder draws the theme's icon only when the theme has its own open folder, otherwise the closed `folder` glyph (the row is never open).
9. Built-in Seti (`file_icons: seti`) is no icon theme held, so under `theme` it shows the arrows, as the brief's case says. Whether VS Code's own Seti theme file sets `hidesExplorerArrows` was not checked (no such file is in the repository: `grep -rln hidesExplorerArrows --include=*.json .` printed nothing).
10. A file with nested files under hidden arrows: a mouse press on it opens the file, since `pressing.ts:53` toggles a nesting file only on a hit of its arrow, which is not drawn; Right and Left still open and close it. The brief's decision 2 takes its arrow away and A6 keeps the press as today, so I left `pressing.ts` as it is. If a press should also toggle it, that is a change to A6 for the orchestrator to rule on.

## Visible changes

| Where and state | Before | After |
| --- | --- | --- |
| Settings view, Files section | no folder-arrows row | row "Files: Folder arrows", theme / shown / hidden, `theme` chosen |
| Settings view, "Files: File icon at arrow" help | as on main | ends "It changes nothing while files.folder_arrows hides the arrows, since no row then draws the slot." |
| Settings view, workbench behaviour description | names the two Files settings | also names `files.folder_arrows` |
| Files view and its Notes section, `hidden`, or `theme` with a theme that hides arrows | arrows and slots | no arrow or slot on any row; closed folder `folder` glyph, open folder `folder_open` glyph (text stand-in `[o]`), or the theme's two icons when it has its own open folder |
| Files view header, project card tree, Repositories tree, Outline | arrows | arrows (unchanged) |
| Sessions view group order | server order, newest workspace first, "(unknown)" wherever it fell | workspace `folders:` order, others by name, "(unknown)" last |
| Sessions view row order | pinned, needing input, then last activity | pinned, then start time newest first; activity and waiting move nothing |
| Session view's picker | server order | same group order as the Sessions view |
| Sessions view, a session that moved repository | listed under the latest repository | listed under the one it started in; Resume and export use the latest folder |
| Problems (Audit), `files.folder_arrows: <other word>` | none | "files.folder_arrows must be one of theme, shown, hidden, not "..."; the default is used" |
| Help page | as on main | `docs/HELP.md:206` (new line) and `:227` (rewritten), word for word from part C |

## Sentences that describe the changed behaviour

- `docs/HELP.md:227` (the order line): rewritten (part C). `docs/HELP.md:206`: new.
- `docs/apps.md`, "Themes and file icon themes": new bullet on `hidesExplorerArrows` and the theme's own open folder.
- `config/defaults/behavior.yml` `files:` comment: rewritten (names `folder_arrows` and its three values; `file_icon_at_arrow` changes nothing while the arrows are hidden).
- `config/options/behavior.yml` `files.file_icon_at_arrow` help: rewritten; `files.folder_arrows`: new.
- `config/text/views/system/workbench.yml:15` `desc_behavior`: rewritten.
- `folds.ts` `ListGroup` doc (`:162`) and `listGroups` doc (`:208-212`): rewritten.
- `SessionList.svelte:36-37` head ("in the order of the open workspace's folders"): rewritten.
- `selectors.svelte.ts` `sessionsByWorkspace` doc: rewritten. `sessionsForProject` doc (`:783-788`, "the area the grouping chose, or the working directory itself"): still true.
- `group.ts` head (`:3-10`): rewritten (workspace from the folder the session started in); the comment at `place`: new. `group.ts:340` `sortByActivity` of the server tree: still true (the server order is unchanged, B1).
- `record.ts` `Acc.firstCwd` doc and `workIn` doc: new. `model-sessions.ts` `firstCwd` doc: new.
- `theme.ts` head paragraph on `hidesExplorerArrows`: new; `held.svelte.ts` head: rewritten.
- `tree-rows.ts` head: rewritten (names `hidesFolderArrows`); `files.ts` head: rewritten ("and folder arrows").
- `Tree.svelte` head and the `.foldless` style comment: rewritten / new; `.arrowless` comment: still true.
- `FileRow.svelte`, `NameInput.svelte`, `Files.svelte`, `Notes.svelte`, `RootedTree.svelte`, `tree-props.ts` heads or prop docs: rewritten where they name the new prop.
- `TreeItem.svelte:379` style comment: rewritten ("A tree drops a leaf's arrow slot by `--tree-leaf-twisty`, and each one by `--tree-twisty`."). `TreeItem.svelte` head (":2-3", "the expand arrow of a row that opens"): still true.
- `WorkspaceHeader.svelte:4` ("twistie at its left"): still true. `pressing.ts:27`: still true.
- `settings.test.ts` head: rewritten (names folder arrows).

## Wrong or impossible in the brief

1. A4 "`RowIcon.svelte` takes the open glyph as a prop": not built as written. `RowIcon` is drawn only by `TreeItem.svelte:154` (`grep -rn RowIcon src --include=*.svelte` lists only `TreeItem.svelte:61` and `:154`): `<RowIcon {file} {folder} {expanded} {glyph} {glyphStyle} {picture} />`. A new `RowIcon` prop reaches a row only if `TreeItem` declares and passes it, which adds lines to a component at 520 lines, the cap the brief forbids passing. The behaviour A4 asks for is built with the props `RowIcon` already has: `FileRow.svelte` hands `folder={row.name}` only when the theme has its own open folder (or the arrows show), and `glyph` = `files.folder_open_glyph` for an open folder under hidden arrows, else `files.folder_glyph`; `RowIcon.svelte:28-37` then draws the theme's icon or the glyph. No other tree's rows change.
2. Premise line 17, "`TreeItem.svelte` ... is not changed: the hiding is a style of the tree that draws through it". A style in `Tree.svelte` over `TreeItem`'s `.twisty` (`.rows.foldless :global(.twisty) { display: none; }`) fails `tests/checks/tree/boundaries.test.ts` 'lets no view or shell component style a primitive own class', output as printed: `"views/shared/explorer/tree/Tree.svelte styles .twisty of ui/tree/TreeItem.svelte through .rows.foldless :global(.twisty)"`. Its allow list's comment (`tests/checks/tree/allow-styling.ts:4-8`) names the fix: give the primitive the token it is missing. So `TreeItem.svelte`'s `.twisty` reads `display: var(--tree-twisty, inline-flex)`, the same pattern as its existing `--tree-leaf-twisty`, and `Tree.svelte`'s `.foldless` sets both variables to `none`. `TreeItem.svelte` stays at 520 lines (two lines changed, none added); the hiding is still a style of `Tree.svelte`, and no other tree sets the variable. No entry was added to the allow list.
3. B1 "The page is sent each folder's `real` path beside its `dir`": already true on main, so `src/lib/server/files/workspace/folders.ts` is unchanged. `src/lib/server/files/fs.ts:433-440` builds each folder with `real: real ?? ''`, and `src/lib/state/sources/fs-transport.ts:248,260` reads `real` into the folder the page holds; `selectors.svelte.ts:308` types the workspace's folders as `{ key; dir; real?: string }`.
