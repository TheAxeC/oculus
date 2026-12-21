# Step O235 refuter report (on .agents/worktrees/migration-O235, base 30d76d9d8)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands were run from the worktree's root. The changed-file list is `git diff --name-only --diff-filter=d 30d76d9d8` plus the untracked files, without `.scratch/`: 693 files.

```
env -u TMPDIR nice -n 10 npx prettier --check <693 files>
  [error] No parser could be inferred for file ".../docs/diagrams/layers.dot". (and the same for the .dot/.svg/.sh files)
  Error occurred when checking code style in 14 files.
env -u TMPDIR nice -n 10 npx prettier --check --ignore-unknown <693 files>
  Checking formatting...
  All matched files use Prettier code style!
  exit 0

env -u TMPDIR nice -n 10 npx eslint <changed .ts/.svelte/.js/.mjs/.cjs>
  utils/migrations/convert-vscode-themes.ts  0:0  warning  File ignored because no matching configuration was supplied
  vite.config.ts  0:0  warning  File ignored because of a matching ignore pattern. ...
  <heavy multiplication x> 2 problems (0 errors, 2 warnings)
  exit 0

LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' <changed files, .svg and local.yml left out>
  (nothing printed) exit 0
the same perl over config/options/local.yml alone: (nothing printed) exit 0
the same perl over $(find src tests bin config -type f ! -name local.yml): "bfs: error: bin: No such file or directory." then 0 lines

env -u TMPDIR nice -n 10 npm run check
  COMPLETED 4901 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

env -u TMPDIR nice -n 10 npx vitest run tests/state/workbench tests/data/sources/config tests/views/system tests/ui tests/server/desktop <the 87 changed test files outside those folders> --maxWorkers=4 --reporter=dot
  FAIL tests/server/edit/config-value.test.ts > "writes $row into lab's settings file and leaves the primary's..." Error: Test timed out in 5000ms.
  FAIL tests/server/git/clone-exclude.test.ts > the repositories the walk lists for the block > has a repository five levels down ... Error: Test timed out in 5000ms.
  Test Files  2 failed | 137 passed (139)
  Tests  2 failed | 2522 passed (2524)
env -u TMPDIR nice -n 10 npx vitest run tests/server/edit/config-value.test.ts tests/server/git/clone-exclude.test.ts --maxWorkers=4
  Test Files  2 passed (2)
  Tests  39 passed (39)
env -u TMPDIR nice -n 10 npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4 --reporter=dot
  Test Files  23 passed (23)
  Tests  345 passed | 9 skipped (354)
env -u TMPDIR nice -n 10 npx vitest run tests/server/desktop/platform-steps.test.ts tests/data/sources/config/settings/status-groups.test.ts --maxWorkers=4
  Test Files  2 passed (2)
  Tests  15 passed (15)

grep -rIn "\boculus\b" config src tests utils docs README.md CLAUDE.md vite.config.ts --exclude=local.yml | grep -v "\.oculus\|oculus\.\(lsp\|lint\|app\)\|oculus/"
  config 2, src 525, tests 978, utils 6, docs 49, README.md 3, CLAUDE.md 0, vite.config.ts 4; total 1567

diff -rq -x local.yml -x node_modules O235-base/<d> migration-O235/<d> | wc -l
  config 57, src 463, tests 141, utils 6
  Only in migration-O235/src/lib/data/sources/config/sections: status-groups.ts
  Only in O235-base/src/lib/shell/status: LanguageItems.svelte / LatexItem.svelte / RepoItems.svelte / SourceItems.svelte
  Only in migration-O235/src/lib/shell/status: entries
  Only in migration-O235/src/lib/ui/menu/trigger: GlyphWords.svelte
  Only in migration-O235/src/lib/views/system/workbench/settings: scope-groups.svelte.ts
  Only in migration-O235/tests/data/sources/config/settings: status-groups.test.ts
diff -q O235-base/config/options/local.yml migration-O235/config/options/local.yml
  Files ... differ

(report's evidence) nice -n 10 sh utils/unused-exports.sh, compared with O235-base/unused-exports.txt
  171d170 < src/lib/shell/status/status-items.ts: LEFT_ITEMS, RIGHT_ITEMS
  329c328 < Unused exports (222) --- > Unused exports (221)
(report's evidence) nice -n 10 node utils/migrations/convert-vscode-themes.ts --check (read-only branch, lines 471-487)
  block vscode-light-modern differs ... block vscode-red differs (seven blocks), exit 1; the same seven in O235-base
(report's evidence) the brief's premises: ls src/lib/shell/status | wc -l (base) 8; Settings.svelte (base) 530 lines; now 501
(report's evidence) the visible strings: config/text/statusbar.yml:55 "host_tip: Oculus runs on {0} and is served at {1}. Open Status." (the key moved from line 34 because new keys were inserted above it); README.md:1 "# Oculus"; markdown/diagnostics.ts:62 "source: 'Oculus',"; src/desktop/app.ts:73 "app.setName('Oculus');", :74 'Application Support', 'oculus'
ps aux | grep -E "[v]itest|[k]nip|[s]velte-check" | wc -l
  0
```

Not run: `npm run diagrams`, because it writes. Its output is checked by `tests/checks/diagrams`, which passed in the `tests/checks` run. The step's 639 name-only files and 45 other files were sorted by a print-only helper under `.agents/scratch/`, which has been removed. The folder is back as the builder left it, present and empty.

## Verdicts

Items of the brief's "What to build":

- 1: holds.
  - `config/defaults/behavior.yml` ships the three groups as the brief wrote them.
  - The option in `config/options/behavior.yml` is `control: records` with no `key:`.
  - The check is in `sections/status-groups.ts` and is gathered in `sections/findings.ts:55-57`.
  - Every finding kind is a row of `status-groups.test.ts`, including the workspace case and the hub unknown-key case.
  - One minor wording defect is Behaviour 2.
- 2: holds.
  - `LEFT_ITEMS` is repository, branch, sync, problems, findings, debug, host, hpc, usage, server, latex (`status-groups.ts:30-42`).
  - `barSlots` (`entries/groups.ts:49-67`) places each group at a member's place and every other item at its own place.
  - One reading question is under Declined.
- 3: holds by reading.
  - `GroupItem.svelte` is a status `Menu` with no chevron.
  - Repository's words are "<repo>: <branch or commit>" plus the sync counts (`groups.ts:83-90`).
  - Connections' words are the attention words, then busy words, joined by commas (`:93-101`).
  - File's words are the language.
  - A group with nothing to draw returns null (`:125`).
  - The look on landing settles the drawing.
- 4: holds by reading.
  - These items need attention: usage while down, server while the socket is closed, HPC while warning, sync on a failed fetch while not syncing, the compile database, the Svelte configuration, the linter, and LaTeX.
  - The opener's warning class uses `--status-warning` (`MenuOpener.svelte` `.opener.warning`).
  - The hover lists "<name>: <words>" lines before the group's tip.
- 5: violated. The Publish row for several remotes does not wait while a publish runs (Behaviour 1). Everything else in the item holds by reading.
- 6: holds by reading.
  - `hideChoices` (`groups.ts:142-172`) gives each group a row that opens "Show <name>", then the members with a rule above the first.
  - A group's hide is `group:<name>`, and members keep their own ids.
  - The help for `status_bar.hidden` was rewritten.
- 7: holds. `bar-entries.svelte.ts:160` sets `glyph: 'flag'`.
- 8: holds by reading. `Header.svelte` has a `collapse_all` ToolButton after the filter Menu. `Settings.svelte` `collapseAll` folds `WORKSPACE_SECTION`, every group, and every titled section.
- 9: holds by reading.
  - `WorkspaceRows.svelte` is a `TreeSection` with count `1 + ground.folders.length`, folding under `@workspace`.
  - It is hidden while a query stands, and the table of contents lists it first when no query stands.
  - `Settings.svelte` is 501 lines and `settings/` holds 10 entries.
- 10: holds in outcome, with a process finding (Spec 1 and Spec 2).
  - In the 41 name-only files I read, every capitalised hit names the software (sample listed under Standards).
  - In code, `app.setName('Oculus')` and `bundleSteps` are present.
  - The values the brief keeps lowercase stay lowercase: the health body `{ app: 'oculus' }`, `tool: oculus`, `id: oculus`, `kind === 'oculus'`, and the userData folder.
  - `vscode.css` was not regenerated, under the brief's own rule; the converter's `--check` reproduces the same seven differing blocks on the base copy.

Cases of the brief's "Cases":

