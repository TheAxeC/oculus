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
