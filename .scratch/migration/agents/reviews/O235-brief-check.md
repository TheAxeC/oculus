# O235 brief check

## Names

Commands run on main at 261280896, from `~/workspace/oculus`.

- `git grep -n "status_groups" -- . ':!.scratch'` prints nothing. The key is new and has no hits.
- `git grep -n "LEFT_ITEMS\|RIGHT_ITEMS\|STATUS_ITEMS\|isStatusItem\|itemName\b" -- src tests config docs utils README.md CLAUDE.md` finds hits only in `src/lib/shell/status/StatusBar.svelte` (60-62, 130, 132, 149) and `src/lib/shell/status/status-items.ts` (39, 54, 82, 85, 88, 144-145). All of them are inside the write list.
- `git grep -n "status_bar.hidden\|statusHidden\|setStatusHidden" ...`, the hits outside the write list:
  - `src/lib/state/shared/words/appearance.ts:157,359` reads `node.status_bar.hidden`. It stays true: the key does not change, and `group:<name>` is still a string.
  - `utils/shots/hub.mjs:89-110` holds `HIDDEN_ITEMS` (host, usage, sessions, language_server, interpreter, linter, blame, bell) and the comment "Every other item draws the copy: its repository, branch and sync, ... its HPC state ..., the page's connection". The ids still hide members, so the list still works. The comment becomes partly false: those items are drawn as the Repository and Connections groups, no longer as items of their own. `utils/` is outside the write list.
  - `tests/state/workbench/options-pages.test.ts:177-184` (`setStatusHidden('clock', true)`) stays true.
- Item ids used outside `src/lib/shell/status/`:
  - `utils/shots/hub.mjs` (above).
  - `docs/HELP.md:86-92`. "The repository, branch and sync items follow..." stays true as a description of the members. "The bar's right-click menu hides or shows an item" stays true but no longer covers groups. Under spec.md:75 this page is not rewritten by the step.
  - `docs/apps.md:258`, "The reader can hide an item from the bar's menu", stays true.
- App name: `grep -rn setName src tests` finds only `src/desktop/app.ts:70`. `release-steps.ts:17` `NAME = 'oculus'` and `release.ts:47` `BUNDLE_ID = 'local.research.oculus'` stay lowercase, as the brief says. No test in `tests/server/desktop/` names `setName`.
- The word "oculus" (`grep -rIlw oculus <dir> | wc -l`) gives config/text 29, docs 8, src 709 and tests 380, which match the brief. Hits outside the write list:
  - `utils/`: 11 files, 46 hits (`grep -rIcw oculus utils | awk ...` = 46). They include:
    - prose words such as "Draw oculus's diagrams" (`utils/diagrams/diagrams.mjs:2`) and "# oculus's folder." (`utils/unused-exports.sh:9`);
    - messages printed to the user: `utils/shots/shots.mjs:92` "No oculus checkout holds this file ...", `:245` "Building oculus with npm run build.";
    - text the converter writes into a generated file: `utils/migrations/convert-vscode-themes.ts:255,260` "oculus base:" and "Added by oculus:". These land 21 times in `src/lib/themes/vscode.css` (`grep -c` = 21), which is in the write list but generated from `utils/`. The rename makes all of these hits false, and none of them can be changed.
  - `vite.config.ts:473`, the comment "the folder oculus's `git.worktrees_dir` names": made false, outside the write list.
  - `.oculus/project.yml`: `id: oculus` and the URLs are identifiers; its `title` already reads "Oculus".
  - `package.json:2` "name": "oculus" stays, as ruled.
