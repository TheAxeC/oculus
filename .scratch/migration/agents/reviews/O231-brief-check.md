## Report: brief check of O231

The brief has six problems to fix before dispatch:

1. **Wrong premises.**
   - The command center's Calls window does not govern a conference call that has an exact date, so C3 is wrong as written.
   - The Usage colour rule is stated wrongly in the brief.
   - The guarded.md grep does not "find none".
2. **Screen-list parts the brief does not cover.** What becomes of these is not stated:
   - the rows of Needs attention that no view hands over (manifests behind their docs, projects no lane shows);
   - the fold of email threads under the inbox line;
   - the Focus filter's effect on the venue line.
3. **Conflicts between the shared `FilterBar` and the screen list.**
   - The button words "Tier: research, software" cannot be produced by the boards' button-word rule.
   - `FilterBar` requires an exclude press, and the Focus checklists have none.
   - `FilterBar` has no Clear all.
4. **Visible parts Axel has not approved.** The brief decides the window choice lists, the group order and a usage pill colour that goes past the screen list's "warning colour". spec.md:61-62 says each such part is a question for Axel.
5. **Files outside the write list that will break or become false.**
6. **Missing cases.** There is no case for Deposits lines, Clear all, an older saved Focus tab, or the group fold. C7 can pass on the unchanged tree.

Details follow.

### Names

Commands run in `~/workspace/oculus` at 77c6001be. `src` matches HEAD; the only uncommitted changes are under `.scratch`.

**`FocusFilter` type and `focusFilter`/`withFocusFilter`**
- Command: `grep -rn "FocusFilter\|focusFilter\|withFocusFilter" src tests config docs utils README.md --exclude=local.yml`
- Hits outside the write list:
  - `tests/state/boards/board/board-new-project.test.ts:40` imports `type FocusFilter`.
  - `tests/state/boards/board/board-new-project.test.ts:228` has `const EVERY: FocusFilter = { mine: false, roles: [], tiers: [], pillars: [], hubs: [] };`, and lines 336 and 346 call `focusPage(..., filter, scope)`.
  - Effect: **breaks** `npm run check` if the windows are added to `FocusFilter` as required fields, or if `focusPage`'s signature changes. Tests are type-checked: `.svelte-kit/tsconfig.json:43-45` includes `../tests/**/*.ts`.
- Other readers of filter.ts outside the write list:
  - `src/lib/views/boards/projects/Projects.svelte:139,173,185` (`awaitingTabOf`, `awaitingTake`). The awaiting board carries "the Focus filter in force at the press". It breaks if those signatures or `FocusFilter` change. If the windows join `FocusFilter`, they travel into the awaiting board's tab state, and the brief does not say whether they should.
  - `src/lib/state/boards/board/presets.ts:609` is a comment naming `awaitingTake`; it stays true.

**`FocusFilter.svelte` and its catalog keys**
- `src/lib/views/boards/focus/Focus.svelte:28,39,63,291` is in the write list.
- These catalog keys are read only by `FocusFilter.svelte` (`grep -rln "'<key>'" src tests` gives only that file for each):
  - `focus.filter`, `focus.filter_check_glyph`, `focus.filter_glyph`, `focus.filter_hub`, `focus.filter_pillar`, `focus.filter_tier`, `focus.filter_tip`, `focus.mine_all`
- They sit at `config/text/views/boards/focus.yml:95-102,113`, which is in the write list. They must be removed or reused, or `tests/checks/source/keys.test.ts` refuses them as orphans. `focus.filter_pillar_in` (filter.ts:141) stays.

**`attention` of feeds.ts**
- Hits: `CommandCenter.svelte:87` and head comments at `CommandCenter.svelte:8-9` and `feeds.ts:1-2,52-61`, all in the write list.
- `grep -rn "attention(" tests` prints nothing. No hit in docs.

**`focus.deadline_horizon_days`, `focus.leads_horizon_days`, `focus.conf_horizon_months`**
- Command: `grep -rn "deadline_horizon_days\|leads_horizon_days\|conf_horizon_months" src tests config docs utils README.md --exclude=local.yml`
- It gives ticker.ts:189,202,203,365, config/options/behavior.yml:595,600,605, config/defaults/behavior.yml:114-116 and docs/HELP.md:104.
- Sentences outside the write list that the removal makes false: `grep -rn -i "horizons" config src tests docs --exclude=local.yml` gives
  - `src/lib/data/helpers/guards.ts:76` ("the Focus board's horizons");
  - `src/lib/data/sources/config/sections/focus.ts:4` ("a horizon that is no number");
  - `tests/checks/tree/layer-rows.ts:137` ("read the horizons");
  - `config/text/views/system/workbench.yml:15` ("the Focus horizons").
