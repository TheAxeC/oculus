# Brief check of O206 (brief `.scratch/migration/agents/briefs/O206.md`, main at 3fb1f5d8e)

I changed nothing in the repository or in git state. The probe files I wrote are only under `/private/tmp/claude-502/s/472495111899/scratchpad/o206/`. The tree is `git -C /Users/axelfaes/workspace/oculus rev-parse HEAD`, which printed `3fb1f5d8ea48257ea1988a6a19b3d9f5671282db`.

## 1. Names

The grep was `grep -rn --exclude-dir={node_modules,.scratch,release,build,.git} --exclude=local.yml -F <name> .`, run once per name.

- `reproduced.commit`, `deposit_freshness` and `deposit-checks`: no hit.
- `msg_deposit_before_reproduction`, `shippedDeposits`, `datedRuns`, `writeIgnore`, `codeTag` and `reproducedTag`: every hit is in a listed path.
- `stageTree` and `gaps` have the hits below.

The hits outside "Paths this step writes", and the places the step makes false that the brief does not name:

1. `src/lib/server/git/deposit/zenodo-copy.ts:29` and `:107` call `stageTree(code, ignored, at)`.
   - These stay true only if the step keeps the signature of `stageTree`. The brief asks for the ignore-pattern code to be shared, which need not change the signature. Not false as briefed.
2. `src/lib/data/shapes/hub-keys.ts:125-130` and `:239-244` hold every `audit.*` key in the hub list. The file's head comment says "a key outside the list is a finding and is not applied".
   - `tests/checks/config/config-folder.test.ts:698` is titled 'reads a key of .oculus/config.yml outside the hub list as not declared'.
   - Part G makes this list incomplete. The file is not in the write list. Without it, a hub that sets `audit.deposit_freshness` gets a "not declared" finding.
3. `config/defaults/behavior.yml:28-35` holds the `audit:` defaults block and its comment ("each off here"). Line 3 also says the conventions are "off until the hub sets them".
   - `agents/spec.md:55` wants the default in the config file, so `deposit_freshness: true` belongs here.
   - Both comments become false, since this switch is on by default. The file is not in the write list.
4. `src/lib/data/snapshot/normalise.ts:225-231` is the reader that fills `Reproduced` from the manifest (`status`, `date`, `note` through `str()`).
   - Part A needs `commit` read here, or the check never sees it. The file is not in the write list.
5. `src/lib/state/forms/schema.ts:498-500` holds the form values `'reproduced.status'`, `'reproduced.date'` and `'reproduced.note'`.
   - Part A ("the project form shows it as it shows `reproduced.note`") needs a `'reproduced.commit'` line here. The file is not in the write list.
6. `tests/routes/docs/audit-fixture.ts:55` and `:71` build `AuditInput` with `website`.
   - The new `AuditInput` field of part F1 needs a value here unless the field is optional. This is not "a test file whose assertions the removal of B changes", so it is not in the write list.