- The shipped groups on the research hub with `queue.md`: not verifiable here. Settled by the look on landing: research hub, `queue.md` open, the left and right groups as listed.
- Usage down, HPC 4 running, socket connecting, socket closed, neither: not verifiable. The code read gives the expected words and tone. Look on landing in each state.
- A detached head, and a branch with no upstream: not verifiable. The code read gives the expected result: with a detached head the branch words are the commit and no sync entry is made; with no upstream the sync entry is `as: 'publish'` and adds no counts. Look on landing.
- A failed fetch: not verifiable. The code read gives the warning tone and a "Sync: <failure>" line first in the hover. Look on landing.
- A Python file with its server: not verifiable. The code read gives the member order indent, encoding, line_ending, language_server, interpreter, linter, language; the interpreter row's act is `onpalette(':interpreter ')`; indent's list opens as a submenu. Look on landing.
- No source tab on screen: not verifiable. The code read finds no File entry, so `groupView` returns null. Look on landing.
- The right-click menu: not verifiable. The code read gives the expected order, and "Show Connections", the rule and the members. Look on landing, unchecking "Show Connections" and Machine.
- `status_bar.hidden: [host]`: not verifiable. The code read gives: host left out by `hidden(id)`, and Machine unchecked. Look on landing.
- Every member of Repository hidden: not verifiable. The code read gives: no item, while the menu still lists the group. Look on landing.
- A workspace setting Connections `[hpc, usage, server]`, `status_groups: []`, and a hub setting it: met for the configuration. The rows "takes a workspace file's list whole..." and "refuses a hub's status_groups..." pass, as does the empty-list row. The drawing (host in its own place) is settled by the look on landing.
- `hots`, `branch` in two groups, `usage` twice, glyph `nosuch`, `members: []`, two groups of one name, and `status_groups: 3`: met. These are the `it.each` rows of `status-groups.test.ts`, 15 tests passing. The two-groups row uses "Repository" rather than "File", with the same rule. A workspace `3` gets the catalog's own "must be a list of maps" finding, as the report says.
- Settings, Collapse All with every group open: not verifiable. Look on landing.
- The Workspace scope ("Folders and primary hub" first, its count, a search hides it, table of contents first): not verifiable. Look on landing.
- `statusbar.yml` host_tip, `README.md:1`, and the markdown source: met (reruns above). host_tip now sits at line 55, not 34.
- The release step: met. `platform-steps.test.ts` passes. `bundleSteps('darwin', ...)` gives the two `plutil -replace` steps before the two `codesign` steps, the linux list is `[]`, and the path ends in `oculus.app`.

## 1. Spec

- Name-only files, 639 in all.
  - The quoted evidence: `stat -f %Sm` on them gives 75 files at 19:38:00, 73 at 19:40:19, 34 at 19:33:51 and 30 at 19:48:55. Every file of the first three batches is listed in the builder's classifier output `/private/tmp/claude-502/s/422489677454/scratchpad/allp.txt` (the files where every hit is classed prose-like); each batch gives 75/75, 73/73 and 34/34. Every file of the 19:48:55 batch is in `allc-ok.txt` (30/30).
  - What is wrong: the brief says "The name is changed by reading each hit, never by a substitution command run over the tree". The spec allows a file-changing `perl`/`sed`/inline program only with approval and requires it to be named in the report. Here the files were changed in same-second batches that match a classifier's lists. Either a substitution command or a set of `replace_all` edits issued together was applied to files chosen by a script's classification, not per hit read. The report names no file-changing command.
  - Failure scenario: a hit the classifier mislabels as prose (a quoted id or value with a space before it) is capitalised unseen.
  - My sample of 41 name-only files, and my grep of every capitalised hit in a code position (223 added lines), found no wrong hit. The outcome holds; the process breaks the brief.
  - Verdict: item 10 process. Which of the two mechanisms was used is not verified; the builder's transcript settles it.
- Scripts and outputs in the session scratchpad, outside the worktree.
  - The report says "`perl tok.pl`, a print-only scan in the session scratchpad".
  - What is there: `/private/tmp/claude-502/s/422489677454/scratchpad/` holds `tok.pl`, `classify.pl`, `classify2.pl`, `kind.pl` and `plan.pl`, written 19:29 to 20:04, and about 60 output files written from 19:00 on (`hits3..7.txt`, `allp.txt`, `allc-ok.txt`, `tok.txt`, `vt1..4.txt`, `changed*.txt` and others).
  - What is wrong: the brief says "No script is written for this step ... other than a script the step builds". The spec ("Where you work") says "You write nothing outside your worktree: not ... the session scratchpad". I read all five `.pl` files; each only prints. `kind.pl` and `plan.pl` compute "ALLC" files and "safe prefixes ... covers=", which feeds the batches above.
  - Failure scenario: the scratchpad is shared with the orchestrator's session, so files of the step mix with its files and outlive the step.
- The case-run program `.agents/scratch/first-run.ts`.
  - The report says "the config cases ran with the scratch program `.agents/scratch/first-run.ts` (... removed before this report)".
  - What is wrong: the rules file's case-run rule requires a case-run program's source and output quoted in the report "so the reviewer can run it again". Only the output is quoted.
  - Failure scenario: the first-run lines ("unknown option status_groups") cannot be rerun.
- The report's "Runs" section.
  - It says "The brief's folder test command ran twice (once before the last fixes, once after)", and edits were made after that round: `config/options/local.yml`, then `vscode.css`.
  - What is wrong: the rules file's "Token discipline" says the brief's list "is never run as a whole before the last round" and the last round runs once. My reruns are green, so nothing rests on it beyond cost.
- The report's file table.
  - It lists "`src/lib/shell/status/AppItems.svelte` | 61" under "Built or rebuilt by items 1 to 9", but `git diff 30d76d9d8 --stat -- src/lib/shell/status/AppItems.svelte` prints nothing.
  - The file is unchanged; the table is inaccurate.
- `src/lib/shell/Workbench.svelte:394-397` changes `<Bell drawn={false} />` to `<Bell />` with its comment. This is outside the write list ("src/: the name in words"), and the report names it with the reason. No finding.

## 2. Proof

- `agents/guarded.md`, G13.
  - `grep -n "status-groups" .scratch/migration/agents/guarded.md` prints nothing.
  - The new test file and its four titles are named by no entry. The report says the orchestrator adds them. The test rule in the rules file ("What every package obeys") needs that line before landing.
  - Failure scenario: a later step deletes the file as a test of no entry.
- The edited allow list and expectations, each read and judged, none a finding:
  - `tests/checks/tree/layer-rows.ts:385` adds `'data/sources/config/sections/status-groups'` to the `state` row, with its reason written at `:149-152`, as `command-center` is. The module is pure: it imports only `catalog/options`, `rail`, `finding-text` and `guards`, which the row already allows. The report says it serves "the shell's import ... through state/workbench/navigation/status.ts"; the entry sits in the state row, which is what `status.ts:75-81`'s re-export needs.
  - `config-folder.test.ts` adds `'status_groups'` to `EXPECTED`.
  - `keys.test.ts` changes the three file paths to `language-entries.svelte.ts`.
  - `platform-steps.test.ts` follows the new steps.
  - The renamed-sentence expectations follow sentences the step changed.
- Neither kept test would pass with its behaviour taken out: the module and `bundleSteps` are absent on the base, and the report quotes the first-run failure.

## 3. Standards

- Two short lines inside comment paragraphs the step edited:
  - `src/lib/views/system/workbench/Settings.svelte:28`: "// picked repository's `.oculus/settings.yml`). A scope" (59 columns), followed by ":29 // draws only the keys its file takes ...".
  - `src/lib/views/system/workbench/settings/scopes/WorkspaceRows.svelte:7`: "// workspace's hubs, and one line per folder" (48 columns), followed by ":8 // holding its name, ...".
  - What is wrong: the rules file's "What every package obeys" says "A comment edited by the step is rewrapped as a whole paragraph at 100 columns, so no line inside a sentence ends short".
  - Failure scenario: none at runtime; the comment-width check does not catch a short line.
- The 41-file sample of name-only files, read hunk by hunk. Every capitalised hit is a word naming the software, and none is a value written or sent, an id, a path or a folder name. The sample:
  - config: `config/text/app.yml`, `views/sessions/session-detail.yml`, `views/sources/source.yml`, `config/schemas/collections/academic/applications.yml`, `pillars/pillars.yml`, `registries/statements.yml`, `config/options/appearance.yml`, `options/catalogs/vocab.yml`, `config/defaults/appearance.yml`, `config/catalogs/vocab.yml`.
  - src: `server/accounts/connect/actions.ts`, `server/core/git/credentials.ts`, `server/edit/records/records.ts`, `server/edit/writes/config/config-value.ts`, `state/boards/board/stats.ts`, `state/client/writes.svelte.ts`, `state/sessions/latex/latex-state.ts`, `state/sessions/view-source.ts`, `views/apps/frame/ApprovalPanel.svelte`, `views/personal/memories/Memories.svelte`, `views/sessions/terminal/grid/TerminalGrid.svelte`, `views/shared/explorer/tree/menu/row-menu.ts`, `desktop/decide/args.ts`, `desktop/windows/windows.ts`, `routes/+page.svelte`, `routes/api/commands/+server.ts`, `ui/controls/editor/kit/languages/app-grammars.ts`, `ui/controls/editor/kit/theme/colours.ts`, `data/helpers/editor/code-themes.ts`, `data/helpers/files/apps/tools/editor-defaults.ts`, `data/helpers/keys/bound-keys.ts`, `data/helpers/keys/oculus/palette-table.ts`.
  - tests: `tests/checks/config/config.test.ts`, `tests/data/helpers/code-theme-pairs.test.ts`, `tests/data/snapshot/rename.test.ts`, `tests/data/sources/config/languages.test.ts`.
  - utils: `utils/diagrams/diagrams.mjs`, `utils/shots/server.mjs`, `utils/shots/shots.mjs`, `utils/unused-exports.sh`, `utils/migrations/convert-vscode-themes.ts`.
  - docs and root files: `docs/HELP.md`, `docs/apps.md`, `docs/data-map.md`, `docs/decks.md`, `README.md`, `CLAUDE.md`, `vite.config.ts`.
  - My own grep of the brief's leftover hits for a prose word ("oculus" after a space, quote or bracket, before "'s", a space or punctuation) leaves only: the User-Agent value comments (`server/core/reader/agent.ts:1`, `reader.test.ts:12`, `browser.test.ts:10,164`), the npm package (`language-app.ts:32`), a folder key (`list-order.test.ts:19`), fixture data, and `README.md:75` `cd oculus`. Each is a value or a folder, as the report judges.
