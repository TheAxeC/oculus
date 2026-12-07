# O205 report: one menu per pane strip, on one line

Everything in the brief and in repair round 1 is done. The page cases were checked by reading the code; cases 1, 3, 4, 6, 8 and 14 were also run through `stripList` and `controlsFit`, and their output is quoted. Every page case is named for the look at landing.

Two places where round 1 was built differently from its literal text, each with its proof (details under its item):

- **Item 1.** `.opener` has `flex: 0 1 auto; min-width: 0; overflow: hidden; justify-content: flex-end` as ruled. One rule is added: `.opener:has(> *)` gets `min-width: calc(var(--tab-action) + var(--tab-action-gap))`. Without it, the arithmetic shows that `min-width: 0` alone cuts about 4.5 px off the `...` in a 60 px pane, which breaks the ruling's goal.
- **Item 9.** In `tests/shell/panes/strip/tab-menu.test.ts`, the head comment's two path names were updated as well as the import path. "Every comment that names the old paths" covers them. Left alone, the comment would name files that no longer exist. No assertion changed.

## Open items of the state file (verbatim)

The section "Open items" of `.scratch/migration/orchestrator-state.md` holds no entry.

## Repair round 1

### 1. The `...` stays whole at every pane width (Behaviour 1)

**What was done.** `src/lib/ui/tabs/Tabs.svelte`:

```css
/* Cut at the start in a narrow line; a drawn last button keeps its box and the gap after it. */
.opener {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    justify-content: flex-end;
}

.opener:has(> :global(*)) {
    min-width: calc(var(--tab-action) + var(--tab-action-gap));
}
```

**Why the second rule is needed.** The tokens are `--tab-action` 22 px, `--tab-action-gap` 2 px and `--tabs-least` 120 px, each times the text scale (tokens.css lines 213-220). The opener is border-box, with 2 px padding at each end.

Take a 60 px pane at scale 1 with one tab, showing Split and the `...`:

- The opener's content is 2 + 22 + 2 + 22 + 2 = 50 px outer (46 px inner). The tabs' basis is 120.
- The scroll controls are not drawn: `controlsFit` is false (case 14 below).
- The line is 110 px over. Flex shrinks each item in proportion to its inner basis:
  - the opener shrinks by 110 x 46/166 = 30.5 px, to 19.5 px;
  - the tabs shrink to 40.5 px.
- With `min-width: 0` alone, the end-aligned `...` (22 px plus 2 px right padding) needs 24 px. It is cut by about 4.5 px at its start.

The added rule is applied only while the opener holds an element, so an empty opener takes no width.

**What the two widths the round names now show.** Judged by reading; the look confirms.

- **60 px pane, scale 1, Split and `...`:**
  - The opener's shrunk width (19.5) is below its minimum, so it is held at 24 px and the tabs get 36 px.
  - The `...` stands whole at x = 0 to 22 of the opener, then its 2 px gap.
  - Split is wholly outside the clip: its right edge is at -2.
  - The one tab is 36 px wide and scrolls.
- **Locked pane, 100 px, scale 1.5, lock, Split and `...`:**
  - Buttons are 33 px, gap and padding 3 px. The opener's content is 111 px outer (105 inner); the tabs' basis is 180.
  - The line is 191 px over. The opener shrinks by 191 x 105/285 = 70.4 px, to 40.6 px, above its 36 px minimum. The tabs shrink to 59.4 px.
  - The `...` stands whole at x = 4.6 to 37.6, with 3 px after it.
  - 1.6 px of Split's empty left edge shows. A bare button has no fill at rest, and its glyph is centred, so nothing is drawn there.
  - The lock is cut off.

**Head comment.** Tabs.svelte lines 26-32 are rewritten to say this. Tabs.svelte is 520 lines, at the limit.

### 2. A formless control inside a box with a formed one is kept and named (Behaviour 2)

**What was done.**

- `LineForms.formless(box)` (fold.svelte.ts) now returns every interactive element of the box, the box itself included, that no registered control's element contains.
- An interactive element is one matching `button, input, select, textarea, a[href], [role="button"], [tabindex]:not([tabindex="-1"])`, held in the constant `INTERACTIVE`.
- In `Toolbar.svelte`, `formless(controls)` keeps drawn every box up to the last one that holds such an element.
- In development, the toolbar names each such element once in `console.error` (a WeakSet per element).
- Toolbar.svelte's head comment says the same.

**Checked** by reading, not by breaking code.

### 3. A heading for a folded grouped menu is no group (Behaviour 3)

