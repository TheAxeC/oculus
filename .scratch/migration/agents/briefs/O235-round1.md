# O235, repair round 1

Read `agents/spec.md` first, then the brief `agents/briefs/O235.md`, then the refuter's report `agents/reviews/O235-refuter.md`, then this file. Work in `.agents/worktrees/migration-O235` only. Run no git command that changes state; `git status`, `git diff` and `git show` are fine, and a file is moved with `mv`. Write nothing outside the worktree: not the session scratchpad, not `/tmp`, not the main checkout. A helper that only prints lives under `.agents/scratch/` in the worktree and is removed before the report. No file-changing script, `sed -i`, `perl -i` or inline program: every edit goes through your edit tool, hit by hit. A shortcut is a finding, a narrower reading of an item among them; the size of the work and the time it takes are not reasons to hand an item back.

The round has two parts: A, the findings of the review, each with its ruling; B, two parts the user added to O235 for this round (`plan.md` Rulings, "O235 round additions"). Every item is built in this round; there is no later round for O235.

## A. The review's findings

A1. Publish waits in the group menu (Behaviour 1, item 5 violated). In the Repository group's menu, the Publish row for a repository with several remotes opens a submenu (`src/lib/ui/menu/MenuList.svelte:219-224`, `DropdownMenu.SubTrigger`), and the SubTrigger ignores `disabled`, so a second publish can start while one runs. A row with `items` that is disabled, inert or waiting takes no press and opens no submenu, drawn in the disabled look the menu's other rows use; a waiting row turns its glyph as the sync row does. Fix it in `MenuList.svelte` for every submenu row, not for Publish alone. Case: a branch with no upstream in a repository with two remotes; while a publish runs, the Repository menu's Publish row opens nothing.

A2. A malformed member is worded readably (Behaviour 2). `src/lib/data/sources/config/sections/status-groups.ts:111` words a member with `String(member)`, which gives `[object Object]` for a map or a list. Word it as the glyph beside it is worded (`JSON.stringify`, `:159`). Case: `members: [{ id: host }]` gives `status_groups: Connections: no bar item {"id":"host"}`, a row of `status-groups.test.ts`.

A3. A group's words come from its members, not its name (Behaviour 3). `src/lib/shell/status/entries/groups.ts:104-108` chooses a group's words by its name. Choose them by what the group holds: a group holding `repository` or `branch` takes the repository words; a group holding `language` takes the language as its words; any other group takes its members' attention words, then their busy words, joined by `, ` (today's Connections rule). Write the rule in the module's head comment. Cases: a workspace group named Repository with members `[problems, findings]` draws the attention and busy words of those two, not an empty word; the shipped File renamed to Editor still draws the language.

A4. The two short comment lines (Standards 1): rewrap the paragraphs at `src/lib/views/system/workbench/Settings.svelte:28` and `src/lib/views/system/workbench/settings/scopes/WorkspaceRows.svelte:7` whole at 100 columns.

A5. The report (Spec 3, Spec 5). The rewritten report quotes the source of any case-run program it used beside its output, and its file table lists only files the diff changes (`AppItems.svelte` is unchanged).

## B1. The Sessions view keeps every session until it is archived

What is on the tree. The server reads only transcripts written in the last two days and at most the 40 newest (`src/lib/server/root/watch/sessions.ts:87-88`, `WINDOW_DAYS = 2`, `MAX_SESSIONS = 40`; `src/lib/server/transcripts/stores.ts:30`, the cutoff; `src/lib/server/sessions/stores/transcripts.ts:60-61` and `scan`, `takeNewest`). The scan publishes one list on the `sessions` channel. An archived session is a record with `hidden: true` (`src/lib/server/sessions/overrides.ts`, `~/.oculus/sessions.json`; `mergeLive` sets `record.hidden`), and the list's Archived choice shows those (`src/lib/views/sessions/session-list/session-list.ts`, `list-rows.svelte.ts`). A session older than the window is never read, so the Archived choice cannot show it.