- Words the software shows in `src`, inside the write list, that item 10 leaves out because it limits `src` to "comments, test titles and the expectations of changed sentences":
  - `src/desktop/main.ts:24`, a dialog: "oculus did not start: ...";
  - `src/lib/server/root/process/start/first-run.ts:106`: "oculus needs";
  - `src/lib/server/machine/lsp/choices.ts:247`, `svelte-adapter.ts:23`, `pyright/adapter.ts:38`: " under the oculus folder", which goes into `note`;
  - `texlab/adapter.ts:29`: "on the PATH oculus was started with";
  - `clangd/cpp-file.ts:158`: "a compile database oculus found";
  - `debug/launch/read.ts:205`: "the oculus adapter";
  - `src/lib/server/accounts/connect/actions.ts:129`: `<title>oculus</title>`;
  - `markdown/diagnostics.ts:62`: `source: 'oculus'`, the source the Problems view shows;
  - `recover/local.ts:279` and `recover/cluster.ts:310,383`: "oculus Recover: ...";
  - `src/lib/server/files/fs/bookmarks.ts:43`: "# The hub's bookmarks, written by oculus from the Files view.", a string written to disk.

  The ruling covers every word that names the software, so the brief's rule leaves each of these lowercase. That is a narrower job than the ruling asks for.

## The step line

The plan's O235 line (plan.md:2030) and the rulings it names, mapped to "What to build":

- Ruling 969:
  - Q1 (b) is item 3, Repository.
  - Q2 (b) is item 3, Connections.
  - Q3 (a) is item 1, as amended by 994 Q3.
  - Q4 (a) is item 7.
  - The group members are item 1's yaml.
  - "A press opens a menu, one row per member, showing and doing what the member does" is item 5.
  - The warning colour and the hover naming the member are item 4.
  - The items that keep their place and the left-to-right order are item 2.
