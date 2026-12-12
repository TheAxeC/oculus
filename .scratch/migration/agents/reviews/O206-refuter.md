# O206 refuter report

Review of O206 (worktree `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O206`, base d3c306a2a). I changed nothing in the repository, the worktree or git state. Everything I ran used copies under my session scratchpad (`/private/tmp/claude-502/s/472495111899/scratchpad/o206run` and `/private/tmp/claude-502/s/472495111899/scratchpad/o206base`).

Summary: every check of the brief's "Verify before you report" passes, and every case reran with the outcome the report quotes. There are two defects worth a repair:
- A file-system error in one project's code folder aborts the whole run of the checks. Item E asks for "not checked" instead.
- The new checks raise findings for projects of the personal tier. That contradicts the skip_tiers rule, including the sentence this step itself wrote in `docs/templates.md`.

Also: `deposit_freshness` defaults to on by a value written in the code, not read from `config/defaults/behavior.yml`; the head comment of `deposit-git.ts` now holds false sentences; and the Deposit view's own Fetch leaves a wrong or stale check state.

## Verification lines (as printed)

`stat -f "%z %Sm" ~/.oculus/deposit-checks.json` before my first run, after each later run and at the end (the file was not written by any of my runs):
`19 Dec 12 20:43:19 2026`

Vitest, the builder's command rerun as quoted, from the worktree with TMPDIR unset:
`nice -n 10 npx vitest run tests/server/git/deposit tests/routes/git tests/routes/docs tests/server/root tests/state tests/data/snapshot tests/data/sources/config tests/data/hubs tests/routes/hubs tests/server/machine/lsp/adapters/hub-keys.test.ts tests/views tests/checks/config tests/checks/source tests/checks/imports tests/checks/tree tests/checks/diagrams --maxWorkers=4 --testTimeout 20000 --hookTimeout 0 --reporter=dot`
```
 Test Files  210 passed (210)
      Tests  2901 passed | 9 skipped (2910)
exit=0
```

G155 and G156 alone: `nice -n 10 npx vitest run tests/server/git/deposit/compare --maxWorkers=4 --testTimeout 20000 --reporter=verbose`. All 10 rows printed `<check mark>`:
```
 Test Files  2 passed (2)
      Tests  10 passed (10)
```

Prettier, over the 64 changed files that are not `docs/diagrams`:
```
Checking formatting...
All matched files use Prettier code style!
```

ESLint, over every changed `.ts` and `.svelte` file: no output, `eslint exit 0`.

ASCII gate, over the 74 changed files (`printf '%s\0' ... | LC_ALL=C xargs -0 perl -ne '...'`): no lines, `ascii gate exit 0`. The report `O206-report.md` also has no byte outside printable ASCII (`LC_ALL=C grep -c '[^ -~]'` printed `0`).

`nice -n 10 npm run check`:
`COMPLETED 4726 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`

