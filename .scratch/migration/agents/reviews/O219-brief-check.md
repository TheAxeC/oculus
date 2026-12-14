# Brief check of O219 (Deposits filter bar shown and hidden by a Toggle Filters button)

Summary: the brief is not ready to dispatch as written. Three points need a change first:
- `ToolButton.svelte` goes past its size limit, so the step has to split it, but the write list has no path for the split.
- The `node -e` case runs the brief prescribes cannot import either of the modules it names.
- The brief leaves out what the `/` key does while the bar is hidden, how the folded `...` item shows the dot, and which controls count as "set".

Main's head moved from 98fbe0ca7 to c77023455 while I checked. That commit (`git diff --stat 98fbe0ca7 c77023455`) touches only `.scratch/` files: the O218 brief and brief check, the state file and the plan. Every source premise below was read on the tree of the new head. Its source files are clean (`git diff --stat HEAD -- src config docs tests`: empty).

## Names

Commands and their output:
- `grep -rn "DepositsView\b\|depositsViewOf\|depositsViewShape" src tests config docs README.md utils --exclude=local.yml`, with the three write-list files filtered out: no output.
- `grep -rln "DepositsView\|depositsViewOf" . --exclude-dir=node_modules --exclude-dir=.git`: the three write-list source files, plus the ledger files `briefs/O213.md`, `briefs/O214.md`, `briefs/O219.md`, `reviews/O213-brief-check.md` and `reviews/O214-brief-check.md`. The ledger files are history and the change does not make them false.
- `grep -rn "toggle_filters\|filtersShown\|Toggle Filters" src tests config docs README.md utils --exclude=local.yml`: no output.
- `grep -rn "ToolFace" ...` outside `tool-button/`: `src/lib/ui/menu/MenuList.svelte:349: /* A choice's picture takes the glyph's box, as a ToolButton's does (ToolFace.svelte). */`. Still true.
- `ToolButtonProps|from '.*tool-button'` outside the folder: none.
- Tests that name `ToolButton.svelte`:
  - `tests/checks/tree/allow-styling.ts:16,20,32`
  - `tests/checks/tree/boundaries.test.ts:491,508,510`

  All of them are about the `.tool` class. They stay true as long as no view styles the new dot class.
- `grep -n "ToolButton" docs/apps.md`: none. No document lists ToolButton's props.
- `\bmarked\b` in `src/lib`: no ToolButton caller passes a `marked` key. `Editor.svelte:280` and `gutter.ts:128` are local names and unrelated.

Comment and document hits for "filter bar", from `grep -rn -i "filter bar" ...` and `grep -n -i "filter bar\|board's search" docs/... README.md`:

| Hit | Inside the write list? | Effect of the change |
|---|---|---|
| `Deposits.svelte:23, 39, 42, 54, 131` | yes | Only 44-55 is named for a rewrite. Lines 37-42 list the instance's saved state and become incomplete without the new field. |
| `deposit-show.svelte.ts:2, 8-18, 44, 60` | yes | Line 2 "the filter bar under the toolbar" becomes conditional. |
| `deposit.svelte.ts:72` | yes | none |
| `src/lib/views/shared/forms/bar/BoardBar.svelte:10-11` ("The Deposits view ... draws it too") | no | Stays true. |
| `docs/HELP.md:150` ("the project boards' filter bar under the toolbar narrows them further") | no | Becomes incomplete, and "under the toolbar" is true only while the button is pressed. The brief raises it at landing. |
| `docs/HELP.md:595` (`\| / \| focus the board's search; in Search, back to the query box \|`) | no | Becomes false in a Deposits tab whose bar is hidden: `focusSearch` (`src/lib/shell/keys/key-dom.ts:40-46`) looks for `input[data-search]` in the shown view, finds none and returns false. The brief does not name this line. |
| `config/text/views/boards/deposits.yml:33` `none_shown` ("... or clear the filter bar.") | yes | Kept as it is by the brief's decision 3. While the bar is hidden, the sentence points at a control the reader cannot see. |

## The step line

`grep -n "^- O219" plan.md` gives line 1886. The line is the screen list in short form and carries no check of its own.

The screen list in the brief is identical to the open item as raised in 98fbe0ca7. I compared the two strings in the shell, which printed `IDENTICAL`. The ruling is at `plan.md:3984` and is in `git show HEAD:.scratch/migration/plan.md` (count 1).

