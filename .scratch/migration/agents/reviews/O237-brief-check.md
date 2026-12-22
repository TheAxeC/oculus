# Step O237 brief check (on main at 87eebe9a4)

The tree was read at `87eebe9a4`. No file and no git state was changed, and no test, server or page was run. Every path is under `/Users/axelfaes/workspace/oculus`.

Tags:
- **[brief]**: closable by a change to the brief inside the step's line.
- **[reader]**: changes what a reader sees beyond the step's line and the rulings.

The findings that stop an item from being built as written are 2.1, 2.2, 2.3, 6.1, 6.2, 6.4, 6.5, 6.6 and 6.7.

## 1. Names

1.1 **[brief] `docs/palette.md` is outside the write list, and the brief's command does not write it.**
- `grep -n '"diagrams"\|docs:palette' package.json` gives `"diagrams": "node utils/diagrams/diagrams.mjs"` and `"docs:palette": "node utils/diagrams/palette.mjs"`.
- The page lists the palette commands. `grep -n dock docs/palette.md` gives `110:| :toggle-left-dock | - | Toggle Left Dock |`, and so on.
- G25 holds the page to the source through `tests/checks/diagrams/palette.test.ts`. That folder is in no path of Verify 2.
- Change: add `docs/palette.md` to the paths, `npm run docs:palette` to Verify 1, and G25 with `tests/checks/diagrams` to Verify 2.

1.2 **[brief] `docs/templates.md:1035` becomes false.** It reads `` # `page`, floats by `view`, themes, latex.recipes and latex.tools by `name`, ``. Change: add the file to the paths.

1.3 **[brief] A reader of `float.pane` is missing from the premises.** `src/lib/shell/panes/workbench-title.ts:43` (`pageActiveTab`) reads `held.pane.tabs` and `.active` for a window's title, the source keys and the menu. The file is inside the write list. Test inputs with the old shape are:
- `tests/state/workbench/layout/layout-fixture.ts:44-55`
- `tests/state/workbench/layout/open-keep.test.ts:49` (G145)
- `tests/state/workbench/layout/saved/layout-transient.test.ts:39,65` (G29)
- `tests/shell/window/menu-answer.test.ts:144` (G108)
- `tests/state/system/apps/shell.test.ts:276` (G77)

1.4 **[brief] Desktop files of the new bridge call.**
- `src/desktop/preload.cjs:30`, beside `focusMain`
- `src/desktop/decide/channels.ts:8`, beside `FOCUS_MAIN`
- `src/desktop/windows/bridge.ts:163`, beside `ipcMain.on(FOCUS_MAIN, ...)`
- `src/desktop/windows/windows.ts`, only if a lookup is wanted; `openFloat` already finds a window by `one.float === id`
- The type is at `src/lib/state/shared/stores/desktop.ts:73`.
- `src/desktop/decide/sender.ts` needs no change: `mayCall` returns true for any channel when the caller is a window's page.
- The brief names none of these. Name the first three.

1.5 **[brief] Verify 8's pattern misses sentences the change makes false.** `float(\?)?\.pane\b|one pane|never a page` does not match:
- `pane-view.ts:286`, "A float is a pane alone, so it has no split, no fold and no maximise"
- `floatMenu`'s comment, "A float has no maximise, fold, split or page to show beside it"
- `workbench-keys.svelte.ts:208`, "A float is no page: a view a chord opens ... lands in the page on screen"
- `attention.ts:115`, "A float is never where the reader is"
- `saved.ts`, "A float is not a page, so its pane is never an added one"
- `config/options/layout.yml:83`, "A float is a pane over every page"
- `config/defaults/layout.yml:225`, "panes over every page, each one a pane of tabs"

Change: add `a pane alone|no page|not a page|never where the reader|a pane over every|has no maximise`.

1.6 **[brief] Files near their limit that the brief does not list** (`wc -l`).
- `src/lib/state/client/context.ts` 877 of 880
- `src/lib/state/system/apps/apps.svelte.ts` 876 of 880
- `src/lib/shell/keys/Palette.svelte` 519 of 520
- `src/lib/views/system/workbench/Catalogue.svelte` 491 of 520
- `src/lib/shell/Workbench.svelte` 488 of 520
- `context.ts` has to change (6.9), so the brief should say where its new code stands.

1.7 **[brief] Folders at ten items that the brief does not list**: `src/lib/shell/keys`, `src/lib/shell/window`, `src/lib/shell/panes/strip`, `src/lib/state/workbench/navigation`, `src/desktop` and `src/desktop/windows` (`ls | wc -l`). The shared drawing of item 2 fits in `src/lib/shell/panes/leaf` (4) or `panes/floats` (5). `layout/open/float` has room for two files.

