# O226 builder report

NOT done in repair round 1: item 2 (B1) is not built, since the call it names does not exist; it is an open item with its options in the section "Repair round 1", whose vitest runs are red on timeouts alone.

NOT done: the brief's vitest line is red in the last round (round 4 of 4) on four tests, every one a timeout at the 5000 ms default on a machine at load averages 16.90 to 21.62, none an assertion: `catalog-file-keys.test.ts` "has a reader for every top-level key of every catalog file", `boundaries.test.ts` "holds across src/lib", and the two `deposit-rows.test.ts` rows "reads the first tag that applies, for every row whatever the checks cover" and "fetches every made mirror with a remote, the checks keeping their coverage". The same list run once with `--testTimeout 300000 --hookTimeout 300000` passed 109 of 110, its one failure the checks.test.ts table at its own 30 s limit, since raised to 120 s and passed alone (58941 ms). The two deposit-rows rows time out on the unchanged tree too (both of two runs on a copy of `O226-base`, quoted under "Timeouts"). Everything else in the brief is done. C9 and C10 are judged by the look at landing; the CSS and why it holds are below.

## Open items of the state file (verbatim)

- Open item 907 (2026-12-16, Axel's question on `cv_rank`, the CV's order): how a CV section is ordered. Every section today is in hand order: no section's rank order equals its order by `when`, and commit 012a5c3da renumbered seven `cv_rank` values to insert two entries. A supervision entry's `cv_section` only lets it through (`cv.ts:371`): its student rows always go to `cv_fields.students_section` (`students`), whatever the value. Options: (a) each entry of `website.cv_sections` gets an order setting, by date newest first or by hand; news and students go by date and lose their numbers, the others keep theirs; an entry with students goes on the CV with no `cv_section` needed. Pro: the renumbering ends where it happens, nothing ordered by hand moves, and a forgotten section can no longer drop a supervision. Con: a new key in `website.cv_sections`. (b) date by default everywhere, `cv_rank` as an override. Pro: no new key. Con: every hand-ordered section keeps every number, and a section with some numbers has no stated order. (c) keep it, the lazy option. And, whichever of these: the hand number as a weight, higher first, so a new top entry takes the highest number plus one, with `cv_rank` renamed in the four data files once (no code reading the old name). Recommendation: (a), with the weight.
- Open item 908 (2026-12-16, Axel's question): findings on the Focus board. Findings today are counted on the status bar and listed in the Findings view and the settings rail; the Focus board draws none (`grep -rln finding src/lib/views/boards/focus` prints nothing). Options: (a) the findings that ask for work on a project (a deposit behind, a reproduction behind, a CV entry left out) drawn as one-line rows of the command center, each naming the project and opening its finding, the other findings staying in the Findings view; which kinds count as work is a list in the settings. Pro: fits the board's one-line rows, and housekeeping findings stay out of it. Con: a new settings list, and a finding in two places. (b) one row "N findings" opening the Findings view. Pro: one line, no list. Con: says nothing about which project. (c) move all findings to the Focus board. Con: housekeeping findings crowd out the day's work. (d) leave it, the lazy option. Recommendation: (a).
- Open item 909 (2026-12-16, Axel's question): a date window for the Focus board's Tasks section. Its follow-ups, subtasks and tasks have no window: `ticker.ts:189-190` applies `deadline_horizon_days` to the command center alone, and the Focus filter holds Mine only, Role, Tier, Pillar and Hub (`FocusFilter.svelte:4-9`). Options: (a) two settings beside the other horizons, `focus.task_overdue_days` (a line overdue by more days is hidden) and `focus.task_horizon_days` (a line dated further ahead is hidden), both off by default, hidden lines counted on the section's heading as the filter already does ("3 hidden"). Pro: the same shape as the command center's windows; nothing disappears without a count. Con: two settings. (b) the same two windows as picks in the Focus filter's list. Pro: changed on the board itself. Con: the filter list grows and a window is chosen again per page. (c) leave it, the lazy option. Recommendation: (a).

## The cases' first run (unchanged tree)

Command: `npx vitest run --config .agents/scratch/vitest.cases.ts --silent=false --reporter verbose --maxWorkers 4` (TMPDIR unset). Output verbatim, `<check mark>` for the one non-ASCII character:

```
if, state: {"error":"","log":["rows called","rows called","teardown read 2 rows"],"html":"<p>loading</p>"}
if, subscriber: {"error":"the state is null","log":["rows called","rows called with null","teardown read threw: the state is null\n\n\tin <unknown>\n\tin Parent.svelte\n\tin undefined\n","rows called with null"],"html":"<p>loading</p>"}
each, state: {"error":"","log":["rows called","teardown read 2 rows"],"html":"<p>loading</p>"}
each, subscriber: {"error":"","log":["rows called","teardown read 2 rows"],"html":"<p>loading</p>"}
 <check mark> |mount| .agents/scratch/c4.mount.svelte.ts > C4: the state turns null under a drawn body 58ms
C7 ahead 0 {"asked":["Push main to origin/main? 0 commits go to the upstream. Nothing is forced."],"sent":[]}
C7 ahead 1 {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"sent":[]}
C8 one hub []
C8 two hubs []
 <check mark> |cases| .agents/scratch/client.case.ts > C7: Push from the remote menu at 0 and at 1 ahead 7ms
 <check mark> |cases| .agents/scratch/client.case.ts > C8: the feed files Group by Owner reads 1ms
C1 {"error":"","code_availability":{"status":"deposited","url":"https://github.com/u/other","date":"2026-12-17"},"row":{"repo":"other","made":false,"mirror":"/private/var/folders/7r/49ks4w4558vcr57tvb9svmph0000gp/T/oculus-o226-cases-hwAHRX/mirrors/other"}}
C2a {"error":"","code_availability":{"status":"deposited","url":"https://github.com/u/ey","date":"2026-12-17"},"row":{"repo":"ey","made":true,"mirror":"/private/var/folders/7r/49ks4w4558vcr57tvb9svmph0000gp/T/oculus-o226-cases-hwAHRX/mirrors/ey"}}
C2b {"error":"","code_availability":{"status":"deposited","url":"https://github.com/u/ez","date":"2026-12-17"},"row":{"repo":"ez","made":true,"mirror":"/private/var/folders/7r/49ks4w4558vcr57tvb9svmph0000gp/T/oculus-o226-cases-hwAHRX/mirrors/ez"}}
C3 {"error":"","code_availability":{"status":"deposited","url":"https://github.com/u/other","date":"2026-12-17"},"row":{"repo":"other","made":false,"mirror":"/private/var/folders/7r/49ks4w4558vcr57tvb9svmph0000gp/T/oculus-o226-cases-hwAHRX/mirrors/other"}}
 <check mark> |cases| .agents/scratch/server.case.ts > C1, C2, C3: the manifest after a push and the row read after it 1101ms
C5 repository with no commit {"branch":"main","log":0,"branches":[],"upstream":false,"remotes":["origin"],"noCommitYet":true,"canPublish":true,"statusBarPublish":true}
C5 orphan branch with no commit {"branch":"fresh","log":0,"branches":["main"],"upstream":false,"remotes":["origin"],"noCommitYet":false,"canPublish":true,"statusBarPublish":true}
C6 git route publish, repository with no commit {"answer":{"ok":false,"output":"","error":"ambiguous argument 'HEAD': unknown revision or path not in the working tree."},"heads":""}
C6 git route publish, orphan branch {"answer":{"ok":false,"output":"","error":"ambiguous argument 'HEAD': unknown revision or path not in the working tree."},"heads":""}
C5 deposit mirror with no commit {"branch":"main","log":0,"branches":[],"upstream":false,"remotes":["origin"],"noCommitYet":true,"canPublish":true,"statusBarPublish":true}
C6 deposit push {"answer":{"ok":false,"output":"","error":"error: src refspec main does not match any"},"heads":"","manifest":{"status":"pending","repo":"nocommit"}}
C6 Publish to GitHub {"answer":{"ok":true,"output":"Pushed to ","error":""},"gh":[["repo","create","nocommit-gh","--public","--source","/private/var/folders/7r/49ks4w4558vcr57tvb9svmph0000gp/T/oculus-o226-cases-hwAHRX/mirrors/nocommit-gh","--remote","origin","--push"]]}
 <check mark> |cases| .agents/scratch/server.case.ts > C5 and C6: a branch with no commit, and an orphan branch with no commit 737ms
C11 {"at":"2026-12-16T00:00:00.000Z","commit":"","deposit":{"state":"unchecked","reason":"never_fetched"}}
C12 {"at":"2026-12-16T00:00:00.000Z","commit":"","deposit":{"state":"unchecked","reason":"never_fetched"}}
marks {"hub:cloned":{"tag":"uncommitted","changes":1},"hub:ey":{"tag":"uncommitted","changes":1},"hub:ez":{"tag":"uncommitted","changes":1},"hub:nocommit":{"tag":"never_fetched","changes":2},"hub:nocommit-gh":{"tag":"uncommitted","changes":2},"hub:unread":{"tag":"never_fetched","changes":3}}
 <check mark> |cases| .agents/scratch/server.case.ts > C11 and C12: the deposit check of a cloned mirror and of a mirror with a remote and no ref 916ms
 Test Files  3 passed (3)
```

Each case showed the defect the brief describes and none showed the brief's rules giving a wrong result: C1 and C3 write no `repo` and the row loses its mirror (`made:false`); C2 writes none and keeps it; C4 throws "the state is null" in a teardown for a state Svelte keeps no old value of, drawn under `{#if}{@const}`, and not under a keyed `{#each}`; C5 offers Publish Branch everywhere on a branch with no commit, the orphan branch included; C6 answers git's own lines, and Publish to GitHub runs `gh`; C7 asks "0 commits go to the upstream"; C8 finds no feed file; C11 reads a fresh clone as never fetched. C9 and C10 were judged by reading: the tag sits in the kept tail (`.actions.kept { flex: none }`), so it never shrinks and the name is cut first.

### The cases after the change

C1, C2, C3, C11, C12 (`server.case.ts`, run whole):

```
C1 {"error":"","code_availability":{"status":"deposited","repo":"ex","url":"https://github.com/u/other","date":"2026-12-17"},"row":{"repo":"ex","made":true,"mirror":"/private/tmp/oculus-o226-cases-QKViHn/mirrors/ex"}}
C2a {"error":"","code_availability":{"status":"deposited","url":"https://github.com/u/ey","date":"2026-12-17"},"row":{"repo":"ey","made":true,"mirror":"/private/tmp/oculus-o226-cases-QKViHn/mirrors/ey"}}
C2b {"error":"","code_availability":{"status":"deposited","url":"https://github.com/u/ez","date":"2026-12-17"},"row":{"repo":"ez","made":true,"mirror":"/private/tmp/oculus-o226-cases-QKViHn/mirrors/ez"}}
C3 {"error":"","code_availability":{"status":"deposited","repo":"ew","url":"https://github.com/u/other","date":"2026-12-17"},"row":{"repo":"ew","made":true,"mirror":"/private/tmp/oculus-o226-cases-QKViHn/mirrors/ew"}}
C11 {"at":"2026-12-16T00:00:00.000Z","commit":"","deposit":{"state":"behind","paths":[{"letter":"M","path":"a.py"}]}}
C12 {"at":"2026-12-16T00:00:00.000Z","commit":"","deposit":{"state":"unchecked","reason":"never_fetched"}}
marks {"hub:cloned":{"tag":"uncommitted","changes":1},"hub:ew":{"tag":"uncommitted","changes":1},"hub:ex":{"tag":"uncommitted","changes":1},"hub:ey":{"tag":"uncommitted","changes":1},"hub:ez":{"tag":"uncommitted","changes":1},"hub:nocommit":{"tag":"never_fetched","changes":2},"hub:nocommit-gh":{"tag":"uncommitted","changes":2},"hub:unread":{"tag":"never_fetched","changes":3}}
      Tests  3 passed (3)
```

C5 and C6 (`server.case.ts -t C5`, after its status-bar line gained `status.committed &&`, the condition RepoItems.svelte now draws by):

```
C5 repository with no commit {"branch":"main","log":0,"branches":[],"upstream":false,"remotes":["origin"],"noCommitYet":true,"canPublish":false,"statusBarPublish":false}
C5 orphan branch with no commit {"branch":"fresh","log":0,"branches":["main"],"upstream":false,"remotes":["origin"],"noCommitYet":false,"canPublish":false,"statusBarPublish":false}
C6 git route publish, repository with no commit {"answer":{"ok":false,"output":"","error":"This branch has no commit yet, so there is nothing to publish; commit first"},"heads":""}
C6 git route publish, orphan branch {"answer":{"ok":false,"output":"","error":"This branch has no commit yet, so there is nothing to publish; commit first"},"heads":""}
C5 deposit mirror with no commit {"branch":"main","log":0,"branches":[],"upstream":false,"remotes":["origin"],"noCommitYet":true,"canPublish":false,"statusBarPublish":false}
C6 deposit push {"answer":{"ok":false,"output":"","error":"The deposit's branch has no commit yet, so there is nothing to push; commit first"},"heads":"","manifest":{"status":"pending","repo":"nocommit"}}
C6 Publish to GitHub {"answer":{"ok":false,"output":"","error":"The deposit's branch has no commit yet, so there is nothing to push; commit first"},"gh":[]}
      Tests  1 passed | 2 skipped (3)
```

C4 (`c4.mount.svelte.ts`; `ParentEach.svelte` and `RepoNew.svelte` draw the body as DepositRepo.svelte and Repo.svelte now do, `RepoOld.svelte` as Repo.svelte did):

```
if, state: {"error":"","log":["rows called","rows called","teardown read 2 rows"],"html":"<p>loading</p>"}
if, subscriber: {"error":"the state is null","log":["rows called","rows called with null","teardown read threw: the state is null\n\n\tin <unknown>\n\tin Parent.svelte\n\tin undefined\n","rows called with null"],"html":"<p>loading</p>"}
each, state: {"error":"","log":["rows called","teardown read 2 rows"],"html":"<p>loading</p>"}
each, subscriber: {"error":"","log":["rows called","teardown read 2 rows"],"html":"<p>loading</p>"}
repo unchanged, state: {"error":"","log":["rows called","rows called","teardown read 2 rows"],"html":"<p>none</p>"}
repo unchanged, subscriber: {"error":"Cannot read properties of null (reading 'n')","log":["rows called","rows called","teardown read threw: Cannot read properties of null (reading 'n')\n\n\tin <unknown>\n\tin Outer.svelte\n\tin undefined\n","rows called"],"html":"<p>none</p>"}
repo changed, state: {"error":"","log":["rows called","teardown read 2 rows"],"html":"<p>none</p>"}
repo changed, subscriber: {"error":"","log":["rows called","teardown read 2 rows"],"html":"<p>none</p>"}
```

C7 (`client2.case.ts -t C7`; the graph route is answered by the server's own `graphPage` over real repositories, a plain clone and a clone under `mirrors/`):

```
C7 repository graph 0 ahead {"asked":[],"said":["origin/main already holds every commit of main, so there is nothing to push."],"sent":[],"held":1}
C7 repository menu 0 ahead {"asked":[],"said":["origin/main already holds every commit of main, so there is nothing to push."],"sent":[],"held":1}
C7 repository graph commit outside {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/repo"],"held":1}
C7 repository menu commit outside {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/repo"],"held":1}
C7 repository graph 1 ahead {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/repo"],"held":0}
C7 repository menu 1 ahead {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/repo"],"held":0}
C7 deposit graph 0 ahead {"asked":[],"said":["origin/main already holds every commit of main, so there is nothing to push."],"sent":[],"held":1}
C7 deposit menu 0 ahead {"asked":[],"said":["origin/main already holds every commit of main, so there is nothing to push."],"sent":[],"held":1}
C7 deposit graph commit outside {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/mirrors/dep"],"held":1}
C7 deposit menu commit outside {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/mirrors/dep"],"held":1}
C7 deposit graph 1 ahead {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/mirrors/dep"],"held":0}
C7 deposit menu 1 ahead {"asked":["Push main to origin/main? 1 commit goes to the upstream. Nothing is forced."],"said":[],"sent":["/tmp/o226-c7-JYKUWS/mirrors/dep"],"held":0}
 <check mark> |cases| .agents/scratch/client2.case.ts > C7: Push at 0 ahead reads the count again 45389ms
```

The case's `ask` answers yes at once, so "sent" is the write a yes sends. "graph" calls `askPush` as GraphActions.svelte's Push does; "menu" calls `pickedRemote(root, 'push', ...)` as the `...` menu does. On a deposit the push that a yes sends goes through `repositories.push`, which routes a mirror's root to the deposit route; the case stands that store in with a double, so the route itself is not exercised here.

C8 (`client2.case.ts -t C8`, run after the last change to owner-input.ts):

```
C8 both feed words [{"hub":"hub","key":"leads","file":".oculus/data/feeds/leads.yml"},{"hub":"hub","key":"radar","file":".oculus/data/feeds/radar.yml"}]
C8 no feed words []
C8 two hubs [{"hub":"hub","key":"leads","file":".oculus/data/feeds/leads.yml"},{"hub":"other","key":"leads","file":".oculus/data/feeds/leads.yml"}]
      Tests  1 passed | 1 skipped (2)
```

The entry with no file (`nofile`) is left out. The case does not hand a snapshot collection, so the "held by a collection" filter is read in code (`owner-input.ts` `feedFiles`, `!held.has(hubId(hub, entry.key))`), not run.

### Test rows run on the unchanged source

New and changed rows, run before the code change (`vitest run` of deposit-remote, git-ops, compare/): 7 failed, 69 passed. Failures quoted:

- deposit-remote "writes repo when 'an https remote' names another repository, and the rows read the mirror as made": `AssertionError: expected { status: 'deposited', ...(5) } to match object { repo: 'renamed-https', ...(3) }`; the 'an SSH remote' row fails the same way.
- deposit-remote "is refused in plain words on a branch with no commit, and pushes nothing": `expected 'error: src refspec main does not matc...' to be undefined` (the key `server.deposit.push_no_commit` was not in the catalog yet).
- deposit-remote "refuses Publish to GitHub in plain words on a branch with no commit before gh runs": `expected true to be false`.
- git-ops "refuses to publish ... with no commit in plain words, and pushes nothing", both rows: `expected 'ambiguous argument \'HEAD\': unknown ...' to be undefined`.
- checks.test.ts table: for the cloned rows `-"state": "current"` / `+"reason": "never_fetched", +"state": "unchecked"`, and for cloned-behind the expected finding "the deposit differs from what the code folder would ship in one file, checked 2026-12-12 11:30: a.py; Sync, Commit and Push the deposit" against received `[]`.

The two "writes no repo" rows and check-runs.test.ts (rows moved, results unchanged) passed on the unchanged source. After the change every one of these rows passes (final-3 long run below: 109 of 110, the one failure the table's own limit, then passed alone).

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| 1. A deposit stays the same deposit after its first push | DONE | C1/C3 after: `repo` written, `made:true`; G161 rows pass in the long run |
| 2. The Deposits view never fails its page | DONE (look at landing owed) | C4 after: no error for the keyed `{#each}` structure; type check clean |
| 3a. No Publish Branch on a branch with no commit | DONE | C5 after: `canPublish:false`, `statusBarPublish:false`, orphan included |
| 3b. The server refuses first in plain words | DONE | C6 after; git-ops and deposit-remote rows |
| 3c. Push at 0 ahead reads the count again | DONE | C7 after |
| 4. Group by Owner places feed files | DONE | C8 after; `owner-records.test.ts` deleted |
| 5. The tag gives way before the name | DONE (look at landing owed, C9) | CSS below |
| 6. The deposit checks use the row tag's rule | DONE | C11/C12 after; checks.test.ts rows |
| Verify list, last round | NOT GREEN | four 5 s timeouts, quoted below |

### Verify list, round 4 of 4 (the last), verbatim

Run by `.agents/scratch/final.sh` after `npm run diagrams` (`diagrams exit 0`), over the 32 changed files listed by `git status --short` less the deleted one and `docs/diagrams/`. Non-ASCII written by name.

```
diagrams exit 0
13:09  up 12 days,  1:48, 1 user, load averages: 21.62 21.25 20.58
== prettier
Checking formatting...
All matched files use Prettier code style!
exit 0
== eslint

/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226/config/text/server.yml
  0:0  warning  File ignored because no matching configuration was supplied

/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226/config/text/views/sessions/changes.yml
  0:0  warning  File ignored because no matching configuration was supplied

<heavy multiplication x> 2 problems (0 errors, 2 warnings)

exit 0
== ascii
exit 0
== check
> svelte-kit sync && svelte-check --tsconfig ./tsconfig.json

1797509426204 START "/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226"
1797509426222 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
exit 0
== unused
exit 0
diff exit 0
== vitest
     <multiplication sign> reads the first tag that applies, for every row whatever the checks cover 18374ms
     <multiplication sign> fetches every made mirror with a remote, the checks keeping their coverage 13538ms
     <multiplication sign> holds across src/lib 5264ms
     <multiplication sign> has a reader for every top-level key of every catalog file 9261ms
------- Failed Tests 4 -------
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/tree/boundaries.test.ts > layer boundaries > holds across src/lib
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/deposit/deposit-rows.test.ts > the tag of each row (G160) > reads the first tag that applies, for every row whatever the checks cover
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/deposit/deposit-rows.test.ts > what Fetch All fetches (G156) > fetches every made mirror with a remote, the checks keeping their coverage
Error: Test timed out in 5000ms.
 Test Files  3 failed | 7 passed (10)
      Tests  4 failed | 106 passed (110)
   Duration  61.83s (transform 11.55s, setup 0ms, import 32.96s, tests 210.27s, environment 3ms)
exit 0
13:11  up 12 days,  1:50, 1 user, load averages: 16.90 18.91 19.69
```

The `diff exit 0` line is `diff ../O226-base/unused-exports.txt .agents/scratch/unused-after.txt` printing nothing: no new unused export. The two eslint warnings are the two YAML catalogs, which eslint has no configuration for. The vitest `exit 0` is grep's, not vitest's; the result is the "Test Files" line.

The same vitest list with `--testTimeout 300000 --hookTimeout 300000`, run between round 3 and round 4 on the same source but for the checks.test.ts timeout:

```
13:04  up 12 days,  1:43, 1 user, load averages: 26.40 20.35 20.03
 FAIL  |unit| tests/server/git/deposit/compare/checks.test.ts > the reproduction check and its finding, one row per state of reproduced.commit (G156) > gives each row its verdict and its finding, and keeps the results in the results file
Error: Test timed out in 30000ms.
 Test Files  1 failed | 9 passed (10)
      Tests  1 failed | 109 passed (110)
   Duration  109.55s (transform 23.06s, setup 0ms, import 72.80s, tests 345.64s, environment 4ms)
```

checks.test.ts alone after its limit went to 120 s: `<check mark> ... gives each row its verdict and its finding, and keeps the results in the results file 58941ms`, `Test Files  1 passed (1)`, `Tests  3 passed (3)`, at load averages 18.03 to 25.88.

Rounds of the verify list: 4. Round 1 was red on prettier (4 files), eslint (`svelte/valid-each-key` in DepositRepo.svelte and Repo.svelte), comment-width (3 lines) and boundaries (owner-input.ts imported `data/`); round 2 on one comment line in `state/shared/page/hubs.ts`; rounds 3 and 4 on timeouts only.

### Timeouts on the unchanged tree

`deposit-rows.test.ts` run on a copy of `O226-base`'s config, src, tests and utils (a `base` project of the case config), alternating with the worktree, verbatim:

```
12:31  up 12 days,  1:10, 1 user, load averages: 21.92 23.74 24.51
 x |base| ... deposit-rows.test.ts > the tag of each row (G160) > reads the first tag that applies, for every row whatever the checks cover 42736ms
   -> Test timed out in 5000ms.
 x |base| ... deposit-rows.test.ts > what Fetch All fetches (G156) > fetches every made mirror with a remote, the checks keeping their coverage 21309ms
   -> Test timed out in 5000ms.
      Tests  2 failed | 8 passed (10)
12:33  (worktree) ... reads the first tag that applies ... 57501ms  -> Test timed out in 5000ms.
                  ... fetches every made mirror with a remote ... 16866ms -> Test timed out in 5000ms.
12:36  (base)     ... reads the first tag that applies ... 15508ms  -> timed out; fetches every made mirror ... 26642ms -> timed out
12:38  (worktree) ... reads the first tag that applies ... 88087ms  -> timed out; fetches every made mirror ... 35055ms -> timed out
```

(Here `x` stands for `<multiplication sign>`, `->` for the arrow, `...` for the long path, shortened only in this table; the full lines are of the same form as above.) The base times out on both rows in both runs, so the red lines are not made by this step. The worktree's first row is slower in both runs (57501 and 88087 ms against 42736 and 15508 ms); a fresh clone is now compared where it was skipped as never fetched, which is item 6's rule, and adds real comparisons to that row. The deposit-rows test file has no timeout of its own and this step does not add one.

## Files (from `diff -rq` against `O226-base`, line counts before and after)

| File | Before | After |
|---|---|---|
| `config/text/server.yml` | 694 | 696 |
| `config/text/views/sessions/changes.yml` | 160 | 161 |
| `src/lib/data/index.ts` | 870 | 872 |
| `src/lib/data/model/machine/model-deposits.ts` | 166 | 169 |
| `src/lib/data/model/model-collections.ts` | 573 | 576 |
| `src/lib/server/git/deposit/compare/checks.ts` | 599 | 628 |
| `src/lib/server/git/deposit/deposit-remote.ts` | 182 | 201 |
| `src/lib/server/git/deposit/deposit.ts` | 529 | 540 |
| `src/lib/server/git/git-remote.ts` | 119 | 124 |
| `src/lib/shell/status/RepoItems.svelte` | 294 | 296 |
| `src/lib/state/shared/page/hubs.ts` | 88 | 90 |
| `src/lib/state/sources/repositories/repositories.ts` | 698 | 709 |
| `src/lib/state/workbench/navigation/status.ts` | 684 | 688 |
| `src/lib/ui/tree/TreeItem.svelte` | 486 | 508 |
| `src/lib/ui/tree/item-props.ts` | 125 | 131 |
| `src/lib/ui/tree/row/TreeActions.svelte` | 162 | 186 |
| `src/lib/views/boards/deposits/DepositList.svelte` | 243 | 254 |
| `src/lib/views/boards/deposits/DepositRepo.svelte` | 283 | 291 |
| `src/lib/views/shared/changes/CommitBox.svelte` | 440 | 441 |
| `src/lib/views/shared/changes/graph/GraphActions.svelte` | 102 | 103 |
| `src/lib/views/shared/changes/groups/owner-index.svelte.ts` | 57 | 57 |
| `src/lib/views/shared/changes/groups/owner-input.ts` | 84 | 88 |
| `src/lib/views/shared/changes/pane/RepoBody.svelte` | 175 | 178 |
| `src/lib/views/shared/changes/refs/RepoRow.svelte` | 275 | 282 |
| `src/lib/views/shared/changes/refs/stash-tag.ts` | 194 | 241 |
| `src/lib/state/sources/repositories/answers.ts` | 364 | 383 |
| `src/lib/views/shared/changes/graph/Graph.svelte` | 511 | 506 |
| `src/lib/views/boards/deposits/reproduced-prompt.ts` | 76 | 68 |
| `src/lib/views/sources/repositories/repo/Repo.svelte` | 243 | 253 |
| `tests/data/helpers/hub-names.test.ts` | 386 | 387 |
| `tests/server/git/deposit/compare/checks.test.ts` | 870 | 546 |
| `tests/server/git/deposit/compare/check-runs.test.ts` | new | 442 |
| `tests/server/git/deposit/deposit-remote.test.ts` | 372 | 454 |
| `tests/server/git/git-ops.test.ts` | 629 | 650 |
| `tests/views/boards/focus/rows.test.ts` | 88 | 89 |
| `tests/views/sources/repositories/owner-records.test.ts` | 102 | deleted |

Counts by `wc -l` on the tree as handed back and on `O226-base`. Generated by `npm run diagrams`: `docs/diagrams/layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg`.

Paths outside the brief's lists, each needed: `src/lib/state/workbench/navigation/status.ts` (the status bar's `committed`), `src/lib/data/model/model-collections.ts` and `src/lib/data/index.ts` (the per-hub feed words), `src/lib/state/shared/page/hubs.ts` (re-export of `collectionFiles` so a view reaches it through state), `src/lib/data/model/machine/model-deposits.ts` (docs of `never_fetched` and `fetched`), `src/lib/ui/tree/item-props.ts` (the `gives` prop TreeItem takes, which item 5 needs), `src/lib/state/sources/repositories/answers.ts`, `src/lib/views/shared/changes/graph/Graph.svelte` and `src/lib/views/boards/deposits/reproduced-prompt.ts` (the one graph-page read, repair round 1 item 1), `tests/data/helpers/hub-names.test.ts` and `tests/views/boards/focus/rows.test.ts` (`feeds: []` in their HubVocab fixtures for the type check), and `tests/server/git/deposit/compare/check-runs.test.ts` (the split).

## Judgment calls

- Item 1: `nameOf` of deposit.ts became the exported `repoNameOf(url)`; the step adds no exported `nameOf`: `grep -rn "export function nameOf" src` prints `src/lib/data/helpers/files/paths.ts:37`, `src/lib/data/helpers/run/schedules.ts:85` and `src/lib/views/shared/card/card.ts:125` (with `nameOfPage` in `ui/controls/editor/kit/lsp/transport/edits.ts:134` and `nameOfCode` in `data/helpers/keys/keys.ts:53`), all of them on the base already. `recordPush` writes `code_availability.repo` when `repoNameOf(url) !== deposit.repo`.
- Item 2, the cause. zag's machine reads its props as it exits: `@zag-js/svelte` 1.44.0 `dist/machine.svelte.js:200-209` (`onDestroy` runs `action(machine.exit)`). In Svelte 5.57.1 a read during a teardown runs a dirty derived again: `node_modules/svelte/src/internal/client/runtime.js:663-676` (`if (is_destroying_effect)` ... `value = execute_derived(derived)`), and `execute_derived`'s guard that keeps the stale value of a derived whose parent is destroyed applies only outside a teardown (`src/internal/client/reactivity/deriveds.js:349-357`, `!is_destroying_effect &&`). Only a source Svelte wrote in that flush reads as it was (`runtime.js:659-661` with `reactivity/sources.js:190-197`). DepositRepo's `row` comes from a query (`Deposits.svelte:144-149` over `deposit.svelte.ts` `rows()`, an `Asked` read of the query cache through a `$state` tick), which has no old value; after a push that renames the repository `row.mirror` changes, `mirrorFor` answers null, and the `{@const shown = shownGit}` closure re-run in the teardown hands `depositKeyRows` null (`deposit-rows.ts:26`). Repositories.svelte draws Repo.svelte under `{:else if held !== null}` with `git={held}` (`Repositories.svelte:382-386`), the same shape, so Repo.svelte is changed the same way (C4 "repo unchanged, subscriber" throws). The fix: both draw RepoBody in a keyed `{#each drawn as one (one.root)}` over a one-item list, whose item keeps its value through the teardown. `deposit-rows.ts` needed no change.
- Item 3a: the field is computed from `GitState`: `holdsCommit(git) = git.log.length > 0 || git.branches.some((one) => one.current)` in `state/sources/repositories/repositories.ts`, checked on real repositories in C5 (no commit: log 0 and no branch; orphan: log 0, only `main` listed and not current). The status bar reads it through a new `RepoStatus.committed`. A second `holdsCommit(at: Where)` exists server-side in deposit.ts (`git rev-parse --verify --quiet HEAD`); the two have one name in two layers on purpose, one over the read state and one over the repository.
- Item 3b: grep for an existing helper, `grep -rn "'--verify'" src/lib/server`, found only inline uses, so deposit.ts gained `holdsCommit`; git-remote.ts `publish` runs the same rev-parse inline before `--abbrev-ref HEAD`.
- Item 3c: the count is read again through the graph's first page (`readGraphPage(root, 0, signal)` in `state/sources/repositories/answers.ts`, then `outgoing.length`), the one function the Graph section and the reproduced commit's dialog read a page through as well. `outgoing` is capped at the graph's page size (MAX_ENTRIES 200), so a count above 200 is asked as 200. The read runs inside `repositories.holding`, so the root shows Working and a Cancel ends it; a failed read says `repositories.graph_failed` (or the route's sentence) on the message line. `askPush` lives in stash-tag.ts, since repositories.svelte.ts is at 875 lines.
- Item 4: HubVocab gained `feeds: FeedKind[]` filled by `feedRegistries(config.merged)` in `hubVocabOf`; owner-input.ts types `vocabs` structurally (`{ list: { value: unknown }; feeds: readonly string[] }`) and reads `collectionFiles` through `state/shared/page/hubs.ts`, since a view may not import `data/` (boundaries test).
- Item 5: a new TreeItem snippet `gives`, drawn after the count and before `after` in a `TreeActions` box with `giving`. RepoRow passes it through; DepositList passes the tag only when the row is made and has a tag, so a row without one keeps the layout of every other row. The tag's whole words are a line of the row's own hover words (under the full title where the row has one), and the tag's span carries no `title`, so a pointer resting on the tag opens the row's one Tooltip (`over={box}`) and nothing else.
- Item 6: a covered mirror with no remote is compared; with no `origin/main` it reads `compare_failed`, where it read `never_fetched`. checks.test.ts (870 lines with the new rows) was split: the describe "what a run of the deposit checks covers and what it survives" moved whole to check-runs.test.ts with a world of its own. G156's Test line in `agents/guarded.md` names checks.test.ts; the moved rows now live in check-runs.test.ts, which the orchestrator adds to that line (I did not edit guarded.md).
- Existing helper greps: `grep -rn "graphUrl(\|graphPageOf(" src` (now printing the definitions of `graphUrl` and `graphPageOf` and the two calls inside `readGraphPage`, see repair round 1), `grep -rn "'--verify'" src/lib/server` (above), `grep -rn "collectionFiles" src/lib/state src/lib/views` (state/sessions/view-source.ts imports it from data; no view-reachable export existed, hence the re-export).
- History-word grep over added comment lines: `git diff -U0 -- src tests config | grep -E "^\+" | grep -vE "^\+\+\+" | grep -E "^\+\s*(//|\*|/\*|#|<!--)" | grep -inE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands"` prints 15 lines, every one "before" in the sense of order or place ("refused before `gh` runs", "drawn after the count and before `after`", "null before the config payload"); none is history.
- Stale text grep: `grep -n -i "never fetched\|FETCH_HEAD\|Publish Branch\|nothing to push\|code_availability.repo\|feed files\|Group by Owner" docs/HELP.md docs/data-map.md docs/decks.md README.md` finds HELP.md:153 and :223; neither is made false. HELP.md:223 says a feed's file is drawn under its collection's group, which the change makes true. No other head comment, doc or catalog paragraph found stale.
- One scratch case program (`client2.case.ts`) had its wait loop and timeout replaced by an inline python replacement instead of Edit; it is a scratch file, removed, and no delivered file was changed by a script.

### Edits to existing tests and assertions

- checks.test.ts: `fetched: expected !== undefined && row.repo !== 'unfetched'` became `fetched: expected !== undefined && !UNFETCHED.includes(row.repo ?? '')` with `UNFETCHED = ['cloned', 'unread']`.
- checks.test.ts: the rows 'never-fetched' and 'never-fetched-empty' moved from `repo: 'unfetched'` (a fresh clone) to `repo: 'unread'` (`git init` plus `remote add origin`), with their expectations unchanged; the clone is now 'cloned' with rows of its own.
- checks.test.ts: the table `it` gained a timeout, `}, 120_000);` (none before; default 5000 ms).
- check-runs.test.ts (moved rows): `CURRENT`'s `reproduction: { state: 'current', commit: commits.third }` became `commit: deposited`, and one `commit: commits.third` expectation became `commit: deposited`, `deposited` being the moved world's own pushed commit, the commit its manifests name.
- deposit-remote.test.ts: `plant(name, status)` became `plant(name, status, named = true)` and `mirrorOf(name)` became `mirrorOf(name, commit = true)`; the defaults keep every existing call as it was.
- hub-names.test.ts and focus/rows.test.ts: `feeds: []` added beside `new_project_dir: {}` in a HubVocab fixture.
- owner-records.test.ts: deleted, as the brief says.

## Visible changes

- After a push to a remote whose last segment differs from the mirror's name, the Deposits list keeps the row on its mirror (before: the row read as not made, with Create Deposit).
- The Deposits view no longer draws "This page could not be drawn because of an error: rows is not iterable" when a deposit's state is read again; the Repositories view's pane is drawn the same way.
- Publish Branch is not offered on a branch with no commit, an orphan branch included, in the Graph head, the commit box, the `...` menu, the repository row and the status bar (before: offered).
- A publish or deposit push of such a branch is answered "This branch has no commit yet, so there is nothing to publish; commit first" or "The deposit's branch has no commit yet, so there is nothing to push; commit first" (before: git's "ambiguous argument 'HEAD'..." or "error: src refspec main does not match any"); Publish to GitHub on such a mirror is refused with the second sentence and `gh` does not run (before: the repository was created).
- Push at 0 commits ahead from the Graph head or the `...` menu: the root shows Working while the count is read; with none, no question, and the message line says "origin/main already holds every commit of main, so there is nothing to push." (before: the question "0 commits go to the upstream"); with a commit made outside oculus, the question names the count read.
- Group by Owner draws a feed's data file under its collection's group (before: under Hub).
- A deposit row's tag is cut with an ellipsis, down to the width of 3 characters, before the name is cut (before: the tag kept its width and the name was cut down to its least).
- A deposit row's hover words, with a tag drawn: the full title where the name is another, then on a line of its own the tag's whole words, for example the full title over "changes not committed"; a row whose name is its title shows the tag's words alone (before: the full title alone, or no hover words, and the tag's words only in the browser's own tip on the tag).
- The Deposits check of a freshly cloned mirror compares it (before: "not checked, never fetched"); a mirror with a remote and no remote-tracking ref still reads never fetched.

### C9 and C10: the CSS and why it holds

```css
/* TreeItem.svelte, a row given `gives` */
.item.giving .main { flex-grow: 1000; max-width: max-content; margin-right: auto; }
/* TreeActions.svelte */
.actions.giving { flex: 1 1 0; flex-direction: row; flex-wrap: nowrap; min-width: 3ch; max-width: max-content; }
.actions.giving > :global(*) { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

The name (`.main`, basis 0, `min-width: var(--row-least)`) and the tag's box (basis 0, `min-width: 3ch`) are the only growing items of the row; Branch/Sync, the badge and the kept `...` keep their content width. When the row is wider than everything at its least, the free room is shared 1000 to 1. If the room is less than the name's whole width plus 3ch, the tag's share is under its least, the flex algorithm freezes it at 3ch and gives the rest to the name; if the room is more, the name's share passes its `max-content`, it is frozen whole and the tag takes what is left up to its own `max-content`, cut with an ellipsis below it. So the tag shrinks first and the name is cut only once the tag is at 3ch. Narrower still, both bases (0) are under their least, both freeze at it, and the Branch box shrinks as in any repository row. Room left after both are whole goes to the name's `margin-right: auto`, so the controls stay at the right edge. Create Deposit stays in `tail`, the kept box (`flex: none`), so it is whole. C10: `.giving` is set only on a TreeItem given `gives`, which only DepositList does (`grep -rn "gives=\|{gives}\|class:giving\|\.giving" src` prints TreeItem.svelte:202 and :389, TreeActions.svelte:46 to :135, RepoRow.svelte:161 and DepositList.svelte:226; the plain word `giving` is also in `item-props.ts` and in prose of ten other files); the other boxes' rules changed from `.actions:not(.yielding)` to `.actions:not(.yielding, .giving)`, which select the same boxes for every row without a giving box, so the Repositories view's rows and every other tree row are drawn as before.

## Anything in the brief that was wrong or impossible

- The brief's paths for item 4 name only owner-input.ts and owner-index.svelte.ts, but the page carried no per-hub feed words (`HubVocab` had none), so the data layer and two fixtures were widened, and a view may not import `collectionFiles` from `data/`, so `state/shared/page/hubs.ts` re-exports it.
- The brief's verify list cannot be green on this machine at its load (averages 16 to 27 through the run): four tests time out at 5000 ms in the last round, two of them on the unchanged tree as well.

## Scratch case programs

All lived in `.agents/scratch/` and are removed. Sources verbatim.

`vitest.cases.ts`:

```ts
// Case-run config for step O226: the repository's own config with the projects replaced by two
// that read the case programs under .agents/scratch alone.
import { resolve } from 'node:path';
import base from '../../vite.config.ts';

const root = resolve(import.meta.dirname, '../..');

export default async (env: { mode: string; command: string }) => {
    const made = typeof base === 'function' ? await base(env as never) : base;
    return {
        ...made,
        root,
        test: {
            ...made.test,
            projects: [
                {
                    extends: true,
                    test: {
                        name: 'cases',
                        environment: 'node',
                        include: ['.agents/scratch/**/*.case.ts']
                    }
                },
                {
                    extends: true,
                    resolve: { conditions: ['browser'] },
                    test: {
                        name: 'mount',
                        environment: 'jsdom',
                        include: ['.agents/scratch/**/*.mount.svelte.ts'],
                        server: { deps: { inline: [/svelte/] } }
                    }
                },
                {
                    extends: true,
                    test: {
                        name: 'base',
                        environment: 'node',
                        include: ['.agents/scratch/base-run/tests/server/git/deposit/*.test.ts']
                    }
                }
            ]
        }
    };
};
```

`server.case.ts` (line 145, `status.committed &&`, was added for the run after the change; the first run had no such field):

```ts
// Case runs of step O226 over real git in a temporary folder: C1, C2, C3, C5, C6, C11 and C12.
// Prints one line per case; asserts nothing.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from 'vitest';
import { parse } from 'yaml';
import { createGithub, push } from '../../src/lib/server/git/deposit/deposit-remote.ts';
import type { GhRun } from '../../src/lib/server/git/deposit/deposit-git.ts';
import { depositRows, type DepositOptions } from '../../src/lib/server/git/deposit/deposit.ts';
import { publish } from '../../src/lib/server/git/git-remote.ts';
import { readState } from '../../src/lib/server/core/git/state.ts';
import { watchDepositChecks } from '../../src/lib/server/git/deposit/compare/checks.ts';
import { ignoreText } from '../../src/lib/server/git/deposit/deposit-tree.ts';
import { Hub } from '../../src/lib/server/core/channels.ts';
import { canPublish, noCommitYet } from '../../src/lib/state/sources/repositories/repositories.ts';
import { repositoryOf } from '../../src/lib/state/workbench/navigation/status.ts';
import type { WriteTarget } from '../../src/lib/server/edit/writes.ts';
import { noCredentials } from '../../tests/fixtures/doubles.ts';
import { it, scratchDir, test } from '../../tests/fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    writeInside
} from '../../tests/fixtures/hubs/deposit-world.ts';
import { gitAt } from '../../tests/server/git/refs/repo.ts';
import { TEXT } from '../../tests/server/text.ts';

isolateDepositGit();

let dir = '';
let hub = '';
let mirrors = '';
let into: WriteTarget;
const calls: string[][] = [];
const gh: GhRun = (args) => {
    calls.push(args);
    return Promise.resolve({ ok: true, output: '', error: '' });
};
const options = (): DepositOptions => ({ mirrors, into, gh, credentials: noCredentials() });

function plant(name: string, repo: boolean, files: Record<string, string> = {}): void {
    const lines = [
        `id: ${name}`,
        'tier: research',
        'stage: exploring',
        `title: "The title of ${name}"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        '  status: pending',
        ...(repo ? [`  repo: ${name}`] : []),
        ''
    ];
    writeInside(dir, join(hub, 'projects', name), 'project.yml', lines.join('\n'));
    const code = { 'run.py': 'print(1)\n', ...files };
    for (const [path, body] of Object.entries(code)) {
        writeInside(dir, join(hub, 'projects', name, 'code'), path, body);
    }
}

function block(name: string): Record<string, unknown> {
    const file = join(hub, 'projects', name, 'project.yml');
    return (parse(readFileSync(file, 'utf8')) as { code_availability: Record<string, unknown> })
        .code_availability;
}

function bare(name: string): string {
    const made = join(dir, 'remote', `${name}.git`);
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', made]);
    return made;
}

function mirrorOf(name: string, commit = true): string {
    const mirror = join(mirrors, name);
    execFileSync('git', ['init', '-q', '-b', 'main', mirror]);
    if (commit) {
        writeInside(dir, mirror, 'run.py', 'print(1)\n');
        gitIn(mirror, 'add', '-A');
        gitIn(mirror, 'commit', '-q', '-m', 'First');
    }
    return mirror;
}

test.beforeAll(() => {
    dir = realpathSync(scratchDir('oculus-o226-cases-'));
    hub = join(dir, 'hub');
    mirrors = join(dir, 'mirrors');
    mkdirSync(mirrors, { recursive: true });
    into = depositTarget(dir, hub, { scan: [{ dir: 'projects' }] });
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

/** A project named `name` whose mirror `name` pushes to `address`, sent to a bare repository. */
async function pushCase(name: string, address: string): Promise<string> {
    plant(name, false);
    const target = bare(`${name}-remote`);
    const mirror = mirrorOf(name);
    gitIn(mirror, 'remote', 'add', 'origin', address);
    gitIn(mirror, 'config', `url.${target}.pushInsteadOf`, address);
    const sent = await push(`hub:${name}`, TEXT, options());
    const written = block(name);
    const rows = await depositRows(options());
    const row = rows.find((one) => one.id === `hub:${name}`);
    return JSON.stringify({
        error: sent.error,
        code_availability: written,
        row: row === undefined ? null : { repo: row.repo, made: row.made, mirror: row.mirror }
    });
}

it('C1, C2, C3: the manifest after a push and the row read after it', async () => {
    console.log('C1', await pushCase('ex', 'https://github.com/u/other.git'));
    console.log('C2a', await pushCase('ey', 'https://github.com/u/ey.git'));
    console.log('C2b', await pushCase('ez', 'https://github.com/u/ez/'));
    console.log('C3', await pushCase('ew', 'git@github.com:u/other.git'));
    expect(true).toBe(true);
});

/** What each place that offers Publish Branch reads of the state of `root`. */
async function offers(root: string): Promise<string> {
    const { state } = await readState(noCredentials(), root, TEXT, '.worktrees');
    const status = repositoryOf(
        { root, path: '' },
        'file',
        [{ key: root, dir: root, label: 'r' } as never],
        { [root]: state } as never
    );
    return JSON.stringify({
        branch: state.branch,
        log: state.log.length,
        branches: state.branches.map((one) => `${one.name}${one.current ? '*' : ''}`),
        upstream: state.upstream,
        remotes: state.remotes,
        noCommitYet: noCommitYet(state),
        canPublish: canPublish(state),
        statusBarPublish:
            status !== null &&
            !status.tracked &&
            status.branch !== '' &&
            status.committed &&
            status.remotes.length === 1
    });
}

it('C5 and C6: a branch with no commit, and an orphan branch with no commit', async () => {
    const remote = bare('c5-remote');
    const empty = join(dir, 'c5-empty');
    execFileSync('git', ['init', '-q', '-b', 'main', empty]);
    gitIn(empty, 'remote', 'add', 'origin', remote);
    console.log('C5 repository with no commit', await offers(empty));
    const orphan = join(dir, 'c5-orphan');
    execFileSync('git', ['init', '-q', '-b', 'main', orphan]);
    writeInside(dir, orphan, 'a.txt', 'a\n');
    gitIn(orphan, 'add', '-A');
    gitIn(orphan, 'commit', '-q', '-m', 'First');
    gitIn(orphan, 'remote', 'add', 'origin', remote);
    gitIn(orphan, 'switch', '-q', '--orphan', 'fresh');
    console.log('C5 orphan branch with no commit', await offers(orphan));

    const roots = [dir];
    for (const [label, root] of [
        ['repository with no commit', empty],
        ['orphan branch', orphan]
    ]) {
        const answer = await publish(gitAt(root), 'origin', TEXT, roots);
        const heads = gitIn(remote, 'for-each-ref', 'refs/heads').trim();
        console.log(`C6 git route publish, ${label}`, JSON.stringify({ answer, heads }));
    }

    plant('nocommit', true);
    const nocommitRemote = bare('nocommit');
    const mirror = mirrorOf('nocommit', false);
    gitIn(mirror, 'remote', 'add', 'origin', nocommitRemote);
    console.log('C5 deposit mirror with no commit', await offers(mirror));
    const sent = await push('hub:nocommit', TEXT, options());
    console.log(
        'C6 deposit push',
        JSON.stringify({
            answer: sent,
            heads: gitIn(nocommitRemote, 'for-each-ref').trim(),
            manifest: block('nocommit')
        })
    );
    plant('nocommit-gh', true);
    mirrorOf('nocommit-gh', false);
    calls.length = 0;
    const created = await createGithub('hub:nocommit-gh', TEXT, options());
    console.log('C6 Publish to GitHub', JSON.stringify({ answer: created, gh: calls }));
    expect(true).toBe(true);
});

it('C11 and C12: the deposit check of a cloned mirror and of a mirror with a remote and no ref', async () => {
    const code = join(hub, 'projects', 'cloned', 'code');
    const files = { 'README.md': '# dep\n', 'a.py': 'print(2)\n' };
    const remote = bare('dep');
    const other = join(dir, 'other');
    execFileSync('git', ['init', '-q', '-b', 'main', other]);
    for (const name of ['cloned', 'unread']) {
        writeInside(
            dir,
            join(hub, 'projects', name),
            'project.yml',
            [
                `id: ${name}`,
                'tier: research',
                'stage: exploring',
                `title: "${name}"`,
                'status:',
                '  line: "the line"',
                'code_availability:',
                '  status: deposited',
                `  repo: ${name}`,
                ''
            ].join('\n')
        );
        for (const [path, body] of Object.entries(files)) {
            writeInside(dir, join(hub, 'projects', name, 'code'), path, body);
        }
    }
    writeInside(dir, join(hub, 'projects', 'cloned', 'code'), 'a.py', 'print(3)\n');
    const ignore = ignoreText(
        code,
        into.config.layout.depositIgnored,
        TEXT['server.deposit.ignore_header']
    );
    writeInside(dir, other, '.gitignore', ignore);
    for (const [path, body] of Object.entries(files)) writeInside(dir, other, path, body);
    gitIn(other, 'add', '-A');
    gitIn(other, 'commit', '-q', '-m', 'First');
    gitIn(other, 'remote', 'add', 'origin', remote);
    gitIn(other, 'push', '-q', 'origin', 'main');
    execFileSync('git', ['clone', '-q', remote, join(mirrors, 'cloned')]);
    execFileSync('git', ['init', '-q', '-b', 'main', join(mirrors, 'unread')]);
    gitIn(join(mirrors, 'unread'), 'remote', 'add', 'origin', remote);
    const checks = watchDepositChecks({
        hub: new Hub(),
        deposit: options,
        file: join(dir, 'deposit-checks.json'),
        reaudit: () => undefined,
        now: () => Date.UTC(2026, 11, 16),
        log: () => undefined
    });
    try {
        await checks.checkAll(false);
        const results = checks.results();
        console.log('C11', JSON.stringify(results['hub:cloned']));
        console.log('C12', JSON.stringify(results['hub:unread']));
        console.log('marks', JSON.stringify(checks.marks()));
    } finally {
        checks.close();
    }
    expect(true).toBe(true);
});
```

`client.case.ts` (the first run's C7 and C8, on the unchanged tree):

```ts
// Case runs of step O226 over the page's own modules: C7 (Push at 0 ahead from the remote menu)
// and C8 (the feed files of Group by Owner). Prints one line per case; asserts nothing.
import { expect, it } from 'vitest';
import type { GitState } from '../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { empty } from '../../src/lib/server/core/git/state.ts';
import { pickedRemote } from '../../src/lib/views/shared/changes/refs/stash-tag.ts';
import { ownerInput } from '../../src/lib/views/shared/changes/groups/owner-input.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

function tracked(ahead: number): GitState {
    return {
        ...empty(null),
        repository: true,
        branch: 'main',
        upstream: true,
        ahead,
        branches: [{ name: 'main', upstream: 'origin/main', current: true }]
    };
}

it('C7: Push from the remote menu at 0 and at 1 ahead', () => {
    for (const ahead of [0, 1]) {
        const asked: string[] = [];
        const sent: string[] = [];
        pickedRemote('/r', 'push', tracked(ahead), {
            ask: (message, detail) => asked.push(`${message} ${detail}`),
            repositories: {
                fetch: () => Promise.resolve(true),
                pull: () => Promise.resolve(true),
                push: (root) => {
                    sent.push(root);
                    return Promise.resolve(true);
                },
                sync: () => Promise.resolve(true),
                publish: () => Promise.resolve(true)
            }
        });
        console.log(`C7 ahead ${String(ahead)}`, JSON.stringify({ asked, sent }));
    }
    expect(true).toBe(true);
});

/** A hub's vocabulary with its `collections:` list as written and its feed files. */
function vocab(list: unknown[]) {
    return {
        collections: [],
        list: { file: '/w/hub/.oculus/config.yml', value: list }
    };
}

it('C8: the feed files Group by Owner reads', () => {
    const list = [
        { key: 'leads', registry: 'leads', file: '.oculus/data/feeds/leads.yml' },
        { key: 'radar', registry: 'radar', file: '.oculus/data/feeds/radar.yml' },
        { key: 'venues', registry: 'venues', file: '.oculus/data/research/venues.yml' },
        { key: 'nofile', registry: 'radar' }
    ];
    const input = (lists: Record<string, ReturnType<typeof vocab>>) =>
        ownerInput({
            projects: [],
            collections: [],
            folderOf: () => '',
            folders: [{ key: 'hub', dir: '/w/hub', hub: true }],
            views: [],
            config: undefined,
            vocabs: { lists } as never
        }).files;
    console.log('C8 one hub', JSON.stringify(input({ hub: vocab(list) })));
    console.log(
        'C8 two hubs',
        JSON.stringify(input({ hub: vocab(list.slice(0, 1)), other: vocab(list.slice(0, 1)) }))
    );
    expect(true).toBe(true);
});
```

`client2.case.ts` (C7 and C8 after the change):

```ts
// Case runs of step O226 on the changed tree: C7 (Push at 0 ahead, read again through the graph's
// first page, which the server's own read answers here over real repositories) and C8 (the feed
// files of Group by Owner). Prints one line per case; asserts nothing.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, it, vi } from 'vitest';
import type { GitState } from '../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { empty } from '../../src/lib/server/core/git/state.ts';
import { graphPage } from '../../src/lib/server/core/git/reads.ts';
import { askPush, pickedRemote } from '../../src/lib/views/shared/changes/refs/stash-tag.ts';
import { ownerInput } from '../../src/lib/views/shared/changes/groups/owner-input.ts';

const catalog = textCatalog(loadConfig(engineDir()).config);
setCatalog(catalog);
const credentials = { args: () => [], env: () => [] };

function git(cwd: string, ...args: string[]): string {
    return execFileSync('git', args, {
        cwd,
        encoding: 'utf8',
        env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' }
    });
}

const top = mkdtempSync(join(tmpdir(), 'o226-c7-'));
afterAll(() => execFileSync('rm', ['-rf', top]));

/** A bare remote and a clone of it at `at` with one commit pushed, so 0 ahead of origin/main. */
function clone(at: string): string {
    const bare = join(top, `${at.replaceAll('/', '-')}.git`);
    git(top, 'init', '-q', '--bare', '-b', 'main', bare);
    const dir = join(top, at);
    git(top, 'clone', '-q', bare, dir);
    git(dir, 'switch', '-q', '-c', 'main');
    writeFileSync(join(dir, 'a.txt'), 'a\n');
    git(dir, 'add', 'a.txt');
    git(dir, 'commit', '-q', '-m', 'first');
    git(dir, 'push', '-q', '-u', 'origin', 'main');
    return dir;
}

function tracked(ahead: number): GitState {
    return {
        ...empty(null),
        repository: true,
        branch: 'main',
        upstream: true,
        ahead,
        branches: [{ name: 'main', upstream: 'origin/main', current: true }]
    };
}

/** The graph route answered by the server's own read of `root`. */
function serve(root: string): void {
    vi.stubGlobal('fetch', async () => {
        const page = await graphPage(credentials, root, 0, catalog);
        const body = page.ok ? { page: page.value } : { error: page.error };
        return new Response(JSON.stringify(body), { status: page.ok ? 200 : 400 });
    });
}

async function press(
    from: 'menu' | 'graph',
    root: string,
    state: GitState
): Promise<{ asked: string[]; said: string[]; sent: string[]; held: number }> {
    const asked: string[] = [];
    const said: string[] = [];
    const sent: string[] = [];
    let held = 0;
    const repositories = {
        fetch: () => Promise.resolve(true),
        pull: () => Promise.resolve(true),
        sync: () => Promise.resolve(true),
        publish: () => Promise.resolve(true),
        push: (at: string) => {
            sent.push(at);
            return Promise.resolve(true);
        },
        holding: async <T>(_at: string, read: (signal: AbortSignal) => Promise<T>) => {
            held += 1;
            return read(new AbortController().signal);
        },
        say: (_at: string, sentence: string) => said.push(sentence)
    };
    const ask = (message: string, detail: string, act: () => void): void => {
        asked.push(`${message} ${detail}`);
        act();
    };
    // The graph's Push runs askPush itself; the remote menu's runs it through pickedRemote.
    if (from === 'graph') await askPush(root, state, { ask, repositories });
    else {
        pickedRemote(root, 'push', state, { ask, repositories });
        for (let waited = 0; asked.length + said.length === 0 && waited < 60_000; waited += 100) {
            await new Promise((done) => setTimeout(done, 100));
        }
    }
    return { asked, said, sent, held };
}

it('C7: Push at 0 ahead reads the count again', async () => {
    for (const [kind, at] of [
        ['repository', 'repo'],
        ['deposit', 'mirrors/dep']
    ] as const) {
        const dir = clone(at);
        serve(dir);
        for (const from of ['graph', 'menu'] as const) {
            console.log(`C7 ${kind} ${from} 0 ahead`, JSON.stringify(await press(from, dir, tracked(0))));
        }
        writeFileSync(join(dir, 'b.txt'), 'b\n');
        git(dir, 'add', 'b.txt');
        git(dir, 'commit', '-q', '-m', 'made outside');
        for (const from of ['graph', 'menu'] as const) {
            console.log(`C7 ${kind} ${from} commit outside`, JSON.stringify(await press(from, dir, tracked(0))));
        }
        for (const from of ['graph', 'menu'] as const) {
            console.log(`C7 ${kind} ${from} 1 ahead`, JSON.stringify(await press(from, dir, tracked(1))));
        }
    }
    vi.unstubAllGlobals();
    expect(true).toBe(true);
}, 600_000);

/** A hub's vocabulary: its `collections:` list as written and its feed words. */
function vocab(list: unknown[], feeds: string[]) {
    return { list: { file: '/w/hub/.oculus/config.yml', value: list }, feeds };
}

it('C8: the feed files Group by Owner reads', () => {
    const list = [
        { key: 'leads', registry: 'leads', file: '.oculus/data/feeds/leads.yml' },
        { key: 'radar', registry: 'radar', file: '.oculus/data/feeds/radar.yml' },
        { key: 'nofile', registry: 'radar' }
    ];
    const input = (lists: Record<string, ReturnType<typeof vocab>>, held: string[] = []) =>
        ownerInput({
            projects: [],
            collections: held.map((key) => ({ key, hub: 'hub' })) as never,
            folderOf: () => '',
            folders: [
                { key: 'hub', dir: '/w/hub', hub: true },
                { key: 'other', dir: '/w/other', hub: true }
            ],
            views: [],
            config: undefined,
            vocabs: { lists } as never
        }).files;
    console.log('C8 both feed words', JSON.stringify(input({ hub: vocab(list, ['leads', 'radar']) })));
    console.log('C8 no feed words', JSON.stringify(input({ hub: vocab(list, []) })));
    console.log(
        'C8 two hubs',
        JSON.stringify(
            input({
                hub: vocab(list.slice(0, 1), ['leads']),
                other: vocab(list.slice(0, 1), ['leads'])
            })
        )
    );
    expect(true).toBe(true);
});
```

`c4.mount.svelte.ts`:

```ts
// Case C4: a parent that draws its body inside `{:else}` of an `{#if}` with a `{@const}` of the
// state, as DepositRepo.svelte draws RepoBody.svelte, the state then turning null. Two sources of
// the state: a $state written in the flush that turns it null, and a store read through a
// subscriber (createSubscriber), a value Svelte keeps no old value of, as the query store's data
// (state/client/queries/queries.svelte.ts reads query-core's cache, tracked by a $state tick).
// Parent.svelte draws the body as DepositRepo.svelte does on the unchanged tree; ParentEach.svelte
// draws it from a keyed {#each} over the one drawn state.
import { flushSync, mount, unmount } from 'svelte';
import { createSubscriber } from 'svelte/reactivity';
import { test, expect } from 'vitest';
import Parent from './c4/Parent.svelte';
import ParentEach from './c4/ParentEach.svelte';

type Store = { read: () => { n: number } | null };

function run(component: typeof Parent, label: string, store: Store, turn: () => void): void {
    const log: string[] = [];
    const target = document.createElement('div');
    const app = mount(component, { target, props: { store, log } });
    flushSync();
    let error = '';
    try {
        turn();
        flushSync();
    } catch (thrown) {
        error = thrown instanceof Error ? thrown.message.split('\n')[0] : String(thrown);
    }
    const html = target.innerHTML.replace(/<!--[^>]*-->/g, '');
    console.log(label, JSON.stringify({ error, log: log.map((one) => one.split(' at ')[0]), html }));
    unmount(app);
}

function subscriber(): { store: Store; turn: () => void } {
    let held: { n: number } | null = { n: 2 };
    let update = (): void => undefined;
    const subscribe = createSubscriber((changed) => {
        update = changed;
        return () => undefined;
    });
    return {
        store: {
            read: () => {
                subscribe();
                return held;
            }
        },
        turn: () => {
            held = null;
            update();
        }
    };
}

test('C4: the state turns null under a drawn body', () => {
    for (const [name, component] of [
        ['if', Parent],
        ['each', ParentEach]
    ] as const) {
        const box = $state({ git: { n: 2 } as { n: number } | null });
        run(component, `${name}, state:`, { read: () => box.git }, () => (box.git = null));
        const outside = subscriber();
        run(component, `${name}, subscriber:`, outside.store, outside.turn);
    }
    expect(true).toBe(true);
});

// Case C4 for the Repositories view: Repositories.svelte draws Repo.svelte under
// `{:else if held !== null}` with `git={held}`; RepoOld draws the body as Repo.svelte does on the
// unchanged tree, RepoNew as it does after the change.
import Outer from './c4/Outer.svelte';
import RepoOld from './c4/RepoOld.svelte';
import RepoNew from './c4/RepoNew.svelte';

test('C4: the Repositories state turns null under a drawn Repo', () => {
    for (const [name, inner] of [
        ['repo unchanged', RepoOld],
        ['repo changed', RepoNew]
    ] as const) {
        const box = $state({ git: { n: 2 } as { n: number } | null });
        const log: string[] = [];
        const outside = subscriber();
        for (const [source, store, turn] of [
            ['state', { read: () => box.git }, () => (box.git = null)],
            ['subscriber', outside.store, outside.turn]
        ] as const) {
            log.length = 0;
            const target = document.createElement('div');
            const app = mount(Outer, { target, props: { store, log, inner } });
            flushSync();
            let error = '';
            try {
                turn();
                flushSync();
            } catch (thrown) {
                error = thrown instanceof Error ? thrown.message.split('\n')[0] : String(thrown);
            }
            const html = target.innerHTML.replace(/<!--[^>]*-->/g, '');
            console.log(`${name}, ${source}:`, JSON.stringify({ error, log: [...log], html }));
            unmount(app);
        }
    }
    expect(true).toBe(true);
});
```

`c4/Parent.svelte`:

```svelte
<script lang="ts">
    import Body from './Body.svelte';
    import type { KeyRow } from '$lib/ui/tree/tree-keys';
    let { store, log }: { store: { read: () => { n: number } | null }; log: string[] } = $props();
    const git = $derived(store.read());
    const shownGit = $derived(git === null ? null : { n: git.n });
    function keyRowsOf(held: { n: number } | null, graph: KeyRow[]): KeyRow[] {
        log.push(held === null ? 'rows called with null ' + (new Error().stack ?? '').split('\n').slice(2, 14).map((l) => l.trim().replace(/\(.*node_modules\//, '(').replace(/\?[^)]*\)/, ')')).join(' < ') : 'rows called');
        if (held === null) throw new TypeError('the state is null');
        return [
            ...Array.from({ length: held.n }, (_, i) => ({ id: `r${i}`, parent: null })),
            ...graph
        ];
    }
</script>

{#if git === null || shownGit === null}
    <p>loading</p>
{:else}
    {@const drawn = git}
    {@const shown = shownGit}
    <Body git={drawn} {shown} rows={(graph: KeyRow[]) => keyRowsOf(shown, graph)} {log} />
{/if}
```

`c4/ParentEach.svelte`:

```svelte
<script lang="ts">
    import Body from './Body.svelte';
    import type { KeyRow } from '$lib/ui/tree/tree-keys';
    let { store, log }: { store: { read: () => { n: number } | null }; log: string[] } = $props();
    const git = $derived(store.read());
    const shownGit = $derived(git === null ? null : { n: git.n });
    const drawn = $derived(git === null || shownGit === null ? [] : [{ git, shown: shownGit }]);
    function keyRowsOf(held: { n: number } | null, graph: KeyRow[]): KeyRow[] {
        log.push(held === null ? 'rows called with null' : 'rows called');
        if (held === null) throw new TypeError('the state is null');
        return [
            ...Array.from({ length: held.n }, (_, i) => ({ id: `r${i}`, parent: null })),
            ...graph
        ];
    }
</script>

{#each drawn as body ('root')}
    <Body git={body.git} shown={body.shown} rows={(graph: KeyRow[]) => keyRowsOf(body.shown, graph)} {log} />
{:else}
    <p>loading</p>
{/each}
```

`c4/Body.svelte`:

```svelte
<script lang="ts">
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import Reader from './Reader.svelte';
    let {
        git,
        shown,
        rows,
        log
    }: {
        git: { n: number };
        shown: { n: number };
        rows: (graph: KeyRow[]) => KeyRow[];
        log: string[];
    } = $props();
    let graphRows: KeyRow[] = $state([]);
    const keyRows = $derived(rows(graphRows));
</script>

<Reader rows={keyRows} {log} />
<TreeView label="t" rows={keyRows}>
    {#snippet children(tree: TreeNav)}
        <p>{git.n} {shown.n} {tree.kept().length}</p>
    {/snippet}
</TreeView>
```

`c4/Reader.svelte`:

```svelte
<script lang="ts">
    import { onDestroy } from 'svelte';
    import type { KeyRow } from '$lib/ui/tree/tree-keys';
    let { rows, log }: { rows: KeyRow[]; log: string[] } = $props();
    // As zag's useMachine does on its destroy (its exit actions read the machine's props).
    onDestroy(() => {
        try {
            log.push(`teardown read ${rows.length} rows`);
        } catch (thrown) {
            log.push(`teardown read threw: ${thrown instanceof Error ? thrown.message : String(thrown)}`);
        }
    });
</script>

<span>{rows.length}</span>
```

`c4/Outer.svelte`:

```svelte
<script lang="ts">
    // As Repositories.svelte draws Repo.svelte: `{:else if held !== null}` with `git={held}`.
    import type { Component } from 'svelte';
    let {
        store,
        log,
        inner
    }: {
        store: { read: () => { n: number } | null };
        log: string[];
        inner: Component<{ git: { n: number }; log: string[] }>;
    } = $props();
    const held = $derived(store.read());
    const Inner = $derived(inner);
</script>

{#if held !== null}
    <Inner git={held} {log} />
{:else}
    <p>none</p>
{/if}
```

`c4/RepoOld.svelte`:

```svelte
<script lang="ts">
    // Repo.svelte on the unchanged tree: the rows function reads `shownGit`, derived from the prop.
    import Body from './Body.svelte';
    import type { KeyRow } from '$lib/ui/tree/tree-keys';
    let { git, log }: { git: { n: number }; log: string[] } = $props();
    const shownGit = $derived({ n: git.n });
    function keyRows(graph: KeyRow[]): KeyRow[] {
        log.push('rows called');
        return [...Array.from({ length: shownGit.n }, (_, i) => ({ id: `r${i}`, parent: null })), ...graph];
    }
</script>

<Body {git} shown={shownGit} rows={keyRows} {log} />
```

`c4/RepoNew.svelte`:

```svelte
<script lang="ts">
    // Repo.svelte as changed: the body drawn in a keyed {#each} over the one drawn state.
    import Body from './Body.svelte';
    import type { KeyRow } from '$lib/ui/tree/tree-keys';
    let { git, log }: { git: { n: number }; log: string[] } = $props();
    const shownGit = $derived({ n: git.n });
    const drawn = $derived([{ git, shown: shownGit }]);
    function keyRows(shown: { n: number }, graph: KeyRow[]): KeyRow[] {
        log.push('rows called');
        return [...Array.from({ length: shown.n }, (_, i) => ({ id: `r${i}`, parent: null })), ...graph];
    }
</script>

{#each drawn as one ('root')}
    <Body git={one.git} shown={one.shown} rows={(graph: KeyRow[]) => keyRows(one.shown, graph)} {log} />
{/each}
```

`final.sh` (the verify list; its grep pattern held the check mark and the multiplication sign, written here by name):

```sh
#!/bin/sh
cd /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226
export PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$PATH
unset TMPDIR
FILES=$(cat .agents/scratch/changed.txt)
echo "== prettier"; nice -n 10 npx prettier --check $FILES; echo "exit $?"
echo "== eslint"; nice -n 10 npx eslint $FILES; echo "exit $?"
echo "== ascii"; LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' $FILES; echo "exit $?"
echo "== check"; nice -n 10 npm run check 2>&1 | grep -v PLUGIN | tail -4; echo "exit $?"
echo "== unused"; sh utils/unused-exports.sh > .agents/scratch/unused-after.txt 2>&1; echo "exit $?"; diff ../O226-base/unused-exports.txt .agents/scratch/unused-after.txt; echo "diff exit $?"
echo "== vitest"; nice -n 10 npx vitest run --maxWorkers 4 tests/server/git/deposit/deposit-remote.test.ts tests/server/git/git-ops.test.ts tests/server/git/deposit/compare/ tests/server/git/deposit/deposit-rows.test.ts tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/catalog-file-keys.test.ts 2>&1 | grep -v PLUGIN | grep -E "<check mark>|<multiplication sign>|FAIL|Test Files|Tests |Duration|timed out|Error" ; echo "exit $?"
```

## Repair round 1

NOT done: item 2 (B1) is not built, because its premise is wrong: the Source Control store has no call that refreshes one root's state, and the only re-read a page can cause today is the one every git write ends with (`git-routes.ts:629` `await options.refresh?.(root)`). It is raised below as an open item with its options. The brief's vitest line is still red in this round: every test of the list passes in some run of it, but three files fail on hooks that time out at 10000 ms (quoted below), and the default-timeout run times out on 12 tests at 5000 ms at load averages 16.8 to 19.4.

### Open item raised in this round

**B1, the counts drawn beside Push's question after the re-read.** After `askPush` re-reads 1 or more commits ahead at a state of 0 ahead, the row's Sync control and the graph head show 0 ahead until the git watcher's next read of the root, which the watcher makes on a change under the root's `.git`, no more often than every two seconds (`server/root/watch/git.ts` head comment, lines 3-4 and 49-50). Checked: `grep -rn "refresh" src/lib/state/sources/repositories src/lib/state/shared/stores/shapes.ts src/lib/state/client/selectors.svelte.ts` prints nothing; the git route's `ACTIONS` (`git-routes.ts:98-139`) are all writes plus `suggest` and `cancel`; a GET of `/api/git` (`git-reads.ts`) reads without re-reading the channel's state. The options:

- (a) A read-only action on the existing git route, for example `refreshState`, that runs no git and ends in the route's existing `options.refresh(root)`, sent by `askPush` inside the same `repositories.holding` read when the count found is above 0, and for a deposit's mirror the same action through the deposit route, which ends in its own `refresh(id)` (`deposit-routes.ts:460`). Pro: the counts drawn agree with the question before it opens, through the server's one re-read. Con: a new action name on the git route's wire and on the deposit route's, a shape not yet ruled.
- (b) The graph read's first page (`git-reads.ts:258-269`, skip 0) also asks the watcher to re-read the root. Pro: no new action. Con: a GET with a side effect, and every Graph section that opens pays one more state read.
- (c) Leave the counts to the watcher. This is the lazy option: it leaves the mismatch the finding names.

Recommendation: (a), since it is the only option that ends the mismatch without giving a read a side effect.

### Items

1. St3, built. `readGraphPage(root, skip, signal?)` in `src/lib/state/sources/repositories/answers.ts` fetches `graphUrl(root, skip)` and reads it with `graphPageOf`, answering `{ page, failure }`; a request that throws (no answer, or the signal aborted it) answers `repositories.graph_failed`. The three callers use it: `Graph.svelte` `load` (its `catch` dropped, since the function answers the failure; the `mine !== asked` guard and the `finally` are kept), `reproduced-prompt.ts` `headCommit`, and `stash-tag.ts` `aheadNow` (with its signal). `graphPageOf` is no longer exported, since nothing outside answers.ts calls it. `grep -rn "graphUrl(\|graphPageOf(" src` prints `repositories.ts:61` (the definition of `graphUrl`), `answers.ts:325` (the definition of `graphPageOf`) and `answers.ts:345-346` (the two calls inside `readGraphPage`). answers.ts's head comment says a page of the graph is the one read fetched there.
2. B1, not built: the open item above.
3. B2, built. The row's own hover words carry the tag: `DepositList.svelte` hands RepoRow `title={hover}`, where `hover` is the full title (`depositHover(row)`) and the tag's words (`tagWords(tag)`), the empty ones left out, joined by a line break, which the Tooltip draws on two lines (`white-space: pre-line`, `ui/menu/Tooltip.svelte:385`). The tag's span carries no `title`. Why this one: the row's Tooltip opens over the whole row (`TreeItem.svelte:250-255`, `over={box}`), the tag included, so it is the tip a pointer on the tag reaches anyway; a native `title` beside it is the second tip. A row with no full title of its own and a tag gets the tag's words alone, and a row with neither draws no tip, as before (`Tooltip.svelte:295`, `text !== ''`).
4. B3, built. `remoteFacts(at)` in `checks.ts` reads `remoteUrl` once and `readRemote` only for a mirror with a remote, answering `{ remote, never }`. In `run`, the first of the check and the mark of one project reads it inside its own hold of the mirror and the second gets the same answer (`facts ??= await remoteFacts(at)`); `checkOne` and `markOf` take it as a parameter. `grep -rn "remoteUrl(\|readRemote(" src/lib/server/git/deposit/compare/checks.ts` prints `:212` (the definition of `readRemote`) and `:223-224` (inside `remoteFacts`). The check and the mark of one project now agree on whether the mirror was ever fetched, where before each read it in its own hold. The head comment states the rule.
5. St2, built. The paragraph of `RepoRow.svelte`'s head comment is rewrapped; a greedy rewrap at 100 columns of lines 7-25 prints the same lines. The edited paragraphs of this round (DepositList.svelte 2-16, answers.ts 1-8, checks.ts 53-63 and the new doc comments) pass the same rewrap check.
6. S2, built. The list of paths outside the brief's lists (the "Files" section's last paragraph) names `src/lib/ui/tree/item-props.ts` with its reason, and the three paths of item 1 of this round.
7. P1 and P2, built. The "Judgment calls" Item 1 line quotes what `grep -rn "export function nameOf" src` prints now: `paths.ts:37`, `schedules.ts:85` and `card.ts:125`, with `nameOfPage` and `nameOfCode`. The C10 paragraph quotes `grep -rn "gives=\|{gives}\|class:giving\|\.giving" src`: TreeItem.svelte:202 and :389, TreeActions.svelte:46 to :135, RepoRow.svelte:161 and DepositList.svelte:226. The "Judgment calls" lines on items 3c and 5, the helper-grep line and the "Visible changes" line on the tag are rewritten to the state after this round.

B4 is stated in "Judgment calls", item 3c: `outgoing` is capped at the graph's page size (200), so a count above 200 is asked as 200.

### Visible change in this round

- A deposit row with a tag, its hover words. Before: the full title where the name is another, or none; the tag's words only in the browser's own tip on the tag, which could open beside the row's tip. After: the full title, then on a line of its own the tag's words (for example "changes not committed"); a row whose name is its title shows the tag's words alone; one tip.

### Checks, run once after the last change

`npm run diagrams` (run first): exit 0; `git status --short docs/diagrams` lists `layer-views.dot`, `layer-views.svg`, `layers.dot` and `layers.svg`.

Over the 35 changed files (`git status --short`, without the deleted file, `docs/diagrams` and `.scratch`), load averages 18.20 at the start and 17.08 at the end:

```
== prettier
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
== eslint
/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226/config/text/server.yml
  0:0  warning  File ignored because no matching configuration was supplied
/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226/config/text/views/sessions/changes.yml
  0:0  warning  File ignored because no matching configuration was supplied
<heavy multiplication x> 2 problems (0 errors, 2 warnings)
eslint exit 0
== ascii
ascii exit 0
== check
1797511798525 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit 0
== unused
unused exit 0
diff exit 0
```

The brief's vitest list, `--maxWorkers 4`, default timeouts, load averages 16.83 at the start and 19.37 at the end:

```
 FAIL  |unit| tests/server/git/deposit/deposit-rows.test.ts [ tests/server/git/deposit/deposit-rows.test.ts ]
Error: Hook timed out in 10000ms.
 FAIL  |unit| tests/server/git/deposit/compare/checks.test.ts [ tests/server/git/deposit/compare/checks.test.ts ]
Error: Hook timed out in 10000ms.
 FAIL  catalog-file-keys "has a reader for every top-level key of every catalog file" 14006ms
 FAIL  comment-width "ends by the hundredth column everywhere under src, tests and utils" 8571ms
 FAIL  boundaries "holds across src/lib" 12007ms
 FAIL  size "is on the list with a count it has not passed" 10599ms
 FAIL  size "runs utils/tree/size-check.sh, which only this test runs, and reports nothing over the tree as it stands" 6191ms
 FAIL  git-ops "fetches the remote branches and takes away the ones the remote dropped" 7141ms
 FAIL  git-ops "syncs: pulls, then pushes what the branch holds" 7623ms
 FAIL  git-ops "pulls the repository's own way, rebasing where the repository says so" 8073ms
 FAIL  deposit-rows "reads the first tag that applies, for every row whatever the checks cover" 39638ms
 FAIL  deposit-rows "fetches every made mirror with a remote, the checks keeping their coverage" 12257ms
 FAIL  check-runs "reads a code folder it cannot read as a comparison that failed, and checks the next project of the same run" 5009ms
 FAIL  check-runs "reads a verdict for a project whose last fetch failed once a Fetch of the Deposits view goes through" 5002ms
 (each of the twelve: Error: Test timed out in 5000ms.)
 Test Files  8 failed | 2 passed (10)
      Tests  12 failed | 95 passed | 3 skipped (110)
   Duration  139.74s
```

(The twelve rows are condensed to file and title; each printed as `<multiplication sign> <title> <ms>` and again under "Failed Tests" with "Error: Test timed out in 5000ms.")

The same list with `--testTimeout 300000 --hookTimeout 300000`, load averages 18.94 at the start and 19.51 at the end:

```
 FAIL  |unit| tests/server/git/deposit/deposit-remote.test.ts [ tests/server/git/deposit/deposit-remote.test.ts ]
Error: Hook timed out in 10000ms.
    122|         fixturedAfterAll(sweepingOnError(hook), timeout)
 FAIL  |unit| tests/server/git/deposit/deposit-rows.test.ts [ tests/server/git/deposit/deposit-rows.test.ts ]
Error: Hook timed out in 10000ms.
    122|         fixturedAfterAll(sweepingOnError(hook), timeout)
 FAIL  |unit| tests/server/git/deposit/deposit-rows.test.ts > the line of Publish's confirm (G160)
Error: Hook timed out in 10000ms.
 FAIL  |unit| tests/server/git/deposit/compare/checks.test.ts [ tests/server/git/deposit/compare/checks.test.ts ]
Error: Hook timed out in 10000ms.
 Test Files  3 failed | 7 passed (10)
      Tests  100 passed | 10 skipped (110)
   Duration  308.00s
```

No test failed. The ten skipped can only be rows of `deposit-rows.test.ts` and `checks.test.ts`, the two files with a hook that timed out before rows ran ("the line of Publish's confirm (G160)" names its describe; checks.test.ts's line names none); deposit-remote.test.ts's frame is the `afterAll`, which runs after its rows. The hooks time out at 10000 ms with `--hookTimeout 300000` given, the `afterAll` wrapper of `tests/fixtures/scratch.ts:121-122` among them. I did not find where the 10000 ms comes from: `vite.config.ts` sets no hook timeout, and `@vitest/runner` 4.1.11 reads `getRunner().config.hookTimeout` for a hook given none (`chunk-artifact.js:633-635`, `:698`).

The two files whose rows were skipped, each alone, `--maxWorkers 1 --testTimeout 300000 --hookTimeout 300000`, load averages 18.54 at the start, 20.69 between the files and 15.69 at the end:

```
== tests/server/git/deposit/deposit-rows.test.ts
 FAIL  |unit| tests/server/git/deposit/deposit-rows.test.ts [ tests/server/git/deposit/deposit-rows.test.ts ]
Error: Hook timed out in 10000ms.
    122|         fixturedAfterAll(sweepingOnError(hook), timeout)
 Test Files  1 failed (1)
      Tests  10 passed (10)
   Duration  204.08s
== tests/server/git/deposit/compare/checks.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Duration  22.28s
```

So every one of the 110 tests passed in a run of this round: 100 in the long run, and the rows of the two files whose rows it skipped in their runs alone (10 of 10, 3 of 3). The red lines are timeouts only: the 5000 ms default on twelve tests, and the 10000 ms hook limit in the `afterAll` that removes a file's scratch folder, in the `beforeAll` of "the line of Publish's confirm (G160)" and in a hook of checks.test.ts. No file this round changed holds one of those hooks; checks.test.ts's `beforeAll` gained one clone and one `git init` mirror earlier in this step, and the file passes alone.

Number of runs in this round: the lint and type list twice (the first found prettier's one-line signature of `graphPageOf` in answers.ts, fixed with Edit; the second is quoted above), the vitest list twice (both quoted), and the two files whose rows were skipped alone once each. deposit-remote.test.ts was not run alone: all its rows passed in the long run, and its failure there is the `afterAll`.

### Paths changed in this round

| Path | Lines on base | Lines now |
|---|---|---|
| `src/lib/state/sources/repositories/answers.ts` | 364 | 383 |
| `src/lib/views/shared/changes/graph/Graph.svelte` | 511 | 506 |
| `src/lib/views/boards/deposits/reproduced-prompt.ts` | 76 | 68 |
| `src/lib/views/shared/changes/refs/stash-tag.ts` | 194 | 241 |
| `src/lib/server/git/deposit/compare/checks.ts` | 599 | 628 |
| `src/lib/views/boards/deposits/DepositList.svelte` | 243 | 254 |
| `src/lib/views/shared/changes/refs/RepoRow.svelte` | 275 | 282 |
| `docs/diagrams/layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg` | regenerated | regenerated |
| `.scratch/migration/agents/reviews/O226-report.md` | this report | this report |