- Inside the write list, these also become false: `config/defaults/behavior.yml:3` ("how far ahead each kind of date is shown"), `:105` ("its horizons") and `:112` ("Look-ahead windows ...").
- After the removal, the section "Thresholds and horizons" holds `venue_conc_warn`, `venue_card_warn` and `linkedin_cadence_days`, none of them a horizon (`grep -n "section: Thresholds and horizons" -B2 config/options/behavior.yml`). The screen list keeps the name, so this is noted only.

**`FilterBar`**
- `grep -rln FilterBar ...` gives BoardBar.svelte, Collection.svelte:69,382, Map.svelte:46,225, map-bar.ts:2, collection/bar.ts:2 and SliceLine.svelte.
- None breaks if the new props are optional. The head comments of FilterBar.svelte:2-4 and PickMenu.svelte:2-4 list their callers and become false once Focus is one; both files are in the write list.

**`PickMenu`**
- Hits: Map.svelte:47,220 (the Show button, no `onexclude`), SliceLine.svelte (not in the write list) and Unseen.svelte:5 (comment, stays true).

**`BadgeClient`**
- Only in `registry.ts`. Tests that import registry.ts (`tests/shell/rail/rail-fixture.ts`, `tests/views/system/workbench/app-badges.test.ts`, `tests/state/workbench/navigation/registry-glyphs.test.ts`) build no `BadgeClient` literal, so an optional hook breaks none of them.

**`grp_attention_*`**
- Hits: `CommandCenterView.svelte:199-200` and `config/text/views/boards/focus.yml:42-43`, both in the write list.

**Further breakage risks outside the write list**
- `tests/checks/source/keys.test.ts:290-304` pins documented computed lookups to these files and start strings:
  - `lib/state/boards/ticker.ts` with `lookup(glyphWord)`;
  - `lib/views/boards/focus/CommandCenter.svelte` with `t(key)` and `t(one.category.label ??`.
  
  Moving those lines out of CommandCenter.svelte while splitting or moving the inbox, LinkedIn or venue words breaks keys.test.ts, which is not in the write list.
- `tests/views/boards/focus/rows.test.ts` imports ticker.ts. It is G13's test, at guarded.md:275, and the brief's `grep -rl` rule will pick it up.

### The step line

Plan line O231: "the filter bar, the three window settings removed, the picks kept with the Focus tab ... each view hands Focus its attention lines through a hook beside `badge:`, the hand-coded `attention()` removed".

**Step line to What to build**
- filter bar: items 1 and 2.
- settings removed: item 3.
- picks kept with the tab: item 2.
- hook beside `badge:`: item 4.
- `attention()` removed: item 4.
- The usage pill comes from 911 (a)'s text, not the step line: item 5.

**Screen list to What to build**
- Bar 1 and Bar 4: item 1.
- Bar 2, Bar 3 and Bar 5: item 2.
- Needs attention 1 to 7: item 4.
- Heading row 1: item 5.
- Settings 1: item 3.

**Screen-list parts with no concrete requirement**
- Needs attention 2 and 3, "opening the Repositories view at it" and "opening the Deposits view at it": no item says how a view is opened at one repository or deposit mirror.
- Bar 3, "Clear all at the line's end": the boards' Clear all is not on the first line. It sits on line 2 (`SliceLine.svelte:224-233`). Item 1 names only "a single-choice button" as the part FilterBar may lack.
- Needs attention 1, "the group holds the lines each view hands it": today the group also holds the Focus rows "manifests behind their docs" and "projects no lane shows" (`CommandCenterView.svelte:91-98`, `week.behind` and `week.unplaced`), and the inbox line's thread fold (`CommandCenter.svelte:81-113`, `emailsOpen`). No item says what becomes of them.

**What to build with no screen-list item**
- Item 3's "a hub or workspace that still sets one gets the finding" shows in Problems, not on the screen list.
- Item 4's "in the catalogue's order": the screen list says nothing on order.
- Item 5's "coloured by the Usage view's rule": this is green, amber or red. The screen list says only "in the warning colour once that window is near its limit".
- Items 6 and 7 are internal.

