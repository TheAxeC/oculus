# O235, repair round 3

Read `agents/spec.md` (its new rule "No magic numbers" under "What every package obeys" binds every item below), the brief `agents/briefs/O235.md`, the round briefs `agents/briefs/O235-round1.md` and `agents/briefs/O235-round2.md`, and the review `agents/reviews/O235-refuter.md` with its section "Repair round 2, refuted", then this file. Work in `.agents/worktrees/migration-O235` only, under the same rules as rounds 1 and 2: no git command that changes state; nothing written outside the worktree; a print-only helper under `.agents/scratch/`, removed before the report; no file-changing script, `sed -i`, `perl -i` or inline program; never `npm run test:quick`. A shortcut is a finding. You start no agent of any kind: no Agent, Task, Workflow or SendMessage call, no subagent, fork, workflow or background session (`agents/spec.md` "No agents of its own"). You do every part of this round yourself. The orchestrator reads your transcript while you work; at the first such call you are stopped and all of your work is thrown away unread. Every item is built in this round; an item is handed back only with the run or the reference that proves it cannot be built as written.

Axel ruled this round (2026-12-21): every item below goes into O235. The items name the review's findings where they come from (S, P, St, B numbers of "Repair round 2, refuted"). No item adds a size, count or time limit on what the reader gets, and each item that removes one removes it everywhere it is used, with no replacement threshold, no "Open Anyway" question and no setting for it.

## A file dragged into Oculus in a Chrome tab