What must hold when it is done:
1. No session leaves the list because of its age. A session leaves the list only when the reader archives it, and the Archived choice shows every archived session, of any age.
2. The newest batch is what the channel publishes and keeps live, as today: the two-day window and the cap of 40 become the first batch, not a limit. Older sessions are read on demand, a batch at a time, newest first, through the same fold and the same cache (`~/.oculus/transcript-cache.json`), so a session read once is not folded again.
3. At the end of the list, while older sessions exist that the page has not loaded, a row "Show older" loads the next batch. The row follows the look of the list's other rows (its group heads and rows, `SessionList.svelte`); it is no button of a new kind.
4. The filter menu (`session-list.ts:192-205`, sections State and Agent) gains a third section, "Last active", after them, with the choices Any time, Today, Last 7 days, Last 30 days and Older (older than 30 days), one choice at a time, Any time by default, kept where the other filter choices of the tab are kept. A session's last activity is its transcript's last write, the time the list already sorts by. A choice that needs sessions not yet loaded (Last 30 days, Older, and the Archived choice) loads the batches it needs before it draws, so a choice never shows a partial list; while they load the list says so in the words the list uses while its first scan runs.
5. The words are catalog keys in `config/text/views/sessions/session-list.yml`: `show_older: Show older`, `filter_active: Last active`, `active_any: Any time`, `active_today: Today`, `active_week: Last 7 days`, `active_month: Last 30 days`, `active_older: Older`.
6. Nothing writes to the transcripts or to the overrides file except the reader's own archive, pin and rename, as today.
7. A test under `tests/server/sessions/` reads a store of transcript files with old and new times (written by the test into its own temporary folder, with `now` given) and shows that the first batch is the window's, that the next batch returns the older ones newest first, and that an archived old session is returned with `hidden: true`. A test of the filter's choice (a pure function over the rows and a `now`) shows each of the five choices keeping the right rows. Both are run on the unchanged tree first and fail there.

The research hub's sessions file already marks 159 sessions archived; nothing in this item changes that file.

## B2. Files dropped from Finder

What is on the tree. A drop from Finder onto the Files tree uploads files into the folder dropped on and refuses folders (`src/lib/views/shared/explorer/tree/drag.ts`, `outsideThings`; `src/lib/state/sources/explorer/acts/drop.ts`, `outsideVerdict`; `src/lib/views/shared/explorer/tree/menu/row-drop.ts`, `outside`). A pane takes only Oculus's own tab drags, by pointer events (`src/lib/shell/panes/PaneBody.svelte`, `DropLayer.svelte`, `src/lib/state/workbench/drag.svelte.ts`). The desktop bridge is `src/desktop/preload.cjs`, typed by `src/lib/state/shared/stores/desktop.ts`, its channels listed in `src/desktop/decide/channels.ts`. The app is Electron 44.5.1 (`package.json`). An untitled text tab and its Save As exist (`src/lib/state/workbench/layout/open/new-text-file.ts`, `src/lib/views/sources/source/save/untitled-save.ts`).

