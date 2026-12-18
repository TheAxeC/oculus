# Brief check of O230 (oculus main at c96d4c00e)

Read: `.scratch/migration/agents/briefs/O230.md` (150 lines), `.scratch/migration/agents/spec.md` (109 lines, whole), `plan.md:1994` (O230's step line), the Rulings lines 2168 (Step grouping), 2181/2182/2185 (932), 2189 (940), 2211 (952), 2213 (947), 2214 (949), and `orchestrator-state.md:280-282` (924, 920, 922). `plan.md` has no `## Goal` section (`grep -n "^## " plan.md`: Steps, Could run in parallel, Rulings, Agents, Blocked); its goal is the first paragraph ("Execution ledger for `tools/oculus/DESIGN.md`"), so "the goal this step delivers" below is O230's step line read with rulings 920, 922, 924 (2)(a), 932 (3), 940, 947, 949 and 952.

## Names

Command: `git grep -l -F "<name>" -- . ':!config/local.yml' | grep -v -E '^(src/|tests/|config/defaults/[^/]+\.yml$|config/options/|config/schemas/|config/text/|docs/templates\.md$|docs/apps\.md$|docs/diagrams/)'`, run for each of `HUB_FILE`, `isHubFolder`, `hubFolders`, `hubTargets`, `allHubs`, `primaryConfig`, `status_bar.repository`, `new_entry_folders`, `Make Folder a Hub`, `collection: hubs`.

- `hubFolders`: no hit outside the write list.
- `HUB_FILE`, `isHubFolder`, `hubTargets`, `allHubs`, `primaryConfig`, `status_bar.repository`, `collection: hubs`: the hits are only in `.scratch/migration/` (old briefs, reviews, `plan.md`, `choices.md`, `orchestrator-*.md`). These are ledger history, and the change does not make them false as records.
- `new_entry_folders`: hits in `docs/HELP.md` and `docs/data-map.md` (item 13 covers these as Doc text) and `.scratch/migration/agents/guarded.md`. guarded.md is the orchestrator's file; each entry whose test the step changes needs its title updated at landing. The brief does not say this.
- `Make Folder a Hub`: hits in `docs/HELP.md` and `docs/data-map.md` (item 13), `.scratch/migration/agents/guarded.md`, and **`README.md:92`**: "Right-click the folder and choose Make Folder a Hub..., then tick the collections the hub keeps and press Make. Oculus writes `.oculus/config.yml` and a data file under `.oculus/data/`...". Item 6 makes this false: the dialog gains a Key box and also writes `project.yml`. `README.md` is not in "Paths this step writes" and not in item 13's "Doc text" list. **Defect of the brief.**

Further hits the change makes false, found with `git grep -n -E "portfolio_deck|...|primary:|wallpaper\.image|secrets_dir|notes_dir" -- docs README.md utils bin config` and the `grep`s shown:

- `utils/shots/hub.mjs:340` `primary: FOLDER` (`FOLDER = 'demo'`, line 39). It names the primary by a workspace folder's name. After item 3 it holds only if the demo fixture's hubs record has `id: demo`, and the brief does not give the demo hub's key. `utils/` is outside the write list.
- `config/text/findings.yml:45` `primary_not_hub: primary names {0}, which holds no .oculus/config.yml; the workspace has no primary`. Item 1 makes this false. (The file is in the write list, but Case 7 asks for "the workspace file's finding as today".)
- `src/lib/server/edit/writes/config/lists/folders.ts:378` `renameFolder`: "a folder that is the primary carries `primary` with it", and code at line 402 `primary: held.primary === from ? to : held.primary`. Also `setPrimary` (line 356-374), which refuses a name that is no workspace folder (`no_folder`) and a folder that is not `found.hub`. Item 3 (primary named by the hub's key) makes both false. A Save of `primary: main` from the new primary row would be refused "no folder". This file is not in the brief's Read list. The same sentence is in `WorkspaceRows.svelte:5`.
- The tree models a hub as a mark on a served workspace root: `WorkspaceRoot = RepositoryRoot & { hub?: true }` (`model-entities.ts:838`) and `Root.hub` ("A root marked `hub` holds `.oculus/config.yml`", `server/files/workspace/folders.ts:42-45`, set at 197 and 224). `git grep -l -E "\.hub === true|hub: true|\bhub\?: true" -- src | wc -l` gives 26 files. Readers that take a hub's name as a served root's key, or a hub's folder as a root's top, include:
  - `placeOf` (`data/snapshot/place.ts:19-23`, `root: rootOf(project)` with the path relative to the hub's folder);
  - `withSecrets` and `withNotes` (`data/helpers/files/private-folders.ts:30-43`);
  - `availableIn` (`server/files/workspace/open.ts:118-140`), which lists workspace files only of workspace folders marked hub.

  With the hub at `research-hub/hubs/main`, none of these finds it. The brief names neither the mark nor these readers. Item 1 names only the 28 `HUB_FILE`/`isHubFolder` files, and item 11 names only readers that take a hub's folder as a repository's top.
- `wallpaper.image` names a hub by its name. Help text: "names one of them as the hub's name and the file's name joined by a slash" (`config/options/sources.yml:229`). research-hub's value is `image: research-hub/ss_7f42...jpg` (`config.yml:213`). With the hub's name becoming `main`, the value must become `main/...`. Item 10's Data change list leaves it out.
- `secrets_dir`, `notes_dir` (help "written relative to the hub", `sources.yml:235,242`, 27 `src` files each), and `bookmarks`, `schedules`, `apps_dir` (help "resolved against the primary hub's folder", `sources.yml:248,253,258`). These are paths in settings that item 7 neither converts nor lists among its exclusions. Ruling 920 says "the only paths in settings or any other file are the folders' paths in the workspace file", and 932 (3) replaced the hub-relative short form. Premise 16's list of places is incomplete for the same reason.

## The step line

Mapping of `plan.md:1994` to the brief's "What to build":

- 920 d1 (a hub is a record with `collection: hubs`, drawn by the one card code): items 1 and 4.
- 920 d2 (a folder is a hub by that record; `.oculus/config.yml` holds its settings): item 1.
- 920 d4 (the `hub:` key, else the nearest hub, else the primary; with no primary, no hub and a write refused; keys unique; a `hub:` naming no hub is a finding): items 1 and 2.
- 920 d5 (nested hubs): item 2. But the brief does not change Make Folder a Hub's offer rule `makeOffer` (`hub-names.ts:628`, `hub: !made && !above && ...`), which offers no hub inside a hub. Nested hubs therefore cannot be made from the menu.
- 920 d6 (research-hub's hub moved; references follow once; ids `main:<key>`; the workspace file; "the saved layout's key"; the ignore line; files of the hub and of ordo): item 10. **"The saved layout's key" has no requirement.** Item 10 lists record ids and "hub-relative document paths" only. `grep -o "research-hub/\.oculus[^\"]*"` over `~/.oculus/*.json` shows the workspace-file path `research-hub/.oculus/workspaces/research-hub.yml` in `layouts.json`, `workspace.json` and `layout-writes.json`, and `research-hub/.oculus/apps/witch-hat-circles` in `approvals.json`. Item 10 names none of these.
- 920 d6's note ("whether oculus finds the hub's git repository from a folder below the repository's top not verified"): item 11.
- 920 d7 with 932 (3) (every place in settings `{ root, path }`): item 7, incomplete as noted under Names.
- 920 d8 (folders' paths in the workspace file): item 8.
- 920's note (`primary:` names the primary hub's record): item 3.
- 922 (`status_bar.repository` as a folder and a path): item 7.
- 924 (2)(a) with 940 (the hub's card lists its findings, each opening its place): item 5.
- 947 (the card as sketched): item 5.
- 949 (Make Folder a Hub with a Key box): item 6.
- 952 (folder path editable, Choose, refusal under the row): item 9.
- "Runs after O229" (Step grouping): met; O229 is landed (`git log` head c96d4c00e "Land O229").

## Premises

- Line 11: holds. `sed -n 10,14p hub-names.ts` gives the quoted sentence; `HUB_FILE` is at line 550; `manifests.ts:24-26` has the sentence; `grep -rln "HUB_FILE\|isHubFolder" src | wc -l` gives 28.
- Line 12: holds (`manifests.ts:21-26`).
- Line 13: holds. `grep -n primary research-hub.yml` gives `15:primary: research-hub`; `open.ts` lines 64, 80 (`hubOfFile`) and 246-257 as stated.
- Line 14: holds. `roots.ts` exports `hubFolders` :43, `hubTargets` :95, `allHubs` :114, `primaryConfig` :143. `git.ts:693` is the quoted line. Not stated: `git.ts:686` `nestedRepositories(hubDir, ...)` walks below each hub folder, and that walk feeds `syncNested` (`git/clone/exclude.ts:190`), which writes the hub repository's `info/exclude` block.
- Line 15: holds. `find ~/workspace -maxdepth 4 -path '*/.oculus/config.yml'` gives only `/Users/axelfaes/workspace/research-hub/.oculus/config.yml`. `grep -rln "collection: hubs" ~/workspace --include=project.yml` gives nothing.
- Line 16: partly holds. `config/defaults/sources.yml:9-14` is as stated. `research-hub.yml:31` `repository: /Users/axelfaes/workspace/research-hub`. The list is incomplete: it lacks `secrets_dir`, `notes_dir`, `bookmarks`, `schedules`, `apps_dir` and the hub name inside `wallpaper.image` (see Names).
- Line 17: holds. `grep -n` over research-hub's `config.yml`: `15:portfolio_deck: deck`, `128:  folder: side-projects/theaxec.github.io`, `165:linkedin_dir: ...`, docs at 169-173, folders at 45-50. Not stated: `config.yml` already writes `new_entry_folders` places with `root: research-hub` (lines 9-12), and `wallpaper.image: research-hub/...` (213).
- Line 18: counts hold. `git grep -l "\.oculus/" -- . ':!side-projects/theaxec.github.io' | wc -l` gives 77; ordo gives 18; `.gitignore:154 /.oculus/local.yml`. The `grep -l "research-hub:" ~/.oculus/*.json` list is five files, not four: `deposit-checks.json`, `layouts.before-O114.json`, `layouts.json`, `transcript-cache.json`, `views.json`.
- Line 19: holds. `wc -l WorkspaceRows.svelte` gives 132, and the head comment is as stated.
- Lines 20 and 21: hold. `pick.ts:20,50,53`. MakeDialog has 118 lines; the route and `make.ts` exist.
- Line 22: holds (`model-entities.ts:16-25`).
- Line 23: holds. `ls config/schemas/collections/*/` shows no `hubs.yml`.
- Line 24: holds. `ls tests/fixtures/hubs/` shows `hub-build.ts`, `workspace.ts`, `real-hub.ts` and others.

## Cases and checks

- No "before and after" lines. `spec.md:62` says "The brief carries the lines word for word", but `grep -n -i "before.*after" O230.md` hits only the report-shape line 149. Visible changes not in the brief:
  - the Settings place control (a workspace folder picked from a list, then a path);
  - the primary row listing keys;
  - the folder path box with Choose;
  - the Key box;
  - the hub card;
  - the hubs view;
  - the hub page's finding list.

  The Settings control of a place is a visible shape Axel has not ruled on. 932 (3) rules the stored form only, so under `spec.md:61` it is its own question.
- Item 12 conflicts with the rules file as written. It has the builder write the demo hub's hubs record, a `project.yml` under `tests/fixtures/hubs/demo/`, while `spec.md:38` says "never a `project.yml`". The tree already holds 14 fixture `project.yml` files (`git ls-files tests/fixtures/hubs/demo | grep -c project.yml`), so the brief should name the exception.
- Case 7 ("the workspace file's finding as today for a primary naming no hub") asks the builder to keep `findings.workspace.primary_not_hub` / `primary_unknown` (`findings.yml:44-45`). The first says "which holds no .oculus/config.yml", which the step makes false.
- Case 13: the page lists findings "each opening its line". The brief's decision 3 rests this on "as every record's page does (O232)", and O232 is not landed (`plan.md:1998` `- [ ] O232`, "beside O230"). The case depends on a step in flight.
- Cases 13, 14 and 16 are page-only and are covered by the preamble (look at landing). That is consistent with `spec.md:67`.
- No case asks the builder to quote or explain a place the step does not change.

## The question

Cases:
1. One hub `main`: **yes, it could pass.** The fixture's hub can sit at a workspace folder's top, where the `Root.hub` mark, `placeOf` and `availableIn` keep working. That never tests a hub below a folder's top, which is research-hub's target.
2. Config with no record: no. This is the definition itself.
3. `ws/hubs/main` with `ws/projects/a`: **yes.** It checks ownership only. `placeOf` would give `root: main`, which is no served root, with a path relative to `ws/hubs/main`, so the project's card, page and document route open nothing.
4. Inner hub: **yes, as a reader case.** The reader can never make it: `makeOffer` offers no hub inside a hub.
5. `hub: teaching` / `hub: nope`: no.
6. Two `id: main`: mostly no. "The second" depends on the walk's order, which the brief does not fix.
7. `primary: main`: **yes.** It reads the file only. `setPrimary` (`folders.ts:356-374`) still refuses a key that is no folder name, so the Settings primary row cannot save `main`.
8. `website.folder`: **yes for item 7 as a whole.** One key of thirteen is checked.
9. `stage_folders`: no.
10. Default place with no root: no.
11. `status_bar.repository`: **yes.** It checks the reader only. The status bar's own picker writes the key (`ui.svelte.ts:511` `writeOption(BEHAVIOR, 'status_bar.repository', next)`), and no case covers that write.
12. Make on `~/x/teaching`: **yes for 949 within nested hubs.** The folder is in no hub; the same Make inside a hub is not offered.
13. Card with 2 findings: **yes.** Item 5 counts a finding as the hub's "when its file lies in the hub's folder". A data file placed outside the hub's folder by `collections[].file: { root, path }`, which item 7 allows, is never counted.
14. Folder row: no, but Choose itself is only looked at.
15. Git roots hold `research-hub` once: **yes.** The nested-repository walk (`git.ts:686`) still walks only below `research-hub/hubs/main`, finds none of research-hub's nested repositories, and `syncNested` rewrites research-hub's `info/exclude` block without their lines. Those repositories then show as untracked, and `git add -A` records them as embedded repositories. On this machine today the block is empty: `sed -n '/BEGIN nested-repos/,/END nested-repos/p'` gives 2 lines.
16. Hubs view: no (look).

Items:
1. **Yes.** Rewriting the 28 `HUB_FILE`/`isHubFolder` readers passes while the 26 files of the `Root.hub` mark, `placeOf`, `withSecrets`/`withNotes` and `availableIn` still treat a hub as a workspace root.
2. No.
3. **Yes**, as for Case 7 (`setPrimary`, and `renameFolder` carrying `primary`).
4. Partly. The brief does not say how a collection with "no data file" is registered, when `collections:` help says "An entry needs a key and a file".
5. **Yes**, as for Case 13, and the page relies on O232.
6. **Yes**, as for Case 12. A folder holding `.oculus/config.yml` with no record, the finding of item 1, has no way to be repaired: Make offers no hub on a folder marked hub today, and a ticked `config.yml` that already exists is refused `exists`.
7. **Yes.** Its list leaves out `secrets_dir`, `notes_dir`, `bookmarks`, `schedules`, `apps_dir` and `wallpaper.image`'s hub name, contrary to 920's "the only paths ... are the folders' paths in the workspace file".
8. Yes. No check is named for "no other file names a path to a folder".
9. No, except for the inputs listed below.
10. **Yes.** The list can be complete to the brief's enumeration while leaving out the layout's key and the other `~/.oculus` paths named under The step line, `wallpaper.image`, and the hub's untracked `.oculus/local.yml`. That last one is covered only if "the `.oculus/` folder moved" is read to include it.
11. **Yes**, as for Case 15.
12. No.
13. **Yes.** `README.md:92` stays false.

## Implied inputs

Each is missing from "Cases"; the expected result follows each.

- **A hubs record with no `.oculus/config.yml`** (Make with `config.yml` unticked). Expected: a hub on oculus's defaults, whose first Settings write creates the file. `config-place.ts:11` says "A hub other than the primary is a hub only while its settings file is there", which the step makes false.
- **A hand-written hubs record with an empty `id`, or one holding `:` or `/`.** Expected: a finding and no hub. `spec.md:75` requires the check. A `:` breaks `<hub>:<key>` and a `/` breaks `wallpaper.image`.
- **Renaming a workspace folder that places name as `root:`.** Expected: undecided by the brief. Either the rename carries every `root:` or each place becomes a finding. Either way `renameFolder` must stop carrying `primary`. This is a visible decision.
- **Removing the workspace folder that holds the primary hub.** Today the `primary:` line is removed with it (`folders.ts:8-10`). The expected result under hub keys is undecided.
- **Editing the path of the folder that holds the open workspace file or the primary hub.** Expected: undecided. The primary hub and the open workspace file's hub leave the workspace.
- **A hub below a workspace folder's top: the workspace switcher.** Expected: research-hub's workspace files under `hubs/main/.oculus/workspaces/` are listed. `availableIn` lists only folders marked hub.
- **A hub below a workspace folder's top: its secrets and notes folders.** Expected: `secrets_dir`/`notes_dir` resolve under the hub's folder (`private-folders.ts` marks roots only).
- **A hub below a workspace folder's top: a project's place.** Expected: `placeOf` gives the served root `research-hub` and the path inside it.
- **The primary hub's `local.yml` at start** (port, Claude CLI). Expected: read from `hubs/main/.oculus/local.yml`, found through `primary: main`.
- **Make Folder a Hub on a folder holding `.oculus/config.yml` and no record.** Expected: offered; it writes only `project.yml`, with the existing file shown as present.
- **Make Folder a Hub inside a hub's folder.** Expected: offered (920 d5).
- **Choose cancelled.** Expected: the path is unchanged and nothing is held.
- **The path box given a file.** Expected: refused "no folder" under the row (item 9 says so; no case does).
- **The path box given a path equal to another folder's by real path** (a symlink, a trailing slash). Expected: refused as another folder's path.
- **A path inside another folder** (theaxec.github.io inside research-hub). Expected: allowed.
- **A hub data file outside the hub's folder.** Expected: its findings counted on the card.
- **The status bar's repository picker writing the key.** Expected: `{ root, path }`.
- **Two hubs and no primary.** Expected: records under neither hub belong to no hub, and writes to them are refused. Low cost; implied by Case 3.
- **A saved layout or view holding `research-hub:<key>` before the data change.** Expected: shown as unknown, with no migration code. Covered by item 10.

## ADRs

`ls docs/adr` gives "ls: docs/adr: No such file or directory". No ADR applies.

## Dictated text

The brief is ASCII: `LC_ALL=C grep -n '[^ -~]' O230.md` prints nothing.

- `grep -n "settings with no hub record" O230.md` (lines 28, 65), the finding's words: holds.
- The card sketch: `grep -n "Research hub            \* primary"` (35), `"key: main"` (36), `"folder: research-hub / hubs/main"` (37), `"projects 41 | venues 63 | people 58"` (38), `"! 2 findings"` (39). Holds, on the reading that `*` and `!` stand for glyphs taken from `config/catalogs/glyphs.yml` (`spec.md:51`); the brief does not say so.
- The Make sketch: `grep -n "Make Folder a Hub$"` (45), `"Key  \["` (46), `"\[x\] config.yml"` (47), `"\[x\] local.yml"` (48), `"\[Make\]"` (49): holds.
- `title: Research hub`: `grep -n "Research hub"` (55, 102): holds.
- `"no such folder"`: `grep -n "no such folder"` (77): holds.
- `"2 findings"` (76): holds.
- `"Give it a folder"` (31, 79): holds. It is the existing label of 932 (4).
- The report section names `"Data change"` (55) and `"Doc text"` (58): hold.

## Declined to judge

- Whether each of the 28 `HUB_FILE`/`isHubFolder` readers and the 26 `Root.hub` files needs a change. They were counted, not read one by one; three (`placeOf`, `private-folders.ts`, `availableIn`) were read.
- The guarded.md entries the step's tests fall under. I grepped them but did not map them to the cases; that is `/spec`'s and the builder's work.
- The terminal start folder and the schedule watch named in item 11. Not read.
- Whether `docs/templates.md` and `docs/apps.md` describe hubs and places. They are in the write list, and item 13 asks for their rewrite.
- Whether ordo's 18 files name research-hub's own `.oculus/`. The brief itself says not each one does.

Usage: a948d56294a2b9fe8, claude-opus-5-5, 190435 tokens, 70 tool uses, 397 s.

## Closed

Raised to Axel in one stop, open item 963 (the brief cannot take them without a choice he would see):
- Cases and checks, the missing before and after lines, and Names, the place control: how a place setting is edited in Settings, with every visible change of the step as before and after lines.
- Implied inputs, renaming a workspace folder that places name as `root:`: whether the rename carries every `root:` with it or leaves each a finding.

Closed by Axel's ruling on 963, (1) (a) and (2) (a), 2026-12-19: item 7 of the brief draws the place row as a folder pick list, a path box and Choose filling both, with its sketch; item 9 has a folder rename rewrite every `root:` naming it in the same Save; the cases hold both. The brief's before and after lines are in the state file's open item 963 and the visible parts in items 5, 6, 7 and 9.

Closed in the brief at the `/spec` of O230 after the ruling, which does not run the check again:
- Names, `README.md:92`: `README.md` lines 92-93 join "Paths this step writes", item 6 rewriting them.
- Names, `utils/shots/hub.mjs:340`: the demo hub's hubs record has `id: demo`, so `primary: demo` holds; `utils/shots/hub.mjs` joins the write list for any line the change makes false.
- Names and Case 7, `config/text/findings.yml:44-45`: `primary_not_hub` is reworded to say the primary names no hub's key; Case 7 expects the reworded finding.
- Names and Case 7, `folders.ts` `setPrimary` and `renameFolder`: item 3 changes both (the primary is saved by a hub's key; a folder rename no longer carries `primary`), and the file joins the Read list; `WorkspaceRows.svelte:5` is reworded.
- Names and item 1, the `Root.hub` mark (26 files), `placeOf`, `withSecrets`/`withNotes`, `availableIn`: item 1 names them; a hub is no longer a mark on a served root, and each reader finds a hub's folder from the hubs record, a record's place as the served root holding it and the path inside it.
- Names, `wallpaper.image`: its hub part is the hub's key; item 10's Data change list gains `main/<file>`.
- Names and item 7, `secrets_dir`, `notes_dir`, `bookmarks`, `schedules`, `apps_dir`: places, added to item 7 and the premise list.
- The step line, 920 d5 and `makeOffer`: Make Folder a Hub is offered inside a hub's folder, and on a folder holding `.oculus/config.yml` with no record, where it writes only `project.yml`.
- The step line and item 10, the saved layout's key and the other `~/.oculus` paths (`layouts.json`, `workspace.json`, `layout-writes.json`, `approvals.json`, and five files with `research-hub:`): item 10's list names each.
- Premises line 14 and Case 15, the nested-repository walk (`git.ts:686`, `syncNested`): item 11 makes the walk run from the repository's top that holds a hub, so research-hub's `info/exclude` block keeps its lines; Case 15 checks the block.
- Premises line 18: five files, not four.
- Item 4, a collection with no data file: the hubs collection is registered by oculus with no `file:`, and the `collections:` rule names that exception.
- Cases and checks, `spec.md:38` and the demo fixture: the brief names the fixture `project.yml` files as test data the step writes.
- Case 13 and item 5, the page depending on O232: O230 builds the hub page's finding list itself.
- Case 13, a data file outside the hub's folder: a finding is the hub's when its file is one of the hub's settings, data or website files by the hub's own settings, wherever it lies.
- The question, Case 11: a case for the status bar's picker writing `{ root, path }`.
- Implied inputs: cases for a hubs record with no `config.yml`, a bad `id`, the workspace switcher with a hub below a folder's top, secrets and notes there, a project's place there, the primary's `local.yml` at start, Make on a folder with settings and no record, Make inside a hub, Choose cancelled, a file in the path box, a path equal by real path, a path inside another folder, removing or moving the folder holding the primary hub (today's rule: the primary goes with it), and a saved id before the data change; `config-place.ts:11` reworded.
- Dictated text, `*` and `!`: the brief says both are glyphs of `config/catalogs/glyphs.yml`.
- Names, `guarded.md`: the brief says the orchestrator rewrites the entries at landing.