1.8 **[reader] The two palette commands have no name or words in the brief.** A command's name is typed and shown (`:toggle-left-dock`). An unavailable command either shows a reason (`palette_dock_none: No float is docked at this edge`) or is not listed (`reopen-closed-tab`). Change: dictate both names (for example `float-page` and `make-page`), their description words, and the reason shown when no float is held.

1.9 **[brief] Callers outside the write list.** `src/routes/+page.svelte:216` calls `parseFloats` and only passes the list on, so it needs no change for the new shape. Its line 254 is part of 6.2.

## 2. The step line

Every part of the step line and all six rulings map to an item:

| Part of the line | Item |
| --- | --- |
| split, line dragged, tabs moved, docked, free, in a window, remembered | 1, 3, 17 |
| Float this page, Make this a page | 5, 6 |
| where they are picked (ruling action places) | 8 |
| rail button and workbench ways go to the float | 9 |
| let go on a docked float | 13 |
| in no list of pages | 5 |
| default float | 16 |
| floated workbench in Open (ruling) | 10 |
| settings (ruling) | 16 |
| hovers (ruling) | 18 |

2.1 **[reader] Item 4 gives two menu items the same word.** `floatItems` in `pane-view.ts` already gives a docked float an item with the label `t('ui.float')` that frees the whole float. Item 4 adds "Float" for one part, so a docked float of several parts would show "Float" twice with different results. "Move into New Window" has the same gap: part or whole is not said. Smallest change: say which act each word does, and dictate a second word where both stand.

2.2 **[brief] Item 8's text and picture disagree.** The text puts the icon "on each open row of Workbenches". The picture shows the floated row with `[reset][x]` only. Change: "on each open row that is not in a float".

2.3 **[brief] Item 4's "in the same order" does not match its own list.** `paneMenu` puts the pages choice (`...pageListItems(...)`, `pane-view.ts:199`) before Split right. Item 4 lists it after the float's items, as `floatMenu` has it today. Change: drop "in the same order" and keep the list.

2.4 **[reader] Decision 2 against the step line.** The line puts Make this a page "after Return to Page". Items 7 and 8 leave Return to Page out for a floated page. This goes to Axel as a visible choice, with its before and after.

2.5 **[brief] The brief carries no before and after lines.** `spec.md:65` says "The brief carries the lines word for word". `grep -ciE "before:|was:|before and after"` on the brief gives 1, and that hit is the report section's wording. They are needed for the menus, the row icons, the hovers, the mark, the two muted lines, the default float and the palette rows.

2.6 **[brief] The rail menu of a floated page is not stated.** Item 8 says "a rail button whose page is made". A floated page is made, yet it cannot be floated again. State that the item is absent there, or what it does.

2.7 No item goes against a ruling.

## 3. Premises

These hold: `Float`, `floatHost`, `LAYOUT_VERSION = 7`, `floatMenu`, `railMenu`, `parseFloats` with two shapes, `snapEdge` with `SNAP_PX`, `settleHidden`, `nested.ts` over `held.pages`, the `switchPage` callers (`terminal-host.ts:50` included), the named line counts and folder counts, and that no `.oculus` folder sets `floats:` (grep over `~/workspace/*/.oculus` and `research-hub/hubs/*/.oculus` with `--exclude=local.yml`, no output).

3.1 **[brief] Item 10's "the row's other end words" do not exist.** An open row of `Workbenches.svelte` is given `detail` and no `end`. The only `end` in that view is the warn glyph of a saved row. The muted end words are in `Pages.svelte`, class `.shown`. Change: "muted, as the time at the end of a row of Pages is".

3.2 **[brief] Item 10's "at its place by the order the list has" cannot be read from the state.** The open rows are `pages().flatMap(...)`, so the order is that of the page list, and item 5 takes a floated page out of that list. Name where it stands (for example after the open pages, in the order of the floats), and where Make this a page puts a page in the list.

3.3 **[brief] Missed readers of `pages()` that must also see a floated page:**
- `context.ts:274`
- `folder-opener.ts` `reset` (`deps.layout.pages().find(...)`)
- `createPageFlows`, `close` and `reset` (`navigation/pages.ts:533,583`)
- `resetAsk` through `pageNameOf`
- `PageLeaf.svelte:56` and `FoldedPane.svelte:47`, where `pageNameOf(pages(), id)` answers the empty text for a floated page, so the kept place of item 12 would draw a head with no name
- `history.svelte.ts:186`

