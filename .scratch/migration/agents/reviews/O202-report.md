# O202 report: the editor stops holding the page's main thread

Everything in the brief is done. Two things for the orchestrator to read first: (1) in this worktree the two `*.client.test.ts` files of `tests/views/sources/source/` fail to load under the plain `vitest run` (Vite refuses `node_modules/@shikijs/themes/dist/andromeeda.mjs?url`, since `node_modules` links outside the worktree); they pass when run with a scratch config that allows that folder, quoted below; (2) eight whole-tree check tests timed out at their 5 s limit under the machine's load in the first round and five in the second; they pass when run with `--testTimeout=120000` (each takes 6 to 16 s here). Both are quoted in the ledger; neither is a red assertion, and the landing's `npm run test:quick` runs them at their own settings.

## Open items of the state file (verbatim)

The section `## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)` of `.scratch/migration/orchestrator-state.md` holds no entry; its only text is:

"An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own."

## The cases' first reading (unchanged tree, before any change)

The prop getters were read from Svelte 5.57.1's compiled output with this case-run program, which prints and writes nothing:

```sh
node -e "
const { compile } = require('svelte/compiler'); const fs = require('fs');
for (const f of ['src/lib/views/sources/repositories/diff/DiffSection.svelte','src/lib/views/sources/repositories/diff/Diff.svelte']) {
  const out = compile(fs.readFileSync(f,'utf8'), { filename: f, generate: 'client', runes: true }).js.code.split('\n');
  const want = /get (mode|hideUnchanged|options|view|oncomment|commentLabel|extension|bars|language|original|modified|changes|codeTheme|look|unchanged|folded|file|actions)\(\)/;
  out.forEach((l,i)=>{ if (want.test(l)) console.log(i+1, l.trim(), '|', (out[i+1]||'').trim()); });
}"
```

Its lines that bear on the cases: Diff.svelte `603 get mode() { | return $.get(view).mode;`, `659 get view() { | return $.get($8);`, `631 get unchanged() { | return $.get($5);`; DiffSection.svelte `603 get mode() { | return $$props.mode;`, `611 get hideUnchanged() { | return $.get($1);`, `631 get options() { | return $.get(options);`, `651 get oncomment() { | return $.get($2);`, `668 get extension() { | return $.get(extension);`.

