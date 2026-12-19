# O230 report: hubs as records (after repair round 1)

Not done, or handed back:

- The related test run is not green at vitest's default 5-second test timeout. In the last round, 38 tests in 18 files failed, and every red line but one reads "Test timed out in 5000ms". The machine's load average was 9 to 18, with another worktree's vitest processes running. The one other red line, in `credentials.test.ts`, holds the git argv of the test before it, which had timed out. The same 18 files pass with every test (193 of 193) under `--testTimeout 60000`, with no assertion changed. Run one at a time, the base takes as long as the worktree on the slowest files. The rows are under DONE / NOT DONE. A run at the default timeout on a machine with no other load was not made.
- Item 9 of the round, for thirteen changed tests that still pass on the base tree. Each one checks behaviour this step keeps. Their edits are an argument or value shape the change made necessary, or, for two make tests, a title and fixture for a refusal the base gives too. Rewriting any of them to fail on the base would remove the check of the kept behaviour, so none can be built as written. The proof for each is under "Round 1, item by item", item 9.
- Every look at a changed view belongs to the orchestrator at landing: the Workspace folder rows, the place controls in cards, the hub card and page, the Make dialog, the Hubs glyph, Choose... on New entries, and the visible changes listed below.
- Two exported functions share the name `workspaceHubs`: `src/lib/data/sources/records/manifests.ts:166`, which the round's item 2 names, and `src/lib/server/root/watch/portfolio/payload.ts:47`, which was already in the base. They do different things. Renaming either one is outside this round's items and was not done.

Everything else in the brief and in round 1 is built. Every other check of the last round, run after the last change, is green.

## Open items of the state file, verbatim

From `~/workspace/oculus/.scratch/migration/orchestrator-state.md`, lines 227-231 (`sed -n 227,232p`), read in this session:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no open item.

## Round 1, item by item

1. **Settings, Workspace scope, the Folders list** (Axel's defect).
   - Finding: each folder was drawn as two unlabelled text fields side by side, and the written path was dropped in `fs-transport.ts`.
   - Done:
     - `FsRoot` gains `path?: string`: `src/lib/state/sources/explorer/view/place.ts`.
     - `folderShape` in `src/lib/state/sources/fs-transport.ts` carries the written path the server sends.
     - `WorkspaceRows.svelte` draws one row per folder: its name, then its path in muted words as the workspace file writes it (`writtenOf`: `folder.path ?? folder.dir`), then an edit `ToolButton` (glyph `edit`, compact). The button is hidden until the row is hovered or focused, as a setting's gear is in `settings/Item.svelte`, and always shown under `@media (hover: none)`.
     - The edit button opens the name box, the path box and, in the desktop app, Choose (`pickOne` at the folder), under the row. The refusals are as built, and a refusal keeps the boxes open.
     - New string `settings.workspace_folder_edit`: "Rename the folder {0} or change its path".
2. **The Hubs view lists no hub when the hub's record is at the top of a workspace folder** (Axel's defect).
   - Finding: the brief said the records walk started at a workspace folder's subfolders. The cause found was a different one. The walk did read the top folder's record, but `standing()` in `manifests.ts` dropped that record as a clone. The hub repository's `origin` equals the `repository.url` of a software project inside it (research-hub's `side-projects/software/research-hub/project.yml`), so the hubs record was taken for a clone of that project.
   - Done:
     - There is now one walk. `walk` and `reach` in `manifests.ts` serve both the records read and `workspaceHubs` (`manifests.ts:166`), which reads the hubs from that walk. `hub-list.ts` keeps only the reading of one folder (`hubRecordIn`, `isHubFolder`, `nearestHub`, and the rest) and no walk of its own: `grep -n readdirSync src/lib/data/sources/records/hub-list.ts` prints nothing.
     - `standing()` never takes a hubs record for a clone.
     - New manifests row: "a hub's folder whose repository's origin is a hub project's repository url, as the hubs record beside that project". It fails on the base (item 9 list).
3. **Places inside list and family cards** reuse `PlaceControl.svelte`.
   - `PlaceControl` takes the optional props `held`, `value`, `text`, `onsettle` and `invalid`.
   - In `FieldControl.svelte`, the folder and file branch draws `PlaceControl`, and `InlineItems` gets `place` for `items: place`, drawing one `PlaceControl` per item.
   - `cardHeld` (`state/system/config/editors/place.ts:72`) turns a card's text into a held place.
   - Choose goes through `choosePlace` (`state/system/config/editors/place-choose.ts`), which opens the panel through `pickOne` (`state/sources/explorer/acts/folders.ts`).
4. **`HUB_RECORD` is the top `project.yml`.**
   - `src/lib/data/helpers/hub-names.ts:569` reads `export const HUB_RECORD = MANIFEST;`.
   - `make.ts` writes `{ file: HUB_RECORD }`, and `making.svelte.ts` `hubGroups` lists it.
   - The make tests expect `project.yml` (see the assertion table).
   - Data change line 2 names `hubs/main/project.yml`.
5. **New entries rows get Choose...**.
   - In the app (`client.desktop !== undefined`), each line of `NewEntryRows.svelte` draws Choose, which opens the panel at the line's folder through `choosePlace`.
   - A pick outside every folder fills in nothing and says so under the line.
   - The each key is `keyOf(line)`.
6. **Regions first written by a script, redone by Edit.** Each region was read, then written again with the Edit tool:
   - `src/lib/server/root/watch/portfolio/portfolio.ts` line 80: the import `hubAt, hubOfFile`.
   - `src/lib/server/files/roots.ts`: `workspaceFoldersOf`, with its `export`.
   - `src/lib/server/files/project/make.ts`:
     - the import `type HubAt`;
     - the `filesOf` signature;
     - `hubConfigText(page, chosen, at)`;
     - the `inside`, `at` and `place` lines;
     - the `Place` type and its doc;
     - the call `filesOf(..., place.at)`.
   - `src/lib/data/shapes/config-save.ts`: `PATH_FIELD` and `pathField`, the region the heredoc appended.
   - `tests/fixtures/hubs/hub-build.ts`: `placesOfHub`.
   - `src/lib/state/sessions/source/write-files.ts` was read: its edits were made by Edit. The two `sed -i` runs of the first round that name it targeted `/dev/null` and changed nothing.
7. **The collection view's Source button** stays. Its before and after line is under "Visible changes".
8. **The case program.**
   - Written again as `.agents/scratch/cases.ts`.
   - Run on the unchanged tree, a copy of `cae5cf79f` under `.agents/scratch/base/` (item 9).
   - Run a second time on the worktree.
   - Source and both outputs are under "The cases' first run".
   - Removed afterwards.
9. **New and changed tests on the unchanged tree.**
   - The copy: `.agents/scratch/base/` holds `git show cae5cf79f:<path>` of every file under `src`, `config`, `tests`, `utils`, `.oculus`, `assets` and `docs`, plus `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.npmrc` and `README.md`: 3,071 files and 32 docs files. `config/options/local.yml` is a link to the worktree's, never opened. `node_modules` is linked to the worktree's.
   - The worktree's `tests/` was laid over the copy.
   - The run: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 2 --reporter=json` over the eleven files below, in the copy. Result: "passed 164 failed 70 total 234". Each failing line is quoted under "Each new or changed test's failing line on the unchanged tree".
   - Tests rewritten in this round because they passed on the base, each now failing there:
     - hub-folders: the row "a primary that names no hub's key..." passed on the base because `nowhere` names no folder either. The base's own row "a primary that names no folder..." is back unchanged. The new row "a primary that names a hub's folder and no hub's key as a finding and no primary, the folders served" uses `primary: other`, where `other` is a folder that holds the hub `lab`.
     - wallpaper: the three rows "is the standard folder in the hub for ..." passed on the base, which also fell back to the standard folder. Each row now also reads the right place beside the wrong one ("where the root the workspace holds is read", and so on). The base reads neither.
     - manifests: the row "a hub's own .oculus/project.yml as its hubs record and no project..." also checks that the hubs collection holds `hub:hub` titled "The hub".
     - changes-file: the row "a file of the workspace folder outside the primary hub it holds" became one test with three files: outside the hub, a sibling `hubs/main-old`, and inside the hub.
     - make: the row "a folder inside a hub offers both" now plants the outer hub with its settings file too ("a folder inside a hub, one with its settings file, offers both"), so the base takes it for a hub and offers no hub inside it.
   - Changed tests that pass on the base and cannot fail there while checking what they check. Handed back with the reason for each:
     - make "a hub, a folder holding its hubs record, offers neither" and make "refuses a make the folder does not offer as not-offered, and writes nothing". This step only widens what a folder offers. Base `makeOffer` gives `hub: !made && !above && marks.hub !== true` and the worktree gives `hub: !made && marks.hub !== true`; the `project` term is the same in both. Every hubs record file is a `project.yml` or `.oculus/project.yml`, which base `folderMarks` marks as `project`, so each folder the worktree refuses is refused by the base for the same answer, `409 not-offered`.
     - make "refuses a hub make as exists...", "refuses a hub make with a key no template offers..." and "refuses a hub make as exists when the folder holds local.yml already...". Their only edit is `key: 'f'`, which the worktree requires. The refusal they check is the base's.
     - config-key, the rows "a hub no workspace folder carries, refused", "an empty hub name, refused", "a hub name that is a path, refused" and "lab whose settings file does not parse, refused", and "refuses lab's settings file that is a link to a hub's .oculus/local.yml". Their only edit is the value `PICTURES` (`{ root: lab, path: pictures }`) in place of the text `pictures`, which the worktree's reader no longer takes from a hub's file. The refusal comes from the hub name or the file, the same in both trees.
     - changes-file "names a file of another served folder", "names the same file after the primary moved" and "names a file outside the served folders". Their only edit is `atTop(...)` for the primary's new type. The base passes them because an object primary never equals a folder name, and the expected text is the same.
     - Tests whose bodies did not change but whose fixture or helper did pass on the base, and are not changed tests: commands "answers missing ..." (the `store` default primary), manifests "raises no finding for a registry ... it inherits" (`joinedWith`), and the unchanged rows of config-save, record-folders, hub-folders and folder-owner.
   - The copy was removed with `rm -rf .agents/scratch` before this report was handed in; `ls -A .agents/` then lists only `plan.yaml`.
10. **Data change line 1** is the whole move of `.oculus/` into `hubs/main/`, with no exception. The round brief's `ls ~/workspace/research-hub/.oculus/` gives `apps bookmarks.yml config.yml data local.yml memories notes tasks wallpaper workspaces`, and no repository file is among them. Line 2 is `hubs/main/project.yml`.
11. The perl gate and the list of related test files are quoted under DONE / NOT DONE.
12. **False config sentences.**
   - `config/defaults/sources.yml`: the comments of `portfolio_deck`, the collections' `file`, `linkedin_dir`, `memories_dir`, `wallpaper_dir` (`<hub key>/<file path>`), `secrets_dir`, `notes_dir`, `bookmarks`, `schedules` and `apps_dir`. Each now says a place is `{ root: <folder>, path: <path> }`, that the default (a path with no folder) is in the hub (the primary hub for bookmarks, schedules and apps), and gives the finding sentence.
   - `config/defaults/behavior.yml:38`, `config/defaults/layout.yml:348`, and `config/options/layout.yml`, the `docs` help and the `path` field help. The clause "oculus's own entries name a path in the hub" is gone, since oculus ships `docs: []`.
   - `config/options/sources.yml:47`, `config/options/behavior.yml` (lines 44, 62, 75), and the controls paragraph of `config/options/appearance.yml:10`.
   - Then each changed name was grepped (the grep is below). It found, and this round fixed:
     - `src/lib/data/helpers/hub-names.ts:10`, the head paragraph "the ones that hold `.oculus/config.yml` are hubs", rewritten.
     - `config/text/views/sources/files.yml:260` `refused_no_hub`: "a folder that holds .oculus/config.yml" became "a folder whose project.yml says collection: hubs".
     - `config/text/views/shared/hubs.yml:5` `root_tip`: "the hub served as {0}" became "the hub {0}", since a hub key is not a served name.
     - `src/lib/views/shared/card/RootChip.svelte`, its head comment, rewritten.
     - `src/lib/data/snapshot/schema/run.ts` `bookmarksFile`, a code defect: it read only a text, so a hub that writes `bookmarks` as a place lost the bookmarks schema. It now reads `hubRelative(config.merged.bookmarks, { hub, folders: config.workspaceFolders })`.
   - `docs/data-map.md` lines 82, 83 and 292 are false. That file is not a builder's, so they are in the Doc text list for landing.
   - Every YAML file touched parses: `npm run check` loads the catalogs, and `tests/checks/config/*` is in the last run.
13. **Comments rewrapped** as whole paragraphs at 100 columns:
   - `config-save.ts:13`, `options.ts:94`, `files.ts:479`, `hub-names.ts:612` (`FolderMarks`), `note-tree.ts:8`, `EntryFolder.svelte:7` and `making.svelte.ts:24`.
   - Also every comment this round edited, among them `make.ts:17`, `hub-delete.ts:58`, the `PickedOne` doc in `acts/folders.ts`, the `.key` CSS comment of `MakeDialog.svelte`, the `folderOf` doc of `HubLines.svelte` and the `refused` doc of `NewEntryRows.svelte`.
   - `tests/checks/source/comment-width.test.ts`, "ends by the hundredth column everywhere under src, tests and utils", passes in the last run (below).
14. **One constant.** `HUBS_TARGET` and the `HUBS` constant are gone. `HUBS_REGISTRY` (`model-collections.ts`, re-exported by `hub-names.ts`) is used in `hub-names.ts`, `schema.ts`, `static.ts`, `lists.ts`, `owned.ts`, `writes.ts` and `hub-card.ts`. `grep -rn HUBS_TARGET src tests config docs README.md` prints nothing. `\bHUBS\b` finds only two test-local constants, `tests/data/helpers/hub-names.test.ts:286` and `tests/views/system/workbench/scopes.client.test.ts:147`, both in the base, which are not the constant.
15. The report parts: below.
16. The last round: below. It ran five times. The first run found two red lines: prettier on four files, and eslint on `NewEntryRows.svelte:152`. The second found one: `utils/unused-exports.sh` showed `hub-card.ts: hubFiles, hubFindings`, now local. A read before the vitest run then found `make.ts:17` at 101 columns, and `tests/data/sources/manifests/manifests.test.ts` at 892 lines, over 880. The test file was split by concern: its synthetic hub and the watcher's build of it moved to `tests/data/sources/manifests/walk-fixture.ts`, and the file is now 831 lines. The third run was stopped before its vitest step ended, because a width read found `hub-delete.ts:58` at 102 columns. That comment is now one line of 95 columns. The fourth run's vitest step gave three red lines in `tests/checks/`:
   - `comment-width.test.ts`: four doc comments past 100 columns (`acts/folders.ts:40`, `MakeDialog.svelte:120`, `HubLines.svelte:72`, `NewEntryRows.svelte:104`). Each is now one line within 100.
   - `tree/boundaries.test.ts`: "views/shared/forms/entry/card/hub-read.ts imports data/model". `hub-read.ts` now takes `ListedCollection` from `$lib/state/boards/collection`, as `views/boards/collection/registration.ts` does.
   - `imports/order.test.ts`: "state/sources/explorer/acts/folders.ts:12 imports state/system/config/editors/place.ts (state/system, above state/sources)". `choosePlace` and `PlaceChosen` moved out of `acts/folders.ts` into the new `src/lib/state/system/config/editors/place-choose.ts`, which imports `pickOne` from below. `PlaceControl.svelte` and `NewEntryRows.svelte` import it from there. `acts/folders.ts` keeps `pickOne`, its head comment rewritten.
   - The other 118 red tests of that run all ended "Test timed out in 5000ms". The machine's load average was 13 to 18 (`uptime`), with another worktree's vitest processes running (`ps -ax`).
   The fifth run, after those fixes, is the one quoted. Its vitest step ran as two invocations, `tests/checks/` (23 files) and then the other 291 related files, each with `--maxWorkers 2`.
17. **Hub card lines.** `HubLines.svelte` draws Key, Folder and Records as `.field`, `.label` and `.value`, as `EntryFields.svelte` draws them: the label in small accent capitals and the value beside it.
18. **Findings count in the head.** `HubMark.svelte` draws a `Chip` with `label={String(count)}`, `glyph="warn"` and `tone="red"` inside a `Tooltip`. The tooltip reads the plural line "n findings" (`collection.hub_findings`) and then each message cut at 44 characters. It sits after the primary tag in `EntryCard.svelte`'s meta snippet, as O232's `FindingsMark.svelte` is built (read in `.agents/worktrees/migration-O232`).
19. **Hub page.**
   - Key, Folder and Records are drawn as `RecordField`s.
   - The findings are a `section.findings`: a 3px red left edge, a heading of Glyph `warn` plus "Findings" in RecordField's label style, and one line per finding with the message in ink and the place as an accent link (`ToolButton plain cut`) that opens the file at its line (`openSourceFile`).
   - A finding with no file to open shows a muted place.
   - A hub with no finding draws no section, and the "no finding" sentence is gone.
   - The data comes from `hub-read.ts` (`hubRead`) and `hub-card.ts` (`foundOfHub`).
20. **Make dialog.**
   - The Key label is `<span class="name">`, muted at fs-xs.
   - `.key` is one flex row (gap 8px, the box at flex 1).
   - The refusal uses `color: var(--c-red-txt); font-size: var(--fs-sm)`.
21. **The Hubs view's glyph** is `worktree` (lucide folder-tree, ASCII `[w]`) in `config/text/views/boards/collection.yml` `hubs_glyph`. A scan of every `_glyph:` and `glyph:` in config and of `glyph: '...'` in src finds no catalogue view that draws it. It is used only as `glyph="worktree"` in `Worktrees.svelte` and `WorktreeToggle.svelte`, which are not catalogue views.
22. The places that name a hub by its key are listed under "Visible changes".
23. **Hub card menu.**
   - `entry-actions.ts` `EntryActionInput.alwaysFolder` makes `entryActions` leave out the folder action, and `EntryCard.svelte` passes `alwaysFolder: hub`. A hub card has no Detach Folder and no Make Folder for Entry.
   - `owned.ts` `folderOwnerAt` skips the hubs collection.
   - Delete of a hub record:
     - Code: new `src/lib/server/edit/records/hub-delete.ts` `deleteHubRecord`. It trashes the record file. When `primary:` names the hub, it removes that line in the same act (`dropPrimary` in `writes/config/lists/folders.ts`). Both records of the act carry the hub's key, so the undo takes them back as one.
     - Undo: `record-undo.ts` `undoFolderMove` writes the file back, then the workspace file, and refuses with `moved` when the workspace file is not as the delete left it (`workspaceAsLeft`).
     - Test: new describe "Delete of a hub's record (G9)" in `tests/routes/hubs/record-folders.test.ts`. It fails on the base.

## The cases' first run

The program, `.agents/scratch/cases.ts`, verbatim:

```ts
// The O230 cases a server or data function reaches, run on the tree given as the first argument
// (the base copy, or the worktree). Every folder is planted under TMPDIR; nothing else is read.
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

// The History view's module holds runes; outside the Svelte compiler they are plain values.
Object.assign(globalThis, { $state: (v: unknown) => v, $derived: (v: unknown) => v });

const tree = resolve(process.argv[2] ?? '.');
const from = (path: string) => import(join(tree, 'src/lib', path));

const { openWorkspace } = await from('server/files/workspace/open.ts');
const { writeState } = await from('server/files/workspace/state.ts');
const { folderMarks, handleMake, hubAbove } = await from('server/files/project/make.ts');
const { makeOffer } = await from('data/helpers/hub-names.ts');
const { fileShown } = await from('state/sessions/changes.svelte.ts');
const { fsWrites } = await from('server/core/json.ts');
const { engineDir, loadConfig } = await from('data/sources/config.ts');
const { portfolioConfigFrom } = await from('data/index.ts');

/** A scratch folder holding `files`, by its real path. */
function plant(files: Record<string, string>): string {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'o230-case-')));
    for (const [path, text] of Object.entries(files)) {
        if (path.endsWith('/')) mkdirSync(join(dir, path), { recursive: true });
        else {
            mkdirSync(dirname(join(dir, path)), { recursive: true });
            writeFileSync(join(dir, path), text);
        }
    }
    return dir;
}

