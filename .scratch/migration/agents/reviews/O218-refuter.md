# Step O218 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O218, base c77023455)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

```
$ npx prettier --check <the five changed source files>
All matched files use Prettier code style!
prettier exit 0
$ npx eslint <the five files>
eslint exit 0
$ LC_ALL=C perl -ne '<the rules file's ASCII gate>' <the five files>
ascii exit 0            (nothing printed)
$ npm run check
1797275854073 COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
$ env -u TMPDIR npx vitest run --maxWorkers=4 tests/checks/tree/size.test.ts tests/checks/tree/boundaries.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts
 Test Files  1 failed | 3 passed (4)
      Tests  1 failed | 28 passed (29)
  (FAIL history.test.ts > names no package id, date or session in any comment: Error: Test timed out in 5000ms.)
  (a second run: the same timeout, and boundaries.test.ts > holds across src/lib: Error: Test timed out in 5000ms.)
  uptime: load averages: 15.39 13.56 10.86
$ env -u TMPDIR npx vitest run --testTimeout=60000 tests/checks/source/history.test.ts
 Test Files  1 passed (1)
      Tests  6 passed (6)
$ env -u TMPDIR npx vitest run --testTimeout=60000 tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts
 Test Files  3 passed (3)
      Tests  23 passed (23)
$ sh utils/unused-exports.sh > <scratchpad>/ue-O218.txt; diff .agents/scratch/unused-exports-base.txt <scratchpad>/ue-O218.txt
exit 0
diff exit 0
$ grep -rn "naming" src/lib/views/shared/explorer src/lib/views/sources/files src/lib/state/sources/explorer | grep -vc "^src/lib/state/sources/explorer/naming.ts"
93                       (the report's "93 hits outside naming.ts": reproduced)
$ <the report's case-run command, lines 49-94 of the report, run with node --experimental-strip-types --no-warnings -e>
exit 0; its 37 lines diffed against the report's printed output (report lines 101-137): diff exit 0, identical
$ node --experimental-strip-types --no-warnings -e '<$state stubbed; catalog set with files.refused_missing and files.refused_outside; fetch stubbed; listingAnswer, then folderRead and renameGone over its answer, naming {mode:"rename",root:"r",path:"a/b/gone"}>'
C3 a/b missing: {"entries":[],"error":"It is not there any more.","refused":"missing","loading":false} folderRead=null renameGone=false
C4 outside: {"entries":[],"error":"That is outside every folder oculus serves.","refused":"outside","loading":false} folderRead=null renameGone=false
C1 listed without gone: {"entries":[{"name":"other","kind":"file","size":0,"mtime":0}],"error":"","loading":false} folderRead=[{"name":"other","kind":"file","size":0,"mtime":0}] renameGone=true
C4 thrown: {"entries":[],"error":"Failed to fetch","loading":false} renameGone=false
$ git status --short
 M src/lib/state/sources/explorer/naming.ts
 M src/lib/state/sources/explorer/rows/tree-rows.ts
 M src/lib/views/shared/explorer/control/tab-actions.ts
 M src/lib/views/shared/explorer/rooted-tree.svelte.ts
 M src/lib/views/sources/files/sections/notes-section.svelte.ts
?? .scratch/migration/agents/briefs/O218-cases.md
?? .scratch/migration/agents/reviews/O218-report.md
$ wc -l <the five files>
180 naming.ts / 237 tree-rows.ts / 152 tab-actions.ts / 277 rooted-tree.svelte.ts / 277 notes-section.svelte.ts   (the report's table: reproduced)
$ ls docs/adr
ls: docs/adr: No such file or directory
$ ls .agents/scratch/
unused-exports-base.txt   (the report's claim: reproduced)
```