3.4 **[brief] Callers that go to a page and then open on the page on screen.** `ActivityRail.openSettings` and `openWorkbenches` call `openRailPage(...)` and then `openView(..., currentPage().id)`. With System floated and the view held nowhere, the view would open on the page on screen. For Workbenches that page can be a workbench, which `openWorkbenches`' own comment forbids. `Catalogue.showTarget` has the same shape. Change: these open on the host the way led to.

## 4. Cases and checks

4.1 **[brief] A case with a wrong expectation: the workspace entry named `machine` that changes `size`.** `mergeRecords` in `src/lib/data/sources/config/merge/keyed.ts` replaces an entry whole ("each workspace entry replaces Oculus's entry of the same key"). `{ name: machine, size: 0.3 }` therefore takes the shipped float out and is itself left out, having no `root`. Change: the case's entry carries every field.

4.2 **[brief] "A repeated name is left out" has two readings.** Two workspace entries of one name are a problem of kind `repeated`, and neither is applied. Inside `parseFloats` the first can stay. State both.

4.3 **[brief] Guarded entries not named.** By the test paths in `guarded.md`:
- G25: palette page
- G77: `tests/state/system/apps/shell.test.ts`
- G108: `tests/shell/window/menu-answer.test.ts`
- G145: `tests/state/workbench/layout/open-keep.test.ts`
- G179: `tests/state/workbench/kept-lists.test.ts`
- G12, G13: config folder
- G79: `tests/state/workbench/layout/folder-opener.test.ts`
- G16: `tests/checks/tree/boundaries.test.ts`
- G102: two tabs saving within a second. The brief changes this behaviour through `rerun.ts`.

`tests/state/system/apps/shell.test.ts` is in none of Verify 2's paths, so name it there.

4.4 **[brief] The case "the main window's store and the window agree, and its title is the words of the active tab of its active pane".** The active pane is held in `attention.ts`, per window and unsaved, so the main window cannot know it. Change: the two stores agree on the tree, and the window's own title is the active tab of its own active pane.

4.5 No entry's test needs more than its input's shape changed, by reading the tests of 1.3. No case asks for a place the step does not change, except as 6.2 says.

## 5. The question

5.1 **[brief] Items with no case.**
- 2: one drawing
- 4: the menus' contents and order
- 8: the palette, the row icons, the rail menu, and floating a shown page
- 10: the rail's workbench menu
- 12: a press on the muted line
- 18: the hovers

Each could be missing with every case passing.

5.2 **[brief] Item 9 is tested for three ways only.** The digit, the catalogue, the palette, a session, an app, the status bar and history have no case. `switchPage` with a float's id does nothing today, so a missed way would fail silently.

5.3 **[brief] Three cases state no expected result:** "The page on screen floated with a page before it", "floated when it is the only page" and "Back and Forward across two parts of a float".

5.4 **[brief] The case for C showing A passes without a reload,** where the leaf is lost (6.4). Add a reload.

5.5 "The float in front" is held in `FloatLayer.svelte` alone, so only a look shows it. The case should name the look at landing.

## 6. Implied inputs

6.1 **[brief] A floated page with no saved tab is lost at the next save or reload.** Items 3 and 8 allow one: "in a pane with no tab too", and an empty documents pane stays. The version 8 case drops a float with "an empty tree". The code drops it in `readFloat` (`pane.tabs.length === 0` returns null), `checkFloatPane` ("holds no tab") and `lastingFloat` in `transient.ts`. A page whose only tab is transient goes the same way. `readFloat` also runs `delete pane.added; delete pane.documents`, which a floated page must keep. Change: a float with no tab is dropped only when it is no floated page, and a floated page keeps both marks. Add a case with a reload.

6.2 **[brief] Where a view opened from inside a float lands is not stated, and one case fails under today's rule.** `attention.touched()` never answers a float. `workbench-keys` `pageOf()` answers the page on screen for a float. `openRow` calls `openView(..., undefined, ...)`, so a file pressed in a floated workbench opens on the page on screen. The case says it lands in the float's documents pane. Item 1's "beside the tab being read" needs the same rule. Suggested text: "In a floated page the reader is in that page; in any other float a view opened with no place goes to the page on screen as today, and one asked for beside opens beside in the float."

