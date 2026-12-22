# O235 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O235, the status bar's groups and the software's name written Oculus. Next: PAUSED, O236 (session names shared with Claude) starts only at Axel's word.

## Open items

- 1004 (2026-12-22, at O235's landing): 32 test files that came with O235 are named by no entry of `agents/guarded.md`, and a new entry needs Axel's yes. What they watch: a session keeps every turn, agent and file, and its list and account read whole (`scan-thread`, `whole-record`, `session-edits`, `session-accounts`, `session-account`); a terminal's and a command's output kept whole (`output`, `output-whole`, `terminal-whole`, `grid-history`); a failure's reason, a mail and a calendar entry read whole (`reason-whole`, `mail/whole`, `calendar/whole`, `row-words`); files dropped from Finder and uploads landing whole (`dropped`, `dropped-copy`, `folder-drop`, `head-drop`, `files-drop`, `upload-pieces`, `locate`); search and long lists showing every row (`search-stream`, `results`, `long-lists`, `choices`, `kept-lists`, `present-kept`); LaTeX structure and build messages (`latex-reads`, `latex-structure`); a review comment's thread (`comment-thread`), an app's write question (`write-question`), the deposit lines on Focus (`deposit-lines`) and the scrolling hover (`tooltip`). (a) Each group gets an entry. Pro: a later step that cuts or loses one of these goes red. Con: the list grows by about ten entries, and those tests run at every landing whose change reaches them. (b) Entries only for what loses the reader's work or data (sessions, output, drops and uploads), and the other tests deleted. Pro: fewer tests to keep. Con: a cut list, a cut reason or a wrong deposit line can come back unseen. (b) is the lazy option. Recommended: (a), since each of them watches that nothing of the reader's is cut or hidden, which is the rule O235 carried out.

Ruled 2026-12-22: 1004 (a), written as G173 to G182 and in G71 of `agents/guarded.md` (the user). No open item is left.

## The check of Steps 1

The runner's agent listing shows no agent of O235: the builders and the seven reviewers are finished or stopped.

## Not done

- Done after the landing, 2026-12-22: `~/Applications/oculus.app` replaced by this build at Axel's word.
- Not seen in the look, resting on their tests: a finding or a slide deck of a project outside the hub (none exists today), an app's write question (no installed app declares a write), and a drop made by hand from Finder itself (the drops were sent by script).

## What landed

O235 from base 30d76d9d8, the whole range (the build and repair rounds 1 to 6) with the fixes at landing, 1203 paths (`git diff --cached --name-only --no-renames`). Built: the status bar's groups under `status_groups` with their menus and the right-click menu of ruling 995; the findings item's glyph `flag`; the software's name written Oculus; Collapse All in Settings and the section "Folders and primary hub"; the sessions list kept until archived with the Last active filter and Show older; files dropped from Finder opened in a pane or copied whole into a folder; every hand-picked limit on what a reader opens, lists, searches or saves removed (rounds 3 to 6); each session's account in its hover and in Details.

## Fixes at landing

1. The hover of ruling 1003 (a): `src/lib/ui/menu/Tooltip.svelte`, `src/lib/ui/menu/tip/TipWords.svelte`, `tooltip-rules.ts` moved to `src/lib/ui/menu/tip/`, `TooltipGroup.svelte`, test `tests/ui/menu/tooltip.client.test.ts` (review over round 6, Spec 1).
2. A cursor move, a backspace and an unfinished code at the end of a chunk in a terminal's Problems (`src/lib/state/sessions/terminal/pty/matchers.ts`; Behaviour 1 and 2).
3. `stoppedAt` of `src/lib/server/content/latex.ts` stops at a row that opens a new error (Behaviour 3).
4. A search whose work fails ends its stream with the error (`src/lib/server/files/search/search-routes.ts`).
5. The sentence `tests/state/sources/settings-readers.test.ts` expects, the fixed waits of `sessions-pass.test.ts` and `lsp/servers.test.ts`, slow tags, and the test files that use `vi.mock` run isolated (`tests/tiers/quick.mjs`).
6. The status bar menu's and the scrolling hover's lines of `docs/HELP.md`.
7. `tabindex="-1"` on the choices' box (`MultiSelect.svelte`), the comment of `key-dom.ts`, comment lines over 100 columns rewrapped, and the comment of `Files.svelte` on where a drop on the heading goes.
8. The app's crash at its start (`appNames` in `src/desktop/release-steps.ts`, `release.ts`).
9. Show older with only archived sessions left (`isArchived` in `src/lib/server/sessions/stores/transcripts.ts`, `older-batches.svelte.ts`, `olderAsk` in `src/lib/state/sessions/folds.ts`).
10. The To fix group removed from Focus with `src/lib/state/boards/focus/fix.ts`, its list and its options; At a glance's deposits line holding every deposit the check finds behind, and a line for the reproductions behind (`rail-badges.svelte.ts` `depositLines`).
11. A finding's file link of a project outside the hub (`fileIn` in `src/lib/server/content/audit/rules.ts`), and the same path of such a project's slide deck (`src/lib/data/sources/deck/read.ts`).
12. Pillars' Archival card without the tiers `skip_tiers` names (`archival` in `src/lib/state/boards/structure/lines.ts`).
13. A search's results no longer saved with the tabs, which had made a saved state of 127 MB and a blank page: the last search is saved and run again when the tab is shown (`src/lib/state/sources/search/search.ts`, `search.svelte.ts`, `Search.svelte`, `docs/HELP.md`).
14. The text of an open file saved with the tabs only while some of it is unsaved, and a second window reading the file after the first one saved it (`draft.ts`, `source.svelte.ts`, `disk.svelte.ts`, `autosave.svelte.ts` of `src/lib/state/sessions/source/`), test `source-texts.client.test.ts`, named in G28.

## Before and after, the fixes at landing

- Focus: before, a To fix group; after, none, and At a glance lists every deposit the check finds behind and a line for the reproductions behind.
- Pillars, Archival: before, stopped personal projects among the archived ones; after, none.
- A finding or a slide deck of a project outside the hub: before, a wrong file; after, the project's own file.
- Search after a reload: before, the saved results; after, the last search runs again, and a dismissed result is listed again.
- An open file with nothing unsaved after a reload: before, its saved text; after, the text read from disk.
- A hover text longer than the window: before, cut at the window's edge; after, it stops at the window's height, stays open under the pointer and scrolls.
- A terminal's Problems: before, text the cursor had moved over was read as one line; after, a cursor move, the one to the first column included, ends the line.
- Show older in Sessions with only archived sessions left: before, a press with no effect; after, no such row.

The lines of the build and its rounds are in `agents/reviews/O235-report.md`.

## What was found

The findings of the review over round 6 are closed as `agents/reviews/O235-refuter.md` "Closed, round 6" lists them. A search for a very common word over every root ("tensor", 310707 hits) took 61.6 s and the page held 1.1 to 1.9 GB.

## Verification

The full gate `npm run test:quick` in the gate worktree: ASCII, svelte-kit sync, prettier, eslint and svelte-check (0 errors, 0 warnings) passed; the stand-ins and slow runs passed; the unit run 4357 passed, 1587 skipped, with one case of `tests/state/sources/clone-after.test.ts` over 5 s and one hook of `tests/data/website/paper-fields.test.ts` over 10 s, both under the machine's load; the checks run 341 passed, 9 skipped, with `tests/checks/source/comment-width.test.ts` red on seven comment lines, rewrapped after it. Rerun after the rewrap, the three red files with the source and search files: `npx vitest run --testTimeout=180000 --hookTimeout=180000 ...`, 13 files, 110 passed; `npx svelte-check` 0 errors, 0 warnings; prettier clean; `npm run diagrams && npm run docs:palette` changed nothing. The gate's 725.5 s was not repeated whole after the rewrap, which changed comments alone. Main's staged tree equals the gate's (`git write-tree`: bd243ce89f9c0ec4d7b5872b85deddd5b7465500 in both). A/B: none; the configuration names no `bench:`.

## The look

On the real hub: the build run from the gate worktree over the real workspace on port 8795, its page state apart from Axel's; his app was not touched. Seen: Focus with no To fix group and the deposits line unfolded; Deposits; Pillars; the bar's Repository, Connections and File groups and its right-click menu; Settings with History; the Sessions list, a session's hover and its Details row with the account, the filter menu and the archived filter; the status groups' editor and its picker; Collapse All; Cmd+P; LaTeX Structure; the Search view over every root, reloaded twice in mid-search; the palette in a light theme's preview and in the dark theme. the scrolling hover, on the findings item in a window 90 pixels high (stopped at the window's height, kept under the pointer, scrolled to its last word, closed when the pointer left); files dropped on a pane, on the Files heading (into the last folder) and on a folder row, the drop events sent by script and the dropped files removed after it. Not seen: a finding or a slide deck of a project outside the hub, since none exists today (their tests); an app's write question, since no installed app declares a write (`write-question.client.test.ts`); a drop made by hand from Finder itself.

