# O235 round 4

Read `agents/spec.md` (its rule "No magic numbers" under "What every package obeys" binds every item below), the brief `agents/briefs/O235.md`, the round briefs `agents/briefs/O235-round1.md` to `agents/briefs/O235-round3.md`, the send-back `agents/briefs/O235-round-3-send-back.md`, and the review `agents/reviews/O235-refuter.md` with its last section, the run over round 3 and its send-back, then this file. Work in `.agents/worktrees/migration-O235` and nowhere else.

Axel's word (2026-12-21): this fourth round carries every finding of the review over round 3 and the two open items of your report. Each item below is built in this round; the size of the work, the time it takes and "it did not fit" are not reasons to hand one back. An item is handed back only when it cannot be built as written, with the run or the reference that proves it.

## Rules of this round

- You start no agent of any kind.
- No `git` command but `git status`, `git diff` and `git show`.
- No write outside the worktree: not `/tmp`, not the session scratch folder, not `.agents/scratch/`.
- No `cat >>`, `rm`, `cp` or `sed -i` on a source, test or config file: Edit, Write and `mv` only. A file is never restored from the base copy or a snapshot.
- A comment you edit is rewrapped as a whole paragraph at 100 columns.
- Every claim in the report about the tree (a name gone, a folder removed, a count) is quoted with the command that shows it, run after your last change. A claim you cannot show that way is not written.
- Every new or changed case has its first failing run on the code before its change quoted before the code changes. A case written after its code is a finding.
- No new hand-picked size, count or time limit on what the reader opens, edits, saves, uploads, searches, lists or sees, and no setting that sets one.

## The limits still in the code

Each of these limits what the reader gets. Remove it with every use, its words in `config/text/**` and in `docs/`, and any refusal or cut line it feeds. Where a long list or a long output would hold up what is drawn, draw only the rows on screen (`VirtualRows`) or read in pieces, never cut. A search or a file list that takes long goes on in the background and shows its rows as they come.

1. `search.max_hits: 500` (`config/defaults/behavior.yml`, read at `src/routes/api/(files)/search/+server.ts`, the fold at `src/lib/server/files/search/search.ts` that sets `truncated`): a search answers every hit.
2. `search.max_names: 100000` (`behavior.yml`, `FileRows`, `config/text/app.yml` `files_cut`): the palette's file mode lists every name.
3. `search.timeout_s: 10` (`behavior.yml`): a root's search and its list of file names run to their end.
4. `apps.max_mb: 20` (`behavior.yml`; `src/lib/server/machine/apps/routes/document.ts`, `apps/tools/workspace/workspace.ts`, `apps/tools/scm.ts`, `docs/apps.md`): an app or a custom editor reads and saves a file of any size, with `too_large` gone.
5. `apps.scan_entries: 10000` (`behavior.yml`, `workspace.ts` `scanEntries`): `workspaceContains` and `readDirectory` read every entry.
6. `OUTPUT_BYTES` (`src/lib/server/machine/pty/panes/ended.ts`): an ended task terminal keeps its whole output.
7. `RING_BYTES` (`src/lib/server/machine/apps/tools/run/stream-terminals.ts`): an app's stream terminal replays its whole output to a page that attaches or reloads.
8. `SEARCH_DRAWN` (`src/lib/state/system/config/view/matches.ts`): a Settings search picks every matching entry.
9. `LIMIT` (`src/lib/ui/forms/choice/SuggestInput.svelte`): every suggestion is reachable.
10. `name.slice(0, 80)` (`src/lib/server/machine/pty/start/chat.ts`): a chat terminal's name is whole.
11. `file_index.max_per_project: 400` (`behavior.yml`, `src/lib/server/files/project/project-files.ts`): a card's file finder lists every file of its extensions.
12. `LONG_LINE` (`src/lib/server/machine/runs/lint/writing/comment-worker.mjs`): the writing check answers every comment of a file, a long line included.
13. `SELECTED_MAX` (`src/lib/ui/controls/editor/Editor.svelte`): trace what reads the selection `onselect` hands over (Copy, Cut and any other reader). If a longer selection loses anything the reader gets, remove the limit; otherwise hand it back with the `file:line` that shows it.
14. A terminal's scrollback: no grid sets xterm's `scrollback` and tmux keeps its own `history-limit` (`panes/capture.ts`), so a terminal shows at most the libraries' defaults. A terminal keeps its whole history, with no setting for it: set both so that nothing is dropped, the drawn rows kept to the screen as xterm draws them. If xterm or tmux cannot keep a whole history, hand it back with the library's own reference.