**Screen list carried word for word**
- A script compared each of the 14 numbered parts of plan.md's "O231 screen list" with the brief: "parts 14 missing 0".
- The step line and the screen list are not committed at 77c6001be: `git show 77c6001be:.scratch/migration/plan.md | grep -c "O231 screen list"` gives 0, and `git diff --stat` shows +24 lines in plan.md. The brief's "read on main at 77c6001be" holds only for the working copy of plan.md.

**Ruling text for 913**
- At HEAD, open item 913's option (a) reads "the bar's pick is the setting: ... a pick writes it into the hub's config" (`git show 77c6001be:.scratch/migration/orchestrator-state.md`).
- The closed entry in the working copy says "913 (... the three settings removed): ruled ... (a)".
- The session transcript holds a later text of 913 whose (a) is "the three settings are removed". The ruling therefore matches what was shown in chat, but the committed ledger holds the other text.

### Premises

**Hold**
- Line counts: `wc -l` gives Focus 475, CommandCenter 338, CommandCenterView 288, FocusFilter 322, Tasks 230, Band 308, QuickAdd 92, filter.ts 729 and focus.ts 875.
- `grep -n horizon src/lib/state/boards/ticker.ts` gives :202, :203 and :365, and the comment at 189-190.
- `config/defaults/behavior.yml:114-116` and `config/options/behavior.yml:595-609` match the brief.
- The `grep -rln ... src tests config docs` names ticker.ts, the two behavior files and docs/HELP.md.
- The hub grep prints nothing (exit 1).
- `feeds.ts:62` is `export function attention(`, and `CommandCenter.svelte:87` holds the call.
- BadgeClient is at registry.ts:35-73, with its comment from 28.
- `rail-badges.svelte.ts:328` is `repositoriesCount` and `:340` is `depositsCount`.
- `SessionList.svelte:15` and `Calendar.svelte:13-16` are the badge registrations.
- FilterBar's callers are as the brief says.

**Wrong or inexact**
1. HPC pill. `CommandCenter.svelte:30-32` is only the head comment. The pill is drawn at `CommandCenterView.svelte:136-138` inside the `end` snippet. The `end` snippet is handed over only while `pillText() !== '' || hidden > 0` (`CommandCenterView.svelte:188`), so the usage pill needs that condition too.
2. Usage colour. `Usage.svelte:94-99` is:
   ```ts
   if (window.severity === 'critical') return 'red';
   if (window.severity === 'warning') return 'amber';
   if (window.severity === 'normal') return 'green';
   return window.usedPercent >= 90 ? 'red' : window.usedPercent >= 75 ? 'amber' : 'green';
   ```
   The percentage applies only when no severity is set. An 82% window with `severity: 'normal'` is green, and a critical one is red. The brief's "amber when its severity is warning or its usedPercent is 75 or more" is wrong.
3. Guarded grep. `grep -n "ticker\|focus\|feeds.ts\|filter.ts\|rail-badges\|registry.ts" .scratch/migration/agents/guarded.md` prints 16 lines (`grep -c` gives 16), so "finds none of them" is false as written. No entry names the brief's files, but two entries sit next to the step:
   - G116 (guarded.md:420) names `src/lib/state/workbench/rail-badges/rail-badges.ts` (`countRow`), in the same folder as the store the step writes.
   - G13's test list (guarded.md:275) includes `tests/views/boards/focus/rows.test.ts`.
   
   The other hits are `src/lib/server/edit/feeds/feeds.ts` (:77) and `src/lib/server/machine/apps/shell/registry.ts` (:56).
4. Calls window. ticker.ts:392-393 hides a call with an exact date by the deadline window (`if (days < 0 || !inside(days, horizon)) continue;`). The months window applies only to a call with a usual month and no exact date (ticker.ts:402-403). So "Calls" governs month-only calls, and "Deadlines" also governs dated calls, funding deadlines (:299) and every dated collection entry, talks and teaching included (:339).
5. "Any" values. `inside` is `limit !== null && ahead <= limit` (ticker.ts:205-206), so a null limit hides every line. An "any" value modelled as null would empty the command center.