## Agents

Builder a9cdfa0de5dd9f9eb (claude-opus-5-5 to round 4, claude-opus-5-6 from round 5) and, before it, ac59860c010df6131 (claude-opus-5-5, stopped by Axel, its round 3 work discarded): 314720 tokens, 2178 tool uses, 5805 s; round 1 240240 tokens, 761 tool uses, 4510 s; round 2, after its pause, 300680 tokens, 420 tool uses, 2652 s; round 3, after its pause, 318288 tokens, 918 tool uses, 5955 s; its send-back 187388 tokens, 403 tool uses, 770 s; round 4, after its pause, 233174 tokens, 64 tool uses, 788 s; round 5 333138 tokens, 543 tool uses, 3912 s; round 6 298967 tokens, 636 tool uses, 6736 s. Brief check a39aafd9faf2fbf33, 249827 tokens, 73 tool uses, 485 s. Reviewer a4da3a14a54e180d0, 368818 tokens, 146 tool uses, 1164 s; over round 1 a17fdb32195dcf894, 361326 tokens, 116 tool uses, 1309 s; over round 2 af200011961592fff, 288907 tokens, 79 tool uses, 986 s; over round 3 and its send-back ab2909edafe3fc4fb, 359908 tokens, 121 tool uses, 1459 s; over round 4 a23225e12cbe39379, 143417 tokens, 123 tool uses, 1121 s; over round 5 a178f82cfff2c3713, 350312 tokens, 67 tool uses, 888 s; over round 6 a6cd4b400e619495b, 176548 tokens, 71 tool uses, 1394 s. The builder's first report did not pass its bar.

## Next

Paused. `/spec O236` at Axel's word.