- Case 1 (look). Reading: `keeper.viewed` (Diff.svelte:460) arms `timer ??= setTimeout(keep, after)` (diff-view.ts:166); `keep` writes through `setInstanceState` (Diff.svelte:156-160); `view` (Diff.svelte:167) is a new object; the section's `mode` is the getter `$.get(view).mode`, passed on as `$$props.mode`; the effect at DiffEditor.svelte:355-361 read `mode === 'side'` directly, so it reran on every write, called `updateOptions` and `grown` -> `save` -> `requestAnimationFrame` -> `onview` -> `viewed`, which armed the 400 ms timer again. Result: a write every 400 ms plus the write, forever. The brief's account holds.
- Case 2 (look). Reading: `onDidScrollChange` -> `save` (one frame per burst) -> `onview` -> `viewed`: the first arms the timer, later ones join `pending`, `keep` writes at 400 ms, the next scroll arms it again. Result: at most one write per 400 ms while scrolling, the last within 400 ms of the end; then case 1's loop went on.
- Case 3 (look). Reading: `oninline` -> `keep({ mode })` (Diff.svelte:309-311) writes the mode at the press; the effect reran, set `renderSideBySide`, called `grown` -> one view state 400 ms later; then case 1's loop went on.
- Case 4 (look). Reading: `keeper.close(() => instanceView(instance.id) !== undefined)` (Diff.svelte:359) with the tab open writes pending and sets `torn`; DiffEditor's `onDestroy` (`:445-460` before) says its view state, which `viewed` writes at once in `torn`. The reopened pane restores it after the first diff (`updated`). Result: last scroll and caret shown.
- Case 5 (look). Reading: `{@const badge = badgeFor(entry)}` (RailPages.svelte:196) runs per rail page on a layout change; per board view `badgeOf` calls `boardBadge`, `boardBadgeTitle` and `boardCells`, and `railPartOf` calls `boardRail` (rail-badges.svelte.ts:160-161, 171-180, 329-338, 368-370); each called `selectors.boardPreset(view)` -> `presetFor` and `selectors.board(preset)` -> `boardItems` (selectors.svelte.ts:357-368 before). Result: four `presetFor` and four `boardItems` per board per open.
- Case 6 (look). Reading: `Project.svelte:97` -> `boardItemOf` ran `presetFor` per board id until one took the project, then once more (selectors.svelte.ts:516-520 before); `Collection.svelte:192` made `mapPreset` inside `strips` on every run and `filter.svelte.ts:103` inside `worked` on every call, so `board(preset)` joined again each time; `instanceState` reads `held.views`, which every instance state write replaces whole (page-state.svelte.ts:413-424, 447), so a deck pane's `work` derived reruns on any write and its `bar` called `boardStats` -> `stats` -> `focusNumber` -> `catalogOf` (stats.ts:39). Result: `presetFor` and `boardItems` during an open when these panes rerun.
- Case 7. Reading: `board` read `entities.portfolio()` and joined on each read. Result: count and cells change at the message.
- Case 8. Reading: `boardPreset` read `configMap()` and `vocabOf`, which reads the generation (tones.ts:188-191); `handle` calls `entities.receive` before `installConfig` (socket.svelte.ts:475-476), which calls `setVocab` then `configInstalled` (`:396`, `:402`). Result: the tone and cells follow at the message, in the new words once installed.
- Case 9. Reading: `boardItems` calls `sessionsOf` -> `sessionsForProject` -> `grouped()` -> `entities.sessions()`. Result: live at the message.
- Case 10. Reading: each Awaiting tab made its own preset in its `preset` derived (Projects.svelte:196-200 before). Result: each its own items.
- Case 11 (look). Reading: `editorPaintLimit` -> `paintLimit` -> `settingReader` -> `catalogOf` -> `readCatalog` on every call (selectors.svelte.ts:308-310 before); the same for `programAppsOf`, `repoSettingsOf` (`parseRepoSettings` -> `readLanguages` -> `languageFields` -> `settingEntry`), `staleLag` (`focusNumber`), `boardStats` (`stats` -> `focusNumber`) and the LinkedIn mark (`linkedinBadgeGlyph` -> `focusNumber`, rail-badges.svelte.ts:269). Result: `readCatalog` runs many times per open.
- Case 12. Reading: `paintLimit(configMap())` read the new limit at the next call. Result: plain over the new limit, colour under it.
- Case 13. Reading: `paintLimit({})` throws `noRule` and answers null (files.ts:266-275 before); `board` answers `[]` for a null portfolio; `sessionsOf` with no sessions payload gives `SESSIONS_NONE` and the next read after sessions arrives joins again. Result: as expected.
- Case 14. Reading: `presetFor('')` takes the row keyed `''` if any, else the first row (presets.ts:540); no memo names existed. Result: first board for the empty id.
- Case 15 (look). Reading: the badges, counts and tabs are drawn from the same functions; nothing in the step changes their values.

No case was found that the brief's rules get wrong. One premise of the brief does not reproduce (below, "Anything in the brief that was wrong").

## DONE / NOT DONE

The last round of checks ran twice: once, then once more after a further change (the catalog handed to `stats`, which the case 6 reading found on the open path). The table quotes the second round. No whole-suite command ran.