The two check-4 timeouts are load timeouts in files the step does not change. With the longer timeout every assertion passes. The report's "Tests 1 passed | 5 skipped (6)" for the history file differs from my "6 passed (6)", most likely because of a name filter on the builder's run. No decision rests on that line.

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: violated, Spec 1. A listed folder that lacks the row drops the rename (rerun: "C1 listed without gone ... renameGone=true"). Loading and other failed reads keep it. A folder that is itself gone ("its read answers that the folder is not there (`missing`)") never drops it: the held listing's `error` is a sentence, and the word `missing` is in `refused`. The Notes half holds: `notesRead` maps hub state `none` to `missing`, `notes-section.svelte.ts:126-131`.
- 2: holds. `tree-rows.ts:111-113` calls `renameListed(naming, { root, path: last.path }, () => entriesOf(root, last.path))`. The rerun of the case command gives `C2 drawn: ... a/b[closed]` and `C5 drawn: ... a/b[open] a/b/here<rename>`.
- 3: holds. `namingOnToggle` is wired into the Files `toggle` (`tab-actions.ts:81`) and the Notes `toggle` (`notes-section.svelte.ts:245`). `renameCollapsed` is wired into `collapseAll` (`tab-actions.ts:120-130`), with Collapse All judged per the cases ruling. Root, head, sibling, prefix and other-root cases are reproduced: C6 to C14 and C16 in the rerun.
- 4: holds. `renamedFolder` gives null for any mode other than `rename` (`naming.ts:68-70`), and `renameUnder` gives false for it (`naming.ts:78`). Rerun C15: `naming={"mode":"file",...} gone=false collapsed=false`.
- 5: holds. `namingStarted` is unchanged in the diff. Rerun "item 5" gives `"expanded":["r:","r:a","r:a/b"]`. `Tree.svelte` and `row-ops.ts` are not in `git status --short`. `tab-actions.ts:77` is `if (deps.filtering()) return;`.
- The rule held once in `naming.ts`: holds. The views import `renamedFolder`, `renameListed`, `folderRead`, `renameGone`, `namingOnToggle` and `renameCollapsed` (grep of the new names across src, tests, docs and config). They hold no copy of the path rule. `notesRead` only maps the hub's state.
- Files and constraints (sizes, head comments): sizes hold (all files are at most 277 lines). The head comments were rewritten. `rooted-tree.svelte.ts:10-13` and the `folderRead` doc comment state behaviour the code does not have: Standards 1.

Cases of the brief's "Cases":