What must hold when it is done:
1. A folder dropped from Finder onto the Files tree is copied in whole, every file and subfolder under it, into the folder dropped on, by the same upload the files take; a name that exists there is answered as a dropped file of that name is answered today. The line that refused a folder (`files.drop_folder_refused`) goes, and its key with it. The files of a folder are read through the browser's file system entries (`webkitGetAsEntry`, `createReader`), which Chrome and the app both give. Case: a Finder folder holding `a.txt` and `sub/b.txt` dropped onto a folder of the tree gives that folder `<name>/a.txt` and `<name>/sub/b.txt`.
2. A file dragged from Finder over a pane draws the drop highlight a dragged tab draws there (`DropLayer.svelte`'s rectangle, the same edges and middle `PaneBody.svelte` reports). Dropped in the middle it opens as a tab of that pane; dropped on an edge it opens in a new split on that side, as a dropped tab does. Several files open as several tabs, in the order dropped. A folder dropped on a pane opens nothing and says so in a line.
3. In the app, the file opened is the file itself, by its path: the preload gives the page the path of a dropped file (Electron's `webUtils.getPathForFile`), added to the bridge and its type as one more call. A path inside a workspace folder opens as that folder's file, as opening it from the Files tree does; a path outside every folder opens the way a file outside every folder is opened today (find that path through the Open File and Open Folder code; if no such path exists for a file, say so in the report with the place you looked, and open it read-only by its path).
4. In a browser tab, where the page has no path, the file opens as a read-only copy: a tab labelled with the file's name, read-only, with a line above the content saying it is a copy of a dropped file and not saved anywhere, and a Save As control that writes it into a folder the reader picks, through the untitled tab's Save As. A text file opens in the source tab; a file of a kind another view draws (a picture, a PDF) opens in that view from the copy when the view can take content, and otherwise as the source tab's refusal for a file it cannot show. Nothing is written to disk until Save As.
5. A drop on the Files tree is the tree's, never the pane's: a drop on the tree uploads as item 1 and opens nothing.
6. The words are catalog keys in the yml file the source tab's other strings are in: `dropped_copy: A copy of a dropped file, not saved anywhere.` and `dropped_folder: A folder opens in the Files view, not in a pane.`, with Save As using the untitled tab's existing words.
7. Tests: the pure decision of what a drop on a pane does (a file, several files, a folder; with a path and without) as a function with its test under `tests/state/workbench/`; the folder walk of item 1 over a fake entry tree, under `tests/views/shared/` or beside the existing drop tests. Each run on the unchanged tree first, failing there. The look on landing settles the highlight, the tabs and the copy's line.

## Paths this round writes

Everything the brief's "Paths this step writes" names, and in addition:
- `src/lib/server/root/watch/sessions.ts`, `src/lib/server/transcripts/stores.ts`, `src/lib/server/sessions/**`, `src/lib/server/machine/threads/**`, a route under `src/routes/api/(sessions)/` for the older batches
- `src/lib/state/sessions/**`, `src/lib/views/sessions/session-list/**`, `config/text/views/sessions/session-list.yml`
- `src/lib/shell/panes/**`, `src/lib/state/workbench/drag.svelte.ts`, `src/lib/state/workbench/layout/open/**`
- `src/desktop/preload.cjs`, `src/desktop/decide/channels.ts`, `src/lib/state/shared/stores/desktop.ts`
- `src/lib/views/shared/explorer/tree/**`, `src/lib/state/sources/explorer/acts/drop.ts`, `src/lib/views/sources/source/**`, the text yml of the Files view and the source tab
- `tests/server/sessions/**`, `tests/state/workbench/**`, `tests/state/sources/**`, `tests/views/**`
- `docs/diagrams/*` through `npm run diagrams`, `tests/checks/tree/layer-rows.ts` only where a new import is allowed by an entry with its reason
- `.scratch/migration/agents/reviews/O235-report.md` (your worktree copy)

A file you need outside this list is changed and named in the report with why; the list is a choice, not a limit.

## Visible changes (word for word, for the report's before and after section)

- Sessions list, end of each group. Before: the list stops at sessions written in the last two days, 40 at most. After: a "Show older" row that loads the next batch.
- Sessions, Filter menu. Before: Agent, State. After: Agent, State, Last active (Any time, Today, Last 7 days, Last 30 days, Older).
- Sessions, Archived filter. Before: only archived sessions from the last two days. After: every archived session.
- A pane, while a Finder file is dragged over it. Before: nothing. After: the same highlight a dragged tab shows. Dropped in the middle, the file opens as a tab; on an edge, it opens in a split.
- A Chrome tab, a Finder file dropped on a pane. Before: nothing. After: a read-only tab of the copy, with a line saying it is a copy and a Save As button.
- Files tree, a Finder folder dropped onto a folder. Before: the line "Folders cannot be dropped in from outside: <name>". After: the folder is copied in whole.

## Verify before you report

From the worktree's root, after the last change, once:
1. prettier (`--ignore-unknown`) and eslint over every file the step changes; the character check `LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' <the changed files, local.yml and .svg left out>` printing nothing (accented letters in `config/defaults/appearance.yml` are allowed, as before); `npm run check` with 0 errors and 0 warnings; `npm run diagrams` once.
2. `env -u TMPDIR nice -n 10 npx vitest run tests/state tests/server/sessions tests/data/sources/config tests/views tests/ui tests/server/desktop <each other changed test file> --maxWorkers=4`, and `npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4`. A test that times out is run again alone and both runs are quoted. Never `npm run test:quick`.
3. `diff -rq .agents/worktrees/O235-base <the worktree>` over the folders the copy holds, each changed file inside the paths above or named in the report.
4. Each new test's failing run on the unchanged tree (the base copy, or the code before your change) is quoted.
5. `ps aux` shows no process of yours left running.

## Report

Rewrite `.scratch/migration/agents/reviews/O235-report.md` in your worktree: what is NOT done first; then a section per item A1 to A5, B1 and B2 with what changed and where (file and line), each case with its run; the before and after section above; every file changed outside the paths with its reason; the verify lines quoted as printed.