**What was done.**

- `MenuList.svelte` draws a group with no items as a plain row, `<span class="heading" role="presentation">`. It has the GroupHeading look and no `DropdownMenu.Group` around it.
- The menu's own groups follow it as groups, each with its GroupHeading.
- MenuList's head comment says this.

**What a screen reader reads for case 4.** This is judged from the roles; it was not run with a screen reader.

- The opener is named "More actions" (item 4).
- The list reads "New, menu item".
- The "Filter" row is a presentation row with no role and no focus stop. Arrow keys pass over it, so no empty group is announced.
- Then the choices read inside their groups, for example "needs input, menu item, State group", "Claude, menu item, Agent group", and then the pane's items.

The case 4 run below shows the list's shape: a heading-only "Filter", then the groups "State" and "Agent".

### 4. The accessible name follows the view's part (Behaviour 4)

**What was done.** `StripActions.svelte`:

```svelte
{@render more(folds.has ? t('ui.toolbar_more') : t('ui.pane_menu'))}
```

Under `editor_actions: strip`, the `...` is named "More actions" while the view's part holds anything, and "Pane" while it holds the pane's items alone. The name is reactive on `folds.has`, so it follows a fold as the button is drawn. The hidden-mode branch was already `ui.toolbar_more`. No new catalogue word was added (`config/text/ui.yml` is unchanged).

### 5. Head comments made false (Standards 1)

**Fixes:**

- `src/lib/views/apps/tree/AppTree.svelte` lines 16-22 now read: "`view/title` entries stand in the view's header, or in the pane's strip while the pane's tab row names the view (ui/frame/Pane.svelte): an entry with an icon as a header action and the others in the More Actions list, while an entry of the bar with no icon is a button of its words in the bar under the header. In the strip the header actions without room and the More Actions list are items of the strip's one `...`; in a title row the view keeps its own popover and its own More Actions `...`."
- `src/lib/views/sources/repositories/Repositories.svelte` lines 42-48 now read: "a toggle ... before its `...` menu (in the pane strip, groups of the strip's one `...`), which holds what VS Code's does: ...". The file is 520 lines.
- `src/lib/views/apps/frame/AppFrame.svelte` lines 46-49 were found by the grep. "moves the ones without room into its popover" now continues: "; while the pane strip draws the header, the ones without room and the More Actions list are items of the strip's one `...`."

**The greps,** over `src docs/*.md README.md`, each hit judged:

- **`popover` on comment lines:**
  - `ActionStrip.svelte:13` describes the header's Toolbar in a title row, and is true.
  - `AppFrame.svelte:48` was fixed (above).
  - `AppTree.svelte:21` is the fixed text.
  - `Toolbar.svelte`, `fit.ts`, `PickMenu.svelte:29,33`, `FocusFilter.svelte:14`, `FloatingBar.svelte:7` and `fold.svelte.ts:12` describe the title-row popover or bits-ui's Popover, and are true.
  - `theme.ts` and `appearance.ts` are about the opacity setting.
- **`More Actions`:**
  - The hits in `ActionStrip.svelte:4,11,16,35`, `shell.svelte.ts:289`, `show/strip.ts:3`, `FileBarActions.svelte:10`, `Gear.svelte:2`, `AppSource.svelte:8` and `AppSourceItem.svelte:7` describe the list's content, or rows outside the strip, and are true.
  - `docs/apps.md:250` was already updated in the first round and is true.
- **``its `...` menu``:** only `Repositories.svelte:43`, which is the fixed text.
- **`line of its own` / `line of their own`:** 30 hits, none about the pane strip (cards, terminal rows, explorer, editor settings). The hit `fold.svelte.ts:240` is about a toolbar's line of item forms, and is true.

### 6. The effect reads `folds.lines` plainly (Standards 2)

`StripActions.svelte` lines 89-96:

```ts
$effect(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions -- the read is the dependency
    folds.lines.length;
    untrack(() => {
        open = false;
    });
});
```

- `void folds.lines;` is refused by the project's lint (`@typescript-eslint/no-meaningless-void-operator`, run in this round).
- A bare read with that disable line is the codebase's idiom; see `ui/tree/list/VirtualRows.svelte:108` and four other files found by `grep -rn "the read is the dependency" src`.

### 7. `own` on HandedActions renamed `keep` (Standards 3)

- `HandedActions.svelte`'s prop, its doc and its head comment now say `keep`.
- The one caller is `StripActions.svelte:124` (`keep={[MENU_WATCH]}`), found by `grep -rn "<HandedActions" src tests`.
- `own` now means only the view's own `...` menu.

