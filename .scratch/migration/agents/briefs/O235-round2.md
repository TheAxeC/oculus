# O235, repair round 2

Read `agents/spec.md`, the brief `agents/briefs/O235.md`, the round 1 brief `agents/briefs/O235-round1.md`, and the review `agents/reviews/O235-refuter.md` with its section "Repair round 1, refuted", then this file. Work in `.agents/worktrees/migration-O235` only, under the same rules as round 1: no git command that changes state; nothing written outside the worktree; a print-only helper under `.agents/scratch/`, removed before the report; no file-changing script, `sed -i`, `perl -i` or inline program; never `npm run test:quick`. A shortcut is a finding. This is O235's last round: every item below is built in it.

This round exists because the review over round 1 found B1 and B2 not fully built (the plan's one extra round for an acceptance item left unbuilt whose fix is too large for landing). The items name the review's findings (S, P, St, B numbers of "Repair round 1, refuted").

## The sessions list (B1)

R1. No session leaves the list because of its age, across a server restart too (S1). The oldest last write a scan has read (`from`, `src/lib/server/root/watch/sessions.ts:209`) is kept on disk in the transcript cache file the scan already writes (`~/.oculus/transcript-cache.json`, `src/lib/server/sessions/cache.ts`), as one more field of that file, read when the watcher starts. No new file and no new setting. A cache file without the field, or with one that is not a number, starts at the window as today. Case: a test writes old and new transcripts, scans with older batches loaded, makes a second watcher over the same cache path, and its first answer holds the old sessions.

R2. A session read once is not folded again (P1, B1). The cache keeps an entry for every file the scan read, whatever their number; the cap `MAX_CACHE_ENTRIES` applies only to entries of files the scan did not read (files gone, or older than every file read). Case: the reviewer's 210-file run (`scanBatches` with `from: 0`) leaves 210 entries, and a second scan over the same files folds none from byte zero (count the folds the way the existing cache tests do).

R3. `from` per kind (B3). The oldest file read is kept for Claude and for Codex apart, so a kind that reached its cap inside the window is not read back to the other kind's oldest file. Case: 40 Claude sessions in the last 3 hours and one Codex session 47 hours old: the first answer and the next re-check hold the same 40 Claude rows.

R4. The Archived choice and the Older choice read what they need in one request, not batch after batch (B2).
- Archived: the server reads the files of the archived ids the overrides file lists (`~/.oculus/sessions.json`), whatever their age, found by id among the files the stores list (a Claude transcript is `<id>.jsonl`; a Codex rollout's name ends in its id), and every archived session read is kept in the list from then on, as R1 keeps the rest.
- Older (and Last 30 days when it reaches past what is loaded): one request reads every file back to the choice's start, not 40 at a time.
- The list draws its reading words until that one answer lands.
- Case: 300 transcripts, 120 of them archived and older than 30 days: choosing Archived sends one request, and the answer holds the 120.

R5. Show older is drawn only when the filter would show what it loads (B4): not under Today, Last 7 days or Last 30 days once everything inside the span is loaded, and not under Archived once every archived session is read.

R6. The empty words (B5, S2). When the list holds no session and older ones wait, the list draws the Show older row alone, without "No sessions." "No sessions." is drawn only when no older session waits. "Reading the sessions..." stays as built: it shows while the first scan or a filter's request is out.

## Files dropped from Finder (B2)

R7. A drop of any number of files opens them all in the app (B6). The paths go to `/api/locate` in requests of at most `LOCATE_MOST` (`src/lib/server/files/source/local-root.ts:74`) each, in order, and the tabs open in the order dropped. Case: a test of the chunking with 20 paths gives two requests of 16 and 4.

R8. A folder walk that fails is said, not dropped (B7). An entry that cannot be read is left out with its name in the tree's line, as an upload refusal is said today, and the rest of the folder is copied. Case: a fake entry tree with one entry whose `file()` rejects copies the others, and the line names the one left out.

R9. Replace never trashes what it copies (B8). When a dropped folder's name is taken, Replace copies the dropped folder into a new folder under a free temporary name beside it first, then moves the existing folder to the Trash, then renames the copy to the name. If the copy fails, the existing folder is left where it is and the temporary folder is removed. Case: a fake store where the folder dropped is the folder it would replace: after Replace the folder holds the dropped files and nothing is in the Trash but the old copy.

R10. The question for a folder's Replace says what happens (B9): the existing folder goes to the Trash. A new catalog key in `config/text/views/sources/files.yml`, `replace_detail_folder: The folder that is there goes to the Trash.`; the file's Replace keeps its words.

R11. A drop anywhere on the Files view is the Files view's (B10): its head rows, its sections (Open Editors and the others) and the space under the tree are marked `data-takes-drop`. A Finder file dropped on the workspace's own head row uploads into that workspace folder's top; dropped on a section that is not a folder (Open Editors), it does nothing and the view says nothing. Case: the pure check of where a drop lands (`takesOutside` or the decision it calls) answers `view` for each of those parts.

R12. A copy that is cut or not text throughout says so (B11): the copy's line comes first, then the cut words (`source.truncated`) or the not-UTF-8 words the source tab already uses, each on its own line, and Save stays drawn: the copy's text as read can be saved, as a cut file's text can on any source tab today.

R13. A copy tab after a reload closes (B12; the builder's open item 5, recommended (a) to the user): a copy tab is not kept in the saved layout, so a reload opens the page without it. Case: the saved layout made from a page holding a copy tab holds no tab of it.

R14. The copy's Save dialog names the file (the builder's open item 4): its title says "Save <file name> as" with the copy's name, through a catalog key beside the untitled tab's (`source.save_copy_as: 'Save {0} as'`), not "Save the new text file as".

## Standards and the report

R15. `Source.svelte` (St1): the head comment's list of the bar's actions comes back word for word, and the file is held under its limit by moving a part of it by concern into its own file, not by shortening comments.

R16. `SessionList.svelte:202-203` (St2): each doc comment over its own declaration.

R17. `keptByActive` (St3): local to `folds.ts`; its test goes through `keptByFilter`.

R18. The report: rewrite `.scratch/migration/agents/reviews/O235-report.md` in the worktree, a section "Repair round 2" with what is NOT done first, then R1 to R18 with file and line and each case's run, the first failing run of each new or changed test on the code before this round, and the verify lines.

## Paths

The round 1 paths, and in addition: `src/lib/server/sessions/cache.ts`, `src/lib/server/files/source/**` only if the chunking needs a shared constant, `src/lib/views/sources/files/**`, `config/text/views/sources/files.yml`, `config/text/views/sources/source.yml`, `src/lib/state/workbench/layout/saved/**`, and the tests beside each. A file needed outside is changed and named in the report with why.

## Verify before you report

The round 1 brief's "Verify before you report", items 1 to 5, once after the last change, quoted as printed.