These also read `currentPage()` and would follow the wrong page inside a floated page. None of them is in the write list:
- `src/lib/views/sources/files/Files.svelte:145`
- `src/lib/views/sources/files/sections/Timeline.svelte:83`
- `src/lib/views/sources/files/sections/OpenEditors.svelte:72`
- `src/lib/views/shared/latex/followed.svelte.ts:31`
- `src/lib/state/sessions/terminals.svelte.ts:376`
- `src/lib/state/sessions/terminal/composer/opening.svelte.ts:104,173,185`
- `src/routes/+page.svelte:254`

`terminal-lists.ts:211` and `open-session.ts:84` do too, and are in the list.

6.3 **[brief] "The float the reader was last in" (item 8) is held nowhere.** `touchPane` ignores a float. Name where it is kept, that it is per window and unsaved, and which float is meant after a reload.

6.4 **[brief] A place that shows a floated page is cleared at reload.** `embeddable`, `drawnBy` and the leaf check judge over `held.pages`, so a leaf naming a floated page is "unknown". Showing a page inside another while A floats can also make a loop through A that no check sees. Change: the leaf rules read the pages and the floated pages together, and a leaf whose floated page joins a dock (item 15) is cleared as for a closed page.

6.5 **[brief] Item 12 cannot hold for a float in a window of its own.** `load.ts` `adopt` keeps each window's own `current` (`held.current` when that page still exists). The float's window does not know the main window's page on screen, so page B can be drawn in both. Change: say "in one window", and state what a float's window draws.

6.6 **[brief] Make this a page picked in a float's own window does not show the page in the main window,** for the same reason. Item 6 says "and shows it". State what happens: the float's window closes, and whether the main window goes to the page, which needs a message to it.

6.7 **[brief] A second main window showing the page that was floated** falls to the envelope's `current` (`adopt`), not to "the page shown before it" (item 5). Give the expected result.

6.8 **[brief] Reset all pages can lose unsaved text and end terminals of a floated workbench or own page.** `resetAll` treats every float as replaced (`replaced = [..., ...held.floats]`) and takes the workbenches from `held.pages` only. `PagesReset.svelte` asks about `floatHosts(floats())`. Item 11 says these become pages again with their layout, but the case does not check their text, terminals and unique views. Item 11's "Its question names the unsaved tabs of every part of a float" is wrong for them, since nothing of theirs is lost. "A floated rail page goes, as other rail pages are remade" has two readings: gone, or remade as a page. State one.

6.9 **[brief] A terminal started in a floated workbench starts in the wrong folder.** `context.ts:274` answers `pageFolder` from `layout.pages()` only, and its caller falls back to the primary hub's folder. Item 5's "folder" needs a case: New in the Terminal tab of a floated workbench starts in the workbench's folder.

6.10 **[brief] A unique view on a page drawn only inside a float.** `holderOf` counts as drawn only what the page on screen draws, so asking for the view puts that page on screen instead of going to the float. This is inside item 9, and has no case.

6.11 **[brief] Docking.**
- `snapEdge` answers an edge for any point within 24 px of the area's edge or beyond it, left before right before bottom. A point near a taken edge but not over the docked float is stated nowhere, nor is which rule wins at the left end of the bottom dock.
- The dragged float lies under the pointer, so the pane below must be found by its rectangle.

6.12 **[reader] A floated workbench joined to a docked float (item 15) loses its layout without a question,** and it is not kept under Saved layouts as Close keeps it. State which.

6.13 **[brief] Rerun on another window's save.** An operation that names a pane of a docked float (item 13) needs an entry in `PATH_OPERATIONS`. Also state the result of Float this page run again when the other window has already floated that page: nothing.

6.14 **[brief] Return to Page of a part floated out of a float** (item 4) has no stated place: `from` names a page's pane today.

6.15 **[brief] A shipped float part whose unique view stays in a workbench is left an empty pane** by `claims.settle`. State that the part goes. Also state what a `root` with one empty pane beside a full one gives.

6.16 **[brief] Browser tabs.** `context.ts:799` opens the float with `window.open(address, '_blank')` and keeps no reference, and `browser-windows.svelte.ts` has no focus call. Bringing the tab forward needs one or the other. Name the route, and what the reader sees when the browser refuses.

6.17 `shownTrees` (`palette.ts:737-750`) does not visit the pages shown inside a float, so their open files are missing from the file list. **[brief]**

6.18 **The settings editor needs no new code for the nested `root`,** by reading. `described_by: layout_nodes` with `holds: record` is already drawn for `arrangements` and `workbench`, and `readFamily` reads a record inside a card. Not run.

## 7. ADRs

