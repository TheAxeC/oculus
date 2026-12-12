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