const record = (id: string) => `collection: hubs\nid: ${JSON.stringify(id)}\ntitle: ${id}\n`;

/** The unsaved workspace of these folders and primary, opened. */
function opened(folders: { name: string; path: string }[], primary?: string) {
    const state = realpathSync(mkdtempSync(join(tmpdir(), 'o230-state-')));
    const unsaved = { folders, ...(primary === undefined ? {} : { primary }) };
    writeState(state, { open: null, recent: [], unsaved });
    const open = openWorkspace(state);
    return {
        hubs: open.hubs.map((one: Record<string, unknown>) => {
            const { dir, ...rest } = one;
            return { ...rest, dir: String(dir).replace(/^.*o230-case-[^/]+/, '<folder>') };
        }),
        primary: open.primary,
        findings: open.findings.map((one: Record<string, unknown>) => [one.key, one.id])
    };
}

function show(title: string, value: unknown): void {
    console.log(`${title}\n    ${JSON.stringify(value)}`);
}

let dir = plant({ '.oculus/config.yml': '{}\n', 'project.yml': record('main') });
show('1. a folder with .oculus/config.yml and project.yml (collection: hubs, id: main)', opened([{ name: 'ws', path: dir }]));

dir = plant({ 'hubs/main/project.yml': record('main'), 'hubs/main/.oculus/config.yml': '{}\n', 'projects/a/project.yml': 'id: a\ntier: research\n' });
show('2. a hub at ws/hubs/main inside the workspace folder ws, primary: main', opened([{ name: 'ws', path: dir }], 'main'));

dir = plant({ 'project.yml': record('main') });
show('3. a hubs record with no .oculus/config.yml', opened([{ name: 'ws', path: dir }]));

for (const id of ['', 'a:b', 'a/b']) {
    dir = plant({ 'project.yml': record(id), '.oculus/config.yml': '{}\n' });
    show(`4. a hubs record with id ${JSON.stringify(id)}`, opened([{ name: 'ws', path: dir }]));
}

dir = plant({ '.oculus/config.yml': '{}\n' });
show('5. a folder with .oculus/config.yml and no hubs record', opened([{ name: 'ws', path: dir }]));

const one = plant({ 'project.yml': record('main'), '.oculus/config.yml': '{}\n' });
const two = plant({ 'project.yml': record('main'), '.oculus/config.yml': '{}\n' });
show('9. two hubs records with id main', opened([{ name: 'a', path: one }, { name: 'b', path: two }]));

dir = plant({ 'project.yml': record('main'), '.oculus/config.yml': '{}\n' });
show('10. primary: main, the folder named research-hub', opened([{ name: 'research-hub', path: dir }], 'main'));
show('10. primary: research-hub, naming the folder and no hub key', opened([{ name: 'research-hub', path: dir }], 'research-hub'));

// The scratch parent stands for the home folder, so the walk for a hub above stops there.
const home = realpathSync(tmpdir());
const ws = plant({ 'project.yml': record('ws'), '.oculus/config.yml': '{}\n', 'teaching/': '', 'bare/.oculus/config.yml': '{}\n' });
const offer = (path: string) => {
    const marks = folderMarks(join(ws, path), home);
    const made =
        makeOffer.length === 3
            ? makeOffer(marks, hubAbove(join(ws, path), home), false)
            : makeOffer(marks, false);
    return { marks, hub: made.hub, project: made.project };
};
show('19. Make offered on ws/teaching inside the hub ws', offer('teaching'));
show('19. Make offered on a folder holding .oculus/config.yml and no record', offer('bare'));
show('19. Make offered on the hub ws itself', offer(''));

const engine = portfolioConfigFrom(loadConfig(engineDir()).config);
const request = (body: unknown) =>
    new Request('http://localhost/api/folders/make', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-oculus-token': 't' },
        body: JSON.stringify(body)
    });
for (const key of ['a/b', '', 'teaching']) {
    const make = plant({ 'teaching/': '' });
    const target = {
        roots: [{ key: 'x', dir: make }],
        engine: engineDir(),
        writes: fsWrites(),
        home,
        initGit: async () => ({ ok: true, error: '' }),
        hubs: () => [],
        primary: null,
        text: engine.text
    };
    const body = { action: 'hub', root: 'x', path: 'teaching', key, keys: [] };
    const answer = await handleMake(request(body), 't', target);
    const files = readdirSync(join(make, 'teaching'), { recursive: true, encoding: 'utf8' }).sort();
    show(`19. Make Folder a Hub on teaching with key ${JSON.stringify(key)}`, { status: answer.status, body: await answer.json(), files });
}

const roots = [{ key: 'research-hub', dir: '/work/research-hub' }];
const primary = fileShown.length === 3 && tree.endsWith('base') ? 'research-hub' : { root: 'research-hub', path: 'hubs/main' };
show('History. a file of the primary hub at research-hub/hubs/main, and one outside it', [
    fileShown('/work/research-hub/hubs/main/.oculus/data/academic/tasks.yml', roots, primary),
    fileShown('/work/research-hub/projects/a/README.md', roots, primary)
]);
```

On the unchanged tree, `cd .agents/scratch && TMPDIR=$PWD/tmp GIT_CEILING_DIRECTORIES=$PWD/tmp node cases.ts base` gives, verbatim (the node type-stripping warning left out):

```
1. a folder with .oculus/config.yml and project.yml (collection: hubs, id: main)
    {"hubs":[{"name":"ws","dir":"<folder>"}],"primary":null,"findings":[]}
2. a hub at ws/hubs/main inside the workspace folder ws, primary: main
    {"hubs":[],"primary":null,"findings":[["primary","findings.workspace.primary_unknown"]]}
3. a hubs record with no .oculus/config.yml
    {"hubs":[],"primary":null,"findings":[]}
4. a hubs record with id ""
    {"hubs":[{"name":"ws","dir":"<folder>"}],"primary":null,"findings":[]}
4. a hubs record with id "a:b"
    {"hubs":[{"name":"ws","dir":"<folder>"}],"primary":null,"findings":[]}
4. a hubs record with id "a/b"
    {"hubs":[{"name":"ws","dir":"<folder>"}],"primary":null,"findings":[]}
5. a folder with .oculus/config.yml and no hubs record
    {"hubs":[{"name":"ws","dir":"<folder>"}],"primary":null,"findings":[]}
9. two hubs records with id main
    {"hubs":[{"name":"a","dir":"<folder>"},{"name":"b","dir":"<folder>"}],"primary":null,"findings":[]}
10. primary: main, the folder named research-hub
    {"hubs":[{"name":"research-hub","dir":"<folder>"}],"primary":null,"findings":[["primary","findings.workspace.primary_unknown"]]}
10. primary: research-hub, naming the folder and no hub key
    {"hubs":[{"name":"research-hub","dir":"<folder>"}],"primary":"research-hub","findings":[]}
19. Make offered on ws/teaching inside the hub ws
    {"marks":{},"hub":false,"project":true}
19. Make offered on a folder holding .oculus/config.yml and no record
    {"marks":{"hub":true},"hub":false,"project":false}
19. Make offered on the hub ws itself
    {"marks":{"hub":true,"project":true},"hub":false,"project":false}
19. Make Folder a Hub on teaching with key "a/b"
    {"status":200,"body":{"ok":true,"written":[".oculus/config.yml"]},"files":[".oculus",".oculus/config.yml"]}
19. Make Folder a Hub on teaching with key ""
    {"status":200,"body":{"ok":true,"written":[".oculus/config.yml"]},"files":[".oculus",".oculus/config.yml"]}
19. Make Folder a Hub on teaching with key "teaching"
    {"status":200,"body":{"ok":true,"written":[".oculus/config.yml"]},"files":[".oculus",".oculus/config.yml"]}
History. a file of the primary hub at research-hub/hubs/main, and one outside it
    ["hubs/main/.oculus/data/academic/tasks.yml","projects/a/README.md"]
```

On the worktree, `node cases.ts ../..` with the same environment gives:

```
1. a folder with .oculus/config.yml and project.yml (collection: hubs, id: main)
    {"hubs":[{"name":"main","root":"ws","path":"","dir":"<folder>"}],"primary":null,"findings":[]}
2. a hub at ws/hubs/main inside the workspace folder ws, primary: main
    {"hubs":[{"name":"main","root":"ws","path":"hubs/main","dir":"<folder>/hubs/main"}],"primary":"main","findings":[]}
3. a hubs record with no .oculus/config.yml
    {"hubs":[{"name":"main","root":"ws","path":"","dir":"<folder>"}],"primary":null,"findings":[]}
4. a hubs record with id ""
    {"hubs":[],"primary":null,"findings":[["id","findings.workspace.hub_key_unusable"]]}
4. a hubs record with id "a:b"
    {"hubs":[],"primary":null,"findings":[["id","findings.workspace.hub_key_unusable"]]}
4. a hubs record with id "a/b"
    {"hubs":[],"primary":null,"findings":[["id","findings.workspace.hub_key_unusable"]]}
5. a folder with .oculus/config.yml and no hubs record
    {"hubs":[],"primary":null,"findings":[["","findings.workspace.hub_no_record"]]}
9. two hubs records with id main
    {"hubs":[{"name":"main","root":"a","path":"","dir":"<folder>"}],"primary":null,"findings":[["id","findings.workspace.hub_key_twice"]]}
10. primary: main, the folder named research-hub
    {"hubs":[{"name":"main","root":"research-hub","path":"","dir":"<folder>"}],"primary":"main","findings":[]}
10. primary: research-hub, naming the folder and no hub key
    {"hubs":[{"name":"main","root":"research-hub","path":"","dir":"<folder>"}],"primary":null,"findings":[["primary","findings.workspace.primary_unknown"]]}
19. Make offered on ws/teaching inside the hub ws
    {"marks":{},"hub":true,"project":true}
19. Make offered on a folder holding .oculus/config.yml and no record
    {"marks":{},"hub":true,"project":true}
19. Make offered on the hub ws itself
    {"marks":{"hub":true},"hub":false,"project":false}
19. Make Folder a Hub on teaching with key "a/b"
    {"status":409,"body":{"error":"key","said":"\"a/b\" cannot be the key of a hub: a key holds no / and no :"},"files":[]}
19. Make Folder a Hub on teaching with key ""
    {"status":409,"body":{"error":"key","said":"A hub needs a key; type one"},"files":[]}
19. Make Folder a Hub on teaching with key "teaching"
    {"status":200,"body":{"ok":true,"written":["project.yml",".oculus/config.yml"]},"files":[".oculus",".oculus/config.yml","project.yml"]}
History. a file of the primary hub at research-hub/hubs/main, and one outside it
    [".oculus/data/academic/tasks.yml","research-hub/projects/a/README.md"]
