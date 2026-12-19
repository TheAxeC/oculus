# O232 refuter report

Usage: aa9483e75259eb9f1, claude-opus-5-5, 181791 tokens, 97 tool uses, 842 s (the completion notice).

Reviewed in /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O232 against base b310b49ee. Read: plan.yaml, the state file's dispatch entry, brief O232.md, spec.md, guarded.md, O232-brief-check.md, plan.md step line 1999 and rulings 940, 953, 961, 964 and 968, the diff (`git diff b310b49ee`), every new file, the two new test files, and the builder's report O232-report.md (read last). No O232-cases.md exists. The repository has no docs/adr folder. Nothing was edited. My scratch folder (/private/tmp/claude-502/s/422489677454/scratchpad/O232r) was removed, and `ps` lists no vitest or svelte-check process of mine (count 0).

## Verification lines (verbatim)

All run from the worktree root under `nice -n 10`. The changed-file list comes from `git status --short` (deleted paths and .scratch left out, new folders expanded): 210 files, 184 of them .ts or .svelte.

1. `npx prettier --check <changed files, .svg and .dot left out>`:
```
Checking formatting...
All matched files use Prettier code style!
```
With the .dot files included, prettier stops with `No parser could be inferred for file ".../docs/diagrams/layers.dot"`. Those files are generated and are not prettier's.

2. `npx eslint <changed .ts/.svelte>`: no output, `eslint exit: 0`.