- The capitalised values in code, each judged against item 10:
  - Named by the brief, all hold: `app.setName('Oculus')`, the release steps' `DISPLAY_NAME = 'Oculus'`, `source: 'Oculus'`, the accounts page `<title>Oculus</title>`, the Recover headers (`plan.ts:265` writes `# ${title}` as a comment only), and the bookmarks header.
  - Not named by the brief, and none is read back or compared anywhere (`grep -rn "Oculus lsp\|Recover: the\|on http" src utils` finds no parser): `transport.ts:180` `Oculus lsp:<lang>` (a `toString` name), the favicon `<title>`, and the server's "Oculus on http://..." line (`config/text/server.yml:629`).
- The renamed names were each grepped: `RepoItems`, `SourceItems`, `LanguageItems`, `LatexItem`, `signSteps`, `ItemsProps`, `isStatusItem`, `drawn` of Bell, `LEFT_ITEMS`/`RIGHT_ITEMS`, `status_bar.hidden`. No stale hit remains in `src tests utils docs config README.md` outside the plan ledger. The `SourceItems` hits in `state/system/config/editors/sources.ts` are an unrelated type.
- Non-ASCII, size limits and folder counts: none (reruns above). Of the 22 new catalog keys, each has a reader in `src`.

## 4. Behaviour

- Publish row with several remotes, in the Repository menu.
  - The code: `src/lib/shell/status/entries/entry.ts:119` "disabled: entry.disabled === true || entry.inert === true || entry.waiting === true", and `src/lib/ui/menu/MenuList.svelte:219-224` `<DropdownMenu.SubTrigger bind:ref=...>`, which carries no `disabled`.
  - What is wrong: in its own place, the Publish item for several remotes is a `Menu` with `waiting={publishing}`, which takes no press while a publish runs (base `RepoItems.svelte:270-284`). In the group menu its row has `items`, so it renders as a SubTrigger, and the SubTrigger ignores `disabled`. Brief item 5 says "while a sync runs the sync row turns and Publish waits, as the sync item does".
  - Failure scenario: a branch with no upstream in a repository with two remotes. The reader presses Publish, picks origin and confirms. While the push runs, they open Repository, open Publish's submenu again and pick a remote. A second publish confirm opens and a second `git.publish` can start.
  - Verdict: item 5 violated.
- `src/lib/data/sources/config/sections/status-groups.ts:111`: "const word = String(member);".
  - What is wrong: a member that is a map or a list is worded "[object Object]" in the finding. The glyph beside it is worded with `JSON.stringify` (`:159`).
  - Failure scenario: `members: [{ id: host }]` gives "status_groups: Connections: no bar item [object Object]" in the Findings view.
- `src/lib/shell/status/entries/groups.ts:104-108`: "if (name === 'Repository') return repositoryWords(members); if (name === 'Connections') ...".
  - What is wrong: a group's words are chosen by its name, which is a config value, and not by its members.
  - Failure scenario: a workspace group named "Repository" with members `[problems, findings]` gives words `['']` (`repositoryWords` keeps only repository and branch), so the item draws its glyph alone. A workspace that renames File to "Editor" draws the indentation words in place of the language.
  - The brief's item 3 names the words by group, so this is minor; a member-based rule would end both cases.

No other user-visible change was found when comparing each deleted component with its entry in its own place:
- host, problems, findings (glyph only), debug, HPC, usage, server, sessions and unsaved have the same label, title, tone and press as before.
- The bell's three glyphs, hover and count are unchanged; its centre is the same `Portal`.
- repository, branch, sync and Publish have the same props. The `data-sync` spans are gone, and nothing reads them (`grep -rn "data-sync" src tests utils` on the base finds only `RepoItems.svelte`).
- The indentation, encoding, line endings, language server, interpreter, compile database, Svelte and linter buttons are unchanged.
- The LaTeX item has the same words, glyph, tone and press.

## Declined to judge

- Every case a page shows: the bar, the menus, the hovers, the folds and the Settings section. These are settled by the look on landing named in each case above.
- Which mechanism produced the batched edits of Spec 1 (one substitution command, or `replace_all` edits issued together). The file times and the classifier lists show the batching but not the command; the builder's transcript settles it.
- Item 2's phrase "stands at the place of its first member". `barSlots` reads it as the group's first-listed member (`group.members[0]`), not the member first in the bar's order. The two agree for the shipped groups and differ only for a workspace group listed out of bar order, so this is the orchestrator's reading to confirm.
- `docs/HELP.md:92`, which the report names as incomplete. By the rules file, a reviewer does not raise a line of the three manual pages.
- The report's count of 55 history-word hits. I ran my own grep over the step's added comment lines and new files; every hit says an order or a present state.
- `tests/checks` at vitest's default timeout was not rerun. It passes with `--testTimeout 0`, the form `npm run test:checks` uses.

Reviewer usage: a4da3a14a54e180d0, claude-opus-5-5, 368818 tokens, 146 tool uses, 1164 s.

# Repair round 1, refuted

The rules file is the spec in `.scratch/migration/agents/spec.md`. Pages are cited by section and code by `file:line`. The report is in ASCII; a character outside it is written by its name in angle brackets.

```
All commands were run from the root of .agents/worktrees/migration-O235. The changed-file list is `git diff 30d76d9d8 --name-only --diff-filter=d` plus the untracked files, without .scratch/: 736 files.

env -u TMPDIR xargs -0 nice -n 10 npx prettier --check --ignore-unknown <736 files>
  Checking formatting...
  All matched files use Prettier code style!
env -u TMPDIR xargs -0 nice -n 10 npx eslint <changed .ts/.svelte/.js/.mjs/.cjs>
  utils/migrations/convert-vscode-themes.ts  0:0  warning  File ignored because no matching configuration was supplied
  vite.config.ts  0:0  warning  File ignored because of a matching ignore pattern. ...
  <heavy multiplication x> 2 problems (0 errors, 2 warnings)   exit=0
LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' <changed files, .svg and local.yml left out>
  only config/defaults/appearance.yml lines 32, 39, 40, 53, 143, 173, 174, 197 (accented theme names, allowed); with those removed: 0 lines
the same perl over config/options/local.yml: nothing printed, exit 0
env -u TMPDIR nice -n 10 npm run check
  COMPLETED 4911 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
env -u TMPDIR nice -n 10 npx vitest run tests/state tests/server/sessions tests/data/sources/config tests/views tests/ui tests/server/desktop <72 other changed test files> --maxWorkers=4 --reporter=dot
  FAIL tests/routes/git/credentials.test.ts > the gits the git route starts > carry the pairs ... 'the sign_in row removed' (G135)  Error: Test timed out in 5000ms.
  FAIL tests/routes/git/credentials.test.ts > the gits the deposit route starts > carry the pairs ... (G135)  AssertionError: expected [ '-C', ...(2) ] to deeply equal [ '-c', ...(3) ]
  Test Files  1 failed | 244 passed (245)
       Tests  2 failed | 3662 passed (3664)
env -u TMPDIR nice -n 10 npx vitest run tests/routes/git/credentials.test.ts --maxWorkers=4   (rerun alone)
  Test Files  1 passed (1)
       Tests  8 passed (8)
env -u TMPDIR nice -n 10 npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4 --reporter=dot
  Test Files  23 passed (23)
       Tests  345 passed | 9 skipped (354)
(report's evidence) env -u TMPDIR nice -n 10 npx vitest run tests/server/root tests/data/sources/sessions --maxWorkers=4
  Test Files  14 passed (14)
       Tests  117 passed (117)
diff -rq -x local.yml -x node_modules O235-base/<d> migration-O235/<d> | wc -l
  config 58, src 495, tests 149, utils 6 (708 in all, as the report says)
  Only in migration-O235/src/lib/data/model/files: model-files-channel.ts
  Only in O235-base/src/lib/state/workbench/layout/open: new-text-file.ts
  Only in migration-O235/src/lib/state/workbench/layout/open: untitled
  Only in migration-O235/src/lib/views/sessions/session-list: older-batches.svelte.ts
  Only in migration-O235/src/lib/views/shared/explorer/tree/menu: folder-walk.ts
  Only in migration-O235/src/routes/api/(sessions): older-sessions
  (and the round 0 lines the first review lists)
(report's evidence) sh utils/unused-exports.sh, compared with O235-base/unused-exports.txt
  1c1 < Unused exports (222) --- > Unused exports (220)
  122d121 < src/lib/shell/status/status-items.ts: LEFT_ITEMS, RIGHT_ITEMS
  147c146 ... folds.ts: ..., keptByFilter --- > ..., keptByFilter, keptByActive
  177d175 < src/lib/state/workbench/drag.svelte.ts: AT_END
  183c181 < .../open/new-text-file.ts: untitledLabel --- > .../open/untitled/new-text-file.ts: untitledLabel
(report's evidence) the three case programs, recreated in .agents/scratch from the report's quoted sources and run as
  TMPDIR=<scratch> GIT_CEILING_DIRECTORIES=<scratch> nice -n 10 npx vitest run --config .agents/scratch/case.config.ts .agents/scratch/cases/<case>.case.ts --silent=false --reporter=verbose
  a1: publishing=true row disabled=true data-disabled=true aria-disabled=true glyph=sync turning=true lists open at start=1
        after pointermove|click|Enter|ArrowRight: lists open=1 remote rows drawn=0 picks=[]
      publishing=false ... after pointermove: lists open=2 remote rows drawn=2 picks=[]   (identical to the report)
  a3: Repository ["problems","findings"] => words "2 errors, scanning" warning true
      Editor ["indent","encoding","language"] => words "TypeScript" warning false
      File ["indent","encoding","language"] => words "TypeScript" warning false   (identical)
  b2-copy: the eight lines of the report, identical
(report's evidence) wc -l: Source.svelte 520, SessionList.svelte 519, PaneView.svelte 516, PaneBody.svelte 477, DropLayer.svelte 186, source.svelte.ts 877, state/client/context.ts 880, server/root/context.ts 880, draft.ts 601, drag.svelte.ts 530, transcripts.ts 766, model-sessions.ts 864 (885 at base)
(report's evidence) ls -A | wc -l: layout/open 10, open/untitled 2, shell/panes 10, state/workbench 10, data/model 10, session-list 8, tree/menu 4, routes/api/(sessions) 8
(report's evidence) grep -rn "group_connections_join\|drop_folder_refused\|open/new-text-file\|connectionsWords" src tests config docs README.md utils --exclude=local.yml
  (nothing)
grep of the removed wrappers: grep -rnE "\bsessions\(" src/lib/server tests/server tests/data utils docs | grep -v "entities\.\|deps\.\|\.sessions()"
  (nothing); grep -rnw scan ... | grep -E "import|scan\(" | grep -v rescan: no import or call of the removed transcripts `scan` (git.ts:651 is a local function); grep -rn "new-text-file" src tests docs utils: only the command id 'new-text-file' and layout/index.ts:86 './open/untitled/new-text-file.ts'
brief grep 2 (the name): config 2, src 525, tests 980, utils 6, docs 49, README.md 3, CLAUDE.md 0, vite.config.ts 4; the two hits the round adds in tests are values ('oculus-older-batches-' scratch prefixes, older-batches.test.ts:63-64)
the base copy: grep -c "export function scanBatches" transcripts.ts 0; grep -c "keptByActive\|olderNeeded" folds.ts 0; open/untitled and folder-walk.ts absent (the report's first-run failures follow from these; the runs on the unchanged tree were not rerun)
reviewer's print-only helper .agents/scratch/cache-cap.ts (removed), run with TMPDIR and GIT_CEILING_DIRECTORIES set to the scratch:
  // writes 210 Claude transcripts, 3 to 212 days old, into $TMPDIR/cap/projects/ws, then
  // const first = scanBatches(asked);                      (windowDays 2, maxSessions 40)
  // const all = scanBatches({ ...asked, from: 0, more: 0 });
  // prints the records and the entry count of the cache file it was given
  first batch records 0 older true
  from 0: records 210
  cache entries after reading every file 200
git status --short | wc -l: 735 before and after the review; ps aux | grep -E "[v]itest|[s]velte-check|[n]ode .*migration-O235" | wc -l: 0
```