| Item | Status | Proof (command, output) |
|---|---|---|
| 1. Idle loop ends at its cause | DONE | DiffEditor.svelte:355-361 `const sideBySide = $derived(mode === 'side');` and the effect reads `sideBySide`; the effect reading is below; `wc -l` 520 |
| 2. Board presets and joins kept per payload and preset | DONE | selectors.svelte.ts:339-367 (`heldPreset`, `boardPreset`, `idsBoardPreset`, `board`), `:510-521` (`boardItemOf` through `boardPreset`), Projects.svelte:195-199, Collection.svelte:191, filter.svelte.ts:99 |
| 3. Options catalog read once per config payload | DONE | file-settings.svelte.ts:58-75 (`catalog`, `paintLimitNow` in `entities.reads.held`); readers take `catalog` with the old signature as default |
| 4. Head comment and a concern moved | DONE | selectors.svelte.ts:1-23 rewritten; the settings of files and the editor moved to `src/lib/state/sessions/source/file-settings.svelte.ts`; `wc -l` 874 |
| 5. RailPages read | DONE | no change needed, reading below |
| 6. Nothing a reader sees changes | DONE by reading | each answer is the same function of the same inputs; the look at landing proves it |
| prettier | DONE | `xargs npx prettier --check < .agents/scratch/files.txt`: `Checking formatting...` / `All matched files use Prettier code style!`, exit 0 |
| eslint | DONE | `xargs npx eslint < .agents/scratch/files.txt`: no output, `eslint exit=0` |
| ASCII gate | DONE | the spec's perl command over the 12 source files and the 8 changed diagram files: no output, exit status 0 |
| `npm run check` | DONE | `COMPLETED 4694 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `npm run diagrams` | DONE | `diagrams exit=0`; it rewrote `docs/diagrams/channels.dot`, `channels.svg`, `layer-state.dot`, `layer-state.svg`, `layers.dot`, `layers.svg`, `writes.dot`, `writes.svg` (`git status --short docs`) |
| `npx vitest run tests/state tests/data tests/views tests/shell` | DONE, two files load only with the allow config | `Test Files  2 failed \| 177 passed (179)`, `Tests  2691 passed (2691)`; the two: `FAIL  \|client\| tests/views/sources/source/latex-keys.client.test.ts`, `FAIL  \|client\| tests/views/sources/source/save-key.client.test.ts`, first error line `Error: Denied ID /Users/axelfaes/workspace/oculus/node_modules/@shikijs/themes/dist/andromeeda.mjs?url`. Run again with `--config .agents/scratch/allow.config.ts --root .` (a scratch `mergeConfig` of `vite.config.ts` adding `server.fs.allow` for the linked `node_modules` and the worktree, removed after): `[pass] \|client\| tests/views/sources/source/save-key.client.test.ts > saves the file on Cmd+S before the first config message has arrived 33ms` and the four latex-keys rows, `Test Files  2 passed (2)`, `Tests  5 passed (5)` |
| `npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports` | DONE, five tests needed a longer timeout | `Test Files  4 failed \| 10 passed (14)`, `Tests  5 failed \| 151 passed (156)`, each failure `Error: Test timed out in 5000ms.` (diagrams byte for byte, diagrams stale, palette page, catalog file keys, history in comments). Those four files with `--testTimeout=120000 --maxWorkers=2`: `Test Files  4 passed (4)`, `Tests  55 passed (55)`, e.g. `[pass] \|unit\| tests/checks/diagrams/diagrams.test.ts > the committed diagrams > are what the source gives now, each file byte for byte 11637ms`, `[pass] \|unit\| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment 7703ms` |
| unused exports | DONE | `sh utils/unused-exports.sh` then `diff ../migration-O202-base/unused-exports.txt .agents/scratch/unused.txt`: no lines, `diff exit=0` (335 lines each) |
| history-word grep | DONE | five hits, each judged below |
| comments listed | DONE | below |
| sizes and folders | DONE | below |
| cases read again | DONE | below |
| no test added or changed | DONE | the step adds or changes no test (`diff -rq ../migration-O202-base/tests tests` was not needed: `git status --short` lists no file under `tests`) |

The history-word grep, over the comment lines the diff adds (`git diff -U0` plus the new file, `grep -i -E "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands"`):

- `* which is the page's before the config channel's first message, and for a key with no entry. It` (focus.ts, a rewrapped line of the existing doc): an order of messages, no history.
- `* before, so the next read after the install makes it again in the payload's words.` (selectors.svelte.ts `heldPreset`): the generation before an install, no history.
- `// Before the config channel's first message there is no payload: the catalog is empty, so the` (file-settings head): an order of messages.
- `/** The options catalog of the `config` payload, empty before its first message. */`: an order of messages.
- `/** The merged config the `config` channel delivered, an empty map before its first message. */`: an order of messages.

## Files with line counts (`wc -l`, after the last change)