- "Oculus with a capital O" is item 10.
- "O235 additions" are items 8 and 9.
- Ruling 994: Q1 is the File members in item 1; Q2 is item 6; Q3 is item 1; Q4 is item 8; Q5 is item 9.
- The macOS menu-bar name in item 10 comes from the before/after lines in plan.md:2032 (open item 994's tail), which Axel closed.

Parts of the line or rulings with no requirement, or a requirement that contradicts them:

- Ruling 969 Q3 says the setting holds "every group in its order". Item 2 places each group at its first member's place, and item 6 orders the right-click menu by the bar. Nothing reads the list's order, so the ruled "in its order" has no effect.
- The before/after lines are in plan.md:2032. The brief does not carry them, which spec.md:63 requires word for word. There are also no before/after lines at all for Collapse All, the "Folders and primary hub" section or the right-click menu.

Requirements no ruling covers. Each is a visible shape, so each needs Axel or must be listed as a decision:

- Decision 2, `group:<name>` as a value written into the workspace file's `status_bar.hidden`. This is a config vocabulary, which spec.md:18 and the hub rules treat as a user-visible shape.
- Decision 1, the place of the Settings row (Appearance, Status bar).
- The shape of the Settings row for `status_groups`: how a list of `{name, glyph, members}` is edited.
- The shipped glyphs `repositories`, `server` and `language`. They match the drawing's section 5 card, but no ruling names them.
- Item 3, "Any other group a workspace sets: the words of its first member that draws". It is not in the brief's decision list.
- Item 3, "oculus: <commit>" for a detached head.
- Item 8, "drawn for every scope".

## Premises

Each premise rerun:

- Bar files: `wc -l` gives StatusBar.svelte 466, status-items.ts 164, Menu.svelte 254. `ls src/lib/shell/status | wc -l` prints 8. Holds.
- `config/defaults/behavior.yml:1039` is `status_bar:` (hidden/quiet/repository at 1040-1042). `config/options/behavior.yml:1939` is `status_bar.hidden:` (1939-1943). `ui.svelte.ts:405` and `:505` match. `research-hub.yml:30` is `status_bar:` under `settings:`. Holds.
- `glyphs.yml:85 flag: "|>"`, findings `glyph="warn"` at StatusBar.svelte:282, `ExplorerActions.svelte:93 glyph="collapse_all"`. Holds.
- The warning tones are as stated (RepoItems.svelte:240, LanguageItems.svelte 45/59/74, hpc `warning`). `usageWords` is at status.ts:250. Holds.
- Submenus: SourceItems.svelte:66-78 `items: widths(...)`, and MenuList.svelte:209-255 `DropdownMenu.Sub`. Holds.
- `workspace-layer.ts:1-21` holds. One thing the brief does not state: `familyKind` (lines 63-68) lays a list of records whose option names `key:` over oculus's list entry by entry. So "sets it whole" holds only if the option has no `key:`.
- Settings.svelte is 530 lines, and `WorkspaceRows` is at 461-462. List.svelte `TreeSection` is at 160 and 212, Header.svelte is 143 lines, WorkspaceRows.svelte is 306. `workspace_primary` is at 147 and `workspace_folders` at 150. Holds.
- `app.ts:70 app.setName('oculus')`, `release-steps.ts:17 NAME`, `release.ts:105,120,131`, `types.d.ts:407-415 extendInfo`. These hold as written.
- **A premise that does not hold.** `extendInfo` cannot set `CFBundleName` and `CFBundleDisplayName`. In `node_modules/@electron/packager/dist/mac.js`:
  - line 262 runs `extendPlist(this.appPlist, this.opts.extendInfo)`;
  - line 271 then runs `updatePlist(...)`, which at lines 186-191 assigns `CFBundleDisplayName: displayName` (the executable name, `opts.executableName || opts.name`, platform.js:53-54) and `CFBundleName: sanitizeAppName(name)`;
  - the bundle folder is `${sanitizeAppName(this.appName)}.app` (mac.js:144).

  With `name: NAME` ('oculus'), both keys are overwritten with "oculus". Setting `name` to 'Oculus' would make the folder `Oculus.app`, against the ruling's `oculus.app`. Item 10's release mechanism as written leaves the menu bar reading "oculus".
- **A premise that does not hold.** Item 3 says "a chevron, as the bar's other menu items draw". The bar's menu items draw no chevron: `MenuOpener.svelte:109-116` draws the glyph and `{words}` only. The drawing adds one (`.chev`), so drawing it means a change to `src/lib/ui/menu/trigger/MenuOpener.svelte`.
- **A premise that does not hold.** The Menu opener cannot take the warning tone. `grep -n "warning" src/lib/ui/menu/*.svelte src/lib/ui/menu/*.ts` prints nothing, and StatusBar.svelte:444-448 says "the status MenuOpener reads the fill" only. `MenuItem` (menu-items.ts:19-78) has no warning tone for a row; `tone` is a dot.
- **A premise that does not hold.** The opener's `words` is a plain string, so Repository's "behind and ahead counts with their glyphs" cannot be drawn inside a status Menu.
- **A premise that does not hold.** A `MenuItem` with `items` "is never a pick itself" (menu-items.ts:62-66). A group row in the right-click menu cannot both carry the group's check and open its members' list, as item 6 asks.

  The last four points (chevron, warning tone, plain-string words, the row that cannot carry a check) all need `src/lib/ui/menu/`, which is not in "Paths this step writes".
- "Run from `~/workspace/oculus` (the worktree)": that is the main checkout. spec.md:32 says never there. O234's brief says "the root of the worktree". The brief also names no base copy, which spec.md:33 and :92 need for `diff -rq` and for the `utils/unused-exports.sh` comparison.
- "each output piped through the filter the rules file names": `grep -n -i "filter\|pipe" spec.md` finds no such filter.
- Verify item 1's test folders: `ls tests/views/shell` and `ls tests/desktop` both print "No such file or directory". The desktop tests are in `tests/server/desktop/` (platform-steps.test.ts holds `/apps/oculus.app`).
- The `status_groups` check falls under guarded.md G13 ("one case per setting reader"). The brief names neither G13 nor a test file. `tests/data/sources/config` already holds 10 entries (`git ls-files ... | wc`), so a new file must go in a subfolder such as `settings/` (7 entries).
- `~/queue.md` (case 1): `ls ~/queue.md` reports no such file, and neither do research-hub/queue.md, hubs/main/queue.md or ~/.oculus/queue.md. The only queue.md is `~/workspace/oculus/.scratch/migration/queue.md`. The drawing calls the oculus tab's file "~/queue.md".
- docs: `docs/adr` (below). The diagram hits are paths only (`docs/diagrams/layers.dot:16` "serve/oculus.js"), and `utils/diagrams/diagrams.mjs` is outside the write list, so `npm run diagrams` changes no word.

## Cases and checks

Cases inconsistent with spec.md:

- Case 1 says "Checked on a run of the page the report quotes". spec.md:68 says "A builder runs no page ... whatever a brief says", and spec.md:70 says a DOM behaviour is seen at the landing look. The same holds for every case about drawing, presses, menus, hover and fold: cases 1-7, 9, 11, 12, the Python File menu, no File item, Collapse All, and the Workspace section. The brief never says these are proven at the look on landing.
- Case "A Python file with its server" lists "Language, Language server, Interpreter, Linter, Indentation, Encoding, Line endings in the group's member order". The member order of item 1 is indent, encoding, line_ending, language_server, interpreter, compile_database, svelte_config, linter, language. The listed order is the drawing's row order (artifact `MENU_ROWS.file`), which contradicts item 5's "in the group's order".
- Case "Usage down": "Connections reads "usage down"". Item 3 says each member is named by "the member's name", and `statusbar.item_usage` is "Usage". The words would then be "Usage down".
- Case "The release's Info.plist": "or by reading release.ts where no test covers it". A reading passes while the packager overwrites both keys (see Premises).

Cases asking the builder to check a place the step does not change:

- `config/text/ui.yml:48` keeps ".oculus/config.yml".
- `LanguageItems.svelte:272` keeps `'oculus.lint.rerun'`.
- `package.json` keeps the name.

These are checks of unchanged lines. They are harmless, and are listed as asked.

## The question

- Item 1: the G13 test of the check can prove the findings. "the rest applied" for a workspace-set value can still fail without being caught, because `valueProblem` (catalog/value-rule.ts) may refuse the whole value, and then oculus's value stands (workspace-layer.ts:15-18). Only a case over the workspace layer would catch that.
- Item 2: yes, it could pass without the goal. Reordering `LEFT_ITEMS` passes by reading, and the placement rule for a workspace's own groups is seen only at the look.
- Items 3, 4, 5, 6, 8 and 9: yes. Each can be reported done by reading, and each needs a DOM. The look on landing is the only proof, and the brief does not name it.
  - Items 4 and 5 additionally cannot be met inside the write list (the warning tone and words in `ui/menu/`).
  - Item 6's group row cannot carry a check and a submenu.
- Item 7: no.
- Item 10:
  - The check `grep -rIn "\boculus\b" config/text README.md CLAUDE.md docs` (546 lines today) does not cover `config/options`, `config/defaults`, `config/schemas`, `src` or `tests`. It passes with every source comment unchanged.
  - The release check passes by reading while the plist still says "oculus".
  - The words shown to the user in `src` (see Names) are outside the rule, so they pass while the goal is not reached.
- Case "status_bar.hidden: [host] set before the step": it passes on the unchanged tree today, because the host is hidden as its own item. Only the look shows it left out of Connections.

## Implied inputs

Each with the result the rulings imply.

**Saved hides and group values**
- A saved `status_bar.hidden` with `host`: the host is left out of Connections' words and menu, and its right-click row under Connections is unchecked (994 Q2).
- Hidden repository, branch and sync, or every member of any group: the group has no member to draw and is not drawn (item 3). The right-click still lists the group, with its members unchecked.
- `statusHidden()` null, no settings installed (StatusBar.svelte:110-113): every item and group is hidden, as today.
- Workspace `status_groups: []`: no groups, so every item stands in its own place. The brief does not say whether an empty list is valid or a finding.
- A value that is no list: by the `command_center` precedent, a finding and the shipped groups. Not stated in the brief.
- A group with `members: []`: never drawn. Whether it is a finding is not stated.
- An empty `name`, or two groups with the same name: both give the same hide key `group:<name>`, and a heading with no words. Not covered.
- A member listed twice in one group: not covered. Only "in two groups" is.
- A member in two groups: which group keeps it is not stated (presumably the first).
- A renamed group loses its saved hide. No migration code is allowed (spec.md:43), so the old `group:<old>` stays in the list, unused.

**Members and placement**
- A group mixing left and right items, for example host and language: it stands at host's place on the left, and its source-tab members draw only while a source tab is on screen.
- An app's status item `<view>/<item>` as a member: it is no bar item, so a finding. App items keep their own rows (item 6).

**Connections words and warning tone**
- The socket is `connecting` at every page load. "not open" would put Connections in the warning tone on each load; 969 and the plan's line say "not connected". The words would be the server's name and its word "waiting" (statusbar.yml:89).
- HPC in the warning tone while one cluster's queue is current: words for both "HPC <failure word>" and "HPC <n> running", or only one. Not stated.
- Usage "logged out" or "no refresher": not attention (item 4 names "down" only).

**Debug and keyboard**
- The debug orange bar over a group: the group in the warning tone must take `--status-warning` (bold ink), as ToolButton does. The Menu opener reads only `--status-hover` (StatusBar.svelte:444-455), so this needs `ui/menu/`.
- The keyboard walk: the group opener stands in markup order at its place, Tab walks left to right (StatusBar.svelte:42-43), and submenus open by arrow keys (bits-ui).

**Rows that act**
- Sync from the menu: the confirm is drawn by RepoItems' Portal (RepoItems.svelte:287-300). The focus after the confirm must return to the group's button.
- Sync while running: the sync row turns and the Publish row waits, disabled (RepoItems.svelte:255-285).
- The repository picker as a submenu: its heading (`headingWords`, RepoItems.svelte:98-119, a `MenuGroup` heading) has no place in a `MenuItem.items` submenu, so the heading "what a pick comes to while a file or workbench decides" would be lost.
- The linter submenu: each linter's warning tone and tip (LanguageItems.svelte:211-247) as its row's tone and hover.

**Status groups option and Settings**
- The `status_groups` option needs no `key:` field. Otherwise `familyKind` merges the workspace's groups by key with oculus's, and they are not replaced whole.
- The `status_bar.hidden` option help (config/options/behavior.yml:1942) says "each by the id the bar gives it". With `group:<name>` it must be rewritten.
- Collapse All: the fold keys live in the tab's `folded` (pane-fold.ts:35-58), shared across scopes, so a group id present in two scopes folds in both. A search reopens folds once per query (List.svelte:125-129).
- The "Folders and primary hub" section:
  - Its fold id must not collide with a group or section id.
  - Whether it is drawn at group depth (0) or section depth (1, `depth={1} noTopLine`) is not stated.
  - Whether it appears in the table of contents (`Contents`, `toc`) is not stated.

**Name hits**
- Name hits in test fixtures (YAML or strings a test asserts): the expectation changes only where it quotes a changed sentence.
- Strings written to disk: `bookmarks.ts:43`, and the recover script header "# oculus Recover:". By the brief's rule they stay. By the ruling they are words.
- The hub's own files (the workspace file's comment "the folders oculus opens", line 1) are hub data a builder may not write.