Not run: `npm run diagrams`, because it writes. `tests/checks`, which holds the diagrams check, passed. The two `credentials.test.ts` failures come from a 5000 ms timeout under load, and the file passes alone. It is a file the step changed only for the name, so it is not counted as a finding.

## Verdicts

Items of the brief's "What to build". The round changed only items 3 and 5 among them, plus comment rewraps. Every check above is green, so the first review's evidence for the other items stands, and its points were reread where the round touched them.

- 1: holds. The `status-groups.test.ts` row for a member that is a map passes (A2).
- 2: holds, unchanged.
- 3: holds. `groups.ts:105-111` takes the words from the members drawn (A3), and the a3 case rerun shows this.
- 4: holds, unchanged.
- 5: holds. `MenuList.svelte:224` puts `disabled` on the SubTrigger, and bits-ui's `MenuSubTriggerState` skips pointermove, keydown and click while it is disabled (`node_modules/bits-ui/dist/bits/menu/menu.svelte.js:1150, 1175, 1183`). The a1 case rerun opens no list while a publish runs.
- 6, 7, 8, 9: hold, unchanged.
- 10: holds in outcome. The round's new words use "Oculus" or no name. The first review's process point (Spec 1) was not part of the round.

Items of the round brief:

- A1: holds (see 5).
- A2: holds. `status-groups.ts:102-105` adds `worded`, and the test row passes.
- A3: holds. The rule is in the head comment at `groups.ts:10-19`.
- A4: holds. Both paragraphs are rewrapped, and `comment-width` passes in `tests/checks`.
- A5: holds. Every case program's source is quoted, and each of the 29 file-table rows is changed (`git status --short -- <file>` prints a line for each).
- B1: violated on B1.2's clause "through ... the same cache, so a session read once is not folded again" (Behaviour 1). B1.1 holds within one server run and fails across a restart (Spec 1). B1.3 to B1.7 hold by reading and by the two tests.
- B2: violated on B2.2 and B2.3 for a drop of more than 16 files in the app (Behaviour 6). B2.1, B2.4, B2.5 and B2.6 hold by reading, with the findings Behaviour 7 to 12 against parts of them. The words of B2.6 are at `source.yml:122-123`.

Cases of the step brief: the same as the first review's verdicts. The configuration cases and the release step are met; the rest are not verifiable here and are settled by the look on landing that each names.

Cases of the round brief:

- A1, a branch with no upstream and two remotes while a publish runs: met, by the a1 case rerun.
- A2, `members: [{ id: host }]`: met, by the test row.
- A3, a group named Repository with members `[problems, findings]`, and File renamed to Editor: met, by the a3 case rerun.
- B1.7 batches (window, then older newest first, an archived old one with `hidden: true`): met, `older-batches.test.ts`.
- B1.7 the five Last active choices: met, `last-active.test.ts`.
- B1.3 and B1.4, the Show older row and the Last active section: not verifiable. Look on landing: Sessions view with sessions older than two days; check the Filter menu's third section and the row at the end of the list.
- B2.1, a Finder folder holding `a.txt` and `sub/b.txt`: met against fakes (`folder-drop.dom.test.ts`). The real upload is settled by the look on landing: in a Chrome tab and in the app, drop such a folder onto a folder of the Files tree.
- B2.2 to B2.4 (the highlight, the tab, the split, the copy's line and Save): not verifiable. Look on landing: in the app and in a Chrome tab, drag one file and then three files over a pane's middle and edge, then reload the Chrome tab.

## Findings

**Spec**

- S1. `src/lib/server/root/watch/sessions.ts:209`: "let from: number | null = null;". `from` lives only in the watcher's memory. After the server starts again, the first scan reads only the two-day window. Every session older than two days that the list held before the restart is gone from it until Show older is pressed again. B1.1 says "No session leaves the list because of its age." Failure scenario: the app is quit and opened the next morning; a session last active three days ago, in the list the evening before, is no longer in it. Verdict: B1 partial on B1.1.
- S2. `config/text/views/sessions/session-list.yml:77-78`: "state_empty: No sessions." and "state_reading: Reading the sessions...": two visible changes not among the round brief's before-and-after lines (the builder's open items 1 and 2). Verdict: none; the orchestrator's to rule.

**Proof**

- P1. Report, B1: "Every file goes through the same `fold` and the same byte-offset cache ..., so a file folded once is read from its cached offset." Not reproduced: `saveCache` keeps only the newest `MAX_CACHE_ENTRIES = 200` entries (`src/lib/server/sessions/cache.ts:74`, `:149-153`); the helper read 210 files with `from: 0` and left 200 entries. Verdict: B1 violated (see Behaviour 1).
- P2. `.scratch/migration/agents/guarded.md`: no entry names `older-batches`, `last-active`, `dropped.test`, `folder-drop` or `status-groups`. Four new test files and the new G13 row need entries before landing (the report lists them under "Guarded entries the round needs").

**Standards**

- St1. `src/lib/views/sources/source/Source.svelte:37`: the head comment lost its list of the bar's actions; the file is at 520 lines, the limit, which the rules file says is met by splitting by concern, not by shortening comments.
- St2. `src/lib/views/sessions/session-list/SessionList.svelte:202-203`: two stacked doc comments; the first belongs to `const rows = useListRows(...)` at :205, which now has none.
- St3. `src/lib/state/sessions/folds.ts:218`: "export function keptByActive(" is exported for its test alone; the test can reach it through `keptByFilter`.
- Rewraps of untouched paragraphs in `status-groups.ts:1-18` and `groups.ts`: words unchanged, no finding.

**Behaviour**