| File | Lines | Limit | On the write list |
|---|---|---|---|
| src/lib/ui/controls/editor/diff/DiffEditor.svelte | 520 | 520 | yes |
| src/lib/state/client/selectors.svelte.ts | 874 | 880 | yes |
| src/lib/state/sessions/source/file-settings.svelte.ts (new) | 121 | 880 | yes, the file the moved concern goes to |
| src/lib/state/workbench/rail-badges/rail-badges.svelte.ts | 416 | 880 | yes |
| src/lib/views/boards/projects/Projects.svelte | 425 | 520 | yes |
| src/lib/views/boards/collection/Collection.svelte | 472 | 520 | yes |
| src/lib/views/academic/present/acts/filter.svelte.ts | 199 | 880 | yes |
| src/lib/data/sources/config/settings/reader.ts | 286 | 880 | yes |
| src/lib/data/sources/config/settings/files.ts | 576 | 880 | yes |
| src/lib/data/sources/config/editor-options.ts | 253 | 880 | yes |
| src/lib/data/sources/config/sections/focus.ts | 158 | 880 | no: the reader of `staleLag` and the LinkedIn mark, see below |
| src/lib/state/boards/board/stats.ts | 118 | 880 | no: the reader of `venue_conc_warn` that `boardStats` runs on an open, see below |
| docs/diagrams/channels, layer-state, layers, writes (.dot, .svg) | generated | | yes |

`ls src/lib/state/sessions/source | wc -l`: 9 (limit 10). `diff -rq ../migration-O202-base/src src` lists the 11 changed files above and `Only in src/lib/state/sessions/source: file-settings.svelte.ts`.

Paths on the write list the step leaves unchanged, each because the reading found nothing to change there: `src/lib/views/sources/repositories/diff/DiffSection.svelte` and `Diff.svelte` (the fault is DiffEditor's effect; `hideUnchanged` is already a `$derived` in DiffSection's output), a helper file of `src/lib/ui/controls/editor/diff/` (DiffEditor fits at 520), `src/lib/shell/rail/RailPages.svelte` (item 5), `src/lib/data/sources/config/catalog/options.ts` (`catalogOf` is used as it is), `src/lib/state/boards/focus.ts` (see the premise below), `src/lib/views/shared/prose/editor/source-options.ts`, `src/lib/state/client/context.ts`, `src/lib/views/shared/links/FileBarActions.svelte`, `src/lib/views/sources/file/File.svelte` (all four read `paintLimit`, `repoSettings` and `programApps` through the selectors, which now hand the kept catalog in).

## Judgment calls the brief left open (each reversible)

Item 1, the effects of DiffEditor.svelte, each with what it reads and whether it had the fault:

