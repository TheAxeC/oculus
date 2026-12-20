# O235 report

## What is NOT done

Every item of repair round 1 (A1 to A5, B1, B2) is built. Two things are left to others:

- **Guarded entries.** The four new test files and the new G13 row need entries in `.scratch/migration/agents/guarded.md`, which I may not edit. The entries are listed under "Guarded entries the round needs".
- **The look on landing.** The look settles what no test reaches: the Show older row and the Last active section; the highlight while a Finder file is dragged over a pane; the tabs a drop opens and where they land; the copy's line and its Save button. No server was started and no browser driven.

## Open items

The state file's open-items section (`.scratch/migration/orchestrator-state.md`) holds no entry: `awk '/^## Open items/{p=1;print;next} p&&/^## /{exit} p'` prints the heading, two empty lines and the closing paragraph.

The round leaves these visible choices that no brief line words. Each is given as before and after.

1. Sessions list, the words while sessions are read. Before: the list showed "No sessions in the window." until the first scan answered. After: "Reading the sessions..." (new key `sessions.state_reading`), shown before the first scan answers and while a filter choice loads older batches. Item B1.4 asks for "the words the list uses while its first scan runs", but the base had no reading words: it showed `state_empty` during the first scan.
2. Sessions list, the empty words. Before: "No sessions in the window." After: "No sessions." (`sessions.state_empty`). There is no window to speak of any more.
3. Sessions list, the place of the Show older row. Before: no row. After: one row at the end of the list, under the list's fold, after the last group, drawn as a tree row at the level of a group head (`SessionList.svelte:457-466`). The brief's before and after line says "end of each group". I built one row for the list because a batch is read across every group: the next batch is the next files by last write, so a row per group would load the same batch whichever group's row was pressed.
4. A copy tab, its Save control. Before: no copy tab. After: the bar's Save button, label "Save" (`source.bar_save`), as on an untitled tab. Its dialog uses the untitled tab's words: "Save the new text file as", "Folder", "File name". The brief says "a Save As control ... with Save As using the untitled tab's existing words". The untitled tab's button reads "Save", so the copy's reads the same.
5. A copy tab after the page is loaded again. Before: no copy tab. After: the tab stays open, empty and read-only, with "A copy of a dropped file, not saved anywhere." as its error, and no Save. The copy's text lives in the page alone (B2.4 "Nothing is written to disk until Save As"), and the page's tab state is kept by the server in `views.json`, so a reload has nothing to show.
6. A Finder file let go where nothing on the page takes it. Before, in a Chrome tab: Chrome opened the file in place of Oculus. After: nothing happens and the pointer shows no drop (`DropLayer.svelte:58-62`, dropEffect `none`).
7. A file dropped on a pane while it is open in another pane. Before: no such drop. After: the tab moves to the pane dropped on, as a dragged tab does, since a file opens once per page (`palette-source.svelte.ts`, `openDropped`, `transferInstance`).
8. A Finder folder dropped on the tree where a folder of that name exists, answered yes. Before: folders were refused. After: the folder there goes to the Trash, then the dropped one is copied, as a dropped file of an existing name is answered today (`row-drop.ts` `madeFolder`).

## A1. A submenu row that is disabled takes no press

`src/lib/ui/menu/MenuList.svelte:224`: `<DropdownMenu.SubTrigger disabled={item.disabled === true} ...>`. Every submenu row in every menu takes this. The rows of the bar's groups get `disabled` from `rowOf` in `src/lib/shell/status/entries/entry.ts` for an entry that is disabled, inert or waiting. A waiting entry also gets `turning`, so its glyph turns. bits-ui's `MenuSubTriggerState` checks `disabled` in its pointer-move, key-down and click handlers. The head comment gains a paragraph at `MenuList.svelte:42-44`:

```
// A choice carrying `disabled` takes no press and is drawn faded, and one that holds a list of
// its own opens it neither by the pointer, nor by a press, nor by a key, so a choice that waits
// on a write cannot start a second one from its list.
```

Case: a branch with no upstream in a repository with two remotes, while a publish runs. The program builds the Publish entry the way `repo-entries.svelte.ts:249-271` makes it with `publishing` true: glyph `sync`, `turning` and `waiting` true, and a list of two remotes. It passes the entry through `rowOf` and draws it with `MenuList` in an open menu. Then it moves the pointer over the row, clicks it, and presses Enter and ArrowRight on it. The same row with no publish running is the control.

Source, `.agents/scratch/case.config.ts` (shared by the three case programs):

```ts
// Case-run configuration: the project's Vite config, with the test files of .agents/scratch/cases
// run in jsdom against Svelte's client build. Print-only cases; nothing is asserted or written.
import { defineConfig } from 'vitest/config';
import base from '../../vite.config.ts';

export default defineConfig(async (env) => {
    const config = typeof base === 'function' ? await base(env) : base;
    return {
        ...config,
        resolve: { ...(config.resolve ?? {}), conditions: ['browser'] },
        test: {
            ...config.test,
            projects: undefined,
            expect: { requireAssertions: false },
            environment: 'jsdom',
            include: ['.agents/scratch/cases/**/*.case.ts'],
            server: { deps: { inline: [/svelte/, /bits-ui/] } }
        }
    };
});
```

Source, `.agents/scratch/cases/A1Menu.svelte`:

```svelte
<script lang="ts">
    // Case-run wrapper: an open menu whose list is MenuList over the rows handed in.
    import { DropdownMenu } from 'bits-ui';
    import MenuList from '../../../src/lib/ui/menu/MenuList.svelte';
    import type { MenuItem } from '../../../src/lib/ui/menu/menu-items';

    let { items, picked }: { items: MenuItem[]; picked: (id: string) => void } = $props();
</script>

<DropdownMenu.Root open={true}>
    <DropdownMenu.Trigger>Repository</DropdownMenu.Trigger>
    <DropdownMenu.Content>
        {#snippet child({ wrapperProps, props })}
            <div {...wrapperProps}>
                <MenuList
                    label="Repository"
                    {items}
                    onpick={(id: string) => picked(id)}
                    list={props}
                />
            </div>
        {/snippet}
    </DropdownMenu.Content>
</DropdownMenu.Root>
```

Source, `.agents/scratch/cases/a1.case.ts`:

