Brief check of O232 (findings on their records), brief `.scratch/migration/agents/briefs/O232.md`, on main at 6afa56b33

Settle these before dispatch. The most serious are first.

1. The brief has the builder rewrite `docs/HELP.md` and `docs/data-map.md` (item 12, and "Paths this step writes"). `spec.md:74` forbids that: "No step adds to or rewrites `docs/HELP.md`, `docs/data-map.md` or `docs/decks.md`, except the step whose brief is to write them and a line Axel ruled into a step's brief". None of the rulings the brief cites (908, 910, 924, 940, 942 to 946, 953, 961, 964) puts a Help or data-map line into O232. O230's brief, running beside this step, follows the spec on the same pages: "`docs/HELP.md` and `docs/data-map.md` are not written: the report's section 'Doc text' gives each of their lines the change makes false" (O230.md:67). The fix is to make item 12 a report section of lines, as O230 does, so the orchestrator takes them to Axel. The lines to list are HELP.md:45, :101, :386 and :540-546, data-map.md:15 and decks.md:13.
2. The brief has no before and after lines. `spec.md:62` says "The brief carries the lines word for word". The plan's step line (plan.md:1999) says "Its before and after lines go in the open items when it is prepared". The state file's open items read "None. No /spec runs until Axel gives the go" (orchestrator-state.md:197). Ruling 953 rules the homes "as sketched", but no sketch with the words of each visible part is on disk (`git log -G"Open item 94[256]"` finds only 1e234436b and 038ff837a, and both carry the one-line summaries). The visible parts the brief dictates have no ruled words: "! 2 findings" with the `!` glyph (945's summary says `a count "2 findings"`), "too tall (112%)", the record page's "Findings" section, and the line on a missing collection file.
3. The brief dictates new files in three folders that already hold ten items. `utils/tree/folder-check.sh` refuses an eleventh, and `spec.md:49` says "A folder that would pass that is split". Counted with `git ls-files <dir> | ... | sort -u | wc -l`: `src/lib/state/system` holds 10, and the brief adds `findings/owner.ts`; `src/lib/views/shared/card/record` holds 10, and the brief adds `FindingsMark.svelte`; `src/lib/views/boards/focus` holds 10, and the brief adds the findings section and moves `KeyChoice.svelte` "beside the findings section". These paths are also the merge contract with O230, so the brief has to name the split (for example, `audit.ts` and `audit.svelte.ts` moving into `state/system/findings/`).
4. Findings about a workspace folder that is no hub, and findings in `~/.oculus/`, have no group in Axel's rulings, and the brief's answer for them is the option he rejected. Item 1 sends a finding with no record to "the hub whose file holds it (main's `fileUnder`)". `fileUnder` (`src/lib/data/helpers/files/paths.ts:209-228`) returns any served root, a non-hub repository included. The implied input "outside every root ... else the primary hub's" sends the page-state files' findings (`src/lib/server/files/workspace/page-state/files.ts:88`, `open.ts:235`, `findings.workspace.state_unreadable`) to the primary hub. Ruling 964 Q3 chose (a), separate groups over "(b) the primary hub's group", which was named the lazy option. Other findings raised on files in non-hub folders: a repository's `CMakePresets.json` or `package.json` (`server/machine/runs/commands/found.ts`), a repository's `.oculus/settings.yml`, and an app folder outside every hub. Axel's own question to the session was "Are there any findings for 'a workspace that is not a hub?'". This is an unruled visible part and goes to Axel (`spec.md:61`).
5. The Read list stops the builder from reaching the raise sites item 1 requires. `spec.md:8` says the builder reads "The files the brief lists, and only those". Item 1 asks that "every raise site that knows its record" set the owner. Read item 3 names `collections.ts`, `registries.ts`, `yaml-file.ts` and `manifests.ts`. `git grep -c "findings.push" -- src` gives 30 files, and these raise findings about records without being listed: `src/lib/data/snapshot/validate.ts` (13), `src/lib/data/snapshot/schema/run.ts` (10), `src/lib/server/content/docs.ts` (9), `src/lib/data/snapshot/validate-kinds.ts` (2), `src/lib/data/sources/documents/places.ts` (1) and `src/lib/data/sources/documents/feeds.ts` (3).
6. The write list leaves out lines the step makes false. The brief limits `config/defaults/behavior.yml` to line 108 and `config/options/behavior.yml` to lines 561-566. These lines outside it name the Findings view or its Audit section: `config/defaults/behavior.yml:25` and `:107` (the section list, which gains `findings`) and `:440`; `config/options/behavior.yml:22`, `:1088`, `:1100`, `:1139` and `:1149`; `docs/apps.md:119`, `:846` and `:860` (spec.md:74 says a step writes what an app builder meets into `docs/apps.md`); `docs/templates.md:79`; `README.md:51` ("its views, pages, processes, status, findings, audit"). Item 12's grep pattern misses some of these: "Audit section of Findings", "in Findings" and "findings, audit".
7. The shared paths are incomplete. O234 is in the dispatch list at "preparing" (`git diff .scratch/migration/orchestrator-state.md`). Its brief writes `src/lib/views/system/workbench/settings/List.svelte`, `src/lib/views/boards/collection/**`, `src/lib/state/boards/collection/**` (which holds `key-choice.ts`), `src/lib/ui/controls/heads/**` (`GroupHead.svelte` names the Findings view), the Focus command center and `config/defaults/layout.yml` (O234.md:104-118, :165). Each of these is a path O232 changes for items 6, 9 and 11. O232 names only O230. O230 also writes `config/defaults/*.yml` and `config/options/**` (O230.md:97-110), which O232's "Shared with O230" line leaves out. The landing note makes O230's hub-of-a-finding rule and its card count one with O232's, but not O230's list of findings on the hub's page. Once hubs are records, O232's item 5 draws a "Findings" section on every record's page, so the hub's page would list its findings twice.
8. Case 4 rests on a wrong premise. "A config finding with key `deposit.zenodo.auth` while the row's key is `deposit.zenodo`": `deposit.zenodo.auth` is itself a row (`config/options/behavior.yml:1337`), and `deposit.zenodo` is an option group's help line (`:2188`). The case never reaches the prefix rule. A real case is a `downloads` finding with key `${at}.label` (`src/lib/data/sources/config/local.ts:372`) under the `downloads` row.
9. Decision 6 rests on a wrong premise. It says the press "reveals the section on the Focus tab of the page the reader is on, opening one when the page has none". Focus is registered `unique: true` (`src/lib/views/boards/focus/Focus.svelte:10`), which means "opening it goes to an instance already held on a page or a float" (`src/lib/state/workbench/navigation/registry.ts:173-176`).
10. The card and the page frame do not know their record, and the brief names only two of the page frame's callers. Item 5 says `RecordPage.svelte` is "used by `views/boards/project/Project.svelte` and `views/boards/entry/Entry.svelte`". `git grep -n RecordPage -- src` also finds Career, Listing, Person and Post. `RecordPage` takes no record identity (its Props, lines 32-40), and neither does `RecordCard`, which about 20 kind files use (`git grep -ln RecordCard -- src`). The brief has to say which callers pass a record, and what Career's page draws, since it would get both item 5's section and item 10's lines.

## Names

The command each list comes from is given with it.

- View id `findings` and "Findings view" (`git grep -l "Findings view\|Findings' \|view 'findings'\|'findings'" -- src tests config docs README.md ':!config/local.yml' | wc -l` prints `48`, as the brief says). Hits outside the write list:
  - `docs/apps.md:119`, `:846`, `:860`: made false. Not written.
  - `docs/decks.md:13`: made false. Forbidden by spec.md:74.
  - `docs/templates.md:79`: made false.
  - `config/defaults/behavior.yml:25` and `:440`: made false. Outside "line 108".
  - `config/options/behavior.yml:22`, `:1088`, `:1100`, `:1139`, `:1149`: made false. Outside "561-566".
  - `config/text/views/system/audit.yml:1-4`: the head comment ("owned by the Audit section of the Findings view") becomes false. The file also holds the scan's 49 `msg_` keys (`grep -c msg_`), which stay. Item 11 ("its words ... leave") does not tell the builder to keep them.
  - Every other hit is under `src/**` or `tests/**`, which the step may write. `src/lib/shell/status/status-items.ts:29,45,100` stays true for the status item id `findings`; its comment on line 29 ("the one count of the Findings view") becomes false.
- Hits the brief's pattern misses: `README.md:51` (made false, not in the write list); `docs/HELP.md:45` ("Eleven views exist once: ... Findings") and `:101` (the section list); `config/defaults/behavior.yml:107`. All three are made false (`git grep -n "focus.sections\|command_center, tasks" ...`, `grep -n "Findings" docs/HELP.md`).
- `focus.sections`: `src/lib/data/shapes/boards/focus-sections.ts`, `src/lib/data/sources/config/sections/focus.ts` and `src/lib/state/boards/focus.ts` are in `src/**`. `config/text/findings.yml:223-225` stays true. `tests/checks/tree/layer-rows.ts:134` stays true.
- The `counts` row: `src/lib/data/sources/config/sections/counts.ts:32` lists `'findings'` as a counted view id (in `src/**`, but not named). The comment at `config/defaults/layout.yml:317` ("Findings its file findings and the open findings of its Audit section") becomes false; it is in the write list, but item 11 does not name it.
- `allFindings` and `pageFindings`: their comments (`status.ts:471-475`, `:492-495`) become false; they are in `src/**`.

## Step line

Each part of the plan's step line (plan.md:1999) and of the rulings, mapped to the item that serves it:

- 908 (a), the three work findings as command-center rows: moved to O234 by 961 (c). No item, which is correct.
- 910 (a), the ruled text at 77c6001be: project and entry cards (item 4); an entry's page (item 5); a setting under its field (item 6); a website file beside Write the website (item 10); the Focus section grouped by subject (item 3); the status bar opening the section (item 11). The same ruled text says "The Focus board's 'manifests behind their docs' line ... moves into the findings section and is drawn once". O234 removes that row (O234.md:75), and `audit.msg_docs_ahead` reaches the section through item 1. Served across the two steps; the brief does not say so.
- 924 (2) (a), Focus's group for a hub is that hub's record: on main a hub is not a record. Decision 4 names the group by the hub's name, and the merge note does not carry this part.
- 940: the hub card is left to O230. Served by the landing note.
- 942, "a board left out ... under their setting in Settings": item 6 covers it only if a registry `refused` finding's file is a Settings scope's file. Not stated.
- 942, an app's finding: item 7. 943 (a): item 2. 944: item 3. 945: item 4. 946: items 5, 9, 10, 11. 953: items 6, 7, 8. 964 Q1, Q2, Q3: items 3 and 11.
- Parts with no requirement behind them:
  - Item 2's new signature for file findings (sha1 over file, key and message), named as Decision 1. 943 (a) asks for a mute control on every finding row, so a signature is needed, but its form is the brief's choice.
  - Item 3's "a data file's key choice under its row".
  - The "!" glyph in item 4.

## Premises

Every command of "What is on the tree", rerun on main at 6afa56b33 (`git log --oneline -1`):

- Findings view line counts: `wc -l src/lib/views/system/findings/*.svelte` gives 318, 296 and 69. Holds.
- `allFindings` at 478 and `pageFindings` at 497 (`grep -n`). Holds.
- `Finding` at `model-entities.ts:17`, `AuditFinding` at `index.ts:366-377` (with `root` from `Rooted`). Holds.
- The scope and where grep: `projects.ts:156-157` and `:550-580`. Holds.
- The key grep over `collections.ts`, `registries.ts` and `yaml-file.ts` shows `schema[n]`, `<list>[index]`, `record.id` and `''`. Holds.
- `signatureOf` at `rules.ts:227-236`. Holds. `audit.svelte.ts` has `open`, `parked` and `openCount` at lines 19-26. Holds.
- `layout.yml:175` and `:331`; `findingsCount` at 186 and 346; StatusBar 272-283 with `openView('findings')`; no `focus` row in `counts`. All hold.
- `behavior.yml:108` and `options/behavior.yml:561-566`; `drawnSections` at `focus.ts:69`; Focus.svelte's sections at 313-390. All hold. `Tasks.svelte` is 232 lines. Holds.
- RecordCard 414, ProjectCard 490, RecordPage 116. "Used by Project.svelte and Entry.svelte" is incomplete: Career, Listing, Person and Post use it as well (`git grep -n RecordPage -- src`).
- Item.svelte 375, List.svelte 263. The config key grep gives `deposit.zenodo.auth`, `editor.languages`, `apps.closed_paths` and `${at}.label`. Holds. Its use in Case 4 is wrong (finding 8).
- Apps.svelte:156 `<span class="state">`. Holds. Tile.svelte:163-171 has the Too tall chip in a Tooltip. Holds. Career.svelte:124-156: Write the website is a bare icon `ToolButton` in the Pane's header toolbar (`career.website`). There is no in-page place "under" it, so item 10's place is not defined.
- `projects.ts:539` `audit.msg_collection_missing`. Holds; its `file` is `NO_FILE` (''), see Implied inputs.
- 48 files. Holds. `docs/HELP.md:386`. Holds.
- `grep -l '"findings"' ~/.oculus/*.json` gives `layouts.before-O114.json` and `layouts.json`. `layouts.json` holds a tab `"view": "findings"` and a page's view list `... "status", "findings", "history"`, which is a second form. The backup file also holds the name.
- O230's rule (`O230.md:47`): "a data file its collections read (wherever a place puts them)". `fileUnder` reads only roots' folders (`paths.ts:209-228`), so "or one of the hub's places (main's `fileUnder`)" cannot be built with `fileUnder` alone.
- "No ADR touches this step: ... `docs/adr` does not exist": `ls docs/adr` gives "No such file or directory". Holds.

## Cases and checks

- Case 4 (`deposit.zenodo.auth`): wrong premise (finding 8).
- Case 1 names the group "BTTD source EEG (2)". Decision 4 names a record's group by its title. The real `bttd-source-eeg` has title "Jointly localized spatiotemporal components ..." and `short: LF-BTD` (`sed -n 1,12p .../bttd-source-eeg/project.yml`). The case does not say the fixture's title, so it reads as a label rule (a short name) the brief never states. The label comes from 964's sketch.
- Case 7, "too tall (112%)": no catalog line holds these words, and the finding's message is "slide too tall: {0} runs past its frame by {1}% of the frame's height" (`config/text/findings.yml:151`). 112% is not what `percent` holds (`present.svelte.ts:602`, the amount past the frame). This is unruled visible text (finding 2) that does not match the code.
- Case 15, "No finding at all: no section heading count": it leaves open whether the section heading is drawn at all. Item 3 says only that an empty group is not drawn.
- Case 13, "no tab or rail button shows a findings count", matches 964 Q2 (b).
- "A case of this step is a test only where `agents/guarded.md` has an entry for it (the mute write, G1 and the `audit_ignore` writer)". Two more entries' code is changed and goes unnamed: G116 (`countsFindings` in `counts.ts`, from which the `findings` id leaves; test `tests/data/sources/config/counts.test.ts`, guarded.md:419-421) and G13 (the config readers under `src/lib/data/sources/config/`, `sections/focus.ts` among them, guarded.md:273-274; the case `[findings, findings]` falls under it). `spec.md:60` says "A step whose change touches an entry's code runs that entry's test". G12 ("Every shipped config file ... reads with no finding") is touched by the new default `focus.sections`.
- No case asks the builder to check, quote or explain a place the step does not change.

## The question

Could each pass without the goal (every finding shown under what it is about, gathered on Focus by record, the Findings view gone)?

- Items 1 and 3 and cases 1 to 6: yes. No case checks that no finding is lost. A finding whose owner comes out null, or a file under a non-hub root (finding 4), could fall out of every group while every case still passes. The missing check: the sum of the section's groups, Muted included, equals the number of the page's findings (`allFindings` plus the audit's), and the status bar's number equals the open ones.
- Item 1, "computed where the finding is raised, never parsed back": yes. A builder who parses the owner from `key` passes every case, since the cases are looks and runs. Only the reviewer's read catches it; the brief could ask the report to list each raise site with its owner, which it does ("The raise sites given an owner"). That holds only if the Read list lets the builder reach them (finding 5).
- Item 4 and case 1: yes for every kind other than project and entry. "Every kind it draws" is not checked: there is no case for a venue, a person or a dataset card.
- Item 5: yes. Only Project and Entry are named, and there is no case for a person's page.
- Item 6, case 4: passes without the prefix rule (finding 8).
- Item 11 and case 13: yes. No case opens a saved layout holding a `findings` tab and checks that the view is gone, or checks the command palette and the Views catalogue.
- The step line's check is the look on 8790 against the before and after lines. It passes without the goal while those lines are missing (finding 2), since nothing fixes what the look compares against.

## Implied inputs

Inputs the brief implies but never states. Each would cost something if answered wrong, and each is missing from "Cases":

- A finding in a file of a workspace folder that is no hub, such as `~/workspace/ordo/package.json` from `found.ts` or a repository's `.oculus/settings.yml`. Expected result: unruled (finding 4).
- A finding in `~/.oculus/` (`findings.workspace.state_unreadable`, `open.ts:235`). Expected result: unruled. The brief's "primary hub's group" is 964 Q3's rejected (b).
- An audit finding with `file: ''`: `msg_collection_missing` (`projects.ts:538`) and the website findings with `NO_FILE`. The owner cannot come from the file. Expected: the `hub` the `AuditFinding` already carries, which the brief never says.
- The same finding in the `.oculus/config.yml` of two hubs. Expected: two signatures, so muting one leaves the other, as the audit's signature does with the hub's name (`index.ts:361-363`). "Relative to its root" does not say whether the root's name is in the hash.
- A file finding of Oculus's own `config/` or of `~/.oculus/`: there is no root to make the path relative to. Expected: a stated form.
- A file finding's signature over its rendered message. The display language comes from app localizations (G130). If a server finding's message follows the locale, a language change unmutes every file finding (not verified). Decision 1's premise "a file finding has no catalog key" is partly false: workspace findings carry `id` and `args` (`folders.ts:142-143`).
- A page finding (a registry `refused` row, or a slide too tall) is raised in the browser, where node `createHash` is not available. Expected: say where its signature is computed.
- The Focus filter line (Mine only, Hub, Tier ...) with a project it hides. Expected: stated. O234's To fix lines follow the Focus filter (O234.md:148), and Tasks shows hidden counts.
- The status bar pressed while `focus.sections` holds no `findings` (a hub that dropped it). Expected: unruled.
- A saved layout with a `findings` tab before the landing's data change. Expected, by `spec.md:43`: shown as an unknown view or as a finding, with no migration code.
- An app folder whose fault makes it no app (`docs/apps.md:119`). It has no row in Apps, so item 7 has nowhere to draw. Expected: stated.
- A hub `B`'s config finding in Settings while the scope on screen is hub `A`. Expected: drawn only in `B`'s scope.
- A record group's row press: item 3 says it opens the file at its line, and also "opens that page" where the finding "has a place on the record's page". Every record finding is on its page (item 5), so the two rules conflict. Expected: one rule.

## ADRs

None. `ls docs/adr` gives "No such file or directory". `grep -n -i adr .agents/plan.yaml` prints nothing; its only standards line is `standards: [../.scratch/migration/agents/spec.md]`. No `NNNN-*.md` file is in the repository (`find . -name "[0-9][0-9][0-9][0-9]-*.md"` outside `node_modules` prints nothing).

## Dictated text

`LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O232.md` prints only line 19, whose bytes are the git grep pattern's backslashes and quotes. No non-ASCII character is in the brief. `grep -n -o '"[^"]*"'` over the brief gives:

- `:28`, `:29`, `:54` "Muted": holds (943 (a)).
- `:29`, `:31`, `:44` "Findings" as the section and page heading: holds for the Focus section (964 sketch "Findings / ..."). The record page's "Findings" heading has no ruled sketch on disk (finding 2).
- `:29`, `:48` "Workspace": holds (964 Q3 (a)).
- `:29`, `:49` "Oculus": holds. Written with a capital as Axel asked (orchestrator-state.md:202).
- `:30`, `:44` "! 2 findings" and "! 1 finding": no named glyph. `config/catalogs/glyphs.yml` has no glyph called `error`; the candidates are `bang` (77), `attention` (80), `fail` (75) and `warn` (78) (`grep -n -i "error\|warn\|alert\|bang"`). The brief should name the glyph, and O230's card must use the same one. The words are not fixed by a ruling on disk (945 says "2 findings").
- `:44` "BTTD source EEG (2)": holds as 964's sketch, but it does not match decision 4 (see Cases).
- `:50` "too tall (112%)": breaks `spec.md:62` (a visible change not among ruled lines) and does not match `findings.deck.too_tall` (see Cases).
- `:55` "venue": a search input. Holds.
- `:124` "Everything in the brief is done", `:131` "Data change": report headings. Hold.

No dictated line breaks the prose rules of `spec.md:21` (no em dash, no "not X but Y" construction; `grep -n " - \| -- \|not .* but "` prints nothing). None of the dictated words that break a rule are fixed by a ruling of Axel's, so every point here can be closed by the session, except the words that need his ruling under finding 2.

## Declined to judge

- What the 942, 945 and 946 sketches said word for word: the sketches are not on disk (the commits 1e234436b and 038ff837a hold only the one-line summaries), so I could not compare items 4 to 11 with them.
- Whether server-side finding messages follow `settings.locale`: I did not trace `findingText` to the locale reader. I marked it "not verified" above.
- The exact before and after of `~/.oculus/views.json`'s Focus tab fold keys: I read only that the file holds Focus tab state. I did not open its structure.
- The size rule for the files items 3 to 10 grow (Focus.svelte 472, Collection.svelte 484, ProjectCard.svelte 490 lines, near 520): this depends on the build.
- `.agents/worktrees/migration-O232-base/unused-exports.txt`: not created yet. /spec makes the base copy after this check.

Usage: aa2be37842e08a3e7, claude-opus-5-5, 233475 tokens, 102 tool uses, 517 s

## Closed

1. HELP.md and data-map.md: item 12 and "Paths this step writes" no longer name any doc; the report's section "Doc text" gives each false line and its new line.
2. Before and after lines: the brief's section "Visible changes, before and after" carries one line per visible part, the 968 parts and the usage refresher included.
3. Full folders: the new files go into new subfolders `state/system/findings/`, `views/shared/card/record/findings/` and `views/boards/focus/findings/` (items 1, 3, 4, 5, 11; decision 8).
4. Non-hub folders and `~/.oculus/`: ruled by Axel, 968 Q1 (a); item 1 gives each such finding the group of its workspace folder by the folder's name, a file under no folder the group "Workspace"; item 3 orders the folder groups after "Oculus"; cases name `~/.oculus`, `ordo` and `oculus`.
5. Read list: item 3 of "Read" names each of the 30 files `git grep -l "findings.push" -- src` lists, and `folders.ts` and `open.ts`.
6. Write list: "Paths this step writes" holds `config/defaults/behavior.yml` lines 25, 107-108 and 440 and `config/options/behavior.yml` lines 22, 561-566, 1088, 1100, 1139 and 1149; item 12 rewrites each comment that names the Findings view.
7. Shared paths: the brief names what O230 and O234 write and how each later landing merges, the hub's page drawing its findings once, through this step's page section, and the Apps row layout O234 sets.
8. Case 4: rewritten to `downloads[0].label` under the `downloads` row, and a key with no row (`statuses` of `catalogs/vocab.yml`) under its file's line.
9. Decision 6 and Focus `unique: true`: item 11 opens Focus's one instance where it is held; decision 6 now says which row opens what.
10. Record identity: items 4 and 5 make each kind file hand its record to the card, and the page frame's callers are Project, Entry, Listing, Person and Post; Career's website findings are item 10's.

Implied inputs: each is now a case or an item. `file: ''` takes the finding's `hub` (item 1). The signature is over the root's name and the path, the key, and the catalog id with its arguments else the message (item 2, decision 1), computed by one pure function in `src/lib/data/helpers/` for the server and the page. The Focus filter narrows the record groups only (item 3, decision 7). The status bar with the section turned off: 968 Q3 (b), item 11. A saved layout's `findings` tab: item 11 and the report's "Data change", with no code. A broken app folder: 968 Q2 (a), item 7. Hub `B`'s finding in Settings: its own scope (item 6, a case). The record row's press: decision 6.

Dictated text: the card's words are "2 findings" and "1 finding" with no glyph, in the error colour (item 4). The slide's line is the finding's own message, `findings.deck.too_tall`, in place of "too tall (112%)" (item 8, a case quoting it). The record group's name follows decision 4 (a case: "BTTD source EEG (2)", the fixture having no short title). Lines added after the check and held against `spec.md:21` and `:62`: the 968 lines of items 1, 3, 7 and 11, item 13 on the usage refresher, and the visible-change lines for them; none has an em dash or a "not X but Y" construction, and each visible word is one Axel ruled (968) or approved with the usage fix ("yes and go"), the words "logged out" being Claude Code's own "Not logged in".
