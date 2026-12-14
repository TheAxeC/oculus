# O219 builder hand-back, round 2: item 10's ruling clashes with the layer rule

NOT done: item 10 (the `/` key) is not built, and the final checks have not run. Ruling 2 of `agents/briefs/O219-cases.md` puts the event's and the attribute's names "as a constant beside `focusSearch` and read by the view", but `focusSearch` is in `src/lib/shell/keys/key-dom.ts` and the views row of `tests/checks/tree/layer-rows.ts:297-307` allows `ui/**`, `state/**`, `views/shared/**` and five data modules, no `shell/` module, so a view that imports key-dom fails `tests/checks/tree/boundaries.test.ts` (spec: "`views/` imports no shell"). Items 1 to 9, 11 and 12 are built under ruling 1; `npm run check` on them prints `COMPLETED 4788 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.

Options for the ruling: (a) the two constants in a new ui module beside the search box that owns `data-search` (`src/lib/ui/controls/text/search-reveal.ts`, a folder of 4 items), imported by key-dom and by the view; recommended, a judgment: both layers may import `ui/**`, and the search box's DOM contract stays in one folder. (b) The constants in key-dom.ts and `shell/keys/key-dom` added to the views row of `layer-rows.ts`: the lazy option, it widens the layer table the spec forbids breaking. (c) The constants in a module under `state/workbench/navigation/`, which both rows allow: a DOM contract placed in client state.

The section below is the first hand-back, kept for the record.

# O219 builder hand-back, round 1: stopped before any change, one case the brief's rule gets wrong

The first run found one case whose stated result disagrees with item 3's rule; ruled in `agents/briefs/O219-cases.md` (option a).

## Open items of the state file, verbatim

- Open item 869 (2026-12-14, step O216, its brief check): the screen list of the Sessions view and the Terminal panel after step O216, for your yes before the step is prepared. Sessions view, top to bottom: the toolbar and the workspace groups of sessions as now; then the Terminals group, its rows being every terminal oculus runs that is no task (a shell, a shell opened in the website's folder, a Claude or Codex session, an app's own terminal), its head count counting those rows only; a task terminal (a LaTeX build, clean or citation check, a project command, Write the website, an app's task, a scheduled command) is never a row there; with only tasks running the group is not drawn. Terminal panel: its tabs and its tab list on the right as now, a task's tab included while it runs; after the task ends, its tab stays and shows the task's last output, with its exit status, until you close it; run again (a save, Rerun, Restart, Write the website again), the same tab shows the new run; after an app restart an ended task's tab is gone. Model: VS Code's terminal panel, where a task's terminal is a tab of the panel and its list, and a task closed is gone. (a) Yes, as listed. (b) As listed, but an ended task's tab also survives an app restart with its last output; pros: the output of a build that ended just before a restart can still be read; cons: against the ruling's "nothing of it is restored after a restart". Recommended (a), a judgment: it is ruling 861 (a) drawn out; (b) is shown only because it is the one other shape that keeps your wish to have tasks off the Terminals list.
- Open item 870 (2026-12-14, step O216, its brief check): a test for the one new thing that can lose work. After step O216 the server ends a tmux session on its own when a task's line ends. A fault there could end a session you work in. The spec keeps a test only as the test of a guarded entry, and a new entry needs your ruling. (a) A new guarded entry: oculus ends a tmux session only when it is a session oculus started with the task mark and its line has ended; it ends no other session, never a session started again under the same id after the end was seen, and never a session another oculus server started; its tests run tmux on a private socket. Pros: the one change that could end a session you work in is held by a test that runs on every check. Cons: one more test file to keep. (b) No new entry; the rewritten rows of G35, G140 and G46 cover what they cover. Cons: nothing tests that a shell or an agent session is never ended. Recommended (a); (b) is the lazy option.
- Open item 871 (2026-12-14, step O216, its brief check): which oculus server ends a task when two run on one machine (the app on 8790 and the server on 8787 share the default tmux server). (a) The server that started the task ends it: the task's mark names its server, another server lists the ended task as tmux holds it and never ends it, and once the starting server has read and ended it, it leaves the other server's list and that server's tab closes. Pros: no server takes another's output or ends another's session. Cons: a task started by a server that is no longer running stays in tmux until that server runs again. (b) The first server to see the end reads and ends it. Cons: a build you watch in one window can vanish from it because the other server ended it. Recommended (a), a judgment; (b) is the lazy option.

## The case the brief's rule gets wrong

Case: "a saved value no deposit offers: no dot" (Cases, the sixth bullet).

Rule: item 3, "the dot while any control of the bar narrows the list, by what the bar itself reads as set: ... any included or excluded value the bar applies. A saved value the bar drops or does not apply sets no dot", with Decision 2, "so the dot and the opened bar always agree".

Premise behind the case, in "What is on the tree": `boardFilter` "reads the saved state through `parseBoardState`, which drops values no project offers". That holds for two facets only. `readPicks` (`src/lib/state/boards/board/state.ts:246-265`) filters a saved value against what is offered only for `compute` (`facet === 'compute' && offered !== undefined`, line 257) and for `slice` (line 259); every other facet keeps the saved value as it was read (`: read`, line 261). `filterGroups` then lists such a value in its group at count 0 (`filter-menu.ts:229-232`, "an included or excluded value no project holds listed at 0"), and `appliedFilters` applies it, so an included value no deposit holds empties the list.

Result under the rule, from the case-run below: a saved `tier` value no deposit offers is kept (`filters={"tier":["nosuchtier"]}`), drawn picked in its group (`groupPicks=["tier:nosuchtier:in"]`) and applied (`shown=0/3`). Item 3's rule gives the dot for it; the case says no dot. A saved `compute` value or `slice` no deposit offers is dropped (`filters={}`, `shown=3/3`), and there the rule gives no dot, as the case says.

The two readings for the orchestrator to rule on:
- (a) The case means a value the bar drops (a compute value or a slice no deposit holds): no dot; a saved value of any other facet no deposit holds is applied, drawn at 0 and narrows, so it sets the dot. This keeps item 3 and Decision 2 (the dot agrees with the opened bar, which draws that value picked at 0). Recommended, a judgment: it is item 3 as written, and the dot is the only sign of a hidden filter that empties the list.
- (b) No saved value no deposit holds sets the dot, of any facet. Then the dot and the opened bar disagree (the bar draws the value picked at 0 and the list narrowed while the button shows no dot), against Decision 2 and against ruling 868's sentence, which tells the reader to press Toggle Filters and clear the filters exactly when a hidden filter empties the list.

## The cases' first run, on the unchanged tree

The case-run program, run with `npx vitest run --config .agents/scratch/o219-caserun/case.config.mts --reporter=verbose` from the worktree's root (TMPDIR unset).

`case.config.mts`:

```ts
// Case-run config of step O219: the repository's config with one file and no assertion required.
import { defineConfig } from 'vitest/config';
import base from '../../../vite.config.ts';

export default defineConfig((env) => {
    const resolved = base(env) as Record<string, unknown> & { test: Record<string, unknown> };
    return {
        ...resolved,
        test: {
            ...resolved.test,
            projects: undefined,
            environment: 'node',
            include: ['.agents/scratch/o219-caserun/cases.test.ts'],
            expect: { requireAssertions: false }
        }
    };
});
```

`cases.test.ts` (rows abridged to their inputs; the file is in the scratch folder for a rerun): it builds board items with `boardItems(snapshotOf([project('c1'), project('c2'), project('c8')]), mapPreset(CONFIG))` from `tests/state/boards/board/board-fixture.ts` (c1 and c8 the user's, c2 not; `OWN` is c1 alone), calls `boardFilter(items, PRESET, named, hubs, { mine: false, ...saved }, 30)` as `deposit-show.svelte.ts:97-98` does, and prints the held state, whether Mine only is applied (`filter.mine && held.mine`), the picked choices of `filter.groups`, the rows shown, and `filterSet(filter)` where it exists; then `depositsViewOf(state)` for five tab states.

Output as printed:

```
stdout | .agents/scratch/o219-caserun/cases.test.ts > prints the set value of each case
CASE nothing saved: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE search "deep": search="deep" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE search cleared: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE search of spaces: search="   " stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE stale on: search="" stale=true dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE deadline on: search="" stale=false dated=true waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE waiting on: search="" stale=false dated=false waiting=true mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE Mine only on, offered: search="" stale=false dated=false waiting=false mine=true mineApplied=true filters={} excluded={} groupPicks=[] shown=2/3 filterSet=absent
CASE Mine only on, not offered (all mine): search="" stale=false dated=false waiting=false mine=true mineApplied=false filters={} excluded={} groupPicks=[] shown=1/1 filterSet=absent
CASE Mine only on, not offered (no user): search="" stale=false dated=false waiting=false mine=true mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE one tier value included: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"tier":["research"]} excluded={} groupPicks=["tier:research:in"] shown=3/3 filterSet=absent
CASE one tier value excluded: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={"tier":["research"]} groupPicks=["tier:research:out"] shown=0/3 filterSet=absent
CASE a compute value no deposit offers: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE a slice no deposit holds: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE a tier value no deposit offers: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"tier":["nosuchtier"]} excluded={} groupPicks=["tier:nosuchtier:in"] shown=0/3 filterSet=absent
CASE a role value, its group not drawn (no user): search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"role":["lead"]} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE a role value, its group drawn: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"role":["lead"]} excluded={} groupPicks=["role:lead:in"] shown=1/3 filterSet=absent
CASE a hub value, its group not drawn (one hub): search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"hub":["lab"]} excluded={} groupPicks=[] shown=3/3 filterSet=absent

stdout | .agents/scratch/o219-caserun/cases.test.ts > prints the saved field of each tab state
CASE no filtersShown field: filtersShown=absent
CASE filtersShown true: filtersShown=absent
CASE filtersShown false: filtersShown=absent
CASE filtersShown not a boolean: filtersShown=absent
CASE state not a map: filtersShown=absent

 Test Files  1 passed (1)
      Tests  2 passed (2)
```

Each case of "Cases" on the unchanged tree:

| Case | Checked by | First run |
| --- | --- | --- |
| A new Deposits tab on every deposit | reading `Deposits.svelte` | Toolbar is New Deposit... (349-364), Fetch All (365-373), Show (374-385), then `ViewTools` (386-394); no Toggle Filters (`grep -rn "toggle_filters\|filters_set\|none_shown_hidden\|filtersShown" src config/text --exclude=local.yml` prints nothing, exit 1); the bar is drawn always: `bar={view.project === '' ? filter : scope}` (line 398). |
| Toggle Filters pressed | reading | No such button on the tree; the bar's two lines always show. |
| A search typed, then Toggle Filters pressed again | reading and case-run | No button and no mark: `ToolButtonProps` has no mark field (`tool-button.ts:17-167`; `grep -n "mark"` there hits only comments). The search narrows: `search "deep"` gives `shown=0/3`. |
| The search cleared; a search of spaces only | case-run | `search cleared`: `search=""`, `shown=3/3`; `search of spaces`: `search="   "`, `shown=3/3` (narrows nothing, `state.ts:161` trims). `filterSet=absent`. |
| Stale, deadline, waiting alone; Mine only where offered; one value included; one excluded | case-run | `stale=true` 0/3, `dated=true` 0/3, `waiting=true` 0/3, `mineApplied=true` 2/3, `tier:research:in`, `tier:research:out` 0/3; `filterSet=absent`. |
| Mine only where not offered; a saved value no deposit offers; a role value while its group is not drawn | case-run | Mine only: `mineApplied=false` both ways. Role: `filters={"role":["lead"]}` held, `groupPicks=[]`, `shown=3/3`. A saved value no deposit offers: compute and slice dropped (`filters={}`); a tier value kept, drawn at 0 and applied (`shown=0/3`): the case handed back above. Hub while its group is not drawn: `groupPicks=[]`, 3/3. |
| A reload with the bar shown; hidden | case-run | No `filtersShown` field: `depositsViewOf` gives `filtersShown=absent` for every state. |
| A tab state with no `filtersShown` field | case-run | `filtersShown=absent`; the bar shows. |
| A tab limited to one project; List every deposit pressed | reading | New Deposit... and Show are drawn only while `view.project === ''` (lines 349, 374); the `scope` bar for a limited tab (398, snippet 325-334); List All Deposits runs `patch({ project: '' })` (331), after which the filter bar shows. |
| A narrow pane, Toggle Filters in the strip's `...` | reading | `pressForm` (`tool-button.ts:170-185`) gives label, title, glyph, picture, checked, active, disabled, turning and no mark; `pressItem` (`strip-list.ts:36-48`) the same; `MenuList.svelte`'s `face` (74-126) draws no mark. |
| `/` with the bar hidden; shown; on the Projects board | reading | `focusSearch` (`key-dom.ts:40-46`) focuses and selects the shown view's `input[data-search]`, else answers false; the Deposits bar is always drawn, its search a `Search` (`FilterBar.svelte:164`, `data-search` at `ui/controls/text/Search.svelte:75`), so `/` puts the cursor in it. |
| No deposit left, bar hidden; shown | reading | Line 414 `t('deposits.none_shown')`, `deposits.yml:33` "... or clear the filter bar."; no hidden form exists. |
| Every other tool button and menu item | reading | No mark prop or field exists. |

Nothing is still running: the one vitest run ended (output above).