```ts
// Case A1: a branch with no upstream in a repository with two remotes, while a publish runs. The
// Publish entry is the one repo-entries.svelte.ts:249-271 makes with `publishing` true; rowOf
// (entry.ts) turns it into the Repository menu's row, and MenuList draws it in an open menu. The
// row is moved over, pressed, and given Enter and ArrowRight; each line prints how many lists are
// open and what the row's press reached. The same row while no publish runs is the control.
import { flushSync, mount, tick, unmount } from 'svelte';
import { test } from 'vitest';
import { rowOf } from '../../../src/lib/shell/status/entries/entry';
import type { StatusEntry } from '../../../src/lib/shell/status/entries/entry';
import A1Menu from './A1Menu.svelte';
import { setCatalog, setGlyphs } from '../../../src/lib/state/shared/words/text';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config';
import { glyphCatalog } from '../../../src/lib/data/sources/config/catalogs';

const config = loadConfig(engineDir()).config;
setCatalog(textCatalog(config));
setGlyphs(glyphCatalog(config));

function publishEntry(publishing: boolean): StatusEntry {
    return {
        id: 'sync',
        as: 'publish',
        name: 'Sync',
        glyph: publishing ? 'sync' : 'publish',
        turning: publishing,
        waiting: publishing,
        compact: true,
        label: 'Publish',
        title: publishing ? 'Publishing...' : 'Publish main',
        attention: null,
        row: 'Publish',
        list: {
            items: [
                { id: 'origin', label: 'Publish to origin' },
                { id: 'upstream', label: 'Publish to upstream' }
            ],
            pick: () => undefined
        }
    } as StatusEntry;
}

async function run(publishing: boolean): Promise<void> {
    const picks: string[] = [];
    const host = document.createElement('div');
    document.body.append(host);
    const item = rowOf(publishEntry(publishing));
    const made = mount(A1Menu, { target: host, props: { items: [item], picked: (id: string) => picks.push(id) } });
    flushSync();
    await tick();
    const row = [...document.querySelectorAll<HTMLElement>('.item')].find((one) =>
        one.textContent?.includes('Publish')
    );
    const lists = (): number => document.querySelectorAll('[role="menu"]').length;
    const glyph = row?.querySelector('.glyph');
    console.log(
        `publishing=${publishing} row disabled=${item.disabled} data-disabled=${row?.hasAttribute('data-disabled')} aria-disabled=${row?.getAttribute('aria-disabled')} glyph=${glyph?.getAttribute('data-glyph')} turning=${glyph?.classList.contains('turning')} lists open at start=${lists()}`
    );
    const steps: [string, () => void][] = [
        ['pointermove', () => row?.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }))],
        ['click', () => row?.dispatchEvent(new MouseEvent('click', { bubbles: true }))],
        ['Enter', () => row?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))],
        ['ArrowRight', () => row?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))]
    ];
    for (const [name, step] of steps) {
        step();
        flushSync();
        await new Promise((done) => setTimeout(done, 150));
        flushSync();
        const remotes = [...document.querySelectorAll('.item')].filter((one) => one.textContent?.includes('Publish to')).length;
        console.log(`  after ${name}: lists open=${lists()} remote rows drawn=${remotes} picks=${JSON.stringify(picks)}`);
    }
    unmount(made);
    host.remove();
}

test('A1 case', async () => {
    if (typeof PointerEvent === 'undefined') {
        // jsdom without PointerEvent: a MouseEvent of that type stands in for it.
        (globalThis as Record<string, unknown>).PointerEvent = class extends MouseEvent {
            pointerType: string;
            constructor(type: string, init: PointerEventInit = {}) {
                super(type, init);
                this.pointerType = init.pointerType ?? 'mouse';
            }
        };
    }
    await run(true);
    await run(false);
});
```

Run on the final tree. Command: `TMPDIR=<scratch> GIT_CEILING_DIRECTORIES=<scratch> nice -n 10 npx vitest run --config .agents/scratch/case.config.ts .agents/scratch/cases/a1.case.ts --silent=false --reporter=verbose`, where `<scratch>` is the worktree's `.agents/scratch`. Output:

```
publishing=true row disabled=true data-disabled=true aria-disabled=true glyph=sync turning=true lists open at start=1
  after pointermove: lists open=1 remote rows drawn=0 picks=[]
  after click: lists open=1 remote rows drawn=0 picks=[]
  after Enter: lists open=1 remote rows drawn=0 picks=[]
  after ArrowRight: lists open=1 remote rows drawn=0 picks=[]
publishing=false row disabled=false data-disabled=false aria-disabled=false glyph=publish turning=false lists open at start=1
  after pointermove: lists open=2 remote rows drawn=2 picks=[]
  after click: lists open=2 remote rows drawn=2 picks=[]
  after Enter: lists open=2 remote rows drawn=2 picks=[]
  after ArrowRight: lists open=2 remote rows drawn=2 picks=[]
```

While the publish runs, the row is disabled, its glyph turns, and no step opens the remotes list. With no publish running, the pointer opens the list.

## A2. A member that is not a text is worded as its value

`src/lib/data/sources/config/sections/status-groups.ts:102-105` adds `worded(value)`, which returns a text as itself and any other value as its JSON. `membersOf` (line 116) and the glyph finding (line 162) word through it. A new row in `tests/data/sources/config/settings/status-groups.test.ts:81-85`, 'a member that is a map, worded as its value', expects `Connections: no bar item {"id":"host"}`.

First run, on the code before the fix (`env -u TMPDIR nice -n 10 npx vitest run tests/data/sources/config/settings/status-groups.test.ts --maxWorkers=4`):

```
     x draws 'a member that is a map, worded as its...', with its findings (G13) 3ms
 FAIL  |unit| tests/data/sources/config/settings/status-groups.test.ts > status_groups (G13) > draws 'a member that is a map, worded as its...', with its findings (G13)
AssertionError: expected [ Array(1) ] to deeply equal [ Array(1) ]
-   "status_groups: status_groups: Connections: no bar item {\"id\":\"host\"}",
+   "status_groups: status_groups: Connections: no bar item [object Object]",
 > tests/data/sources/config/settings/status-groups.test.ts:142:30
 Test Files  1 failed (1)
      Tests  1 failed | 13 passed (14)
```