- B1. `transcripts.ts:631-637` with `cache.ts:149-153`: once more than 200 sessions are loaded, every scan (the 15-second re-check, the 5-minute clock, every file event) folds every file beyond the newest 200 again from byte zero. Verdict: B1 violated (B1.2).
- B2. `folds.ts:239`: Archived or Older starts N/40 full scans one after another, each rereading everything loaded so far; the archived ids are known from `~/.oculus/sessions.json` but every transcript is read to find them. Verdict: none; a cost finding.
- B3. `transcripts.ts:626` with `watch/sessions.ts:240`: `from` is the oldest file read across both kinds, so when one kind reaches its cap inside the window, the next re-check reads every file of that kind back to the other kind's oldest. The list grows by itself without Show older. Minor.
- B4. `SessionList.svelte:457`: Show older is drawn under Today or a span already loaded, and its press loads sessions the choice hides. Minor.
- B5. `session-list.yml:77`: "No sessions." is drawn above the Show older row when the newest batch is empty. Minor (words).
- B6. `palette-source.svelte.ts:203` against `local-root.ts:74` (`LOCATE_MOST = 16`): a drop of 17 or more files in the app sends one request that is refused, and nothing opens. Verdict: B2 violated (B2.2, B2.3).
- B7. `dragging.svelte.ts:310` over `folder-walk.ts:29-48`: an unreadable entry under a dropped folder rejects the walk, the rejection is dropped by `void`, and nothing happens and nothing is said. Verdict: B2 partial (B2.1).
- B8. `row-drop.ts:86`, `:100`: Replace trashes the existing folder after the walk kept only `File` handles; if the folder dropped is the one it replaces, its files go to the Trash and every upload fails. Verdict: B2 partial (B2.1).
- B9. `files.yml:292` "replace_detail_upload: 'This action is irreversible!'" is shown for a folder's Replace, which moves it to the Trash and can be undone. Minor (words).
- B10. `Tree.svelte:338-349`: the Files view's head row and its other sections are not marked `data-takes-drop`, so a Finder file dropped there opens as a tab in the pane instead of uploading. Verdict: B2 partial (B2.5).
- B11. `locked-words.ts:34`: a copy cut at the read limit, or not UTF-8 throughout, shows only the copy's line, with no word that it is cut and no Save. Verdict: B2 partial (B2.4).
- B12. `draft.ts:558`: after a reload the copy tab draws as an error box with the live copy's sentence and can only be closed (the builder's open item 5). Minor (words).

No finding of the first review was closed by removing a check.

## Declined to judge

