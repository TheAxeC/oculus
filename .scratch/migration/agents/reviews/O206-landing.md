# O206 landing

Position: the migration plan, step O206, whether a deposit is up to date and whether its reproduction ran the newest version, landed (508 of the plan's 554 step lines ticked). Next: O207, the Deposits view, through `/spec`.

## Open items

- 821 (2026-12-12, O206's landing, the doc text Axel approves, per the ruling "O206 data-map line"). The builder's Doc text (`agents/reviews/O206-report.md`, "Doc text"), lines checked on main: (1) `docs/data-map.md` after line 143 `audit.provisional_mark`, add `audit.deposit_freshness:  # on unless the hub sets false: compare each deposited project's deposit with its code folder and the commit of its dated run`; (2) `docs/data-map.md:414` becomes ``| `reproduced.status`, `reproduced.date`, `reproduced.commit`, `reproduced.note` | whether the whole pipeline was run again from the raw data (`status`, a word of `reproduced_statuses` in vocab.yml), and for a run its date, the deposit commit it was run from and what it needed |``; (3) `docs/HELP.md:150` becomes "The code deposit of one project: a mirror clone of its `code/` folder, its Zenodo record, and whether the deposit holds what the code folder would ship and the commit its reproduction ran."; (4) after `docs/HELP.md:152`, a bullet: "Check deposits fetches every mirror with a remote, then compares what each code folder would ship with `origin/main` and the project's `reproduced.commit` with the deposit; the checks also run at start and after each automatic fetch, and a hub turns them off with `audit: { deposit_freshness: false }`."; (5) `docs/HELP.md:212` becomes "`git.autofetch_minutes` above 0 fetches every repository with a remote and every deposit mirror with a remote once each period, then runs the deposit checks. The default is 0." Options: (a) all five as written, made by the session in one commit; (b) with Axel's changes. Recommendation (a): each line matches what landed (the key's default in `config/defaults/behavior.yml`, the checks' start and auto-fetch runs in `compare/checks.ts`).

## Check of Steps 1

The builder a110af65a5ed2ca49, the brief check af71395c4a0718a1f and the reviewers ae92ed16a3efea7a5 and a499affceef319c61 have finished; the runner's agent listing names none of them.

## NOT DONE

- The two private deposits, btfno (`block-term-neural-operator`) and sandpile-operator, were not fetched on the scratch server: under the scratch HOME git found no credentials ("could not read Username for 'https://github.com': terminal prompts disabled"), and the Deposit view showed them as not checked with the fetch-failed sentence. Their checks were not looked at on real results.
- The hub's 16 `reproduced.commit` lines are written in the research hub's working tree and not committed; that commit needs Axel's word.

## What landed

The whole range from base d3c306a2a (the build and repair round 1), 77 paths, with these fixes at landing:

- From the run over round 1 (`O206-refuter.md`, Closed): Standards-1, the `overWorkTree` comment of `src/lib/server/git/deposit/deposit-git.ts`; Standards-3, the `shippedFreshness` comment of `src/lib/server/content/audit/setting.ts`; Behaviour-1, a log line in `checkOne`'s error handler (`compare/checks.ts`); Proof-1, the test paths of G155 and G156 in `agents/guarded.md`.
- From the look: an empty or non-hash `reproduced.commit` on a mirror never fetched, or whose fetch or comparison failed, gave the reproduction `unchecked` and no finding, so the four empty commits would vanish from the audit whenever a fetch failed. `writtenVerdict` in `src/lib/server/git/deposit/compare/reproduction.ts` now gives the verdicts that need no mirror (no commit, no commit hash), and `checkOne` keeps them on an unread run. The row 'never-fetched-empty' of `tests/server/git/deposit/compare/checks.test.ts` checks it: a never-fetched mirror with an empty commit gives the deposit `never_fetched` and the reproduction `no_commit` with its finding.
- The stray `~/.oculus/deposit-checks.json` a builder test wrote into the real home (`{"checks": {}}`, 19 bytes) removed.

## Verification on main

```
ok      prettier (1.3 s): All matched files use Prettier code style!
ok      ASCII gate (1.3 s)
ok      svelte-kit sync (2.7 s)
ok      eslint (11.9 s)
ok      svelte-check (34.4 s): 1797111694505 COMPLETED 600 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ok      vitest checks (140.3 s): Duration  124.20s (transform 47.35s, setup 0ms, import 133.50s, tests 323.78s, environment 5ms)
ok      vitest (180.9 s): Duration  165.83s (transform 188.20s, setup 0ms, import 366.40s, tests 275.01s, environment 14.39s)
ok      vitest slow (310.1 s): Duration  295.10s (transform 34.01s, setup 0ms, import 232.28s, tests 932.22s, environment 25ms)
test:quick: 312.9 s; every command passed
checks: 1 commands passed
```

Two earlier runs of the list on main failed on tests the step does not touch: the first on five timeouts under a load average of 16 to 18 (`tests/routes/machine/cpp.test.ts`, three of `tests/data/hubs/hub-portfolio.test.ts`, one of `tests/routes/git/credentials.test.ts`), which passed rerun alone (29 passed); the second on `tests/state/sessions/terminal/latex-fast-failure.test.ts` ('expected 2 reads, got 4' at line 65), which passed three times alone. The latter's `waitFor` on an exact count of reads races with the poll under load.

## The look

On a scratch server on port 8797 with a scratch HOME and TMUX_TMPDIR, over a copy of the research hub and copies of the 21 deposit mirrors, after Check deposits:

- Check deposits in the Deposit view's toolbar: pressed, it turned and was disabled while its own press waited, then enabled; the run fetched the mirrors (a `git fetch origin` process seen on the bttr-af-ecg mirror) and wrote the results for 21 projects.
- The Deposit view of conformal-tensor-factors: the Deposit check group "compared 22:30, the mirror last fetched 22:30" and "The deposit differs from what the code folder would ship in 8 files" with M README.md, A hpc/cluster.sh, M hpc/env_build.sh, M hpc/env_stage.sh, M hpc/paths.sh, A hpc/python.sh, M hpc/run_all.sh, M hpc/stage.sh; the Reproduction group "The reproduction ran db0b11a, which holds the deposit as it stands."
- The audit's findings: nine reproductions older than their deposit (glassbox-decision-pipelines, bttn-incident-af, covert-applied, covert-theory, ecg-readable-substrate, hccnet-revision, meseret-cirrhosis, raw-pls, ward-bttr-crosssubject), each with its count and paths; four empty commits (bttd-source-eeg, clinical-hccnet, dongho-ecg-clustering, fed-multicellular-immune) asking for the commit, none asking for a rerun; six reproductions at the deposit's head with no reproduction finding (bt-operator-theory, conformal-tensor-factors, dries-bttr-ecg, ecg-af-stable-score, fed-ecg-annotation-model, fed-ecg-unseen-hospital).
- 14 deposits behind their code folder, where the step's Check expected one (bttr-af-ecg, the deposit of dries-bttr-ecg, 50 files). The other 13 are the hub's uncommitted HPC edits: for conformal-tensor-factors, `git status --short` in the hub lists the same 8 paths (6 modified, `hpc/cluster.sh` and `hpc/python.sh` untracked).
- The card tags: "deposited, 8 files behind" (and 9, 11, 16, 17, 18, 20, 46), "reproduced, older than the deposit", "reproduced, no commit", each with its tooltip ("Code: deposited, 8 files behind. Compared 22:30, the deposit last fetched 22:30").
- The hub with `audit: { deposit_freshness: false }` in its `.oculus/config.yml`: the Findings view's Audit section held 2 findings, none of the deposit or the reproduction; the cards' tags read "deposited" and "reproduced" alone; the results file held no check.
- The states not_held and ambiguous ("reproduced, commit not in the deposit", "reproduced, commit unclear") are on no project of the hub; their rows in `tests/server/git/deposit/compare/checks.test.ts` check them.

Oculus's `config/` unchanged after the look (`git diff --exit-code -- config` exit 0); the real `~/.oculus/deposit-checks.json` absent after it (`ls`).

## Agents

- Builder a110af65a5ed2ca49 (claude-opus-5-5): the build 179,731 tokens, 708 tool uses, 83m 24s; round 1 156,251 tokens, 190 tool uses, 22m 9s.
- Brief check af71395c4a0718a1f (claude-opus-5-5): 189,170 tokens, 65 tool uses, 8m 43s.
- Reviewer ae92ed16a3efea7a5 (claude-opus-5-5): 373,404 tokens, 110 tool uses, 14m 46s.
- Reviewer over round 1 a499affceef319c61 (claude-opus-5-5): 227,094 tokens, 67 tool uses, 11m 33s.

The builder's first report did not pass its bar: repair round 1 was sent with nine items. Fixes at landing: four from the run over round 1, one from the look.

## Next

O207, the Deposits view laid out like the Repositories view, through `/spec`; then O208.
