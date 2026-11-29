# O197 landing

Position: the migration plan, step O197, the statuses of a code deposit and of a reproduction are words of the vocabulary, and a filter group that keeps every project is not drawn, landed (499 of the plan's 543 step lines ticked). Next: the app rebuilt from main and copied over `~/Applications/oculus.app`, with the saved Reproduced pick in `~/.oculus/views.json` rewritten while the app is closed. No step is in flight.

## Open items

- Open item 796: two doc lines O197's repair round wrote that no ruling of Axel's names, taken out at landing, since `agents/spec.md` lets a step write `docs/HELP.md` and `docs/data-map.md` only for a line Axel ruled. The text: in `docs/HELP.md`'s Project boards section, after the bullet "Within a group a project is kept...", the bullet "A filter group whose one value every project of the bar holds, before any filter, is not drawn while none of its values is included or excluded: Role on a board where you lead every project, Tier on a board of one tier. The Present view, the Map and a collection page's Projects section draw their groups by the same rule."; in `docs/data-map.md`'s list of the vocab keys a hub sets, after `tiers:`, the lines `deposit_statuses:` "the statuses of a project's code deposit, with their words and flags (by word)" and `reproduced_statuses:` "the statuses of a project's reproduction, with their words and flags (by word)". (a) Both written as they stand. (b) Neither written; the lazy option. Recommendation (a).
- Open item 797: `docs/data-map.md:64` says the hub's settings file may set "69 keys", the block lists 89, and `HUB_LIST` holds 113, 25 of them not in the block; so at the base. (a) A new step that rewrites the block and its count from `HUB_LIST`. (b) Left as it is; the lazy option. Recommendation (a).
- Open item 798: the Map's start view counts the terminal-stage projects it hides when it decides that a group holds one value, so it can draw a Code group of one row that keeps every card shown. (a) Kept as built. (b) A new step: the Map judges the rule over the projects its start view shows. Recommendation (b).
- Open item 799: `projects/archive/published/2026/dongho-ecg-clustering` is in the archive with a deposit and a dated run; ruling 793's archive part (`legacy`) and its dated-runs part (`status: reproduced`) disagree on it, so its manifest is left as it was. (a) Written as glassbox-decision-pipelines: the deposit kept, `reproduced.status: reproduced`. (b) `legacy` for both. Recommendation (a).

## Agents stopped

The builder a5f047cb9f1e9833a and both reviewers (adbffa1a7d144a8fd, ab6d4cead9164a14d) had ended before the landing; the runner's agent listing (ListAgents) showed no subagent of this session.

## NOT DONE

- The research hub's 92 rewritten manifests are uncommitted; they wait for Axel's word on a hub commit.
- `~/.oculus/views.json`'s one saved Reproduced pick (`["0"]`) is rewritten to `["__none__"]` with the app rebuild, while the app is closed, so the running app does not write its old state over it.
- Open items 796 to 799 wait for Axel.

## What landed

The whole range from base 5f58b51e6 (wip commit e1ec05ef4: the build and repair round 1) with the fixes at landing, 58 paths, 3737 insertions and 3289 deletions, as the booking under O197 in `plan.md` lists.

- The two lists `deposit_statuses` and `reproduced_statuses` in `config/catalogs/vocab.yml`, each word with its label and its flags, merged by word, with their rows in the options catalog and in `hub-keys.ts`.
- Every reader of a status word reads the lists: the card's tags and facts, the card's details, the Code and Reproduced filter groups, the project form, Push, the audit, the manifest schema and the deck facts. `reproduced` holds `status`. A word carrying `unmarked` draws no tag.
- A filter group whose projects all hold one value before any filter is not drawn while nothing of it is picked, on the project boards, the Present view, the Map and a collection page's Projects section.
- The lines of `docs/decks.md`, `docs/data-map.md` and `docs/templates.md` the change made false, rewritten.

Fixes at landing:

- `src/lib/data/shapes/vocab-keys.ts`: head comment rewrapped at 100 columns (review over round 1, Standards 2).
- `docs/HELP.md` and the two key lines of `docs/data-map.md`: the round's additions taken out (review over round 1, Spec 1; open item 796).

What the builder did against `agents/spec.md`: a `git archive` copy in the first build, `git rev-parse` and files in the session scratchpad in round 1. Nothing written there is used.

## Verification

In the gate worktree at main's head eaccf4f8f with the range and the fixes, `npm run diagrams && npm run docs:palette && npm run test:quick`:

```
ok      prettier (1.0 s): All matched files use Prettier code style!
ok      ASCII gate (1.0 s)
ok      svelte-kit sync (2.6 s)
ok      eslint (19.6 s)
ok      svelte-check (534.5 s): 1795950952950 COMPLETED 595 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ok      vitest checks (610.6 s)
FAILED  vitest (680.5 s)
 Test Files  17 failed | 191 passed | 49 skipped (257)
      Tests  36 failed | 3000 passed | 708 skipped (3744)
FAILED  vitest slow (697.5 s)
 Test Files  8 failed | 58 passed (66)
      Tests  26 failed | 601 passed | 318 skipped (945)
```

50 of the failures were 'Test timed out' and one was a file-watch count (`settings-watch.test.ts`), at a load average of 10 to 12 (`uptime`). The 25 failed files, rerun with `npx vitest run --maxWorkers 2`: `Test Files  2 failed | 23 passed (25)` (a timeout in `hub-portfolio.test.ts` and the count in `settings-watch.test.ts`); those two with `tests/routes/git/credentials.test.ts`, rerun with one worker: `Test Files  3 passed (3)`, `Tests  26 passed (26)`. In my judgment no failure comes from the step, since every failed file passes on a rerun of the same tree. `npm run diagrams` and `npm run docs:palette` changed no file beyond the range.

On main, the staged diff equals the gate's: 58 paths, each compared with `cmp`.

## The look

On a scratch server on 8797, built from the gate with `npm run build`, with a scratch HOME. The hub was a copy of the research hub's manifests, READMEs, `.oculus/config.yml`, `.oculus/data` and `self`, with ruling 793's rewrite applied.

- **Personal:** the bar draws Situation and Domain only (no Code, Reproduced, Role or Tier group), and its cards draw no status tag.
- **Archive (29):** More lists Reproduced 'reproduced' 1 and 'legacy (will not be reproduced)' 28, and Code 'deposited' 1 and 'legacy (will not be deposited)' 28. HCCNet-FL's card draws no status tag.
- **Coauthor (13):** More lists Code 'deposited' 1 and 'no deposit (not applicable)' 12, and no Reproduced group.
- **Projects (42):**
  - More lists Reproduced 'reproduced' 10, 'not applicable' 2 and 'not reproduced' 30.
  - It lists Code 'deposited' 12, 'anon' 1, 'pending' 7, 'no deposit (not applicable)' 2 and 'missing code' 20.
  - BTTN's card draws 'deposited' and 'reproduced'.
  - BTTN's details draw REPRODUCED as the run's date and its note.

- **Map (50 of 119 shown):** More lists Reproduced 'reproduced' 13, 'not applicable' 5 and 'not reproduced' 32, and Code 'deposited' 17, 'anon' 1, 'pending' 7, 'no deposit (not applicable)' 5 and 'missing code' 20.
- **Funding (a collection page):** the Projects section's More lists Category, Stage, Form, Role (Lead 40, Supervisor 6, Collaborator 3, Other 0) and Pillar; the rest of the list was not read.
- **Present (the hub's deck with the projects' `present` folders copied in, 91 projects):** the bar draws Form, Situation, Role, Year, Domain, Venue and Waiting on and no Tier group, since the deck takes the research tier alone; More lists Reproduced 'reproduced' 15, 'legacy (will not be reproduced)' 28, 'not applicable' 16 and 'not reproduced' 32, and Code 'deposited' 20, 'anon' 1, 'pending' 7, 'legacy (will not be deposited)' 28, 'no deposit (not applicable)' 15 and 'missing code' 20.
- **Settings, Hub scope, Vocabulary:** the Deposit statuses editor holds deposited (push public, shipped), review-anon 'anon' (push private, shipped), pending, legacy 'legacy (will not be deposited)' (unmarked) and none 'no deposit (not applicable)' (unmarked); the Reproduced statuses editor holds reproduced (dated), legacy 'legacy (will not be reproduced)' (unmarked) and none 'not applicable' (unmarked), as `config/catalogs/vocab.yml` holds them.

The server was stopped, its tmux socket ended, and its tab closed.

## Usage

| Agent | Role | Tokens | Tool uses | Time |
|---|---|---|---|---|
| a5f047cb9f1e9833a | builder, first run | 295442 | 93 | 678 s |
| a5f047cb9f1e9833a | builder, round 0 build | 112491 | 288 | 2037 s |
| a5f047cb9f1e9833a | builder, round 1 | 240451 | 88 | 795 s |
| a36a3714feb658303 | brief check | 183829 | 59 | 500 s |
| adbffa1a7d144a8fd | reviewer | 292752 | 93 | 862 s |
| ab6d4cead9164a14d | reviewer over round 1 | 242081 | 61 | 709 s |

All on claude-opus-5-5. The builder's first report did not pass its bar: the review found Spec 1 and 2, Proof 1 and 2, Standards 1 to 3 and Behaviour 1 to 3, all ruled in repair round 1. There were two fixes at landing.

## Next

- The app is rebuilt from main and copied over `~/Applications/oculus.app`.
- While the app is closed, the saved Reproduced pick in `~/.oculus/views.json` is rewritten.
- Open items 796 to 799 and the hub commit wait for Axel.

## Fixes at landing on Axel's rulings

Open items 796 to 799 were ruled after the landing commit 1e87304fd: 796 (a), 797 (a) at landing, 798 (b) at landing, 799 withdrawn. Carried out on main in the next commit:

- `docs/HELP.md`: the filter-rule bullet of 796.
- `docs/data-map.md`: the key block lists every key of `HUB_LIST` and says 153 keys (797), the two vocab key lines of 796 among them.
- `src/lib/state/boards/structure/map-bar.ts`: `shownBefore`, the Map's groups other than Stage judged over the projects its start view shows (798).
- `.oculus/project.yml`: oculus's own manifest, on the Software board, gets `none` for both fields by ruling 793 (4).
- dongho-ecg-clustering (Supervision board) keeps `deposited` and gets `reproduced.status: reproduced`; the seven other workspace folders' manifests get `none` for both fields. Both uncommitted in their repositories.

Checks: prettier and eslint pass; vitest over the five related files `Test Files  5 passed (5)`; history.test.ts passes with a 60 s run timeout and exceeds its 5 s limit (6.9 s). Look: with every project the Map shows at `pending` it draws no Code group; with Stage 'published' included it draws Code with 'deposited' 3, 'legacy (will not be deposited)' 17 and 'no deposit (not applicable)' 10.

## After the landing

- Ruling 793 is removed (19dc0c2ff); ruling 800 judges each project's deposit and reproduction status from its own facts, never by board, folder or tier.
- The research hub's 94 manifests are committed (ffed2d4ef), and the oculus manifests of ordo, cathedra, game-engine, scotoma, officium, youtube-downloader, theaxec.github.io and oculus are committed in their repositories.
- `~/Applications/oculus.app` is the build of 23e182023, verified with `codesign --verify --deep --strict` and `diff -rq` against the build.