7. `src/lib/server/git/deposit/deposit.ts:22-24` and `deposit-git.ts:28-29` say "Nothing here is reachable from a watcher, a timer or the socket".
   - Part E (server start, the automatic fetch's timer) makes both false. Both files are in the write list, but the brief does not name these sentences.
8. Other sentences that part E makes incomplete:
   - `config/options/behavior.yml:1283`, the help of `git.autofetch_minutes`: "every repository oculus shows that has a remote". In a listed file but not named.
   - `config/defaults/behavior.yml:550`, the comment "every repository with a remote". Not in the write list.
   - The `src/lib/server/root/watch/autofetch.ts` head comment, lines 1-3. Listed.
9. `config/options/catalogs/vocab.yml:325`, the help of `dated`, does not name the deposit-before-reproduction check, so the brief's grep misses it.
   - After parts C and D it is incomplete: `dated` is then read by the reproduction check.
   - The file is listed, but part B only says "every line the grep above prints".
10. `docs/templates.md:385-420` documents each key of the `audit:` setting. `deposit_freshness` must join it. The file is listed, but these lines are not named.
11. Lines on Axel's pages (Doc text only):
    - `docs/data-map.md:143` lists the `audit.*` keys and gets incomplete.
    - `docs/data-map.md:414` (`reproduced.*`) is named in the brief.
    - `docs/HELP.md:212` (`git.autofetch_minutes` "fetches every repository with a remote") and `:150-152` (Deposit) get incomplete.
12. `gaps`: `src/lib/server/content/audit/scan.ts:34` and `:56` import it and call it. The file is listed. These calls stay true unless the step renames `gaps`.
13. Size: some listed files are near the size limits, and the brief does not mention it.
    - `wc -l` printed 879 for `src/lib/server/root/watch/portfolio/portfolio.ts`. Any added line, such as the new `AuditInput` field at `:790`, forces a split under `agents/spec.md:48`.
    - It also printed 875 for `src/lib/data/model/index.ts`, 859 for `model-entities.ts`, 831 for `deposit.ts` and 466 for `Deposit.svelte`.
    - `git ls-files src/lib/server/git/deposit | wc -l` printed 10, so any new file there needs the subfolder (the brief's line 121 covers this).

## 2. The step line

The plan line is `plan.md:1826`.

1. (A), the key, its row and help, and data-map not being the builder's: brief part A and line 26. Mapped.
2. (B), removal of the code, head comment, message, flag notes, schema help, tests and doc lines: brief part B and line 17. Mapped. No test exists: `grep -rln "predates\|deposit_before" tests` printed nothing, exit 1.
3. (C), the tree under `stageTree`'s rules, a temporary index, comparison with `origin/main`, the paths, and the mirror's own state: brief C1 to C3. Mapped.
4. (D), the four verdicts and "never a rerun": brief D1 to D4. Mapped.
5. (E), when the checks run, the deposit folders in the automatic fetch, machine-local results with both times, never fetched or failed read as not checked: brief part E. Mapped.
6. (F), Audit view with age, Deposit view with paths, card tags and tooltip, not checked drawn as today: brief F1 to F3. Mapped.
7. (G), the switch, on when absent: brief part G. Mapped. The hub-list file and the defaults file it needs are not mapped (section 1, items 2 and 3).
8. (H): brief part H assigns it to the orchestrator at landing. Mapped.
9. The plan's Check (a scratch-server look showing bttr-af-ecg behind, the nine behind, the five empty, the seven at head with none, and a `deposit_freshness: false` hub showing none) has no requirement in "What to build".
   - Its only trace is the report's "before and after" item (line 195).
   - Among the Cases, only bttr-af-ecg is named. The nine, five and seven expectations are not restated, and depend on H.

## 3. Premises

Each command of "What is on the tree" was rerun.

1. Line 12, the hub changed-file count. `git status --short projects/manuscripts/dries-bttr-ecg/code | wc -l` printed `50`; the brief says 48.
   - This is a live count of a hub that keeps changing. The three hashes still differ: `config.py` hub f49931b94592 vs mirror 8c6b9e827dbe, `data.py` 9cf1a71a4c5a vs 318babb87569, `run.py` 20f6b3d5fec8 vs c52e1deb297c.
   - The 21-mirror loop over `~/.oculus/deposits` printed `dirty=0 ahead=0 branch=main` for all 21. Matches.
2. Line 13, the location of `writeIgnore`. The brief says `deposit-tree.ts:83-107`. `cat -n` shows its doc comment at 81-87 and the function at 88-111. Mismatch.
   - `stageTree` at 30-44 matches.
3. Line 17, the range of the check. The brief says `projects.ts:250-279`; line 250 is `}`, and the block runs 251-279 (`const deposit = project.codeAvailability;` is at 251). Off by one.
   - The doc comment at 181-185, the check at 265-278 and `:276` match.
   - The grep prints exactly the 10 hits the brief lists.
4. Line 23, `CardFacts.svelte`. The brief says `:155-157`. `grep -n` shows the Code tag at `150:{#if code !== undefined}` to 154 and the Reproduced tag at `155:` to 159. Mismatch: the range misses the Code tag.
   - `tones.ts:399` and `:408` match.
5. Line 14, the timing. A rerun of the hash probe on `bttn-incident-af` (`du -sh` printed `7.0G`) printed 0.111 s total, `ls-files | wc -l` 41. The brief says 0.37 s and 41 kept. The order of magnitude agrees.
6. Line 27, the research hub data.
   - The probe `/private/tmp/claude-502/s/472495111899/scratchpad/o206/probe.py`, plus a moved-path loop, found 22 manifests at `reproduced`, of which 21 are shipped and linfoot-estimator is `pending`.
   - 16 have a deposit commit whose files (`.gitignore` aside) all match the hub's code at its last commit on or before the date. 7 are at `origin/main`: bt-operator-theory, conformal, dries, ecg-af-stable, fed-annot, fed-unseen, sandpile. 9 are 1 or 2 commits behind: glassbox, bttn, covert-applied, covert-theory, hccnet, meseret, raw-pls, ward, ecg-readable-substrate.
   - None was found for bttd, clinical-hccnet, fed-multicellular, dongho and btfno.
   - This matches the brief's figures. My test was a subset check (each deposit file matches by blob), not the brief's exact criterion.
7. Lines that match exactly:
   - `defaultMirrorsDir` `deposit-git.ts:148`, `underMirrors` `:153`, `sync` `deposit.ts:387`, `state` `:691`.
   - `MainComparison` `model-entities.ts:332`, `MirrorState` `:342`.
   - `rules.ts` `:99-108`, `:211-212`, `:255`, `:270`.
   - `audit.yml:39` and `:40`; `behavior.yml` `:24`, `:75`, `:80`, `:86`; `hub-rows.ts:266-268`; `manifest-schema.yml:100-102` and `:136`.
   - `vocab.yml:263-273` and `:275-282`; `vocab.ts:280-300`; the `repositories()` at `autofetch.ts:199`; `config/defaults/behavior.yml:554`.
   - `grep -rn autofetch ~/workspace/research-hub/.oculus/` printed nothing (exit 1); `data-map.md:414`; `library-audit.md:303`.
   - `sh utils/unused-exports.sh | wc -l` printed `334`.

## 4. Cases and checks

1. "C, the research hub's `bttr-af-ecg`" asks for a run of the check on the real mirror. Part C1 has the check write its objects into the mirror's object store, so the run writes into `~/.oculus/deposits/bttr-af-ecg/.git`.
   - This conflicts with `agents/spec.md:34` ("You write nothing outside your worktree: not ... the user's data").
   - It reads the real hub, which `agents/spec.md:38` keeps to four named tests.
   - "B, the research hub after the change" (an audit over the real hub) conflicts with `:38` the same way.
   - The brief gives the builder no permission for either, and no instruction to use a copy.
2. "C, a fixture ... pushed to a fixture remote with no change since: up to date" conflicts with part E's rule that a mirror with no `.git/FETCH_HEAD` reads as not checked.
   - A clone or a push does not write `FETCH_HEAD`. The loop above printed `fetch=nofetch` for 19 of the 21 real mirrors.
   - The case gives the expected result only if the fixture fetches, and it does not say so.
3. "D, each state of G156 as one table row" leaves out two states that `guarded.md:462` (G156) names: "a deposit never fetched or whose comparison failed reads as not checked".
   - It adds two states G156 does not name ("a short hash that resolves", "ambiguous or not hex").
   - It gives no expected verdict for "ambiguous or not hex", so `agents/spec.md:60` ("one row per input that gives a different outcome") cannot be held to a stated outcome.
4. "G, `deposit_freshness: 3`: a problem named `audit.deposit_freshness`" is briefed as a quoted run with no test.
   - `setting.ts` is a unit of G125 (`guarded.md:192`, whose text says "a part of `audit:` that is not of its shape is a finding"). Its test is the table 'the shape of the audit setting' in `tests/routes/docs/audit.test.ts`.
   - Under `agents/spec.md:60`, the step runs that test. The brief's "every test file that exercises a changed file" covers it.
   - If a new part counts as a new input row, the brief should say so. Otherwise this is consistent.
5. No case asks the builder to check, quote or explain a place the step does not change. The "Doc text" item is what `agents/spec.md:72` asks.

## 5. The question (could it pass without the goal being reached?)

**Cases**

1. C, bttr-af-ecg differs: yes. A check that marks every deposit as differing (a wrong header line, or `.depositignore` left in the tree) also names the three paths. No case expects a real deposit to read up to date.
2. C, fixture up to date: yes. A comparison against the mirror's HEAD or checkout, rather than `origin/main`, also passes, since the fixture has all three equal. A "committed, not pushed" row would separate them.
3. C, one file edited: yes, for the same reason as case 2.
4. C, the `.depositignore` fixture (G155): yes. The fixture lacks the inputs where the briefed method differs from `stageTree` (section 6, items 3 to 6), so the test is green while the real deposits differ.
5. C, no `.depositignore` and a default ignore: yes, for the same reason as case 4.
6. C, root `.gitignore` listing `data/`: no. It checks the generated blob directly.
7. C, pending or no mirror: yes, trivially, by a check that never runs. Acceptable only as a negative row beside the positive ones.
8. C, never fetched: yes, trivially (everything reads not checked).
9. C, code folder missing: no.
10. D table (G156): yes, in two ways.
    - The table can feed `Project` objects directly while `normalise.ts` never reads `reproduced.commit` (section 1, item 4), so every real manifest reads "no commit".
    - A ref name such as `origin/main` stored as the commit always reads up to date.
11. D, argument safety: no.
12. E, Check deposits pressed twice: no for the press itself. Running alongside an automatic-fetch round is not covered (section 6, item 13).
13. E, one fetch failing: no.
14. E, results file missing: no.
15. F, the mute: yes. F1 also wants each finding to say "the time of its comparison". If that time is an argument, `signatureOf` (`rules.ts:224-236`, sha1 over the arguments) changes at every check and no mute holds. A test that runs twice at the same time passes anyway. The brief must say the signature reads the paths and the count and not the time (the `signed` field, `rules.ts:295-299`).
16. G: yes. The switch works through `setting.ts`, which reads the raw file. The hub list (`hub-keys.ts`) then reports the key as not declared.
17. B: no (it is a grep). It does not bear on the goal.

**The step line's Check:** yes. It names only bttr-af-ecg among the 21 deposits for C, so a C that marks every deposit as behind passes. It also needs a fetch first, because 19 mirrors have no `FETCH_HEAD` (otherwise everything reads not checked).

**The parts**

1. A: yes. The row and help can exist while neither `normalise.ts` nor `forms/schema.ts` reads the key (both outside the write list). A YAML number is also dropped: `node -e "...yaml.parse('c: 1234567\nd: 12e4567\ne: 0123456')"` printed `number 1234567 number Infinity number 123456`, and `str()` (`guards.ts:30`) returns undefined for a number, so it reads as "no commit".
2. B: no.
3. C: yes. G155 can be green on fixtures while the briefed method differs from `stageTree` on this machine (section 6, items 3 to 6).
4. D: yes. It accepts any name `rev-parse` resolves (ref names). It treats "held by the mirror" as "held by the deposit", so a local-only commit, or one dropped from the remote by a Snapshot, reads as "older than the deposit" instead of "not held".
5. E: partly. A check at server start runs without a fetch, so an old fetch reads as checked; the fetch time is shown, which I judge adequate. A clone that was never fetched reads as not checked until the button is pressed, which fails safe.
6. F: yes, through F1's signature (case 15). F3 gives no tag word for D2 (a commit the deposit does not hold), so that state's tag is undefined.
7. G: yes, through the hub list (case 16).
8. H: the orchestrator's. It is checked only by the landing look.

## 6. Implied inputs

These are inputs the step implies but the Cases never state; each has its expected result.

1. A shipped project whose mirror does not exist, for D. Part D has no "mirror exists" condition, while part C does. Expected: not checked, and no finding, rather than "the deposit does not hold that commit".
2. A mirror made by Adopt (a clone), or pushed, with no `.git/FETCH_HEAD`. That is 19 of the 21 real ones. Expected under the brief: not checked. The cost is that after landing, nothing shows for 19 deposits until Check deposits is pressed. Whether a clone or push counts as a fetch is a choice the brief leaves silent.
3. The user's default global ignore file. The suggested `-c core.excludesFile=<file>` replaces it; `stageTree` honours it.
   - `~/.config/git/ignore` exists and holds `**/.claude/settings.local.json`; `git config --global --get core.excludesFile` exited 1, so git uses that default file.
   - Expected: the computed tree equals `stageTree`'s, so a matching file is left out.
4. A `!` negation in `.depositignore` that re-includes a path the code folder's root `.gitignore` excludes.
   - `stageTree` puts both into one file, where the last match wins.
   - The briefed method leaves the code folder's own `.gitignore` in the work tree as a per-directory file, which takes precedence over the excludes file.
   - Expected: equal to `stageTree`. Real data: `linfoot-estimator/code/.depositignore:21-26` uses negations; it has no root `.gitignore` today, and it is `pending`.
5. A nested `.git` (folder or file) below the code folder's root. `copyable` drops it at every level, and the folder's files ship as plain files, while `git add -A` over the work tree records a gitlink. Expected: equal to `stageTree`.
6. A relative symlink the ignores do not cover.
   - `node -e "require('fs').cpSync(...)"` on `link -> a.txt` printed the absolute target `/private/tmp/.../sym/src/a.txt`, so `stageTree`'s copy rewrites it, while git over the work tree records `a.txt`.
   - Expected: a stated verdict. Either the trees are equal, or the absolute rewrite in `stageTree` is named as a defect to fix.
   - `find ... -type l` found symlinks only inside `.venv` and `vendor/venv` folders (clinical-hccnet, linfoot), which are ignored.
7. `reproduced.commit` set to a ref name (`HEAD`, `main`, `origin/main`, a tag), or to hex shorter than 4 or longer than 40 characters. Expected: refused as not a commit hash.
8. `reproduced.commit` written unquoted as all digits, or as `NeNNNN` (a YAML number, as in A above). Expected: a finding naming the value, never read as empty.
9. A commit the mirror holds but `origin/main` does not reach: a local commit not pushed, or history replaced by a Snapshot (`deposit.ts:10-11`, "the history that was there is gone"). Expected: "the deposit does not hold that commit".
10. An ambiguous short hash. Expected: its own verdict, not "the deposit does not hold that commit".
11. A project of a hub other than the primary, and one of a workspace folder (`.oculus/project.yml`, G79). Expected: checked like a project of a scan folder, keyed `<hub>:<key>`.
12. Two checks at different times with the same paths. Expected: one signature, so the mute holds (case 15 above).
13. Check deposits pressed while an automatic-fetch round fetches the same mirror. Expected: no two fetches of one mirror at once, and no lock failure read as a fetch error.
14. A `review-anon` (private) deposit's fetch (sandpile-operator, btfno). Expected: it fetches with the server's credentials, or reads not checked with its error.
15. D2 on a card. Expected: a tag word, which the brief does not dictate.

## 7. ADRs

1. `ls docs/adr; echo "exit=$?"` printed `ls: docs/adr: No such file or directory` and `exit=1`. The folder does not exist, as brief line 5 says.

## 8. Dictated text

1. `grep -n "deposited, 3 files behind\|reproduced, older than the deposit\|reproduced, no commit" O206.md` finds line 58.
   - ASCII and plain: holds.
   - "3 files" needs the catalog's plural form (one/other, as `audit.msg_provisional` has), or a count of 1 reads "1 files behind". The brief says "with the count filled in" and names no plural.
2. `grep -n "Check deposits" O206.md` finds lines 52, 79 and 137: holds.
3. `grep -n '`check`' O206.md` finds line 137 (the route action): holds.
4. `grep -n "a full or a short hash" O206.md` finds line 35, the help of `reproduced.commit`: holds (plain, ASCII, no 'not X but Y').
5. `grep -n "deposit_freshness" O206.md` finds lines 60 and 83.
   - The key name holds.
   - "absent or `true` is on" breaks `agents/spec.md:55` ("the default lives in the config file") unless `config/defaults/behavior.yml` gets `deposit_freshness: true`, and that file is not in the write list.
6. `grep -n "deposit-checks.json" O206.md` finds line 136: holds. It is a named user-visible shape under `agents/spec.md:18`.
7. `LC_ALL=C grep -n '[^ -~]' O206.md` printed nothing, so the brief is ASCII.

## Declined to judge

- The brief's timings of 0.37, 1.16, 0.90, 0.55 and 0.48 s. I reran only bttn-incident-af.
- The brief's exact criterion for the 16 commits ("file for file"). I checked a subset criterion by blob.
- Whether the five shipped projects with no matching commit fail only because a project folder moved. My probe found no hub commit by the current path for dongho and btfno, and none matched by the folder's old path.
- Whether a new `deposit_freshness` row is required in G125's table. It depends on whether a new part counts as a new input outcome.

## Usage

- af71395c4a0718a1f, claude-opus-5-5, 189,170 tokens, 65 tool uses, 8m 43s.

## Closed

Each finding closed by a change to the brief `agents/briefs/O206.md`, before the preparation commit:

- Names 1 (`zenodo-copy.ts` calls `stageTree`): "What is on the tree" names the calls; "What else must hold" 6 keeps the signature; `zenodo-copy.ts` listed only for a moved ignore helper.
- Names 2 (`hub-keys.ts` hub list): point 7; path added.
- Names 3 (`config/defaults/behavior.yml` audit defaults): point 7, default `true` there with its comments reworded; path added. Dictated text 5 closed by the same.
- Names 4 (`normalise.ts`) and Question A (a YAML number read as empty): point 1; path added.
- Names 5 (`forms/schema.ts`): point 1; path added.
- Names 6 (`audit-fixture.ts`): path added.
- Names 7 and 8 (sentences made false by E): named under "What is on the tree" and rewritten by point 13.
- Names 9 (`dated` help at `config/options/catalogs/vocab.yml:325`) and 10 (`docs/templates.md:385-420`): point 13.
- Names 11 (Axel's pages): named under "What is on the tree" for the report's Doc text.
- Names 12 (`gaps` callers): no change; the name stays.
- Names 13 (file sizes): named under "What is on the tree"; point 14.
- Step line 9 (the Check): the look on landing runs over a copy of the hub with the 16 commits written, as the plan's line says; the report's before and after names it.
- Premises 1 to 4: the count noted as live; `writeIgnore` at 88-111 with its doc comment at 81-87; `projects.ts:251-279`; `CardFacts.svelte` Code tag 150-154 and Reproduced tag 155-159.
- Cases 1 (real mirror and real hub): point 15, the cases run on copies; the two cases reworded.
- Cases 2 (fixture never fetched): the case now fetches; a never-fetched case added with its verdict.
- Cases 3 (G156 rows): the D case lists every G156 state, each with its verdict, the never-fetched and failed rows included.
- Cases 4 (G125's table): `tests/routes/docs/audit.test.ts` listed for a row of `deposit_freshness` of the wrong shape.
- Question 2 and 3 (mirror HEAD against `origin/main`): a case with an unpushed commit added.
- Question 4 and 5 and Implied inputs 3 to 6 (method differs from `stageTree`): point 5, the computed tree equal to `stageTree`'s on the global ignore, a negation, a nested `.git` and a relative symlink, each a G155 row; `stageTree` keeps a relative symlink as written (decision 8).
- Question 10 and Implied inputs 7, 8 and 10: points 1 and 2.
- Question D and Implied input 9: point 3.
- Question 15 and Implied input 12: point 8.
- Question 16: point 7.
- Implied input 1: point 4.
- Implied input 2: decision 7, never fetched reads not checked until the first Check deposits fetches.
- Implied input 11: point 11.
- Implied input 13: point 9.
- Implied input 14: point 10.
- Implied input 15 and Dictated text 1: point 12 and decision 6, the plural form and the tag of a commit not in the deposit.
