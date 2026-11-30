# Step O202 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O202, base b57c7856a)

## Verification (rerun by the reviewer)

```
F = the 12 changed source files (editor-options.ts, sections/focus.ts, settings/files.ts, settings/reader.ts, board/stats.ts, selectors.svelte.ts, rail-badges.svelte.ts, DiffEditor.svelte, filter.svelte.ts, Collection.svelte, Projects.svelte, file-settings.svelte.ts)

npx prettier --check "${F[@]}"
  Checking formatting...
  All matched files use Prettier code style!
  prettier exit 0
npx eslint "${F[@]}"
  (no output) eslint exit 0
ASCII gate of spec.md over "${F[@]}" and the four changed .dot files
  (no output) ascii exit 0
npm run check
  1796031212583 COMPLETED 4694 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
npm run diagrams
  not run: it writes the diagram files and this review changes nothing. tests/checks/diagrams/diagrams.test.ts was run instead (below) and passed "are what the source gives now, each file byte for byte".
npx vitest run tests/state tests/data tests/views tests/shell --maxWorkers=4 --reporter=dot
  FAIL  |client| tests/views/sources/source/latex-keys.client.test.ts
  FAIL  |client| tests/views/sources/source/save-key.client.test.ts
  Error: Denied ID /Users/axelfaes/workspace/oculus/node_modules/@shikijs/themes/dist/andromeeda.mjs?url
  Test Files  2 failed | 177 passed (179)
  Tests  2691 passed (2691)
  (the same run at nice -n 10 was refused by the permission system; this is the plain form)
npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports --maxWorkers=4 --reporter=dot
  Test Files  4 failed | 10 passed (14)
  Tests  5 failed | 151 passed (156)
  each failure: Error: Test timed out in 5000ms. (diagrams byte for byte, diagrams stale, palette page, catalog file keys, history in comments)
the four files alone, --maxWorkers=1: the same five time out at 5000ms
the four files alone, --maxWorkers=1 --testTimeout=120000:
  tests/checks/diagrams/diagrams.test.ts      Test Files 1 passed (1)  Tests 47 passed (47)
  tests/checks/diagrams/palette.test.ts       Test Files 1 passed (1)  Tests 1 passed (1)
  tests/checks/source/catalog-file-keys.test.ts Test Files 1 passed (1) Tests 1 passed (1)
  tests/checks/source/history.test.ts         Test Files 1 passed (1)  Tests 6 passed (6)
sh utils/unused-exports.sh > scratchpad/unused-now.txt; diff ../migration-O202-base/unused-exports.txt scratchpad/unused-now.txt
  exit 0, diff exit 0 (base list 335 lines)
history-word grep over the comment lines the diff adds and the new file
  6:+ * which is the page's before the config channel's first message, ... (focus.ts)
  51:+     * before, so the next read after the install makes it again ... (selectors heldPreset)
  75:+// Before the config channel's first message there is no payload: ... (file-settings head)
  81:+    /** The options catalog of the `config` payload, empty before its first message. */
  82:+    /** The merged config the `config` channel delivered, an empty map before its first message. */
  each an order of messages at run time, none a history of the code; the same five the report judges
wc -l: DiffEditor.svelte 520, selectors.svelte.ts 874, file-settings.svelte.ts 121, Projects.svelte 425, Collection.svelte 472, filter.svelte.ts 199, editor-options.ts 253, sections/focus.ts 158, settings/files.ts 576, settings/reader.ts 286, board/stats.ts 118, rail-badges.svelte.ts 416; ls src/lib/state/sessions/source | wc -l: 9
git status --short: no file under tests changed or added

The report's evidence commands, rerun:
the case-run program `node -e "const { compile } = require('svelte/compiler'); ..."` over DiffSection.svelte and Diff.svelte
  Diff.svelte 603 get mode() { | return $.get(view).mode;
  Diff.svelte 659 get view() { | return $.get($8);
  Diff.svelte 631 get unchanged() { | return $.get($5);
  DiffSection.svelte 603 get mode() { | return $$props.mode;
  DiffSection.svelte 611 get hideUnchanged() { | return $.get($1);
  DiffSection.svelte 631 get options() { | return $.get(options);
  DiffSection.svelte 651 get oncomment() { | return $.get($2);
  DiffSection.svelte 668 get extension() { | return $.get(extension);
  all as the report quotes
grep -rn "reads.held" (as `reads\.held\|\.held(` over src/lib): idents.ts:90, radar.ts:190, view-source.ts:55, cross-links.ts:262 besides the step's own, as the report says; no other read names 'board preset', 'board items', 'options catalog' or 'paint limit'
the premise check `sed -n '29,36p' src/lib/state/boards/focus.ts`: line 33 is inside the vocab-keys import, as the report says; staleLag calls focusNumber of data/sources/config/sections/focus.ts
the deck pane's rerun claim: page-state.svelte.ts:412-425 `changeViews` builds `const views = { ...held.views }` and sets `held.views = views`; ui.svelte.ts:416-418 `instanceState(id)` returns `deps.state.views()[id]`, so every instance state write reruns filter.svelte.ts's `work`, then `bar`, then `boardStats`: reproduced
the in-place grep of the report is written with "..." for its paths and cannot be rerun as written (Proof 1); my own grep of the seven `board(` callers and every `.sort(`/`.reverse(`/`.splice(` under state/boards, views/boards, views/structure/map and the Present filter found no in-place change of a kept items array (facets.ts:160-192 and :386 sort arrays made by filter or a spread)
the scratch allow config run of the two client test files: not rerun, the config is gone (`ls .agents/scratch`: No such file or directory)
```

## Verdicts

Items of the brief's "What to build":

- 1: holds. DiffEditor.svelte:355-363 `const sideBySide = $derived(mode === 'side');` and the effect reads `sideBySide`, so a write that keeps `view.mode` recomputes the derived to the same boolean and reruns nothing. The reading of the other nine effects agrees with the report: `:315` reads `original`, `modified`, `changes` (getters over `$$props.file`, which is `sides[index]`, not the view state); `:338` a `$derived` language; `:348` DiffSection's `$derived` `$1`; `:367` `drawn`, a `$state` string; `:372` DiffSection's `$derived(diffOptions(resolved, editorOptions()))`, whose inputs do not move on a view write; `:379` and `:397` `offering` (a `$derived` boolean) and `commentLabel` (`$.get($3)`); `:414` DiffSection's `$derived` extension; `:421` the `$derived` string `painting` and `codeTheme`. `view` is read only in `build` inside `untrack` (kit/built.svelte.ts:14-20). `onDestroy` and the keeper are unchanged. 520 lines.
- 2: holds. selectors.svelte.ts:339-353 (`heldPreset`, `boardPreset`, `idsBoardPreset`) keep presets in `entities.reads` under the `config` payload with the generation in the name; `:360-368` `board` keeps items under preset, then portfolio payload, then sessions payload or the frozen per-store `unreceived`; a null portfolio answers `[]` unkept; `boardItemOf` (`:510-521`) reads `boardPreset`; Collection.svelte:191 and filter.svelte.ts:99 hold `mapPreset` in a `$derived`; Projects.svelte:195-199 uses `idsBoardPreset`. `grep -rn 'presetFor(\|boardItems(\|mapPreset(\|awaitingPreset(\|recordPreset('` leaves only these makers. Names checked (memo table of the report reproduced by reading).
- 3: holds. file-settings.svelte.ts:58-75 keeps the catalog and the paint limit per `config` payload; the data readers take `catalog` last with `catalogOf(config)` as default (reader.ts:189-213, files.ts, editor-options.ts, sections/focus.ts, stats.ts); every client reader of `catalog()` is `paintLimit`, `editorOptions`, `programApps`, `repoSettings`, `boardStats`, `staleLag` and the LinkedIn mark. Before the first config message `paintLimitNow` returns null (file-settings.svelte.ts:70-71).
- 4: holds. selectors head comment rewritten (`:1-22`); the file and editor settings moved to `src/lib/state/sessions/source/file-settings.svelte.ts` (121 lines, folder 9 items), one importer, selectors.svelte.ts at 874. presets.ts:108-110, terminals.svelte.ts:111-113 and transcript.svelte.ts:44-46 still true. One new doc comment in the moved file is false (Standards 1).
- 5: holds. RailPages.svelte unchanged; on a layout change `badgeFor` reaches `boardBadge`, `boardBadgeTitle`, `boardCells` and `boardRail` (rail-badges.svelte.ts:162-185, 331-338), which now read kept presets and items and do linear counts; `countRow` reads `config.counts` with no catalog.
- 6: holds by reading: every kept answer is the same function of the same inputs, and the inputs are in each key. The look proves it.

Cases of the brief's "Cases":

- Case 1 (look): met by reading. The look must show, over 30 s idle with a diff pane, no `setInstanceState` of the pane after the first and no recurring 50 to 86 ms timer frame.
- Case 2 (look): met by reading. The look must show writes at most every 400 ms during the scroll, the last within 400 ms of its end, then none.
- Case 3 (look): met by reading. The look must show the mode write, one write 400 ms later, the editor inline, then none.
- Case 4 (look): met by reading; `close`, `onDestroy`, `updated` unchanged. The look must show the moved pane at the last scroll and caret.
- Case 5 (look): met by reading; all four rail hooks hit the memo. The look must show 0 calls of `boardItems` and `presetFor` during an open with the four boards on the rail.
- Case 6 (look): met by reading; `boardItemOf` reads kept presets, the Collection and deck panes their `mapped` derived, which moves only with the config payload and the generation (`vocabOf` -> `wordsOf` reads `configGeneration()`, tones.ts:189-190, and `mapPreset` calls `words()` eagerly, presets.ts:646-647). The look must show 0 calls of `boardItems`/`presetFor` during an open with a project tab, a collection pane and a deck pane.
- Case 7: met by reading; a new portfolio payload is a new owner in the preset's inner memo, and every caller of `board` tracks `entities.portfolio()`.
- Case 8: met by reading; a new config payload is a new owner; `installConfig` raises the generation after `setVocab` (socket.svelte.ts:392-403), so a read in the window is kept under the old generation's name and not read after.
- Case 9: met by reading; a new sessions payload is a new key in the snapshot's memo.
- Case 10: met by reading; different id lists give different names (`JSON.stringify(ids)`), so different presets and items.
- Case 11 (look): met by reading; no client reader on the open path reaches `catalogOf` besides through the kept catalog (point 8 below). The look must show 0 calls of `readCatalog` during an open.
- Case 12: met by reading; a new payload has no `paint limit` entry, so the next read takes the new `editor.paint_limit_kb`.
- Case 13: met by reading (null paint limit, `[]` board, sessions under `unreceived` then a new key). The G107 test `save-key.client.test.ts` is not verifiable in this worktree: it fails to load (Denied ID, above); it runs at landing.
- Case 14: met by reading; `presetFor('')` under name `board preset  <gen>`, one preset per id, no name shared with another read.
- Case 15 (look): met by reading. The look must show the same badges, counts and tabs after a reload with a diff pane, the four boards and five source tabs.

The eight points the review was asked to look at hard:

1. Read-memo keys: no stale input found. `presetFor`, `idsPreset` and `mapPreset` read only the config map and `vocabOf` (presets.ts:534-555, 584-610, 642-664). `boardItems` reads the snapshot, the preset, `sessionsOf` -> `grouped()` -> `entities.sessions()` only, and the tones, text and glyph catalogs (items.ts:14, facets.ts:21, lines.ts:362), each of which reads `configGeneration()` first, which is in the preset's key. `grep 'Date.now\|new Date()'` over the board join finds none (items.ts:254 formats a stored date). The catalog and the paint limit read only `payload.config`. A caller whose preset comes from a `$derived` tracks config and generation through that derived, so a memo hit loses no dependency.
2. `ids board preset` growth: one entry per distinct id list (and generation) under the live config payload; a list with the same ids gives the same name and the same preset, so entries grow only when the set of awaited projects changes. Judgment: bounded by distinct lists in one config payload's life, low; the report states it as a limitation. The rule of `idsPreset` depends on the ids, the config and the words only.
3. `configGeneration()` in `heldPreset` is read in the caller's reactive scope, so the caller tracks `held.generation` and reruns on a push; read in a handler it is a plain number. The window behaves as the comment says.
4. `mapPreset` derived: tracks `entities.config()` and the generation, so new words give a new preset. `createFilter` is called during Present.svelte's init (Present.svelte:150) and registers `$effect`s itself, so a `$derived` there is legal.
5. DiffEditor: see item 1; `sideBySide` follows a real mode change; 520 lines.
6. `catalog()` returns a fresh `{}` per call before the first config message; its readers pass it straight to a data reader that throws `noRule` and answers null or `{}`; none keys on it or compares it.
7. Data-layer signatures: every new parameter is last and optional with the old behaviour as default; server callers (`repo-save.ts:46`, `formatting.ts:40`, `open-fixture.ts:19`) and the G13 tests call the old arity, and `tests/data` passed. `BEHAVIOR` is exported because the callers pass `catalog` after `file`; it is imported by editor-options.ts, sections/focus.ts and files.ts.
8. Open-path readers: the source tab, its editor, the status bar's tab facts, the save rules (context.ts:363-374), the file bar, the tab's menu (tab-menu-state.svelte.ts:103) and the explorer's row menu reach `paintLimit`, `editorOptions`, `languages`, `repoSettings` and `programApps` through the selectors, now over the kept catalog. The remaining client `catalogOf`/`settingReader` call sites are a `$derived` (Tree.svelte:128, Focus.svelte:127, Settings.svelte:264, AppFrame.svelte:109), a press, a save (latex.svelte.ts:243), an install (appearance.ts:377) or server findings; none runs on a text file open by reading.

## 1. Spec

- `.scratch/migration/agents/reviews/O202-report.md`, DONE / NOT DONE: "The last round of checks ran twice"; what is wrong: spec.md Token discipline allows the last round once, and again only after a red line in a file the step changed; it ran again after a change made after the last round; failure scenario: none in the code; the cost is a second full round of checks; verdict: none.
- `src/lib/data/sources/config/sections/focus.ts` and `src/lib/state/boards/board/stats.ts`, outside the write list: both needed. The brief's premise put `staleLag` at `src/lib/state/boards/focus.ts:33`, which is an import line; the reader is `focusNumber` of sections/focus.ts. `stats.ts` is on a file open's path through the deck pane. No finding.

## 2. Proof

- `.scratch/migration/agents/reviews/O202-report.md`, item 2 judgment: the in-place grep's paths are elided with "...", so it cannot be rerun as written; the reviewer's grep of the seven `board(` callers and of every in-place sort under the board consumers found none, so the claim holds; failure scenario: a later reader cannot rerun the proof the safety of the shared array rests on; verdict: none (claim reproduced).

## 3. Standards

- `src/lib/state/sessions/source/file-settings.svelte.ts:41`: "/** The settings of files and of the source editor, each read once per message it depends on. */"; what is wrong: a sentence the change makes false: `programApps` (`:94-96`) runs `appsOf(settingReader(...))` and builds a new map on every call, and `repoSettings` (`:99-101`) parses the YAML text on every call; only the catalog, the paint limit, the editor's options and the language map are read once per message. The selectors head comment (`selectors.svelte.ts:10-15`) puts the same six under "kept once per message instead". The file's own head comment (`:7-15`) is accurate; failure scenario: a reader trusts the type's doc, keys a memo or a `$derived` comparison on `programApps()`'s object or calls `repoSettings` per row as if it were free; verdict: item 4 partial on its comment until the doc says which settings are kept and which are read per call over the kept catalog (a one-line fix at landing).

## 4. Behaviour

- none. Kept answers are the same values at the same messages; the items array is now shared between callers, and no caller changes it in place (Proof 1).

## Declined to judge

- `npm run diagrams`: not run, since it writes files; `tests/checks/diagrams/diagrams.test.ts` passed byte for byte at `--testTimeout=120000`. Diagram sample read: channels.dot/channels.svg gain the node `state/sessions/source/file-settings` with edges from `ch apps` and `ch config` and lose one port on `state/client/selectors`; layers.dot/.svg `state to data` 585 -> 586; layer-state.dot `state/client to layer data` 32 -> 27; writes.dot is renumbered by the new `BEHAVIOR` import edges.
- The two `*.client.test.ts` files, G107 among them: they fail to load in this worktree (`Denied ID`); they run at landing.
- The five check tests that time out at 5000 ms: passed only with `--testTimeout=120000` on this loaded machine; landing's `npm run test:quick` runs them at their own setting.
- Cases 1 to 6, 11 and 15 at run time: a look on a scratch server with the probe and the counters.
- The memory growth of `ids board preset` entries over a long session: judged by reading, not measured.

## Closed

- Spec 1: no change; the second round cost checks only.
- Spec 2: no change; both files were needed, and the booking names them as paths outside the brief's list.
- Proof 1: no change; the reviewer's own grep of the seven `board(` callers and of every in-place sort under the board consumers reproduced the claim.
- Standards 1: fixed at landing, the doc comment of `FileSettings` says which settings are kept once per message and which are read per call over the kept catalog, and the selectors head comment says the same.

Usage: aeadd78eec526e8a9, claude-opus-5-5, 258361 tokens, 88 tool uses, 16m 46s.