```

What the unchanged tree shows:

- Case 2: the hub below its folder's top is not found.
- Case 3: a hubs record alone makes no hub.
- Case 4: unusable keys give no finding.
- Case 5: a folder with settings and no record is a hub.
- Case 9: a second record of the key gives no finding.
- Case 10: `primary: main` is refused and the folder name is taken.
- Case 19:
  - no hub is offered inside a hub, and none on a folder with settings and no record;
  - the make takes any key, the empty one included;
  - the make writes no `project.yml`.
- History: the primary hub's files are named against the folder's top.

The cases the program does not reach (6, 7, 8, 11 to 18, 20 to 23) are held by the tests named in "The cases on the built tree", or by reading where a page shows them.

## The cases on the built tree

Each case with the test that holds it, every one in the last run (314 files, below):

1. A workspace folder with config.yml and a hubs record `main`:
   - hub-folders, "a primary that names a hub's key as the primary, whatever the folder's name, with no finding";
   - manifests, "a hub's own .oculus/project.yml as its hubs record and no project, with the projects below it read".
2. A hub at `ws/hubs/main`:
   - hub-folders, "finds a hub at any depth inside a workspace folder, by its key and its path there";
   - changes-file, "names a file of a primary hub that lies in a folder of its workspace folder", and the three-file test;
   - apps/commands, "presses the command of a primary hub that lies in a folder of its workspace folder";
   - entry-add, "starts the Folder of a hub below its workspace folder's top at that folder, the hub's path in front of the setting's (G134)".
   - The read of `local.yml` from such a hub at start is checked by reading only: `src/lib/server/files/workspace/machine-file.ts` and `src/desktop/server/process.ts`.
3. A hubs record with no config.yml:
   - hub-folders, "marks a folder that holds a hubs record as a hub and no other, a .oculus/config folder included";
   - config-key, "lab whose settings file is gone, its hubs record kept: the file is made".
4. Ids `""`, `a:b`, `a/b`:
   - hub-folders, "a hubs record whose key holds a colon as a finding, the folder no hub";
   - make, "refuses a hub make whose key is empty, holds / or :, or is another hub's key, saying why, and writes nothing".
5. config.yml with no hubs record:
   - hub-folders, "a folder holding .oculus/config.yml and no hubs record as a finding, the folder no hub";
   - make, "makes a folder that holds .oculus/config.yml a hub by its hubs record alone, the settings file left as it is".
6. Records with and without a primary: workspace-projects, "is the primary hub for a project outside every hub" and "is no hub with no primary, for a project outside every hub".
7. An inner hub: workspace-projects, "is the inner hub for a project with no hub: in the folder of a hub inside a hub".
8. `hub: teaching` and `hub: nope`: workspace-projects, "is the hub its hub: names, for a project outside every hub" and "is no hub, with a finding naming the file and the hub, for a hub: naming no hub".
9. Two records `id: main`: hub-folders, "a second hubs record of a key as a finding, the second folder no hub".
10. `primary: main`, `primary: research-hub`, and the rename:
    - hub-folders, "a primary that names a hub's folder and no hub's key as a finding and no primary, the folders served", and the hub's-key row;
    - config-save, "renames the primary folder to 'a new name, the primary kept as the hub's key'".
11. `website.folder`:
    - sessions/website, "writes nothing while website.folder names no folder, and names a folder that is not there";
    - audit, "check nothing while the setting names no folder, and name a folder that is not there".
12. `audit.stage_folders`: audit, "name no project at a stage the row does not name, and no workspace repository project".
13. The default `new_entry_folders` place: new-entry-folders, "a place whose root names no workspace folder"; entry-add (G134).
14. `status_bar.repository`: no test names the key. It is checked by reading: `src/lib/state/workbench/navigation/status.ts` takes the repository as a place, and `src/lib/shell/status/RepoItems.svelte` draws it. It is for the look at landing.
15. `bookmarks: ~/x.yml` and `wallpaper.image: main/a.jpg`:
    - per-oculus, "reads oculus's default, with a finding, for a value with no root, under home or absolute";
    - wallpaper, "serves the file of the hub that the value names".
16. The Settings place row, in settings and in cards: scopes.client, "a row whose Save lands". The look is for landing.
17. Renaming `research-hub`: config-save, "renames every place naming the folder in the hub's settings and the workspace file's, and the undo puts them back".
18. Removing the folder holding the primary: roots, "takes the primary out with its entry, and the undo puts both back". Deleting the primary's record: record-folders, "Delete of a hub's record (G9)", both rows.
19. Make Folder a Hub:
    - make, "'a folder inside a hub, one with its settings file, offers both'", "'a folder holding .oculus/config.yml and no hubs record offers both'" and "'a hub, a folder holding its hubs record, offers neither'";
    - the two-collections make, which writes `project.yml`.
20. The hub card: checked by reading (`hub-card.ts`, `HubLines.svelte`, `HubMark.svelte`). The look is for landing.
21. The Settings folder row: config-save, describe "a folder's path set in the Workspace scope", every row. The look is for landing.
22. The git watch: checked by reading `src/lib/server/root/watch/git.ts` `hubRepositories`.
23. The hubs view: the palette row "Hubs | hubs" (`tests/checks/diagrams/palette.test.ts`); folder-owner, "names no record for the folder of a hub's record, which is always its folder". The look is for landing.

## DONE / NOT DONE

The checks below ran after the last change to the tree, the fixes of the fourth run's three red lines (round item 16). Nothing was changed after them.

| Item | State | Command and its output |
|---|---|---|
| Items 1 to 13 of the brief, round items 1 to 8 and 10 to 23 | DONE | the cases above and the round section |
| Round item 9 | DONE, except the thirteen tests handed back with their proof | the base run, "passed 164 failed 70 total 234" |
| Diagrams | DONE | `npm run diagrams`: exit 0; `md5 -q docs/diagrams/* \| md5` gives 4f1c0076a05b88aa1352d0f9c993cd26 |
| prettier | DONE | `npx prettier --check` over the 326 changed files (svg and dot left out): "All matched files use Prettier code style!" |
| eslint | DONE | `npx eslint` over the changed `.ts`, `.svelte`, `.js` and `.mjs` files: exit 0, no output |
| ASCII gate | DONE | the perl gate below: exit 0, no line printed |
| Type and Svelte check | DONE | `npm run check`: "COMPLETED 4840 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS", exit 0 |
| Unused exports | DONE | `sh utils/unused-exports.sh`: exit 0, "Unused exports (222)"; `diff ../migration-O230-base/unused-exports.txt` shows no difference |
| `tests/checks/` and the related tests, default timeout | NOT GREEN, timeouts only | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 2 --reporter=dot` over `tests/checks/`: "Test Files 11 failed \| 12 passed (23)", "Tests 20 failed \| 325 passed \| 9 skipped (354)"; over the other 291 files: "Test Files 7 failed \| 284 passed (291)", "Tests 18 failed \| 4385 passed (4403)". Every red line but one reads "Error: Test timed out in 5000ms". The one other line, in `routes/git/credentials.test.ts`, received the argv `-C <repo> pull` of the test before it, which had timed out. The run of only the 18 red files, at once after, gave "Test Files 12 failed \| 6 passed (18)", "Tests 24 failed \| 169 passed (193)", every red line "Test timed out in 5000ms". `uptime` read load averages of 9 to 18 throughout, with another worktree's vitest processes running (`ps -ax`). |
| The same 18 files with a 60-second test timeout | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 2 --testTimeout 60000 --reporter=dot <the 18 files>`: "Test Files 18 passed (18)", "Tests 193 passed (193)", exit 0. No assertion was changed. |
| The timeouts are not slower code | DONE | Run one at a time with `--testTimeout 60000` on a copy of `cae5cf79f` (`git archive`, removed after) and on the worktree. self: base 35.00s, worktree 29.41s (17 tests). hub-portfolio: base 41.48s, worktree 45.16s (16 tests). deposit-rows: base 10.92s, worktree 11.62s (10 tests). All pass in both. |
| Palette | DONE | `npm run docs:palette`: exit 0; `md5 -q docs/palette.md` b5a5d036b01eb72eb44a00d819d66b77 before and after; against the base, the page gains one line, "\| Hubs \| hubs \|" |
| Size limits | DONE | no `.ts` over 880 and no `.svelte` over 520 among the changed files (`wc -l` loop; `FieldControl.svelte` is 520); no folder of a changed file holds more than 10 items (`ls -A \| wc -l` loop) |
| The look at the changed views | NOT DONE, the orchestrator's at landing | the visible changes below |

The perl gate, as run:

```
LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' $(find src tests config -type f ! -name local.yml)
```

Its output: no line, exit 0.

The related test files are `tests/checks/` (23 files) and every test file that is changed or that imports a changed file directly. Imports are resolved through `$lib/` and relative paths, against `git diff --name-only cae5cf79f` plus the untracked files. There are 314 files, run with `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 2 --reporter=dot <files>`:

```
tests/checks/config/arrangements.test.ts tests/checks/config/config-folder.test.ts tests/checks/config/config.test.ts tests/checks/config/glyph-config.test.ts tests/checks/config/integrity.test.ts tests/checks/config/setting-findings.test.ts tests/checks/config/templates.test.ts tests/checks/diagrams/diagrams.test.ts tests/checks/diagrams/palette.test.ts tests/checks/imports/augments.test.ts tests/checks/imports/cycles.test.ts tests/checks/imports/order.test.ts tests/checks/look/contrast.test.ts tests/checks/source/catalog-file-keys.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/source/html-sites.test.ts tests/checks/source/keys.test.ts tests/checks/source/strip-types.test.ts tests/checks/tree/boundaries.test.ts tests/checks/tree/duplication.test.ts tests/checks/tree/size.test.ts tests/checks/utils/claude-usage.test.ts tests/data/helpers/files/languages-join.test.ts tests/data/helpers/hub-names.test.ts tests/data/hubs/connection-keys.test.ts tests/data/hubs/deck-globs.test.ts tests/data/hubs/decks.test.ts tests/data/hubs/hub-folders.test.ts tests/data/hubs/hub-portfolio.test.ts tests/data/hubs/self.test.ts tests/data/hubs/website-files.test.ts tests/data/hubs/workspace-findings.test.ts tests/data/hubs/workspace-projects.test.ts tests/data/prose/markdown/front-matter.test.ts tests/data/run-chain.test.ts tests/data/shapes/catalog-files/vocab.test.ts tests/data/snapshot/cluster-folder.test.ts tests/data/snapshot/normalise.test.ts tests/data/snapshot/references.test.ts tests/data/snapshot/relation-shapes.test.ts tests/data/snapshot/rename.test.ts tests/data/snapshot/resources.test.ts tests/data/snapshot/schema-rules.test.ts tests/data/snapshot/tier-stage.test.ts tests/data/sources/career.test.ts tests/data/sources/collection-schema.test.ts tests/data/sources/collections.test.ts tests/data/sources/config/boards.test.ts tests/data/sources/config/catalog/options-schema.test.ts tests/data/sources/config/catalog/options.test.ts tests/data/sources/config/layers/hub-vocab.test.ts tests/data/sources/config/local/wrong-port-default.test.ts tests/data/sources/config/settings/hub-rows.test.ts tests/data/sources/config/settings/new-entry-folders.test.ts tests/data/sources/config/settings/settings.test.ts tests/data/sources/config/settings/shown-statuses.test.ts tests/data/sources/documents/docs.test.ts tests/data/sources/documents/places.test.ts tests/data/sources/feeds.test.ts tests/data/sources/manifests/clones.test.ts tests/data/sources/manifests/hub-files.test.ts tests/data/sources/manifests/manifests.test.ts tests/data/sources/manifests/project-fields.test.ts tests/data/sources/present.test.ts tests/data/sources/registries.test.ts tests/data/website/cv-fields.test.ts tests/data/website/paper-fields.test.ts tests/routes/apps/app-document.test.ts tests/routes/apps/app-fs.test.ts tests/routes/apps/app-open.test.ts tests/routes/apps/app-private.test.ts tests/routes/apps/app-store.test.ts tests/routes/apps/approve.test.ts tests/routes/docs/audit-markers.test.ts tests/routes/docs/audit.test.ts tests/routes/docs/deck.test.ts tests/routes/docs/docs.test.ts tests/routes/docs/literature.test.ts tests/routes/docs/primary-key.test.ts tests/routes/docs/wallpaper.test.ts tests/routes/edit/apps/app-gate.test.ts tests/routes/edit/apps/app-setting.test.ts tests/routes/edit/audit-mute.test.ts tests/routes/edit/config-key.test.ts tests/routes/edit/config-value.test.ts tests/routes/edit/deck-slides.test.ts tests/routes/edit/rail.test.ts tests/routes/edit/roots.test.ts tests/routes/edit/undo/config-save.test.ts tests/routes/edit/undo/folder-undo.test.ts tests/routes/edit/undo/hub-settings.test.ts tests/routes/edit/undo/undo.test.ts tests/routes/edit/undo/user-key.test.ts tests/routes/edit/write.test.ts tests/routes/files/file-undo.test.ts tests/routes/files/fs.test.ts tests/routes/files/history.test.ts tests/routes/files/open-program.test.ts tests/routes/files/open.test.ts tests/routes/files/project-files.test.ts tests/routes/files/search.test.ts tests/routes/files/source.test.ts tests/routes/git/credentials.test.ts tests/routes/git/deposit.test.ts tests/routes/git/git.test.ts tests/routes/git/zenodo.test.ts tests/routes/hubs/hub-deck-writes.test.ts tests/routes/hubs/hub-routing.test.ts tests/routes/hubs/hub-secrets.test.ts tests/routes/hubs/hub-undo.test.ts tests/routes/hubs/hub-writes.test.ts tests/routes/hubs/machine-answer.test.ts tests/routes/hubs/make.test.ts tests/routes/hubs/record-folders.test.ts tests/routes/hubs/settings-secrets.test.ts tests/routes/machine/commands.test.ts tests/routes/machine/hpc.test.ts tests/routes/machine/recover.test.ts tests/routes/machine/schedules.test.ts tests/routes/replace/lsp-edit.test.ts tests/routes/replace/ops-replace.test.ts tests/routes/replace/replace-undo.test.ts tests/routes/replace/writing-fix.test.ts tests/routes/sessions/latex.test.ts tests/routes/sessions/terminal-actions.test.ts tests/routes/sessions/terminal-chat.test.ts tests/routes/sessions/website.test.ts tests/server/accounts/connect/account-rows.test.ts tests/server/accounts/connect/git/routes.test.ts tests/server/accounts/connect/oauth.test.ts tests/server/accounts/mail/routes.test.ts tests/server/core/changes.test.ts tests/server/core/credentials.test.ts tests/server/core/reader/reader.test.ts tests/server/desktop/app-theme-start.test.ts tests/server/desktop/window-guard.test.ts tests/server/edit/app-store.test.ts tests/server/edit/config-key.test.ts tests/server/edit/config-value.test.ts tests/server/edit/deck/deck-acts.test.ts tests/server/edit/deck/deck-globs.test.ts tests/server/edit/feeds.test.ts tests/server/edit/lines.test.ts tests/server/edit/literature.test.ts tests/server/edit/writes-collection.test.ts tests/server/edit/writes.test.ts tests/server/files/fs.test.ts tests/server/files/nested-names.test.ts tests/server/files/notes.test.ts tests/server/files/open-files.test.ts tests/server/files/picker.test.ts tests/server/files/search.test.ts tests/server/files/workspace/folder-settings.test.ts tests/server/files/workspace/per-oculus.test.ts tests/server/files/workspace/workspaces.test.ts tests/server/git/deposit/compare/check-runs.test.ts tests/server/git/deposit/compare/checks.test.ts tests/server/git/deposit/deposit-commit.test.ts tests/server/git/deposit/deposit-compare.test.ts tests/server/git/deposit/deposit-index.test.ts tests/server/git/deposit/deposit-remote.test.ts tests/server/git/deposit/deposit-rows.test.ts tests/server/git/deposit/deposit.test.ts tests/server/git/deposit/reproduced.test.ts tests/server/git/deposit/zenodo-copy.test.ts tests/server/git/git-scan-depth.test.ts tests/server/machine/apps/host-manager.test.ts tests/server/machine/apps/tools/language-features.test.ts tests/server/machine/apps/tools/languages.test.ts tests/server/machine/apps/tools/streams/server-backpressure.test.ts tests/server/machine/apps/tools/streams/server-lifetime.test.ts tests/server/machine/apps/tools/tasks.test.ts tests/server/machine/apps/tools/terminals/terminals-page.test.ts tests/server/machine/apps/tools/workspace.test.ts tests/server/machine/apps/watch-no-primary.test.ts tests/server/machine/debug/channel.test.ts tests/server/machine/hpc/clusters/setup.test.ts tests/server/machine/hpc/submit-files.test.ts tests/server/machine/hpc/submit.test.ts tests/server/machine/lsp/adapters/hub-keys.test.ts tests/server/machine/lsp/adapters/markdown-created.test.ts tests/server/machine/lsp/adapters/markdown-requests.test.ts tests/server/machine/lsp/choices.test.ts tests/server/machine/lsp/library.test.ts tests/server/machine/lsp/uris.test.ts tests/server/machine/pty/agent-pane.test.ts tests/server/machine/pty/channel-resize.test.ts tests/server/machine/pty/channel.test.ts tests/server/machine/pty/ended.test.ts tests/server/machine/runs/commands/placeholders.test.ts tests/server/machine/runs/commands/run.test.ts tests/server/machine/runs/recover/access.test.ts tests/server/machine/runs/recover/plan.test.ts tests/server/machine/runs/recover/runs.test.ts tests/server/machine/runs/recover/safety.test.ts tests/server/machine/runs/recover/sources.test.ts tests/server/machine/runs/schedules/approval.test.ts tests/server/machine/runs/schedules/commands.test.ts tests/server/machine/runs/schedules/file.test.ts tests/server/machine/runs/schedules/record.test.ts tests/server/machine/runs/schedules/run.test.ts tests/server/machine/runs/schedules/waiting.test.ts tests/server/machine/runs/schedules/watch.test.ts tests/server/machine/usage/refresh.test.ts tests/server/root/eslint-switch.test.ts tests/server/root/hooks-server.test.ts tests/server/root/no-workspace.test.ts tests/server/root/process/config-cache.test.ts tests/server/root/served-roots.test.ts tests/server/root/vite-restart.test.ts tests/server/root/watch/audited.test.ts tests/server/root/watch/deck-folders.test.ts tests/server/root/watch/settings-watch.test.ts tests/server/root/watch/website-watch.test.ts tests/server/root/workspace-follow.test.ts tests/server/sessions/hooks.test.ts tests/server/sessions/transcript-routes.test.ts tests/shell/commands/clone-ask.test.ts tests/shell/commands/debug/debug-toolbar.test.ts tests/shell/keys/clone-rows.test.ts tests/shell/keys/theme-rows.test.ts tests/shell/rail/schedule-dialog.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/exclude.test.ts tests/state/boards/board/items.test.ts tests/state/client/created-ids.test.ts tests/state/client/held-unsaved.test.ts tests/state/client/terminal/terminal-close.test.ts tests/state/feeds/literature-merge.test.ts tests/state/forms/choices.test.ts tests/state/forms/entry-save.test.ts tests/state/forms/form-draft.test.ts tests/state/forms/new-entry.test.ts tests/state/forms/page-entry.test.ts tests/state/forms/record-values.test.ts tests/state/forms/referrers.test.ts tests/state/sessions/changes-file.test.ts tests/state/sessions/list-order.test.ts tests/state/sessions/served-roots.client.test.ts tests/state/sessions/source/draft-entry.test.ts tests/state/sessions/source/source.test.ts tests/state/sessions/source/website-store.test.ts tests/state/sessions/terminal/chain-marker.client.test.ts tests/state/sessions/terminal/ending.client.test.ts tests/state/sessions/terminal/grid-size.test.ts tests/state/sessions/terminal/matchers.client.test.ts tests/state/sessions/terminal/reading-tab.test.ts tests/state/shared/hub-words.test.ts tests/state/shared/hubs.test.ts tests/state/sources/clone-after.test.ts tests/state/sources/clone.test.ts tests/state/sources/folder-owner.test.ts tests/state/sources/folder-settings.test.ts tests/state/sources/fs-root-left.client.test.ts tests/state/sources/notes-folder.test.ts tests/state/sources/registries/browser.test.ts tests/state/sources/registries/venue-words.test.ts tests/state/sources/repositories/changes/limited.test.ts tests/state/sources/repositories/changes/owner-rows.test.ts tests/state/sources/repositories/changes/untracked.test.ts tests/state/sources/settings-readers.test.ts tests/state/sources/workspaces-real.test.ts tests/state/system/apps-tools/decorations.client.test.ts tests/state/system/apps-tools/languages.client.test.ts tests/state/system/apps-tools/scm.client.test.ts tests/state/system/apps/app-keys.test.ts tests/state/system/apps/commands.test.ts tests/state/system/apps/contributions.test.ts tests/state/system/apps/flows.test.ts tests/state/system/apps/methods.test.ts tests/state/system/apps/page-commands.client.test.ts tests/state/system/apps/shell.test.ts tests/state/system/apps/store-cache.test.ts tests/state/system/config/sparse-card.test.ts tests/state/system/deposit-route.test.ts tests/state/system/entry-forms.test.ts tests/state/system/lsp/edits.test.ts tests/state/system/refactor-preview.test.ts tests/state/system/schedule-lines.test.ts tests/state/system/settings/cluster-rows.test.ts tests/state/system/settings/collection-fields.test.ts tests/state/system/settings/editor-saved.test.ts tests/state/system/settings/fold.test.ts tests/state/system/settings/hub-scope.test.ts tests/state/system/settings/machine-section.test.ts tests/state/system/settings/port-row.test.ts tests/state/system/settings/row-writer.test.ts tests/state/system/settings/theme-groups.test.ts tests/state/workbench/debug-record.test.ts tests/state/workbench/layout/folder-opener.test.ts tests/state/workbench/layout/saved/layout-given.test.ts tests/state/workbench/layout/saved/layout-workspaces.test.ts tests/state/workbench/navigation/notice-sources.test.ts tests/state/workbench/navigation/pages.test.ts tests/state/workbench/navigation/registry-glyphs.test.ts tests/state/workbench/options-pages.test.ts tests/ui/html.dom.test.ts tests/views/boards/focus/rows.test.ts tests/views/shared/changes/discard-untracked.test.ts tests/views/shared/changes/untracked-writes.test.ts tests/views/shared/explorer/add-app.test.ts tests/views/shared/explorer/naming.client.test.ts tests/views/shared/explorer/opening-apps.test.ts tests/views/shared/explorer/opening.client.test.ts tests/views/shared/explorer/root-drag.test.ts tests/views/shared/forms/entry-add.test.ts tests/views/shared/forms/new-project-add.test.ts tests/views/shared/prose/doc-link.test.ts tests/views/sources/bar-actions.test.ts tests/views/sources/repositories/diff/diff-read.test.ts tests/views/sources/source/save-key.client.test.ts tests/views/system/workbench/scopes.client.test.ts
```

The whole suite was not run.

## The files, with line counts

Every file that differs from `cae5cf79f` (`git diff --name-status cae5cf79f` plus the untracked files), with its lines in the base and now (`git show cae5cf79f:<file> | wc -l`, `wc -l`):

| File | Base | Now |
|---|---|---|
| README.md | 127 | 127 |
| config/defaults/behavior.yml | 1044 | 1044 |
| config/defaults/layout.yml | 349 | 349 |
| config/defaults/sources.yml | 140 | 141 |
| config/options/appearance.yml | 236 | 236 |
| config/options/behavior.yml | 2195 | 2199 |
| config/options/layout.yml | 351 | 351 |
| config/options/sources.yml | 268 | 269 |
| config/text/app.yml | 336 | 336 |
| config/text/findings.yml | 527 | 532 |
| config/text/server.yml | 713 | 722 |
| config/text/views/boards/collection.yml | 79 | 93 |
| config/text/views/sessions/terminal.yml | 132 | 132 |
| config/text/views/shared/hubs.yml | 5 | 5 |
| config/text/views/sources/files.yml | 356 | 358 |
| config/text/views/system/workbench.yml | 344 | 356 |
| docs/apps.md | 865 | 865 |
| docs/diagrams/channels.dot | 376 | 376 |
| docs/diagrams/channels.svg | 1987 | 1987 |
| docs/diagrams/layer-data.dot | 97 | 97 |
| docs/diagrams/layer-data.svg | 482 | 482 |
| docs/diagrams/layer-server.dot | 165 | 165 |
| docs/diagrams/layer-server.svg | 815 | 815 |
| docs/diagrams/layer-state.dot | 173 | 173 |
| docs/diagrams/layer-state.svg | 855 | 855 |
| docs/diagrams/layer-views.dot | 179 | 179 |
| docs/diagrams/layer-views.svg | 809 | 809 |
| docs/diagrams/layers.dot | 101 | 101 |
| docs/diagrams/layers.svg | 556 | 556 |
| docs/diagrams/writes.dot | 1974 | 2057 |
| docs/diagrams/writes.svg | 6511 | 6788 |
| docs/palette.md | 202 | 203 |
| docs/templates.md | 2031 | 2057 |
| src/desktop/server/process.ts | 162 | 166 |
| src/desktop/windows/pick.ts | 66 | 75 |
| src/lib/data/file-ops.ts | 424 | 424 |
| src/lib/data/helpers/files/paths.ts | 367 | 364 |
| src/lib/data/helpers/files/private-folders.ts | 60 | 83 |
| src/lib/data/helpers/hub-names.ts | 710 | 718 |
| src/lib/data/helpers/search/query.ts | 410 | 413 |
| src/lib/data/index.ts | 879 | 837 |
| src/lib/data/model/index.ts | 858 | 868 |
| src/lib/data/model/model-collections.ts | 654 | 663 |
| src/lib/data/model/model-entities.ts | 874 | 863 |
| src/lib/data/model/model-search.ts | 291 | removed |
| src/lib/data/prose/markdown/note-names.ts | 186 | 196 |
| src/lib/data/shapes/catalog-files/options.ts | 167 | 172 |
| src/lib/data/shapes/config-save.ts | 116 | 126 |
| src/lib/data/snapshot/normalise.ts | 727 | 728 |
| src/lib/data/snapshot/place.ts | 25 | 40 |
| src/lib/data/snapshot/schema/lists.ts | 207 | 202 |
| src/lib/data/snapshot/schema/run.ts | 653 | 653 |
| src/lib/data/snapshot/schema/static.ts | 130 | 130 |
| src/lib/data/sources/collections.ts | 418 | 427 |
| src/lib/data/sources/config/catalog/options.ts | 875 | 876 |
| src/lib/data/sources/config/catalog/schemas/options.ts | 537 | 555 |
| src/lib/data/sources/config/catalog/value-rule.ts | 386 | 407 |
| src/lib/data/sources/config/catalog/value-words.ts | 152 | 154 |
| src/lib/data/sources/config/merge/hub-layer.ts | 536 | 547 |
| src/lib/data/sources/config/merge/merge.ts | 383 | 386 |
| src/lib/data/sources/config/merge/workspace-layer.ts | 360 | 375 |
| src/lib/data/sources/config/settings/files.ts | 707 | 709 |
| src/lib/data/sources/config/settings/folders.ts | 223 | 263 |
| src/lib/data/sources/config/settings/hub-rows.ts | 282 | 332 |
| src/lib/data/sources/config/settings/reader.ts | 288 | 301 |
| src/lib/data/sources/documents/templates.ts | 109 | 136 |
| src/lib/data/sources/records/hub.ts | 246 | 251 |
| src/lib/data/sources/records/manifests.ts | 610 | 663 |
| src/lib/data/sources/registries.ts | 212 | 212 |
| src/lib/server/content/audit/publications.ts | 166 | 167 |
| src/lib/server/content/audit/rules.ts | 410 | 423 |
| src/lib/server/content/audit/scan.ts | 87 | 87 |
| src/lib/server/content/audit/setting.ts | 254 | 276 |
| src/lib/server/content/audit/website/site.ts | 130 | 142 |
| src/lib/server/content/deck/read.ts | 115 | 137 |
| src/lib/server/content/docs.ts | 863 | 808 |
| src/lib/server/content/images.ts | 408 | 411 |
| src/lib/server/content/literature/browser.ts | 282 | 282 |
| src/lib/server/content/literature/handler.ts | 242 | 243 |
| src/lib/server/edit/records/record-undo.ts | 232 | 277 |
| src/lib/server/edit/records/records.ts | 833 | 830 |
| src/lib/server/edit/writes.ts | 811 | 827 |
| src/lib/server/edit/writes/config/config-checks.ts | 555 | 556 |
| src/lib/server/edit/writes/config/config-fit.ts | 581 | 600 |
| src/lib/server/edit/writes/config/config-place.ts | 376 | 388 |
| src/lib/server/edit/writes/config/config-sources.ts | 93 | 95 |
| src/lib/server/edit/writes/config/lists/folders.ts | 432 | 538 |
| src/lib/server/edit/writes/config/save/settings-save.ts | 399 | 427 |
| src/lib/server/edit/writes/subtasks.ts | 405 | 425 |
| src/lib/server/files/fs.ts | 619 | 644 |
| src/lib/server/files/fs/collections.ts | 180 | 181 |
| src/lib/server/files/fs/lsp-edit.ts | 176 | 176 |
| src/lib/server/files/fs/notes.ts | 373 | 389 |
| src/lib/server/files/fs/ops.ts | 817 | 818 |
| src/lib/server/files/fs/picker.ts | 269 | 272 |
| src/lib/server/files/open.ts | 449 | 461 |
| src/lib/server/files/project/make.ts | 453 | 494 |
| src/lib/server/files/roots.ts | 159 | 252 |
| src/lib/server/files/search/search.ts | 818 | 820 |
| src/lib/server/files/source/hub-settings.ts | 37 | 38 |
| src/lib/server/files/workspace/folders.ts | 292 | 274 |
| src/lib/server/files/workspace/follow.ts | 130 | 139 |
| src/lib/server/files/workspace/machine-file.ts | 64 | 71 |
| src/lib/server/files/workspace/open.ts | 266 | 323 |
| src/lib/server/files/workspace/paths.ts | 76 | 85 |
| src/lib/server/machine/apps/reach/private.ts | 67 | 69 |
| src/lib/server/machine/apps/routes/routes.ts | 252 | 259 |
| src/lib/server/machine/lsp/adapters/markdown/own/wiki.ts | 277 | 280 |
| src/lib/server/machine/lsp/adapters/markdown/places.ts | 163 | 166 |
| src/lib/server/machine/lsp/adapters/yaml/private-file.ts | 23 | 23 |
| src/lib/server/machine/lsp/held/held.ts | 873 | 873 |
| src/lib/server/machine/lsp/held/watch.ts | 339 | 338 |
| src/lib/server/machine/lsp/relay/relay-apps.ts | 353 | 353 |
| src/lib/server/machine/lsp/uris.ts | 401 | 402 |
| src/lib/server/machine/pty/start/chat.ts | 172 | 175 |
| src/lib/server/machine/runs/lint/writing/folder.ts | 235 | 235 |
| src/lib/server/machine/runs/schedules/task.ts | 222 | 222 |
| src/lib/server/machine/runs/website.ts | 262 | 262 |
| src/lib/server/root/context.ts | 879 | 879 |
| src/lib/server/root/process/apps-hosts.ts | 232 | 236 |
| src/lib/server/root/process/context/config-parse.ts | 94 | 95 |
| src/lib/server/root/process/context/findings.ts | 93 | 97 |
| src/lib/server/root/process/parent.ts | 171 | 174 |
| src/lib/server/root/process/server-context.ts | 237 | 241 |
| src/lib/server/root/watch/apps.ts | 511 | 515 |
| src/lib/server/root/watch/git.ts | 844 | 847 |
| src/lib/server/root/watch/portfolio/audit-publish.ts | 120 | 124 |
| src/lib/server/root/watch/portfolio/payload.ts | 115 | 119 |
| src/lib/server/root/watch/portfolio/portfolio.ts | 865 | 877 |
| src/lib/server/root/watch/repos/git-start.ts | 167 | 167 |
| src/lib/shell/Workbench.svelte | 487 | 487 |
| src/lib/shell/status/RepoItems.svelte | 296 | 300 |
| src/lib/state/boards/structure/note-graph.ts | 81 | 86 |
| src/lib/state/client/context.ts | 880 | 879 |
| src/lib/state/client/selectors.svelte.ts | 865 | 867 |
| src/lib/state/forms/schema.ts | 673 | 673 |
| src/lib/state/life/note-hooks.ts | 104 | 107 |
| src/lib/state/life/present.svelte.ts | 848 | 843 |
| src/lib/state/sessions/changes.svelte.ts | 244 | 251 |
| src/lib/state/sessions/source/website.svelte.ts | 237 | 241 |
| src/lib/state/sessions/source/write-files.ts | 303 | 307 |
| src/lib/state/sessions/view-source.ts | 93 | 108 |
| src/lib/state/shared/page/hubs.ts | 136 | 136 |
| src/lib/state/shared/words/appearance.ts | 734 | 735 |
| src/lib/state/sources/clone/clone-after.svelte.ts | 153 | 153 |
| src/lib/state/sources/explorer/acts/folders.ts | 113 | 136 |
| src/lib/state/sources/explorer/notes/note-index.ts | 172 | 194 |
| src/lib/state/sources/explorer/notes/note-press.ts | 111 | 114 |
| src/lib/state/sources/explorer/notes/note-tree.ts | 247 | 250 |
| src/lib/state/sources/explorer/view/owned.ts | 132 | 134 |
| src/lib/state/sources/explorer/view/place.ts | 330 | 335 |
| src/lib/state/sources/fs-transport.ts | 590 | 607 |
| src/lib/state/sources/fs.svelte.ts | 803 | 838 |
| src/lib/state/sources/fs.ts | 66 | 66 |
| src/lib/state/system/apps/commands.ts | 57 | 67 |
| src/lib/state/system/config/config-files.ts | 130 | 131 |
| src/lib/state/system/config/editors/fields.ts | 810 | 833 |
| src/lib/state/system/config/editors/offers.ts | 179 | 191 |
| src/lib/state/system/config/editors/sources.ts | 227 | 242 |
| src/lib/state/system/config/messages.ts | 88 | 91 |
| src/lib/state/system/config/other-rows/entry-folder-rows.ts | 96 | 134 |
| src/lib/state/system/config/scopes/changes.ts | 191 | 199 |
| src/lib/state/system/config/scopes/scope.ts | 177 | 180 |
| src/lib/state/system/docs.svelte.ts | 416 | 423 |
| src/lib/state/system/machine/lsp/edits.ts | 520 | 534 |
| src/lib/state/system/machine/refactor/note-link-plan.ts | 226 | 230 |
| src/lib/state/workbench/layout/saved/docs.ts | 70 | 72 |
| src/lib/state/workbench/navigation/arrangement.ts | 231 | 232 |
| src/lib/state/workbench/navigation/catalogue.ts | 383 | 401 |
| src/lib/state/workbench/navigation/pages.ts | 815 | 816 |
| src/lib/state/workbench/navigation/status.ts | 688 | 724 |
| src/lib/state/workbench/ui.svelte.ts | 655 | 661 |
| src/lib/ui/forms/Prompt.svelte | 268 | 269 |
| src/lib/ui/forms/prompt.ts | 103 | 105 |
| src/lib/views/academic/present/acts/filter.svelte.ts | 199 | 199 |
| src/lib/views/boards/collection/Collection.svelte | 484 | 484 |
| src/lib/views/boards/deposits/deposit-show.svelte.ts | 216 | 216 |
| src/lib/views/boards/entry/Entry.svelte | 370 | 372 |
| src/lib/views/boards/entry/EntryFolder.svelte | 129 | 132 |
| src/lib/views/boards/focus/Focus.svelte | 472 | 472 |
| src/lib/views/boards/focus/rows.ts | 469 | 469 |
| src/lib/views/boards/person/Person.svelte | 287 | 287 |
| src/lib/views/boards/projects/Projects.svelte | 444 | 444 |
| src/lib/views/feeds/leads/Leads.svelte | 319 | 319 |
| src/lib/views/feeds/linkedin/Linkedin.svelte | 361 | 359 |
| src/lib/views/feeds/post/Post.svelte | 109 | 111 |
| src/lib/views/feeds/radar/Radar.svelte | 234 | 234 |
| src/lib/views/sessions/session-list/Customizations.svelte | 328 | 328 |
| src/lib/views/sessions/session-list/list-rows.svelte.ts | 134 | 134 |
| src/lib/views/sessions/terminal/start/Composer.svelte | 490 | 490 |
| src/lib/views/shared/card/RootChip.svelte | 52 | 52 |
| src/lib/views/shared/card/card.ts | 302 | 302 |
| src/lib/views/shared/card/feed/PostCard.svelte | 142 | 143 |
| src/lib/views/shared/card/feed/RadarCard.svelte | 448 | 445 |
| src/lib/views/shared/card/feed/lead-apply.ts | 90 | 90 |
| src/lib/views/shared/card/feed/post-card.ts | 39 | 54 |
| src/lib/views/shared/card/project/ProjectCard.svelte | 490 | 490 |
| src/lib/views/shared/changes/groups/owner-index.svelte.ts | 57 | 58 |
| src/lib/views/shared/changes/groups/owner-input.ts | 87 | 110 |
| src/lib/views/shared/explorer/control/note-actions.ts | 112 | 117 |
| src/lib/views/shared/explorer/tree/Tree.svelte | 506 | 507 |
| src/lib/views/shared/explorer/tree/control/making.svelte.ts | 396 | 442 |
| src/lib/views/shared/explorer/tree/make/MakeDialog.svelte | 118 | 165 |
| src/lib/views/shared/explorer/tree/make/make-words.ts | 58 | 60 |
| src/lib/views/shared/forms/dated/RecordPick.svelte | 226 | 226 |
| src/lib/views/shared/forms/entry/card/EntryCard.svelte | 372 | 396 |
| src/lib/views/shared/forms/entry/edit/page-file.ts | 97 | 100 |
| src/lib/views/shared/forms/entry/entry-actions.ts | 358 | 372 |
| src/lib/views/shared/forms/entry/entry-add.ts | 531 | 532 |
| src/lib/views/shared/forms/entry/entry-folder.ts | 124 | 150 |
| src/lib/views/shared/forms/registry/registry-file.svelte.ts | 110 | 110 |
| src/lib/views/shared/prose/Markdown.svelte | 421 | 420 |
| src/lib/views/shared/prose/RenderedMarkdown.svelte | 193 | 191 |
| src/lib/views/shared/prose/doc-link.ts | 118 | 121 |
| src/lib/views/shared/sessions/place-names.ts | 62 | 66 |
| src/lib/views/sources/doc/Doc.svelte | 313 | 322 |
| src/lib/views/sources/files/sections/Backlinks.svelte | 128 | 128 |
| src/lib/views/sources/files/sections/notes-section.svelte.ts | 276 | 284 |
| src/lib/views/sources/notes-graph/NotesGraph.svelte | 116 | 116 |
| src/lib/views/sources/source/Editor.svelte | 394 | 394 |
| src/lib/views/structure/map/Map.svelte | 288 | 288 |
| src/lib/views/system/findings/Findings.svelte | 296 | 299 |
| src/lib/views/system/history/History.svelte | 490 | 492 |
| src/lib/views/system/workbench/Catalogue.svelte | 417 | 417 |
| src/lib/views/system/workbench/Settings.svelte | 498 | 510 |
| src/lib/views/system/workbench/editors/FieldControl.svelte | 519 | 520 |
| src/lib/views/system/workbench/editors/InlineItems.svelte | 134 | 154 |
| src/lib/views/system/workbench/settings/Control.svelte | 165 | 181 |
| src/lib/views/system/workbench/settings/other-rows/NewEntryRows.svelte | 133 | 190 |
| src/lib/views/system/workbench/settings/scopes/WorkspaceRows.svelte | 132 | 306 |
| src/lib/views/system/workbench/settings/scopes/files.ts | 118 | 139 |
| src/lib/views/system/workbench/settings/scopes/lists.svelte.ts | 83 | 88 |
| src/lib/views/system/workbench/settings/scopes/scopes.svelte.ts | 506 | 529 |
| src/routes/+page.svelte | 371 | 374 |
| src/routes/api/(docs)/deck/+server.ts | 40 | 39 |
| src/routes/api/(docs)/docs/+server.ts | 26 | 27 |
| src/routes/api/(files)/fs/+server.ts | 70 | 70 |
| src/routes/api/(files)/open/+server.ts | 26 | 27 |
| src/routes/api/(files)/ops/+server.ts | 50 | 55 |
| src/routes/api/(files)/search/+server.ts | 32 | 37 |
| src/routes/api/(machine)/lint/+server.ts | 32 | 33 |
| src/routes/api/(machine)/schedules/+server.ts | 36 | 35 |
| tests/checks/config/config-folder.test.ts | 754 | 756 |
| tests/checks/config/config.test.ts | 717 | 717 |
| tests/checks/config/integrity.test.ts | 370 | 370 |
| tests/data/helpers/hub-names.test.ts | 387 | 389 |
| tests/data/hubs/hub-folders.test.ts | 284 | 335 |
| tests/data/hubs/hub-portfolio.test.ts | 549 | 553 |
| tests/data/hubs/hubs-fixture.ts | 134 | 132 |
| tests/data/hubs/workspace-findings.test.ts | 48 | 48 |
| tests/data/real-hub.probe.ts | 158 | 158 |
| tests/data/sources/config/catalog/options-schema.test.ts | 368 | 368 |
| tests/data/sources/config/settings/new-entry-folders.test.ts | 173 | 169 |
| tests/data/sources/config/settings/settings.test.ts | 794 | 794 |
| tests/data/sources/manifests/hub-files.test.ts | 112 | 113 |
| tests/data/sources/manifests/manifests.test.ts | 879 | 831 |
| tests/fixtures/hubs/deck-hub.ts | 420 | 418 |
| tests/fixtures/hubs/demo/.oculus/config.yml | 42 | 42 |
| tests/fixtures/hubs/hub-build.ts | 42 | 51 |
| tests/fixtures/hubs/website-hub.ts | 632 | 632 |
| tests/fixtures/hubs/workspace.ts | 148 | 201 |
| tests/fixtures/hubs/zenodo-world.ts | 324 | 325 |
| tests/routes/apps/app-fs.test.ts | 359 | 359 |
| tests/routes/apps/app-private.test.ts | 259 | 259 |
| tests/routes/docs/audit-fixture.ts | 92 | 93 |
| tests/routes/docs/audit.test.ts | 841 | 849 |
| tests/routes/docs/deck.test.ts | 205 | 206 |
| tests/routes/docs/docs.test.ts | 183 | 184 |
| tests/routes/docs/wallpaper.test.ts | 128 | 168 |
| tests/routes/edit/roots.test.ts | 228 | 229 |
| tests/routes/edit/undo/config-save.test.ts | 262 | 363 |
| tests/routes/edit/write-fixture.ts | 654 | 669 |
| tests/routes/files/fs.test.ts | 147 | 153 |
| tests/routes/files/source.test.ts | 542 | 542 |
| tests/routes/hubs/hub-routing.test.ts | 240 | 244 |
| tests/routes/hubs/hub-secrets.test.ts | 348 | 355 |
| tests/routes/hubs/make.test.ts | 760 | 853 |
| tests/routes/hubs/record-folders.test.ts | 552 | 594 |
| tests/routes/replace/lsp-edit.test.ts | 314 | 314 |
| tests/routes/replace/replace-fixture.ts | 176 | 176 |
| tests/routes/sessions/latex.test.ts | 123 | 123 |
| tests/routes/sessions/website.test.ts | 506 | 507 |
| tests/server/edit/config-key.test.ts | 701 | 708 |
| tests/server/edit/config-value.test.ts | 528 | 555 |
| tests/server/edit/writes-fixture.ts | 221 | 222 |
| tests/server/files/notes.test.ts | 124 | 129 |
| tests/server/files/search.test.ts | 138 | 140 |
| tests/server/files/workspace/per-oculus.test.ts | 51 | 93 |
| tests/server/git/deposit/deposit-compare.test.ts | 269 | 270 |
| tests/server/machine/apps/tools/workspace.test.ts | 634 | 634 |
| tests/server/machine/hpc/submit-world.ts | 132 | 132 |
| tests/server/machine/lsp/adapters/markdown-created.test.ts | 294 | 297 |
| tests/server/machine/lsp/adapters/markdown-requests.test.ts | 426 | 426 |
| tests/server/machine/runs/schedules/schedules-fixture.ts | 201 | 201 |
| tests/server/root/context-fixture.ts | 270 | 272 |
| tests/server/root/process/config-cache.test.ts | 349 | 369 |
| tests/server/root/watch/website-watch.test.ts | 148 | 148 |
| tests/shell/commands/clone-ask.test.ts | 107 | 111 |
| tests/state/boards/board/board-rules.test.ts | 820 | 821 |
| tests/state/client/held-unsaved.test.ts | 562 | 576 |
| tests/state/forms/choices.test.ts | 216 | 228 |
| tests/state/sessions/changes-file.test.ts | 49 | 74 |
| tests/state/sessions/served-roots.client.test.ts | 211 | 212 |
| tests/state/sessions/source/website-store.test.ts | 151 | 155 |
| tests/state/sources/clone-after.test.ts | 234 | 238 |
| tests/state/sources/folder-owner.test.ts | 86 | 108 |
| tests/state/sources/notes-folder.test.ts | 73 | 75 |
| tests/state/system/apps/commands.test.ts | 97 | 104 |
| tests/state/system/config/sparse-card.test.ts | 718 | 711 |
| tests/state/system/lsp/edits.test.ts | 377 | 377 |
| tests/state/system/settings/fixture.ts | 109 | 123 |
| tests/state/system/settings/hub-scope.test.ts | 285 | 279 |
| tests/state/system/settings/machine-section.test.ts | 150 | 143 |
| tests/state/system/settings/row-writer.test.ts | 285 | 300 |
| tests/state/system/settings/theme-groups.test.ts | 465 | 463 |
| tests/state/workbench/navigation/pages.test.ts | 240 | 240 |
| tests/views/shared/forms/entry-add.test.ts | 591 | 621 |
| tests/views/shared/forms/new-project-add.test.ts | 263 | 265 |
| tests/views/shared/prose/doc-link.test.ts | 134 | 135 |
| tests/views/sources/bar-actions.test.ts | 96 | 98 |
| tests/views/system/workbench/scopes.client.test.ts | 672 | 678 |
| tests/views/system/workbench/workbench-fixture.ts | 86 | 85 |
| utils/shots/hub.mjs | 363 | 366 |
| config/schemas/collections/registries/hubs.yml | new | 10 |
| src/lib/data/helpers/keys/place-keys.ts | new | 199 |
| src/lib/data/helpers/keys/setting-place.ts | new | 184 |
| src/lib/data/model/files/model-notes.ts | new | 43 |
| src/lib/data/model/files/model-search.ts | new | 291 |
| src/lib/data/sources/documents/doc-list.ts | new | 138 |
| src/lib/data/sources/records/hub-list.ts | new | 111 |
| src/lib/server/edit/records/hub-delete.ts | new | 61 |
| src/lib/server/edit/writes/config/lists/folder-roots.ts | new | 115 |
| src/lib/state/boards/collection/hub-card.ts | new | 141 |
| src/lib/state/system/config/editors/place-choose.ts | new | 36 |
| src/lib/state/system/config/editors/place.ts | new | 154 |
| src/lib/views/shared/forms/entry/card/HubLines.svelte | new | 225 |
| src/lib/views/shared/forms/entry/card/HubMark.svelte | new | 58 |
| src/lib/views/shared/forms/entry/card/hub-read.ts | new | 31 |
| src/lib/views/system/workbench/editors/PlaceControl.svelte | new | 187 |
| tests/data/sources/manifests/walk-fixture.ts | new | 70 |
| tests/fixtures/hubs/demo/.oculus/project.yml | new | 3 |

## Data change (item 10)

No file of the research hub, of ordo or of `~/.oculus/` was written. Each line below says what a file must become at landing for the new reader to read the hub with no new finding, and names the rule of the brief it follows. A saved id or path left in the old form after the change is shown as unknown; no code reads the old form.

1. Move `~/workspace/research-hub/.oculus/` whole to `~/workspace/research-hub/hubs/main/.oculus/` (item 10, 920 decision 6): `apps`, `bookmarks.yml`, `config.yml`, `data`, `local.yml` (untracked, moves with the folder), `memories`, `notes`, `tasks`, `wallpaper` and `workspaces`, the round brief's `ls`. Nothing stays behind.
2. Write `~/workspace/research-hub/hubs/main/project.yml` as `collection: hubs`, `id: main`, `title: Research hub` (item 1, item 6, item 10). This is the top `project.yml` that Make Folder a Hub writes.
3. The workspace file, now `hubs/main/.oculus/workspaces/research-hub.yml`:
   - `primary: research-hub` becomes `primary: main` (item 3);
   - `folders:` stays `- { name: research-hub, path: ~/workspace/research-hub, ... }` (item 8);
   - under `settings:`, `status_bar.repository: /Users/axelfaes/workspace/research-hub` becomes `status_bar.repository: { root: research-hub, path: "" }` (item 7, 922).
4. In `hubs/main/.oculus/config.yml` (item 7):
   - `portfolio_deck: deck` becomes `portfolio_deck: { root: research-hub, path: deck }`;
   - `website.folder: side-projects/theaxec.github.io` becomes `{ root: research-hub, path: side-projects/theaxec.github.io }`;
   - `linkedin_dir` becomes `{ root: research-hub, path: side-projects/theaxec.github.io/_linkedin }`;
   - each `docs:` entry's `path: <p>` becomes `path: { root: research-hub, path: <p> }`;
   - each `folders:` item of `audit.required_sections` and `audit.stage_folders` is written `{ root: research-hub, path: <p> }`;
   - the `new_entry_folders` places already name `root: research-hub` and stay;
   - `wallpaper.image: research-hub/ss_7f42....jpg` becomes `main/ss_7f42....jpg`;
   - any other place key the file sets is written `{ root: research-hub, path: <its path> }`, with `hubs/main/` in front when it points into the moved `.oculus/`;
   - the keys it leaves to oculus's defaults resolve under the hub's own folder, now `hubs/main`.
5. `~/workspace/research-hub/.gitignore`: `/.oculus/local.yml` becomes `/hubs/main/.oculus/local.yml` (item 10).
6. Every tracked file of the research hub and of ordo that names a path into the hub's own `.oculus/` takes `hubs/main/` in front of it (item 10). A project's own `.oculus/project.yml` is another file and stays.
7. In the five `~/.oculus/*.json` files that hold record ids, every `research-hub:<key>` becomes `main:<key>` (item 2, item 10).
8. Paths into the hub's `.oculus/`:
   - in `layouts.json`, `workspace.json` and `layout-writes.json`, the saved layout's key and the workspace file's path `.../research-hub/.oculus/workspaces/research-hub.yml` become `.../research-hub/hubs/main/.oculus/workspaces/research-hub.yml`;
   - in `approvals.json`, `.../research-hub/.oculus/apps/<app>` becomes `.../research-hub/hubs/main/.oculus/apps/<app>` (item 10).
9. The saved arrangements' documents: a tab state `{ id: "<path>", path: "<path>", label }` becomes `{ id: "research-hub/<path>", path: "<path>", label, root: "research-hub" }`, and a page's `docs:` record `"<path>"` becomes `"research-hub/<path>"` (item 7, item 10).
10. A `hub: research-hub` in a schedule row or a record's `project.yml` becomes `hub: main` (item 2, item 3).
11. A bookmark in `bookmarks.yml` whose `path` points into the hub's `.oculus/` takes `hubs/main/` in front of its path; its `root` stays `research-hub` (item 7, item 10).

## Doc text (item 13)

`docs/HELP.md`, `docs/data-map.md` and `guarded.md` were not written. Each line the change makes false, with the line it should read.

### docs/HELP.md

- 90: "4. the hub's repository." becomes "4. the repository holding the primary hub's folder."
- 206: the sentence on Make Folder a Hub... becomes "Make Folder a Hub... asks for the hub's key, the folder's name to start with, and refuses a key that is empty, holds `/` or `:`, or is another hub's key; it writes the hub's record `project.yml` at the folder's top (`collection: hubs`, the key as `id:` and `title:`) beside the files ticked, and writes nothing when a file it would write is there already, naming that file. On a folder that holds `.oculus/config.yml` and no hub record it writes the record alone. It is offered inside a hub's folder, and not on a folder that is a hub already."
- 227: "A project or entry of another hub carries that hub's name." becomes "A project or entry of another hub carries that hub's key."
- 511: add after the scope list: "- In the Workspace scope, each folder's row shows its name and its path; its edit button opens the boxes for both, with Choose... in the desktop app; a path that does not exist, is a file, or is another folder's path is refused under the row. Renaming a folder renames every place that names it in the hubs' settings and the workspace file's settings, in the same Save. The primary is picked among the hubs by key."
- After 517: "- A place, a setting that names a folder or a file, is a workspace folder picked from a list and a path inside it typed beside it, with Choose... in the desktop app, in a setting's row and in a field of a list or family card alike; a pick outside every folder of the workspace is refused under the row."

### docs/data-map.md

- 13: "A folder that holds `.oculus/config.yml` is a hub." becomes "A folder is a hub when its `project.yml` (or `.oculus/project.yml`) says `collection: hubs`; the record's `id:` is the hub's key, which names it everywhere, and the hub's settings are `.oculus/config.yml` in that folder."
- 19: add a row above it: "| `project.yml` | the hub's record: `collection: hubs`, its key as `id:`, its `title:` | |"
- 57: "Make Folder a Hub... writes `.oculus/config.yml`, ..." becomes "Make Folder a Hub... writes the hub's record `project.yml` with the key you give it, `.oculus/config.yml`, the hub files you tick and the data files of the collections you tick."
- 67, 76, 77, 79, 80, 81, 84, 85, 86, 88, 144: each comment ends with ", a place: `{ root: <workspace folder>, path: <path inside it> }`"; 68 (`collections`) "each a key, a file and ..." becomes "each a key, a file (a place) and ..."; 138 and 139 add "; their `folders` are places".
- 82: "secrets_dir: # the folder of the hub that holds its secrets, relative to the hub" becomes "# the folder that holds the hub's secrets, a place `{ root, path }`"; 83 likewise for `notes_dir`.
- 87: "wallpaper.image: # the wallpaper shown: <hub>/<file>, or random" becomes "# the wallpaper shown: <hub key>/<file>, or random".
- After 189: "A place a hub writes names its workspace folder: `{ root: <folder>, path: <path> }`. A place with no `root`, a `root` the workspace does not list, or a path that is absolute or climbs out with `..` is a finding on the key and is not used, and oculus's value is read. Only oculus's own defaults write a place with no `root`, meaning the hub's own folder."
- 203: "a path among them resolves against the folder of that hub" becomes "a place among them resolves under the workspace folder it names".
- 205-209 are removed: `bookmarks`, `schedules` and `apps_dir` are places like the others.
- 247-248: "  - { name: research-hub, path: ~/workspace/research-hub, repository_scan_depth: 2 }" and "primary: main # the key of the hub whose settings, records and state are the workspace's own".
- After 253: "A `primary:` that is no hub's key is a finding, "primary names {0}, which is no hub's key; the workspace has no primary"."
- 292: "`key` and `file`: the collection's key, and its file relative to the hub." becomes "`key` and `file`: the collection's key, and its file, a place `{ root, path }`. The entry of the `hubs` collection names no file: every hub is a record of it, read from its folder."
- 308-325: add the row of `hubs` (registry `hubs`, no default file, one entry per hub, primary key `id`, view Hubs).
- 398: add "A folder holding `.oculus/config.yml` and no hubs record is a finding on that file and no hub. Two hubs records of one key: the later in the walk's order is a finding and no hub. A hub key that is empty or holds `/` or `:` is a finding and no hub. Deleting a hub's record takes the workspace's `primary:` line with it when the line names the hub."
- 526: "Every folder of the workspace that holds `.oculus/config.yml` is a hub" becomes "Every folder at any depth in the workspace's folders whose record says `collection: hubs` is a hub".
- 529: "`<hub name>:<key>`" becomes "`<hub key>:<key>`".
- 532-534: "In a hub's git `info/exclude` ... listing the repositories below the hub" becomes "In the git `info/exclude` of the repository that holds a hub's folder, ..., listing the repositories nested in that repository, walked from its top"; the heading becomes "Repositories below a hub's repository".

### guarded.md entries whose tests the step changes, with the titles they should have

- G74 (`tests/state/workbench/navigation/pages.test.ts`, describe 'the file a tab names'): the rows become 'an engine tab with oculus inside the primary hub', 'an engine tab with oculus inside another folder of the workspace', 'an engine tab with oculus in no folder of the workspace', 'a document tab naming no folder, a document of the folder holding the primary hub', 'a document tab that names its workspace folder' and 'a document tab naming no folder with no primary hub'. "a link of a hub document" becomes "a link of a document of a workspace folder".
- G32 (`tests/data/sources/manifests/manifests.test.ts`): the row "a hub's own .oculus/project.yml as no project, with the projects below it read" becomes "a hub's own .oculus/project.yml as its hubs record and no project, with the projects below it read".
- G13 (`tests/data/hubs/hub-folders.test.ts`, every row):
  - 'a primary that names a folder with no .oculus/config.yml as a finding and no primary' becomes 'a primary that names a folder that holds no hub as a finding and no primary';
  - 'a primary that names a hub folder as the primary, with no finding' becomes "a primary that names a hub's key as the primary, whatever the folder's name, with no finding";
  - 'marks a folder that holds .oculus/config.yml as a hub and no other, a .oculus/config folder included' becomes 'marks a folder that holds a hubs record as a hub and no other, a .oculus/config folder included';
  - the base row 'a primary that names no folder as a finding and no primary, the folders served' is unchanged;
  - in `tests/server/files/workspace/per-oculus.test.ts`, 'takes each of the three keys the hub names, relative, under home or absolute' becomes 'takes each of the three keys the hub names, each a workspace folder and a path inside it', and 'has no place for a relative path with no primary hub' becomes "has no place for oculus's defaults with no primary hub".
- G8 and G9 (`tests/server/edit/config-key.test.ts`, describe 'a write that names a hub'):
  - 'lab whose settings file is gone, refused, and no file is made' becomes 'lab whose settings file is gone, its hubs record kept: the file is made';
  - "Edit in a file with lab named: lab's value in force copied into lab's file" becomes "a copy with lab named: the place of lab's own folder written into lab's file";
  - in G8 (`tests/routes/edit/undo/config-save.test.ts`), the row "a new name, the primary kept as the hub's key" is new.
- G134 (`tests/views/shared/forms/entry-add.test.ts`): "... the hub's own folder named by no root (G134)" becomes "... the hub's own folder named by the workspace folder holding it (G134)".
- G2 (`tests/routes/hubs/make.test.ts`, describe 'what a folder offers'): 'a hub, a folder holding .oculus/config.yml, offers neither' and 'a folder inside a hub offers a project only' become 'a hub, a folder holding its hubs record, offers neither' and 'a folder inside a hub, one with its settings file, offers both'.

New tests, each needing an entry (proposed):

- Under G13:
  - in `tests/data/hubs/hub-folders.test.ts`, 'finds a hub at any depth inside a workspace folder, by its key and its path there', "a primary that names a hub's folder and no hub's key as a finding and no primary, the folders served", 'a folder holding .oculus/config.yml and no hubs record as a finding, the folder no hub', 'a second hubs record of a key as a finding, the second folder no hub' and 'a hubs record whose key holds a colon as a finding, the folder no hub';
  - in `per-oculus.test.ts`, "reads oculus's default, with a finding, for a value with no root, under home or absolute" and 'has no place for a root no folder of the workspace holds';
  - in `wallpaper.test.ts`, describe "a hub's wallpaper_dir", every row;
  - in `manifests.test.ts`, "a hub's folder whose repository's origin is a hub project's repository url, as the hubs record beside that project".
- Under G9:
  - in `tests/routes/hubs/make.test.ts`, "refuses a hub make whose key is empty, holds / or :, or is another hub's key, saying why, and writes nothing" and 'makes a folder that holds .oculus/config.yml a hub by its hubs record alone, the settings file left as it is';
  - in `tests/routes/edit/undo/config-save.test.ts`, "renames every place naming the folder in the hub's settings and the workspace file's, and the undo puts them back" and describe "a folder's path set in the Workspace scope";
  - in `tests/routes/hubs/record-folders.test.ts`, describe "Delete of a hub's record (G9)", both rows.
- Under the entry of Detach Folder (G8 and G9): `tests/state/sources/folder-owner.test.ts`, "names no record for the folder of a hub's record, which is always its folder".
- Under G117, or the entry the orchestrator names: `tests/state/system/apps/commands.test.ts`, 'presses the command of a primary hub that lies in a folder of its workspace folder'.
- No entry names `tests/state/sessions/changes-file.test.ts`: its new row 'a file of a primary hub that lies in a folder of its workspace folder' and its test "names a file of the workspace folder outside the primary hub it holds by the folder's name and its path, and one inside the hub by its path in the hub" need an entry, or a place under the History view's entry.
- `bookmarksFile` (`src/lib/data/snapshot/schema/run.ts`), a hub that writes `bookmarks` as a place: no test exists, since no entry names the bookmarks schema. An entry, and with it a test, is proposed.

### Each new or changed test's failing line on the unchanged tree

From the base copy's run (`--reporter=json`, `failureMessages[0]`'s first line, scratch paths shortened), verbatim:

```
passed 164 failed 70 total 234
- hub-folders.test.ts | the folders of a workspace file reads 'a primary that names a hub\'s folder <horizontal ellipsis>' | AssertionError: expected [] to deeply equal [ [ 'primary', <horizontal ellipsis>(1) ] ]
- hub-folders.test.ts | the folders of a workspace file reads 'a primary that names a folder that ho<horizontal ellipsis>' | AssertionError: expected [ [ 'primary', <horizontal ellipsis>(1) ] ] to deeply equal [ [ 'primary', <horizontal ellipsis>(1) ] ]
- hub-folders.test.ts | the folders of a workspace file reads 'a primary that names a hub\'s key as <horizontal ellipsis>' | AssertionError: expected [ [ 'primary', <horizontal ellipsis>(1) ] ] to deeply equal []
- hub-folders.test.ts | the folders of a workspace file reads 'a folder holding .oculus/config.yml a<horizontal ellipsis>' | AssertionError: expected [] to deeply equal [ [ '', <horizontal ellipsis>(1) ] ]
- hub-folders.test.ts | the folders of a workspace file reads 'a second hubs record of a key as a fi<horizontal ellipsis>' | AssertionError: expected [] to deeply equal [ [ 'id', <horizontal ellipsis>(1) ] ]
- hub-folders.test.ts | the folders of a workspace file reads 'a hubs record whose key holds a colon<horizontal ellipsis>' | AssertionError: expected [] to deeply equal [ [ 'id', <horizontal ellipsis>(1) ] ]
- hub-folders.test.ts | the folders of a workspace file marks a folder that holds a hubs record as a hub and no other, a .oculus/config folder included | AssertionError: expected [ [ 'hub', [] ], <horizontal ellipsis>(3) ] to deeply equal [ [ 'hub', [ '' ] ], <horizontal ellipsis>(3) ]
- hub-folders.test.ts | the folders of a workspace file finds a hub at any depth inside a workspace folder, by its key and its path there | AssertionError: expected [] to deeply equal [ [ 'main', <horizontal ellipsis>(3) ] ]
- wallpaper.test.ts | a hub's wallpaper_dir is the folder its place names, under the workspace folder of its root | AssertionError: expected '/tmp/oculus-wall-hub/.oculus/wallpaper' to be '/tmp/oculus-wall-shared/walls' // Object.is equality
- wallpaper.test.ts | a hub's wallpaper_dir is the standard folder in the hub for a root no folder of the workspace holds, where the root the workspace holds is r | AssertionError: expected '/tmp/oculus-wall-hub/.oculus/wallpaper' to be '/tmp/oculus-wall-shared/walls' // Object.is equality
- wallpaper.test.ts | a hub's wallpaper_dir is the standard folder in the hub for a path that leaves its folder, where the path inside it is read | AssertionError: expected '/tmp/oculus-wall-hub/.oculus/wallpaper' to be '/tmp/oculus-wall-shared/outside' // Object.is equality
- wallpaper.test.ts | a hub's wallpaper_dir is the standard folder in the hub for a text other than the default, where the place of that path in the hub is read | AssertionError: expected '/tmp/oculus-wall-hub/walls' to be '/tmp/oculus-wall-hub/.oculus/wallpaper' // Object.is equality
- wallpaper.test.ts | a hub's wallpaper_dir gives the finding of a root no folder of the workspace holds on its file | AssertionError: expected [ { file: undefined, <horizontal ellipsis>(2) } ] to deeply equal [ { file: 'sources.yml', <horizontal ellipsis>(2) } ]
- make.test.ts | what a folder offers 'a folder holding .oculus/config.yml a<horizontal ellipsis>' | AssertionError: expected { hub: false, project: false } to deeply equal { hub: true, project: true }
- make.test.ts | what a folder offers 'a folder inside a hub, one with its s<horizontal ellipsis>' | AssertionError: expected { hub: false, project: true } to deeply equal { hub: true, project: true }
- make.test.ts | a make makes a hub of two collections: its project.yml, .oculus/config.yml listing them and their two data files, recorded as one create of  | AssertionError: expected { status: 200, <horizontal ellipsis>(1) } to deeply equal { status: 200, <horizontal ellipsis>(1) }
- make.test.ts | a make makes a hub with the projects file, its rows under entries:, the list every collection file is read from | AssertionError: expected { status: 200, <horizontal ellipsis>(1) } to deeply equal { status: 200, <horizontal ellipsis>(1) }
- make.test.ts | a make refuses a hub make whose key is empty, holds / or :, or is another hub's key, saying why, and writes nothing | AssertionError: expected { key: '  ', <horizontal ellipsis>(1) } to deeply equal { key: '  ', <horizontal ellipsis>(1) }
- make.test.ts | a make makes a folder that holds .oculus/config.yml a hub by its hubs record alone, the settings file left as it is | AssertionError: expected { status: 409, <horizontal ellipsis>(1) } to deeply equal { status: 200, <horizontal ellipsis>(1) }
- make.test.ts | the hub files, a git repository and the repository configuration makes a hub with every hub file ticked: project.yml, config.yml, local.yml  | AssertionError: expected { status: 200, <horizontal ellipsis>(1) } to deeply equal { status: 200, <horizontal ellipsis>(1) }
- make.test.ts | the hub files, a git repository and the repository configuration writes neither local.yml nor its .gitignore when local.yml is unticked | AssertionError: expected { status: 200, <horizontal ellipsis>(1) } to deeply equal { status: 200, <horizontal ellipsis>(1) }
- make.test.ts | what the Files view holds of a folder before its menu opens carries the marks of each folder in its listing and of each folder of the worksp | AssertionError: expected [ [ 'a', undefined ], <horizontal ellipsis>(4) ] to deeply equal [ [ 'a', undefined ], <horizontal ellipsis>(4) ]
- record-folders.test.ts | Add with the box "Give it a folder" (G134) with the box ticked makes the folder, its project.yml and README, and no row | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { ok: true, id: 'hub:new-idea', <horizontal ellipsis>(1) }
- record-folders.test.ts | Add with the box "Give it a folder" (G134) refuses the new project when its README cannot be written, and takes its project.yml and folder a | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Add with the box "Give it a folder" (G134) takes a new entry in a folder back: both files to the Trash and the folder made gone | AssertionError: expected null to be 'collection: funding\nid: grant\ntitle<horizontal ellipsis>' // Object.is equality
- record-folders.test.ts | Add with the box "Give it a folder" (G134) refuses 'a folder that is already there' and writes nothing | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Make Folder for Entry (G8, G9) moves the row into the folder at the place followed by its key, its fields byte-equal | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { Object (ok, id, ...) }
- record-folders.test.ts | Make Folder for Entry (G8, G9) takes the make back: the row back byte for byte and the folder gone, then again | TypeError: Cannot read properties of undefined (reading 'at')
- record-folders.test.ts | Make Folder for Entry (G8, G9) refuses 'a folder that is already there' and leaves the row | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Make Folder for Entry (G8, G9) writes Make Folder a Project's id from the row's id | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { ok: true, refused: [] }
- record-folders.test.ts | Attach Folder to Entry... (G8, G9) gives the row a folder that is there and holds no record | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { ok: true, refused: [] }
- record-folders.test.ts | Attach Folder to Entry... (G8, G9) refuses 'a folder a record owns' | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Attach Folder to Entry... (G8, G9) refuses 'a folder that holds the folder of a r<horizontal ellipsis>' | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Attach Folder to Entry... (G8, G9) refuses 'a hub\'s folder' | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Attach Folder to Entry... (G8, G9) refuses 'a folder that is not there' | AssertionError: expected { ok: true, changed: [], <horizontal ellipsis>(1) } to match object { refused: [ { <horizontal ellipsis>(2) } ] }
- record-folders.test.ts | Detach Folder (G8, G9) puts the entry back into the funding file and sends its project.yml to the Trash | Error: ENOENT: no such file or directory, open '/tmp/oculus-route-X/funding/ecf/notes.md'
- record-folders.test.ts | Detach Folder (G8, G9) refuses a project.yml holding repository:, naming the field, and leaves both files | Error: ENOENT: no such file or directory, open '/tmp/oculus-route-X/funding/ecf/project.yml'
- record-folders.test.ts | Detach Folder (G8, G9) refuses a key the funding file holds already | AssertionError: expected { error: 'no entry ecf in funding' } to match object { refused: [ { field: 'key', <horizontal ellipsis>(1) } ] }
- record-folders.test.ts | Detach Folder (G8, G9) makes a funding file that is not there from its template | AssertionError: expected { error: 'no entry ecf in funding' } to match object { ok: true, refused: [] }
- record-folders.test.ts | Delete of a hub's record (G9) sends the record of 'the primary hub, whose primary line g<horizontal ellipsis>' to the Trash, and the undo puts both files back | AssertionError: expected { error: 'no entry hub in hubs' } to match object { ok: true, refused: [] }
- record-folders.test.ts | Delete of a hub's record (G9) sends the record of 'a hub the primary line does not name,<horizontal ellipsis>' to the Trash, and the undo puts both files back | AssertionError: expected { error: 'no entry hub in hubs' } to match object { ok: true, refused: [] }
- config-key.test.ts | a write that names a hub 'a folder of lab written into lab\'s s<horizontal ellipsis>' | AssertionError: expected [ [ { <horizontal ellipsis>(2) } ], [] ] to deeply equal [ [], [ 'sources.yml:memories_dir' ] ]
- config-key.test.ts | a write that names a hub 'lab whose settings file is gone, its <horizontal ellipsis>' | AssertionError: expected [ [ { <horizontal ellipsis>(2) } ], [] ] to deeply equal [ [], [ 'sources.yml:memories_dir' ] ]
- config-key.test.ts | a write that names a hub 'a folder of lab in a workspace with n<horizontal ellipsis>' | AssertionError: expected [ [ { <horizontal ellipsis>(2) } ], [] ] to deeply equal [ [], [ 'sources.yml:memories_dir' ] ]
- config-key.test.ts | a write that names a hub 'a copy with lab named: the place of l<horizontal ellipsis>' | AssertionError: expected [ [ { <horizontal ellipsis>(2) } ], [] ] to deeply equal [ [], [ 'sources.yml:memories_dir' ] ]
- config-key.test.ts | a write that names a hub writes the primary alike for a body naming it and a body naming no hub | AssertionError: expected [ [], [] ] to deeply equal [ <horizontal ellipsis>(2) ]
- changes-file.test.ts | the file of a History row names a file of the primary | AssertionError: expected 'research-hub/.oculus/data/academic/ta<horizontal ellipsis>' to be '.oculus/data/academic/tasks.yml' // Object.is equality
- changes-file.test.ts | the file of a History row names a file of a primary hub that lies in a folder of its workspace folder | AssertionError: expected 'research-hub/hubs/main/.oculus/data/a<horizontal ellipsis>' to be '.oculus/data/academic/tasks.yml' // Object.is equality
- changes-file.test.ts | the file of a History row names a file of the workspace folder outside the primary hub it holds by the folder's name and its path, and one i | AssertionError: expected [ <horizontal ellipsis>(3) ] to deeply equal [ <horizontal ellipsis>(3) ]
- folder-owner.test.ts | the record Detach Folder moves (folderOwnerAt) names no record for the folder of a hub's record, which is always its folder | AssertionError: expected { collection: 'hubs', id: 'lab', <horizontal ellipsis>(3) } to be null
- manifests.test.ts | the walk for records and the manifest's own tier and stage reads 'a hub\'s own .oculus/project.yml as i<horizontal ellipsis>' | AssertionError: expected undefined to deeply equal [ [ 'hub:hub', 'The hub' ] ]
- manifests.test.ts | the walk for records and the manifest's own tier and stage reads 'a hub\'s folder whose repository\'s o<horizontal ellipsis>' | AssertionError: expected undefined to deeply equal [ 'hub:hub' ]
- manifests.test.ts | a hub reports only the files its own configuration names raises the finding for a registry its own collections list names and does not hold | AssertionError: expected [] to deeply equal [ [ '/lists/venues.yml', <horizontal ellipsis>(1) ], <horizontal ellipsis>(1) ]
- config-save.test.ts | a folder's name and the primary set in the Workspace scope renames the primary folder to 'a new name, the primary kept as the h<horizontal ellipsis>' | AssertionError: expected 'folders:\n  - { name: home, path: /tm<horizontal ellipsis>' to contain 'primary: hub'
- config-save.test.ts | a folder's name and the primary set in the Workspace scope renames every place naming the folder in the hub's settings and the workspace fil | AssertionError: expected 'folders:\n  - { name: home, path: /tm<horizontal ellipsis>' to be 'folders:\n  - { name: home, path: /tm<horizontal ellipsis>' // Object.is equality
- config-save.test.ts | a folder's path set in the Workspace scope refuses 'a path that is not there' under the row, naming why | TypeError: Cannot read properties of undefined (reading 'field')
- config-save.test.ts | a folder's path set in the Workspace scope refuses 'a file' under the row, naming why | TypeError: Cannot read properties of undefined (reading 'field')
- config-save.test.ts | a folder's path set in the Workspace scope refuses 'the other folder\'s path with a slash<horizontal ellipsis>' under the row, naming why | TypeError: Cannot read properties of undefined (reading 'field')
- config-save.test.ts | a folder's path set in the Workspace scope refuses 'a link to the other folder' under the row, naming why | TypeError: Cannot read properties of undefined (reading 'field')
- config-save.test.ts | a folder's path set in the Workspace scope takes a path inside another folder, and the undo puts the old path back | AssertionError: expected 400 to be 200 // Object.is equality
- per-oculus.test.ts | the per-oculus paths from the primary hub's config.yml takes each of the three keys the hub names, each a workspace folder and a path inside | AssertionError: expected { bookmarks: null, <horizontal ellipsis>(2) } to deeply equal { <horizontal ellipsis>(3) }
- per-oculus.test.ts | the per-oculus paths from the primary hub's config.yml puts each in the hub's own .oculus folder when the hub names none | TypeError: The "path" argument must be of type string. Received an instance of Object
- per-oculus.test.ts | the per-oculus paths from the primary hub's config.yml reads oculus's default, with a finding, for a value with no root, under home or absol | TypeError: The "path" argument must be of type string. Received an instance of Object
- per-oculus.test.ts | the per-oculus paths from the primary hub's config.yml has no place for a root no folder of the workspace holds | TypeError: The "path" argument must be of type string. Received an instance of Object
- per-oculus.test.ts | the per-oculus paths from the primary hub's config.yml has no place for oculus's defaults with no primary hub | TypeError: The "path" argument must be of type string. Received an instance of Object
- commands.test.ts | runs the command of an app root and settles with how the press ended a press that ends started settles ok | AssertionError: expected 'missing' to be 'ok' // Object.is equality
- commands.test.ts | runs the command of an app root and settles with how the press ended a press that ends dropped settles declined | AssertionError: expected 'missing' to be 'declined' // Object.is equality
- commands.test.ts | runs the command of an app root and settles with how the press ended a press that ends refused settles failed | AssertionError: expected 'missing' to be 'failed' // Object.is equality
- commands.test.ts | runs the command of an app root and settles with how the press ended presses the command of the primary hub for a machine app and of its own | AssertionError: expected [ [ '/cathedra', 'build', 'file' ] ] to deeply equal [ [ '/hub', 'build', 'file' ], <horizontal ellipsis>(1) ]
- commands.test.ts | runs the command of an app root and settles with how the press ended presses the command of a primary hub that lies in a folder of its works | AssertionError: expected [] to deeply equal [ [ '/hub/hubs/main', 'build', <horizontal ellipsis>(1) ] ]
```

The lines hold "<horizontal ellipsis>", the reporter's own ellipsis in vitest's output, quoted as given.

## Report parts that spec.md requires

### History-words grep

Over the added lines of `git diff -U0 cae5cf79f -- src tests config utils` that are comments or test titles, and over every line of the untracked files, with `grep -i -E "\b(now|no longer|used to|previous(ly)?|formerly|earlier|old (form|name)|legacy|revert|O2[0-9][0-9]|round [0-9]|step O|migrat|deprecated|anymore|any more|became)\b"`. Each hit, judged:

- `manifests.ts:24` and `:34`, "an earlier hub holds the key": order in the walk, not history.
- `manifests.ts` (the `walk` doc), "reached by an earlier walk": order, not history.
- `hub-names.ts`, the `HubVocabs` doc, "A key no hub of the workspace has now is": the current state, not history.
- `manifests.test.ts` header, "key an earlier hub holds": order.
- `owner-input.ts`, "A later change of a name replaces the earlier one": order of changes.
- `arrangement.ts`, "comes earlier in the list": order.
- `arrangement.ts`, "the tab's saved place is no longer the entry's": the state a move leaves, not history.
- `present.svelte.ts`, "the file an idea became": what the program does.
- `fs.svelte.ts`, "what it offers now": the current state.
- `model-search.ts:46`, "the hits the file holds now": the current state.
- `hub-delete.ts:2`, "no longer a hub at the next read": the effect of the delete.
- `folder-roots.ts:2` and `:4`, "the old name" and "no longer lists": the rename's own input and effect.

None is history.

### Head comments and docs paragraphs touched in this round

- Rewritten:
  - `WorkspaceRows.svelte` head;
  - `MakeDialog.svelte` head;
  - `HubLines.svelte` head;
  - `EntryCard.svelte`, the hub paragraph;
  - `record-undo.ts` head;
  - `hub-delete.ts` (new);
  - `writes.ts` head, naming records/hub-delete.ts;
  - `folders.ts` (lists) head paragraph;
  - `entry-actions.ts`, the `entryActions` doc;
  - `owned.ts`, the `folderOwnerAt` doc;
  - `hub-card.ts` head;
  - `hub-read.ts` (new);
  - `HubMark.svelte` (new);
  - `RootChip.svelte` head;
  - `hub-names.ts:10` head paragraph;
  - `make.ts:17` paragraph;
  - `make.ts`, the `Place` type doc;
  - `run.ts`, the `bookmarksFile` doc and the reader's bookmarks block;
  - `manifests.test.ts` head;
  - `walk-fixture.ts` (new);
  - `record-folders.test.ts` head;
  - `folder-owner.test.ts` head;
  - `changes-file.test.ts` head;
  - `NewEntryRows.svelte` head;
  - `PlaceControl.svelte` head;
  - `place-choose.ts` (new);
  - `state/sources/explorer/acts/folders.ts` head;
  - `InlineItems.svelte` head;
  - the item 13 paragraphs;
  - the config comments and helps of item 12;
  - README.md:92;
  - docs/templates.md:1364;
  - `config/text/views/boards/files.yml:113` `make_hub_detail`.
- Still true:
  - `roots.ts:9`, `fs.ts:138` and `model/index.ts:131`, re-pointed to `manifests.ts workspaceHubs`;
  - `config-place.ts:12` and `manifests.ts:13`;
  - the comments that say "hub name": `open.hubs` `name` holds the key, so "name" is the key's name.
  - "relative to the hub" in code comments is about computed project folders.

### Grep of each changed name

Each run as `grep -rn --exclude=local.yml -E "<name>" src tests config docs README.md | wc -l`:

- `HUBS_TARGET`: 0.
- `\bHUBS\b`: 6, all test-local constants of `hub-names.test.ts` and `scopes.client.test.ts`.
- `hub_folder_top`: 0.
- `hub_findings_none`: 0.
- `hub-found`: 0.
- `pickedOf`: 9 and `pickerLine`: 8. Both functions are unchanged; this round only took their imports out of `WorkspaceRows.svelte`.
- `served as {0}`: one hit, `findings_file_root_tip` ("This file is under the folder served as {0}"), which is about a folder and is true.
- `HUB_RECORD`: 12. In src it is `hub-names.ts:569`, `make.ts`, `making.svelte.ts` and `fs.ts:25,32`. `tests/fixtures/hubs/workspace.ts:25` holds a local constant of its own (`.oculus/project.yml`, the fixtures' place for a planted hubs record; judgment call 14).
- `workspaceHubs`: 14, the two functions named in the not-done list.

### Edited assertions, before and after

Assertions whose expected value changed in the step (from `git diff -U0 cae5cf79f -- tests`, hunks with a removed `expect`), and the row tables:

| File | Before | After |
|---|---|---|
| checks/config/config-folder | `expect(entry.path.startsWith('/'))...` | `const path = placeForm(entry.path)?.path ?? ''; expect(path.startsWith('/'))...` |
| checks/config/config (5) | `toBe('.oculus/photos')`, `toBe('other/career.yml')` | `toEqual(PHOTOS)`, `toEqual(CAREER)` |
| data/helpers/hub-names (2) | `fileNamed(..., roots, 'hub')` | `fileNamed(..., roots, AT_HUB)` |
| data/hubs/hub-folders | `open.folders [name, hub]` = hub true, others false | `open.roots [key, hubs]` = hub [''], others [] |
| data/hubs/hub-folders | `open.roots [key, hub===true]`; `open.hubs names` = ['hub'] | `open.hubs [name, root, path]` = ['hub','hub',''] |
| data/hubs/hub-folders, rows | primary rows on folder names; finding `primary_not_hub` | primary rows on hub keys; finding `primary_unknown`; a row on a hub's folder with no hub key |
| data/hubs/workspace-findings | `[key, hub===true]` | `[key, hubs ?? []]`, holder `['hub']` |
| data/sources/manifests/hub-files | collections `[]` | `[HUBS_REGISTRY]` |
| data/sources/manifests/manifests | own `.oculus/project.yml` row: ids only | ids, and the hubs collection holds `['hub:hub', 'The hub']` |
| routes/docs/docs | `...&hub=other.md`, 'engine wins over hub' | `...&path=other.md`, 'engine wins over path' |
| routes/docs/wallpaper | `hubFolderIn(hub,'../outside',...)` = outside | `picturesOf` with places: the place's folder; wrong forms fall back and right forms are read |
| routes/files/fs | `hub.notes` = 'journal' | `['journal']` |
| routes/hubs/hub-secrets (4) | `hub === true`; secrets 'secrets'; 'vault'; listed config.yml, open.yml | `hubs ?? []`; ['secrets']; `join(lab,'vault')`; plus `.oculus/project.yml` |
| routes/hubs/make | written `['.oculus/config.yml', ...]`; after `[.oculus dir]` | written `['project.yml', '.oculus/config.yml', ...]`; after `[project.yml file, .oculus dir]` |
| routes/hubs/make | marks, above | marks only |
| routes/hubs/make, offer rows | hub offers neither (config.yml); inside a hub a project only | hub (record) neither; config.yml with no record both; inside a hub with its settings both |
| routes/edit/undo/config-save | rename: the primary follows the name | rename: the primary kept as the hub's key |
| server/edit/config-key | values `'pictures'`, settings file gone refused | values `PICTURES` places; settings file gone: written |
| server/files/notes | `readAllNotes(..., () => 'journal/')`, root 'hub' | `() => join(hub,'journal')`, hub 'hub', root 'top' |
| server/files/workspace/per-oculus | relative, under home or absolute taken | places taken; no-root forms read as oculus's default with a finding |
| server/machine/lsp/markdown-requests (2) | `match(relative, '.oculus/notes')` | `match(relative, ['.oculus/notes'])` |
| server/root/process/config-cache (7) | `{ docs: [{ path: 'a.md' }] }` | `docsOf('a.md')`, a place per doc |
| state/sessions/changes-file | primary a folder name | primary a place; a nested hub; three files in one test |
| state/sessions/source/website-store | `folder: site` | `folder: { root: hub, path: site }` |
| state/sources/clone-after (3) | `['config.yml']` | `HUB_FILES` |
| state/sources/notes-folder (2) | `'journal'`, `''` | `['journal']`, `[]` |
| state/system/apps/commands | primary 'hub' | `{ root: 'hub', path: '' }`, plus the nested row |

### Reuse grep before each new helper

Run in this session:

- `pickOne`, `choosePlace`: `grep -rn "single: true" src` finds the panel's single pick in `clone.svelte.ts:93`, `acts/folders.ts` and the server; `pickOne` takes the one in `acts/folders.ts`, which clone keeps. `grep -rn "place-choose\|choose-place" src` found no file before `place-choose.ts` was made.
- `cardHeld`: `grep -rn "export function textPlace\|export function placeForm\|export function hubRelative" src` finds `textPlace` (`place.ts:58`), which `cardHeld` calls, and `placeForm` and `hubRelative` in `setting-place.ts`, which read and do not hold.
- `dropPrimary`: `grep -rn "primary: null" src/lib/server` finds the folder removal's `put(open, { folders: held.folders, primary: null })` (`folders.ts:369`); `dropPrimary` uses the same `put`.
- `workspaceAsLeft`: `grep -rln isDeepStrictEqual src` lists the comparisons the edits already use; it uses the same.
- `deleteHubRecord`: `grep -rn "trash(" src/lib/server/edit/records/*.ts` finds `records.ts:787` (Detach Folder), whose shape it follows: read the text, trash, and write back with `wx` on a failure.
- `foundOfHub`: it calls `fileUnder` of `paths.ts` and the module's own `hubFiles` and `hubFindings`, now local.
- `writtenOf`: `grep -rn "\.path ?? .*\.dir" src/lib/views src/lib/state` finds only itself.
- `walk-fixture.ts`: the code moved out of `manifests.test.ts`; no new helper.

### Item 3 of "Verify before you report"

No process of this agent is left running (`ps -ax` at the end; the vitest and node processes it shows belong to the O234 worktree). `.agents/scratch/` is removed.

## Judgment calls the brief left open

1. The test fixtures plant a hubs record at `.oculus/project.yml` (`tests/fixtures/hubs/workspace.ts`, and the demo fixture `tests/fixtures/hubs/demo/.oculus/project.yml`). The reader takes both places, and Make writes the top one.
2. `cardHeld`: a default text whose first segment equals a workspace folder's name shows as that folder.
3. The Hubs view's glyph is `worktree`.
4. The comments that say "hub name" are kept, since the name is the key.
5. `bookmarksFile` was fixed as a defect the grep found. It has no test (see the proposed entry).
6. Item 2's cause was `standing()`, not the start of the walk; both readings are covered by the one walk and the hubs exemption.
7. Delete of a hub record maps the workspace file's change records to the hub's key, so the change log groups the two into one act.
8. The hub card hides the folder actions (`alwaysFolder`), and `folderOwnerAt` names no hub record. A hub is always its folder.
9. `manifests.test.ts` was split by moving its synthetic hub and build into `walk-fixture.ts` beside it, since `tests/fixtures/hubs/` holds 10 items.
10. The first round's judgment calls 2 to 34 stand, except 1, 19 and 21: the record is now the top `project.yml` (item 4), the glyph is `worktree` (item 21), and deleting a hub record now has its own handling (item 23).

## Visible changes, before and after

- Settings, Workspace scope, each folder row. Before: a name box and a path box side by side, with no labels. After: the folder's name, then its path in muted words as the file writes it (`~/workspace/cathedra`), then an edit button shown on hover ("Rename the folder cathedra or change its path"). It opens the name box, the path box and, in the app, Choose... under the row.
- Settings, a place in a list or family card (`docs`, `collections`, `audit` folders). Before: one text box. After: a pick list of the workspace's folders, a path box and, in the app, Choose....
- Settings, New entries lines. Before: no Choose.... After: Choose... in the app; "That lies in no folder of the workspace, so nothing was filled in." under the line for a pick outside them.
- Make Folder a Hub dialog. Before (first round): "Key" over its box, the refusal in `--c-red`. After: "Key" muted at small size beside its box on one line, and the refusal in the red text colour at the small size.
- Views catalogue, Hubs. Before: the folder glyph. After: the worktree glyph (folder tree).
- Hub card. Before: small lowercase lines "key: main", "folder: research-hub / hubs/main", "projects 41 | venues 63", and "! 2 findings" in the error colour. After: KEY main, FOLDER research-hub / hubs/main and RECORDS projects 41 | venues 63, drawn as the card's other fields, and in the head a red chip with the warning glyph and "2", whose tooltip reads "2 findings" and each message cut at 44 characters.
- Hub page. Before: lines as on the card, a Findings list, and "The hub's settings, data files and website files hold no finding." when there was none. After: Key, Folder and Records as page fields; a Findings section with a red left edge, each line the message and its place as a link opening the file at the line; no section when there is no finding.
- Hub card menu. Before: Detach Folder and Make Folder for Entry offered. After: neither.
- Delete of the primary hub's record. Before: the record went and `primary:` stayed, naming no hub. After: `primary:` goes in the same write, and History's undo puts both back.
- A collection view's Source button. Before: never shown, because the base called `viewSourceFile` with the collection's key as the primary hub, which always gave null. After: shown on every collection view for the collection's file.
- The hub chip on a card (`RootChip`), the tooltip. Before: "This record is from the hub served as research-hub". After: "This record is from the hub main".
- The file browser's refusal with no hub. Before: "This workspace has no hub folder (a folder that holds .oculus/config.yml) to keep the file in." After: "This workspace has no hub (a folder whose project.yml says collection: hubs) to keep the file in."
- The places that now name a hub by its key, which is `main` for research-hub after the data change. Each before is the folder name, `research-hub`, and each after is `main`; a hub whose key equals its folder's name shows no change:
  - the hub chip on a record of another hub (`RootChip`, on project, entry, task, lane and account cards, Focus and Person);
  - the Hub group of Projects, of a collection view and of Focus (`hubList`);
  - the Settings scope picker's hub scopes and the Workspace scope's Primary hub row;
  - the Notes section's group heading (`noteGroups`, `notes-section.svelte.ts`);
  - the workspace switcher's hub label and the session list's groups (`place-names.ts hubPlaces`);
  - the Memories tiles' words ("{name} from {hub}", `memories.tile`);
  - the wallpaper picker's groups and its saved value `main/<file>`;
  - Group by Owner in Source Control;
  - a session's details groups (`detail-facts.ts`);
  - the Live HPC login rows that name a hub (`Login.svelte`, not changed by this step);
  - a record's internal id where a page shows it (`main:<key>`).
- History rows. Before: a file of a primary hub below its folder's top read `research-hub/hubs/main/...`. After: it reads its path in the hub (`.oculus/...`), and a file outside the hub reads `research-hub/...`.

## Wrong or impossible in the brief

- Item 2 of the round: the cause it names (the walk starting at subfolders) is not the one in the code. The cause was the clone rule; see the round section.
- Item 9 of the round: thirteen changed tests cannot fail on the base while checking what they check; see the round section.
- Item 7 of the brief, "oculus's own defaults ... keep the form with no root" for `docs[].path`: oculus's `docs:` default is the empty list (`config/defaults/layout.yml:349`), so no default document exists.

## Rule notes and run counts

- Every edit of a tree file in this round was made with Edit or Write. The only programs that wrote tree files were the last round's own generators: `npm run diagrams` (`docs/diagrams/`) and `npm run docs:palette` (`docs/palette.md`, which it left byte-equal). The scratch files under `.agents/scratch/` were written by shell redirects and by vitest's `--outputFile`: logs, lists, the JSON reports of the base runs and the case program's outputs. The first base copy was written by `git show ... >` and `cp`, the second by `git archive | tar -x`. All of them are removed.
- The last round ran five times (see round item 16). vitest over the related set finished twice, in the fourth and the fifth run. Two earlier starts of it were stopped by their task ids before they ended, because files were changed after they began.
- Base-copy runs: five vitest runs of the eleven files, and two `-t` runs of one file; the case program ran six times on the base and once on the worktree. For the timing comparison, a second copy of `cae5cf79f` was unpacked with `git archive` and removed after it; three files were run on it and on the worktree, one at a time. After the fifth run, the 18 red files ran twice more on the worktree: once at the default timeout and once with `--testTimeout 60000`. Worktree runs while working: about twelve targeted vitest runs and seven `npm run check`.
- No whole-suite run.