- C1, rename of `a/b/gone`, `a/b` open, no `gone` listed: met. The rerun gives `C1 after the answer: ... naming=null` and `C1 after press a/b: ... a/b[closed]`. A real 200 answer through `listingAnswer` gives `renameGone=true`. The view wiring is `rooted-tree.svelte.ts:219-228`, and the screen part is left to the look.
- C2, the same with `a/b` closed (Axel's case): met. The rerun gives `C2 drawn: ... a/b[closed] ... asks {"root":"r","path":"a/b"}`, `naming=null`, then open and closed on two presses. The closed folder is read by `listing(holder.root, holder.path, listed)`, `rooted-tree.svelte.ts:223`.
- C3, `a/b` itself gone (`missing`): unmet, Spec 1. The real answer gives `folderRead=null renameGone=false`.
- C4, still loading, or failed with another error: met. The real answers for `outside` and for a thrown request give `renameGone=false`. With no settled entries, `folderRead` returns null (`naming.ts:114`).
- C5, `a/b/here` exists, `a/b` not in `expanded`: met. Rerun: `a/b[open] a/b/here<rename>`.
- C6, press on `a/b` with `a/b/here` renamed: met. Rerun: `a/b[closed] ... naming=null`.
- C7, press closing `a`: met. Rerun: `C7 press a: r:[open] a[closed] here naming=null`.
- C8, rename of `a/b` itself, press closing `a/b`: met. Rerun: `a/b[closed]<rename> ... naming={"mode":"rename","root":"r","path":"a/b"}`.
- C9, rename of `a/bc/x`, press closing `a/b`: met. Rerun: naming unchanged.
- C10, press closing sibling `a/c`: met. Rerun: naming unchanged.
- C11, press opening a closed folder: met. Rerun for `a/c` and for `a`: naming unchanged.
- C12, closing root `r1` and root `r2`: met. Rerun: `r1:[closed] ... naming=null`. For `r2`, naming is unchanged.
- C13, two roots with the same relative path: met. Rerun: `listed in r2 a/b=false collapse of r2 alone=false`, and closing `r2`'s `a/b` leaves naming.
- C14, Collapse All, judged against the cases ruling: met. Rerun: `a/b/here` gives `naming=null`. A top-level `here` with `a` open is unchanged. With nothing open below the root, `[] r:[closed] naming=null`.
- C15, new file pending in `a/b`, press closing `a/b`: met (rerun).
- C16, the Notes section: met, by run (`C16 notes press f: notes[open] notes/f[closed] naming=null`; `gone=true kept-note gone=false hub none gone=true`). The view wiring is `notes-section.svelte.ts:133-139` and `:242-247`, and the screen part is left to the look.
- C17, dotfile with Show Hidden off: met, by run (`C17 dotfile, Show Hidden off answered: r:[open] a[closed] naming=null`; not answered yet: kept).

## 1. Spec

- 1. `src/lib/state/sources/explorer/naming.ts:110-117`:
  ```
  if (settled === null) return null;
  if (answer.error === 'missing') return 'missing';
  return answer.error === '' ? settled : null;
  ```
  - **What is wrong:** the `answer` passed in is the store's `Listing` (`rooted-tree.svelte.ts:223`, `listing(holder.root, holder.path, listed)`). A `Listing`'s `error` is "What the request failed with" (`fs-transport.ts:38-41`). For a refused read it holds the catalog sentence that `failedAnswer` produces (`fs-transport.ts:449`, `answers.ts:182-185`, `refusalSentence` `case 'missing': return t('files.refused_missing')`). The refusal word is in `refused` (`fs-transport.ts:41`). So `answer.error === 'missing'` is never true for a real answer, and a missing folder falls to `return null`, "no answer". The brief's item 1 asks that a read answering `missing` writes `naming: null`. The store's own `gone()` reads the word the right way: `fs.svelte.ts:547`, `if (found.refused === 'missing') return true;`. The fix is `answer.refused === 'missing'` (with `answer` typed to carry `refused?`), then a rerun of C3 through `listingAnswer`.
  - **Failure scenario:** a saved rename of `a/b/gone` whose folder `a/b` was deleted. The server answers 404 `{error:"missing"}`, and the held listing is `{"entries":[],"error":"It is not there any more.","refused":"missing","loading":false}` (rerun above). `folderRead` gives null and `renameGone` false, so the rename stays in the Files view's record for good. If `a/b/gone` is made again later, its row comes back drawn as a rename input that nobody started.
  - **Brief premise:** the brief's own premise ("A failed read is held as `{ entries: [], error }` ... the server answers the error `missing`") is true of the server's body, not of the held listing. The report says "Nothing else in the brief was wrong or impossible".
  - **Verdict:** item 1 violated, C3 unmet.
- 2. Report, "The first run, on the unchanged tree": "The first run is in the earlier version of this report, which the orchestrator read before ruling. Its command and output stand."
  - **What is wrong:** the brief's Report section asks for "The cases' first run: every case of 'Cases' by its name, none left out, each with the command or the reading that checked it and its output as printed". The final report gives a one-line paraphrase per case, quotes the printed output of C14 only, and gives no command for the first run. The earlier version is not in the worktree.
  - **Failure scenario:** the reader of the landing cannot see what the unchanged tree printed for C1 to C13 and C15 to C17, or rerun it. The C3 first run would have shown how `missing` was modelled.
  - **Verdict:** none of the items. It is a defect of the report's required shape.

## 2. Proof

- 1. Report, case run, line 70: `out("C3 a/b answers missing",nm(drop(s,{error:"missing"},[])));`, and the C3 row: "Met. A `missing` answer gives `naming` null."
  - **What is wrong:** the case run passes by modelling the answer as `{error:"missing"}`, a shape `listingAnswer` never produces. The real shape is in the rerun above, and it gives `renameGone=false`. The C4 rows `{error:"outside"}` and `{error:"Failed to fetch"}` are modelled the same way. They reach the right result only because every non-empty `error` maps to null.
  - **Decision that rests on it:** the DONE row "1. Saved rename dropped when its row is gone | DONE | case run C1 to C4".
  - **Failure scenario:** as Spec 1. The look on 8790 would not catch it unless it deletes a holding folder.
  - **Verdict:** C3 unmet, item 1 violated (Spec 1).

## 3. Standards

- 1. Two comments in the diff are false while Spec 1 stands. The rule broken is `agents/spec.md`, "What every package obeys": "A sentence in a document or a head comment that the change makes false is a defect of the change".
  - `src/lib/state/sources/explorer/naming.ts:105-108`: "`answer` carries the error word of that read, `missing` being the server's word for a folder that is not there." `answer.error` carries a sentence, and the word is in `refused` (`fs-transport.ts:38-41`).
  - `src/lib/views/shared/explorer/rooted-tree.svelte.ts:10-13`: "is dropped from the record once that folder's settled answer under this tree's toggles is that the folder is not there or does not list the row". The first half is false for the Files tree.
  - **Failure scenario:** a maintainer who reads `folderRead`'s doc comment matches on `error` words elsewhere and repeats the defect.
  - **Verdict:** this is part of item 1 (violated).
- Other standards checks found nothing:
  - The history-word grep over the added lines gives four hits ("otherwise" twice, "no more than any other folder", and the rewrapped "open before it" of the filter sentence). Each is a comparison inside the present behaviour, not history.
  - The ASCII gate, comment width and sizes pass.
  - `src/lib/views/sources/files/Files.svelte:26-27` ("A folder is read one level at a time, when it is opened") is judged still true. The paragraph describes the tree's walk and its cost. Closed folders were already read outside the walk on the base: `gone()` reads a file's folder whatever the tree shows (`fs.svelte.ts:540-548`), and the row menu reads entries.

## 4. Behaviour

- None beyond Spec 1. The report states these visible changes with their before and after:
  - the continuous drop, which also ends a rename being typed when another process deletes its row (judgment call 1);
  - the server read of a closed folder that holds a saved rename;
  - Collapse All while a filter is typed (judgment call 3);
  - the four situations of its "Before and after" section.

## Declined to judge

- The report's "Open items of the state file (verbatim): 'None.'": the state file now holds open items 869, 870 and 871. Whether they were there when the report was written needs a git command outside my list. No decision of this step rests on it.
- On-screen behaviour (the press, the drop's timing in the page, the Notes section drawn): a reviewer runs no page. It is left to the look on 8790 that the report's "Before and after" prepares.
- The C1 to C17 results on the unchanged tree: the report gives them only as paraphrase (Spec 2). I checked the base `treeRows` and `toggle` by reading (`git show c77023455:` of `tree-rows.ts` and `tab-actions.ts`), and it agrees with the paraphrases for C2, C6 and C7. I did not run the other cases on the base because the base tree is not on disk and writing it out is outside my brief.
- Whether `history.test.ts` and `boundaries.test.ts` pass at their 5000 ms limit on an idle machine: the load average during my runs was 15. The landing's `npm run test:quick` runs them.

Reviewer usage: a09b5f8e71fa15b60, claude-opus-5-5, 201541 tokens, 66 tool uses, 8m 37s.

## Repair round 1, refuted

Verification, rerun by the reviewer: `git status --short` lists the five files; the round's delta is the `folderRead` doc comment, `answer` typed `{ error: string; refused?: string }`, `answer.refused === 'missing'`, and the head comment of `rooted-tree.svelte.ts` lines 10-15, with no other path changed. prettier "All matched files use Prettier code style!"; eslint exit 0; the ASCII gate printed nothing; `npm run check` "COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS"; the four tree checks "1 failed | 3 passed (4)" with history.test.ts "Test timed out in 5000ms" at load average 9.81, and "6 passed (6)" with `--testTimeout=60000`; unused exports identical to the base. Through `listingAnswer`: 404 missing gives `folderRead="missing" renameGone=true`; refusal outside (also 403), thrown, 500 and pending give `renameGone=false`; a listing without the row gives `renameGone=true`, with the row `false`. The report's quoted commands, rerun, print the same output, the first run on base copies included (three `grep -c` lines in another order).

Verdicts: items 2 to 5, the rule held once, and the files and constraints hold; item 1 violated on one path only (Behaviour 1). Cases C1 to C3 and C5 to C17 met; C4 met for a root in the workspace.

### 1. Spec

none. Spec 1 and Spec 2 of the first review are closed.

### 2. Proof

none. Proof 1 of the first review is closed.

### 3. Standards

none.

### 4. Behaviour

- 1. `src/lib/views/shared/explorer/rooted-tree.svelte.ts:225-227` with `src/lib/state/sources/explorer/naming.ts:113-119`. `folderRead` takes `error` and `refused` from `listing(...)` and the entries from `settledEntries(...)`, which can disagree. For a root that has left the workspace, `listing` answers `{ entries: [], error: '', loading: false }` without reading the cache (`fs.svelte.ts:429`), while `settledEntries` still peeks the held query (`fs.svelte.ts:576-579`); only `switched` forgets a left root's listings. A held failed read then gives `[]` with `error` empty, so `folderRead` returns `[]` and the rename is dropped (run: `root left, held answer threw: folderRead=[] renameGone=true`). `folderRead` also ignores `loading`: a held `NO_LISTING` (`loading: true`) is judged as an empty listing. Failure scenario: a saved rename under root X whose holding folder's read failed; X leaves the workspace through an outside change; the rename is dropped, and is gone when X rejoins. Severity, the reviewer's judgment: low. Fix of landing size: judge one held answer, or keep the rename when its root is not drawn.

### Declined to judge

On-screen behaviour, left to the look on 8790; Behaviour 1 through the live store's socket (read and run on the two answer shapes only); history.test.ts at 5000 ms on an idle machine; the open items quoted from the main checkout.

Reviewer usage: aaa0bdcc26467f195, claude-opus-5-5, 164183 tokens, 35 tool uses, 5m 24s.

## Closed

- Spec 1, Proof 1, Standards 1, Spec 2 of the first review: closed in repair round 1 (the round's review above reproduces each closure).
- Behaviour 1 of the round's review: fixed at landing on main; the booking names the change.