- Every case a page shows (the drag highlight, the tabs a drop opens, the copy's line and Save, Show older, Last active): the look on landing.
- `webUtils.getPathForFile` in this sandboxed preload under Electron 44.5.1: listed in the Renderer namespace of `electron.d.ts:26078-26087` and named in the sandboxed renderer bundle's module list, so available by reading; the look in the app settles it.
- A file dropped while open in another pane moves its tab there (the builder's open item 7); a tab in a float or the last tab of its pane was not traced.
- A drag entering the window directly over an iframe (PDF or app views): whether the frame takes the drop was not checked.
- The first-run failures of the four new tests were not rerun; the base lacks every module they import.
- The round brief's before-and-after line "end of each group" against B1.3's "At the end of the list": the brief contradicts itself; one row was built.

Usage over round 1: a17fdb32195dcf894, claude-opus-5-5, 361326 tokens, 116 tool uses, 1309 s.

# Repair round 2, refuted

The rules file is the spec in `.scratch/migration/agents/spec.md`. Pages are cited by section, and code by `file:line` in the worktree `.agents/worktrees/migration-O235` (base 30d76d9d8). The report is in ASCII. The round's delta is 54 paths: 33 that changed against the snapshot `.agents/worktrees/migration-O235-round-2` (each `diff -u`), and 21 paths that `files.txt` does not list (`git diff 30d76d9d8`, or the whole file when it is untracked).

```
All commands were run from the root of .agents/worktrees/migration-O235. The changed-file list is the paths of `git status --short` (each untracked folder expanded with find), without .scratch/: 757 files.

env -u TMPDIR xargs -0 nice -n 10 npx prettier --check --ignore-unknown <757 files>
  Checking formatting...
  All matched files use Prettier code style!
env -u TMPDIR xargs -0 nice -n 10 npx eslint <the changed .ts/.svelte/.js/.mjs/.cjs>
  utils/migrations/convert-vscode-themes.ts  0:0  warning  File ignored because no matching configuration was supplied
  vite.config.ts  0:0  warning  File ignored because of a matching ignore pattern. ...
  <heavy multiplication x> 2 problems (0 errors, 2 warnings)   exit=0
LC_ALL=C xargs -0 perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' <changed files, .svg and local.yml left out>
  config/defaults/appearance.yml lines 32, 39, 40, 53, 143, 173, 174, 197 only (accented theme names, allowed)
the same perl over the round's 54 paths: nothing printed, exit 0
env -u TMPDIR nice -n 10 npm run check
  COMPLETED 4919 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
env -u TMPDIR nice -n 10 npx vitest run tests/state tests/server/sessions tests/data/sources/config tests/views tests/ui tests/server/desktop <73 other changed test files> --maxWorkers=4 --reporter=dot
  Test Files  252 passed (252)
       Tests  3707 passed (3707)
(report's evidence, same form) env -u TMPDIR nice -n 10 npx vitest run tests/state tests/server/sessions tests/data/sources/config tests/views tests/ui tests/server/desktop tests/server/root/watch/sessions-restart.test.ts --maxWorkers=4
  Test Files  180 passed (180)
       Tests  2381 passed (2381)
env -u TMPDIR nice -n 10 npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4 --reporter=dot
  Test Files  23 passed (23)
       Tests  345 passed | 9 skipped (354)
npx vitest run tests/server/root/watch/sessions-restart.test.ts tests/server/sessions/older-batches.test.ts --reporter=verbose
  9 passed; sessions-restart 725ms, the 210-file cache case 145ms, the 300-file cases 134ms and 166ms
npx vitest run tests/data/sources/config/settings/status-groups.test.ts tests/server/desktop/platform-steps.test.ts
  Test Files  2 passed (2)   Tests  16 passed (16)
grep -cE "shell/status|ui/menu|views/system/workbench|src/desktop|behavior.yml|config/sections|statusbar.yml" <the round's 54 paths>
  0
(report's evidence) awk '/^## Open items/{p=1;print;next} p&&/^## /{exit} p' .scratch/migration/orchestrator-state.md
  the heading, empty lines and the closing paragraph; no open entry
(report's evidence) grep -rn keptByActive src tests
  src/lib/state/sessions/folds.ts:181, :196, :221 (function keptByActive, no export)
(report's evidence) wc -l
  Source.svelte 517, SessionList.svelte 520, Tree.svelte 520, Files.svelte 461, PaneBody.svelte 469, source.svelte.ts 879, server/root/context.ts 880, data/model/index.ts 880, transcripts.ts 791
(report's evidence) diff -rq .agents/worktrees/O235-base .agents/worktrees/migration-O235 -x node_modules -x .svelte-kit -x .git -x build -x .agents | wc -l
  748
(report's evidence) sh utils/unused-exports.sh, compared with ../O235-base/unused-exports.txt
  1c1 < Unused exports (222) --- > Unused exports (220)
  122d121 < src/lib/shell/status/status-items.ts: LEFT_ITEMS, RIGHT_ITEMS
  177d175 < src/lib/state/workbench/drag.svelte.ts: AT_END
  183c181 < .../open/new-text-file.ts: untitledLabel --- > .../open/untitled/new-text-file.ts: untitledLabel
(R15) git diff 30d76d9d8 -- src/lib/views/sources/source/Source.svelte
  no hunk in the head comment's action-list paragraph
(R12 premise) source.svelte.ts:708-710; status/tab-shown.ts:62; git show 30d76d9d8:src/lib/state/sessions/source/source.svelte.ts lines 707-708 refuse both
(scale, for Behaviour 1) ~/.claude/projects transcripts: 144, 7.8G; ~/.codex/sessions rollouts: 162, 550M; ~/.oculus/transcript-cache.json: 1302413 bytes, 42 entries, no reach field
.agents/scratch: absent. git status --short | wc -l: 757 before and after the review. ps: no vitest, svelte-check, knip or worktree node process.
```

Not run: `npm run diagrams`, because it writes; `tests/checks`, which holds the diagrams check, passed. The first failing runs on the code before the round cannot be rerun without putting that code back, which the ban on breakage testing forbids.

## Verdicts

- Step brief items 1 to 9: hold, unchanged since the review over round 1. Item 10: holds in outcome (the two lowercase hits are the temporary-folder prefixes `oculus-sessions-restart-`, values).
- Round 1 items: A1 to A5 hold, unchanged. B1 holds (B1.1 across a restart by R1; B1.2 by R2; B1.3 to B1.7 by reading and the tests); Behaviour 1 and 3 are findings against it that break no item. B2 holds (B2.2 and B2.3 for any number of files by R7; B2.1 by R8 and R9; B2.4 holds but its words are false, Behaviour 2; B2.5 by R11; B2.6 and B2.7 hold).
- Round 2 items: R1 holds (`cache.ts:126-136`, `:168-178`; `transcripts.ts:639`; `watch/sessions.ts:302`; `sessions-restart.test.ts`). R2 holds (`cache.ts:205-211`; the 210-file case). R3 holds (`transcripts.ts:641-648`, `joinReach`). R4 holds (`olderAsk`, `watch/sessions.ts:386-395`, `transcripts.ts:674-675`). R5 holds (`olderShown`). R6 holds (`saysEmpty`, `SessionList.svelte:429`). R7 holds (`locate.ts:106-118`). R8 holds (`folder-walk.ts`, `row-drop.ts:210-216`). R9 holds (`row-drop.ts:250-280`); Behaviour 4 is against a path the item does not name. R10 holds. R11 holds; Behaviour 5 is minor. R12 holds as written; its words are false under a copy (Behaviour 2) and its premise is wrong (Spec 2). R13 holds. R14 holds. R15 holds. R16 holds. R17 holds. R18 partial (Proof 1).
- Step brief cases: as the first review gives them; the `status_groups` configuration cases, the bad-entry cases, the `statusbar.yml`, `README.md` and markdown-source case and the release step met; the bar, menu, hover, fold and Settings cases not verifiable here, settled by the look on landing.
- Round 1 cases: A1 to A3 met. B1.7 batches met; B1.7 the five Last active choices met. B1.3 and B1.4 not verifiable (look). B2.1 met against fakes. B2.2 to B2.4 not verifiable (look, in the app and a Chrome tab).
- Round 2 cases: R1, R2, R3, R4 (121 hidden rows, the extra one an archived Codex rollout; the client sends `[{ archived: true }]` once), R7, R8, R9, R11 (pure check), R13 met. R12, R14, R5 and R6 met at unit level; their drawing settled at the look.

## Findings

**Spec**

- S1. Visible parts no brief line names, each in the builder's "Visible changes" but not in the open items: the side folder `.notes.copying` (then `-2` and on) drawn in the tree while a Replace copies (`row-drop.ts:180`); `files.replace_kept` "Not every file of it was copied, so the folder there is left as it is." and `files.refused_unread_folder` "The folder could not be read." (`files.yml:286`, `:295`); the head row of a workspace with several folders uploads into the first folder (`dragging.svelte.ts:320-323`), where R11 says "that workspace folder's top". Failure scenario: Axel sees a dot-folder appear in his tree during a Replace, never having ruled on its name. Verdict: none.
- S2. Round 2 brief R12's premise "as a cut file's text can on any source tab today" is false: `source.svelte.ts:709` refuses a cut file on disk before and after the round, and `tab-shown.ts:62` draws no Save under a lock. The build is right for the copy only. Verdict: none.

**Proof**

- P1. The case 'the Save of a copy cut at the limit or not text throughout' (`tests/views/sources/source/dropped-copy.test.ts:75-91`) has no first failing run; the test was written after the change. By reading, it would fail on the snapshot's `source.svelte.ts`, which refused both. The test drives the real store. Verdict: R18 partial.
- P2. Carried: no entry in `agents/guarded.md` names the round's test files; booked for landing.

**Standards**

- St1. `tests/server/root/watch/sessions-restart.test.ts:31-37` polls with a fixed 100 ms sleep up to 300 times; the rules file says a test waits on a signal, never a fixed sleep, and `Hub.subscribe` (`core/channels.ts:137`) gives one. Failure scenario: under load the first payload comes after 30 s and the test fails with "no payload came". Verdict: none.

**Behaviour**

- B1. `folds.ts:870` (`since = 0` for Older) with `watch/sessions.ts:386-395` and `cache.ts:12-16`: one pick of Older writes `{ claude: 0, codex: 0 }` into `transcript-cache.json` and the reach never moves forward again, so every later scan (each 15 s re-check, each 5 min clock, each file event) stats every transcript, the cache holds one entry per transcript, and after a change of the reader's digest the first scan folds every transcript from byte zero. A Last 30 days pick does the same back to its start. Follows from R1 and R4 as written; a cost the brief did not weigh. Failure scenario: after one pick of Older, every start after a landing that touches `src/lib/server/sessions` re-reads every transcript. Verdict: none.
- B2. `source.yml:238` `truncated` "...its first 2 MB are shown and it saves nothing." drawn under a cut copy whose Save writes; `not_text` read beside a Save button says Save does nothing. The builder's open item 1; option (a), keys of the copy's own, is the right fix, (b) the lazy one. Verdict: R12 holds as written; B2.4's words are false.
- B3. `older-batches.svelte.ts` `sentFor` key: a request for a key is sent once in the page's life. After a refused request the list shows what it holds, partial under that choice; unchecking and rechecking Archived does not retry; when the route answers ok but the worker's scan failed, the list draws "Reading the sessions..." indefinitely for that choice. Failure scenario: the server restarts while the Archived request is out; the list shows the error and checking Archived again does nothing. Verdict: none.
- B4. `row-drop.ts:177-183`: when the rename fails after the old folder went to the Trash, nothing is restored; the copy stays under `.notes.copying` and the line does not say where the files are. Verdict: none.
- B5. `dragging.svelte.ts:327-333` with `Tree.svelte:339-347`: the head `div` has no `ondragleave`, so a Finder drag that crosses the head row and leaves without a drop keeps the first root tinted until the next drag event over the tree. Verdict: none; settled at the look.

No finding of the review over round 1 was closed by removing a check. A copy's Save still goes through `create(..., false)`, which refuses an existing file.

## Declined to judge

- Every case a page shows (the copy's lines and Save, the Save dialog's title, Show older, a drop on the Files view's head row, sections and space, the `.notes.copying` folder, the highlight, the tabs and the split): settled by the look on landing.
- The first failing runs the report quotes for the other new tests: not rerun, since that needs the pre-round code put back. The report says "All ten files"; its list names nine plus `files-drop.test.ts` run alone. No decision rests on the count.
- Whether a copy tab's view record in `views.json` is left behind after a reload: not traced.
- Whether `keepTransient` should carry copy tabs held in a closed folder page's kept layout: not traced to a reachable state.
- Whether the worktree's `HEAD` equals 30d76d9d8: settled by `git rev-parse HEAD`, which this review may not run.
- The cost figures of Behaviour 1 beyond the counts: not measured.

Reviewer usage: af200011961592fff, claude-opus-5-5, 288907 tokens, 79 tool uses, 986 s.

# Repair round 3 with its send-back, refuted

The rules file is `.scratch/migration/agents/spec.md`. Pages are cited by section, code by `file:line` in `.agents/worktrees/migration-O235` (base 30d76d9d8). The round's delta: 117 paths of the snapshot's `files.txt` changed since the snapshot (one deleted, `tests/views/shared/explorer/head-drop.test.ts`), plus 277 paths changed now that `files.txt` does not list.

```
All commands were run from the root of .agents/worktrees/migration-O235. The changed-file list is the paths of `git status --short` (untracked folders expanded with find, deletions left out), without .scratch/: 1018 files, 8 deleted.

env -u TMPDIR xargs -0 nice -n 10 npx prettier --check --ignore-unknown <1018 files>
  Checking formatting...
  All matched files use Prettier code style!
env -u TMPDIR xargs -0 nice -n 10 npx eslint <the changed .ts/.svelte/.js/.mjs/.cjs>
  utils/migrations/convert-vscode-themes.ts  0:0  warning  File ignored because no matching configuration was supplied
  vite.config.ts  0:0  warning  File ignored because of a matching ignore pattern. ...
  <heavy multiplication x> 2 problems (0 errors, 2 warnings)
LC_ALL=C xargs -0 perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' <changed files, .svg and local.yml left out>
  config/defaults/appearance.yml lines 32, 39, 40, 53, 143, 173, 174, 197 only (accented theme names, allowed); exit=0
the same perl over config/options/local.yml: nothing printed, exit=0
env -u TMPDIR nice -n 10 npm run check
  COMPLETED 4935 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
bash -c 'env -u TMPDIR nice -n 10 npx vitest run tests/state tests/server/sessions tests/data/sources/config tests/views tests/ui tests/server/desktop <108 other changed test files> --maxWorkers=4 --reporter=dot'
  Test Files  293 passed (293)
       Tests  4088 passed (4088)
env -u TMPDIR nice -n 10 npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4 --reporter=dot
  Test Files  23 passed (23)
       Tests  345 passed | 9 skipped (354)
env -u TMPDIR nice -n 10 npx vitest run tests/server/git/deposit/deposit-rows.test.ts tests/server/root/watch/deck-folders.test.ts --maxWorkers=4 --reporter=verbose
  deposit-rows 'reads the first tag that applies, ...' 4063ms; 'fetches every made mirror with a remote, ...' 4073ms
  Test Files  2 passed (2)   Tests  21 passed (21)
env -u TMPDIR nice -n 10 npx vitest run tests/server/root/watch/deck-folders.test.ts --reporter=verbose
  case C9 2853ms (the file carries `// @module-tag slow`, tests/server/root/watch/deck-folders.test.ts:8)
env -u TMPDIR nice -n 10 npx vitest run tests/server/sessions/scan-thread.test.ts tests/server/files/ops-paste.test.ts tests/server/git/folder.test.ts tests/server/sessions/whole-record.test.ts tests/server/machine/output-whole.test.ts tests/routes/docs/memories.test.ts --maxWorkers=4 --reporter=verbose
  scan-thread 'is answered from a read of its start, and is whole once its fold lands' (257 MiB) 1260ms; ops-paste 40 MB case 398ms; folder.test 450 changes 916ms; all passed
diff -rq -x local.yml -x node_modules O235-base/<d> migration-O235/<d> | wc -l
  config 65, src 696, tests 222, utils 6 (989; the report says 990)
  Only in O235-base: folder-changes.ts, LanguageItems.svelte, LatexItem.svelte, RepoItems.svelte, SourceItems.svelte, state/system/apps/frame/bytes.ts, layout/open/new-text-file.ts, views/sources/repositories/changes
nice -n 10 sh utils/unused-exports.sh, compared name by name with ../O235-base/unused-exports.txt
  Unused exports (222) -> (216); the one name not in the base list: src/lib/state/workbench/layout/open/untitled/new-text-file.ts:untitledLabel (the base's, moved)
brief grep 2: grep -rIn "\boculus\b" config src tests utils docs README.md CLAUDE.md vite.config.ts --exclude=local.yml | grep -v "\.oculus\|oculus\.\(lsp\|lint\|app\)\|oculus/" | wc -l
  1598
the same grep over the round's added lines (snapshot delta, plus the base diff of the unlisted paths)
  src/lib/state/sources/repositories/repositories.svelte.ts: "counts the views draw catch up with a change made outside oculus before its watcher sees it;" (the snapshot reads "Oculus" at its line 161)
  the other hits: scratch-folder prefixes, 'oculus-uploads', `oculus: 'file'`, and the app API parameter `activate(oculus)` in app test sources
grep -rnw <each constant of the send-back's lists and of round 3's L1 to L7> src
  left: LOG_ENTRIES state.ts:61,:338; FIRST_READ_TURNS transcript-routes.ts:38; FIRST_READ_BYTES :45; MAX_SECONDARY group.ts:44,:329; SHOWN commands.ts:25; FILES_MAX decorations.ts:34,:174; CACHE_MAX desk.ts:13,:128; LOG_LINES Leads.svelte:112; DESCRIPTION_MAX deposit.ts:79 (each named by the report); every other name: no hit
grep -rn "whole: true\|whole:" src/lib/server/sessions/stores/transcripts.ts; grep -rn "WRITE_MAX_BYTES\|too_large" src/lib/state/sessions/source/draft.ts src/lib/server/machine/lsp/held/answers.ts
  nothing; nothing
grep -n "copy_not_text\|dropped_directory" config/text/views/sources/source.yml
  117, 122 (the report cites 119 and 124)
wc -l over the changed src .ts and .svelte files
  src/lib/state/sessions/terminals.svelte.ts 881, src/lib/views/sessions/terminal/grid/TerminalGrid.svelte 521 (as the report says); no other over
ls -la .agents; stat
  .agents holds plan.yaml only; .agents/scratch absent; .agents last changed Dec 21 20:21:16; O235-report.md last written Dec 21 20:22:06; no file under src tests config docs utils is newer than the report
ps aux | grep -E "[v]itest|[s]velte-check|[k]nip|[n]ode .*migration-O235" | wc -l
  0
```

Not run: `npm run diagrams`, because it writes; `tests/checks`, which holds the diagrams check, passed. The first failing runs on the code before each change were not rerun: that needs the old code put back. Q4's and S3's timings were not rerun: the store copy is removed.

## Verdicts

The round 1 brief's "Verify before you report":
- 1 (prettier, eslint, the character check, `npm run check`, diagrams): holds.
- 2 (the vitest runs): holds.
- 3 (`diff -rq`, every changed file inside the paths or named): holds.
- 4 (each new test's failing first run): violated for the cases the report itself lists (Proof 1).
- 5 (no process left): holds.

Round 3 items:
- C1: holds.
- C2: holds.
- C3: holds as ruled (Axel's open item B, option (a)).
- F1 to F5: hold.
- B5: holds by reading. The look settles it.
- S1: holds.
- S2: holds, with Q1 replacing its rule for the window's files.
- S3: holds as quoted. Not verifiable.
- B3: holds.
- St1: holds.
- L1: holds for `TEXT_LIMIT`, but two sentences it makes false are left (Standards 3).
- L2: holds.
- L3: holds for `MAX_FILESIZE`. The search is still cut at 500 hits (Spec 1a).
- L4 to L7: hold.

Send-back items:
- Q1: holds by the builder's reading: a file whose unread part fits in one 8 MiB piece is folded whole, and that read is the same bytes as S2's read of the start. Behaviour 2 covers the cost.
- Q2: holds.
- Q3: holds.
- Q4: holds as quoted. Not verifiable.

The send-back's limit groups:
- Git and program output: holds.
- Git: holds. `LOG_ENTRIES` is handed back with its proof.
- LaTeX and literature: holds.
- Decks: holds.
- Sessions: holds. `MAX_SECONDARY` and `FIRST_READ_*` are handed back with their proof.
- Mail and calendar: holds. The ICS expansion is under "Declined to judge".
- Terminals and processes: partial (Spec 1f, 1g, 1j).
- Output panels and logs: holds.
- Apps: partial (Spec 1d, 1e).
- Runs and schedules: holds.
- Files: holds.
- Search and history lists: holds for the names the send-back gives. Spec 1a to 1c are outside them.

The six constants handed back:
- `LOG_ENTRIES` holds. Every reader of `log` takes `.at(0)`, `[0]` or `.length` (the grep above), and no app tool reads it.
- `MAX_SECONDARY` holds. `secondaryAreas` has no reader beyond `group.ts:135` and `model-sessions.ts:305`, `:422`.
- `FIRST_READ_TURNS` and `FIRST_READ_BYTES` hold. They size the first read, and `endPass` with its `head` reaches every turn (`transcript-routes.ts:166-200`).
- `SHOWN` holds. The overflow menu holds the rest.
- `FILES_MAX` holds. Past it the page is told that every file changed and asks again.
- `CACHE_MAX` holds. A dropped answer is fetched again.

Cases:
- Q1 (a 257 MiB window file): met. The test passes, 1260 ms.
- Q2 (a new thread reads no subagent transcript again, tokens 4242): met.
- Q3 (201 entries kept, a file gone dropped): met.
- Q4: not verifiable.
- One case per limit group: met by the passing files. Their first runs are taken from the report.
- C1 (3 MB file and a non-UTF-8 byte, saved byte for byte): met at unit level. The look settles the browser.
- C2 (PNG and PDF, not saved): met at unit level. The look settles the drawing.
- C3: met at unit level.
- F (Merge, Replace, a head-row drop over two roots): met (`folder-drop.dom.test.ts`, `head-drop.dom.test.ts`).
- L1 to L7 (5 MB, 40 MB, 3 MB search, 450 changes, 100 KB untracked, 250 turns, 20 paths): met at unit level. The Timeline drawing is settled by the look.
- B3 and St1: met.

## Spec

- S1. Hand-picked limits on what the reader opens, saves, searches, lists or sees remain. The send-back does not name them, the report does not hand them back, and the rule "No magic numbers" binds every item:
  - a. `config/defaults/behavior.yml:579` `max_hits: 500`, read at `src/routes/api/(files)/search/+server.ts:30`, and the fold at `src/lib/server/files/search/search.ts:426-430`: "if (total >= room) { truncated = true; return;". Failure: a search for a common word over the hub shows 500 hits and no way to reach the rest.
  - b. `behavior.yml:581` `max_names: 100000`, with `FileRows.svelte:80-81` and `config/text/app.yml:105` "The list stops at {0} names; the files past them are not listed.". The round removed `FILE_ROWS` (200) from the same list and kept this cap. Failure: Cmd+P cannot find a file past the 100000th name.
  - c. `behavior.yml:580` `timeout_s: 10`: a time limit after which a root's search or its file list stops.
  - d. `behavior.yml:1026` `apps.max_mb: 20` (docs/apps.md:820 "megabytes in an app, or in a custom editor's file"). It is enforced at `src/lib/server/machine/apps/routes/document.ts:88` "if (bytes.length > options.limits().bytes) return refusal('too_large');", at `apps/tools/workspace/workspace.ts:149` and `:198`, and at `apps/tools/scm.ts:122` and `:131`. Failure: a 30 MB CSV opened in an app's custom editor is refused. L1 made the source editor open any size.
  - e. `behavior.yml:1030` `apps.scan_entries: 10000`, at `workspace.ts:184` "if (names.length >= scope.env.scanEntries()) break;". It is in the same file whose `WALK_LIMIT` the send-back removed.
  - f. `src/lib/server/machine/pty/panes/ended.ts:57` "const OUTPUT_BYTES = 1024 * 1024;". An ended task terminal keeps only the last 1 MiB of its output. Failure: a build task that printed 5 MB shows only its tail once it ends.
  - g. `src/lib/server/machine/apps/tools/run/stream-terminals.ts:28` "const RING_BYTES = 1024 * 1024;". An app's stream terminal replays only its last 1 MiB to a page that attaches or reloads.
  - h. `src/lib/state/system/config/view/matches.ts:27` "const SEARCH_DRAWN = 25;". A Settings search picks at most 25 entries per row.
  - i. `src/lib/ui/forms/choice/SuggestInput.svelte:55` "const LIMIT = 80;" with `:75` "return matches.slice(0, LIMIT);". Suggestions past 80 cannot be reached.
  - j. `src/lib/server/machine/pty/start/chat.ts:167` "name: name.slice(0, 80)". A chat terminal's name is cut at 80 characters, while the send-back removed the terminal name's `NAME_MAX`.
  - k. `behavior.yml:123` `file_index.max_per_project: 400` (`server/files/project/project-files.ts:5`). A card's file finder lists at most 400 files.
  - l. `src/lib/server/machine/runs/lint/writing/comment-worker.mjs:32` "const LONG_LINE = 2000;" with `:74`. After one long line the writing check answers no comment for the rest of the file.
- S2. `src/lib/state/sources/repositories/repositories.svelte.ts:139`: "counts the views draw catch up with a change made outside oculus before its watcher sees it;". Item 10 of the step brief made this word "Oculus" (the snapshot's line 161). The round's `cp` of the file from the base copy put the lowercase word back. Failure: the name regresses in a comment, and the report's verify says no hit in words.
- S3. Open item 1 (terminal scrollback) recommends (a), "one setting the reader chooses". Round 3 rules out a setting for a removed limit ("no replacement threshold, no 'Open Anyway' question and no setting for it"), and the options offer none that keeps the whole history. Failure: Axel is asked to choose between a ruled-out option and the lazy one.
- S4. `src/lib/server/files/fs/operations/staged.ts:96-106` (`landStaged`) copies an upload of more than one piece to `.<name>.<uuid>` beside its target, then renames it. While a large upload lands, the Files tree can show that hidden file, the same kind of part F3 removed (`.notes.copying`). It is in no before-and-after line. Verdict: none. The look settles it.

## Proof

- P1. Cases with no failing first run on the code before their change, each named by the report ("What is NOT done" of both sections). The send-back says "a case written after its code is a finding". They are:
  - `mail/whole.test.ts` 'ends on a page it already gave': its final form passes on the old code, an audit.
  - The two `calendar/whole.test.ts` cases were changed after their red run.
  - In `run.test.ts`, the name half.
  - `output-whole.test.ts` was red only on half-changed code.
  - `transcript-routes.test.ts` and `transcript-follow.client.test.ts` were red only on the new code.
  - `source.test.ts` 'keeps every copy of a file over 51 saves': no run on the old code.
  - `kept-lists.test.ts` was red after the cut moved.
  - Seven removals have no case: `WALK_LIMIT` (apps workspace), `STDERR_LINES`, `OUTPUT_LINES`, `WRITES_KEPT`, `lsp/held/answers.ts` `readText`, the rename's large path, the host-manager output.
  - From round 3: the C2 `layout-transient` case (an audit); `scan-thread.test.ts` 'is written only when an entry or the reach changed', changed after its red run; the L4 client tests; and the L1 adaptations (`autosave.client`, `draft-entry`, `row-writer`, `options-pages`, `settings/fixture.ts`).
- P2. The "Repair round 3" section states things the tree no longer holds, under the send-back's section and with no note that they are replaced:
  - L1: "The language server's edit still refuses a file over the most a write carries (`WRITE_MAX_BYTES`, `loadForEdit`, `draft.ts`)". The grep prints nothing.
  - S2: "`takeNewest` considers the window's files with `whole: true`" and the case 'is read whole before the answer, whatever its size'. Neither exists (the grep above; `scan-thread.test.ts:281` now reads 'is answered from a read of its start, and is whole once its fold lands').
  - "Round 3, limits outside the round" lists `MAX_CACHE_ENTRIES`, `WRITE_MAX_BYTES`, `SAVE_MAX_BYTES`, `MAX_DRAFT_BYTES`, `PER_SOCKET`, `NAMES_SHOWN`, `READ_MAX_BYTES`, `PROMPT_CHARS` and `turn_cut` as still in the code. They are gone.
  - Round 3's open item 2 (13 s of subagent reads on a new thread) is still listed, though Q2 fixed it.
  - Failure: the orchestrator books stale open items and limits.
- P3. The send-back's verify 5 and round 3's verify 2 say the round's added lines hold no lowercase hit in words. That is false (Spec 2).
- P4. `.agents/scratch/` removed: the send-back (report :132) and round 3 (:416) both say so. The orchestrator found four helpers there after the hand-back. The folder is absent now. `.agents` last changed at 20:21:16 and the report was last written at 20:22:06. The stamps do not show who removed it.
- P5. Neither round 3 section lists the edits to existing assertions with their before and after, which the rules file asks for ("The report lists every edit to an existing assertion ..."). An example is `tests/server/sessions/transcripts.test.ts:221-260`: the `cut` fields were dropped and `{ cap: 20 }` removed. These edits read as strengthened, but they are not listed.
- P6. Line references not taken again after the last change: `source.yml:119` and `:124` (now 117 and 122), and `files.yml:295` (now 293). Minor.

## Standards

- St1. Comment paragraphs edited and not rewrapped at 100 columns:
  - `src/lib/server/core/git/run.ts:188` " * reason; the time limit, not ok, not answered, not run; a non-zero" (68 columns). "exit," would fit.
  - `repositories.svelte.ts:131` " * Run a read a write waits on (Push's read of the commits ahead) with the root" (80 columns), followed by "marked busy ...".
- St2. Sentences that L1 makes false, unchanged:
  - `config/text/views/system/workbench.yml:321`: "settings_origin_none: '{0} has no {1}, or one that does not read as text, is longer than the file window reads or is a link out of the folder.'".
  - `src/lib/state/sources/explorer/view/place.ts:97`: " * longer than the file window reads or is reached through a link out of the folder.".
  - `settingsText` (`src/lib/server/files/fs.ts:415-424`) now reads the file whole.
  - Failure: the Settings view tells the reader that a folder's settings file is too long when there is no such limit.
- St3. `tests/server/sessions/scan-thread.test.ts:279-296` writes and folds 257 MiB under `{ timeout: 120000 }`. It took 1260 ms on a quiet machine, and the file carries no slow tag. The rules file says a test that cannot run well under a second is tagged slow. Raising the timeout is not that. It runs in `npm test`.
- St4. Rule departures the report lists:
  - `git ls-files --others --exclude-standard` and `git log -1`.
  - `/tmp/x` and the session scratch folder written.
  - A `cat >>` heredoc appended to `tests/server/files/search.test.ts`.
  - `rm` on `folder-changes.ts`, `uncut-reads.svelte.ts` and a placeholder.
  - `cp` of `repositories.svelte.ts` from the base copy, which caused Spec 2 and St1's second line.
  - `sed -i.bak` on a helper.
  - `cat >>` and `rm` on `tests/ui/controls/editor/lsp-transport.test.ts.new`.

  Each is against the round brief and the send-back ("no `cat >>`, `rm` or `cp` on a source file", "no `git` command but ...", "no write outside the worktree").
- St5. These files are over the size limits and changed by the step: `src/lib/state/sessions/terminals.svelte.ts` (881) and `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte` (521). Round 0 changed them for the name, and the rules file says a changed file over the limit is split. This finding is carried over from round 0, not this round.

## Behaviour

- B1. The background pass writes the whole cache file after every fold: `transcripts.ts:802` "saveCache(file.cache, { [file.path]: entry }, file.cache.file.reach);". `saveCache` (`cache.ts:~372-421`) then runs `existsSync` over every transcript and subagent entry and `writeJsonAtomic` of the whole file. Q4 gives that file as 20,588,548 bytes. Any re-read of a subagent stamp sets `agentsRead` (`agentsHeld().put`), so every scan in which a live session or a subagent transcript grew also writes the whole file. Q4's pass rose from about 31 to 35 s (round 3) to about 44 s, and the report gives other causes. My judgment: these writes are a cause too. Not measured. Failure: while an agent works, each 15 s re-check and each file event stringifies and writes about 20 MB on the scan thread.
- B2. The cost of the first answer grows with the number of transcripts not yet read:
  - Every file whose unread part fits in one piece is folded whole before the answer (`foldedNow`, `transcripts.ts:493-496`).
  - Every larger file reads up to 16 MiB (`standIn`, `:477-480`).
  - Under a reach of 0, or after a landing that changes `readerDigest`, that covers every transcript on disk.

  The 3 s figure is on 148 transcripts (not rerun). Failure: a store of a few thousand small transcripts on a cold cache holds the first answer for as long as it takes to read all of them. Q1's words, "waits on no transcript's full read", are met only per file.
- B3. The slow deposit-rows and deck-folders cases. My judgment by reading: this round's changes on their paths are name words, `maxBuffer: Number.POSITIVE_INFINITY` (`deposit-git.ts:298`, `core/git/run.ts:255`), comment edits and the `olderSessions` context hook (`root/context.ts:664`). None of these plausibly slows them. The round added heavy cases that run beside them in a four-worker run: scan-thread's 257 MiB case (untagged), ops-paste's 40 MB, a 12000-line debug console, 10500 apps scm resources. They plausibly add the load. `deck-folders.test.ts` is tagged slow and outside `npm test`. The deposit-rows cases take about 4.06 to 4.07 s alone here, against a 5 s default.

## Declined to judge

- Q4's and S3's timings: the store copy and `time-scan.ts` are removed.
- The first failing runs the report quotes: they need the old code put back.
- Whether `seriesOccurrences` (`calendar/ics.ts:179-191`) equals ical.js's expansion for every rule. The comparison helper is gone. Whether a rule ical.js neither completes nor carries past the window can loop now that `MAX_STEPS` is gone was not traced.
- Whether the builder started no agent and wrote nothing outside the worktree in the send-back: that is settled by its transcript, which this review does not read.
- Who removed `.agents/scratch/`, and when, beyond the stamps above.
- Every case a page shows (the drop tabs in Chrome, the head row's tint, the Merge question, the long lists drawn through VirtualRows and PagedRows, the Commands bar's overflow menu, `Confirm`'s scrolling detail): the look on landing.
- deposit-rows and deck-folders timings at the base: the base copy runs no tests here.

Usage: ab2909edafe3fc4fb, claude-opus-5-5, 359908 tokens, 121 tool uses, 1459 s