## ADRs

`ls docs/adr` prints "ls: docs/adr: No such file or directory". The configuration's `standards` is `[.scratch/migration/agents/spec.md]` (orchestrator-state.md:11). This matches the brief's line 5.

## Dictated text

Each found with `grep -n "<text>" .scratch/migration/agents/briefs/O235.md`. The brief has no characters outside ASCII (`LC_ALL=C grep -n '[^ -~]'` prints nothing).

| Line | Text | Verdict |
|---|---|---|
| 26-31 | the yaml block | Holds: ASCII, one entry per line. Glyphs `repositories`, `server`, `language` exist (glyphs.yml:101, 194, 202). The ids exist in status-items.ts. |
| 35 | "oculus: main" | Holds: the repository's folder name, which is a path word. |
| 36 | "usage down" | Breaks the brief's own rule ("the member's name"): `item_usage` gives "Usage down". It matches ruling 969 only if new catalog words are written, which the brief does not say. |
| 36 | "server closed" | Breaks the catalog: `statusbar.server_closed: down` (statusbar.yml:88). The server item never reads "closed". |
| 36 | "HPC <n> running" | Holds. It needs a new catalog line, since `hpc_live` is "{0} running, {1} pending". |
| 41 | "Branch: main (switch branch)", "Usage: down" | Hold, taken from the drawing. |
| 44 | "Collapse All" | Holds. It matches `search.yml:16`; the key goes in the Settings group's file. |
| 45 | "Folders and primary hub" | Holds, sentence case like "Status bar" and "Closed folders". |
| 46 | "Oculus" / "Oculus's", "Quit Oculus", "About Oculus" | Hold. |
| 106, 62 | "Oculus runs on {0} and is served at {1}. Open Status." | Holds. |
| 107 | "each with the name of Oculus's config file" | Holds. It matches hub-keys.ts:12. |
| 108 | "# Oculus" | Holds. |
| 102 | `group:<name>` | Holds as text. It is an unruled vocabulary value (see The step line). |