**Folder counts the brief omits**
- Command: `git ls-tree --name-only HEAD <dir>/ | wc -l`.
- `src/lib/state/boards` already holds 10 items, so the focus.ts split must go into `src/lib/state/boards/focus/` (2 items).
- `src/lib/state/workbench/navigation` holds 10, so no new file can go there.
- `src/lib/views/boards/focus` holds 9. With FocusFilter deleted, at most two new parts fit.

**Import order the brief omits**
- `tests/checks/imports/order.ts:62-71` puts `state/client` above `state/workbench`, which is above feeds, life, sessions, system, boards, sources, forms and shared. The check counts type-only imports too (order.ts header).
- So registry.ts cannot import types from `state/client/selectors.svelte.ts` (`repositories`, `gitFor`), and `state/boards` cannot import registry.ts.
- `tests/checks/imports/` is not in the brief's verify list.

### Cases and checks

Every file and folder named in "Verify before you report" exists: `tests/checks/config`, `tests/checks/tree/boundaries.test.ts`, `size.test.ts`, `tests/checks/source/comment-width.test.ts`, `keys.test.ts`, `catalog-file-keys.test.ts`, `utils/unused-exports.sh`, `package.json` "check" and "diagrams". `.agents/worktrees/O231-base`, `migration-O231` and `.agents/scratch` do not exist yet; they are made at dispatch.

Against spec.md:60 and guarded.md:5 ("Views have no entry"), the brief's "no kept test" is consistent. No entry names ticker.ts, filter.ts, focus.ts, state feeds.ts, navigation registry.ts or rail-badges.svelte.ts.

**Inconsistent or weak cases**
- **C3**: "a conference deadline two months ahead hidden, then shown" is wrong for a call with an exact date, which the Deadlines window governs (ticker.ts:393). It must name a call with only a usual month.
- **C7**: it checks a place the step does not change, and it can pass on the unchanged tree. `src/lib/data/shapes/hub-keys.ts` header: "a key outside the list is a finding and is not applied", and `grep -n focus src/lib/data/shapes/hub-keys.ts` shows no `focus.*` key in the hub list. A hub `.oculus/config.yml` that sets `focus.deadline_horizon_days` is therefore already a finding before the step. C7 discriminates only for a workspace file's `settings:`. Whether that yields `findings.unknown_key` (findings.yml:46) for a nested key is not verified.
- **C8**: it covers Repositories, Sessions and Calendar. No case covers Deposits (screen list Needs attention 3) or a repository with only commits not pushed.
- **C10**: "over the snapshot attention() reads today". The LinkedIn badge reads the `feeds` channel first, with the snapshot as fallback (rail-badges.svelte.ts:281-289). A hook that reads its badge's store can give a different day count from today's line when the two disagree. C10 does not cover the inbox line's thread fold.
- **C11**: it does not set `severity`. It passes with the rule above while the screen list's "warning colour" condition is not tested.
- **C12**: it reads the options file only.

**Missing cases**
- Clear all is drawn after a pick and resets every pick, Mine only included or not.
- A fold of a Needs attention group is kept with the tab.
- The groups' order and their counts.

### The question: could each pass without the screen list being reached?

- **C1**: yes. A state function can give the start values with no bar drawn; the look settles it.
- **C2, C4, C5**: yes. Pure ticker and filter runs pass with no window buttons on screen.
- **C3**: yes, and as written it can fail for the wrong reason (see above).
- **C6**: yes. A round trip of the state functions says nothing about a move of the tab.
- **C7**: yes, on a hub config, on the unchanged tree.
- **C8, C9**: yes. The hook functions can return lines while Focus draws no folding groups.
- **C10**: yes. The same words can come back while the thread fold under the email line is lost.
- **C11**: yes. A pure function can return the window and tone while no pill is drawn, and while the pill is green or red.
- **C12**: yes, if the defaults file still holds the keys; C12 reads options only.
- **Step line check**: the plan line has no check of its own, only the look against the screen list.
- **What to build**:
  - Item 1 can pass with the boards' button words ("Tier: not software"), where the screen list shows "Tier: research, software".
  - Item 2 can pass with the deadline windows hiding rows on every new tab while "N hidden" stands and Clear all is not drawn.
  - Item 4 can pass with the behind-docs and no-lane rows silently dropped or left ungrouped.
  - Item 5 can pass with a green pill, where the screen list says the warning colour near the limit.
  - Items 3, 6 and 7 are internal or not on the screen list.

### Implied inputs (expected results proposed where the brief is silent)