(`x` and `>` stand for the runner's cross and arrow glyphs; the runner shortens the title with an ellipsis, written here as `...`.) After the fix, the file's 14 tests pass in the verify run below.

## A3. A group's words come from its members

`src/lib/shell/status/entries/groups.ts:105-111` chooses the words by the members drawn, whatever the group is named:

- A group drawing the repository or the branch says the repository words (`repositoryWords`, line 84).
- Else a group drawing the language item says the language item's words.
- Else the group says its state words (`stateWords`, line 94): the attention words of each member that needs attention, then the busy words of each member that needs none, joined by `statusbar.group_state_join`.

The rule is in the head comment at `groups.ts:10-19`. The join key is renamed from `statusbar.group_connections_join` to `statusbar.group_state_join` (`config/text/statusbar.yml:40`), since any group can use it.

Source, `.agents/scratch/cases/a3.case.ts` (config above):

```ts
// Case A3: a group's words come from its members, whatever it is named. Each line prints the words
// groupView (groups.ts) gives a group for the entries handed in.
import { test } from 'vitest';
import { groupView } from '../../../src/lib/shell/status/entries/groups';
import type { StatusEntry } from '../../../src/lib/shell/status/entries/entry';
import { setCatalog } from '../../../src/lib/state/shared/words/text';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config';

setCatalog(textCatalog(loadConfig(engineDir()).config));

function entry(id: string, more: Partial<StatusEntry>): StatusEntry {
    return { id, name: id, label: id, title: id, row: id, attention: null, ...more } as StatusEntry;
}

const entries = new Map<string, StatusEntry>([
    ['problems', entry('problems', { label: '2 problems', attention: '2 errors' })],
    ['findings', entry('findings', { label: '5 findings', busy: 'scanning' })],
    ['indent', entry('indent', { label: 'Spaces: 4' })],
    ['encoding', entry('encoding', { label: 'UTF-8' })],
    ['language', entry('language', { label: 'TypeScript' })]
]);

test('A3 case', () => {
    const shown = (name: string, members: string[]): void => {
        const view = groupView(
            { name, glyph: 'server', members } as never,
            entries as never,
            () => false
        );
        console.log(`${name} ${JSON.stringify(members)} => words ${JSON.stringify(view?.words)} warning ${view?.warning}`);
    };
    shown('Repository', ['problems', 'findings']);
    shown('Editor', ['indent', 'encoding', 'language']);
    shown('File', ['indent', 'encoding', 'language']);
});
```

Run on the final tree, same command with `a3.case.ts`:

```
Repository ["problems","findings"] => words "2 errors, scanning" warning true
Editor ["indent","encoding","language"] => words "TypeScript" warning false
File ["indent","encoding","language"] => words "TypeScript" warning false
```

## A4. The short comment lines

The paragraphs at `src/lib/views/system/workbench/Settings.svelte:28` and `src/lib/views/system/workbench/settings/scopes/WorkspaceRows.svelte:7` are rewrapped whole at 100 columns. `tests/checks/source/comment-width.test.ts` passes in the `tests/checks` run below.

## A5. The report

Every case-run program is quoted above beside its output, and round 0's program is quoted under "Round 0". The file table under "Round 0" lists only files the diff changes. `AppItems.svelte` is not in it: `git status --short src/lib/shell/status/AppItems.svelte` prints nothing. For each of the 29 rows, `git status --short -- <file>` prints a line.

## B1. The Sessions view keeps every session until it is archived

The server reads sessions in batches:

- `src/lib/server/sessions/stores/transcripts.ts:545` adds `scanBatches(options)`, which returns `{ records, oldest, older }` (`ScanBatch`, line 120).
- The first batch is the window's, as before the round: the newest files of each kind written in the last `windowDays` days, at most `maxSessions` of each kind.
- Every file written at or after `from` is read too (ScanOptions `from`, line 114), and then `more` files besides, newest first (line 116).
- `oldest` is the last write of the oldest file read. `older` is the last write of the newest file left unread.
- Every file goes through the same `fold` and the same byte-offset cache (`~/.oculus/transcript-cache.json`), so a file folded once is read from its cached offset. An archived session is read like any other, with `hidden` set by `mergeLive` from the overrides file.
- The test-only `scan` wrapper is gone, and its one test caller calls `scanBatches(...).records`.

The server code around it:

- `src/lib/server/sessions/index.ts:64` `sessionBatches` builds the payload and carries `older` on it. The test-only `sessions` wrapper is gone.
- `src/lib/server/sessions/stores/changes.ts:57-60` keeps `oldest` and `older` from scan to scan.
- `src/lib/server/root/watch/sessions.ts:209-228`: each scan passes `from` (the oldest file read so far), so a session a page was sent stays in the list as it ages. `older()` asks for `MAX_SESSIONS` more of both kinds. `WINDOW_DAYS = 2` and `MAX_SESSIONS = 40` (lines 99-100) size the first batch and each later batch; they no longer cap the list.
- The route is `src/routes/api/(sessions)/older-sessions/+server.ts` (POST, write token, origin guard), handled by `handleOlderSessions` in `src/lib/server/root/hooks.ts:200`, through `olderSessions` in `src/lib/server/root/process/server-context.ts:234` and `src/lib/server/root/context.ts:664`.
- The payload type gains `older?: number` (`src/lib/data/model/model-sessions.ts:356`, and `:390` for the difference). The client's difference reader carries it in `src/lib/state/client/shapes/differences.ts`.

The client:

- `src/lib/state/sessions/folds.ts:104` defines `LIST_ACTIVE` (`any`, `today`, `week`, `month`, `older`). `ListFilter.active` defaults to `any` and is kept in the tab's instance state with the other filter choices; the shape is at line 136.
- `keptByActive` (line 218) keeps a row by its last activity, the time the list already sorts by. `keptByFilter` calls it (line 193). `listGroups` takes `now`.
- `olderNeeded` (line 237) says whether a choice needs sessions not yet loaded: the Archived state, Older, and Last 7 or 30 days while the newest unread file falls inside the span.
- `src/lib/views/sessions/session-list/older-batches.svelte.ts` (new) holds the Show older press (`more`). It asks for the batches a filter needs one after another, each once the one before has reached the payload. While it does, `reading` makes the list draw "Reading the sessions..." in place of a partial list. A refused request is shown in the list's error line.
- `session-list.ts`: `OLDER_ROW` (line 77), `listRows(groups, open, older)` (line 87, the row at line 101), and the third filter section, Last active (lines 199 and 233-236).
- `SessionList.svelte:457-466` draws the Show older row as a `TreeItem`, the tree row the list's other rows use.
- `list-rows.svelte.ts` passes `older` and `now`.
- The words are in `config/text/views/sessions/session-list.yml`: `show_older`, `filter_active`, `active_any`, `active_today`, `active_week`, `active_month`, `active_older` as the brief words them, plus `state_reading` and the changed `state_empty` (open items 1 and 2).

Nothing new writes to the transcripts or to the overrides file. The route only asks the watcher for a scan.

Tests:

- `tests/server/sessions/older-batches.test.ts`, 'reads the window first, then the older ones newest first, an archived one hidden'. It writes a store into its own scratch folder with `now` given. The first batch is `['new-a', 'new-b']` with `older` five days back. The next batch adds `old-a` and `old-b`. The third ends with `['old-archived', true]` and `older` null.
- `tests/state/sessions/last-active.test.ts`: each of the five choices keeps the right rows, and `olderNeeded` is right for each choice and unread date.

First run on the unchanged tree (`env -u TMPDIR nice -n 10 npx vitest run tests/server/sessions/older-batches.test.ts tests/state/sessions/last-active.test.ts --maxWorkers=4`), the error lines and the counts:

```
TypeError: scanBatches is not a function
     91|         const first = scanBatches(asked);
TypeError: keptByActive is not a function
TypeError: olderNeeded is not a function
 Test Files  2 failed (2)
      Tests  15 failed (15)
```

All 15 tests are listed as failed, the older-batches row and the 14 rows of last-active. They pass in the verify run below.

## B2. Files dropped from Finder

**1. A folder dropped on the Files tree is copied in whole.**

- `src/lib/views/shared/explorer/tree/menu/folder-walk.ts` (new): `walkFolder(entry)` (line 51) reads a dropped folder through its file system entry (`createReader().readEntries`, until an empty batch). It returns every folder, parents first, and every file with the folder it is in.
- `src/lib/views/shared/explorer/tree/drag.ts:23`: a dropped thing carries the entry of a folder (`webkitGetAsEntry`).
- `src/lib/state/sources/explorer/acts/drop.ts:86-95`: `outsideVerdict` gives `{ upload, folders }` and refuses nothing.
- `src/lib/views/shared/explorer/tree/menu/row-drop.ts`: `madeFolder` (line 79) makes the folder, asking first when one of that name is there. A yes moves the existing folder to the Trash, as a dropped file of an existing name is answered. `copied` (line 96) makes each folder under it and uploads every file into its folder through `uploader` in `row-ops.ts`, the upload the files take.
- `files.drop_folder_refused` is removed from `config/text/views/sources/files.yml`. `grep -rn drop_folder_refused src tests config docs README.md --exclude=local.yml` prints nothing.

**2. The highlight and where the files open.**

- `src/lib/state/workbench/drag.svelte.ts:83`: `DragKind` gains `'outside'`. `filesOver(point, drop, rect)` (line 362) sets the held drag while Finder files are over the page, with no pointer listener, and makes every frame take no pointer.
- `src/lib/shell/panes/PaneBody.svelte:343-410`: on dragover (capture), the pane reports the same edge or middle a tab drag reports (`edgeAt`; no edge for a float). `DropLayer.svelte` draws its rectangle there. The ghost is left out for a Finder drag (`DropLayer.svelte:130`).
- `DropLayer.svelte:44-70` counts the window's dragenter and dragleave to find the drag leaving the window, and refuses a drop nothing takes (open item 6).
- The drop runs `openDropped` (`src/lib/state/workbench/palette-source.svelte.ts:196-236`):
  - The first tab opens in a new split on the edge dropped on, or at the end of the pane dropped on.
  - Each later file joins the first file's pane, in the order dropped.
  - The pane's line under the strip says what did not open, through the new `onsaid` prop, passed by `PaneView.svelte:468` to `tell` in `tab-menu-state.svelte.ts:259`.
- A folder opens nothing and says `source.dropped_folder`.

**3. In the app, by path.**

- `src/desktop/preload.cjs:48`: `pathForFile: (file) => webUtils.getPathForFile(file)`, typed in `src/lib/state/shared/stores/desktop.ts:111`. `webUtils.getPathForFile` is synchronous and runs in the preload, so no IPC channel is added and `src/desktop/decide/channels.ts` is unchanged.
- `openDropped` asks `/api/locate` through `locatePaths` (`src/lib/state/sessions/source/locate.ts:83`) for every path at once. This is the route Open File... uses for a typed path (`shell/keys/lists/files/path-row.svelte.ts`, through the terminals store's `locate`). It answers a path inside a workspace folder as that folder's file, and a path outside every folder as a file of the `:local` root, which is how a file outside every folder is opened today.
- Each located file opens through `fileTab`, as from the Files tree. A path the route does not answer says `file.open_failed`; a path that is gone says `app.palette.path_missing`.

**4. In a browser tab, a read-only copy.**

- `src/lib/state/workbench/layout/open/untitled/dropped.ts:54` `droppedCopy`: the copy is the file's text when its head is text. It is cut at the source tab's limit and marked `truncated`, or marked `notText` when the bytes are not UTF-8 throughout. A file whose head holds a NUL byte becomes the source tab's refusal `source.file_not_text`.
- A picture or a PDF opens as that refusal. The views that draw them cannot take content: `src/lib/views/sources/file/File.svelte:29` says "Everything is read through api/file, the one route that serves a local file", and its state is a root and a path.
- `openCopy` (`palette-source.svelte.ts:188`) opens an untitled source tab labelled with the file's name and loads the copy into it (`loadUntitledDraft`).
- `src/lib/state/sessions/source/draft.ts`: a copy draft is `copy:<id>`, read-only, and on no disk (`NOT_ON_DISK`, line 589). `copyRefusal` (line 535) refuses a Save of a copy that is cut, not text throughout, or a refusal. `withCopy` (line 553) lays the held text over the draft.
- `src/lib/state/sessions/source/source.svelte.ts:233-255`: the copy's text is held in a page-local map. The instance state, which reaches the server's `views.json`, holds the copy's draft with empty text, so nothing reaches the disk until Save.
- The line: `src/lib/views/sources/source/save/locked-words.ts:34` gives a copy the words `source.dropped_copy` over the content.
- Save: `actions/BarActions.svelte:85` shows Save for a copy that can be saved. `Source.svelte:426` lets the save key reach it. `save/tab-save.svelte.ts:41` refuses a copy that cannot be saved before any dialog, then runs the untitled tab's Save, which asks for a folder and a name and writes the file there.

**5. A drop on the tree is the tree's.**

`Tree.svelte:349` marks the rows list `data-takes-drop`, as do a note's editor (`Editor.svelte:316`) and a slide (`Present.svelte:401`), which take dropped files themselves. Over a marked part, `takesOutside` (`PaneBody.svelte:343`) answers `view`: the pane draws no highlight, `outsideDropped` returns at once, and the tree's own drop uploads as item 1.

**6. Words.** `config/text/views/sources/source.yml:122-123` holds `dropped_copy: A copy of a dropped file, not saved anywhere.` and `dropped_folder: A folder opens in the Files view, not in a pane.`

**7. Tests.**

`tests/state/workbench/layout/dropped.test.ts` tests `paneDrop` and `droppedCopy`. The `paneDrop` rows:

- a file with its path opens by that path
- a file with no path opens as a copy
- a file whose path is empty opens as a copy
- several files open in the order dropped
- several files with no path open as copies in the order dropped
- a folder opens nothing and is said
- a folder among files: the files open and the folder is said

The `droppedCopy` rows:

- a text file is its text
- an empty file is an empty text
- a NUL byte in the head is the refusal
- a text past the limit is cut and marked
- a text head over bytes that are not text throughout is marked not text

`tests/views/shared/explorer/folder-drop.dom.test.ts` tests the folder walk over a fake entry tree ('lists every folder, parents first, and every file with the folder it is in', 'walks an empty folder to itself and no file') and the drop on a folder of the tree:

- 'is copied in whole: its folders made, then its files uploaded into them': a folder `notes` holding `a.txt`, `c.txt`, `d.txt` and `sub/b.txt`, dropped on `docs`, gives `docs/notes` and `docs/notes/sub` made, and `docs/notes/a.txt`, `c.txt`, `d.txt` and `docs/notes/sub/b.txt` sent.
- 'asks about a folder of that name already there, and a no copies nothing'
- 'moves the folder there to the Trash on a yes, then copies the dropped one'

First run on the unchanged tree (`env -u TMPDIR nice -n 10 npx vitest run tests/state/workbench/layout/dropped.test.ts tests/views/shared/explorer/folder-drop.dom.test.ts --maxWorkers=4`):

```
 FAIL  |unit| tests/state/workbench/layout/dropped.test.ts [ tests/state/workbench/layout/dropped.test.ts ]
Error: Cannot find module '../../../../src/lib/state/workbench/layout/open/untitled/dropped.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O235/tests/state/workbench/layout/dropped.test.ts
 FAIL  |dom| tests/views/shared/explorer/folder-drop.dom.test.ts [ tests/views/shared/explorer/folder-drop.dom.test.ts ]
Error: Failed to resolve import "../../../../src/lib/views/shared/explorer/tree/menu/folder-walk.ts" from "tests/views/shared/explorer/folder-drop.dom.test.ts". Does the file exist?
 Test Files  2 failed (2)
      Tests  no tests
```

Case for the copy, source `.agents/scratch/cases/b2-copy.case.ts` (config above):

```ts
// Case B2 item 4: the copy of a dropped file as a tab holds it. Prints what withCopy gives a draft
// for the text the page holds (and for none, a page loaded again), and what copyRefusal says of a
// Save of each kind of copy.
import { test } from 'vitest';
import { copyRefusal, withCopy } from '../../../src/lib/state/sessions/source/draft';
import { setCatalog } from '../../../src/lib/state/shared/words/text';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config';

setCatalog(textCatalog(loadConfig(engineDir()).config));

const copy = { file: 'copy:t1', text: '', saved: '', error: '', truncated: false, notText: false };
const file = { ...copy, file: 'hub/notes/a.md', text: 'typed', saved: 'saved' };

test('B2 copy case', () => {
    const show = (row: string, value: unknown): void => console.log(`${row}: ${JSON.stringify(value)}`);
    show('copy, page holds "abc"', withCopy(copy, 'abc'));
    show('copy, page loaded again', withCopy(copy, undefined));
    show('no copy, page holds "abc"', withCopy(file, 'abc'));
    show('refusal, text copy', copyRefusal(copy));
    show('refusal, copy past the limit', copyRefusal({ ...copy, truncated: true }));
    show('refusal, copy not text throughout', copyRefusal({ ...copy, notText: true }));
    show('refusal, copy of a picture', copyRefusal({ ...copy, error: 'This file is not text, so it cannot be shown here.' }));
    show('refusal, a file tab', copyRefusal({ ...file, truncated: true }));
});
```

Run on the final tree, same command with `b2-copy.case.ts`:

```
copy, page holds "abc": {"file":"copy:t1","text":"abc","saved":"abc","error":"","truncated":false,"notText":false}
copy, page loaded again: {"file":"copy:t1","text":"","saved":"","error":"A copy of a dropped file, not saved anywhere.","truncated":false,"notText":false}
no copy, page holds "abc": {"file":"hub/notes/a.md","text":"typed","saved":"saved","error":"","truncated":false,"notText":false}
refusal, text copy: ""
refusal, copy past the limit: "This file is longer than the editor reads; its first 2 MB are shown and it saves nothing."
refusal, copy not text throughout: "This file is not UTF-8 text throughout; it is shown read-only and nothing is saved over it."
refusal, copy of a picture: "This file is not text, so it cannot be shown here."
refusal, a file tab: ""
```

## Visible changes, before and after

- Sessions list, end of each group. Before: the list stops at sessions written in the last two days, 40 at most. After: a "Show older" row that loads the next batch. It is one row at the end of the list (open item 3).
- Sessions, Filter menu. Before: Agent, State. After: Agent, State, Last active (Any time, Today, Last 7 days, Last 30 days, Older).
- Sessions, Archived filter. Before: only archived sessions from the last two days. After: every archived session.
- A pane, while a Finder file is dragged over it. Before: nothing. After: the same highlight a dragged tab shows. Dropped in the middle, the file opens as a tab; on an edge, it opens in a split.
- A Chrome tab, a Finder file dropped on a pane. Before: nothing. After: a read-only tab of the copy, with a line saying it is a copy, and a Save button (open item 4).
- Files tree, a Finder folder dropped onto a folder. Before: the line "Folders cannot be dropped in from outside: <name>". After: the folder is copied in whole.
- Open items 1, 2 and 5 to 8 give the other visible changes.

## Files changed outside the paths, with the reason

- `src/lib/data/model/model-sessions.ts`, `src/lib/data/model/index.ts`, and new `src/lib/data/model/files/model-files-channel.ts`: the payload's `older`. `model-sessions.ts` was 885 lines at base, so the payload types of the `files` and `source:` channels moved to their own module. It is now 864 lines.
- `src/lib/state/client/shapes/differences.ts`: the client reads `older` off a sessions difference.
- `src/lib/server/root/hooks.ts`, `src/lib/server/root/process/server-context.ts`, `src/lib/server/root/context.ts` (880 lines): the route's handler and the server's `olderSessions`.
- `tests/server/root/context-fixture.ts`: the fixture's server gains `olderSessions`.
- `tests/state/sessions/last-active.test.ts` (new) and `tests/state/sessions/list-order.test.ts`: the filter's test sits beside the list's order test, by the module it tests (`state/sessions/folds.ts`).
- `tests/data/real-hub.probe.ts`: the probe calls `sessionBatches(options).payload`, since the `sessions` wrapper is gone.
- `src/lib/state/workbench/palette-source.svelte.ts`, `src/lib/state/client/context.ts`: the open path of a drop, where the palette's file opening already lives (`fileTab`, `openView`, `keepPreview`). The context passes the source store in.
- `src/lib/state/workbench/layout/index.ts`: exports `carriesOutsideFiles`, `paneDrop`, `DroppedThing`, and the moved `newTextFileOpener` and `untitledLabel`. The shell may import the layout only through its index.
- `src/lib/views/academic/present/Present.svelte`: `data-takes-drop` on a slide, which takes dropped files itself.
- `src/lib/server/sessions/stores/hooks.ts`: its head comment names `sessionBatches()` in place of the removed `sessions()`.
- `src/lib/state/workbench/layout/open/new-text-file.ts` moved with `mv` to `layout/open/untitled/new-text-file.ts`: the `open/` folder would otherwise hold 11 items.

## Guarded entries the round needs

- `tests/server/sessions/older-batches.test.ts`, 'reads the window first, then the older ones newest first, an archived one hidden'. New entry: no session leaves the list by its age; older sessions are read a batch at a time, newest first; an archived one is read with `hidden`.
- `tests/state/sessions/last-active.test.ts`, describe 'the Last active choice of the Sessions filter', every row. Same entry, or its own.
- `tests/state/workbench/layout/dropped.test.ts`, describes 'a drop from outside the page on a pane' and 'the copy of a file dropped in a browser tab', every row. New entry: what a drop of Finder files on a pane opens.
- `tests/views/shared/explorer/folder-drop.dom.test.ts`, describes 'the walk of a folder dropped from Finder' and 'a folder dropped from Finder onto a folder of the tree', every row. Under the Files tree's drop entry, or a new one.
- `tests/data/sources/config/settings/status-groups.test.ts`, the row 'a member that is a map, worded as its value', under G13 with the file's other rows.

## Existing tests edited, before and after

- `tests/state/sessions/list-order.test.ts` (G163), the input of `listGroups`. Before: `{ states: [], agents: [], query: '' }, ..., FOLDERS`. After: `{ states: [], agents: [], query: '', active: 'any' }, ..., FOLDERS, NOW`. No expectation changed.
- `tests/server/sessions/usage-sessions.test.ts` (G78), the call. Before: `const payload = sessions({...})` (twice). After: `const { payload } = sessionBatches({...})`. No expectation changed.
- `tests/server/sessions/transcripts.test.ts`, the helper `scanned`. Before: `return scan({...});`. After: `return scanBatches({...}).records;`. No expectation changed.
- `tests/server/root/context-fixture.ts`: `olderSessions: () => Promise.resolve(),` added.

## Names grepped

- `grep -rn "group_connections_join\|drop_folder_refused\|open/new-text-file" src tests config docs README.md --exclude=local.yml` prints nothing.
- `grep -rnw scan src tests --include=*.ts --include=*.svelte | grep -E "import|scan\(" | grep -v rescan` prints no import or call of the removed `scan` of `stores/transcripts.ts`. The one hit naming it is the text of a layer-violation fixture in `tests/checks/tree/boundaries.test.ts:439`, which needs no such export.
- `grep -rn "\bsessions(" src/lib/server tests/server tests/data | grep -v "entities\.\|deps\.\|\.sessions()"` prints nothing.
- `grep -rn "sessions()\|\`scan\`" docs README.md CLAUDE.md` prints one line, `docs/data-map.md:28`, whose `scan` names how a project manifest is found, not the removed function.
- Every caller of the changed names is consistent with the new signatures: `listRows`, `listGroups`, `loadUntitledDraft`, `uploader`, `sessionBatches`, `filesOver`, `pathForFile`, `openDropped`, `withCopy`, `copyRefusal`, `group_state_join`, `data-takes-drop`. `npm run check` is the check that would show a caller left on an old signature.

## History words

`grep -nE "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands"` over every added line of `src`, `tests` and `config` gives 77 hits. Each `before` and `still` says an order or a present state of the program, for example "asks for the batches one after another, each once the one before has reached the payload". The three `no longer` hits are round-0 lines whose words were only recased, and each says a present condition ("when Slurm no longer holds its record"). None narrates a past state of the code.

## Unused exports

`sh utils/unused-exports.sh` compared with `O235-base/unused-exports.txt`:

```
1c1
< Unused exports (222)
---
> Unused exports (220)
122d121
< src/lib/shell/status/status-items.ts: LEFT_ITEMS, RIGHT_ITEMS
147c146
< src/lib/state/sessions/folds.ts: pruneTree, sessionCount, hiddenCounts, terminalPlaces, LIST_FILTER, matchesSearch, keptByFilter
---
> src/lib/state/sessions/folds.ts: pruneTree, sessionCount, hiddenCounts, terminalPlaces, LIST_FILTER, matchesSearch, keptByFilter, keptByActive
177d175
< src/lib/state/workbench/drag.svelte.ts: AT_END
183c181
< src/lib/state/workbench/layout/open/new-text-file.ts: untitledLabel
---
> src/lib/state/workbench/layout/open/untitled/new-text-file.ts: untitledLabel
```

One name is added: `keptByActive`. `keptByFilter` in the same file calls it (`folds.ts:193`), and it is exported for its test, the pure function over the rows and a `now` that B1.7 asks for, as `keptByFilter` beside it is. `untitledLabel` moved with its file.

## Size and folder limits

`wc -l`:

- `Source.svelte` 520 and `SessionList.svelte` 519; the Svelte limit is 520.
- `PaneView.svelte` 516, `PaneBody.svelte` 477, `DropLayer.svelte` 186.
- `source.svelte.ts` 877, `state/client/context.ts` 880 and `server/root/context.ts` 880; the limit for other source files is 880.
- `draft.ts` 601, `drag.svelte.ts` 530, `transcripts.ts` 766.

Folder entries (`ls -A | wc -l`): `layout/open` 10, `layout/open/untitled` 2, `shell/panes` 10, `state/workbench` 10, `data/model` 10, `session-list` 8, `tree/menu` 4, `routes/api/(sessions)` 8.

## HELP.md, data-map.md, decks.md

None is edited. No sentence of the three is made false: the Sessions section (`docs/HELP.md:229-235`) and the Files section do not describe the window, a folder drop, or drops on a pane.

## Verify, run once after the last change

1. Prettier, ESLint, character check, `npm run check`, `npm run diagrams`.
   - `npx prettier --check --ignore-unknown $(cat changed.txt)` over the 739 changed files (`git diff --name-only HEAD --diff-filter=d` plus the new files): `All matched files use Prettier code style!`, exit 0.
   - `npx eslint --no-warn-ignored <the changed .ts/.js/.cjs/.mjs/.svelte files>`: no output, exit 0.
   - `LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' <changed files, local.yml and .svg left out>`: exit 0. It prints only `config/defaults/appearance.yml` lines 32, 39, 40, 53, 143, 173, 174 and 197. Those are the accented theme names the brief allows, the same eight lines as at base.
   - `npm run check`: `COMPLETED 4911 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0.
   - `npm run diagrams`: exit 0. `git status --short docs` lists 20 changed files, the layer and channel diagrams among them.
2. The test runs.
   - `env -u TMPDIR nice -n 10 npx vitest run tests/state tests/server/sessions tests/data/sources/config tests/views tests/ui tests/server/desktop <72 other changed test files> --maxWorkers=4`:
     ```
      Test Files  245 passed (245)
           Tests  3664 passed (3664)
     exit 0
     ```
   - `env -u TMPDIR nice -n 10 npx vitest run tests/server/root tests/data/sources/sessions --maxWorkers=4`, for the changed fixture and hooks:
     ```
      Test Files  14 passed (14)
           Tests  117 passed (117)
     exit 0
     ```
   - `env -u TMPDIR nice -n 10 npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4`:
     ```
      Test Files  23 passed (23)
           Tests  345 passed | 9 skipped (354)
     exit 0
     ```
   - No test timed out in these runs. An earlier run of the same list, which also included `tests/server/root`, timed out three tests at 5000 ms: `tests/routes/edit/config-key.test.ts` 'takes code_theme out of the workspace file...', `tests/routes/edit/rail.test.ts` 'writes a button's group chord...' and `tests/server/root/watch/deck-folders.test.ts` 'drops the key of the hub a folder was added under...'. Each run alone with the default timeout passes: config-key `Tests 14 passed (14)`, rail `Tests 5 passed (5)`, deck-folders `Tests 11 passed (11)`.
3. `diff -rq -x local.yml -x node_modules O235-base/<config|src|tests|utils> migration-O235/<same>`: 708 lines. The set of paths it names equals `git status --short config src tests utils` except `config/options/local.yml`, which the `-x local.yml` leaves out and git lists (round 0's change). Every changed file is inside the round's or the step's paths, or is named above.
4. The first failing runs are quoted under A2, B1 and B2.
5. `ps aux | grep -E "[v]itest|[n]ode .*migration-O235"` prints nothing. `.agents/scratch/` is removed.

## Round 0, the step's first build

### The case program of round 0 and its output

The config cases ran with `.agents/scratch/first-run.ts`, run as `TMPDIR=<scratch> GIT_CEILING_DIRECTORIES=<scratch> node --experimental-strip-types .agents/scratch/first-run.ts`. It was removed before the report. Its source:

```ts
// Case-run program: prints the config cases of O235 on the tree it runs in.
import { engineDir, loadConfig } from '../../src/lib/data/sources/config.ts';
import { HUB_FILE } from '../../src/lib/data/helpers/hub-names.ts';
import { READER_FINDINGS } from '../../src/lib/data/sources/config/sections/findings.ts';
const ws = (s: string) => loadConfig(engineDir(), { workspace: { file: '/w/main.yml', text: `folders: []\nsettings:\n${s}` } });
const show = (name: string, read: ReturnType<typeof loadConfig>) => {
    const where = { engine: engineDir(), hub: null, from: read.from };
    const all = [...read.findings, ...READER_FINDINGS.flatMap((r) => r(where, read.config))];
    console.log(`${name}: status_groups=${JSON.stringify(read.config.status_groups)}`);
    for (const f of all) console.log(`  ${f.file} | ${f.key} | ${f.message}`);
};
show('shipped', loadConfig(engineDir()));
show('workspace [hpc, usage, server]', ws('  status_groups:\n    - { name: Connections, glyph: server, members: [hpc, usage, server] }\n'));
show('workspace []', ws('  status_groups: []\n'));
show('workspace 3', ws('  status_groups: 3\n'));
show('hub status_groups', loadConfig(engineDir(), { hub: '/scratch/lab', instead: { layer: 'hub', name: HUB_FILE, text: 'status_groups: []\n' } }));
```

First run, on the unchanged tree:

```
shipped: status_groups=undefined
workspace [hpc, usage, server]: status_groups=undefined
  /w/main.yml | settings.status_groups | unknown option status_groups
workspace []: status_groups=undefined
  /w/main.yml | settings.status_groups | unknown option status_groups
workspace 3: status_groups=undefined
  /w/main.yml | settings.status_groups | unknown option status_groups
hub status_groups: status_groups=undefined
  /scratch/lab/.oculus/config.yml | status_groups | unknown key status_groups
```

On the built tree:

```
shipped: status_groups=[{"name":"Repository","glyph":"repositories","members":["repository","branch","sync"]},{"name":"Connections","glyph":"server","members":["host","hpc","usage","server"]},{"name":"File","glyph":"language","members":["indent","encoding","line_ending","language_server","interpreter","compile_database","svelte_config","linter","language"]}]
workspace [hpc, usage, server]: status_groups=[{"name":"Connections","glyph":"server","members":["hpc","usage","server"]}]
workspace []: status_groups=[]
workspace 3: status_groups=<the shipped list, as on the first line>
  /w/main.yml | settings.status_groups | settings.status_groups must be a list of maps
hub status_groups: status_groups=<the shipped list, as on the first line>
  /scratch/lab/.oculus/config.yml | status_groups | unknown key status_groups
```

First run of round 0's kept tests (`nice -n 10 npx vitest run tests/data/sources/config/settings/status-groups.test.ts tests/server/desktop/platform-steps.test.ts --maxWorkers=4`) on the unchanged tree:

```
 x packages macOS with sips, iconutil, plutil, ditto and codesign, and Linux with the PNG and tar alone 2ms
 FAIL  |unit| tests/data/sources/config/settings/status-groups.test.ts [ tests/data/sources/config/settings/status-groups.test.ts ]
Error: Cannot find module '../../../../../src/lib/data/sources/config/sections/status-groups.ts' imported from .../tests/data/sources/config/settings/status-groups.test.ts
TypeError: bundleSteps is not a function
 Test Files  2 failed (2)
      Tests  1 failed | 1 passed (2)
```

### Round 0's items

| Item | State | Where |
|---|---|---|
| 1 `status_groups` setting and its check | DONE | `src/lib/data/sources/config/sections/status-groups.ts`; `tests/data/sources/config/settings/status-groups.test.ts` (14 tests with A2's row) |
| 2 Where each item stands | DONE | `sections/status-groups.ts` `LEFT_ITEMS`; `shell/status/entries/groups.ts` `barSlots` |
| 3 A group's item | DONE | `entries/GroupItem.svelte`, `entries/groups.ts` `groupView` |
| 4 Attention | DONE | `entries/groups.ts`, `entries/bar-entries.svelte.ts` |
| 5 A group's menu | DONE | `entries/GroupItem.svelte`, `ui/menu/` |
| 6 The right-click menu | DONE | `entries/groups.ts` `hideChoices`, `groupKey`; the `status_bar.hidden` help |
| 7 Findings glyph `flag` | DONE | `entries/bar-entries.svelte.ts` |
| 8 Collapse All | DONE | `settings/Header.svelte`, `Settings.svelte` `collapseAll` |
| 9 Folders and primary hub | DONE | `settings/scopes/WorkspaceRows.svelte`, `settings/scope-groups.svelte.ts` |
| 10 The name Oculus | DONE | words across `config/`, `src/`, `tests/`, `docs/`, `utils/`, `README.md`; `app.setName('Oculus')` (`src/desktop/app.ts:73`); `bundleSteps` with `plutil -replace` of `CFBundleName` and `CFBundleDisplayName` |
| 10 `vscode.css` by its converter | Not regenerated, by the brief's rule | `node utils/migrations/convert-vscode-themes.ts --check` names the same seven blocks on the unchanged tree. A run changes more than the name, since the installed VS Code is 1.150.0 and the file was written from 1.137.0. The file's lines naming the software carry the converter's words. |

### Round 0's files, built or rebuilt by items 1 to 9 (`wc -l`)

| File | Lines |
|---|---|
| `src/lib/data/sources/config/sections/status-groups.ts` (new) | 229 |
| `src/lib/data/sources/config/sections/findings.ts` | 58 |
| `src/lib/shell/status/StatusBar.svelte` | 379 |
| `src/lib/shell/status/status-items.ts` | 110 |
| `src/lib/shell/status/notices/Bell.svelte` | 86 |
| `src/lib/shell/status/entries/bar-entries.svelte.ts` (new) | 270 |
| `src/lib/shell/status/entries/entry.ts` (new) | 150 |
| `src/lib/shell/status/entries/EntryItem.svelte` (new) | 74 |
| `src/lib/shell/status/entries/GroupItem.svelte` (new) | 43 |
| `src/lib/shell/status/entries/groups.ts` (new) | 174 |
| `src/lib/shell/status/entries/language-entries.svelte.ts` (new) | 380 |
| `src/lib/shell/status/entries/latex-entry.svelte.ts` (new) | 156 |
| `src/lib/shell/status/entries/repo-entries.svelte.ts` (new) | 282 |
| `src/lib/shell/status/entries/source-entries.svelte.ts` (new) | 217 |
| `src/lib/ui/menu/trigger/GlyphWords.svelte` (new) | 23 |
| `src/lib/ui/menu/trigger/MenuOpener.svelte` | 318 |
| `src/lib/ui/menu/MenuList.svelte` | 466 |
| `src/lib/ui/menu/Menu.svelte` | 263 |
| `src/lib/ui/menu/menu-items.ts` | 206 |
| `src/lib/state/workbench/navigation/status.ts` | 772 |
| `src/lib/views/system/workbench/Settings.svelte` | 501 |
| `src/lib/views/system/workbench/settings/scope-groups.svelte.ts` (new) | 138 |
| `src/lib/views/system/workbench/settings/Header.svelte` | 153 |
| `src/lib/views/system/workbench/settings/scopes/WorkspaceRows.svelte` | 334 |
| `src/desktop/release-steps.ts` | 141 |
| `src/desktop/release.ts` | 149 |
| `src/desktop/app.ts` | 394 |
| `tests/data/sources/config/settings/status-groups.test.ts` (new) | 168 |
| `tests/server/desktop/platform-steps.test.ts` | 71 |

`RepoItems.svelte`, `SourceItems.svelte`, `LanguageItems.svelte` and `LatexItem.svelte` are deleted. The bar's parts are made as data under `entries/` and drawn by `EntryItem.svelte`, or as a group's row.

### Round 0's other changes to tests and allow lists, before and after

- `tests/checks/tree/layer-rows.ts`: an allow-list entry added for the shell's import of the status groups through `state/workbench/navigation/status.ts`.
- `tests/checks/config/config-folder.test.ts`: `EXPECTED` keys gain `'status_groups'`.
- `tests/checks/source/keys.test.ts`: three entries' file `src/lib/shell/status/LanguageItems.svelte` becomes `src/lib/shell/status/entries/language-entries.svelte.ts`.
- `tests/server/desktop/platform-steps.test.ts`: `signSteps` becomes `bundleSteps`, and the program set gains `plutil`. The expected darwin steps gain the two `plutil -replace` steps on `<bundle>/Contents/Info.plist` before the two `codesign` steps.
- Expectations following a sentence whose name was recased, `oculus` to `Oculus`, in `collections.test.ts`, `start.test.ts`, `record-folders.test.ts`, `terminal-chat.test.ts`, `cpp-file.test.ts`, `project-fields.test.ts`, `deck-slides.test.ts`, `deck-acts.test.ts`, `app-fs.test.ts` and `language.test.ts`.
- Kept lowercase because each is a value, not a word: the User-Agent `oculus/<version>`, PubMed's `tool: oculus`, the LSP client name, the Monaco theme name, the health answer `{ "app": "oculus" }`, the npm package name, and repository and folder names.

### Round 0's visible changes, before and after

- The bar's left group. Before: host, repository, branch, sync, problems, findings, HPC, usage, server. After: Repository, problems, findings, debug, Connections, LaTeX.
- The bar's right group. Before: blame, caret, indentation, encoding, line endings, language server, linter, language, sessions, unsaved, bell. After: blame, caret, File, sessions, unsaved, bell.
- A group's menu. Before: none. After: one row per member. A row that waits or is disabled takes no press and opens no list (A1).
- The findings item's glyph. Before: the warning triangle. After: the flag.
- The Settings header gains Collapse All. The Workspace scope gains the strip "Folders and primary hub".
- The app's name in the macOS menu bar and the software's name in the words on screen. Before: "oculus". After: "Oculus".

### Sentences of HELP.md made incomplete by round 0

`docs/HELP.md:92`, "The bar's right-click menu hides or shows an item, and writes what you hide into the open workspace file's `settings:`.", does not say that the menu also lists the groups, or that a hidden group is written as `group:<name>`.