### 8. The cut is written once (Standards 4)

- `src/lib/ui/frame/toolbar/fit.ts` gains `cutWidth(widths, count, gap)`, the width of the first `count` controls with their gaps.
- `Toolbar.svelte` (`cut = handed && clips ? cutWidth(widths, count, gap) : null;`) and `FoldRun.svelte` (`return cutWidth(widths, shown, box === null ? 0 : gapOf(box));`) both use it.
- The head comments of fit.ts and Toolbar.svelte name it.

### 9. `strip-shape.ts` back in `strip/`; the tab menu in `strip/tab-menu/` (Standards 5)

**Moves, made with `mv`:**

- `strip/actions/strip-shape.ts` to `strip/strip-shape.ts`. It differs from the base only in its `actions` doc comment.
- `strip/tab-menu.ts` to `strip/tab-menu/tab-menu.ts`.
- `strip/tab-menu-state.svelte.ts` to `strip/tab-menu/tab-menu-state.svelte.ts`. Its relative import `./tab-menu` still resolves.

**Importers updated:** `PaneView.svelte`, `PaneStrip.svelte` and `tests/shell/panes/strip/tab-menu.test.ts` (the import, plus the head comment's two paths).

**Comments updated:** `File.svelte`, `Document.svelte`, `Doc.svelte`, `MarkdownPreview.svelte`, `tab-menu-state.svelte.ts`, `PaneView.svelte` and `PaneStrip.svelte`.

**Counts:** `ls src/lib/shell/panes/strip | wc -l` gives 10, `strip/actions` 2 and `strip/tab-menu` 2. `sh utils/tree/folder-check.sh` exits 0.

### 10. Case runs (Proof 1)

**How the runs were made.** Each run is an inline `node --input-type=module -e` with no file written. It loads the modules through Vite's `runnerImport` with the Svelte plugin, because `strip-list.ts`'s inputs import rune modules (`.svelte.ts`), which `npx tsx -e` cannot compile.

- `npx --prefer-offline tsx` loaded `view-menu.ts` and stopped with `ReferenceError: $state is not defined at .../generation.svelte.ts:23:38`.
- The text catalogue is read from `config/text/**/*.yml`, never from `config/local.yml`.

**Inputs, built as the views build them:**

- The Repositories groups come from `viewMenu` of `menus/view-menu.ts` (an upstream `origin/main`, one remote).
- The session filter is `filterGroups` of `session-list.ts`.
- The Diff menu items are DiffBar's `more`.
- The folded buttons are FoldPress forms with the words and states the views pass.
- The pane's items are two stand-ins, labelled as such.

**The prelude,** the same in every run:

```
import { runnerImport } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
const root = process.cwd();
const entry = { name: "case", resolveId: (id) => (id === "virtual:case" ? "\0virtual:case" : undefined),
  load: (id) => id !== "\0virtual:case" ? undefined : [
    "export * as text from \"/src/lib/state/shared/words/text.ts\";",
    "export * as merge from \"/src/lib/data/sources/config/merge/text.ts\";",
    "export * as repo from \"/src/lib/views/sources/repositories/menus/view-menu.ts\";",
    "export * as sess from \"/src/lib/views/sessions/session-list/session-list.ts\";",
    "export * as strip from \"/src/lib/shell/panes/strip/actions/strip-list.ts\";",
    "export * as tabs from \"/src/lib/ui/tabs/tab-strip.ts\";"].join("\n") };
const { module: m } = await runnerImport("virtual:case", { configFile: false, logLevel: "error", root,
  plugins: [svelte(), entry], resolve: { alias: { $lib: root + "/src/lib" } } });
const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = v && typeof v === "object" && !Array.isArray(v) ? deep(a[k] ?? {}, v) : v; return a; };
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith(".yml") ? [join(dir, d.name)] : []);
const text = {}; for (const f of walk("config/text")) deep(text, parse(readFileSync(f, "utf8")).text ?? {});
m.text.setCatalog(m.merge.textCatalog({ text })); const t = m.text.t;
const log = [];
const ev = { altKey: false };
const show = (list) => { ...prints each group's id, heading, items with [checked]/[active]/[disabled], and "---- rule ----" where MenuList draws its separator (a group with an empty heading after the first)... };
const press = (label, more = {}) => ({ kind: "press", label, press: (e) => log.push(`press ${label}`), ...more });
const menu = (label, own, items, groups, name) => ({ kind: "menu", label, own, disabled: false, items, groups, pick: (id, e, group) => log.push(`${name} picked id=${id} group=${group}`) });
const PANE = [{ id: "split", label: "Split Right (stand-in)" }, { id: "close-all", label: "Close All (stand-in)" }];
const held = { branches: [{ name: "main", current: true, upstream: "origin/main" }], detached: false, branch: "main", upstream: "origin/main", remotes: ["origin"] };
```

**Case 1 and case 3** (Repositories at 400 px, toggle on the line, `editor_actions: strip`):

```
const repo = menu(t('repositories.menu'), true, [], m.repo.viewMenu(0, held), 'Repositories');
const list = m.strip.stripList({ folded: [], own: [repo], live: () => true }, PANE, (id) => log.push('pane onpick ' + id));
show(list);
list.pick('push', ev, <Tags group id>); list.pick('push', ev, <Pull, Push group id>); list.pick('clone', ev, <Clone group id>); list.pick('close-all', ev, 'pane');

group view:0 "Pull, Push": Pull | Push | Fetch | Sync
group view:1 "Stash": Stash | Stash (Include Untracked) | Stash Staged
group view:2 "Tags": Create Tag | Push Tags
group view:3 "Clone": Clone Repository...
---- rule ----
group pane: Split Right (stand-in) | Close All (stand-in)
Repositories picked id=push group=tags
Repositories picked id=push group=remote
Repositories picked id=clone group=clone
pane onpick close-all
```

Push of `tags` reaches Repositories' `picked` with group `tags`, which asks the Push Tags confirm. Push of `remote` reaches it with group `remote`, which asks the push question. Clone reaches group `clone`, which calls `requestPalette(':clone ')` (Repositories.svelte `picked`).

**Case 4** (Session list, New Session and the filter folded):

```
const filter = menu(t('sessions.filter'), false, [], m.sess.filterGroups({ states: ['working'], agents: [], query: '' }), 'Filter');
const list = m.strip.stripList({ folded: [press(t('sessions.new_session'), {...}), filter], own: [], live: () => true }, PANE, ...);
show(list); list.pick('ended', ev, list.groups[2].id); list.pick('0', ev, list.groups[0].id);

group fold:0: New
group menu:1 "Filter" (heading only)
group menu:2 "State": needs input | working [active] | idle | ended | archived
group menu:3 "Agent": Claude | Codex
---- rule ----
group pane: Split Right (stand-in) | Close All (stand-in)
Filter picked id=ended group=state
press New
```

**Case 6** (Repositories under `editor_actions: hidden`, the toggle folded, one closed repository, no pane items; then a pick after the view is gone):

```
const repo = menu(t('repositories.menu'), true, [], m.repo.viewMenu(1, held), 'Repositories');
const list = m.strip.stripList({ folded: [press(t('repositories.view_tree'), { glyph: 'tree' })], own: [repo], live: () => true }, [], ...);
show(list); list.pick('reopen', ev, <Closed Repositories group id>);
const gone = m.strip.stripList({ folded: [], own: [repo], live: () => false }, [], () => undefined);
gone.pick('push', ev, gone.groups[0].id); console.log('after the view is gone, log length', log.length);

group fold:0: View as Tree
group view:1 "Pull, Push": Pull | Push | Fetch | Sync
group view:2 "Stash": Stash | Stash (Include Untracked) | Stash Staged
group view:3 "Tags": Create Tag | Push Tags
group view:4 "Closed Repositories": Reopen Closed Repositories
group view:5 "Clone": Clone Repository...
Repositories picked id=reopen group=closed
after the view is gone, log length 1
```

There is no rule and no pane group. The pick after the view is gone ran nothing: the log stays at 1.

**Case 8** (Diff at 180 px, Previous and Next disabled, Collapse Unchanged pressed):

```
const items = [{ id: 'inline', label: t('repositories.diff_inline'), active: false }, { id: 'refresh', label: t('repositories.diff_refresh'), disabled: false }];
const diff = menu(t('repositories.menu'), true, items, undefined, 'Diff');
const folded = [press(t('repositories.change_prev'), { disabled: true }), press(t('repositories.change_next'), { disabled: true }), press(t('repositories.diff_unchanged'), { checked: true })];
const list = m.strip.stripList({ folded, own: [diff], live: () => true }, PANE, ...);
show(list); list.pick('2', ev, list.groups[0].id); list.pick('inline', ev, list.groups[1].id);

group fold:0: Previous Change [disabled] | Next Change [disabled] | Collapse Unchanged Regions [checked]
---- rule ----
group view:1: Inline View | Refresh
---- rule ----
group pane: Split Right (stand-in) | Close All (stand-in)
press Collapse Unchanged Regions
Diff picked id=inline group=undefined
```

**Case 14** (`controlsFit`):

- `line` is the strip width less the opener at full width.
- `least` is 120 x the scale.
- `controls` is 2 x (22 + 2 x 2) x the scale.

```
locked, 180 px, scale 1 (lock, Split, ...): line 106, least 120, controls 52 -> controlsFit false
any pane, 100 px, scale 1 (Split, ...): line 50, least 120, controls 52 -> controlsFit false
200 px, scale 1.5 (Split, ...): line 125, least 180, controls 78 -> controlsFit false
400 px, scale 1 (Split, ...): line 350, least 120, controls 52 -> controlsFit true
```

### 11. Paths outside the brief's write list (Proof 2)

These are marked in the file table below with their reason.

### 12. Greps for moved paths and reuse of the added helpers (Proof 3)

**Moved paths.** Each grep runs over `src tests config docs README.md --exclude=local.yml`, leaving out docs/diagrams.

- `grep -rnE 'strip-shape'`:
  - `pane-view.ts:15` (import `./strip/strip-shape`);
  - `PaneView.svelte:32`, `:95`, `:258`;
  - `PaneStrip.svelte:2`, `:64`, `:74`.
  - Every hit names `strip/strip-shape.ts`.
- `grep -rnE 'tab-menu-state'`:
  - `PaneView.svelte:43`, `:83`;
  - `PaneStrip.svelte:80`;
  - `tab-menu.test.ts:2`, `:12`.
  - Every hit names `strip/tab-menu/tab-menu-state.svelte.ts`.
- `grep -rnE 'tab-menu[^-]'`:
  - the same files;
  - `tab-menu-state.svelte.ts:4`, `:26`;
  - `File.svelte:58`, `Document.svelte:47`, `Doc.svelte:63`, `MarkdownPreview.svelte:36`;
  - `tab-menu.test.ts:1`.
  - Every hit names `strip/tab-menu/tab-menu.ts`.
- The diagrams name no file path: `grep -c "strip/tab-menu.ts\|strip/tab-menu-state\|actions/strip-shape" docs/diagrams/layer-shell.dot` gives 0.

**Reuse.** Searched with `git grep -lw <name> 3c88a3602 -- src`:

- `FoldHost`, `foldControl`, `stripList` and `cutWidth` are absent from the base.
- `FoldLine` is present in the base as `ui/tree/row/FoldLine.svelte`, a tree row that folds a nested list, and does nothing of the same kind. To give each thing one name, the toolbar class is renamed `LineForms`, along with `useLineForms`, `provideLineForms` and the context key `LINE_FORMS`. The callers are Toolbar.svelte and FocusFilter.svelte.
- `git grep -l -i fold 3c88a3602 -- src/lib/ui` lists the editor folding, the fold heads, the tree rows, Ticker and FoldRun. None of them registers a control's item form or lists clipped controls in another menu.
- `git grep -n "slice(0, .*reduce\|kept.reduce" 3c88a3602 -- src` finds the one width sum `FoldRun.svelte:64`, which now calls `cutWidth`.

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| A.1-A.9: one `...` per strip, its list, the item forms, ids and routing, keys | DONE | case runs 1, 3, 4, 6 and 8 above; read in `strip-list.ts`, `StripActions.svelte`, `fold.svelte.ts`, `Toolbar.svelte`, `Menu.svelte`, `MenuList.svelte`; the page look is due at landing |
| A: `ui/frame/toolbar` imports neither `ui/menu` nor `ui/controls` | DONE | `tests/checks/imports` green below |
| B: one line at every width; icons fold first, then the tabs shrink and scroll; `wrap_tabs: true` keeps its rows; the `...` stays whole | DONE | Tabs.svelte CSS (item 1, with the arithmetic); case 14 run; the page look is due at landing |
| Repair items 1-12 | DONE | each item above |
| Folder limit | DONE | `sh utils/tree/folder-check.sh` exits 0 |
| Diagrams | DONE | `npm run diagrams` exits 0 and rewrote the 8 files listed below |

**Runs of the final round.**

- **First report.** The final round ran twice. The first run found prettier on `ToolButton.svelte` and two comment lines over 100 columns; both were fixed, and the second run was green.
- **This round.** The final round below ran once, after the last change.
- **`npm run check`.** In this round it ran twice: once while working and once in the final round.
- **Case runs.** They ran twice. The final run is the one quoted, after the last change, and its output is identical to the working run.

Verbatim output of the final round, run from the worktree root over the 34 changed files listed in the table:

```
== prettier (34 files)
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
== eslint
eslint exit 0
== ascii (34 files and 8 diagram files)
ascii exit 0
== check
1796641444566 COMPLETED 4715 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ npx vitest run tests/views/sources/bar-actions.test.ts tests/shell/commands/debug/debug-toolbar.test.ts tests/shell/panes/strip/tab-menu.test.ts tests/shell/panes/strip/app-editor-close.test.ts --maxWorkers 4
 Test Files  4 passed (4)
      Tests  25 passed (25)

$ npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0 --maxWorkers 4
 Test Files  21 passed (21)
      Tests  283 passed | 9 skipped (292)

$ sh utils/unused-exports.sh > unused.txt; diff ../migration-O205-base/unused-exports.txt unused.txt
exit 0
334 lines
121c121
< src/lib/shell/panes/strip/tab-menu.ts: TAB_CLOSE, TAB_CLOSE_OTHERS, ... TAB_SPLIT_RIGHT
---
> src/lib/shell/panes/strip/tab-menu/tab-menu.ts: TAB_CLOSE, TAB_CLOSE_OTHERS, ... TAB_SPLIT_RIGHT
diff exit 1

$ sh utils/tree/folder-check.sh
exit 0
```

**The unused-exports difference** is the one line of the moved `tab-menu.ts`: the same 15 exports as in the base, under the new path. No export was added to or removed from the list.

**Which tests import a changed module.** A grep per changed module path over `tests` for an import or mock of that path found:

- `tests/shell/panes/strip/tab-menu.test.ts`;
- `tests/views/sources/bar-actions.test.ts`;
- `tests/checks/tree/duplication.test.ts`.

`tests/shell/panes/strip/app-editor-close.test.ts` was run as the round names it. All of these were run above.

**History-word grep** over the added comment lines and the three new files. The hits, each judged:

- "before" in PaneView.svelte ("draws them before the pane's own"), MenuList.svelte ("before it"), AppTree.svelte ("before those buttons"), Repositories.svelte ("before its `...` menu") and StripActions.svelte ("they fold before the tabs"). Each is place or order.
- "now" in fold.svelte.ts ("drawn in the host now", "as it is now"). Each means the time the host reads the lines.

None of the hits is history.

**Edits to existing assertions:** none. The one test file changed is `tab-menu.test.ts`, and only in its import path and the path names of its head comment (`git diff -M --stat 3c88a3602 -- tests` gives `tests/shell/panes/strip/tab-menu.test.ts | 8 ++++----`).

## Files and line counts (`wc -l`)

Paths outside the brief's "Paths this step writes" are marked OUTSIDE, with the reason.

| File | Lines | Change |
|---|---|---|
| src/lib/ui/frame/toolbar/fold.svelte.ts | 274 | new (the one allowed new module) |
| src/lib/shell/panes/strip/actions/StripActions.svelte | 190 | new (moved out of PaneStrip) |
| src/lib/shell/panes/strip/actions/strip-list.ts | 133 | new |
| src/lib/shell/panes/strip/strip-shape.ts | 74 | `actions` doc comment only (back at its base path) |
| src/lib/shell/panes/strip/tab-menu/tab-menu.ts | 320 | OUTSIDE until round 1: moved with `mv` to keep strip/ at 10 items (round item 9) |
| src/lib/shell/panes/strip/tab-menu/tab-menu-state.svelte.ts | 254 | OUTSIDE until round 1: moved with `mv` (item 9), a path comment |
| src/lib/shell/panes/strip/PaneStrip.svelte | 460 | changed |
| src/lib/shell/panes/PaneView.svelte | 515 | OUTSIDE: import path of the moved tab menu, path comments, rewrapped |
| src/lib/ui/frame/toolbar/Toolbar.svelte | 415 | changed |
| src/lib/ui/frame/toolbar/fit.ts | 69 | `cutWidth` (round item 8) |
| src/lib/ui/frame/toolbar/FoldRun.svelte | 124 | uses `cutWidth` (round item 8) |
| src/lib/ui/frame/toolbar/HandedActions.svelte | 39 | changed; `own` renamed `keep` |
| src/lib/ui/frame/Pane.svelte | 298 | head comment |
| src/lib/ui/controls/tool-button/ToolButton.svelte | 519 | changed |
| src/lib/ui/controls/tool-button/tool-button.ts | 197 | changed |
| src/lib/ui/menu/Menu.svelte | 254 | changed |
| src/lib/ui/menu/MenuList.svelte | 412 | changed; heading-only row (round item 3) |
| src/lib/ui/menu/menu-items.ts | 185 | changed |
| src/lib/ui/tabs/ActionStrip.svelte | 132 | changed |
| src/lib/ui/tabs/Tabs.svelte | 520 | changed (at the 520 limit) |
| src/lib/ui/tabs/tab-scroll.svelte.ts | 217 | changed |
| src/lib/ui/tabs/tab-strip.ts | 240 | changed |
| src/lib/themes/tokens.css | 378 | comment |
| src/lib/views/boards/focus/FocusFilter.svelte | 322 | changed |
| src/lib/views/sources/repositories/Repositories.svelte | 520 | `own`, head comment (at the 520 limit) |
| src/lib/views/sources/repositories/diff/DiffBar.svelte | 109 | changed |
| src/lib/views/apps/tree/AppTree.svelte | 303 | OUTSIDE until round 1: head comment (round item 5) |
| src/lib/views/apps/frame/AppFrame.svelte | 468 | head comment, found by the item 5 grep |
| src/lib/views/sources/file/File.svelte | 517 | path comment of the moved tab menu (item 9) |
| src/lib/views/sources/document/Document.svelte | 225 | path comment (item 9) |
| src/lib/views/sources/doc/Doc.svelte | 313 | path comment (item 9) |
| src/lib/views/sources/doc/MarkdownPreview.svelte | 171 | path comment (item 9), rewrapped |
| tests/shell/panes/strip/tab-menu.test.ts | 228 | import path and head-comment paths (item 9) |
| docs/apps.md | 861 | line 250 |
| docs/diagrams/layers, layer-shell, layer-ui, layer-views (.dot and .svg) | | rewritten by `npm run diagrams` |

`src/lib/shell/panes/pane-view.ts` is back to its base content (`git diff --stat 3c88a3602 -- src/lib/shell/panes/pane-view.ts` prints nothing).

Folder counts (`ls | wc -l`):

| Folder | Items |
|---|---|
| strip | 10 |
| strip/actions | 2 |
| strip/tab-menu | 2 |
| ui/frame/toolbar | 8 |
| ui/menu | 10 |
| ui/tabs | 10 |
| ui/controls/tool-button | 3 |

`config/text/ui.yml` is unchanged.

Head and doc comments:

- **New:**
  - every comment in `fold.svelte.ts`, `strip-list.ts` and `StripActions.svelte`;
  - the `cutWidth` doc;
  - the `INTERACTIVE` doc;
  - the `button` doc in ToolButton.svelte;
  - the `foldButton` doc;
  - the `button` and `own` prop docs in Menu.svelte;
  - the `picture` doc in menu-items.ts.
- **Rewritten:**
  - the head comments of PaneStrip.svelte, MenuList.svelte, DiffBar.svelte, ActionStrip.svelte, Tabs.svelte (lines 26-32), fit.ts, AppTree.svelte, AppFrame.svelte and Repositories.svelte (lines 42-48);
  - the head-comment paragraphs of Toolbar.svelte, tool-button.ts, Menu.svelte, FocusFilter.svelte, HandedActions.svelte and Pane.svelte;
  - the CSS comments of `.strip`, `.tabs` and `.opener` in Tabs.svelte;
  - the `controls` comment in tab-scroll.svelte.ts;
  - the `controlsFit` doc;
  - the `--tabs-least` comment in tokens.css;
  - the `actions` doc in strip-shape.ts;
  - the path comments in PaneView.svelte, PaneStrip.svelte, File.svelte, Document.svelte, Doc.svelte, MarkdownPreview.svelte, tab-menu-state.svelte.ts and tab-menu.test.ts.
- **Still true:** the head comments of ToolButton.svelte, FoldRun.svelte, strip-shape.ts and tab-menu.ts.

## Judgment calls

- **How a control gives its item form.**
  - Each control registers its item form with the toolbar line it is drawn in (`foldControl`). ToolButton does this through `foldButton`, and Menu directly.
  - The item type is generic, so `ui/frame/toolbar` imports nothing from `ui/menu` or `ui/controls`.
  - A control drawn twice gives one item, by checking that it belongs to the run, and items keep DOM order.
- **The view's own menu** (`own` on Menu) draws a hidden `data-view-menu` mark under a host, and the Toolbar hides that mark with `:has`. Its groups go into the one `...`; a flat own menu is one group with an empty heading, and MenuList draws a rule above it.
- **The room.**
  - The host's opener is counted out of the line's room whenever the host draws it anyway (`counted`).
  - `owned` counts the lock, Split and the `...`.
  - The run is cut to the controls shown (`cutWidth`).
- **FoldRun is not reused for the Toolbar.** FoldRun draws one snippet per item, while Toolbar draws a single `children` snippet. Only the cut width is shared (item 8).
- **A box with an interactive element that no item form covers** stays drawn, and each such element is named once in development (item 2).
- **A folded grouped menu** is a heading-only row followed by its groups (items 3 and 10).
- **The opener's name:**
  - "More actions" while the view's part holds anything;
  - "Pane" while only the pane's items are listed;
  - "More actions" under `editor_actions: hidden`.
- **The list** is read once when it opens, and it closes when the view's toolbar attaches or detaches. A pick from a view that is gone runs nothing (case 6 run).
- **The opener's minimum** (item 1) is `--tab-action + --tab-action-gap`, applied while it holds an element.
- **`LineForms`** is the name of the toolbar's class (item 12), so `FoldLine` names only the tree row.

## Visible changes for the look (before, then after; read from the code, the list content also run)

- **Case 1.** Before: two `...` at 400 px. After: [tabs][View as List/Tree][Split][`...`]. The `...` lists Pull, Push | Stash | Tags | Clone under their headings, then a rule, then the pane's items.
- **Case 2.**
  - Before: a second line at 180 px and at 120 px.
  - After: one line at every width.
    - The view's controls fold into the `...` from the right.
    - Below the tabs' least width, the tabs shrink and scroll.
    - Below the buttons' own width, the buttons are cut at their start and the `...` stays whole (item 1).
- **Case 3.** The same picks behave as before:
  - Push in Tags asks the Push Tags confirm.
  - Push in Pull, Push asks the push question.
  - Clone opens the palette.
- **Case 4.**
  - Before: New Session and the filter fold together.
  - After: they fold one at a time. The `...` lists New, a "Filter" heading row, State, Agent, a rule and the pane's items. The opener is named "More actions".
- **Case 5.** The mode buttons are checked items. The Focus filter list opens anchored to the `...` while the filter is folded.
- **Case 6** (hidden).
  - Before: the toolbar's `more`.
  - After: a `...` named "More actions", drawn only while something is folded or the view has its own menu. It holds no rule and no pane items.
- **Case 7.** Title rows are unchanged.
- **Case 8.**
  - Before: two `...` and a second line.
  - After: one `...` on one line, listing Previous Change and Next Change (disabled) and Collapse Unchanged Regions (checked), a rule, Inline View and Refresh, a rule and the pane's items.
- **Case 9.** One `...`. Folded ActionStrip icons keep their picture, and an Alt-click passes the MouseEvent on to `runTitle`.
- **Case 10.** Save and Revert fold into the `...` at 180 px.
- **Case 11.** One line, with one `...`.
- **Case 12.** `wrap_tabs: true` rows are unchanged.
- **Case 13.** Search at 400 px is unchanged.
- **Case 14.**
  - Before: the strip wraps when locked at 180 px, for any pane at 100 px, and at text scale 1.5 at 200 px.
  - After: one line in each, and no scroll controls (the case 14 run).
  - At 60 px (scale 1): a 36 px tab and the whole `...`.
  - Locked at 100 px (scale 1.5): a 59 px tab and the whole `...`.
- **Case 15.** The tab order is the tablist, the view-action buttons on the line, then the one `...`. Lock and Split keep tabindex -1, and folded controls are `inert`.
- **Case 16.** The open list stays as it is on a resize, and closes when the view's toolbar goes.
- **Case 17.** Reopen appears in line order, and in the list in the same order.

## Wrong or impossible in the brief

- **Round 1, item 1:** `min-width: 0` alone does not keep the `...` whole below the buttons' own width (arithmetic under item 1). It is built with the added minimum, which meets the ruling's stated goal.
- **Round 1, item 6:** `void folds.lines;` is refused by the project's lint rule `no-meaningless-void-operator`. The length read with the codebase's disable line is used instead, which is the brief's second option.
- **Round 1, item 10:** `npx tsx -e` cannot load the rune modules that `strip-list.ts`'s inputs import (`ReferenceError: $state is not defined`). The runs use Vite's `runnerImport` with the Svelte plugin, inline, with no file written.
- **More Actions pictures:** the More Actions choices of ActionStrip carry no `picture`. They had none in their own `...` list either. This is outside the step's paths.