1. **Older saved Focus tab with no window picks.** Covered by the brief's Conventions but missing from Cases. It will happen on the first load after landing, since Axel's tab exists. Expected: windows at 90, 21, 1, any, any, and Clear all not drawn.
2. **Two Focus tabs.** Cannot happen: `unique: true` (Focus.svelte:10).
3. **Repository both dirty and with commits not pushed.** Covered by C8.
4. **Deposit mirror that is also a root of the `git` channel, counted twice.** Missing. Whether a mirror folder can be a git root is not verified. The expected result (one line or one per group) is unstated.
5. **Session waiting but archived or hidden.** Missing. Expected: no line, as `sessionInputCount` leaves out `row.hidden` (rail-badges.svelte.ts:256-262).
6. **All-day event today.** Missing. `ahead()` returns true for all-day events (calendar.ts:100-101), so such an event has a line with no "14:00". Its words are unset. A multi-day all-day event counts only on its start day (calendar.ts:91-95).
7. **Usage of several accounts.** Missing. Expected: the fullest window over every account. Whether the pill names the account or the window is unset (see Dictated text).
8. **Hub with no person marked as the user.** Missing. Expected: no Mine only and no Role.
9. **Workspace with one hub.** Missing. Expected: no Hub button.
10. **Deadline window over talks, teaching, funding and dated calls** (ticker.ts:299,339,393). Missing. Expected: all follow "Deadlines".
11. **Default windows hiding rows.** Not stated. Today, rows past 90 days are not counted as hidden. Under the brief, a new tab shows "N hidden" on the command center while Clear all is not drawn. The expected result needs stating.
12. **Behind-docs and no-lane rows of Needs attention.** Missing. Their place is unstated.
13. **Venue load.** Today it is counted over the records the Focus filter keeps (`CommandCenter.svelte:63`, `snapshot` is the kept one). A Venues hook reading the whole portfolio drops that narrowing. Unstated.
14. **Snoozed subtasks** (`asleep`, ticker.ts:500-501) under the task windows. Unstated.
15. **Branch with no upstream and local commits** (`upstream: false`, GitState in model-sessions.ts). The "not pushed" count is undefined there. Unstated.
16. **File in two groups.** The badge counts it twice (rail-badges.svelte.ts:318-321), and "3 changed files" needs a rule.
17. **Apps' source-control counts.** `appSourceCount` is in the badge (:327) but no line is defined for it.
18. **Two lead windows.** The Leads tab count stays at 14 days (`counts.leads.days`, `config/defaults/layout.yml:326`, noted in 909's text) while Focus Leads starts at 21. Unstated.
19. **Mine only's disabled tip.** On FilterBar the tip reads `board.mine_all` "Every project here is yours" (projects.yml:51). Focus's own words are `focus.mine_all` "Everything here is yours" (focus.yml:113).

### ADRs

None.
- `ls docs/adr` gives "No such file or directory".
- `grep -n "adr\|standards\|glossary" .agents/plan.yaml` gives only `standards: [../.scratch/migration/agents/spec.md]`.
- The configuration block has no `adr` key. No ADR is touched.

### Dictated text

Command: `grep -n -F "<text>" .scratch/migration/agents/briefs/O231.md`. Each figure in quotes is fixed by the approved screen list (plan.md "O231 screen list") as an example of the shape.

**Hold** (ASCII, plain, spec.md:21 and :51)
- "Deadlines: 90 days", "Leads: 21 days", "Calls: 1 month", "Overdue tasks: any", "Tasks ahead: any" (:28). They need `one:`/`other:` forms for day and month.
- "3 hidden" (:31). It matches the existing `focus.hidden: '{0} hidden'` (focus.yml:107).
- "Clear all" (:29,53,64). It matches the existing `board.filter_clear: Clear all` (projects.yml:44). The boards draw it as an icon button with that label (`SliceLine.svelte:226-231`).
- "oculus: 3 changed files, 2 commits not pushed" (:35). Needs plural forms for both counts.
- "14:00 Group meeting" (:38). Holds; the all-day case is unset.
- Group words: "Needs attention" (`focus.command.grp_attention_label`) and the view labels.

**Conflict: "Tier: research, software" (:27)**
- The boards' button words are `group_picked: '{0}: {1}'`, `group_both: '{0}, {1}'` with `group_not: 'not {0}'`, and `group_picked_more: '{0} +{1}'` (projects.yml:47-50, `groupWords` in filter-menu.ts:361-374).
- They give "Tier: research +1" or "Tier: research, not software", never "Tier: research, software".
- The screen list says the bar is "drawn as a project board's first line", so the two parts of the screen list disagree.

**Conflict: "Usage 82%" (:43)**
- The same screen-list item says the pill names the fullest usage window, and the example names no window. Which is meant must be settled.

**Choice lists under "Decisions" (:106)**
- The lists are Deadlines 30/60/90/180/365/any, Leads 7/14/21/30/60/any, Calls 1/2/3/6/12 months with no "any", Overdue tasks 7/14/30/90/any and Tasks ahead 7/14/30/90/any.
- They break spec.md:61 ("each visible part Axel has not ruled on is its own question to him before it enters a step line") and :62 ("a part not on it is a finding"). The screen list says only "opening its choices".
- The same rule applies to "the attention groups follow the view catalogue's order" (:108) and to the Usage-rule colour (:109), which adds red and green beyond the screen list's "warning colour".

### Judgments

**(1) Can the shared `FilterBar.svelte` take single-choice window buttons without changing the boards, the collection views and the Map?**

Yes for the buttons themselves, if each addition is an optional prop. But the brief leaves three conflicts open.

- **Single choice.** `PickMenu` stays open on a pick and ticks several values ("so several are picked in one go", PickMenu.svelte:16-17). A single-choice mode that closes on a pick and ticks one value can be an optional prop with no change for the existing callers.
- **Clear all.** FilterBar has none; the boards draw it on line 2. An optional end slot leaves the boards unchanged.
- **Exclude.** `onexclude` is required ("every bar that draws this line excludes", FilterBar.svelte:30-31). The Focus checklists have only tick and untick.
  - Mapping unticked to "excluded" gives the button words "Tier: not software" and minus buttons on every row.
  - Mapping ticked to "included" gives "Tier: research +3" with nothing hidden.
  - Either way the screen-list words are not reached without changing `groupWords`, which the boards also draw.
- **Folding.** Windows drawn as groups fold into More, and More's count adds their picks. Windows drawn in the `toggles` slot never fold, and the line wraps in a narrow pane (`cramped`).

**(2) Can each of the seven views produce its lines from stores the client always holds, without its own view open?**

Yes for all seven. `src/routes/+page.svelte:300-322` subscribes `portfolio`, `config`, `sessions`, `git`, `calendar`, `inbox`, `usage`, `feeds`, `deposits` and `mirrors` at page mount.

| View | Store it reads | Note |
|---|---|---|
| Repositories | `selectors.repositories()` and `gitFor` over the `git` channel (selectors.svelte.ts:749-758). `GitState.ahead` is at model-sessions.ts:620 | |
| Deposits | `entities.mirrors()`, a `GitPayload` (shapes.ts:48) | The Deposits badge reads `entities.deposits()` tag marks (deposit-words.ts:99-109), not the mirrors, so "reading the stores their badges read today" is false here |
| Sessions | `sessionRows(entities.sessions())`, `needsInput` and `!hidden` (rail-badges.svelte.ts:256-262) | |
| Calendar | `CalendarStore.state().events` with `remainingToday`'s rule (calendar.ts:250-255) | |
| Inbox | `InboxStore.actionable()` and `threads()` (inbox.svelte.ts:46-48) | |
| LinkedIn | The `feeds` channel or the snapshot `feeds.linkedin.lastPost`, and `linkedin_cadence_days` | |
| Venues | The snapshot projects and venues, `venue_conc_warn` and `wordsOf` (`venueLoad` of ticker.ts) | |
| Usage pill | `entities.usage()` | |

- The hook's client type cannot be `BadgeClient` as it is: BadgeClient gives counts only.
- registry.ts may import types only from `state/workbench` and below (order.ts:62-71), so it cannot take `state/client` selectors. The per-item rows must come through the rail-badges store, which is in the write list, or through stores below it.
- The brief's Read list omits `state/client/selectors.svelte.ts:735-790`, `state/life/calendar.svelte.ts`, `state/feeds/inbox.svelte.ts`, `state/sessions/folds.ts` and `tests/checks/imports/order.ts`.

**(3) Does removing the three settings from `config/options/behavior.yml` make the Settings view or any check refuse a hub that does not set them?**

No, provided the keys are removed from the options and defaults files together.
- `grep -rn "Thresholds and horizons\|horizon" tests` finds no test naming the three keys.
- The research hub sets none of them (the grep exits 1).
- The remaining `focus.*` readers (`focusNumber` for `venue_conc_warn` and `linkedin_cadence_days`) are untouched.
- A hub `config.yml` that sets one is already a finding (hub-keys.ts header). A workspace `settings:` that sets one should give `findings.unknown_key`; not verified.

**Merges with other steps.** O231's write list shares files with O227 (`Repositories.svelte`, `SessionList.svelte`) and O228 (both behavior.yml files), as found by `awk` over each brief's "Paths this step writes". This is a judgment: O231 touches the registration blocks and the `focus:` keys, and the others touch other regions (O228 the `website.cv_fields` key), so these are simple hand merges. O226 shares only `docs/diagrams/*`.

### Declined to judge

- Whether a deposit mirror folder can be a root of the `git` channel (for implied input 4). Not checked.
- Whether a nested `focus.*` key in a workspace file's `settings:` raises `findings.unknown_key`. Settling it needs a run of the config reader, which C7's first run does.

Usage: agent a9df13ae175594031, claude-opus-5-5, 274249 tokens, 116 tool uses, 1273 s.

## Closed

The brief was rewritten after open item 926 was ruled (Axel's answers 1 (a), 2 (a), one list as now, one usage button per account) and open item 928 ended screen-list approvals; each finding is closed in the brief at main 657758a16:

- Wrong premise, Calls window: "What is on the tree" says what the deadline and months windows each govern (ticker.ts:299, :339, :392-393, :402-403); item 2 keeps it; C3 adds a dated call under Deadlines and C4 names a month-only call.
- Wrong premise, Usage colour: no colour is built; the usage button takes the HPC button's style (926, usage), item 5.
- Wrong premise, guarded grep: the line now quotes the 16 hits and names G13's `rows.test.ts` and G116; existing tests kept passing, named under Verify.
- HPC button place and the `end` snippet condition: "What is on the tree" cites `CommandCenterView.svelte:132-139` and `:188`; item 5 widens the condition.
- "Any" as null: item 2 says "any" is no limit and never the null `inside` reads as hiding everything.
- Folder counts and import order: "What is on the tree" names them; item 4 keeps `registry.ts` free of `state/client` imports; `tests/checks/imports/` is in Verify.
- Rows no view hands (behind docs, no lane), the inbox thread fold, the venue line's filter: item 4 keeps the two Focus rows first as today, the inbox fold, and the venue line counted over the kept records, which the Focus view hands every hook; C13, C14.
- FilterBar conflicts: ruling 926 (2) (a) takes the boards' line as it is, the exclude press and the boards' words included ("Tier: not software"); item 1 moves the Focus filter to the boards' picks; item 2 adds a single-choice group, a group that never folds and an end slot for Clear all as optional props.
- Visible parts not approved (choice lists, group order, colour): the choice lists are ruled (926 (1) (a), Calls with "any"); the order is the two Focus rows then the catalogue's order, listed as a reversible decision and as a before and after line, as ruling 928 sets; no colour.
- Names outside the write list: `board-new-project.test.ts`, `Projects.svelte`, `keys.test.ts:290-304`, `guards.ts:76`, `sections/focus.ts:4`, `layer-rows.ts:137`, `workbench.yml:15` and `filter-menu.ts` are in "Paths this step writes" with what may change; the eight catalog keys only `FocusFilter.svelte` reads are removed (item 1).
- Missing cases: Deposits (C11), commits not pushed only (C11), Clear all (C8), an older saved tab (C2), the order (C14), the fold (C11, C13), a branch with no upstream (C16), a hidden waiting session and an all-day event (C11), several accounts (C15); C7 is now the instance-state round trip with the awaiting board, and the key removal is C10, which reads both files' readers.
- Implied inputs: the default windows' hidden count (item 2, counted only while a window differs from its start), a file in two groups (counted once), a deposit mirror that is a git root (a Deposits line only), apps' counts (no line), the two lead windows (kept separate), snoozed subtasks (left out as today), Mine only's tip (the boards' line as it is): each in item 2, item 4 or "Decisions".
- Ruling text of 913: the closed entry in the committed ledger holds the text Axel ruled; the brief rests on it.