## Size and folder counts

Counts from `wc -l` and `git ls-files <dir> | cut -d/ -f1 | sort -u | wc -l`:

- `src/lib/views/system/workbench` holds 10 entries. No file from the Settings.svelte split can go there.
- `settings/` holds 9 entries, so it has room for one new entry. "the files the split of Settings.svelte makes" must be at most one new file there, or go in a new subfolder.
- `src/lib/shell/status` holds 8, so 2 new entries are allowed, as stated.
- `config/sources/config/sections` holds 8.
- `tests/data/sources/config` holds 10. A new test there must go in a subfolder.
- `src/desktop` holds 10, so no new file there.
- Sizes:
  - Settings.svelte is 530 and must reach 520 or less.
  - StatusBar.svelte is 466, close to 520 once the groups are added.
  - status.ts is 729 of 880.
  - ui.svelte.ts is 661.

## Contradictions

- Item 5 ("in the group's order") against the Python File menu case and the drawing's row order.
- Item 3's chevron "as the bar's other menu items draw" against MenuOpener.svelte:109-116.
- Items 4 and 5 (the warning tone on the opener and on rows, glyph counts in the words) and item 6 (a group row that is both a check and a submenu) against the write list, which lacks `src/lib/ui/menu/`.
- Item 10's `extendInfo` against packager mac.js:262-271.
- Item 10's scope (src comments only) against ruling "Oculus with a capital O" (every word).
- Item 10's `docs/` "every page" against spec.md:75, which bans rewriting HELP.md, data-map.md and decks.md except a line Axel ruled into the brief. The brief should say the ruling brings the name into those three pages, or that they are excluded.
- Item 10 against the write list: `utils/` and `vite.config.ts` are missing, and `src/lib/themes/vscode.css` is generated from `utils/`.
- Case 1's page run against spec.md:68.
- Verify item 1, "Run from ~/workspace/oculus", against spec.md:32.
- spec.md:61 asks for a mockup beside the neighbours for every new visible part. Collapse All and the "Folders and primary hub" section have none; only the bar has the drawing.