Each part of the screen list, mapped to the requirement that serves it:
- Toolbar as now, plus a Toggle Filters button with the boards' filter glyph, left of Show: items 1 and 9.
- Button pressed while the filters show: item 2.
- Button marked with a dot while any filter is set: items 3 and 4.
- The bar's two lines shown only while the button is pressed: item 5.
- Hidden by default: item 6.
- The choice kept across reloads: item 7.
- The list and the pane below as now: items 8 and 9.
- The model (VS Code's Toggle Search Details): no requirement. It is used only at the look.

Requirements that go beyond what the screen list approves (visible parts Axel has not ruled on):
- Item 4 and decision 2: where the dot sits (top right of the glyph's box) and its colour (accent). The screen list says only "a dot".
- Item 1 and decision 1: the tooltip words, "Toggle Filters" with no longer title.
- Item 8: the list stays narrowed while the bar is hidden. The screen list does not state this; "the list as now" and the dot's meaning imply it. The brief does not list it under "Decisions taken".

The glyph premise is right but rests on the wrong examples:
- `sliders` is the filter glyph only in Focus (`focus.yml:97 filter_glyph: sliders`, `FocusFilter.svelte:241`).
- The `glyph="sliders"` in `Projects.svelte:347` and `Collection.svelte:338` is the Columns menu (`label={t('board.columns')}`), not a filter.
- `grep -n "filter" config/catalogs/glyphs.yml config/catalogs/icons.yml`: none, so there is no other filter glyph.
- In Focus, a pressed sliders button means "the filter hides a row" (`FocusFilter.svelte:52-53, 244`). In Deposits, pressed will mean "the bar is shown". The ruling approved this; I note it only.

## Premises

Rechecked on the head's tree:

| Premise | Result |
|---|---|
| Line counts (`wc -l`): Deposits.svelte 482, deposit-show.svelte.ts 162, deposit.svelte.ts 532 | hold |
| `snippet tools` at 347, `snippet filter` at 336, `scope` at 325, Pane `bar={view.project === '' ? filter : scope}` at 398 | hold |
| Toolbar order: New Deposit... (only while `view.project === ''`, lines 349-364), Fetch All (365-373), Show (374-385), ViewTools (386-394) | holds |
| `DepositsView` at 78-90, `depositsViewShape` at 92-104, `depositsViewOf` at 107, every field defaulted with `.catch` or the fallback object | holds |
| Doc comment at 65-77 (`sed -n 65p` is `/**`) | holds |
| `BoardState` at `presets.ts:224` | Off by one: 224 is the doc comment, the type is at 225. Fields hold. |
| deposit-show: `filter` at 96, `bar()` returning filter, stats, placeholder and write (154-161), write at 151 | holds; `bar()` also returns `placeholder` |
| `focus.yml:97`, `glyphs.yml:185` (`sliders: "[S]"`), `icons.yml:184` | hold; see the step line for what the Projects and Collection `sliders` are |
| `tool-button.ts:36` `pressed?: boolean;`; no prop that marks a button (grep for mark, dot or badge among `?:` lines: none) | holds |
| Full Titles button at `Projects.svelte:337-343` | holds; its visible words are "Full titles" (`projects.yml:46`), not "Full Titles" |
| `TabFace.svelte:180-182` draws `t('ui.dirty_glyph')` (`ui.yml:16: dirty_glyph: bullet`) | holds |
| `deposits.yml` `show` at 57, `show_title` at 59; `grep -rn toggle_filters src config/text --exclude=local.yml`: none (exit 1) | holds |
| `docs/HELP.md:150` | holds |
| "`agents/guarded.md`'s Deposits entries (G155, G157, G158, G161) are the server's deposit routes" | Partly wrong, conclusion holds (details below) |
| `ls docs/adr`: "No such file or directory"; `standards: [.scratch/migration/agents/spec.md]` (state file line 11) | holds |
| "`ToolButton.svelte` stays under the size limit" | Not reachable without a split (details below) |

The guarded.md premise:
- More Deposits entries exist: G6, G30, G79, G141, G156, G160 and G164 (`grep -n "^- G" guarded.md | grep -i deposit`).
- The Code lines of G30 and G157 name `src/lib/state/system/deposit.svelte.ts` (`depositRoute`, `groupPaths`). These are client state, not server routes.
- G79 names `folder-opener.ts` (the Deposits tab).
- The conclusion holds: `grep -c "ToolButton\|tool-button\|ToolFace\|depositsViewOf\|deposit-show\|Deposits.svelte\|config/text/views/boards/deposits.yml" guarded.md` gives 0. No entry covers the toolbar, the bar, the state shape or ToolButton.

The size premise:
- `ToolButton.svelte` is 519 lines against the spec's 520 for a component.
- I measured a copy in the scratchpad (the repository was not touched). I added `marked = false,` to the destructuring and ` {marked}` to the `<ToolFace .../>` line, which is 92 characters at line 118. `npx prettier --stdin-filepath ...` then printed 529 lines, because the 101-character line is broken into one attribute per line.
- `spec.md:50`: "A file the step changes that would pass 880 or 520 is split by concern in the step". The size check refuses only at 540 (`size.test.ts:30-31`), so a 529-line file passes the test and breaks the rule.
- The brief's paths name no file for the split.
- Expected: the brief names the split and its new path.

## Cases and checks

The case runs cannot be done as the brief prescribes. Its method for items 3, 6 and 7 is `node --experimental-strip-types -e '...'` importing the changed module, and neither module imports:
- `import('./src/lib/state/system/deposit.svelte.ts')` fails with `ReferenceError: $state is not defined` at `src/lib/state/shared/words/generation.svelte.ts:23`, which it reaches through its imports.
- `import('./src/lib/views/boards/deposits/deposit-show.svelte.ts')` fails with `Error [ERR_MODULE_NOT_FOUND]: Cannot find package '$lib' imported from .../deposit-show.svelte.ts`.
- `createShow` also calls `useState()`, a Svelte context read, so the "any control set" value cannot be computed outside a component even once compiled.
- Expected: the brief either places that value in a pure function in a module the run can import, or names a runner that resolves `$lib` and compiles runes, as a case-run program under `.agents/scratch/` (`spec.md:70`). The same applies to `depositsViewOf`.

Other points against the rules file:
- **Case "A saved tab state written before this step (no new field): reads as hidden".** It frames the default as tolerating an older stored form, which `spec.md:43` ("No migration code") forbids. The behaviour is the same as a new tab, whose state also lacks the field. The case should be stated as "a tab state with no such field", or the brief should say why the field default is not migration code.
- **Case "Every other tool button of the workbench: no dot drawn".** It asks for a check over places the step does not change. It is settled only by reading the new prop's default in `ToolButton.svelte`; the brief should say so.
- **Verify item 1 runs `npx vitest run tests/checks`.** That is the suite `npm run test:checks` runs (`package.json:16`), which `spec.md:28` forbids by name.
- **Verify item 1 also departs from `spec.md:80`.** It runs `npx svelte-check --threshold error` where the spec names `npm run check`, and it leaves out the ASCII gate command of `spec.md:105`.
- **`tests/state/boards` covers no file the step changes.** `state/boards` is not in the paths.
- **"The spec's test rule: a hidden filter bar loses no work and accepts no wrong configuration".** `spec.md:60` does not say that (`grep -n "lose\|wrong configuration" spec.md`: no match in the test rule). The conclusion, no new test, does follow from `spec.md:60`, since no guarded.md entry names a changed file (count 0 above).
- **Fields `spec.md` says a brief carries are absent.** The brief names no worktree and no base copy (`spec.md:32-34`), and no base output of `sh utils/unused-exports.sh` (`spec.md:90`). /spec may add these at dispatch; not verified.

## The question

Could each part pass without the goal being reached? The goal: the Deposits filter bar hidden by default and shown by a Toggle Filters button, as the approved screen list says.

The step line's check: there is none, so nothing on the line could catch a miss.

The items:
- **Item 1:** a button that toggles nothing passes it. It is held to the goal only together with items 2 and 5, which the case list does join.
- **Item 2:** `pressed` bound to the field passes it even if the bar is drawn from another condition. Items 5 and 2 together and case 2 close this.
- **Item 3:** yes. A value computed from the raw `view.filter` passes every case and still disagrees with what the bar draws as set:
  - `parseBoardState` drops saved values no project offers (`filter-menu.ts:270-295`).
  - Mine only is applied only where `offersMine` holds (`filter-menu.ts:288, 301`).
  - Role and hub values narrow only while their groups are drawn (`appliedFilters`, `filter-menu.ts:304-305`).
  - A whitespace-only search narrows nothing (`state.ts:161`, `search.trim()`).

  In each of these the dot shows while the opened bar shows nothing set. No case covers them.
- **Item 4:** yes, at the reading stage. A dot that does not read at the pane strip's bare box (`--bare-box: var(--header-action)`, `Pane.svelte:178-181`) or in the terminal theme, where the glyph is the text `[S]`, passes the markup read. Only the look closes it.
- **Item 5:** no; case 1 and case 2 hold it to the goal.
- **Item 6:** it cannot be run as specified (see Cases and checks), so as written it passes by reading alone.
- **Item 7:** the look's reload cases hold it.
- **Item 8:** case 3 holds it.
- **Item 9:** reading only; it could pass while the size split above changes ToolButton's look. The look closes this.

The cases:
- **Cases 1, 2, 6 and 8:** proved only at the look. The builder's markup read could pass on a wrong reading.
- **Cases 3 and 4:** hold the goal for search only.
- **Case 5:** could pass without the goal for the inputs listed under item 3.
- **Case 7:** holds.
- **Case 9:** holds by the default.

## Implied inputs

1. **The `/` key with the bar hidden.** It has a cost: `HELP.md:595` promises that `/` focuses the board's search, and with the bar hidden it does nothing in Deposits (`key-dom.ts:40-46`, `resolve.ts:376`). Expected: the brief decides between "`/` shows the bar and focuses its search" and "`/` does nothing", and names the HELP line.
2. **The toolbar folded into the `...` menu when narrow.**
   - `FoldPress` (`fold.svelte.ts:26-40`) has no mark field, and `pressForm` (`tool-button.ts`) maps `pressed` to `checked`.
   - So the folded item reads "Toggle Filters" with a check while the bar shows, and nothing says a filter is set.
   - Expected: the brief decides whether the folded item carries the mark (`fold.svelte.ts` and the menu that draws it are not in the paths) or says it does not.
3. **Which controls count as "set".** Raw saved state, `filter.held`, or what is applied (see The question, item 3). Expected, as a judgment: the dot follows what the bar draws as set, so `filter.held` and only the groups drawn. The brief must say which.
4. **Accessible name.** The dot is visual. A screen reader hears "Toggle Filters", pressed or not pressed, and nothing about a set filter. `spec.md:65` counts the accessible name as visible. Expected: a decision, for example a description or a longer tooltip while marked.
5. **The name of the saved field.** The brief gives only "for example `filtersShown`". The field is a key of the tab's saved state, which is part of "the page state the server keeps in the state folder" (`page-state.svelte.ts:1`). `spec.md:17` lists a key in a saved record under `~/.oculus` as a user-visible shape. That the state folder is `~/.oculus` is not verified beyond that comment. Expected: the brief fixes the key.
6. **A limited tab whose scope is cleared.** "List every deposit" runs `patch({ project: '' })` (`Deposits.svelte:331`). The button appears, not pressed, and the bar stays hidden; before this step the bar appeared at once. Expected: as stated. Low cost, but not in the cases.
7. **The workbench page's Deposits.** `folder-opener.ts:112-113` starts the tab with `{ ui: { project } }`, so it is limited and shows no button. This matches case 8. Clearing its scope is as in point 6.
8. **Keyboard focus.** The brief does not say whether showing the bar moves focus to its search. The bar hidden while focus is inside it can happen only through a second browser tab of the same layout (G102); focus then drops to the page. Low cost; expected: no focus move, stated.
9. **The saved state of an existing tab.** On first load after the step, the bar is hidden while its saved filter still narrows the list, and only the dot says so. `none_shown` then says "clear the filter bar" about a hidden bar. The brief's decision 3 covers this; I list it for the look.
10. **Search typing and the bar's own state across a hide.** No issue: the search writes on every input with no delay (`Search.svelte:80`, `BoardBar.svelte:87`), so hiding the bar loses nothing typed. The open state of the bar's More box resets when the bar is drawn again.

## ADRs

None. `ls docs/adr` gives "No such file or directory". `find . (prune node_modules .git .agents) ( -name "[0-9][0-9][0-9][0-9]-*.md" -o -type d -iname adr -o -type d -iname decisions ) -print | wc -l` gives 0.

## Dictated text

`grep -n "toggle_filters: Toggle Filters\|\"Toggle Filters\"" agents/briefs/O219.md` finds:
- Line 42: the string `toggle_filters: Toggle Filters`. Holds against `spec.md`: ASCII, one line, no history, and its alphabetical place is between `take_trash` and `zenodo` in `text.deposits` (`deposits.yml:62-95`).
- Line 86: the tooltip "Toggle Filters" (decision 1). Holds.
- Line 26: item 1's label and tooltip words "Toggle Filters". Holds.

`LC_ALL=C grep -n '[^ -~]' briefs/O219.md` finds no character outside ASCII. The brief dictates no other text word for word.

## Declined to judge

- Whether the dot reads at both sizes and in every theme. That is the look's to judge; it needs a page, and I run none.
- Whether VS Code's Search view keeps its include and exclude patterns in force while hidden, which bears on item 8 against the model. Not checked: no VS Code source was read.
- Whether `.scratch/migration/orchestrator-state.md`'s uncommitted changes touch O219's dispatch block. Not read beyond the lines quoted; outside this check.
- `docs/HELP.md:150` and `:595` wording. The brief assigns these to the orchestrator at landing; I name them only.

Usage: ab1e952b69075adbe, claude-opus-5-5, 186136 tokens, 76 tool uses, 7m 6s.

## Closed

O219 stopped at /spec for Axel's rulings before these findings are closed in a new brief: open items 865 to 868 in the state file, and the same text under O219's Step 0 in `plan.md`, hold the findings whose fix makes a choice Axel would see (Implied inputs 1, 2 and 4; the dot's place and colour of The step line; the `none_shown` sentence of Names and Implied input 9). The other findings are closed in the brief when `/spec O219` runs again after his rulings.

Closed in the brief by `/spec O219` after rulings 865 to 868 (a), 2026-12-14:
- Names, `Deposits.svelte:37-42` incomplete without the field: item 8 names the head comment's list of saved state.
- Names, `deposit-show.svelte.ts:2`: the Files list says line 2's comment is made true.
- Names, `HELP.md:595`: ruling 865 (a) makes `/` show the bar and focus its search (item 10), so the line stays true; "What is on the tree" says so.
- Names and Implied input 9, `none_shown`: ruling 868 (a); item 11 and the dictated `none_shown_hidden`.
- The step line, the dot's place and colour and the tooltip: ruling 867 (a); item 4.
- The step line, the list narrowed while hidden: item 9 and decision 6.
- The step line, the glyph's examples: the premise now cites only Focus's `filter_glyph: sliders`.
- Premises, `BoardState` at 225: corrected.
- Premises, the guarded premise: rewritten with the grep that finds G108 and G153, their tests added to verify item 5.
- Premises, the size: the split of `ToolButton.svelte` is required and its new file is in the paths.
- Cases and checks, the case runs: the "set" value is a pure function beside `boardFilter`; the runs use a scratch Vitest configuration as a case-run program, since no module imports under plain `node` (rerun by `/spec`: each fails with `$state is not defined`); the field default is checked by reading.
- Cases and checks, the older stored form: the case reads "A tab state with no `filtersShown` field", and item 7 says the default is the field's, not a reading of an older form.
- Cases and checks, every other tool button: the case says it is settled by reading the prop's default.
- Cases and checks, verify item 1: no `tests/checks` run; `npm run check`; the ASCII gate; the named tree-check files only.
- Cases and checks, `tests/state/boards`: now relevant, since `filter-menu.ts` is in the paths (G153).
- Cases and checks, the test-rule wording: replaced by the count of entries.
- Cases and checks, worktree and base list: the worktree is given at the launch; the base list of unused exports is written into the worktree before it (verify item 6).
- The question, item 3: item 3 follows what the bar reads and applies, with the cases of a dropped value, Mine only not offered, a role value whose group is not drawn and a search of spaces.
- The question, item 4: item 4 names the sizes and the themes, the terminal theme's text glyphs included; the look closes it.
- Implied inputs 1, 2 and 4: rulings 865, 866 and 867 (a); items 10, 5 and 4.
- Implied input 3: item 3.
- Implied input 5: decision 1 fixes the key `filtersShown`.
- Implied inputs 6 and 7: the case of a limited tab and "List every deposit".
- Implied input 8: decision 4, no focus move on showing the bar.