`sh utils/unused-exports.sh`: exit 0, 336 lines (the base has 334), header `Unused exports (226)`. The lines new against the base:
- `src/lib/server/git/deposit/compare/code-tree.ts: codeTree`
- `src/lib/server/root/process/context/carry.ts: carryServerContext, carryingHandler`
- `src/lib/server/root/context.ts: hostInfo, carryServerContext, carryingHandler, createServerContext` (the base's line, reordered)
- `src/lib/server/root/watch/autofetch.ts: TICK` (`unattendedSsh` left this line)

`grep -rn "deposit_before_reproduction\|deposit-before-reproduction" --exclude-dir=node_modules --exclude-dir=.scratch --exclude-dir=release --exclude-dir=build .`: nothing, `grep exit 1`.

History-words grep, over the comment lines and test titles the step adds: 21 hits. Each names an order at run time ("before a push", "still held", "before the level below is read"). None names an earlier state of the code, a step or a date.

Tests on the unchanged tree. I rebuilt d3c306a2a myself (an rsync of the worktree, every changed file put back with `git show d3c306a2a:<path>`, the new files excluded), copied in the new `checks.test.ts`, `code-tree.test.ts`, `audit.test.ts` and `audit-fixture.ts`, and ran them:
```
 <multiplication sign> ... the shape of the audit setting > take deposit_freshness: true as a part of its shape
 <multiplication sign> ... the shape of the audit setting > take deposit_freshness: false as a part of its shape
Error: Cannot find module '../../../../../src/lib/server/git/deposit/compare/checks.ts' ...
Error: Cannot find module '../../../../../src/lib/server/git/deposit/compare/code-tree.ts' ...
AssertionError: expected [ 'audit.deposit_freshness' ] to deeply equal []
 Test Files  3 failed (3)
      Tests  2 failed | 41 passed (43)
```

Case programs. I reran the five first-run programs of the report on that rebuilt base, and `after-run.ts` on the worktree, each with the imports pointed at absolute paths. They ran over copies: of `~/.oculus/deposits/bttr-af-ecg`, of dries-bttr-ecg's `code/`, and of the hub's YAML and Markdown without `.oculus/local.yml`.
- Every line matches the report except paths, temporary names and the B totals.
- After the change, C1 printed `C1 deposit check: state=behind paths=30`, `core/config.py: M core/config.py`, `core/data.py: M core/data.py`, `experiments/run.py: M experiments/run.py` and `C1 mirror HEAD, status and branches unchanged by the check: true`.
- C2 to C11, E and F printed exactly the report's lines, `E POST action check: 200 {"ok":true,"output":"Checked every deposit","plan":null,"branches":[]}` and `F mute: same paths, another time, same signature: true` included.
- B printed `B projects=119 findings=7 deposit-before-reproduction=0 reproduced-undated=0`. On the base it printed `findings=8 deposit-before-reproduction=1` (bt-operator-theory).

## Item verdicts ("What to build")

- **A**, `reproduced.commit`: holds. The schema row is `manifest-schema.yml:102` and the block help is at :137. The value is read at `normalise.ts:230`; the form at `forms/schema.ts:500`. A run of `manifestProject` printed `"abc1234"`, `"1234567"`, `"Infinity"`, `undefined` and `""` for `"abc1234"`, `1234567`, `12e4567`, `true` and `""`, which agrees with `commitOf` in `checks.ts`.
- **B**, the old check removed: holds. The grep prints nothing, and `shippedDeposits` and `datedRuns` are reworded.
- **C**, the deposit check: holds. It builds the tree from a folder of empty-file names, not by the brief's "one way". The brief left that open, and G155 is green on every row. `copyable` and `ignoreText` are shared, and the work tree runs through the named `overWorkTree`.
- **D**, the reproduction check: holds.
- **E**, when the checks run: **violated**, finding Spec-1 (a throw aborts the whole run).
- **F1, F2, F3**, where it shows: hold. See Behaviour-2, -3 and -4.
- **G**, the switch: holds as built. Its default is written in the code; see Standards-1.
- **H**, the hub data: not applicable (the orchestrator's).

"What else must hold":
- Points 1 to 8, 10 to 12 and 14: hold.
- Point 9: **violated** in the view only (Behaviour-2); the server joins or waits.
- Point 13: holds for every sentence it names. Other sentences of the same head comment are made false; see Standards-2.
- Point 15: holds as written (no real mirror was written and no test read the hub). The test write of `~/.oculus/deposit-checks.json` is Spec-4.

## Case verdicts

Every case is **met**, by a test or by a run I repeated:
- **C**: bttr-af-ecg; fixture up to date; unpushed commit; one file edited; `.depositignore`, nested `.gitignore`, `.pyc` and the 1 MB blob (G155 row 1); no `.depositignore` with the hub default; the four inputs of point 5 (G155 rows 3 to 6); `data/` (G155 row 7); `pending` or no mirror; never fetched; code folder missing.
- **D**: the G156 table, 20 rows; argument safety (rows `dash`, `ref`, `text`, `number`, `exponent`, and `reproduction.ts:71`).
- **E**: the second press (server side; the view is Behaviour-2); one fetch failing; the results file missing or corrupt.
- **F**: the mute.
- **G**: the false and 3 rows.
- **B**: the hub copy.

## Spec

1. **`src/lib/server/git/deposit/compare/checks.ts:357-366` with `:329` and `:238-240`; `deposit-routes.ts:278-284`. A file-system error in one code folder aborts the run for every project.**
   - `code-tree.ts` calls `readdirSync` at :126 and `lstatSync` (in `placeName`) at :81 with no catch. `checkOne` calls `depositFreshness` at :329 with none either.
   - `next[id] = await holding(one.deposit.at.dir, () => checkOne(id, one));` throws out of `run`. `serial` then only logs: `log(\`deposit checks: ${reason(error)}\`)`. `keep()` never runs: no results are written or published, the audit is not rebuilt, and every project keeps its previous verdicts.
   - Check deposits still answers 200 "Checked every deposit".
   - Scenario, checked by a case program on a fixture: a code folder holding a folder with mode 000 gives `depositFreshness threw: EACCES: permission denied, scandir '<TMPDIR>/unread-13rvz7/code/locked'`. A file deleted between `readdir` and `lstat` would do the same, for example by a job writing into a folder the ignore rules do not exclude.
   - E asks that "a comparison that failed reads as not checked". The fix: catch inside `checkOne` (or `codeTree`) into `{ state: 'unchecked', reason: 'compare_failed', error }`.
2. **Personal-tier projects are checked and get findings.**
   - `freshness.ts:130-149` and `checks.ts` `covered()` (:260-278) have no `isPersonal` test. The removed check lived in `gaps`, which skips personal projects (`projects.ts:189`, `if (isPersonal(project, input.rules)) continue;`).
   - `config/catalogs/vocab.yml:259` says skip_tiers leaves alone "every check the hub's `audit:` setting names". `docs/templates.md:385-387`, rewritten by this step, says "each off until it is set but `deposit_freshness` ... A project of a tier `research_audit.skip_tiers` names is held to none of them".
   - The report's judgment call 10 takes the other side.
   - Scenario: a `tier: personal` project with `code_availability.status: deposited` and a mirror gets "the deposit differs from what the code folder would ship ..." in the Audit view, against both documented rules.
3. **Builder scripts.**
   - `python3` was used on `compare/checks.ts` and `deposit.ts`, `sed -i` on `audit-publish.ts`, and a heredoc wrote `first-run-b.ts`. The brief says "No script is written for this step", and `spec.md:118` makes each a script that needs approval.
   - This closes under the plan.md ruling "Unapproved builder scripts" (plan.md:3349). I read the hunks: `covered()` and `switches()` (`checks.ts:249-278`), `hubsOf`, `depositHubs` and `projectIds` (`deposit.ts:352-370`), and the `WebsiteSettings` import (`audit-publish.ts:20,47`). Each matches the brief.
4. **A test wrote `~/.oculus/deposit-checks.json`** (19 bytes, `{\n  "checks": {}\n}\n`, mtime Dec 12 20:43:19). That breaks `spec.md:86` ("You write nothing outside your worktree"). The cause is fixed (the `watchDepositChecks` dependency is stubbed in `tests/server/root/inert-context.ts:47`). The file is still there and is the orchestrator's to remove or keep.
5. **A trigger the brief does not name** (low): a re-check of the projects whose fields changed when a later portfolio is published (`checks.ts:160-184`, `:369-383`). It serves G's "no state when off" and D's commit staleness, and is reported as judgment call 6.

## Proof

1. **Order of the first runs.** The new tests were written after the code and first run on a rebuilt base. My rebuild reproduces the quoted failures (above). The G155 and G156 failures are import errors, so they do not show the behaviour absent; the C5 to C8 and D first-run programs do, and they reproduce.
2. **G156 bypasses `normalise.ts`.** `checks.test.ts:410-418` builds the Project record by hand (`reproduced: { ..., commit: row.text() }`). The test would still pass with `normalise.ts:230` removed, though then every audit and card reproduction verdict with a commit would be hidden by the `check.commit` gate. My run above shows the two agree today; no test holds it.
3. **The B totals do not reproduce** (7 against 3 after the change, 8 against 4 before), since my hub copy differs. No decision rests on the totals. The count that matters, deposit-before-reproduction 1 then 0, reproduces.
4. **The `audit.test.ts` row `deposit_freshness: 3`** passes on the base, so it is an audit, not a proof. The report says so.

## Standards

1. **The default is in the code, not read from the config** (`setting.ts:69`, `depositFreshness: true`, and `:182`, `const freshness = Object.hasOwn(value, FRESHNESS) ? value[FRESHNESS] : true;`). Nothing reads `config/defaults/behavior.yml:36` `deposit_freshness: true`: a grep for `deposit_freshness` in src finds only setting.ts's own constant and comments. This breaks `spec.md:107` ("never hardcoded beside it as a fallback; the default lives in the config file"). Scenario: the shipped default set to `false` in behavior.yml changes nothing.
2. **The head comment of `deposit-git.ts` holds false sentences.**
   - Lines 6-9: "Every command here therefore runs in the folder its `Where` names and nowhere else". `overWorkTree` (:249) runs `-C <code folder or folder of names>`.
   - Lines 14-15 list `write-tree` under `git -C <folder> --git-dir ... --work-tree <folder>`. `writeTree` (:566) and `indexBlob` (:560) run `-C <mirror>`, and the `-C <mirror>` line 13 lacks `update-index|write-tree`.
   - Lines 37-40 say the checks' writes are "never of its checkout, its index or a ref". Their fetch writes the remote-tracking refs and `FETCH_HEAD`.
3. **`checks.ts:24`, "a failed fetch keeps its error until the mirror is fetched", is false.** A successful Fetch from the Deposit view (route action `fetch`, not in `RECHECKED`, `deposit-routes.ts:82`) leaves the error: `checkOne` returns `failures.get(id)` first (:319-321). See Behaviour-1.
4. **`config/catalogs/vocab.yml:259` and `docs/templates.md:385-387`** disagree with the code; see Spec-2.
5. **`codeTree` is exported only for its test** (`code-tree.ts:157`, the new unused-exports line). `spec.md:141` asks such an export to be removed or made local.
6. **`DepositChecks.svelte:116`** puts two elements on one line (`<div class="grp-h"><span>{t('deposit.repro')}</span></div>`), against `spec.md:106`. The sibling `DepositPlan.svelte:67` has the same pattern; low.
7. **`src/lib/server/core/git/reads.ts:1-6`**, a path outside the write list that the report names, still describes only "the git reads a page asks for ... through GET /api/git". It now also holds `unattendedSsh` (:439), the environment of an unattended fetch; low.
8. **Stale test paths in the ledger.** `.scratch/migration/agents/guarded.md:106` names `tests/server/git/deposit.test.ts` and `:173` names `tests/server/git/deposit-compare.test.ts`. Both moved to `tests/server/git/deposit/`. The orchestrator carries this at landing (the builder may not edit the ledger), together with the new G155 and G156 test names from the report.
9. **Prettier's output was copied in by hand with Edit.** `spec.md:102` names `npm run format` as the tool, so the clash the builder reports does not exist. The result is formatted (prettier --check passes), so there is no defect in the files.

No other standard is broken: no new file-scope mutable, no file over its size limit (Deposit.svelte 505, context.ts 874, portfolio.ts 838, deposit.ts 868, model/index.ts 877), folders at 10 items or fewer, no dependency added, ASCII clean.

## Behaviour

1. **The Deposit view's own Fetch does not refresh the check.**
   - Pressing Fetch on a never-fetched mirror leaves "Not checked, since the mirror has never been fetched." until a Sync, Commit, Push, Snapshot, Check deposits or a restart.
   - After a Check deposits whose fetch failed, a successful Fetch still shows "Not checked: the last fetch of the mirror failed", even after a Sync re-check. The state is kept in the results file across restarts.
   - A `mirror_busy` state likewise stays until the next fetch.
   - The report does not state any of this.
2. **Check deposits is disabled while any run is in flight** (`Deposit.svelte:187`, `:392-393`), including the start run and an automatic-fetch round. The report says "a press during a run joins it", but in the view the press cannot be made; the user has to press again once the run ends.
3. **An ambiguous short hash draws `reproduced, no commit`** on the card (`tones.ts:450-453`). The report's tag list does not say which states map to which words.
4. **Personal-tier projects get findings, tags and fetches** (Spec-2).

The report states before and after for the other visible changes (the Audit view, the Deposit view, the card tags, the route, the setting, the results file).

## Declined to judge

- The real mirrors' `dirty=0 ahead=0` premise: it needs `git -C <mirror> status` and `rev-list`, outside the three git commands I may run. Only the count of mirrors without `FETCH_HEAD` was checked, with `ls` (`no FETCH_HEAD: 19` of 21).
- Whether the worktree's HEAD is d3c306a2a: it needs `git rev-parse HEAD`. My base copy was built from `git show d3c306a2a:` either way.
- What the Audit view, the Deposit view and the cards draw: a page only, left to the look at landing.
- The timing of `codeTree` on the largest real code folders (bttn-incident-af at 7 GB, clinical-hccnet): not run on copies.
- Whether the builder's first runs came before its code change, and how many final rounds it ran: neither is readable from the tree.
- Whether `LOCKED` (`checks.ts:71`) matches every git version's lock message: not run against another git holding a lock.

Usage: ae92ed16a3efea7a5, claude-opus-5-5, 373404 tokens, 110 tool uses, 14m 46s


## Repair round 1, refuted

Worktree `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O206`, base d3c306a2a, pre-round snapshot `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O206-round-1`. I changed nothing in the repository, the worktree, the ledger or git state, and I invoked no skill or agent. My one case program and its temporary hubs are under `/private/tmp/claude-502/s/472495111899/scratchpad/r1`.

**Summary.**
- All nine round items are built, and every check reruns as the report quotes.
- No Spec or Behaviour finding blocks landing.
- Five low findings remain:
  - A doc comment in `setting.ts` names a workspace layer that cannot set the key.
  - The fallback reload in `shippedFreshness` reads the checkout's config, not the `--engine` directory.
  - The `overWorkTree` doc comment has a short line and names one of its two read callers.
  - The report's G155/G156 section is not updated for this round's new tests.
  - The report's reasoning about the G156 `normalise.ts` row is inaccurate.
- `tests/checks/diagrams/palette.test.ts` times out at 20000 ms in the 210-file batch and in the 4-file batch, and passes alone in about 15 s. This is exactly what the builder reported.

## The round's delta

The round changed these files (`diff -q` of each `files.txt` path, snapshot against worktree):
- `config/catalogs/vocab.yml`, `config/options/behavior.yml`, `config/text/views/boards/deposit.yml`, `config/text/views/boards/project.yml`
- `docs/diagrams/layer-server.dot|svg`, `docs/diagrams/layers.dot|svg`
- `src/lib/server/content/audit/setting.ts`, `src/lib/server/content/audit/freshness.ts`
- `src/lib/server/core/git/reads.ts`
- `src/lib/server/git/deposit/deposit-git.ts`, `deposit-routes.ts`, `deposit.ts`, `compare/checks.ts`
- `src/lib/server/root/watch/portfolio/portfolio.ts`
- `src/lib/state/shared/words/tones.ts`
- `src/lib/views/boards/deposit/Deposit.svelte`, `DepositChecks.svelte`
- `src/lib/data/model/machine/model-deposit-checks.ts`
- `tests/routes/docs/audit-fixture.ts`, `tests/routes/docs/audit.test.ts`
- `tests/server/root/context-fixture.ts`, `tests/server/root/inert-context.ts`
- `tests/state/boards/board/board-rules.test.ts`
- `tests/server/git/deposit/compare/checks.test.ts`

`git status --short --untracked-files=all` shows no product path outside `files.txt`. The only extra untracked paths are the three `.scratch/.../O206*` ledger files; the worktree's report is identical to the main checkout's (`diff -q` printed nothing). `.agents/scratch/` is gone.

The round did not change `code-tree.ts`, `reproduction.ts`, `results.ts`, `deposit-tree.ts` or `docs/templates.md`.

## Checks rerun (from the worktree; vitest with TMPDIR unset)

**The results file.** `stat -f "%z %Sm %m" ~/.oculus/deposit-checks.json`:
- Before my first run: `19 Dec 12 20:43:19 2026 1797104599`
- After my last run: `19 Dec 12 20:43:19 2026 1797104599`

The file is unchanged. It is still the file the first review's Spec-4 names, and it is the orchestrator's.

**The changed files.** The 74 files changed since the base: `git diff --name-only --diff-filter=d d3c306a2a` plus the untracked files, with `.scratch/` left out.

**Prettier**, over the 64 that are not `docs/diagrams`:
```
Checking formatting...
All matched files use Prettier code style!
```

**ESLint**, over the 54 `.ts`/`.svelte` files: no output, `eslint exit 0`.

**ASCII gate**, over all 74 files (`printf '%s\0' ... | LC_ALL=C xargs -0 perl -ne '<the gate>'`): no lines, `ascii gate exit 0`.

**Type check.** `nice -n 10 npm run check`:
`1797108982950 COMPLETED 4726 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`

**The 210-file batch** (the builder's command as quoted, `--testTimeout 20000 --hookTimeout 0 --reporter=dot`):
```
 FAIL  |unit| tests/checks/diagrams/palette.test.ts > the palette page > is what the palette gives now
Error: Test timed out in 20000ms.
 Test Files  1 failed | 209 passed (210)
      Tests  1 failed | 2905 passed | 9 skipped (2915)
   Duration  278.02s (transform 44.34s, setup 0ms, import 408.22s, tests 668.52s, environment 298ms)
```
The comment-width red the builder's first batch showed is gone. The builder's second round fixed it.

**palette.test.ts alone** (`npx vitest run tests/checks/diagrams/palette.test.ts --maxWorkers=4 --testTimeout 20000`):
```
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  16.38s (transform 666ms, setup 0ms, import 1.17s, tests 15.12s, environment 0ms)
```

**The builder's 4-file batch** (comment-width, palette, `tests/server/git/deposit/compare`):
```
 FAIL  |unit| tests/checks/diagrams/palette.test.ts > the palette page > is what the palette gives now
Error: Test timed out in 20000ms.
 Test Files  1 failed | 3 passed (4)
      Tests  1 failed | 16 passed (17)
```

What I see on palette:
- It is the same as the builder's report: red under load, green alone, alone at about 15 s against a 20 s limit.
- It is tagged slow, and its time is Vite loading the palette modules (its head comment).
- The first review's batch had it green, so whether it passes in the batch depends on machine load. Whether this step lengthened its run is not verified (see "Declined to judge").

**G155 and G156**, verbose (`npx vitest run tests/server/git/deposit/compare --maxWorkers=4 --testTimeout 20000 --reporter=verbose`). Every row printed `<check mark>`, among them:
- `... (G156) > raises no finding for a project of a tier skip_tiers names, whatever the results say`
- `what a run of the deposit checks covers and what it survives > reads a code folder it cannot read as a comparison that failed, and checks the next project of the same run`
- `... > checks no project of a hub that does not set deposit_freshness while the shipped value is false`
- `... > reads a verdict for a project whose last fetch failed once a Fetch of the Deposit view goes through`

The run ended:
```
 Test Files  2 passed (2)
      Tests  14 passed (14)
```

**Unused exports.** `sh utils/unused-exports.sh`: `exit 0`, 336 lines, header `Unused exports (226)`. That is the same count as round 0. The step's lines are still `compare/code-tree.ts: codeTree`, `carry.ts: carryServerContext, carryingHandler`, `context.ts: ...` and `autofetch.ts: TICK`. This round adds no line.

**The removed check's name.** `grep -rn "deposit_before_reproduction\|deposit-before-reproduction" --exclude-dir=node_modules --exclude-dir=.scratch --exclude-dir=release --exclude-dir=build --exclude=local.yml .` prints nothing (`grep exit 1`).

**History words**, over the comment lines and test titles this round added (diff against the snapshot). One hit:
`src/lib/server/content/audit/freshness.ts:6:> // rebuild before the check runs again. ...`
It names an order of events at run time and is not history. This matches the report.

**The builder's case program `merged-audit.ts`.** I reran an equivalent that also prints `hubAuditSetting`'s result: `jiti` from the scratchpad with TMPDIR and GIT_CEILING_DIRECTORIES set to the scratchpad, worktree imports by absolute path. It printed:
```
no file: merged=true setting=true problems=[]
one part: merged=true setting=true problems=[]
odd switch: merged=3 setting=true problems=["audit.deposit_freshness"]
off: merged=false setting=false problems=[]
engine alone: true
```
This agrees with the builder's printout: a hub's non-boolean value reaches the merged configuration, and the fallback read gives the shipped `true`.

**Not rerun:**
- `npm run diagrams`: it writes files. By reading the hunks, the four `.dot` changes are the label counts the report names (`server to data` 695 to 696, `server/git to server/content` 1 to 2, `server/content to layer data` 66 to 67).
- The case programs of round 0: the first review reran them, and the code they exercise outside `checks.ts` is unchanged by this round.

## Verdicts on the round brief's items

**1. A failed comparison never aborts the run: met.**
- `checks.ts:352-358` wraps both `depositFreshness` and `reproductionFreshness` in one try. It returns `unread({ state: 'unchecked', reason: 'compare_failed', error: reason(error) })`.
- `ignoreText` and `mkdtempSync` in `codeTree` sit before its own try. They are inside `checkOne`'s try, so they are covered too. The temporary folder is removed in `code-tree.ts:193-194` (`finally`).
- What the catch swallows: every throw, including a programming defect (see Behaviour-1). It swallows nothing that is not a failure of that project's comparison. `lastFetch` and `writtenText` catch their own errors.
- The test at `checks.test.ts:588` passes, and restores the folder's mode in `finally`.

**2. The skip_tiers tiers are skipped: met.**
- `covered()` (`checks.ts:282-284`) builds `auditRules(config.merged)` per hub and skips `isPersonal({ tier: textOf(one.manifest.tier) }, hubRules)`.
- `freshness.ts:136` skips `isPersonal(project, input.rules)`.
- Both read the same hub's merged configuration: `audit-publish.ts:97` builds `auditRules(merged, domains)` per hub.
- The raw manifest tier and the snapshot tier agree for every word of `tiers` (`tierOf`, `hub-names.ts:547`).
- The G156 row `personal` and the `it` at `:538` pass.

**3. The default comes from the configuration: met.**
- `grep` over `src` finds no `true` fallback: `setting.ts:76` `depositFreshness: shipped`, `:214` `: shipped`, `:227` `typeof freshness === 'boolean' ? freshness : shipped`.
- `shippedFreshness` (`setting.ts:101-105`) takes the merged value when it is a boolean, otherwise `freshnessIn(loadConfig(engineDir()).config) === true`.
- It runs on every `hubAuditSetting` call: per hub at each portfolio publish (`portfolio.ts:673`), and in `switches()` at each run and each portfolio read (`checks.ts:263-265`). The reload happens only when the merged value is not a boolean.
- The workspace layer refuses every hub-list key (`workspace-layer.ts:298`, `findings.config.settings_hub_key`), and `audit.deposit_freshness` is one (`hub-keys.ts:246`). So the merged value is always either the hub's own value or the shipped default, and the reload fires only for a hub that writes a non-boolean, or for a caller whose configuration has no `audit:`.
- The reload is a read of the shipped default through the same loader, not a second literal. Two low points about it are Standards-1 and Standards-2.
- The tests `audit.test.ts:788` and `checks.test.ts:613` pass.

**4. A Fetch from the Deposit view refreshes the check: met.**
- `deposit-routes.ts:337`: `if (outcome.ok && action === 'fetch') void checks?.fetched(id);`.
- `fetchMirror` (`deposit.ts:701-712`) returns `failed(...)` for no project, no mirror or no remote. `fetchOrigin` (`compare/deposit-compare.ts:47-53`) passes `fetchCmd`'s outcome through, and `ok` means git exited 0. So a failed route fetch never clears a kept failure.
- `fetched` (`checks.ts:439-442`) deletes the failure synchronously, then queues `checkProjects`. When a Check deposits run races the route fetch, whichever fetch ended last decides the kept state, which is the correct order.
- The test at `:630` passes. It would fail without the deletion: its own `checkProjects` call does not touch `failures`.

**5. Check deposits can be pressed during a run: met by reading.**
- `Deposit.svelte:191` `if (pressed) return;`, `:396` `turning={pressed || checking()}`, `:397` `disabled={pressed}`.
- On the server, `checkAll(true)` joins a pending fetch run, or queues behind a non-fetch run (`checks.ts` `checkAll`).
- What the page draws is for the look on landing.

**6. The card tag for every reproduction state: met.**
- `tones.ts:448-452` draws `repro_no_commit` for `no_commit` and `repro_unclear` for `not_a_hash` and `ambiguous`.
- `project.yml:132` holds `repro_unclear: '{0}, commit unclear'`.
- The report's list gives each state with its words.

**7. G156 goes through `normalise.ts`: met.** `projectOf` (`checks.test.ts:447-458`) builds the record with `buildOneHub`. See Proof-2 for the report's reasoning about it.

**8. Head comments: met for the head comments named.**
- `deposit-git.ts:3-21` and `:43-50` agree with the code: `ignoredNames`, `stagedNames` and `hashCodeFiles` go through `overWorkTree` (`:532`, `:542`, `:558`), and `indexBlob` and `writeTree` use `run` with `-C <mirror>` (`:563-571`).
- `reads.ts:8-11` names `unattendedSsh`.
- The function doc comment of `overWorkTree` is Standards-3.

**9. One element per line in `DepositChecks.svelte`: met.**
- `:117-119` is split.
- An `awk` for two elements on one line over `DepositChecks.svelte` and `Deposit.svelte` printed nothing.

## Verdicts on the whole diff since the base

**"What to build":**
- **A:** holds.
- **B:** holds (the grep is empty).
- **C:** holds (G155, 8 rows green).
- **D:** holds (G156 table green, now 21 rows with `personal`).
- **E:** holds. The first review's Spec-1 is closed by item 1; a throw no longer aborts the run.
- **F1:** holds; the audit findings skip personal tiers.
- **F2:** holds; the Check deposits button is pressable during a run, which is for the look.
- **F3:** holds, with the new `commit unclear` words.
- **G:** holds. The default is now read from `config/defaults/behavior.yml:36`; see Standards-1 and Standards-2.
- **H:** not applicable (the orchestrator's).

**"What else must hold":**
- Points 1 to 8, 10 to 12 and 14: hold. File sizes: `deposit.ts` 877, `Deposit.svelte` 509, `portfolio.ts` 838, `context.ts` 874, `model/index.ts` 877, `checks.ts` 452 (`wc -l`).
- Point 9: holds; the view now sends the press to the server.
- Point 13: holds.
- Point 15: holds for this round. `deposit-checks.json` is unchanged; every new test passes its own file under the test folder (`checksOver(target, file)` with `join(dir, ...)`).

**Cases:** every case is **met**.
- C and D by the G155 and G156 rows rerun above.
- Round 0's run cases by the first review's reruns, over code this round did not change outside `checks.ts`.
- E's second press: met on the server; the view is for the look.
- The new case "unreadable folder" is met (`:588`).

## Findings

### Spec

None.

### Proof

**1. The report does not give the orchestrator the new tests for `guarded.md`.**
- `spec.md:112` makes every test the test of a `guarded.md` entry named by file and title.
- The round adds a new describe, `checks.test.ts:587` `'what a run of the deposit checks covers and what it survives'`, with three `it`s. No entry names it: G156 (`guarded.md:462`) names only its own describe.
- It also adds the G156 `it` at `:538` and the row `personal`. The report's G155/G156 section (`O206-report.md:151`) still says "20 rows" and lists neither.
- The new `audit.test.ts:788` `it` sits in `'the shape of the audit setting'`, which G125 already names whole, so it needs nothing.
- Scenario: at landing the orchestrator copies the round-0 section into `guarded.md`, and three tests are left as tests of no entry.
- Separately, G156's text says nothing of personal tiers, per-project `compare_failed`, the shipped default or the route Fetch. That text is the orchestrator's.

**2. The report's reasoning for item 7 is wrong, though its conclusion holds.**
- The report says: "a build that dropped the field would give each row with a commit the `no_commit` finding instead of its own".
- In fact `freshness.ts:148` (`if ((project.reproduced?.commit ?? '') !== check.commit) continue;`) raises no reproduction finding when the record's commit differs from the check's. So every row with a commit that expects a finding (behind, side, unheld, ambiguous, ref, text, dash, number, exponent) would fail, with no finding rather than `no_commit`.
- The test does guard `normalise.ts:230`. It is a test of a preserved behaviour, which passes on the pre-round tree as the brief expects. It is not an "audit" in the brief's sense.

### Standards

**1. `setting.ts:95-100`, the doc comment of `shippedFreshness`, names a layer that cannot set this key.** It reads:
```
 * value of `audit.deposit_freshness` in the hub's merged configuration `config`, which is
 * config/defaults/behavior.yml's unless the workspace sets it. A hub that sets a value that is no
 * boolean has that value in its merged configuration, which the workspace's `settings:` is laid
 * over; ...
```
The workspace layer refuses every hub-list key (`workspace-layer.ts:298`, `findings.config.settings_hub_key`), and `audit.deposit_freshness` is one (`hub-keys.ts:246`). The report's judgment-call paragraph repeats this ("the shipped value, or the workspace's `settings:` value laid over the hub"). Scenario: a reader sets the switch in a workspace's `settings:` on the comment's word and gets a config finding, with the switch unchanged.

**2. `setting.ts:104`, `return freshnessIn(loadConfig(engineDir()).config) === true;`, reads the checkout the module sits in.**
- It does not read the engine directory the server was started with. `config.ts:1-9` says the engine directory is passed down from `--engine`.
- It also loads every config file again on each `hubAuditSetting` call for such a hub: each portfolio publish, each checks run, each portfolio read in `checks.ts`.
- Scenario (low): a server or test started with `--engine <other>`, whose `behavior.yml` ships `deposit_freshness: false`, plus a hub that writes `deposit_freshness: 3`, runs the checks from the checkout's `true`.
- It is reached only for a hub that writes a non-boolean.

**3. `deposit-git.ts:249-254`, the doc comment of `overWorkTree`, from round 0:**
```
 * whose files `hashCodeFiles` reads into the mirror's objects, or the folder of names `stagedNames`
 * reads git's ignore rules over (compare/code-tree.ts). The mirror is gated as `run`
 * gates it; ...
```
- Line 251 ends at 85 columns inside a sentence, against `spec.md:97`.
- It names only `stagedNames`, while `ignoredNames` (`:532`) also calls it; the rewritten head comment names both.
- Low.

### Behaviour

**1. `checks.ts:356-358`: the catch records every throw as `compare_failed` and logs nothing.**
- A programming defect in `depositFreshness` or `reproductionFreshness` (a TypeError, say) now shows in the Deposit view as "Not checked: a git command or a read of the code folder failed during the comparison." with the TypeError's message.
- No line reaches the server log. Before, `serial` logged it.
- A throw in the reproduction check also drops a deposit verdict already computed, as the round brief asked ("for both checks").
- Low. It does what item 1 asked.

## Declined to judge

- **What the views draw:** the Deposit view's button state during a server run, the `commit unclear` tag, and the panel after a Fetch. A page only; left to the look on landing.
- **Whether this step lengthened `palette.test.ts`:** settling it needs a run on the base under the same load, and the main checkout is not mine to run vitest in. It passes alone at 15.12 s of test time.
- **Whether the round's tests were run before its code changes:** the order is not readable from the tree. The quoted pre-round failures fit the snapshot's code by reading: the snapshot's `checkOne` has no catch, `covered()` has no tier test, `setting.ts` has `depositFreshness: true`, and there is no `fetched`.
- **How many final rounds the builder ran:** not readable from the tree.

Usage: a499affceef319c61, claude-opus-5-5, 227094 tokens, 67 tool uses, 11m 33s

## Closed

First review (round 0):
- Spec-1, Spec-2, Standards-1, -2, -3, -4, -6, -7, Proof-2, Behaviour-1, -2, -3, -4: sent in repair round 1 (`agents/briefs/O206-round1.md`); the review over round 1 gives each item met.
- Spec-3: closed under the ruling "Unapproved builder scripts"; the orchestrator read the hunks the scripts touched.
- Spec-4: the test-written `~/.oculus/deposit-checks.json` (19 bytes, no results) is removed at landing.
- Spec-5, Proof-1, Proof-3, Proof-4: accepted, no change.
- Standards-5: no rule of `agents/spec.md` or the brief asks a test-only export to go; the report names the added unused-exports line.
- Standards-8: `agents/guarded.md` lines 106 and 173 carried to the moved test paths at landing.
- Standards-9: not a clash; `agents/spec.md:50` names `npm run format`.

Review over round 1:
- Proof-1: the new describe 'what a run of the deposit checks covers and what it survives' and the personal-tier row are written into G156's Test line in `agents/guarded.md` at landing.
- Proof-2: the report's reasoning is wrong, its conclusion holds; no code change, named in the landing report.
- Standards-1: the doc comment of `shippedFreshness` fixed at landing (the workspace layer cannot set a hub-list key).
- Standards-2: no change. `config/defaults/` is shipped with the code, so the checkout `engineDir()` names is where the shipped default lives; the reload runs only for a hub that writes a non-boolean, which is already a finding of the audit.
- Standards-3: the doc comment of `overWorkTree` fixed at landing (both read callers named, the short line rewrapped).
- Behaviour-1: the catch in `checkOne` also writes the error to the server log at landing.