## Declined to judge

- Whether each of the 709 src and 380 tests files' hits is a name in words or an identifier. They were not enumerated one by one: that is the builder's line-by-line reading, and the brief's rule decides it. The literals and utils hits listed above were found by a filtered grep, not a full read.
- Whether bits-ui renders a `DropdownMenu.Sub` correctly inside a Context Menu root for the right-click member lists. Not run; it needs a page.
- How `valueProblem` treats a records list with one bad entry. The rule file was read only to line 40.
- The drawing's sections 1, 2, 6 and 7 against today's bar, and the measured widths. Only the parts that bear on items 3 to 5 were read.

Usage: a39aafd9faf2fbf33, claude-opus-5-5, 249827 tokens, 73 tool uses, 485 s

## Closed

The step stopped at this check on open item 995 (the right-click menu's group rows, and where a group's hide is kept), ruled Q1 (a), Q2 (a) (ruling 995); the brief written after the ruling carries it in items 6 and its case. The brief was restored to main's copy at the stop; the brief written after the ruling closes the other findings as follows.

- Names: the words of the software in `src` (dialogs, the Problems view's source, the Recover header, the bookmarks file's header, the LSP notes), `utils/` and `vite.config.ts` are brought into item 10 and the write list, `src/lib/themes/vscode.css` regenerated from `utils/migrations/convert-vscode-themes.ts`; `utils/shots/hub.mjs`'s comment rewritten; `docs/HELP.md`, `docs/data-map.md` and `docs/decks.md` take the name under ruling "Oculus with a capital O", which brings it into them; the `status_bar.hidden` option's help rewritten for groups.
- The step line: the before and after lines of open items 994 and 995 carried word for word; the order of `status_groups` gives the order of the groups in the Settings row and in the right-click menu.
- Unruled shapes: the Settings row of `status_groups` takes the records control the options already use; the shipped glyphs are the drawing's (`repositories`, `server`, `language`); a workspace group's words and the detached head's words listed as decisions; Collapse All drawn for every scope listed as a decision; `group:<name>` goes to Axel in open item 995.
- Premises: the release sets the menu bar's name by rewriting `CFBundleName` and `CFBundleDisplayName` in the packaged `Info.plist` after the packager runs (`mac.js:271` overwrites `extendInfo`), the bundle folder staying `oculus.app`; the group's item draws no chevron, as the bar's other menu items draw none (the neighbours rule of spec.md:61); the menu opener's warning tone, a row's warning tone, glyph counts in the opener's words and a heading in a submenu are built in `src/lib/ui/menu/`, added to the write list; the workspace option has no `key:` field, so the workspace file sets it whole.
- Verify: run from the worktree's root, with the base copy named; test folders corrected (`tests/server/desktop`, the shell tests where they are); the check of `status_groups` tested under G13 in a subfolder of `tests/data/sources/config`; the grep check widened to `config`, `src`, `tests`, `utils`.
- Cases: every case a page shows names the look on landing as its proof; the File menu case lists the rows in the group's member order; Connections' words come from new catalog lines ("usage down", "server down", "HPC 4 running"); the server counts as needing attention only while the socket is closed, not while it connects; the release case checked by the step test of the plist rewrite; the checks of unchanged lines dropped.
- Implied inputs: an empty `status_groups` list is valid and draws every item in its own place; a value that is no list, a group with no members, an empty name, two groups of one name, and a member twice in a group are findings, the first group keeping a member named in two; an HPC warning and running jobs both said; the confirm of the sync row gives the focus back to the group's button; a repository picker's heading kept in its submenu.
- Size and folders: the split of `Settings.svelte` adds at most one file to `settings/` or a new subfolder; no new file in `src/desktop` (`release-steps.ts` takes the plist step).
- Dictated lines added after the check, each held against spec.md (ASCII, catalog words, plain sentence case): "Show <name>" and `group:<name>` (ruling 995's words), "server down" (`statusbar.server_closed` "down" after the short name), "Folders and primary hub" and "Collapse All" (rulings 994 Q4 and Q5), the before and after lines of open items 994 and 995 copied under "Visible changes": hold.
- Mockups: sections 8 and 9 of the drawing https://claude.ai/artifact/VC7K3DTMJSVJ5gUuDpXm7N, drawn from the Settings view on 8790.