`ls docs/adr` gives `ls: docs/adr: No such file or directory`. The brief's statement is right.

Findings: none

## 8. Dictated text

| Text | Result |
| --- | --- |
| "Float this page", "Make this a page" | holds; neighbours are "Return to Page" and "Move into New Window", which use title case (8.1) |
| "in a float" (mark) | holds; matches `reset_float_tab: 'Tab: {0}, in a float.'` |
| "Shown on the page on screen", "In a float" | holds |
| "Rename", "Reset to its arrangement", "Reset layout", "Close", "Reopen", "Delete layout" | holds; equal to the words already in `config/text/views/system/workbench.yml` |
| the YAML entry | holds in shape; reads as an arrangement's |

8.1 **[brief] Case of letters.** The float's menu already mixes "Dock Left" and "Return to Page" with "Close pane" and "Maximise pane". The new words follow the second form and stand directly under the first. The step line and ruling dictate them as written, so this is a note only.

8.2 **[brief] Words made false and not dictated.**
- `ui.float_label: Floating pane`, the name of a float for a screen reader, once a float has parts.
- `workbench.reset_floats: 'Floats: replaced by the ones the config ships.'`, once a floated workbench or own page becomes a page again.
- `config/options/layout.yml:83`: "overrides a float by its view", "{ view: <view>, removed: true }".

Dictate the first two. They are read by the user.

8.3 **[brief] The icon is not named.** Item 8 leaves the glyph to the builder with two conditions. `spec.md:64` asks for every visible part in plain words, so name the glyph, or list it as a before and after line.

## Declined to judge

- Whether the shared drawing, drag and docking look right beside their neighbours: only a page shows it.
- Whether the size limits can be met, beyond the counts in 1.6 and 1.7.
- Whether `layout_nodes` draws well inside a float's card in Settings: read, not run.
- Whether a browser lets the tab of a float be brought forward from another tab: not run.
- Whether the shipped float's tabs should be pinned as every shipped arrangement's are. They are not today, and no ruling says.
- Older rulings on floats in `plan.md` were found by grep over lines 2041 to 4321 and read there, not in the closed logs they point to. Z184 (`plan.md:2313`), "a float takes no attention and has no maximise", is the one this step goes against. The ruling "O237 float layouts" is later and covers maximise. For attention, see 6.2.

## Closed (the session's change to the brief for every finding above, made before the preparation commit)

Each finding corrects the brief inside the step's line, so none is an open item under the ruling "Brief check scope"; the added paths carry behaviour the line already asks for (open item 374). The findings marked [reader] are closed under automode and booked in `choices.md`.

- 1.1, 1.2: "Paths this step writes" and checks 1 and 2. 1.3, 1.4, 1.6, 1.7: "What is on the tree", with the paths of 1.4. 1.5: check 8 and item 19. 1.8: item 8 and decision 7, with a case. 1.9: with 6.2.
- 2.1: item 4 and decision 8: the float's own items act on the whole float. 2.2: item 8. 2.3: item 4. 2.4: item 7 and decision 2: the ruling "O237 action places" puts the action in the float's menu and names no place in it, and the brief's before and after lines say it. 2.5: the section "What a reader sees, before and after". 2.6: item 8.
- 3.1, 3.2: item 10 and item 6. 3.3: the premise on what looks a page up, and item 1. 3.4: item 9, with a case.
- 4.1, 4.2: item 16 and its case. 4.3: the paragraph on tests and check 2. 4.4: the case. 4.5: nothing to change.
- 5.1, 5.2, 5.3, 5.4, 5.5: the cases.
- 6.1: item 3, the premise and a case. 6.2, 6.9: item 1, the paths and a case. 6.3: item 8. 6.4, 6.5, 6.17: item 12. 6.6: item 6. 6.7, 6.13: items 5 and 15. 6.8: item 11, with a case. 6.10: item 9. 6.11: item 13, with a case. 6.12: item 15 and decision 9, with a case. 6.14: item 7. 6.15: item 16, with a case. 6.16: item 9. 6.18: nothing to change.
- 8.1: the words are the ruling's. 8.2: item 19. 8.3: item 8 names the icon.
- Dictated lines added: the two command names, the two reasons, the notification, "Float" for `ui.float_label`, `workbench.reset_floats` and the before and after lines. Each holds against `spec.md`: plain words, ASCII, no history, the words of the views around them.

Agent usage: a58832e04fd680b98, claude-opus-5-6, 222273 tokens, 77 tool uses, 7.5 minutes.