C1. The Save of a dropped copy writes the whole file, byte for byte, as it was dropped (B2 of round 2). The page keeps the dropped `File` for the life of the copy's tab; the copy's first Save asks its root and name as built, then writes the file's own bytes through the Files view's upload (the same path a Finder upload takes), never the editor's text. A copy whose text the reader changed before Save writes the changed text.
- Before, a copy of a file over 2 MB: "This file is longer than the editor reads; its first 2 MB are shown and it saves nothing.", and Save wrote the first 2 MB.
- After: the whole file is shown (L1) and Save writes the whole file; no line about its size.
- Before, a copy that is not UTF-8 text throughout: "This file is not UTF-8 text throughout; it is shown read-only and nothing is saved over it."
- After: "This file is not UTF-8 text throughout; Save writes the file as it was dropped." (a key of the copy's own in `config/text/views/sources/source.yml`; the on-disk tab keeps `source.not_text`).
- Case: a 3 MB file and a file with a stray non-UTF-8 byte, each dropped as a copy and saved: the written file is byte-for-byte the dropped one.

C2. A picture or a PDF dragged into Oculus in a Chrome tab opens, as it does in the app: the file view draws it from the dropped bytes (an object URL of the `File`), in a tab that lives only as long as the page, as the copy's tab does (round 2 R13). A file of a kind the app opens in another view opens in that view the same way. The refusal "This file is not text, so it cannot be shown here." is no longer said for a dropped file the app can show.
- Before: a dropped PNG or PDF in Chrome showed "This file is not text, so it cannot be shown here."
- After: it is drawn in a tab of the pane dropped on.
- Case: a dropped PNG and a dropped PDF each open in the file view in Chrome, and neither tab is in the saved arrangement.

C3. A folder dragged onto a pane does what VS Code does with a folder dropped on its editor area. Read VS Code's code for it (`src/vs/workbench/browser/dnd.ts` and the editor drop handler it uses, through `gh api` on `microsoft/vscode`), quote the lines in the report, and build the same: in the app, where the path is known, the folder is added to the workspace's folders as VS Code adds it; in a Chrome tab, what VS Code for the web does with it. The line "A folder opens in the Files view, not in a pane." goes.
- Before: the pane said "A folder opens in the Files view, not in a pane."
- After: as VS Code, quoted in the report with its before and after lines.

## A folder dragged into the Files view (VS Code's way, open item 997 ruled (a), the rest defects)

F1. When the dropped folder's name is taken, the question is VS Code's, word for word: message "A folder with the name '{0}' already exists in the destination folder. Do you want to merge or replace it?", detail "Merging combines the contents of the folders and replaces files with the same name." then "This action is irreversible!", buttons Merge, Replace and Cancel (`fileImportExport.ts` `confirmMergeOrReplace`). A dropped file whose name is taken keeps the file question as it is.
F2. Merge: the dropped folder's files go into the existing folder, folder by folder; a file of the same name is replaced; nothing of the existing folder is removed.
F3. Replace: the existing folder goes to the Trash, then the dropped folder is copied in, as VS Code's browser upload does. The hidden folder `.<name>.copying`, its tries and `files.replace_kept` go, and `files.replace_detail_folder` with them.
F4. A Finder drop on the Files view's head row or on the empty space under the tree goes into the last folder of the workspace, as VS Code's `drop` takes `roots[roots.length - 1]` (`explorerViewer.ts`).
F5. Entries that cannot be read: one line, VS Code's words, "Some or all of the dropped files could not be accessed for import." (`files.refused_unread_folder` goes).
- Before and after, the question: "A file or folder with the name 'notes' already exists in the destination folder. Do you want to replace it?" with Replace, Cancel, to the F1 words with Merge, Replace, Cancel. The tree during Replace: `notes` and `.notes.copying`, to `notes` alone. A drop on the head row: the first folder, to the last folder. Unreadable entries: "The folder could not be read.", to F5's words.
- Cases: Merge of `notes/{a.txt,sub/b.txt}` over `notes/{a.txt,old.txt}` leaves `a.txt` (the dropped one), `old.txt` and `sub/b.txt`; Replace leaves only the dropped files and the old folder in the Trash; a head-row drop over two roots lands in the second.
B5. The head row clears its drop tint when a drag leaves it (`dragging.svelte.ts`, `Tree.svelte`'s head `div`).

## The sessions list, fast with every session kept (open item 998)

S1. The scan thread keeps the transcript cache in its own memory between scans: the cache file is read once when the thread starts and written only when an entry or the reach changed, never parsed again by each scan (`transcripts.ts:562` reads it today at every scan).
S2. A session outside the window never holds up the answer: a file with a cache entry is answered from it; a file with none (first read, or after the reader's code changed) is answered at once from a read of its start, its record marked as being read, and is folded in full by the background pass (`createFolds`), one file at a time, newest first, its row filling in when its fold lands. The window's files are read in full before the answer, as today. `MAX_FIRST_READ_BYTES` stops being a limit: a file of any size is folded by the background pass.
S3. Timing, quoted in the report: one scan over a copy of real-sized stores (a scratch folder under `.agents/scratch/` with copies of at least 100 transcripts, the largest among them) with every session kept, before S1 and S2 and after, cold cache and warm cache, three runs each.
- Before and after: none on screen but when the rows appear; after a reader change the list fills at once and the older rows fill in their model and counts as they are read.
B3. A filter's request is sent again after a refusal, and when the choice is changed away and back (`older-batches.svelte.ts` `sentFor` is cleared when `ask` becomes null and when a request fails); a request answered whose payload did not change ends the reading words.
St1. `sessions-restart.test.ts` waits on the channel's subscription (`Hub.subscribe`, `core/channels.ts`), not on a fixed sleep.

## Limits removed from Oculus (Axel: major defects)

L1. The source editor opens, edits and saves a file of any size, whole: `TEXT_LIMIT` (`src/lib/data/file-ops.ts`) is removed with every use of it (the source read and save, the comparison, the language server reads, the deck and markdown reads, the copy of a drop), and the cut-file lines `source.truncated` and the read-only lock for a long file go. Monaco's own large-file handling is what keeps a large file responsive.
L2. An upload carries a file of any size: `MAX_UPLOAD_BYTES` and the body cap it sets (`src/server.ts` `BODY_SIZE_LIMIT`, `server/content/memories.ts` `BODY_LIMIT_BYTES`) go; a large file is sent in pieces and written by appending, as VS Code's browser upload streams a file over 1 MB (`doUploadFileBuffered`), for the Files view and the Memories wall alike.
L3. Search reads every file: `MAX_FILESIZE` and the `--max-filesize` flag go (`src/lib/data/helpers/search/query.ts`).
L4. The Source Control view lists every change and every branch: `MAX_ENTRIES` (`src/lib/server/core/git/state.ts`, and its use in `reads.ts`) goes, with whatever count line said the rest; the list draws only the rows on screen when it is long.
L5. The diff of an untracked file shows the whole file: `UNTRACKED_TEXT_MAX` (`src/lib/server/git/git-diffs.ts`) goes.
L6. A session keeps every turn, agent and file: `MAX_TURNS`, `MAX_AGENTS` (`src/lib/server/sessions/record.ts`) and `MAX_SESSION_FILES` (`src/lib/data/model/model-sessions.ts`) go; the Timeline, the agents list and the files list show all, drawing only the rows on screen when long.
L7. The locate route answers any number of paths in one request: `LOCATE_MOST` goes from both `src/lib/server/files/source/local-root.ts` and `src/lib/state/sessions/source/locate.ts`, and the client's chunking with it.
- Before and after, one line each in the report's "Visible changes", e.g. a 5 MB `.csv`: before read-only with "This file is longer than the editor reads...", after editable and saved whole; Source Control with 450 changes: before 200 rows and a count of the rest, after 450 rows.
- Cases: a 5 MB file opens, is edited at its end and saves whole; a 40 MB upload lands whole; a search hit in a 3 MB file is found; a repository with 450 changes lists 450; an untracked 100 KB file's diff holds every line; a session of 250 turns shows 250 in its Timeline; a drop of 20 paths is one locate request.

## Paths

Every file the items above name, the files that use each removed constant (`grep -rn` of each name over `src` and `tests` lists them), `config/text/**` for the words, and the tests beside each. A file needed outside is changed and named in the report with why.

## Verify before you report

The round 1 brief's "Verify before you report", items 1 to 5, once after the last change, quoted as printed, plus S3's timing. Every new or changed test has its first run on the code before this round's change to it quoted, failing, before the code is changed. Grep the round's added lines for a new numeric limit (`grep -nE '[0-9]{2,}'` over the added lines of the round's diff) and judge each hit in the report.

## Report

A section "Repair round 3" at the top of `.scratch/migration/agents/reviews/O235-report.md` in the worktree: per item what was built with `file:line`, its cases' first failing runs and final runs, the visible changes as before and after lines, the timing of S3, the numeric-limit grep with each hit judged, the files changed outside the paths, and the guarded entries the round's new tests need.
