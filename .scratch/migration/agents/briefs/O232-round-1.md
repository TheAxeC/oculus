# O232, repair round 1

Rules file: `.scratch/migration/agents/spec.md`. The brief `agents/briefs/O232.md` stands; this round changes what follows and widens the paths. Findings are those of `agents/reviews/O232-refuter.md`, which is in this worktree's ledger beside this file. A shortcut is a finding: each item below is built as written, or handed back with the run or the reference that proves it cannot be.

## Rulings on the review

1. **Spec 1, Behaviour 1 and 2, Proof 1: the owner of a finding with no record.** Rulings 964 Q3 (a) and 968 Q1 (a) decide the order, over the brief's item 1 where they differ. In `findingOwner` (`owner.ts`): a finding whose file is the open workspace file belongs to "Workspace", wherever that file lies, before any folder is tried; then the innermost workspace folder holding the file owns it, whether that folder is a hub or not (a hub's group by the hub's name, any other folder's group by the folder's name), keeping the rule for Oculus's `config/` and the `~/.oculus` rule as built. Cases, each run with the real layout: the workspace file at `~/workspace/research-hub/.oculus/workspaces/research-hub.yml` inside the hub folder `~/workspace/research-hub`, and the folder `~/workspace/research-hub/side-projects/theaxec.github.io` nested inside that hub:
   - a `missing_dir` finding of the workspace file: group "Workspace";
   - a finding of a file under `side-projects/theaxec.github.io`: group "theaxec.github.io";
   - a finding of the hub's `.oculus/config.yml`: group "research-hub";
   - a finding of oculus's `config/defaults/behavior.yml`: group "Oculus".
   Add these cases to the test of the owner rule.
2. **Spec 2 and Behaviour 4: Apps by the finding's folder, never the key's shape.** The server that raises an app finding carries the folder it is about as a field of the finding (the app's folder, or the refused folder), and `apps.ts` places by that field; `folderOf`'s parse of `apps[...]` is removed. A row of a refused folder is labelled with the folder's name ("ordo", as the case says). A finding about a root's apps folder itself (`folder_outside`, `repeated`) is no app candidate and draws no "not an app" row: it shows on the root's own line in Apps if the view has one, and in Focus.
3. **Standards 1: identity, not words.** The Present tile's muted check and the collection-missing line match a finding by its signature (or its scope and kind), never by its message text (`src/lib/views/academic/present/arrange/Tile.svelte:118`, `src/lib/state/system/findings/places.ts:19-23`).
4. **Behaviour 3: the tile's mute control.** Ruling 943 (a) puts the mute control on every finding row. The slide-too-tall line on a Present tile draws its MuteFinding, placed outside the tile's own button so the two presses stay apart.
5. **Behaviour 5: a user file's finding no Settings row covers.** It is drawn in Settings under that file's line in the scope's group (the file box once O234 lands, the file's line until then), so Settings never shows a file with a finding as clean.
6. **Standards 3: visible parts nobody ruled.** Remove them, so the step draws only what the rulings name: the hover's heading line "Findings of this record:" (`finding.card_count_tip`, `FindingsMark.svelte:18-19`), the `warn` glyph beside the "Findings" headings of `FindingsSection` and `FocusFindings`, and the amber of a Focus row's message (`FindingsGroup.svelte:160`), which takes the red every other finding line uses.
7. **Behaviour 7: a logged-out account during its tick.** An account last published `logged_out` stays `logged_out` while its tick reads the screen, and turns to `refreshing` only once the screen shows it logged in and `/usage` is sent. Case: backup and uhasselt logged out, backup mid-tick: the bar reads "logged out" with both named in the hover. Add the case to `tests/server/machine/usage/logged-out.test.ts`.
8. **Spec 3.** The paths outside the list (`config/options/behavior.yml:975`, `docs/palette.md`, the move of `key-choice.ts`) are accepted; the move is merged with O234 at landing. No change.
9. **Behaviour 6.** The removed Findings view's per-row Write the website button goes with the view; the Career toolbar keeps the action. State it in the report's before/after lines as that (the button was on the Findings view's audit row, not on Career). No code change.
10. **First runs.** Run every test this round adds or changes against the unchanged tree, the base copy `.agents/worktrees/migration-O232-base/` (link the worktree's `node_modules` into it for the run and remove the link after), and quote the failing line of each, or the line that shows it cannot load there. Nothing in the tree is changed for it. No breakage testing of any kind.
11. **The report.** Rewrite `agents/reviews/O232-report.md` whole: item 1's DONE row with the real-layout cases and their output; the case program's source quoted whole with its output; the before/after lines of this round's visible changes (items 1, 2, 4, 5, 6 and 7) and of Behaviour 6.

## Paths this round writes

The brief's paths, and:
- `src/lib/state/system/findings/owner.ts` and its test
- `src/lib/state/system/findings/apps.ts`, the server module that raises the app findings (`scan.ts` and the finding's shape it uses), and their tests
- `src/lib/views/academic/present/arrange/Tile.svelte`, `src/lib/state/system/findings/places.ts`
- `src/lib/state/system/config/view/findings.ts` and the Settings view files that draw a file's line
- `src/lib/views/shared/card/record/findings/FindingsMark.svelte`, `FindingsSection.svelte`, `src/lib/views/boards/focus/findings/FocusFindings.svelte`, `FindingsGroup.svelte`, and their catalog words
- `src/lib/server/machine/usage/refresh.ts`, `tests/server/machine/usage/logged-out.test.ts`
- `.scratch/migration/agents/reviews/O232-report.md`

## Verify before you report

From the worktree, under `nice -n 10`, after the last change: the checks of the brief's "Verify before you report" over every file the step changes, `npm run check`, the unused-exports compare against `../migration-O232-base/unused-exports.txt`, `sh utils/tree/folder-check.sh`, `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2`, the guarded and usage test files, and the test files that import a changed module with `--maxWorkers 2`. Never `npm run test:quick`; the plan's whole verify list runs once, at landing on main. No process of this worktree is left running when you report.