3. ASCII gate (spec.md's perl) over the changed files: no output, `ascii exit: 0`. The same gate over every file under `src tests config` (with `! -name local.yml`): no output, `exit 0`.

4. `npm run check`:
```
1797691118397 COMPLETED 4840 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```

5. `sh utils/unused-exports.sh` diffed with `../migration-O232-base/unused-exports.txt`:
```
306d305
< src/lib/state/system/audit.svelte.ts: AuditKind
308a308
> src/lib/state/system/findings/audit.svelte.ts: AuditKind
```
The only change is the moved file's line, so no new unused export.

6. `sh utils/tree/folder-check.sh`: no output, `folder-check exit 0`.

7. Guarded and usage tests, by file: `npx vitest run tests/routes/edit/audit-mute.test.ts tests/checks/config/config.test.ts tests/checks/config/config-folder.test.ts tests/data/sources/config/settings/focus-sections.test.ts tests/data/sources/config/boards.test.ts tests/data/sources/config/counts.test.ts tests/state/workbench/count-row.test.ts tests/server/machine/usage/logged-out.test.ts tests/server/machine/usage/refresh.test.ts tests/routes/docs/primary-key.test.ts --maxWorkers 2 --reporter dot`:
```
 Test Files  10 passed (10)
      Tests  138 passed | 2 skipped (140)
```

8. Tree, source, imports and diagrams checks: `npx vitest run tests/checks/tree tests/checks/source tests/checks/imports tests/checks/diagrams --maxWorkers 2 --reporter dot`:
```
 Test Files  5 failed | 9 passed (14)
      Tests  6 failed | 150 passed (156)
```
Every failure is `Error: Test timed out in 5000ms`: diagrams.test.ts (2 tests), palette.test.ts, catalog-file-keys.test.ts and history.test.ts. `uptime` showed load averages of 9.43, 8.38 and 11.18. Run one file at a time with `--maxWorkers 1`, the same tests timed out again. Run as `npx vitest run <those four files> --maxWorkers 1 --testTimeout 120000 --reporter verbose`, all of them pass:
```
 Test Files  4 passed (4)
      Tests  55 passed (55)
```
The two slowest were 'are what the source gives now, each file byte for byte' at 13065ms and 'is what the palette gives now' at 16933ms. Because the committed diagrams and the palette page equal what the source generates, I did not run `npm run diagrams`, which writes files. I could not run these files on the base: the base copy has no node_modules. So it is not established whether the 5000ms limit is missed only because of the machine's load.

9. Builder's quoted commands, rerun: `npm run check`, prettier, eslint, the ASCII gate, unused exports, folder-check, the guarded and usage files, and the tree, source and imports checks, all above. I did not rerun the builder's run of 253 related test files (see "Declined to judge").

10. Case reproduction. I wrote my own read-only script and a vitest config in the session scratch folder that loads the worktree's vite.config.ts, and ran it with `npx vitest run --config <scratch>/vitest.config.mts --maxWorkers 1`. The run is marked failed only because the repository's config requires an assertion and the script makes none; it printed:
```
 "owner: workspace file at its real place inside the hub folder": { "kind": "hub", "hub": "research-hub" },
 "owner: workspace file under ~/.oculus": { "kind": "workspace" },
 "owner: file of nested non-hub folder theaxec.github.io": { "kind": "hub", "hub": "research-hub" },
 "owner: oculus config/defaults/behavior.yml": { "kind": "oculus" },
 "owner: oculus package.json": { "kind": "folder", "folder": "oculus" },
 "owner: ~/.oculus page-state": { "kind": "folder", "folder": "oculus-state" },
 "apps: by app": [ "clock: unknown glyph" ],
 "apps: not-an-app rows (row label = folder)": [ "ordo/ordo", "ordo/" ],
 "settings: workspace-file finding folders[2], rows/lines": [ 0, 0 ],
 "signature: same file+key, message in two languages, no worded": false,
 "bar: gmail running, backup+uhasselt logged_out": "ok | Usage refreshers: ok. Logged out: backup, uhasselt. Open Usage.",
 "bar: gmail refreshing, backup+uhasselt logged_out": "refreshing | Usage refreshers: refreshing. Logged out: backup, uhasselt. Open Usage.",
 "bar: all logged_out": "logged out | Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage.",
 "bar: down + logged_out": "down | Usage refreshers: down. Logged out: backup. Open Usage.",
 "bar: backup mid-tick (refreshing), uhasselt logged_out": "refreshing | Usage refreshers: refreshing. Logged out: uhasselt. Open Usage.",
 "focus [\"command_center\",\"findings\"]": [ ["command_center","findings"], [] ],
 "focus [\"findings\",\"findings\"]": [ ["findings"], ["focus.sections names findings more than once; it is drawn once"] ],
 "focus [\"command_center\",\"tasks\"]": [ ["command_center","tasks"], [] ],
 "counts has findings row": false
```
Real workspace layout, from `sed -n 1,16p ~/workspace/research-hub/.oculus/workspaces/research-hub.yml`: the workspace file lies inside the hub folder `research-hub` (`~/workspace/research-hub`), and the folder theaxec.github.io is nested inside that hub (`path: ~/workspace/research-hub/side-projects/theaxec.github.io`).

Cases I reproduced: the owners (workspace file, Oculus config, oculus package.json, ~/.oculus, the nested folder), the app rows, the Settings placement of a workspace-file finding, the signature across languages, every usage bar case, the three focus.sections cases and the counts row. I did not reproduce the record groups, mute, search, every-finding-drawn-once or the no-finding case. Those rest on the builder's quoted run plus my reading of groups.ts and findings.svelte.ts. The card mark, the page section, the Present tile line and the status bar's scroll into Focus all need a page or a second build, and none was run.

## Item verdicts

1. Owner on every finding: **violated.** The record is set at the raise sites the report lists, and I read them in the diff. The order for a finding with no record is wrong: findingOwner tries `hubOfFinding` before the workspace file (owner.ts:79-82) and treats the innermost folder only among hubs (owner.ts:69-70). Two results follow on the real workspace. The open workspace file's findings go to the hub group "research-hub", where ruling 964 Q3 (a) and the case say "Workspace". The findings of the non-hub folder theaxec.github.io go to the hub as well, where 968 Q1 (a) gives that folder its own group. See Behaviour 1.
2. Every finding can be muted: **violated (partial).** Signatures, the shared function and `audit_ignore` hold, and MuteFinding sits on FindingLine, FindingsGroup, FindingsSection, Settings and Apps. The Present tile line has no mute control (Tile.svelte:176-178), although 943 (a) puts the control "on every finding row wherever it shows". See Behaviour 3.
3. Focus's findings section: **holds.** It is the third section by default, folds open by default (`foldOpen`, tab.ts:82-85) with Muted folded (tab.ts:46, 75), has a search box and the group order the item asks for. Record rows open the record page and other rows open the file. The filter narrows only the record groups. The brief's premise about an empty line is wrong: Tasks.svelte:141 draws nothing when empty (`{#if anything}`), so the builder's own empty line is justified.
4. Card mark: **holds.** It goes through FindingsMark, and every kind file the brief names hands its record (I read the diff). The hover adds a heading line the brief does not name (Standards 3).
5. Record page section: **holds** for Project, Entry, Person and Post. Listing has no record (Listing.svelte head comment: "The page of a set of projects that is no record of a file").
6. Settings line: **violated (partial).** Row placement by the longest covering key holds, and so do the file lines of Oculus's own defaults and catalogs. A finding of a user's file that no row covers is not drawn in Settings at all (config/view/findings.ts:13-15 and :92, `if (own === null) continue;`). In my run a workspace-file `folders[2]` finding gave `[0, 0]`. The brief puts it "under its file's line in that group (the file box once O234 lands)". See Behaviour 5.
7. Apps: **violated (partial).** Findings are placed by parsing the key's shape (apps.ts:40-43, `/^apps\[([^\]]+)\]/`), where the brief defines an app's finding as "one whose file lies in the app's folder". A refused folder's row is labelled with the key's text ("ordo/ordo", not "ordo"), and a root's apps folder becomes a "not an app" row labelled "ordo/". See Spec 2 and Behaviour 4.
8. Present tile line: **holds** for drawing the line in place of the chip. The muted check matches on the message text (Standards 1), and the missing mute control is under item 2.
9. Collection missing line: **holds** in behaviour. It is matched on the worded message (places.ts:23; Standards 1).
10. Website lines on Career: **holds.** The per-row Write the website button of the removed Audit section is gone without a ruled before/after line (Behaviour 6).
11. Findings view removed: **holds.** Its files, registration, layout lines and counts row are gone. The status bar item opens Focus and is `inert` with the section off. The report's "Data change" names the lines to remove from layouts.json.
12. Words and docs: **holds**, with paths outside the write list (Spec 3). `grep -rn -i "audit section\|findings view\|view: findings" src config tests docs README.md --exclude=local.yml` hits only the docs/ lines the brief says not to write, and the report gives a "Doc text" replacement for each.
13. Logged-out refresher: **holds.** logged-out.test.ts passes (run 7), and my bar cases match item 13. The account flips to "refreshing" during each tick (Behaviour 7).

## Case verdicts

- bttd, field finding and msg_no_lead: met at state level (builder's run: "record:BTTD source EEG (2)"). The card and page drawing is not verifiable without a page.
- neurips entry, file finding and audit data finding: met at state level (builder's run). The person card and page: not verifiable; no run, mine or the builder's, covers a person.
- Hub config.yml `website.folder`, hub group and Settings row: met (builder's run).
- `local.yml` `downloads[0].label` and vocab `statuses`: met (builder's run).
- Workspace file `missing_dir` in group "Workspace": **unmet** on the real workspace (my run: `{ "kind": "hub", "hub": "research-hub" }`). The builder's case placed the workspace file under `~/.oculus/workspaces/`, which is not where the real file lives (Proof 1).
- Oculus `config/defaults/behavior.yml` in group "Oculus": met (reproduced). With no such finding, the group is not drawn: met (groups.ts drops empty groups).
- Slide too tall line: met at state level; the drawn tile is not verifiable without a page. The tile line has no mute control (item 2).
- App with one finding: met (reproduced: "clock: unknown glyph").
- Collection `funding` missing: met (builder's run).
- Website file that differs: met (builder's run).
- Mute from a record's page, and the same finding in two hubs: met at state level (builder's run, 2 to 1 and Muted). Unmuting is not run.
- Search "venue": met (builder's run).
- Status bar press scrolls to Focus's findings section: not verifiable without a page. Code read: `openFocusFindings` in status.ts, and the `findingsReveal` effect in FocusFindings.
- `[command_center, findings]` and `[findings, findings]`: met (reproduced and tested).
- Every finding drawn once: met per the builder's run (13 = 13); not reproduced.
- No finding at all: met per the builder's run (0 groups); not reproduced.
- `~/.oculus` page-state finding, with and without a folder for it: met (reproduced "oculus-state"; the builder's run gave "workspace").
- Root app `ordo` with a fault: **partial.** The Focus group "ordo" is met. In Apps the row reads "ordo/ordo", not "ordo" (reproduced).
- oculus `package.json` in group "oculus": met (reproduced).
- `[command_center, tasks]`, the status bar item: met (findingsTip and `inert`, by reading).
- Usage (screen, prompt, bar cases): met (tests and reproduction).
- Implied inputs: two hubs, met. Raised twice, met. Shared id, met. Deleted record goes to the hub group, met (builder's run). Saved tab with no fold key, met (foldOpen). Filter-hidden record, met. Hub B's finding while Settings shows hub A's scope: not verified. Another display language: met only for findings that carry a catalog id. Any other finding gets a different signature per language (reproduced `false`), which agrees with the brief's "where it carries one".

## Spec

1. owner.ts:79-82, against ruling 964 Q3 (a) and ruling 968 Q1 (a):
```
    const hub = hubOfFinding(finding.file, places);
    if (hub !== null) return { kind: 'hub', hub };
    if (finding.file !== '' && places.workspace.includes(finding.file))
        return { kind: 'workspace' };
```
The hub check runs first, and `hubOfFinding` looks only at hub folders. On Axel's workspace the open workspace file lies inside the hub research-hub, so its findings (`missing_dir` of a folder entry, for instance) land in the "research-hub" group, never in "Workspace". The folder theaxec.github.io sits inside research-hub, so its files' findings land in the hub group, never in their own folder group. Brief item 1's literal order (hub first) conflicts with its own case and with the rulings; the rulings take precedence. Failure scenario: a folder entry whose path no longer exists shows under "research-hub", and Focus never draws a "Workspace" group on this machine. Fix: test the workspace file first, and pick the innermost folder among all folders (hub or not), keeping Oculus's `config/` rule.

2. apps.ts:39-43 and :55-58:
```
function folderOf(key: string): string | null {
    const named = /^apps\[([^\]]+)\]/.exec(key);
```
Apps-view placement is recovered from the key's shape. Brief item 7 defines an app's finding by its file lying in the app's folder, and decision 2 bars recovering ownership from a key's shape. Failure scenario: any change to `findingKey` (manifest.ts:166) silently moves findings off their rows. The scan's `apps[<root>/]` key for a root's apps folder (scan.ts:294-301, "folder_outside" and "repeated") becomes a "not an app" row labelled "ordo/", although that folder is the root's apps folder and not an app candidate. The server knows the refused folder when it raises the finding; carrying it as a field would end the parsing.

3. Paths outside "Paths this step writes": config/options/behavior.yml line 975 (the `editor.languages` help; the brief lists 22, 561-566, 1088, 1100, 1139 and 1149) and docs/palette.md (the row `| Findings | findings |` removed; the list allows only `docs/diagrams/**`). Both are disclosed and both are needed: the help line would be false, and palette.test.ts compares the page. src/lib/state/boards/collection/key-choice.ts moved to state/system/findings/. That folder is O234's (brief line 25: O234 writes `src/lib/state/boards/collection/**`), and the brief asked only to move the view KeyChoice.svelte. The move is inside `src/**`, so it is allowed, but it is a merge point with O234 that the brief's "Shared with" paragraph does not name.

## Proof

1. Report, case table row "workspace file `missing_dir` | Findings view | group "Workspace"", and the case source line `const WS = \`${HOME}/.oculus/workspaces/research-hub.yml\`;`. The brief (line 23) names the real file as `~/workspace/research-hub/.oculus/workspaces/research-hub.yml`. The builder's case used a path outside every hub folder, so it could not catch Spec 1. The report then marks item 1 "DONE".

2. Report row "Tree checks after the last edit | DONE | ... 12 passed (12); Tests 108 passed (108)". My rerun over tree, source, imports and diagrams timed out in five tests at 5000ms (load about 9). They pass only with `--testTimeout 120000`, at 7.4s to 16.9s each. Without a base comparison I cannot say whether the step made them slower. The landing's test:quick decides this.

3. Report row "No process left running ... every vitest running is in the O230 or O234 worktree": not verifiable now; at my end no vitest or svelte-check process runs (count 0).

## Standards

1. Matching on message text in place of an identity. Tile.svelte:118:
```
        const muted = findings.rows().some((one) => one.muted && one.message === message);
```
places.ts:19-23 (`row.audit.message === missing`). Failure scenario for the tile: two decks each with a slide of the same title running over by the same percentage give one message, and muting one hides the line on the other's tile. For the collection: the match depends on the server and the page wording `audit.msg_collection_missing` from the same catalog layer. A hub text layer that the audit's server read and the page read differently would drop the line. The finding's signature, or its scope plus kind, identifies it without the words.

2. Brief decision 2 ("never recovered from its words or its key's shape") applies in spirit to the Apps placement (Spec 2) and to item 1 above. Both are substitute mechanisms that the report records as judgment calls, not as deviations.

3. FindingsMark.svelte:18-19 adds the line 'Findings of this record:' (finding.card_count_tip) above the messages in the hover. FindingsSection and FocusFindings draw a `warn` glyph beside "Findings". The Focus row message is amber (FindingsGroup.svelte:160) while every other finding line is red. None of these visible parts is in the brief's before/after lines. The report's visible-change list mentions the amber colour but not the hover heading or the glyphs.

## Behaviour

1. The workspace file's findings are drawn under "research-hub", and "Workspace" is never drawn for them on this machine (Spec 1; reproduced).
2. Findings in theaxec.github.io files are drawn under the hub, not under a "theaxec.github.io" group (Spec 1; reproduced).
3. The slide-too-tall line has no mute control (Tile.svelte:176-178). A user who sees it on the tile has to go to Focus to mute it. Ruling 943 (a) asks for the control on every finding row. The report's reason (the tile is itself a button) can be met by drawing the line, with its MuteFinding, outside the tile's button.
4. Apps rows of refused folders are labelled "ordo/ordo" (and "ordo/" for a root's apps folder) instead of the folder's name. The case says a row "ordo". An "ordo/" row saying "not an app" describes a root's apps folder that lies outside the root or repeats another, which is no app candidate.
5. A user-file config finding with no covering row (for example a workspace file's `folders[2]`) appears in Settings nowhere, so Settings shows that scope's file as clean while Focus lists the fault. The brief expected the line under the file's line, the file box once O234 lands. The report lists this as a limitation without saying it waits on O234. If it does wait on O234, that dependency should be booked; otherwise the line should be drawn now under the scope's group.
6. The per-row Write the website button of the removed Audit section (base AuditSection.svelte:160-168) is gone, and the `write_website` keys left audit.yml. The Career toolbar keeps the action. This visible removal is not in the brief's before/after lines. The report's line names it as "The Career row's own 'Write the website' button", but the button was on the Findings view's audit row, not on Career.
7. Each tick publishes `refreshing` before it reads the screen, so for the length of a tick a logged-out account counts as refreshing. With every account logged out, the bar word turns from "logged out" to "refreshing" during each tick, and the hover drops that account from "Logged out:" (reproduced: "bar: backup mid-tick (refreshing), uhasselt logged_out" gives "refreshing | ... Logged out: uhasselt."). This is short-lived and minor.

## The report's own sections, judged

- Wrong premises. The usage before/after line: I agree. Item 13 and the case (gmail running gives "ok") decide it, and the before/after line contradicts them. Listing.svelte handing no record: I agree (its head comment). The docs findings carrying no record: I agree; docs.ts:746-806 raises findings about the hub's `docs:` config list. The Tasks empty line: I agree (Tasks.svelte:141).
- Judgment calls. I reject two: the tile without a mute control (Behaviour 3) and the Apps matching by key (Spec 2). The rest stand on reading: where the record's hub is filled in, the signature function, the Muted heading without a count, the move of `addRow`, and the layer-table entries.
- Limitations. The collection-missing match: see Standards 1. The user-file finding: see Behaviour 5.
- Paths outside the write list: see Spec 3. The report marks docs/palette.md and options line 975. It does not mark the key-choice.ts move as touching O234's folder.
- Edits to existing assertions. layer-rows.ts: the new ALLOWED entry `data/helpers/findings/signature` is required by item 2 (the page computes the signature), and the finding-text entry only follows the move. config-folder.test.ts: follows the catalog file's move. counts.test.ts: the added row is G116's "counts without findings" case and asserts the new finding. None of these loosens a check.
- Item 13, logged_out: the test file reads correctly. It covers the start screen, the absence of `/usage`, `kill-session`, the next tick, and the four bar cases. Its `READY` and `LOGGED_OUT` screens use ASCII stand-ins for the frame characters ('-'.repeat(40)) but keep U+276F, the prompt character, written as an escape (allowed by the gate). Behaviour 7 is the only gap I found.

## Declined to judge

- The builder's run of 253 related test files, including the timeout of `tests/server/git/deposit/compare/check-runs.test.ts`: not rerun. The brief limits verification to the guarded files, and test:quick runs at landing.
- Every drawn surface: card mark, page section, Focus section layout and scroll, Settings lines, Apps rows, the tile line, the collection and Career lines, the status bar. These need a page or a second build, and the step's rules exclude one.
- Whether the five check-test timeouts are slower than on the base: the base copy has no node_modules.
- Whether the hub-B finding is kept out of hub A's Settings scope: not run.

## Repair round 1, refuted

Usage: af2b2c2eb7b68200f, claude-opus-5-5, 281129 tokens, 95 tool uses, 688 s (the completion notice).

I reviewed the worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O232 against base b310b49ee. The round's delta is the diff of the snapshot .agents/worktrees/migration-O232-round-1 (files.txt, 221 paths) against the worktree, plus the paths changed since that files.txt does not list.

I read, in order: plan.yaml, the O232 dispatch entry, brief O232.md, spec.md, guarded.md, plan.md (the O232 line, its Step 0 entries and rulings 940, 953, 961, 964 and 968), the first refuter report, the round brief, the delta, and the builder's report last.

The delta covers 29 files that differ from the snapshot (`cmp` over files.txt) and 6 paths that files.txt does not list:
- src/lib/views/system/workbench/Settings.svelte
- settings/scopes/ScopeBar.svelte
- tests/server/machine/apps/manifest/app-folder.test.ts
- tests/state/findings/{apps,owner,settings}.test.ts

I edited nothing. My scratch folder (/private/tmp/claude-502/s/422489677454/scratchpad/O232r1) is removed. `ps aux | grep -E "[v]itest|[s]velte-check" | grep -c migration-O232` gives 0.

### Verification lines (rerun from the worktree under `nice -n 10`, vitest with `--maxWorkers 2` or 1, TMPDIR unset)

1. `npx prettier --check` over the 202 changed files, with .svg and .dot left out: "All matched files use Prettier code style!"
2. `npx eslint` over the 190 changed .ts and .svelte files: no output, exit 0.
3. The ASCII gate of spec.md over `src tests bin config`: no output, exit 0. The tree has no `bin` folder: "bfs: error: bin: No such file or directory."
4. `npm run check`: "COMPLETED 4844 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS", exit 0.
5. `sh utils/unused-exports.sh` against `../migration-O232-base/unused-exports.txt`. The only difference is the moved file's line:
```
306d305
< src/lib/state/system/audit.svelte.ts: AuditKind
308a308
> src/lib/state/system/findings/audit.svelte.ts: AuditKind
```
6. `sh utils/tree/folder-check.sh`: no output, exit 0.
7. `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2 --reporter dot`: "Test Files 23 passed (23)", "Tests 345 passed | 9 skipped (354)".
8. The guarded, usage and related test files, run together:
   - G1's mute row: audit-mute.test.ts.
   - G13: focus-sections.test.ts.
   - G116: boards.test.ts, counts.test.ts and count-row.test.ts.
   - Usage: logged-out.test.ts and refresh.test.ts.
   - The new tests: tests/state/findings and tests/server/machine/apps/manifest.
   - Every test that imports apps-fixture.ts, which calls the changed scan.ts: tests/routes/apps, tests/routes/edit/apps, language.test.ts, undo.test.ts, write.test.ts, hub-writes.test.ts, app-theme-start.test.ts, app-store.test.ts, tests/server/machine/apps/shell and hooks-server.test.ts.
   - primary-key.test.ts.
   - Result: "Test Files 37 passed (37)", "Tests 642 passed (642)".
9. The report's quoted command `npx vitest run tests/server/machine/usage/logged-out.test.ts tests/state/findings tests/server/machine/apps/manifest/app-folder.test.ts --reporter verbose --maxWorkers 2`: "Test Files 5 passed (5)", "Tests 25 passed (25)". This matches the report, including owner 8, apps 2, settings 3, app-folder 3 and logged-out 9.
10. `grep -rn "card_count_tip\|page_heading_glyph\|findings.heading_glyph" src tests docs config --exclude=local.yml`: no output. This matches the report.
11. The history-words grep over the lines this round added, the new test files included: one hit, Tile.svelte "before it is laid out". It names an order at run time, not an earlier state of the code.
12. My case program, read-only, run with `npx vitest run --config <scratch>/vitest.config.mts --maxWorkers 1`. The config imports the worktree's vite.config.ts and sets `root` to the worktree and `test.dir` to the scratch folder. The folder list is research-hub.yml lines 3-14, read for the folder list only. The core of the program:
```ts
const FOLDERS = [['research-hub', HUB] (hub: true), ['cathedra', ...], ['game-engine', ...], ['ordo', ...], ['oculus', `${W}/oculus`], ['theaxec.github.io', `${HUB}/side-projects/theaxec.github.io`], ['scotoma', ...], ['officium', ...], ['youtube-downloader', ...], ['linfoot', ...], ['claude', `${HOME}/.claude`], ['oculus-state', `${HOME}/.oculus`]];
places = { folders: FOLDERS, hubFiles: Map([[`${W}/elsewhere/venues.yml`,'research-hub'],[`${SITE}/_data/pubs.yml`,'research-hub']]), workspace: [`${HUB}/.oculus/workspaces/research-hub.yml`], config: `${W}/oculus/config` };
findingOwner({ file }, places) for each file; findingGroups(rows, () => null, FOLDERS keys);
scanApps via manifest-fixture `again`: machine/clock (glyph nonesuch), a/.oculus/apps/tool and b/.oculus/apps/tool (bad manifest), repo/.oculus/apps a link to outside/; appFindings(findings as rows, scanned.apps rows);
missingCollection over audit rows {scope venues, kind data, file ''}: where 'data/venues.yml' (no record), where 'entry #2' (no record), where 'NeurIPS' (file set, record set);
settingsFindings over the workspace file's folders[2] (opens {research-hub, .oculus/workspaces/research-hub.yml}, as the store's fileUnder gives it) and hub teaching's config.yml website.folder, target the workspace file;
findingSignature of one slide message at two deck files.
```
The output:
```
 "1 workspace file missing_dir": {"kind":"workspace"}
 "1 theaxec file": {"kind":"folder","folder":"theaxec.github.io"}
 "1 hub config.yml": {"kind":"hub","hub":"research-hub"}
 "1 oculus defaults": {"kind":"oculus"}
 "1 oculus package.json": {"kind":"folder","folder":"oculus"}
 "1 ~/.oculus page state": {"kind":"folder","folder":"oculus-state"}
 "1 ~/.oculus page state, no oculus-state folder": {"kind":"workspace"}
 "1 empty file (non-audit)": {"kind":"workspace"}
 "1 hub data file under no folder": {"kind":"hub","hub":"research-hub"}
 "1 hub data file inside nested folder": {"kind":"folder","folder":"theaxec.github.io"}
 "1 workspace file under ~/.oculus": {"kind":"workspace"}
 "1 group order": hub:research-hub, workspace:, oculus:, folder:ordo, folder:oculus, folder:theaxec.github.io, folder:oculus-state
 "2 findings [key, appFolder set]": [apps[clock], true], [apps[a/tool], true], [apps[b/tool], true], [apps[repo/], false]
 "2 under apps": [".../machine/clock", 1]
 "2 not-an-app rows [name, folder]": ["tool", ".../a/.oculus/apps/tool"], ["tool", ".../b/.oculus/apps/tool"]
 "3 missingCollection": ["data/venues.yml", "entry #2"]
 "5 folders[2]: rows, lines, file": [0, 0, ["f2"]]
 "5 hub B finding drawn in hub A scope": false
 "3 tile signature, same message, two deck files": [false, true]
```

### Item verdicts over the whole diff (brief "What to build")

1. **Owner on every finding: partial.**
   - The order holds on the real layout (my run): the workspace file goes to Workspace, the nested theaxec.github.io folder to its own group, the hub's config.yml to research-hub, Oculus's defaults to Oculus, package.json to oculus, and ~/.oculus to oculus-state or, with no folder for it, to Workspace.
   - The record raise sites are unchanged since the first review.
   - The function the brief names, `hubOfFinding`, is gone (Spec 1).
   - A hub's collection data file that lies inside a nested folder that is no hub now goes to that folder's group (my run). This follows the literal text of 968 Q1 (a) and round item 1. Not verified: whether research-hub has such a file.
2. **Every finding can be muted: holds by reading.** The Present tile's line now draws MuteFinding (Tile.svelte:187-196) on the row it finds by signature (`findings.signatureOf`, findings.svelte.ts:224). The drawn control is the look's to judge.
3. **Focus's findings section: holds.** The heading has no glyph and each row's message is red. The section's left edge changed from amber to red, which no ruling names (Standards 2).
4. **Card mark: holds.** The hover holds the messages only (FindingsMark.svelte:18).
5. **Record page section: holds.** The heading has no glyph.
6. **Settings: holds.** A finding of the user's file that no row covers goes to `placed.file` and is drawn under the scope bar (ScopeBar.svelte:165-171). In my run: rows 0, lines 0, file ["f2"]. Hub B's finding stays out of hub A's scope.
7. **Apps: holds.**
   - Every raise site carries `appFolder`: scan.ts `note(..., folder)` and `about(folder, ...)` for manifest, themes and tool files, the second path for `repeated`, and across/ids.ts, key-notes.ts and languages.ts.
   - `grep -rn "findings.push\|note(" src/lib/server/machine/apps` shows the findings left without a folder are about a root's or the machine's apps folder, the state file or a settings file: `apps_state`, `apps_dir`, `folder_outside`, the root `repeated` and stored.ts.
   - `folderOf` is gone.
   - The Apps view has no line per root (Apps.svelte), so a root's apps folder draws no row there.
   - See Behaviour 1.
8. **Present tile line: holds by reading.** The line sits under the caption, its mute control at its end. See Behaviour 3.
9. **Missing collection line: holds**, matched by scope, hub, kind, empty file and no record (places.ts:15-28). See Behaviour 2.
10. **Website lines on Career: holds.** The round did not change it.
11. **Findings view removed: holds.** The round did not change it, and tests/checks pass.
12. **Words and docs: holds.** The changed head comments of Apps.svelte, apps.ts, scan.ts, owner.ts, places.ts, List.svelte, Settings.svelte, ScopeBar.svelte and Tile.svelte describe the new code.
13. **Logged-out refresher: holds.** refresh.ts:218-223 and :287 match round item 7, and logged-out.test.ts passes (9).

### Case verdicts

- bttd with a field finding and msg_no_lead: met at state level (the builder's run before this round; the round did not change groups.ts). Drawing: not verifiable.
- neurips entry: met at state level (the builder's run). Person card and page: not verifiable.
- Hub config.yml `website.folder`: met. The owner is research-hub (my run); the Settings row comes from the builder's run.
- `local.yml` `downloads[0].label` and the vocab file's `statuses`: met per the builder's run. The round left those branches unchanged.
- Workspace file `missing_dir` in "Workspace": met on the real layout (my run).
- Oculus behavior.yml in "Oculus": met (my run). With no such finding the group is not drawn: met.
- Slide too tall: met at state level and by reading. The drawn line and its control: not verifiable.
- App with one finding: met (my run, clock).
- `funding` file missing: met. The match by identity is reproduced with my constructed rows.
- Website file that differs: met per the builder's run.
- Mute from a record's page, and the same finding in two hubs: met at state level per the builder's run before this round. Not rerun.
- Search "venue": met per the builder's run.
- Status bar press: not verifiable without a page.
- `[command_center, findings]` and `[findings, findings]`: met (focus-sections.test.ts passed in run 8).
- Every finding drawn once: met per the builder's run. Not reproduced.
- No finding at all: met per the builder's run.
- The `~/.oculus` page-state finding, with and without an oculus-state folder: met (my run).
- Root app `ordo` with a fault: met. A refused folder's row is labelled with the folder's name (my run with "tool"; the builder's run gives "ordo"), and the Focus group is "ordo".
- Oculus `package.json` in group "oculus": met (my run).
- `[command_center, tasks]`, the status bar item: met by reading, the round did not change it.
- Usage (screen, prompt, bar cases, mid-tick): met (logged-out.test.ts, 9 passed).
- Implied inputs:
  - met: two hubs, a finding raised twice, a shared id, a deleted record, a saved tab with no fold key, a record the filter hides;
  - hub B's finding while Settings shows hub A's scope: met (my run, false);
  - another display language: met for a finding that carries `worded`.

### Round item verdicts

1. Owner order: **holds.** The test of the real-layout cases exists (owner.test.ts, 8 passed). See Spec 1 and Spec 2.
2. Apps by the carried folder: **holds** at every raise site I found. See Behaviour 1.
3. Identity, not words: **holds.** The tile matches by signature and the collection line by scope, kind, empty file and no record. See Behaviour 2.
4. The tile's mute control: **holds by reading.** It is outside the card's title button, and `pressed` skips `[data-tall]`. See Behaviour 3.
5. Uncovered user-file findings in Settings: **holds** (my run).
6. Unruled parts removed: **holds** for the three named parts. The left edge is a further change (Standards 2).
7. Logged-out tick: **holds** by test and by reading.
8. Paths accepted: **holds**, no change.
9. Write the website: **holds.** The report's "Visible changes" line says the button was on the Findings view's audit row.
10. First runs on the base copy: **not verified** by me (Declined to judge). The report quotes a failing or cannot-load line for each of the 5 files.
11. The report: **partial.** The report is rewritten with the real-layout cases, the program's source and output, and the before and after lines. It does not mention that `hubOfFinding` is removed or that the model-entities.ts comment is shortened (Spec 1, Standards 1).

### Spec

1. **owner.ts:65-81: `hubOfFinding` is removed.** The brief's item 1 says "One module computes the owner, `src/lib/state/system/findings/owner.ts`, its hub part one function `hubOfFinding`". The brief's landing plan and the state file's `shared_paths` ("this step: owner.ts with hubOfFinding") make it the merge point with O230: "O230's hub-of-a-finding rule and `hubOfFinding` become one function".
   - The round folded the hub part into `findingOwner`:
```
    const under = fileUnder(file, places.folders, null);
    if (under !== null) {
        const hub = places.folders.some((one) => one.key === under.root && one.hub === true);
        return hub ? { kind: 'hub', hub: under.root } : { kind: 'folder', folder: under.root };
    }
    const reads = places.hubFiles.get(file);
```
   - `grep -rn hubOfFinding src tests docs config` gives no output, and the report does not say the function is gone.
   - Failure scenario: at the later landing there is no function to merge O230's rule into. Two hub-of-a-file rules then live apart: this inline branch and O230's.
   - Round item 1 asked for the order, not for the function's removal. The hub part fits one function: the innermost folder when it is a hub, else the hub whose collection reads the file.
2. **Tests that guarded.md names nowhere:** tests/state/findings/apps.test.ts, tests/state/findings/settings.test.ts and tests/server/machine/apps/manifest/app-folder.test.ts. `grep -o "app-folder...\|tests/state/findings..."` over guarded.md finds nothing.
   - spec.md: "A test exists only as the test of one entry of `agents/guarded.md` ... A builder writes no other test. A step that needs a new entry stops and asks Axel for it."
   - The round brief asked for none of these three files.
   - owner.test.ts was asked for by round item 1 ("the test of the owner rule", which did not exist at the snapshot), and logged-out.test.ts by brief item 13. Neither has a guarded.md entry either. That is a clash between the round brief and spec.md's test rule, which the session settles: a guarded.md entry for Axel, or the files go.
   - Failure scenario: tests with no entry are not kept in step with an entry and are not deleted when the code they cover goes.
3. **Merge points not named in `shared_paths`:**
   - ScopeBar.svelte: O234 changes its `said` import line (`diff` of O234's base against its worktree), and this round adds a prop and a findings block.
   - Settings.svelte: this round adds 20 lines (498 at the base, 518 now, `wc -l`), and O230 adds 12 (510 in O230's worktree).
   - Failure scenario, an estimate since no merge was run: after both land, Settings.svelte is about 530 lines, past the 520 limit of spec.md, and the second landing has to split the component.

### Proof

The round's claims reproduce: verification lines 4, 6, 7, 9 and 10 above, and my case run for items 1, 2, 3 and 5. No claim of closure failed to reproduce.

### Standards

1. **model-entities.ts:123: a comment shortened to keep the file at 880 lines.** The round adds `appFolder` (+2 lines) and cuts an unrelated doc comment from 3 lines to 1:
```
-    /**
-     * Which registry the entry came from. Not `source`: a dataset entry's own `source` is its URL.
-     */
+    /** The registry the entry came from; not `source`, which is a dataset entry's URL. */
```
   - The snapshot has 880 lines and the worktree 880 (`wc -l`).
   - spec.md: "A file the step changes that would pass 880 ... is split by concern in the step ...; comments are not shortened and code is not compacted to stay under it."
   - The report does not list this edit.
2. **FocusFindings.svelte:204: a visible change no ruling names.** `border-left: 3px solid var(--c-red);` Round item 6 named only the amber of a row's message (FindingsGroup.svelte:160). The report lists the edge under "Judgment calls" and says the step "raises none" open item.
   - Before and after:
     - before, at the base: Focus has no findings section;
     - before, at the start of round 1: the section has a 3px amber left edge (`--c-amber`);
     - after: a 3px red left edge (`--c-red`), while the Tasks section above it keeps its 3px teal edge (Tasks.svelte:186).
   - The record page's section, from round 0, draws the same unruled red edge and a red uppercase heading (FindingsSection.svelte:42 and :52). The report gives that edge as the reason for the Focus edge.
3. **logged-out.test.ts:160: the test polls.** `await vi.waitFor(() => expect(held).not.toBeNull());` polls against vitest's default timeout, a wall-clock margin. spec.md: "A test waits on a signal (an event, a promise, a fake clock), never on a fixed sleep or a wall-clock margin."
   - Failure scenario: under the load this machine runs at (load averages of about 10 in both reviews), the poll can time out and the landing's test run goes red with no defect.
   - Fix: resolve a promise at the moment `held` is set.
4. **The builder worked outside its rules.** Its report ("Commands that wrote files") says it wrote run outputs into the session scratch folder and ran `git ls-files --others --exclude-standard`. spec.md: "You write nothing outside your worktree: not ... the session scratchpad", and `ls-files` is among the git commands a builder never runs. The builder disclosed both, and neither changed a file in the diff.

### Behaviour

1. **Apps.svelte:213: refused folders of the same name cannot be told apart.** Two refused folders with one name in two roots draw two rows both labelled "tool" (my run: a/.oculus/apps/tool and b/.oculus/apps/tool). App rows draw their root (Apps.svelte:182-183); a refused folder's row draws none.
   - Failure scenario: the reader cannot tell which root's folder is broken without pressing the row. The label follows the round's "named by the folder's name".
   - Low.
2. **places.ts:20-27: the missing-collection match can take an entry finding.** It keeps any audit finding of kind `data` in the collection's scope with `file === ''` and no record. An entry finding has that shape when its collection file resolves outside the hub (`fileOf` returns NO_FILE, rules.ts:386-391) and its entry has no id (`entryAbout` returns `{}`, rules.ts:317-318).
   - Failure scenario: "entry #2" with no title is drawn at the top of the collection's view as the missing-file line (my run with constructed rows: `["data/venues.yml", "entry #2"]`).
   - Low. It needs a collection file outside the hub.
3. **Tile.svelte:139: a press on the line's message does nothing.** `if (target?.closest('button, [data-tall]') != null) return;` makes a press anywhere on the finding's line, its message text included, do nothing. Round item 4 asked only to keep the mute control's press apart from the tile's.
   - At the base, a press on the Too tall chip, in the card's meta row, showed the slide.
   - The report's before and after line names the change. No ruling names a press on the message.
   - Low.

### Declined to judge

- The first runs of the round's tests on the base copy (round item 10). The base copy has no node_modules, and the brief to me forbids making a link.
- Every drawn surface needs a page, which belongs to the look on landing:
  - the tile's line and its mute control;
  - the scope bar's finding lines;
  - the Apps rows;
  - Focus's edge and colours;
  - the card hover;
  - the page heading;
  - the status bar.
- Whether research-hub has a collection whose data file lies inside side-projects/theaxec.github.io. I did not read the hub's configuration, so I cannot say whether the owner change for such files has a real case.
- `npm run diagrams` was not rerun, since it writes files. tests/checks, the diagrams checks among them, pass, so the committed diagrams match the source.
- The builder's own case programs were deleted, so I could not rerun them. My program reproduces the round's cases.
- Who wrote the files built.case.ts, first.case.ts, first-run.txt, built-run.txt and added.txt in the root of the session scratch folder (time stamp 15:21). Not established.

## Repair round 2, refuted
Usage: a9a7bcebf9bc26390, claude-opus-5-5, 291350 tokens, 110 tool uses, 881 s

I reviewed the worktree ~/workspace/oculus/.agents/worktrees/migration-O232 against base b310b49ee. I read, in order: spec.md, the brief O232.md, the briefs for rounds 1 and 2, the plan's O232 line, open items 953, 961, 964, 968 and 971 (908, 910 and 942 have no lines of their own in Rulings; 942 is cited through 953 and the state file's line 310), the O232 dispatch entry, the refuter report with its round-1 section, and the mockup artifact Fkx44YMp2zw6ni8dPkege4. I read the builder's report last.

How I built the delta:
- `git status --short` lists 32 paths that files.txt does not list. One is the directory `src/lib/data/model/entities/`, whose two files files.txt does list, so 31 paths are unlisted, the same 31 the prompt names.
- Of the 24 paths in files.txt, `cmp` finds 5 that differ from the snapshot: Tile.svelte, Apps.svelte, Collection.svelte, FindingsGroup.svelte (deleted) and FindingsSection.svelte.
- The unlisted paths were reviewed whole, as their change since the base. `git show HEAD` is outside my allowed commands.
- A diff against `.agents/worktrees/migration-O232-round-1` shows that groups.ts and status.ts changed only in comments since round 1 began. In that span, tab.ts changed `foldList` and findings.svelte.ts gained `signatureOf`.

I edited nothing. My scratch folder is removed. `ps aux | grep -E "[v]itest|[s]velte-check" | grep -c migration-O232` gives 0.

Verification lines, rerun from the worktree under `nice -n 10`, vitest with `env -u TMPDIR --maxWorkers 2 --testTimeout 0 --hookTimeout 0`:
1. `npx prettier --check` over the 210 changed files that are not .svg or .dot (`git diff b310b49ee --name-only` plus the untracked files, `.scratch` left out): "All matched files use Prettier code style!"
2. `npx eslint` over the 198 changed .ts and .svelte files: no output, exit 0.
3. The ASCII gate of spec.md over `src tests config` (the tree has no bin folder): no output, exit 0.
4. `npm run check`: "COMPLETED 4841 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS". This matches the report.
5. `sh utils/tree/folder-check.sh`: no output, exit 0.
6. `sh utils/unused-exports.sh` diffed against `../migration-O232-base/unused-exports.txt`. Only the lines of the two moved files differ (`model-entities.ts: Chip` and `audit.svelte.ts: AuditKind` under their new paths). This matches the report.
7. `npx vitest run tests/checks/ --reporter dot`: "Test Files 23 passed (23)", "Tests 345 passed | 9 skipped (354)". This matches the report.
8. The report's related run, same 11 files (workspace-layer, audit-mute, vocab, board-new-project, board-rules, logged-out, row-writer, editor-saved, sparse-card, options-pages, website): "Tests 266 passed (266)". This matches the report.
9. The report's `tests/checks/source/comment-width.test.ts tests/checks/diagrams/`: "Tests 50 passed (50)". This matches the report.
10. The guarded and importing tests together (G1's audit-mute, G170 logged-out, refresh, G13 focus-sections, G116 counts, boards and count-row, plus the 9 importers above): "Test Files 16 passed (16)", "Tests 327 passed (327)".
11. `grep -rn "FindingsGroup" src tests docs config`: no output. `grep -rn "group_muted\|file_root_tip" src tests config --exclude=local.yml`: no output. Both match the report.
12. The history-words grep over the comment lines added since the base:
    - "before" hits name an order at run time (Tile.svelte, "before it is laid out"; FindingLine.svelte, "before the message"; and similar);
    - "still wants" (scan.ts:12) means "remains to be done";
    - "(G170)" is a guarded entry id, used as guarded.md:79 names the test.
    - None is history.

### Design against the views around it

1. **Focus findings section, box:** FocusFindings.svelte:292 `box('red', content)` is the command center's own box (CommandCenterView.svelte:285). Tasks keeps its own teal-edged box (Tasks.svelte:184-188). Matches. Verdict: holds.

2. **Focus heading row:** FoldHead (FocusFindings.svelte:263-270) as in CommandCenterView.svelte:216-223 and Tasks.svelte:143-150, with the glyph `warn` that the status bar's findings item uses (StatusBar.svelte:282). The search box is the field (field.css:12-31: 1px `--line` border, input radius, height of the button line plus 10px), with the ground set to `--panel` and the size to `--fs-sm` (FocusFindings.svelte:296-305). The command center's ToolButtons at that end (ToolButton.svelte:119-133) have a 1px `--line` border, `--panel`, `--fs-sm` and the same height. Matches. Verdict: holds.

3. **Focus captions:** two TickerGroups (FocusFindings.svelte:240-255) with the primitive's `.lbl`: small accent capitals with a glyph, as the command center's groups (CommandCenterView.svelte:167-180). Verdict: holds.

4. **Focus group line:**
   - What is drawn (finding-lines.ts:72-92): glyph, "2 findings" bold in red, "on", the record's name as an accent link, then the chevron.
   - Neighbours: the command center's toned words are its tail at weight 400 (Ticker.svelte `.tail.toned`, command-lines.ts:81-91); its bold count is in ink (CommandCenterView.svelte:192-197).
   - The bold red count follows mockup panel 1 (`<b class="bad">3 findings</b>`).
   - The chevron is the command center's `folder` snippet, written the same (FocusFindings.svelte:229-236 against CommandCenterView.svelte:142-149).
   - A hub or folder line draws its name as plain words where the mockup draws a link. The brief's text names a link for the record only, and a hub has no page until O230.
   - Verdict: holds.

5. **Focus finding rows:**
   - `under` rows set in 1.25em, as the attention items (command-lines.ts:68-73). The message is in ink and cut by the ticker's `.name` with the ticker's cut hover. The place is the new `.link` in the accent colour, underlined on hover (Ticker.svelte), like CommandCenterView.svelte:315-321's `.link`. Mute is the ticker's revealed text button.
   - A row with no openable place keeps Mute drawn at rest (`keptButton`, FocusFindings.svelte:151). This departs from round item 1's "shown only while the row is hovered or focused"; the command center keeps its one button the same way. The report names it under Judgment calls.
   - Verdict: holds. Placement in the columns: see Behaviour 3.

6. **Focus empty sentence:** `.none` (FocusFindings.svelte:310-315) at `--fs-xs` with a 14px line, muted, the ticker line's size. Verdict: holds.

7. **Card mark:**
   - The chip (FindingsMark.svelte:44-50) is RootChip's Chip in RootChip's wrapper form (RootChip.svelte:37-43), so it has the same capsule, height and border. The tint is `--chip: var(--c-red-bg)` (FindingsMark.svelte:55) under `--c-red-txt`, the pair Empty.svelte:86-88 uses. It sits after the hub chip and before the kind's chips (RecordCard.svelte:345-348), as in mockup panel 2. Verdict: holds.
   - Its hover: the card's Tooltip, but cut by a character count. Verdict: partial, Behaviour 1.

8. **Record page section:**
   - The heading copies RecordField.svelte:46-52 (`--fs-xs`, 700, uppercase, 0.04em, accent), with the glyph in front.
   - The lines are at `--fs-md`, the field value size of CardDetails.svelte:178-181.
   - It has a red left edge only, with no border, radius or ground (FindingsSection.svelte:36-42), and Mute is revealed per line.
   - Matches panel 3. Verdict: holds.

9. **Career:** the same section, in the card slot of RecordPage (Career.svelte:172, RecordPage.svelte:93-95). It matches the record pages, whose frame Career uses. It adds a "FINDINGS" heading and a red edge that brief item 10's "one line each" did not have; the report's before and after lines name it. Verdict: holds, for the look to confirm.

10. **Apps:** `.found` (Apps.svelte:277-285) at `--fs-sm` on the `--tree-row` line, muted, as `.state` (Apps.svelte:267-271). Each line reveals its Mute on its own hover, as each `.row` reveals `.more` (Apps.svelte:288-296), and the lines are siblings of `.row`. Verdict: holds.

11. **Settings, a setting's row:** the size and colour match `.description` (Item.svelte:340-344 against :381-385). The reveal does not match the gear. Verdict: violated, Behaviour 2.

12. **Settings, the list's file lines and rows:** `.found` (List.svelte:278-282) at `--fs-sm`, as `.about`/`.file .about` (List.svelte:248-253, 275-277). Mute is at rest, as Show Defaults and Show File are (List.svelte:148-154, 186-192). Verdict: holds.

13. **Settings, the scope bar:** `--fs-sm` muted, as `.file`, `.count` and `.other` (ScopeBar.svelte:217-223). Mute is at rest, like the bar's buttons. Verdict: holds.

14. **Collection:** `.missing` (Collection.svelte:505-512) at `--fs-md`, muted, with 8px under it, on a Surface, as SaidBody.svelte:30-45. Verdict: holds.

15. **Present tile:** `.finding` at `--fs-sm`, muted (Tile.svelte:243-247), as the caption's `.at` (Tile.svelte:236-241). Verdict: holds.

### Verdicts (items of the brief, cases, items of the round 2 brief)

Brief "What to build", over the whole diff:
1. Owner: holds by reading. `hubOfFinding` is one private function called by `findingOwner` (owner.ts:74, :85-92), and the order is the one round 1 verified on the real layout. Not rerun after the landing fix: the owner test was deleted under ruling 971 Q1.
2. Every finding mutable: holds.
3. Focus findings section: holds, with the round 2 design. See Behaviour 3 and Standards 1, 4 and 5.
4. Card: partial. Behaviour 1.
5. Record page: holds.
6. Setting: partial. Behaviour 2.
7. App: holds.
8. Slide: holds by reading.
9. Missing collection file: holds. The match by file is in places.ts:17-31.
10. Website lines: holds, drawn as the record page's section.
11. Findings view removed: holds. tests/checks pass.
12. Words and docs: partial. Standards 1, 2 and 5.
13. Logged-out refresher: holds. logged-out.test.ts passes inside run 10.

Cases, over the whole diff:
- bttd, neurips with a person, hub config `website.folder`, `local.yml` `downloads[0].label` and vocab `statuses`, workspace `missing_dir`, Oculus `behavior.yml`, an app with one finding, `funding` missing, a website file, mute and unmute with two hubs, search "venue", every finding drawn once, no finding at all, `~/.oculus` with and without an oculus-state folder, `ordo` and `package.json`, and the implied inputs:
  - met at state level. The state code has not changed since round 1's verified runs: groups.ts and status.ts changed only in comments, and owner.ts and places.ts are the landing fixes, read above;
  - how each is drawn: not verifiable without a page.
- Slide too tall: met by reading. The line now adds the glyph, the slide's file link and Mute, which the round asked for.
- Status bar press: not verifiable without a page. By reading, it opens Focus, unfolds the section, scrolls it into view and opens the first non-muted group (FocusFindings.svelte:209-218).
- `[command_center, findings]` and `[findings, findings]`: met (focus-sections.test.ts in run 10).
- `[command_center, tasks]`: met by reading (StatusBar.svelte:282-286 `inert`, `findingsTip`).
- Usage: met (logged-out.test.ts in run 10).

Round 2 items:
1. Focus window: holds. See design points 1 to 6, Behaviour 3, and Standards 1 and 4.
2. Card chip: partial. Behaviour 1.
3. Record page: holds.
4. Every other place: partial. Behaviour 2 (Settings row); Career is drawn as the page section (design point 9).
5. Words: partial. Standards 1, 2 and 5.
6. Report: partial. Proof 1 and 2.

### Findings: Spec / Proof / Standards / Behaviour

**Spec:** none.

**Proof**

1. **Report, "First runs on the base copy": a coverage claim that does not reproduce.** The report says: "This round changes drawing only, apart from the fold of the findings groups (`tab.ts`), which `npm run check` and the Focus state tests above cover."
   - The fold change is tab.ts:71-73: `return key.startsWith('attention:') || key.startsWith('findings:') ? 'opened' : 'closed';`
   - `grep -rln "foldOpen\|foldToggled" tests` gives no output, so no test reaches `foldList`. The state tests the report ran (board-new-project, board-rules and the rest) do not exercise it.
   - Failure scenario: the session reads the group fold as tested and lands it with no check. A wrong list for `findings:` keys would open every group at start, or never keep one open, and no run would show it.
   - No guarded entry needs a test here. The sentence should say the look is the proof.
2. **The report does not state that the round adds or changes no test.** spec.md requires a step that adds or changes no test to say so in one line. The report never says it, and no other line stands in for it.

**Standards**

1. **Comments edited this round and not rewrapped, against spec.md's rule** ("A comment edited by the step is rewrapped as a whole paragraph at 100 columns, so no line inside a sentence ends short"):
   - TickerGroup.svelte:11 `    // whatever the caller draws after them. The` (48 columns);
   - ScopeBar.svelte:12 `    // sentence the last Save of` (32 columns);
   - FoldHead.svelte:9 `    // (views/boards/focus/findings/FocusFindings.svelte), so their fold controls, glyphs` (89 columns; "and" fits);
   - FocusFindings.svelte:27 `    // line of what a write answered. A finding of a data file with no` (70 columns).
   - Failure scenario: a reader of the head comment meets broken lines mid-sentence. comment-width.test.ts checks only the upper bound, so the landing's tests do not catch it.
2. **Comments name a prop that does not exist.**
   - RecordCard.svelte:11: "the chip of the open findings about the record the kind names (`about`, findings/FindingsMark.svelte)".
   - FindingsMark.svelte:9-10: "The card hands the record it draws (RecordCard.svelte `about`)".
   - RecordCard's prop is `findingsOf` (RecordCard.svelte:111, :346-347: `<FindingsMark about={findingsOf} />`).
   - Failure scenario: a kind file author greps RecordCard for `about`, finds no prop, and hands nothing, so the card draws no mark.
3. **Item.svelte:6-9: the head comment says what the code does not do.** It says: "its mute control drawn while the setting is under the pointer or holds the focus, as the gear is". The code reveals Mute only on the finding line's own hover (FindingLine.svelte:157-163, `.reveal:hover .mute`). The gear is revealed by `.item:hover` (Item.svelte:329-331). The report repeats the claim ("Mute drawn on hover or focus as the row's gear is (Item.svelte:324-327)"). See Behaviour 2.
4. **`FindingRow.chip` has no reader.**
   - findings.svelte.ts:67-71: "The served root the row's chip names beside its place (RootChip.svelte draws none for the primary)". The field is set at :185 and :199.
   - Its only reader was FindingsGroup.svelte:76-78 (`record={{ root: row.chip }}` in the snapshot). This round deleted that file, after round item 1 removed "a hub chip in a row".
   - `grep -rn "row\.chip" src` finds only Gallery.svelte's own rows.
   - Failure scenario: the doc comment describes a chip that nothing draws, and every row computes a value no one reads.
   - Fix: remove the field and its comment.
5. **reveal.svelte.ts:21-22: a comment the change made incomplete.** It says: "A row whose name is cut says the whole line as its hover words: the label, the detail and the tail". `rowWords` (ticker-rows.ts:80-88) now also joins `lead` and `link`, which this round added, and the cut hover uses `rowWords`. spec.md requires every comment that describes a changed behaviour to be re-read and listed; the report does not list this one.
6. **The builder wrote outside its worktree.** The report's "Commands that wrote files" says: "Shell redirects wrote run outputs and file lists to the session's scratch folder", and "the diff was read against a copy in the session's scratch folder". spec.md bars writes outside the worktree, the session scratchpad named. This is round 1's Standards 4 again. Nothing in the diff came from those writes.
7. **Low, already true at the base: model-sessions.ts is 885 lines, above spec.md's 880.** It was 885 at the base (`git show b310b49ee:... | wc -l`). The step changes one import line (`./model-entities.ts` to `./entities/model-entities.ts`). The size check refuses only at 900.

**Behaviour**

1. **FindingsMark.svelte:22-31: the hover cuts messages by character count, not by width.**
   ```
   const LINE = 44;
   function line(message: string): string { ... chars.length <= LINE ? ... : `${chars.slice(0, LINE - 3).join('')}...`; }
   ```
   - The Tooltip box is a fixed `max-width: 280px` with 3px by 6px padding, `white-space: pre-line` and `--fs-xs` = 11px times `--text-scale` (Tooltip.svelte:376-385, tokens.css:189). `--text-scale` is the reader's setting (appearance.svelte.ts:109).
   - Failure scenario: at a text scale of 1.25, 44 characters at about 6.9px each need about 300px against 268px of room. Each cut line wraps onto two, which round item 2 forbids ("Long messages do not wrap into paragraphs"). A message of wide letters, a path in capitals for instance, wraps at scale 1. These widths are an estimate, not measured.
   - The fix is a per-line CSS cut. The Tooltip takes only text, so this needs either a content snippet on the primitive or a hover drawn by the mark.
2. **Item.svelte:260-266 with FindingLine.svelte:157-163: in Settings, Mute is not revealed the way the gear is.**
   - The setting's hover paints the whole item and shows the gear (`.item:hover .gear`, Item.svelte:289-292, :329-331).
   - A finding line inside the item shows Mute only while the pointer is on that line, or the focus inside it.
   - Failure scenario: the reader moves onto a setting with a finding, the gear appears, and the finding line has no visible control until the pointer reaches that exact line. Focus on the setting's control does not show it either.
   - Round item 4 asks for Mute to be shown "wherever the view reveals its other row buttons that way", and in Settings that is the row's hover and focus-within.
3. **FocusFindings.svelte:240-255 with TickerGroup `box` (`columns: 2 22em`): the columns are a flow, not fixed sides.** With no record group, the "Hubs and folders" group is the only block of the flow, so it stands in the left column and the right column is empty. Round item 1 places it in the right column. This is judged from the CSS, not seen.
   - Failure scenario: a hub whose findings are all hub or folder findings shows "HUBS AND FOLDERS" at the left edge under the heading.
   - Low. The command center's groups flow the same way.

### Declined to judge

- **Every drawn part on a page:** the Focus heading, columns and lines, the reveal, the card chip and its tooltip, the page section, Career, Apps, Settings, the scope bar, Collection and Tile; also the status bar press and the first group opening. These are the look's on 8790. Settled by opening each view there.
- **Which of the 31 unlisted paths' changes came from this round and which from earlier rounds:** `git show HEAD` is outside my allowed commands, so I judged their whole change since the base. Settled by `git diff HEAD -- <path>` from the worktree.
- **The report's claim about the data change:** that `git show HEAD:src/lib/state/boards/focus/tab.ts` line 75 put `findings:muted` in `opened`. Not checked, for the same reason. The round-1 snapshot copy has `MUTED_FOLD = 'findings:muted'` in `opened`, which agrees.
- **The owner and placement cases after the landing fix:** not rerun. The four placement test files were deleted under ruling 971, and owner.ts was judged by reading (owner.ts:66-92). Settled by a case program over `findingOwner` with research-hub.yml's twelve folders.
- **The tooltip widths in Behaviour 1:** an estimate from font size and character count, not measured. Settled by hovering a card at text scale 1.25 on 8790.
- **`npm run diagrams`:** not run, since it writes files. tests/checks/diagrams passes (run 9), so the committed diagrams match the source.

## Closed

First run (findings of the review before round 1):
- Spec 1, Behaviour 1 and 2, Proof 1: round 1 item 1; the review over round 1 finds the owner order holds on the real layout.
- Spec 2, Behaviour 4: round 1 item 2; holds.
- Spec 3: accepted in round 1 item 8; the move of `key-choice.ts` is merged with O234 at its landing.
- Proof 2: the landing's `npm run test:quick` on main decides the timeouts.
- Proof 3: closed, nothing in the diff; the review over round 1 counts no process left.
- Standards 1: round 1 item 3; holds.
- Standards 2: round 1 items 1 and 2.
- Standards 3: round 1 item 6; holds, the section edge raised as open item 971 Q2.
- Behaviour 3: round 1 item 4; holds.
- Behaviour 5: round 1 item 5; holds.
- Behaviour 6: round 1 item 9; holds.
- Behaviour 7: round 1 item 7; holds.

Run over round 1 (never sent to the builder; fixed at landing, or raised):
- Spec 1 (`hubOfFinding` folded into `findingOwner`): fixed at landing, the hub part restored as the one function `hubOfFinding` in `owner.ts`, called by `findingOwner`.
- Spec 2 (tests with no guarded entry): raised as open item 971 Q1, ruled (a): a guarded entry for the logged-out refresher written at landing, the four placement test files deleted at landing.
- Spec 3 (merge points with O230 and O234 not named): `ScopeBar.svelte` and `Settings.svelte` merged at the later landing; `Settings.svelte` split there if the merge passes 520 lines.
- Standards 1 (a comment shortened to stay at 880 lines): fixed at landing, the comment restored and `model-entities.ts` split by concern.
- Standards 2 (the findings sections' edge and heading): raised as open item 971 Q2, ruled (b), carried out at landing.
- Standards 3 (the test polls): fixed at landing, the test waits on a promise resolved when the value is set.
- Standards 4 (the builder's scratch writes and its `git ls-files`): closed, disclosed, nothing in the diff came from them.
- Behaviour 1 (two refused folders of one name): fixed at landing, a refused folder's row draws its root as an app row does.
- Behaviour 2 (the missing-collection match takes an entry finding): fixed at landing, the match made exact.
- Behaviour 3 (a press on the too-tall line's message does nothing): fixed at landing, only the mute control is kept apart from the tile's press.

Run over round 2 (never sent to the builder; fixed at landing, or closed):
- Proof 1 (the fold of the findings groups called covered by tests): closed, no decision rests on the sentence; the fold was judged by the look on 8790, where the groups open and close and keep their fold.
- Proof 2 (the report does not say the round adds or changes no test): closed, a line of the builder's report on which no decision rests.
- Standards 1 (comments not rewrapped): fixed at landing, the head comments of `TickerGroup.svelte`, `ScopeBar.svelte`, `FoldHead.svelte` and `FocusFindings.svelte` rewrapped whole at 100 columns.
- Standards 2 (comments naming a prop `about` on RecordCard): fixed at landing, `RecordCard.svelte:11` and `FindingsMark.svelte:11` name the prop `findingsOf`.
- Standards 3 and Behaviour 2 (Mute in Settings not shown with the gear): fixed at landing, a finding line's mute control drawn while the setting is under the pointer or holds the focus (`Item.svelte` `.item:hover .found .mute`, `.item:focus-within .found .mute`), as its head comment says.
- Standards 4 (`FindingRow.chip` with no reader): fixed at landing, the field and its comment removed (`grep -n chip src/lib/state/system/findings/findings.svelte.ts` prints nothing).
- Standards 5 (`reveal.svelte.ts` comment): fixed at landing, it names the lead, the label, the detail, the tail and the link.
- Standards 6 (the builder's scratch writes): closed, disclosed, nothing in the diff came from them.
- Standards 7 (`model-sessions.ts` at 885 lines): closed, already 885 at the base, the step changes one import line, and the size check refuses only at 900.
- Behaviour 1 (the hover cut by character count): fixed at landing, the hover's lines are given whole to the Tooltip's `lines`, each drawn on one line and cut with an ellipsis at the bubble's width (`Tooltip.svelte:81`, `:406-407`), with no character count (`FindingsMark.svelte`).
- Behaviour 3 (the columns a flow): fixed at landing, with no record group an empty first column keeps "Hubs and folders" in the right one (`FocusFindings.svelte:312`).