## The Sessions slowness

15. The background pass writes the cache once per pass, not once per file: `foldLeft` (`src/lib/server/sessions/stores/transcripts.ts`) calls `saveCache` for every file it folds, and each call checks every entry on disk and rewrites the whole cache file. The pass gathers its entries and saves once when it ends, and once when it is ended early, with what it folded. Case: a pass over many files writes the cache file once (count the writes as the cache cases count folds).
16. The first answer does not grow with the number of transcripts not yet read. Today every file whose unread part fits in one piece is folded before the answer (`foldedNow`), and every larger one reads its first and last piece (`standIn`), for every transcript on disk when the cache does not cover it (a reach of 0, or a change of `readerDigest`). The first answer reads only the files of the first batch the Sessions list draws; every other file is answered from a usable cache entry, or else read by the background pass, newest first, its row arriving when its read lands. Case: a cold cache over a store of many small transcripts outside the first batch: the first answer reads none of them (count the reads), and each has its row once the pass is done.

## Files

17. No listing the reader sees shows the part file of an upload that is landing. `landStaged` (`src/lib/server/files/fs/operations/staged.ts`) copies to `.<name>.<uuid>` beside the target and renames it. The part file goes where no view lists it (the Files tree, the Explorer, the palette's file mode, the search), or is renamed straight from the stage when both are on one file system. Case: while a large upload lands, the folder's listing holds no part file, and the target is whole after.
18. `src/lib/state/sessions/terminals.svelte.ts` (881 lines) and `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte` (521) are split by concern into files named for what they hold, each at or under 880 and 520, without shortening comments or compacting code.

## Menus

19. The Commands bar's overflow menu draws every item at once. The menu primitive draws only the rows in view, so every long menu is drawn that way, keys and focus as today. No visible change. Case: a menu of many items renders only the rows in view, and the last item is reached by keys.

## The small findings

20. `src/lib/state/sources/repositories/repositories.svelte.ts`: the comment's "outside oculus" reads "outside Oculus" again. Grep every comment and string line this step added or changed for a lowercase `oculus` that names the software (paths, the package name, `oculus.app` and API names such as `oculus.languages` stay lowercase), and fix each.
21. The two comment paragraphs not rewrapped: `src/lib/server/core/git/run.ts` (the paragraph with "reason; the time limit, not ok, not answered, not run; a non-zero") and `repositories.svelte.ts` (the paragraph starting "Run a read a write waits on"). Rewrap each whole at 100 columns.
22. The sentences the removal of the file window made false: `config/text/views/system/workbench.yml` `settings_origin_none` and `src/lib/state/sources/explorer/view/place.ts` (the doc comment saying "longer than the file window reads"). Each says what is true now: a missing file, one that does not read as text, or a link out of the folder.
23. `tests/server/sessions/scan-thread.test.ts`, the 257 MiB case: tagged slow (`{ tags: ['slow'] }`) in place of its raised timeout, and run alone with `npx vitest run <file>`, the run quoted.

## The report

24. Rewrite the report's round 3 sections so they state only what the tree holds: drop the lines on `WRITE_MAX_BYTES`, `whole: true`, `MAX_CACHE_ENTRIES`, `SAVE_MAX_BYTES`, `MAX_DRAFT_BYTES`, `PER_SOCKET`, `NAMES_SHOWN`, `READ_MAX_BYTES`, `PROMPT_CHARS`, `turn_cut` and round 3's open item 2 as still present, and the claim of no lowercase hit; take the line numbers again (`source.yml`, `files.yml` and any other) after your last change.
25. The section "Existing tests edited, before and after" lists every edit to an existing assertion made in rounds 3 and 4, with its before and after, `tests/server/sessions/transcripts.test.ts` (the `cut` fields and `{ cap: 20 }`) among them.

## Verify before you report

From the worktree's root, after the last change, once: items 1 to 5 of the round 1 brief's "Verify before you report", with item 4 for this round's new and changed cases, and the slow case of item 23 run alone. `grep -rnw` over `src tests config docs utils` for every name this round removes, printing nothing. Never `npm run test:quick`.

## Report

A section "Repair round 4" at the top of `.scratch/migration/agents/reviews/O235-report.md` in your worktree, above "Round 3 send-back": what is NOT done first; per item 1 to 25 what was built with `file:line`, or the hand-back with its proof; each case's first failing run and its final run; the visible changes as before and after lines; every file changed outside the step's paths with its reason; the rules check (the commands and writes of "Rules of this round": none broken, or each named); the verify lines as printed.