- `:315` texts: `models`, `diff`, `kit`, `original`, `modified`, `changes` (getters over `file`, which is `sides[index]`, not the view state). No fault; it calls none of `updateOptions`, `grown`, `save` on a rerun with equal texts.
- `:338` language: `models`, `kit`, `language` (a `$derived` string in DiffSection). No fault.
- `:348` hideUnchanged: `hideUnchanged` (DiffSection's `$derived` `$1` of `unchanged && !endings`, a boolean). No fault.
- `:357` side by side: had the fault (`mode` is `$.get(view).mode`); now reads `sideBySide`, a `$derived` boolean, so a write that keeps the mode reruns nothing.
- `:367` drawn: `diff`, `drawn` (`$state` set by `layoutWatch` to a string; an equal string notifies nothing). No fault.
- `:372` options: `options` (DiffSection's `$derived(diffOptions(resolved, editorOptions()))`, over the file, the root, the config, the folders; not the view state). No fault.
- `:379` comment gutter: `kit`, `diff`, `drawn`, `offering` (`$derived` boolean). No fault; calls none of the three.
- `:397` palette actions: `kit`, `diff`, `drawn`, `offering`, `commentLabel` (DiffSection's `$derived` `$3`). No fault.
- `:414` extension: `extension` (DiffSection's `$derived`), `kit`, `diff`, `models`. No fault.
- `:421` paint: `painting` (`$derived` string), `codeTheme`, `kit`, `diff`. No fault.
- `buildWhenHosted` (`:210`, kit/built.svelte.ts:14-20) reads `view` only inside `untrack` in a promise. `onDestroy` and `keeper.close` are unchanged.

Item 2, the memo keys and names (all in `entities.reads`, composed per client; `unreceived` is `Object.freeze({})` made inside `createSelectors`, one per store):

| Name | Owner | Empty | Same key twice | Colliding |
|---|---|---|---|---|
| `board preset <view> <generation>` | the `config` payload, `unreceived` before its first message | view `''` gives `presetFor('')`, the row keyed `''` or the first board, as before | the same view id from two boards gives the one kept preset | the generation is the last word and holds no space, so the name is one view and one generation; it starts with `board`, which no other name on that owner does |
| `ids board preset <view> <JSON of ids> <generation>` | same | `[]` gives a preset that takes no project, as `awaitingPreset([])` | two tabs with the same id list share one preset of the same content; different names with different ids keep their own | starts with `ids` |
| `options catalog` | the `config` payload | no input part | one per payload | no other read names it |
| `paint limit` | the `config` payload | no input part | one per payload | no other read names it |
| `board items` | the preset object, then a private `createReadMemo` per preset keyed by the `portfolio` payload, then a private one keyed by the `sessions` payload or `unreceived` | a null portfolio answers `[]`, kept nowhere | one items array per preset, snapshot and sessions | no other read uses a preset as owner (`grep -rn "reads.held" src/lib` lists, besides the step's own, `idents.ts:90`, `radar.ts:190`, `view-source.ts:55`, `cross-links.ts:262`, whose owners are an entries list, a projects map, a `collections:` list value inside the config and a words object, none of them a payload or a preset); the two inner memos are reached by no other read |

The afterReceive window: a preset read between `receive` and `installConfig` is kept under the generation before the install (`configGeneration()` is raised by `configInstalled`, socket.svelte.ts:402, after `setVocab`, `:396`), so the next read after the install makes a new preset in the new words; the page's seed (`seedConfig`, `:413-419`) is received after `install.ts:36-38` installed the same words. Every path is synchronous: a payload replaced by a message is a new owner, so nothing in flight or superseded reads an old answer. No caller changes an items array or an item in place: `grep -rn -E "items\.(sort|reverse|splice|push|pop|shift|unshift|fill|copyWithin)\(" ...` over the consumers prints only `picks.svelte.ts:309` and `session-list.ts:129,134` (other arrays), and the `.sort(` hits in `state/boards` are on arrays made by `filter`, a spread or `new Set` (facets.ts:160-192, :386, card-order.ts:97).

The Map's preset at `Collection.svelte:191` and `filter.svelte.ts:99` is a `$derived` per component, as `Map.svelte:104` holds it, so each pane joins once per config payload and hub words; a shared selector would make the three panes share one join, which I did not build, to keep the store's surface as it is. `idsBoardPreset` is a new selector the Projects view reads for the Awaiting and record boards.

Item 3, the catalog readers. Through the kept catalog: `paintLimit` (all four readers: Source.svelte:184, DiffSection.svelte:245, Editor.svelte:176, context.ts:368 reach it as `selectors.paintLimit`), `programApps` (FileBarActions.svelte:50, File.svelte:401, tab-menu-state.svelte.ts:103, picks.svelte.ts:296, CardDocs.svelte:151, EntryLink.svelte:43), `repoSettings` (`parseRepoSettings` -> `readLanguages` -> `languageFields` -> `settingEntry`), `staleLag` (`focusNumber`), `editorOptions` (`readEditorOptions` reads the catalog once for its three reads), `boardStats` (`stats` -> `focusNumber`), and the LinkedIn mark of the rail (`linkedinBadgeGlyph`, rail-badges.svelte.ts:271). Each data reader takes `catalog` as a last optional parameter whose default is `catalogOf(config)`, so the server and G13's tests call them as before. `BEHAVIOR` of reader.ts is exported for the callers that pass `catalog` after `file`. Catalog readers left as they are, with why a file open does not run them by my reading (not verified at run time): `drawnSections` (Focus.svelte:127, a `$derived` over `configMap()`), `venueWarn` and `attention` (CommandCenter.svelte:87, :94, over config, snapshot and the clock), `ticker` and `manifestsBehind` (Focus's `page` behind `folds`, which keeps its value for an unchanged instance; `awaitingTake` in Projects.svelte:182-187 on the minute clock and the tab's layout state), `venueUsers` (Venues.svelte:144, RegistryPageCard.svelte:78), `fileIconAtArrow` (Tree.svelte:128), `websiteSection` (EntryFields.svelte:181), `confirmDelete` (on a press), `latexBuild` (on a save), `appsSettings` (context.ts:746, an app frame's limited calls), `entryTheme` (appearance.ts:377, on install), the Settings view and `hub-settings.svelte.ts:184`.

Item 4, the move. The concern moved is the settings of files and of the source editor read out of the `config` payload: the catalog, the paint limit, the editor's options, the language map, a repository's settings, the program apps, in `src/lib/state/sessions/source/file-settings.svelte.ts` (`createFileSettings`, type `FileSettings`). Its one importer is `src/lib/state/client/selectors.svelte.ts`, which spreads it into the store, so every reader keeps its selector name. The comments it could make false: `presets.ts:108-110` (the sessions facet, still in the selectors), `terminals.svelte.ts:111-113` and `transcript.svelte.ts:44-46` (the type re-exports, still in the selectors): all still true. `state/sessions/source` sits below `state/client` in the layer order (tests/checks/imports/order.ts), and the folder holds the source tabs' state; the file name says what it holds.

Item 5, RailPages.svelte. After items 2 and 3, `badgeFor` per layout change reads kept presets and items and computes linear counts over them (`boardCells` filters the kept items per category, twice per board: once for the title and once for the cells; `railCount` maps the kept projects; `matchedEntries`, `allFindings` and `sessionRows` are linear), and reads no catalog. No other full recompute, so it is unchanged.

The comments, each marked: reader.ts head still true, `settingEntry` and `settingReader` docs rewritten, `BEHAVIOR` doc still true; files.ts head still true, `openSettings`, `programApps`, `paintLimit` docs rewritten; sections/focus.ts head still true, `focusNumber` doc rewritten; editor-options.ts head still true, `readEditorOptions`, `editorOptions`, `parseRepoSettings` docs rewritten, `languageFields`, `readLanguages` docs still true; stats.ts head still true, `stats` doc rewritten; selectors.svelte.ts head rewritten, `board` doc rewritten, `heldPreset` doc new, the type's `idsBoardPreset` doc new, `boardPreset`, `staleLag`, `boardStats`, `boardItemOf` docs still true; file-settings.svelte.ts head new, its doc comments carried over unchanged; rail-badges.svelte.ts head still true, `catalog` doc new; DiffEditor.svelte head still true, `sideBySide` doc new; filter.svelte.ts head still true, `mapped` doc new; Collection.svelte head still true, `mapped` doc new; Projects.svelte heads still true; `entities.svelte.ts:13-15` still true; `shapes.ts:82` still true; `read-memo.ts:1-6` still true; `docs/HELP.md:31` still true. No document names a line of the changed files.

The grep after the renames (`grep -rn -E "editorPaintLimit|languageMapNow|editorOptionsNow|programAppsOf|repoSettingsOf|idsBoardPreset|createFileSettings|file-settings" src tests config docs README.md`): hits only in file-settings.svelte.ts, selectors.svelte.ts, Projects.svelte and the regenerated `docs/diagrams/channels.dot`; nothing stale.

## The cases read again (after the change)

- Case 1 (look; proof is the look). `:357` reads `sideBySide`; a write that keeps the mode makes `view` new and `$.get(view).mode` equal, so the `$derived` keeps its value and the effect does not rerun: no `grown`, no `save`, no `onview`, no timer. After the first view state is kept, no write.
- Case 2 (look). Scroll events reach `save` -> `viewed` as before: at most one write per 400 ms, the last within 400 ms of the end; that write reruns nothing, so none after.
- Case 3 (look). The press writes the mode; `sideBySide` flips, the effect sets `renderSideBySide` and calls `grown` -> `save`; `drawn` changing and `onDidContentSizeChange` call `grown` again inside the same 400 ms wait, so one view state write follows; it keeps the mode, so none after.
- Case 4 (look). `close`, `onDestroy` and `updated` unchanged: the reopened pane shows the last scroll and caret.
- Case 5 (look). Per board view the four hooks call `boardPreset(view)` -> `heldPreset` -> the kept preset for the unchanged config payload and generation, and `board(preset)` -> the kept items for the unchanged preset, portfolio and sessions. No `presetFor`, no `boardItems`.
- Case 6 (look). `boardItemOf` reads kept presets (selectors.svelte.ts:517, :520) and joins one project through `boardItemFor`; the Collection and deck panes read their pane's `mapped` preset, made once per config payload and words, and `board(mapped)` answers the kept items; the deck bar's `boardStats` reads the kept catalog. No `presetFor`, no `boardItems`.
- Case 7. A new portfolio payload is a new owner in the preset's memo: the next `board(preset)` joins once; the count and cells change at that message.
- Case 8. A new config payload is a new owner: presets are made again; a read before `installConfig` is kept under the old generation and not reused after it. A message that changes only hub words is a new config payload too and raises the generation. The tone and cells follow at the message, in its words.
- Case 9. A new sessions payload is a new key in the snapshot's memo: the next read joins once, with the live sessions facet.
- Case 10. Two Awaiting tabs for different names give different id lists, so different names and presets, each with its own items.
- Case 11 (look). The catalog is kept per config payload (`options catalog`); every reader the open runs reads it from there. No `readCatalog`.
- Case 12. A new config payload has no `paint limit` yet: the next open reads the new `editor.paint_limit_kb` from that payload's catalog.
- Case 13. No config payload: `paintLimitNow` answers null (file-settings.svelte.ts:69-71), G107's test passes (quoted above). No portfolio: `[]`. No sessions: the items are kept under `unreceived` and joined once more when sessions arrives, a new key.
- Case 14. As in the memo table: the empty id gives `presetFor('')`'s preset, the same id one shared preset, and no name reaches another read's answer.
- Case 15 (look). The same functions over the same inputs draw the badges, counts and tabs.

## Host- or user-visible changes

None expected and none made. For the look: the Repositories view's diff pane over a change, left without input for 30 s, should show no `setInstanceState` of the pane after the first and no recurring long frame (before: a write every 459 to 483 ms); the four project boards on the rail, a project tab, a collection pane and a deck pane should draw the same badges, counts, cards and cells as on main; opening a text file should show 0 ms under `boardItems`, `presetFor` and `readCatalog` in the CPU profile; a file above `editor.paint_limit_kb` should open plain and one under it in colour.

## Anything in the brief that was wrong or impossible

- The brief places `staleLag` at `src/lib/state/boards/focus.ts:33`. That line is an import (`sed -n '29,36p' src/lib/state/boards/focus.ts` shows the `vocab-keys.ts` import). The reader is `focusNumber` at `src/lib/data/sources/config/sections/focus.ts:31-37` (on the base), which `staleLag` and the LinkedIn mark call. The step changes that file, outside the write list; `src/lib/state/boards/focus.ts` is unchanged.
- The case 6 reading found `boardStats` on the open path of a deck pane (`work` reruns on any instance state write, page-state.svelte.ts:413-424), so `src/lib/state/boards/board/stats.ts`, outside the write list, takes the catalog too.

## Limitations and sharp edges

- `ids board preset` names stay with a config payload, one per distinct id list and generation an Awaiting or record tab held, until the payload is replaced.
- The presets kept under `unreceived` (before the first config message) stay for the life of the store, one per view id asked.
- Each of the Map, a Collection pane and a deck pane keeps its own Map preset, so the three join the board once each per config payload and words.
- `boardCells` runs twice per board on a layout change (title and cells), a filter over kept items.
- The catalog readers listed under item 3 as left alone still read the catalog per call; my reading is that a file open does not run them, which the look's `readCatalog` counter would show otherwise.
- The two client test files load only with the scratch allow config in this worktree, and five whole-tree checks need more than 5 s on this machine; both are environmental and named above.
- `.agents/scratch/` is removed before this report is handed back.
