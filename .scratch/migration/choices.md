# Choices made in automode

Each entry is an open item the orchestrator closed itself with the option it judged Axel would take, booked everywhere a ruling is booked (the state file's closed log, `plan.md`'s Rulings, the step's brief). Axel reads this list when he likes: an entry he agrees with is removed; one he disagrees with is discussed, and when it changed what was built it becomes a new step that changes it on top. Newest first.



## Open item 1020 (2026-12-25, O244's /spec, the orchestrator, automode): which cards' tags open the board, and where tags stand

- Chosen: every `tags` field the shared entry card draws opens the board of projects, so people and statements do too beside the four collections you named; the TAGS line of a project card stands after DATASETS; the Tags group stands in the bar's More list after Datasets; a tag is written as most projects write it.
- Not chosen: a list of the four collections in code, or a new schema key that marks them; the list was the lazy option.

## Open item 893 (2026-12-15, O222's landing, the orchestrator, automode): the Help line on Group by Owner

- Chosen: `docs/HELP.md:223` rewritten at the landing: a project or entry holds its paths, a collection's own data file and a feed's file stand directly under the collection's group after the entry rows, a path no record holds directly under Hub, and a project or entry of another hub carries its hub's name.
- Not chosen: the line left as it was, false for a data file; the lazy option.

## Open item 892 (2026-12-15, O222's brief check, the orchestrator, automode): how the folders of a data file read in Tree mode

- Chosen: the screen list you approved kept word for word, with a note in O222's brief that Tree mode draws the folders `.oculus`, `data`, `academic` as the one row `.oculus/data/academic`, as it already draws the Hub group's files; your clause "as the Hub group's files no record holds stand under theirs" decides.
- Not chosen: changing Tree mode to draw single folders under a kind, which reaches every group's folders and is no part of your ruling.

## Open item 820 (2026-12-12, O206's /spec, the orchestrator, automode): the tests of the deposit and reproduction checks

- Chosen: two new entries of `agents/guarded.md`, G155 (the tree the deposit check computes is the tree a sync stages, one fixture test) and G156 (the reproduction check's verdict for each state of `reproduced.commit`, one table test).
- Not chosen: no entry, every case by quoted runs and the look; the lazy option.

## Open item 819 (2026-12-12, O206's /spec, the orchestrator, automode): the words of the card tags

- Chosen: the state after the tag's own label, from the text catalog: `deposited, 3 files behind`, `reproduced, older than the deposit`, `reproduced, no commit`; the tooltip gives the time of the comparison and of the last fetch.
- Not chosen: a separate glyph beside each tag with the state in its tooltip.

## O182 landing (2026-11-11, the look, the orchestrator, automode): the shape of a waiting session's bar

- Chosen: a straight 2px amber bar at the row's left edge, inset 4px from the row's top and bottom with 1px rounded ends, so it stays inside the 6px rounded corners of the selection tint and the focus outline in every state (`SessionWorkspace.svelte`, `.row.input::after`).
- Not chosen: the step's full-height square bar, whose ends stood outside the rounded corners when the row was selected or focused, the lazy option; and an inset shadow on the row's rounded box, which follows the corners but bends at both ends into a bracket when the row is at rest.

## Z1105 (2026-11-02, O116's brief check, the orchestrator, automode): every transcript read yields

- Chosen: a loop that yields between pieces carries every read of `/api/transcript`, with G148.
- Not chosen: a sync doubling and a sync read from an offset; the lazy option.

## Z1104 (2026-11-02, O115's brief and look, the orchestrator, automode): how the transcript draws

- Chosen: runs start closed; a call that came back draws no tag; the turns zoom to the grid's size and never below `--fs-sm`; no virtual list; no new test or guarded entry.
- Not chosen: the grid's size with no floor, which drew 10.5 px at Axel's setting, and restyling only the table; both were the lazy options.

## Z1103 (2026-11-02, O114's look, the orchestrator, automode): where a session with no terminal opens

- Chosen: a new tab reading a session with no terminal opens in the pane of the page's Terminal tab, else where a tab opens by default, since a press in the sessions list otherwise covers the list.
- Not chosen: the focused pane, as the step built it (the lazy option).
- Where it applies: `open-session.ts`, `terminal-host.ts`. Booked in `plan.md` Rulings.

## Z1102 (2026-11-01, O114's brief check, the orchestrator, automode): older tab forms go

- Chosen: `readTab`'s branches for `{ session, label }` and `{ shown, beside, share }` are removed, since no saved layout holds them and the no-migration rule forbids them.
- Not chosen: left in place (the lazy option).
- Where it applies: `terminal-tabs.ts`. Booked in `plan.md` Rulings, open item 628.

## Z1101 (2026-11-01, O114's brief check, the orchestrator, automode): guarded entries G146 and G147

- Chosen: two entries, since a steer into a shell runs text and a kill of a hand-made session loses work.
- Not chosen: no tests for detection (the lazy option).
- Where it applies: `agents/guarded.md`. Booked in `plan.md` Rulings, open item 627.

## Z1100 (2026-11-01, O114's brief, the orchestrator, automode): a hand-made tmux session as a terminal

- Chosen: each pane running an agent is a terminal bound to the pane, id `h<server pid>p<pane>-<tool>`; only keys are written to it, the grid takes the pane's size, and a steer checks the pane's foreground first.
- Not chosen: bound to the tmux session's active pane, which paints every pane into one grid and sets `window-size manual` (the lazy option); left as a session running elsewhere, against the step's line.
- Where it applies: `processes/agents.ts`, `pty/panes/`. Booked in `plan.md` Rulings, open item 626.

## Z1099 (2026-11-01, O113's look, the orchestrator, automode): the focus after a move by keys

- Chosen: a row moved by Alt+Up or Alt+Down keeps the focus, in the Session view, the Files view's sections and Bookmarks.
- Not chosen: a later step, or a fix for the Session view alone (the lazy options).
- Where it applies: `src/lib/views/shared/explorer/sections/list-drag.svelte.ts`. Booked in `plan.md` Rulings, open item 625.

## Z1098 (2026-11-01, O113's landing, the orchestrator, automode): a card keeps a Session tab's arrangement

- Chosen: `openBeside` reads `keep`, and the project card's session row passes it.
- Not chosen: a stated limit (the lazy option).
- Where it applies: `opening.ts`, `CardSessions.svelte`. Booked in `plan.md` Rulings, open item 624.

## Z1097 (2026-11-01, O113's repair round, the orchestrator, automode): a guarded entry for reopening a tab

- Chosen: G145, for `tests/state/workbench/layout/open-keep.test.ts`, since a repeat open would otherwise lose a Session tab's closed sections and their order.
- Not chosen: no test, the behaviour read only (the lazy option).
- Where it applies: `agents/guarded.md`. Booked in `plan.md` Rulings, open item 623.

## Z1096 (2026-11-01, O113's brief, the orchestrator, automode): the Timeline section's shape

- Chosen: the turns scroll in a box of at most 40vh, which starts at the newest event and follows it as the Timeline view did; words at `--fs-sm`, clocks at `--fs-xs`; the head counts the turns drawn; a folder-limited pick opens the Session view in the Timeline view's place.
- Not chosen: a section as tall as its turns, which loses the start at the newest event; no replacement in a folder-limited pick (the lazy option).
- Where it applies: `agents/briefs/O113.md`. Booked in `plan.md` Rulings, open item 622.

## Z1092 (2026-11-01, O111's brief check, the orchestrator, automode): how a search draws

- Chosen: 25 entries per row; a part not found keeps its kept fold; a press held under `searchFolds`; rows a query leaves out stay mounted and hidden.
- Not chosen: 25 per list, which multiplies through nesting; rows unmounted with clearing stated as a limit (the lazy option).
- Where it applies: `agents/briefs/O111.md`. Booked in `plan.md` Rulings, open item 618.

## Z1091 (2026-11-01, O111's brief check, the orchestrator, automode): the guarded entry of a Settings fold

- Chosen: a new entry G144 for `fold.ts` and `matches.ts`, written at landing.
- Not chosen: case runs with no test (the lazy option).
- Where it applies: `agents/briefs/O111.md`. Booked in `plan.md` Rulings, open item 617.

## Z1090 (2026-11-01, O110's first run, the orchestrator, automode): a control reply's final newline

- Chosen: `control()` resolves a reply with the final newline `run` has; a slow test in `pane-screen.test.ts`; G90 names both.
- Not chosen: `capture.ts`'s readers taking both forms; landing as briefed with the newline in another step (the lazy option).
- Where it applies: `agents/briefs/O110-cases.md`. Booked in `plan.md` Rulings, open item 616.

## Z1089 (2026-11-01, O110's brief check, the orchestrator, automode): the guarded entry of a reply's text

- Chosen: G90, a pane is sent the screen as tmux holds it, widens to name `createParser` and one table test.
- Not chosen: a new guarded entry for one parser; no test (the lazy option).

Where it applies: O110's brief. Booked in `plan.md` Rulings.

## Z994 (2026-10-25, O69's /spec, the orchestrator, automode): the facet counts of a project board

- Chosen: Each facet's counts are written by hand over `facetValues`, counted over the projects every other filter leaves, through the board's one `applyFilters`.
- Not chosen: itemsjs 2.4.4, a faceted search package, which would add a second filter path and a second search beside the board's own for a few lines.

Where it applies: O69's brief. Booked in `plan.md` Rulings.

## Z993 (2026-10-25, O60's look at landing, the orchestrator, automode): a Settings row of thousands of entries

- Chosen: A list of entries in a Settings editor draws its first 100 and a line Show 100 more of n entries for the next 100; Add draws through to the entry it adds, so the Text row (6053 entries) and the Unicode math row (2415) unfold, by hand or by a search, without drawing every card.
- Not chosen: No card editor past a count, only Open Settings File; a virtual list drawing the cards on screen; leaving every entry drawn, which froze Settings on a search (the lazy option).

Where it applies: O60's landing. Booked in `plan.md` Rulings.

## Z992 (2026-10-25, O60's review over repair round 1, the orchestrator, automode): a hub's removal beyond `<word>: null`

- Chosen: A word a hub's value no longer gives, by `<word>: null` or by a list replaced whole such as `roles`, leaves oculus's own lists that name it; a one-word field of oculus's that names it (a board's `role`) keeps it with one finding on the hub's file; a hub's own list naming such a word gets one finding per word at its place in the hub's file, and the word is left out of the merged value so no second finding follows; Settings draws no modified bar from the removal.
- Not chosen: Z991's text alone, which leaves findings on oculus's file for a replaced `roles` list and says nothing for a hub's own lanes and funding rows (the lazy option).

Where it applies: O60's landing. Booked in `plan.md` Rulings. Correction at O60's landing: no field of oculus's own values holds one such word, so the one-word clause applies to nothing: a board's `tier` and `role` are `control: multi` word lists (`config/options/layout.yml:131`, `:135`) and lose the word with no finding, and a board left with `role: []` or `tier: []` takes no project (`src/lib/data/shapes/boards/takes.ts:133-137`); the one `control: choice` field fed by such a list, the key of `new_project_dir` (`config/options/sources.yml:31`), is the hub's own (`config/defaults/sources.yml:21` ships `{}`).

## Z991 (2026-10-25, O60's builder's report, the orchestrator, automode): a hub's removal of a word oculus's own values name

- Chosen: The merge also takes a word a hub removed out of each word list of oculus's own values that names words of that key, so `stages: { nascent: null }` reads with no finding and the same removal in Settings is accepted; a list the hub set itself is left as written, and a word of it the hub removed stays a finding naming the hub's file.
- Not chosen: Refusing such a removal at load with a finding on the hub's file; leaving the finding on oculus's own file, which the reader cannot act on (the lazy option).

Where it applies: O60's repair round 1. Booked in `plan.md` Rulings.

## Z990 (2026-10-24, O60's /spec, the orchestrator, automode): the guarded entries of O60's tests

- Chosen: Five guarded entries in place of Z988's one, G126 the merge by shape, G127 the per-hub words, G128 the added form fields, G129 the workspace agents value, G130 the display language, each with its own files and test file.
- Not chosen: One entry holding five guarantees, against the list's rule of one entry per guarantee (the lazy option).

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z989 (2026-10-24, O60's /spec, the orchestrator, automode): how a hub removes a category

- Chosen: A hub removes a row of `categories:` with the row `{ key: <key>, removed: true }`, the form a keyed list already uses in the workspace layer; a row naming oculus's key replaces it in place, a new key comes after oculus's rows.
- Not chosen: A list item `{ <key>: null }`, the words of ruling 304 (3), which is a row with no `key` and a second removal form for a keyed list.

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z985 (2026-10-24, O60's /spec, the orchestrator, automode): how a workspace's catalog values merge

- Chosen: A map catalog a workspace sets merges by key, `<key>: null` removing one (`glyphs`, `icons`, `agents` by agent, `patterns`, `latex_editing` by section with each section whole); `latex_unimath` merges by `command`, a new command after oculus's rows.
- Not chosen: Each catalog replaced whole, which makes a reader copy 280 glyphs to change one (the lazy option).

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z986 (2026-10-24, O60's /spec, the orchestrator, automode): an agents value from the workspace

- Chosen: A workspace's agents value never removes a `confirm: true` oculus ships, and a value it adds or whose flag or passed value it changes is asked about first, so a committed workspace file cannot start an agent in bypass mode without a question.
- Not chosen: The value applied as written (the lazy option).

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z987 (2026-10-24, O60's /spec, the orchestrator, automode): the row of `manifest_fields:`

- Chosen: A `manifest_fields:` row names its key with `field:` beside the entry of a `manifest_schema` field, as the hub's collection schemas name theirs.
- Not chosen: A map written as `manifest_schema` writes it, which is not the list ruling 298 gives.

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z988 (2026-10-24, O60's /spec, the orchestrator, automode): the guarded entry of O60's tests

- Chosen: A new guarded entry G126 holds the hub and workspace merge, the per-hub reading and the display-language catalog, so O60's tests stand under an entry.
- Not chosen: No entry, leaving the merge untested (the lazy option).

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z984 (2026-10-24, O63's refutation, the orchestrator, automode): a skipped-tier project's paper on the website feed

- Chosen: a project of a tier `research_audit.skip_tiers` names claims the feed paper it matches, and gives no finding; the hub's untracked finding does not report that paper. A row of the audit test asserts it.
- Not chosen: the project left out before matching, as today, which reports the hub's own side project's paper as "not matched to any project of the hub" (the lazy option).

Where it applies: O63's round 1. Booked in `plan.md` Rulings.

## Z983 (2026-10-24, O68's /spec, the orchestrator, automode): the funding a career track record counts

- Chosen: a new flag `obtained` of `statuses:`, on `awarded` and `granted`; the track record counts the funding entries led by `self` whose status carries it.
- Not chosen: the flag `acknowledged`, which leaves out `granted` and means something else; the two words written in code (the lazy option).

Where it applies: O68's brief, What to build 3. Booked in `plan.md` Rulings.

## Z982 (2026-10-24, O68's /spec, the orchestrator, automode): the career file's goal and dated milestone

- Chosen: `goal:`, one text, and `milestone: { title, date }`; the card draws the milestone's title, its date and the days left; the hub's `Target` row moves into `goal`, and the milestone reads `{ title: FWO Senior, date: 2026-11-17 }`.
- Not chosen: the milestone as the id of a funding or applications entry, whose date would have one home but which cannot name a milestone that is no entry; the milestone kept a text and the goal read from the `Target` row (the lazy option).

Where it applies: O68's brief, What to build 2. Booked in `plan.md` Rulings.

The milestone's map replaced by Axel's ruling 319 (`plan.md` Rulings): `milestone` a text and `milestone_date` a day; `goal:` stands.

## Z981 (2026-10-24, O63's /spec, the orchestrator, automode): a guarded entry for the audit's hub setting

- Chosen: a new entry G125, the audit holds a hub to the conventions its own `audit:` names and to none it does not; its test `tests/routes/docs/audit.test.ts`, one table per key; added at landing.
- Not chosen: the audit test deleted with no entry, the setting's reader unheld (the lazy option).

Where it applies: O63's brief, What to build 5. Booked in `plan.md` Rulings.

## Z980 (2026-10-24, O63's /spec, the orchestrator, automode): the published check as a hub setting

- Chosen: `audit.stage_folders`, rows `{ stages, folder }`: a hub project whose stage meets the block and that does not lie under the folder is a finding; the hub writes `{ stages: { words: [published] }, folder: projects/archive/published }`.
- Not chosen: the check gone with no setting, against ruling 288 (3)'s word that it comes back (the lazy option).

Where it applies: O63's brief, What to build 1. Booked in `plan.md` Rulings.

## Z979 (2026-10-24, O60's /spec, the orchestrator, automode): the display languages' lookup written by hand

- Chosen: the chosen language's word for a key, and the English word where it has none, looked up in oculus's own catalog code.
- Not chosen: i18next 26.5.8 or svelte-i18n 4.0.1 under oculus's `t()`, a dependency and a second placeholder syntax for a few lines; the cheaper one to write now.

Where it applies: O60's brief, Libraries checked. Booked in `plan.md` Rulings.

## Z978 (2026-10-24, O60's /spec, the orchestrator, automode): how the vocab keys no ruling names merge

- Chosen: the rule of ruling 299 by shape: the maps `palette`, `focus_lane_tones`, `research_audit`, `data_access`, `career_host_status`, `career_score_tones` and `leads_fit` merge by word, `<word>: null` removing one; the lists `publication_kinds`, `venue_categories`, `venue_tiers`, `radar_buckets` and `career_score_dims` are replaced whole.
- Not chosen: all of them replaced whole, so a hub that changes one colour of `palette` copies 40 rows (the lazy option).

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z977 (2026-10-24, O60's /spec, the orchestrator, automode): the lists of a workspace of several hubs

- Chosen: a record is read under its own hub's values (its stage, form, chips, category, lane and status words); a list drawn over the records of several hubs holds every hub's words, the primary first, each word once with the row of the first hub that holds it; a form for one record offers its own hub's list.
- Not chosen: the primary's lists alone, a hub's own words drawn as unknown on every shared view (the lazy option).

Where it applies: O60's brief. Booked in `plan.md` Rulings.

## Z976 (2026-10-24, O55's landing, the orchestrator, automode): the people the hub rewrite names where no ruling named them

- Chosen: axel-faes leads every personal and software manifest, every application, every funding entry but ZonMw AI-HCC, every education entry and every event. ZonMw AI-HCC: lead guichelaar, collaborator axel-faes. Graz BCI: lead axel-faes, collaborator van-hulle. axel-faes supervises the four student papers (BTTR-AF, BSA-ECoG, Cirrhosis-CR, ECG-Repr) and is collaborator on every project that carried the `coauthor` chip. ERP Signatures: lead valentina-pergher and axel-faes. linfoot-estimator's collaborators become axel-faes. The Role rows of funding and education are removed, each title or subtitle already naming the role.
- Not chosen: a course coordinator or a student as lead, who is no person of the registry; leaving a field out, which raises the required-lead finding (the lazy option).

Where it applies: O55's hub rewrite, hub commit f4ef3afb5. Booked in `plan.md` Rulings.

## Z934 (2026-10-19, O38's /spec, the orchestrator, automode): where Recover keeps a file check

- Chosen: `~/.oculus/recover/<hub>/<key>.checks.json`, one row per file with its size, mtime and the checksum it matched; a row whose size or mtime differs from the file is stale, and the file reads present.
- Not chosen: hashing every file on each view (isles24's `train.7z` is 99 GB), or showing no verified state at all, which is the lazy option.

Where it applies: O38's brief, Part 2. Booked in `plan.md` Rulings.

## Z935 (2026-10-19, O38's /spec, the orchestrator, automode): unpacking into the dataset folder

- Chosen: a source may carry `strip: <n>`, the leading folders the unpack drops; ptb-xl has `strip: 1`, so `ptbxl_database.csv` sits at `~/data/ptb-xl/`; an `archive: true` zip that `SHA256SUMS.txt` does not list is checked by its size.
- Not chosen: the readers changed to look one folder down, which moves the archive's layout into every reader; leaving such a zip never verified, which is the lazy option.

Where it applies: O38's brief, Part 2. Booked in `plan.md` Rulings.

## Z936 (2026-10-19, O38's /spec, the orchestrator, automode): a missing data file once `collections:` is dropped

- Chosen: a hub that holds `.oculus/data/` reports a missing default collection file as a finding, as it does a named one.
- Not chosen: keeping the hub's `collections:` block so the findings stay, which contradicts ruling 154's drop of the block; accepting the lost finding, which is the lazy option.

Where it applies: O38's brief, Part 3. Booked in `plan.md` Rulings.

## Z933 (2026-10-19, O38's /spec, the orchestrator, automode): the Hugging Face reader of Recover

- Chosen: the reader written by hand, one paginated GET of `https://huggingface.co/api/datasets/<repo>/tree/main?recursive=true`, the next page from the `Link` header, the shape every other reader has.
- Not chosen: `@huggingface/hub` 2.17.8 (MIT, Hugging Face, 2026-10-15), which lists the same files but covers one kind of eleven and depends on `@huggingface/xetchunk-wasm`, which Recover never uses. The library is the cheaper one to write now and the lazy option.

Where it applies: O38's brief, Libraries checked. Booked in `plan.md` Rulings.

## Z932 (2026-10-17, O40's /spec, the orchestrator, automode): the words and bounds O40's brief sets

- Chosen: the close question over unsaved text reads "Do you want to save the changes to this tab before it closes?" (for several tabs, "to <n> tabs before they close?") with Don't Save, Cancel and Save in that order and the keyboard on Save, as VS Code's question on macOS; the add's undo row in History reads "add undone"; the Refactor Preview after a drag is held to 1 s. Row 81 names VS Code's question as the standard, and row 80 needs words that differ from the delete's "entry removed".
- Not chosen: keeping "Close this tab and lose its unsaved changes?" with Save added as a third button, which leaves the question naming only the loss; no bound for the preview, the lazy option, which lets row 73 pass at any time.

Where it applies: O40's brief, decisions 1, 2 and 4. Booked in `plan.md` Rulings.

## Z931 (2026-10-17, O40's /spec, the orchestrator, automode): row 24, a folder's listing read at its right-press

- Chosen: row 24 of `agents/reviews/O37-defects.md` needs no change. The read at the press is the documented one that decides whether the menu offers Open Presentation or New Presentation for a folder whose listing the page does not hold (`src/lib/views/shared/explorer/tree/control/picks.svelte.ts:238-247`); the Make Folder a Hub and Make Folder a Project items, which the look was about, are in the menu as it opens with no request, as the look record c/i43-34 shows.
- Not chosen: deciding the presentation item without the listing (offer both, or decide at the click), which changes what the menu shows for no reader's gain. The lazy option would be the same "no change" taken without reading why the read is there; it was read.

Where it applies: O40's brief, row 24. Booked in `plan.md` Rulings.

## Z930 (2026-10-17, O37's landing, the orchestrator, automode): `npm run test:quick` over a whole step's change

- Chosen: item 24 of O37's brief is held met by the quick list over a change of a builder's size, which stays inside its 45 s (two changed files, 9 test files: 20.8 s), with no test of the unit suite waiting where it could check (the review over round 1's grep over every test file). A run over this step's whole change (534 changed files, 230 test files, nearly the whole unit suite) takes 92.9 s; running every test is the landing list's job, and it ran them all.
- Not chosen: making the quick list fit 45 s over nearly the whole unit suite, a change of the test machinery (`maxWorkers: 4` in `vite.config.ts`, the selection in `tests/tiers/quick.mjs`) outside O37's part, which is a step of its own on Axel's word. The lazy option was calling the whole-step run green; it is reported as over its limit.

Where it applies: O37's landing; `tests/tiers/quick.mjs:40` (`LIMIT_MS`). Booked in `plan.md` Rulings.

## Z929 (2026-10-16, O33's landing, the orchestrator, automode): the hub's text about where oculus lives

- Chosen: the hub's `CLAUDE.md`, `README.md` and `CONTEXT.md` say oculus is in `tools/oculus/` until it moves to its own repository at `~/workspace/oculus`, which is true until phase C moves it; the final texts wait in `agents/briefs/O33-phase-c-hub-text.patch`, applied at phase C, and README's sentence naming the last commit that holds the cockpit is written at phase B with the real commit id.
- Not chosen: the builder's texts as written, which name `~/workspace/oculus` as where oculus is and a commit id as the cockpit's last, both false on main until phases B and C; the lazy option was landing them as written.

Where it applies: O33 phase A landing; hub `CLAUDE.md:33,35,99`, `README.md:3,12,22`, `CONTEXT.md:3`. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z928 (2026-10-16, O33's landing, the orchestrator, automode): the guarded entries' Test lines for O33's rows

- Chosen: the Test lines of G1, G2, G7, G9 and G49 in `agents/guarded.md` name O33's rows by their exact titles: the make route's token and outside rows (G1, G2) with its refusing rows, the servers row that names a linked node_modules by its real path (G7), the make route's rows that record only what a make brings into being (G9, the new row added at landing), and the PDF-at-a-page rows of the app methods and the app-open route (G49); this is the wording of guarded entries, which the automode order closes by self-rule.
- Not chosen: leaving the rows unnamed in the guarded list, so a later step could change them as unguarded tests; the lazy option was that.

Where it applies: `agents/guarded.md` G1, G2, G7, G9, G49; O33's `tests/routes/hubs/make.test.ts`, `tests/server/machine/lsp/servers.test.ts`, `tests/state/system/apps/methods.test.ts`, `tests/routes/apps/app-open.test.ts`. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z927 (2026-10-16, O33's review over round 1, the orchestrator, automode): what a folder offers beyond the home stop

- Chosen: a folder holding `project.yml` or `.oculus/project.yml` is offered neither Make Folder a Hub nor Make Folder a Project, and a hub folder is not offered Make Folder a Project, as the builder built it: oculus reads no project in a hub folder (`manifests.ts:81`), so a project made there would never show, and a hub made of a project folder would hide the project; HELP.md says what each folder offers.
- Not chosen: the brief's part 5 wording, which offers Make Folder a Project on a hub and Make Folder a Hub on a folder holding `project.yml`, so the control makes a file oculus then ignores; no lazier option.

Where it applies: O33 part 5 and round-1 item 4, `src/lib/server/files/project/make.ts:109-117`, `tests/routes/hubs/make.test.ts` describe 'what a folder offers'. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z926 (2026-10-16, O33's builder report, the orchestrator, automode): the folded career banner's milestone

- Chosen: the banner cuts the milestone at its first " - " or " (", which gives the brief's own example "Next: FWO Senior" from this hub's milestone; the unfolded panel shows the whole milestone.
- Not chosen: the whole milestone in the folded line, which the banner then cuts with an ellipsis mid-sentence; no lazier option.

Where it applies: O33 part 15, `src/lib/state/boards/career.ts:83` (builder's open item 12). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z925 (2026-10-16, O33's builder report, the orchestrator, automode): no title bar strip on a float tab in the browser

- Chosen: a float tab of the browser draws no strip, as part 11 says the strip is the app's only; a browser page has the browser's own bar.
- Not chosen: a strip in browser floats too, against Axel's "only wanted the top vscode bar thing in the app, not in the browser view"; no lazier option.

Where it applies: O33 part 11 (builder's open item 5). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z924 (2026-10-16, O33's builder report, the orchestrator, automode): where `app:package` puts the app on Linux

- Chosen: `~/Applications` on macOS and `~/.local/share/oculus` on Linux, where Linux keeps per-user programs.
- Not chosen: (a) `~/Applications` on Linux too, a folder no Linux desktop reads, with a README line to excuse it: the lazy option.

Where it applies: O33 part 3, `src/desktop/package.ts` (builder's open item 4), sent in repair round 1. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z923 (2026-10-16, O33's builder report, the orchestrator, automode): the version of the first Release

- Chosen: 0.1.0, as the builder set it (it was 0.0.1), so the archives are `oculus-0.1.0-<platform>-<arch>`; Axel can change the number before he publishes the draft Release.
- Not chosen: 1.0.0, which claims a stable public shape before anyone outside has run it; no lazier option.

Where it applies: O33 part 9, `tools/oculus/package.json` (builder's open item 3). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z922 (2026-10-16, O33's builder report, the orchestrator, automode): the Status view's line counts in a release app

- Chosen: when `git ls-files` gives nothing (a release app's folder is no repository), the counts walk the shipped files with the same filters.
- Not chosen: (a) leaving the counts failing in every release app, the lazy option; (b) a second list of files written by `app:release`.

Where it applies: O33 part 9 (builder's open item 2), sent in repair round 1. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z921 (2026-10-16, O33's builder report, the orchestrator, automode): the label of the reveal control on Linux and WSL2

- Chosen: a label per platform, the words VS Code uses: "Reveal in Finder" on macOS and "Open Containing Folder" on Linux and WSL2, read from `platform.ts`.
- Not chosen: (a) "Reveal in Finder" on every platform, wrong off a Mac: the lazy option; (b) one neutral label, which VS Code does not use.

Where it applies: O33 part 3, `config/text/views/sources/files.yml` and the row menu (builder's open item 1), sent in repair round 1. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z920 (2026-10-15, O33's diagnosis, the orchestrator, automode): the cost of reading record stamps

- Chosen: `lastStamp` keeps each agent transcript's last record stamp with the file's size and modification time, and reads the file's end again only when either changed, so an unchanged agent costs the one `stat` it costs today.
- Not chosen: reading up to 64 KiB of every background agent's transcript on every fold of its session, a cost nobody measured; no lazier option.

Where it applies: O33 part 12 (ii). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z919 (2026-10-15, O33's diagnosis, the orchestrator, automode): tests for the two Sessions defects

- Chosen: two guarded entries, G86 (an agent tab of a running agent asks for its transcript once per sessions message and never loops, hidden or shown) and G87 (a background agent's status and end are read from its records' timestamps, never from a file's modification time); the follow mark is derived by a function in `state/sessions/`, so G86's test is a client test with no DOM.
- Not chosen: (b) G87 alone with the Transcript defect held by the look; (c), the lazy option, both held by looks, which see neither a request chain nor a moved file time.

Where it applies: O33 part 12. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z918 (2026-10-15, O33's brief check, the orchestrator, automode): the guarded entry of the platform branches

- Chosen: a new entry G85 holds the fallback shell and the packager's steps per platform; open and reveal stay under G7, the picker under G42, first-run under G73.
- Not chosen: no test for those two branches, which the step line asks for ("each platform branch held by a unit test").

Where it applies: O33 part 3; the brief check's Cases finding 1. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z917 (2026-10-15, O33's brief check, the orchestrator, automode): three release archives

- Chosen: the Release holds `darwin-arm64`, `linux-x64` and `linux-arm64`, each packaged on the Mac with the production dependencies installed for its target through npm's `--os` and `--cpu`; the arm64 Linux one is run in Lima.
- Not chosen: the lazy option, one Linux archive for the Lima machine's architecture only, which leaves most Linux machines (x64) with none.

Where it applies: O33 part 9; the brief check's Implied inputs finding 9. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z916 (2026-10-15, O33's brief check, the orchestrator, automode): the plan roadmap's new place

- Chosen: `tools/cockpit/ROADMAP.md` moves to `tools/oculus/.scratch/ROADMAP.md` beside the ledger, and `.agents/plan.yaml:5` follows.
- Not chosen: leaving the roadmap inside the deleted cockpit, which breaks every plan skill that reads it.

Where it applies: O33 part 2; the brief check's Names finding 8. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z915 (2026-10-15, O33's brief check, the orchestrator, automode): "archived" is delivered as deletion

- Chosen: `tools/cockpit` is deleted in phase B after Axel's path-by-path yes; git keeps it, and the hub README names the last commit that holds it.
- Not chosen: a move to an archive folder, which keeps 190 files of a retired tool in the tree; the lazy option was leaving the folder in place.

Where it applies: O33 part 2; the brief check's finding 1 of "The step line". Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z914 (2026-10-15, O33's /spec, the orchestrator, automode): the Release is a draft `v0.1.0`

- Chosen: the Release of part 9 is created as `v0.1.0`, a draft holding the zipped macOS app and the Linux tarball, which Axel publishes.
- Not chosen: a published Release made by the orchestrator, which would publish without Axel's look; no lazier option.

Where it applies: O33 part 9 (`agents/briefs/O33.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z913 (2026-10-15, O33's /spec, the orchestrator, automode): the update task sentence

- Chosen: `taskCommand` starts `claude 'Do the update task described in .oculus/tasks/<kind>.md, following it step by step.'`, the sentence in oculus's text catalogue.
- Not chosen: a sentence that restates the task's steps, which would put the hub's personal content into oculus; no lazier option.

Where it applies: O33 part 2 (b). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z912 (2026-10-15, O33's /spec, the orchestrator, automode): a collection view no hub lists

- Chosen: a rail page leaves out a collection view whose key no hub of the workspace lists under `collections:`, a page left with no tab draws one line naming the missing key, and the tab comes back when a hub lists it.
- Not chosen: an empty tab per missing view, which keeps a dead tab on every hub that does not use the collection; the lazy option was leaving "Unknown view" as it is.

Where it applies: O33 part 5 (folded at D77's landing). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z911 (2026-10-15, O33's /spec, the orchestrator, automode): a long chips filter

- Chosen: a chips filter whose field holds more than 12 values (such as `authors`) draws as one MultiSelect with a search, labelled with the field and the number picked; 12 or fewer stay chips.
- Not chosen: the lazy option, the first chips and a "more" count, which leaves most authors unreachable.

Where it applies: O33 part 10. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z910 (2026-10-15, O33's /spec, the orchestrator, automode): the self-contained build is a new script

- Chosen: `npm run app:release` builds the self-contained app the Release holds; `npm run app:package` keeps its stub that runs the checkout's code, unchanged.
- Not chosen: replacing the stub, which would make Axel package the app again after every landing.

Where it applies: O33 part 9. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z909 (2026-10-15, O33's /spec, the orchestrator, automode): Linux open, reveal and folder picker

- Chosen: on Linux a file opens with `xdg-open` (`wslview` under WSL2) only for an extension `open.program_ext` lists, a `.desktop` file or one with an execute bit refused; reveal opens the holding folder; the folder picker is `zenity`, which the first-run check names.
- Not chosen: per-platform program ids in `open.program_ext`, a config shape no ruling names; the lazy option was leaving Linux with no picker.

Where it applies: O33 part 3. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z908 (2026-10-15, O33's /spec, the orchestrator, automode): the real-hub tests

- Chosen: the test helpers that find the real hub two folders above oculus read it from `OCULUS_TEST_HUB`, skipping with one printed line when it is unset; the cases that check oculus's own code run over the demo hub.
- Not chosen: the lazy option, leaving them to skip silently once oculus leaves the hub.

Where it applies: O33 part 5. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z907 (2026-10-15, O33's /spec, the orchestrator, automode): the cockpit launchers

- Chosen: `tools/cockpit/app/` is deleted with `tools/cockpit` after Axel's yes on the path list, and oculus's own app is the launcher.
- Not chosen: the lazy option, keeping launchers that start a server that no longer exists.

Where it applies: O33 part 2. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z905 (2026-10-15, Q72's brief check, the orchestrator, automode): one field look for every form field

- Chosen: `Select.svelte`, the `FieldSelect.svelte` trigger, `MultiSelect.svelte`, `SuggestInput.svelte`, `TextInput.svelte`, `TextArea.svelte`, `DateInput.svelte` and `Search.svelte` import one stylesheet holding the field look they repeat today, each keeping only its own rules, and each looking exactly as on main.
- Not chosen: the select pair alone, the lazy option: the carried fix named two components, and the same rules stand in six more, so the cause would stay in six places.

Where it applies: Q72 part 4 (`agents/briefs/Q72.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z904 (2026-10-15, Q72's brief check, the orchestrator, automode): G33 names the diff pane's blocks

- Chosen: G33's wording adds "and a block of the diff pane is git's hunk of its file, so Stage Block, Unstage Block and Revert Block change exactly that hunk", and its Code line adds `server/core/git/parse.ts` and `state/sources/repositories/diff/diff-patch.ts`.
- Not chosen: the new row under G33's old wording, the lazy option, which leaves a test whose entry does not name what it tests.

Where it applies: `agents/guarded.md` G33, Q72 part 3. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z903 (2026-10-15, Q72's brief check, the orchestrator, automode): the diff pane draws git's changes

- Chosen: Monaco's diff editor is given git's changes through its own diff-provider service, overridden where `load.ts` already hands Monaco its service overrides, so the lines marked green and red, the lines a selection chooses and the lines a block stages are the same lines; a file with no git changes is drawn by Monaco's own diff as today.
- Not chosen: Monaco drawing its own changes beside blocks built on git's, the lazy option: on `channels.ts` Monaco marks lines 13 to 24 while git's hunk is 14 to 25, so a selection on marked line 13 would choose nothing and Stage Block would stage line 25, which is not marked.

Where it applies: Q72 part 3 (`agents/briefs/Q72.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z902 (2026-10-15, D77's owed look, the orchestrator, automode): the look's two Sessions defects built in O33

- Chosen: O33 part (12) fixes the hidden Transcript tab's `effect_update_depth_exceeded` loop on each write of its session's file and the agent rows that read running after their agents finished, each cause found by a red run first.
- Not chosen: booking them for later, the lazy option, which leaves a defect of delivered work standing; Q72 is not offered, since it takes no folded work.

Where it applies: O33 (`plan.md`), `agents/reviews/owed-looks.md` (Taken, D77). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z901 (2026-10-15, Q72's /spec, the orchestrator, automode): the diff pane's blocks held by a row of G33

- Chosen: a row of `tests/server/git/git-ops.test.ts` under G33: on a file where Monaco and git place a change differently, the file's diff read answers git's `-U0` changes and Stage Block of one block leaves exactly git's hunk in the index.
- Not chosen: a quoted run at Q72 alone, the lazy option, which leaves the blocks with no test while a wrong block puts lines into a commit the reader did not choose.

Where it applies: Q72 part 3 (`agents/briefs/Q72.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z900 (2026-10-15, Q72's /spec, the orchestrator, automode): the diagrams' arrows held by a row of G25

- Chosen: G25's wording widened to "The committed diagrams and the palette page match the source they are drawn from, and in each drawing no label crosses an arrow and no two arrows run along each other", with a row of `tests/checks/diagrams/diagrams.test.ts` holding `arrowsAlong()` to no pair over every drawing.
- Not chosen: a quoted run at Q72 alone, the lazy option: the writes drawing went from none to 61 pairs once the test that held it was deleted, so without a row the pairs come back unseen.

Where it applies: Q72 part 2 (`agents/briefs/Q72.md`) and `agents/guarded.md` G25. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z899 (2026-10-15, D77's landing, the orchestrator, automode): the guarded entries name D77's rows

- Chosen: the Test lines of G13, G33, G41, G47 and G79 in `agents/guarded.md` name the rows D77 added, so each new test is a row of a guarded entry as `agents/spec.md` asks.
- Not chosen: leaving the rows unnamed, the lazy option, which leaves tests outside any guarded entry.

Where it applies: D77's landing (`agents/reviews/D77-refuter.md`, Closed, Standards 5). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z898 (2026-10-15, D77's landing, the orchestrator, automode): Stage All on a large untracked folder

- Chosen: Stage All of the Untracked group reads `git status --untracked-files=normal`, so a wholly untracked folder is one pathspec, and its `git add` has no time limit and stops on Cancel. Measured through the code: 200,000 files in one new folder staged in 21,393 ms; 30,000 loose files in the repository's root staged in 10,650 ms.
- Not chosen: `git update-index --add --stdin`, whose filters and nested repositories are not verified to match `git add`; keeping the add as built under its 10 s limit, the lazy option, which staged nothing on a folder of 200,000 files.

Where it applies: D77's landing (`agents/reviews/D77-refuter.md`, Closed, Behaviour 1). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z897 (2026-10-15, D77 repair round 1, the orchestrator, automode): the colours of the window strip

- Chosen: three title bar tokens of the strip's own; oculus's own themes set them to the rail's colours, so their strip looks as it does now, and every VS Code theme takes its `titleBar.activeBackground`, `titleBar.activeForeground` and `titleBar.border`, or VS Code's registered defaults when it sets none (dark `#3C3C3C` on `#CCCCCC` ink, light `#DDDDDD` with `#333333`).
- Not chosen: the rail's colours for every theme, the lazy option, which leaves no theme a title bar colour of its own.

Where it applies: D77, repair round 1 (`agents/briefs/D77-round1.md`, item 1). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z896 (2026-10-14, D77 part 11, the orchestrator, automode): the colours of the graph's branch names

- Chosen: three theme colours after VS Code's graph colours: local branches (the checked-out one included) in the reference colour, remote branches in the remote colour with a cloud glyph, the base in the base colour; tags plain.
- Not chosen: one other shade for the remote pill alone, the lazy option, which gives a theme no named colour to set.

Where it applies: D77, part 11 (`agents/briefs/D77-part11.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z895 (2026-10-14, D77 part 11, the orchestrator, automode): how the graph shows incoming and outgoing commits

- Chosen: one history over HEAD and its upstream, each commit once, incoming and outgoing commits marked in their lanes, and one Incoming Changes and one Outgoing Changes entry whose press opens the files of the whole range, as VS Code's graph.
- Not chosen: the outgoing commits kept under Outgoing and taken out of the history, which splits the branch's history in two; hiding the duplicates in the view, the lazy option.

Where it applies: D77, part 11. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z894 (2026-10-14, D77 part 9, the orchestrator, automode): how the Literature page is arranged

- Chosen: a split row, Literature search and Lit Watch on the left (0.6), Literature on the right (0.4), so a saved paper shows beside the feed it came from.
- Not chosen: the three as tabs of one pane, the lazy option, which hides the library behind the feed.

Where it applies: D77, part 9 (`agents/briefs/D77-part9.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z893 (2026-10-14, D77's first run, the orchestrator, automode): whether a Codex subagent stays listed as a session

- Chosen: kept as now, each Codex subagent rollout listed as a session of its own; the open items behind D77 asked for an agent's transcript from its row, and Z892 reads the child through that listing.
- Not chosen: a Codex subagent listed only as its parent's agent row, as a Claude agent is, a change of the Sessions list nobody asked for. Neither option leaves asked work undone.

Where it applies: D77, part 5. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z892 (2026-10-14, D77's first run, the orchestrator, automode): how a Codex agent's own transcript is found

- Chosen: the Codex fold keeps each agent's `agent_thread_id` (named by the parent's `SubAgentActivity` items) as its `agentId`, and the transcript route reads the session record whose id is that `agentId` and whose tool is `codex`, 404 when there is none; nothing of the request becomes a path and no folder is searched.
- Not chosen: no agent id and no press for Codex agents, the lazy option, which drops part 5 for Codex; the builder's search of the store's date folders for the child's file, which reads a file no published record names.

Where it applies: D77, part 5 and case 18 (`agents/briefs/D77-cases.md`). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z891 (2026-10-14, D77's brief check, the orchestrator, automode): where the editor actions draw once oculus has a window title bar

- Chosen: with the tab bar not drawn and the editor actions at their first place, the active pane's editor actions draw in the window strip, as VS Code's `editorActionsLocation` default does; the submenu's "Title Bar" then names the window strip. With the tab bar drawn nothing changes.
- Not chosen: the actions left in the pane head under the label "Title Bar", the lazy option, which names a place they are not in; renaming the label, which departs from VS Code's words.

Where it applies: D77, part 6 and decision 8. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z890 (2026-10-14, D77's brief, the orchestrator, automode): which guarded entries D77's tests are filed under

- Chosen: a G13 row for the key `commit_message_account`, and a new entry G84 for the transcript route: it reads only a file that a session record of the last published payload names (the session's transcript, or an agent transcript the record lists), refuses an id or agent the record does not hold, and reads no path from the request. A failure there would let a request read a file outside the sessions' folders. The transcript flicker gets no entry, since no entry covers a view and its failure is a redraw; the diagnosis's harness is the brief's check and is not kept.
- Not chosen: no entry for the route, which is the lazy option and leaves a read of any path unguarded; an entry for the Transcript view, against `agents/guarded.md:3`.

Where it applies: D77, cases 1, 7 and 17. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z889 (2026-10-14, D77's brief, the orchestrator, automode): what VS Code's layout toggles and Go Back act on in oculus

- Chosen: Toggle Primary Side Bar, Toggle Panel and Toggle Secondary Side Bar show and hide the docked floats at the left, bottom and right, which are window-wide areas over every page as VS Code's are; Go Back and Go Forward (VS Code's chords, from its `NavigateBackwardsAction` and `NavigateForwardAction`: on macOS Ctrl+Minus and Ctrl+Shift+Minus, elsewhere Ctrl+Alt+Minus and Ctrl+Shift+Minus) walk a history kept per window in memory, a step being an active editor change, a cursor move of more than 10 lines, or a jump to a definition, a search hit or a problem.
- Not chosen: toggles over a page's own split panes, which are the page's layout and have no VS Code counterpart; this was the lazy option. A history kept across reloads, which VS Code does not keep.

Where it applies: D77, part 6 and decisions 1 and 2. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z887 (2026-10-14, D73's review, the orchestrator, automode): whether two papers with no title are the same paper

- Chosen: two titles that hold no letter or digit are never the same paper, for Literature and for Lit Watch alike: an absent title says nothing about which paper an entry is, so two such entries are told apart by their DOI or address alone.
- Not chosen: the literal rule of the brief's decision 3, under which two empty titles are equal and Lit Watch refuses a second untitled paper with a different address. No option was the lazy one.

Where it applies: D73, decision 3 and item 4; the report states the before and after for Lit Watch. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z886 (2026-10-14, D73's review, the orchestrator, automode): what an option row holding a key besides `key` and `label` does

- Chosen: the extra key is a finding that names it and its row, and the row stays an option with its key and label, so one stray key never turns every entry that uses the word into a finding.
- Not chosen: dropping the whole row (the builder's version), which cascades into a "not one of" finding on every entry using the word; ignoring the key silently, which hides a typo. The lazy option was keeping the builder's version.

Where it applies: D73, item 11. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z885 (2026-10-14, D73's review, the orchestrator, automode): whether a Literature entry needs a title

- Chosen: `title` is not required in the Literature schema (the Doc text file and the demo's copy): an entry saved from an address no source knows is a real saved paper keyed by its address, and the reader adds the title on its page when they have it.
- Not chosen: keeping `title` required, which puts a finding on every address-only save; Add asking a title, which makes the one-value box of item 5 a form; the address written as the title, which puts a false title in the file. No option was the lazy one.

Where it applies: D73, items 1 and 5, case 9. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z884 (2026-10-14, D73's review, the orchestrator, automode): which hub the Literature view's Add writes to when more than one hub names `literature`

- Chosen: the Literature view's Add asks the hub in its box, as every collection's Add does under Axel's ruling on open item 100, listing only the hubs whose `collections:` name `literature`, the primary chosen first; with one such hub it asks nothing and writes to that hub, primary or not. Save to Literature on a card writes to the primary, else the first hub naming `literature`, as item 21 says.
- Not chosen: Add always writing to the primary (the builder's version), which leaves case 34 unmet and ignores open item 100 for one collection. The lazy option was keeping the builder's version.

Where it applies: D73, item 21 and case 34; the same rule closes the one-hub case of the review's Behaviour 1 for every collection. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z883 (2026-10-14, D73's brief check, the orchestrator, automode): what the Incoming page pins once the Literature search is renamed

- Chosen: the Incoming page pins `literature-search` where `literature` was and the new Literature view after it, so the saved papers sit beside the search that fills them, as the step line puts the view beside Literature search and Lit Watch.
- Not chosen: pinning only the search, which leaves the new view reachable from the catalogue alone; pinning only the new view, which takes the search off its page. The lazy option was pinning only the search.

Where it applies: D73, item 2. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z882 (2026-10-14, D73's brief check, the orchestrator, automode): whether a project card's tree shows hidden and ignored files

- Chosen: a project card's tree keeps hidden and ignored files out, as today; Axel's ruling names the Files view, and a card offers no menu to hide `.git`, `node_modules` and build folders again.
- Not chosen: the card trees following the Files default, which fills every card with `.git` and `node_modules` and no way to hide them; a menu added to each card, which the ruling did not ask for. No option was the lazy one.

Where it applies: D73, item 9. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z881 (2026-10-14, D73's brief check, the orchestrator, automode): the apps' per-hub vocabulary once the config keys go

- Chosen: the `config` payload's `hubs.lists` keeps its shape (`domains`, `venue_themes`, `data_themes` per hub), built from each hub's domains registry and its `themes` options, so an app reads the same keys while the hub files hold the words.
- Not chosen: removing `hubs.lists`, which breaks every app that reads it and leaves the theme labels out of the apps' reach; a new shape, which apps would have to learn for no gain. No option was the lazy one.

Where it applies: D73, item 12. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z880 (2026-10-14, Axel's ruling on open item 99, the orchestrator, automode): the folder the demo hub moves to

- Chosen: `tests/fixtures/hubs/demo/`, inside the folder that already holds the hub fixtures' helpers (`real-hub.ts`, `workspace.ts`, `deposit-world.ts`), keeping the name every comment and the README use.
- Not chosen: `tests/fixtures/hub/`, the name first offered, which would sit beside `tests/fixtures/hubs/` and read as a second home for the same thing; a new name such as `sample`, which every comment would then have to learn. No option was the lazy one.

Where it applies: D73, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z879 (2026-10-13, D76's preparation, the orchestrator, automode): the names and folders of pasted images, of a missing note a link makes, and of the head's New Note, in D76

- Chosen: a pasted image is named `Pasted image <yyyymmddhhmmss>.<ext>` (Obsidian's name), a dropped file keeps its own name, both into `attachments/` at the top of the hub's notes folder with ` 1`, ` 2` on a taken name; a press on a link to a missing note makes it at the top of the linking note's hub's notes folder, or in the folder its `[[folder/name]]` names; the Notes section head's New Note writes into the primary hub, or the first hub of the workspace when none is primary, as the Memories wall adds to the primary hub.
- Not chosen: a random or hashed file name, which the reader cannot recognise; an attachments folder beside each note, which scatters images over the tree; refusing `[[folder/name]]` for a missing note, which makes a link the reader typed unusable; asking for a hub at every head New Note, which adds a question to the commonest act. No option was the lazy one.

Where it applies: D76, in its brief (decisions 10 and 11). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z878 (2026-10-13, D76's preparation, the orchestrator, automode): how a `[[link]]` resolves to a note, in D76

- Chosen: a `[[link]]` resolves within its own hub's notes only, by name without letter case, `[[folder/name]]` naming a note whose name two folders share, the shortest path first and then the first in path order (Obsidian's rule); a move keeps bare links while the name stays unique in the hub and rewrites them to `[[folder/name]]` when the move makes it shared.
- Not chosen: resolving across every hub, which lets a link reach a note of another hub and makes a rename rewrite notes of hubs it does not belong to; a match with letter case, which on this disk (APFS, case-insensitive) cannot tell two files apart anyway; always writing the full path into a link, which makes every link long and breaks Obsidian's own reading of a vault. Resolving across hubs is the lazy option: it needs no hub in the resolver.

Where it applies: D76, in its brief (decision 7). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z877 (2026-10-13, D76's preparation, the orchestrator, automode): where the Notes Graph view is listed, in D76

- Chosen: the Notes Graph view is a listed view of the Explorer group, beside Files and Search, opened from the catalogue, the palette and a Graph control on the Notes section head, and placed on no page's arrangement, so no saved page changes.
- Not chosen: the Pillars group beside the Map, which draws a graph too but holds no file view; adding it to the Explorer page's arrangement, which changes a page Axel arranged; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z876 (2026-10-13, D76's preparation, the orchestrator, automode): a note saves itself, in D76

- Chosen: a note's source tab saves `notes.autosave_ms` (800 ms in `config/behavior.yml`) after the last edit whatever `editor.autosave` says, through the same save as the source tab's (its base, history and conflict rules), so a note keeps saving itself as it does today and as Obsidian does.
- Not chosen: notes under `editor.autosave` alone, whose default `off` would stop notes from saving themselves; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z875 (2026-10-13, D76's preparation, the orchestrator, automode): the notes keep the order the reader gives them, in D76

- Chosen: each hub's Notes group keeps the order a drag or Alt+Up and Alt+Down gives its notes, in `order.json` at the top of that hub's notes folder, now naming each note by its path inside the folder without `.md`; a subfolder's notes are ordered inside it, a drag onto a folder moves the note into it, and the folders are listed first by name as the Explorer lists them.
- Not chosen: notes sorted by name alone, as VS Code's Explorer sorts files, which removes the reader's own order that the Notes section has today; this was the lazy option.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z874 (2026-10-13, D76's preparation, the orchestrator, automode): New Note as VS Code's New File, in D76

- Chosen: New Note, on the section head and on each hub's group, opens an input row in the tree as VS Code's New File does in the Explorer; Enter makes `<name>.md` empty in that hub's `.oculus/notes/` (or the subfolder the row is in) and opens it in a source tab, Escape makes nothing, and New Folder beside it makes a subfolder the same way.
- Not chosen: Obsidian's `Untitled.md` made at once and renamed afterwards, which leaves untitled files behind; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z873 (2026-10-13, D76's preparation, the orchestrator, automode): what a note's name may hold, in D76

- Chosen: a note's name, which is its file name without `.md`, holds no `/`, `\`, `:`, `[`, `]`, `#`, `^`, `|` and no control character, does not start with `.`, is not empty after trimming and is at most 200 characters; a name that breaks this is refused with a sentence naming the character, as Obsidian refuses the characters its link syntax and the file system reserve.
- Not chosen: any name the file system takes, which lets a name hold `]]`, `#` or `|` that no `[[...]]` link can reach; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z872 (2026-10-13, D76's preparation, the orchestrator, automode): the machine value `notes` removed, in D76

- Chosen: the `notes` key of a hub's `local.yml`, which moved the primary hub's notes folder anywhere on the machine, is removed with its default row and its HELP.md lines: every note is in its own hub's `.oculus/notes/`, as ruling 92 places it, so it is inside a workspace folder, where the source tab opens it, Search reaches it and the links resolve. A machine whose `local.yml` still names `notes` shows the key as unknown, as any key the reader no longer reads, with no code carrying the old place.
- Not chosen: keeping the key for the primary hub, which puts that hub's notes outside every workspace folder whenever it is set, where no source tab, search or link reaches them; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z871 (2026-10-13, D76's preparation, the orchestrator, automode): `[[note]]` completion, definition, references and rename written in oculus, in D76

- Chosen: the `[[...]]` features of part (2) are answered by oculus's own Markdown entry (`server/machine/lsp/adapters/markdown/`, the hook through which it already answers Go to Definition on a backticked path), merged with VS Code's Markdown language server's answers, which know no wiki links (`vscode-markdown-languageserver` 0.5.0: no `wiki` in `dist/node/workerMain.js`).
- Not chosen: Marksman (MIT, release 2026-02-08), a language server that knows wiki links, which is a binary outside the lockfile and not on this machine (`which marksman` exits 1) and would answer every completion and link of a Markdown file a second time beside the server oculus runs; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z870 (2026-10-13, D76's preparation, the orchestrator, automode): math in the Markdown preview through `marked-katex-extension`, in D76

- Chosen: the Markdown preview of part (9) renders `$...$` and `$$...$$` with `marked-katex-extension` 5.1.13 (MIT, maintained by tonybrix of the marked project, released 2026-09-16; its peers `marked >=4 <19` and `katex >=0.16 <0.19` hold for oculus's marked 18.0.12 and katex 0.18.7, `npm view marked-katex-extension`), a new direct dependency, the extension the marked project publishes for the renderer oculus uses, as VS Code's preview uses `@vscode/markdown-it-katex` for its own renderer.
- Not chosen: a math tokenizer for marked written by hand around the KaTeX oculus already carries, which is code a maintained extension of the same renderer already is; no option was the lazy one.

Where it applies: D76, in its brief. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z869 (2026-10-13, D74's report, the orchestrator, automode): the Apps group gets the chord `a`, in D74

- Chosen: the Apps group of the Views catalogue gets its own key letter, `a`, as every other group has one: the Apps view opens with `a` then `1`, and the app views with `a` then `2` on. The check that every group has a letter of its own stays as it is.
- Not chosen: changing the check so a group may have no letter, which the builder recommended and is the lazy option, since it loosens a check that guards the keys; keeping the app views under `v`, which that check does not allow.

Where it applies: D74, in its repair round. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z868 (2026-10-13, D73's preparation, the orchestrator, automode): the Literature search view's id becomes `literature-search`, in D73

- Chosen: the Literature search view's id becomes `literature-search` (its words `views.literature_search`), so the collection of saved papers keeps the key `literature` that open item 76 named; the key was taken, since a collection's key is its view's id and `literature` is the Literature search's. A Literature search tab saved under the old id opens the Literature view after the update.
- Not chosen: another key for the collection, such as `papers`, which changes the key you agreed to and is the lazy option; a special case giving one collection's view an id other than its key.

Where it applies: D73. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z867 (2026-10-13, D72's landing, the orchestrator, automode): the card on a lead's and a Lit Watch paper's page, in D74

- Chosen: part 12 of D74: the page of a lead and of a Lit Watch paper shows the entry's card above its editor with every control the card has in its view; `LeadCard.svelte` and `RadarCard.svelte` move into `src/lib/views/shared/` so the page may draw them. D72 landed with this part of its item 1 unmet.
- Not chosen: the move at D72's landing, unreviewed; no change, the lazy option.

Where it applies: D74. Booked in `plan.md` Rulings, D74's line and brief, and the closed log of `orchestrator-history.md`.

## Z866 (2026-10-13, D72's landing, the orchestrator, automode): entry pages right after a write, in D74

- Chosen: part 11 of D74: after Save the editors and the tab title show the saved values at once; a page opened by Add, `:task-add` or its notice's Open shows the new entry from the first frame; an undo's History row says what the undo did.
- Not chosen: the page's gone sentence alone at D72's landing, the two older defects left; no change, the lazy option.

Where it applies: D74. Booked in `plan.md` Rulings, D74's line and brief, and the closed log of `orchestrator-history.md`.

## Z865 (2026-10-13, D72's landing, the orchestrator, automode): the refusal words of the server's edit layer from the catalog, in D74

- Chosen: part 10 of D74: every refusal reason the server's edit layer answers (140 English sentences in 11 files of `src/lib/server/edit`, the 28 of D72's `merge.ts` among them) becomes a line of `config/text/server.yml` read through `words`, as the career write's are.
- Not chosen: `merge.ts`'s sentences alone at D72's landing, which leaves the entry editor showing English literals from every function beside it; no change, the lazy option.

Where it applies: D74. Booked in `plan.md` Rulings, D74's line and brief, and the closed log of `orchestrator-history.md`.

## Z864 (2026-10-13, D74's preparation, the orchestrator, automode): each hub's vocabulary on the `config` payload

- Chosen: a field of the `config` payload, keyed by hub, holding each hub's `domains`, `venue_themes` and `data_themes` from its own layer over the engine's defaults; listed in `docs/apps.md`, since the channel is open to apps
- Not chosen: (b) a channel of its own; (c) the lists on each record; (d) the primary's lists alone, the lazy option.

Where it applies: D74. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z863 (2026-10-13, D74's preparation, the orchestrator, automode): a `changes` channel announces each append of the change log

- Chosen: a new hub channel `changes` with the payload `{ at: string }`, published by `logChanges` after the lines are on disk; the History store reads the newest page again when it hears one; the channel stays closed to apps
- Not chosen: (b) polling GET /api/changes while History is open (reads on a timer, still misses a write between reads); (c) carrying the log on an existing channel; (d) no announcement, the lazy option.

Where it applies: D74. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z862 (2026-10-13, D74's preparation, the orchestrator, automode): `unconfigured` for the HPC state with no cluster, and `top` in the git state

- Chosen: a fifth `HpcStatus` value `unconfigured` (first written `none`, changed at D74's brief check to the word the `inbox` and `connect` channels use for the same state) for a hub that names no cluster, with the sentence as `hint`, no poll and no retry; a `GitState` field `top`, the real path `git rev-parse --show-toplevel` names, by which the page shows each repository once; both listed in `docs/apps.md`, since the `hpc` and `git` channels are open to apps.
- Not chosen: (b) `unreachable` with a flag (keeps the error word); (c) the top folder derived from the `worktrees` list (not git's own answer); (d) neither, the lazy option.

Where it applies: D74. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z848 (2026-10-12, D64's preparation, the orchestrator, automode): source control, decorations and the tools' menus

- Chosen: every `scm/*`, `debug/*` and `terminal/*` menu id VS Code's contribution-points page lists is built (`terminal/title/context` in place of `terminal/title`, `scm/repository` among them) and an id the page does not list dropped with a finding; the input box last write wins; git's quick diff mark drawn and an app's offered beside it; several decoration providers joined (badges after git's letter, two characters in all, tooltips joined, git's colour first), a longer badge dropped with an output line, changes merged per frame and not counted under `messages_per_min`; a root app's contributions acting in its own root only.
- Not chosen: (b) the menus D63's brief named only, which leaves VS Code's ids unmet; (c) one decoration provider per file, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z847 (2026-10-12, D64's preparation, the orchestrator, automode): how an app's terminals survive and are shared

- Chosen: the tmux option `@oculus-app <view id>` ties a tmux terminal to its app across a server restart; a stream terminal keeps its last 1 MiB for a page that reloads; input from every page that shows it and the smallest size; a tab close calling `close()`; the Disable, Remove and Revoke questions naming the sessions, tasks and terminals they end.
- Not chosen: (b) the app named in the tmux session's name, which collides with the name rule `oculus-<id>-<kind>`; (c) none of it, the lazy option, which loses the app's terminals at a restart.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z846 (2026-10-12, D64's preparation, the orchestrator, automode): where a user writes a task of an app's type

- Chosen: `.oculus/commands.yml` entries may carry `type: <task type>` with the definition's properties, resolved by the app's `resolveTask`, and `problemMatcher: $<name>`; a label held twice shown with the app's title; matcher lines bounded at 10,000 characters and files outside the repository dropped; a rerun with the host stopped starting the host.
- Not chosen: (b) a new file `.oculus/tasks.yml`, a second place for what `commands.yml` already holds; (c) no user-written app tasks, the lazy option, which leaves `resolveTask` without a caller.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z845 (2026-10-12, D64's preparation, the orchestrator, automode): how the debug client runs an app's adapter

- Chosen: no launch approval for an app adapter and Stop's confirmation kept; placeholders substituted in every string, then `resolveDebugConfigurationWithSubstitutedVariables`; `configurationSnippets` and `provideDebugConfigurations` offered in Add Configuration; a debugger with `program` and no `host` started by a runner with no host file, `runtime: node` being oculus's Node; an entry of an unknown type left out with a finding; `startDebugging` during a session resolving `false`.
- Not chosen: (b) every app adapter launch asks for approval, which asks again what approving the app already granted; (c) the extra debug points left unbuilt, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z844 (2026-10-12, D64's preparation, the orchestrator, automode): the workspace API an app calls

- Chosen: VS Code's `Uri` and value classes, `workspaceFolders`, `workspace.fs`, `createFileSystemWatcher`, `findFiles`, `applyEdit` through the language server edit's write, `saveAll` and `registerTextDocumentContentProvider`, scoped to the app's workspace folders, private folders refused.
- Not chosen: (b) Node's own `fs` in the host only, the lazy option, which leaves ported extensions without the API they call and edits that bypass History.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z843 (2026-10-12, D64's preparation, the orchestrator, automode): several servers for one language

- Chosen: every matching server gets the document; answers joined as VS Code's client joins them, oculus's own first and apps in the Views list's order, a joined request bounded at 2 s with the rest cancelled; diagnostics kept per server; the status item lists each server and Restart and Show Output ask which; a server that exits on its own restarted at most four times in three minutes; capabilities learned from `initialize` and sent to the page.
- Not chosen: (b) one server per language, the app's replacing oculus's, which takes away oculus's own answers; (c) the first server only, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z842 (2026-10-12, D64's preparation, the orchestrator, automode): an app's languages beside oculus's

- Chosen: the user's `languages:` of `config/sources.yml` first, then the shipped rules, then the apps' in the Views list's order; an app may add extensions to an existing language as VS Code merges them; an extension two apps claim goes to the first with `language_taken`; a grammar for a shipped `scopeName` dropped with a finding; `filenamePatterns` by picomatch and `firstLine` read on the page; and `snippets`, `semanticTokenTypes`, `semanticTokenModifiers`, `semanticTokenScopes`, `jsonValidation` and `configurationDefaults` built, so the inventory row "language features" is met.
- Not chosen: (b) an app may only add new ids, which departs from VS Code and breaks ported extensions that extend Markdown or JSON; (c) the extra language points left refused, the lazy option, which leaves the inventory row unmet.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z841 (2026-10-12, D64's preparation, the orchestrator, automode): how a stream travels

- Chosen: a stream rides the host's one JSON-RPC connection on the four `oculus/stream/*` rows, bytes as base64 and server or adapter messages as objects, never raw on file descriptor 1, with credit flow control (1 MiB or 256 messages a window), a server's stderr carried as output lines, ids per host, a duplicate open refused and bad data closing only that stream.
- Not chosen: (b) a second pipe per stream, which needs a file descriptor per stream and a framing of its own; (c) no flow control, the lazy option, which lets a fast host fill the server's memory.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z840 (2026-10-12, D64's preparation, the orchestrator, automode): the relay's split

- Chosen: `relay.ts` and `relay-options.ts` move into a new subfolder `lsp/relay/` and the relay is split there by responsibility, `#prepare` and `#heldOf` back as named helpers, the tests that import it changing only their import paths and the Code lines of G1, G36 and G63 rewritten at landing.
- Not chosen: (b) the split inside `lsp/`, which takes the folder past 10 items and breaks the folder rule; (c) no split, the lazy option, which leaves Step 0 undone.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z839 (2026-10-12, D64's preparation, the orchestrator, automode): source control providers and file decorations

- Chosen: `vscode.scm` drawn as a section of the Repositories view with its input box, groups, menus, status bar commands and quick diff, and `registerFileDecorationProvider` drawn on Files rows after git's letter, git's colour first.
- Not chosen: (b) source control drawn in a view of the app's own, the lazy option, which leaves the Repositories view git's alone.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z838 (2026-10-12, D64's preparation, the orchestrator, automode): terminals of apps

- Chosen: `window.createTerminal` with shell options as a tmux terminal of the kind `app`, and with a `Pseudoterminal` as a stream terminal in the same grid; a host stop ends the stream terminals and leaves the tmux ones running, a disable ends both.
- Not chosen: (b) tmux terminals only, which leaves `CustomExecution` and pseudoterminals out, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z837 (2026-10-12, D64's preparation, the orchestrator, automode): tasks of apps and their approval

- Chosen: `contributes.taskDefinitions`, `problemMatchers` and `problemPatterns` and `vscode.tasks`, an app's tasks listed as project commands of the repository and run in a terminal that names the app, without the per-text approval, since the approved host can already run any process.
- Not chosen: (b) the per-text approval asked for each app task, a question that protects nothing; (c) tasks only through `commands.yml`, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z836 (2026-10-12, D64's preparation, the orchestrator, automode): debug adapters of apps

- Chosen: `contributes.debuggers` and `breakpoints`, the descriptor factory and configuration provider of `vscode.debug`, the adapter run by the host over a stream; `launch.yml` entries gain `type` and `request` with every other key passed to the adapter; the debug client follows the adapter's capabilities, one session at a time as today.
- Not chosen: (b) the same with several sessions at once, a second redesign of the debug client no row of the inventory asks for; (c) app adapters with the controls of `rite_dap` alone, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z835 (2026-10-12, D64's preparation, the orchestrator, automode): language features beside language servers

- Chosen: VS Code's `languages.register*Provider` calls and `createDiagnosticCollection`, served inside the host as one language server over a stream, so the relay carries them as any server.
- Not chosen: (b) language servers only, which makes every app that ports a VS Code extension's providers rewrite them as a server, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z834 (2026-10-12, D64's preparation, the orchestrator, automode): the API of an app's language server

- Chosen: `oculus.languages.registerLanguageServer(id, options)` with the arguments of `vscode-languageclient`'s `LanguageClient` (document selector, an executable or streams, initialization options, the settings sections), served by the relay as an entry of `servers.ts` is, one server per root, over an `oculus/stream`; several servers of one language joined as VS Code's client joins providers, oculus's own first.
- Not chosen: (b) a manifest key naming a program oculus starts itself, which runs app code outside the approved host and gives no in-host server; (c) one server per language, an app refused a language oculus serves, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z833 (2026-10-12, D64's preparation, the orchestrator, automode): grammars and languages an app declares

- Chosen: VS Code's `contributes.languages` and `contributes.grammars`, the grammars loaded through the shiki highlighter oculus already ships, so an app's language is coloured as a shipped one.
- Not chosen: (b) languages without grammars, coloured only by a server's semantic tokens, which leaves most languages uncoloured; (c) no new languages, the lazy option.

Where it applies: D64. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z832 (2026-10-12, D68's review, the orchestrator, automode): the wire shapes the step added beyond Z831

- Chosen: the shapes kept as built and reported by the builder: the workspaces answer's `home`, per-folder `dir`, `real`, `folds` and `engine`; the docs route's `?path=&hub=` and the doc tab id `<hub>:<path>`; `apps.json` keyed by the workspace file's path or `unsaved`; `/api/wallpaper` `?list` and `?image=`; memories addressed `<hub>/<name>`; the options section "Folders"; a refusal `reason` on `/api/write`; the read-only `/api/oculus-config` route; `select-workspace` taking `path`; seven refusal words. `docs/apps.md` names each one an app reads.
- Not chosen: (b) each reshaped now, a second design pass over internal server-to-page shapes no person edits; (c) left unnamed, the lazy option.

Where it applies: D68. Booked in `plan.md` Rulings, the round-1 brief and the closed log of `orchestrator-history.md`.

## Z831 (2026-10-12, D68's brief check, the orchestrator, automode): the wire formats the change adds

- Chosen: `~/.oculus/workspace.json` as `{ open, recent, unsaved: { folders, primary } }`; the workspaces answer `{ open, folders, primary, recent, available }` with `hub` and `missing` flags; a write body with no `root` means the primary and is refused with none; a record's `root` is its hub's name, absent for the primary's; images served as `<hub name>/<file name>`; each memory carries `hub`.
- Not chosen: (b) left to the builder, the lazy option, which leaves a public shape apps read (`docs/apps.md`) unnamed.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z830 (2026-10-12, D68's brief check, the orchestrator, automode): the workspace's user-visible details

- Chosen: VS Code's: the wallpaper picker under the wallpaper rows as a thumbnail grid grouped by hub with Random and None tiles, through a new `ui/` primitive; the recent list keeps 10, a gone file drawn as missing and taken off when chosen; the unsaved workspace named "Untitled (Workspace)"; a workspace name two hubs share shown with its hub and taken by the palette as `<hub>/<name>`; apps closed from oculus's `config/` alone, today's scope (DESIGN.md:410).
- Not chosen: (b) each left to the builder, the lazy option.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z829 (2026-10-12, D68's brief check, the orchestrator, automode): a switch to a workspace whose primary sets another port or other state paths

- Chosen: the port and the state paths are read at start only; a switch that would change them keeps the running values and gives a finding naming the key and that a restart takes it.
- Not chosen: (b) the state paths followed on a switch, which moves the change log and the approvals mid-process and loses undo; (c) the server restarted by a switch, which drops every terminal and running session.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z828 (2026-10-12, D68's brief check, the orchestrator, automode): what each use of `local.hub` becomes

- Chosen: by what the use spans: the primary's folder for what is one per oculus (bookmarks, notes, schedules, machine apps, the portfolio chat, the terminal's default folder, the hub settings layer), with no primary empty sections whose adds say why, the portfolio chat refused, the terminal in the home folder; the project's own hub by its record's name for deposit, LaTeX, HPC, sessions, decks and project files; every workspace folder for search, git and the roots.
- Not chosen: (b) every use takes the first hub of the workspace, which gives a meaning to folder order that nothing names and sends a project's deposit to another hub's folder; (c) leaving the uses for the builder, the lazy option.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z827 (2026-10-12, D68's brief check, the orchestrator, automode): how the Settings view reads oculus's own config once the `engine` root goes

- Chosen: a read-only route over oculus's `config/` alone gives the view the files' text and the listings of `catalogs/`, `schemas/` and `text/`, as the docs route serves oculus's documents, and the open in the editor goes through a workspace folder that holds the files.
- Not chosen: (b) the Catalogs, Schemas and Texts groups and the file statuses dropped, which removes a feature; (c) the `engine` root kept for the view, which Axel's ruling removed.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z826 (2026-10-12, D69's brief check, the orchestrator, automode): the status bar's keyboard order and the items that left the row

- Chosen: the right group's markup reversed as VS Code's is, so Tab walks it right to left as in VS Code, and an item that left the row is no tab stop and hidden from screen readers until it comes back.
- Not chosen: (b) wrapped items left focusable, the lazy option, which focuses an item nobody can see.

Where it applies: D69. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z825 (2026-10-12, D69's brief check, the orchestrator, automode): where Monaco's widgets are drawn

- Chosen: one node on the document body, through `fixedOverflowWidgets`, `overflowWidgetsDomNode` and a layout-service override at every create, so the right-click menu, the hover and the suggest list are whole and above every float, as oculus's own menus are drawn through `Portal` (DESIGN.md:246).
- Not chosen: (b) the blur moved off every editor ancestor onto a pseudo-element, which leaves the hover and the suggest list cut by `overflow` in every theme and the menu under any float over it; (c) Monaco's options alone, the lazy option, which leaves the menu cut under the wallpaper.

Where it applies: D69. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z824 (2026-10-12, D68's preparation, the orchestrator, automode): the memories and wallpaper keys

- Chosen: `memories_dir` and `wallpaper_dir` in each hub's `sources.yml`, named as `linkedin_dir` and `new_project_dir` are; the choice `wallpaper.image` in the primary's appearance layer as `<hub>/<file>`, `random` or empty; thumbnails drawn small in the browser from the image route.
- Not chosen: (b) `memories: { dir }` and `wallpaper: { dir }` maps in `sources.yml`, a second shape for a folder key in that file; (c) server-side thumbnails through `sharp`, a native dependency for thirteen images.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z823 (2026-10-12, D68's preparation, the orchestrator, automode): what is one per oculus

- Chosen: bookmarks, notes, schedules and apps are the primary's; every `local.yml` key other than `accounts`, `calendars` and `mail` is read from the primary's file only and a finding in another hub's; with no primary they take their defaults and the adds say why.
- Not chosen: (b) bookmarks and apps joined over every hub, which needs a rule for where each new one is written and for apps repeated across hubs; the lazy option is leaving them on the old hub path.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z822 (2026-10-12, D68's preparation, the orchestrator, automode): where the open workspace is kept, and Save Workspace As

- Chosen: `~/.oculus/workspace.json` holds the open file's path, the recent list and an unsaved workspace's folders, written by oculus alone; with none, an empty unsaved workspace (VS Code's empty Explorer); Save Workspace As writes `.oculus/workspaces/<name>.yml` into the primary, else the first hub, refused with no hub or over an existing file.
- Not chosen: (b) keep the default root `~/workspace`, a hidden folder the ruling ends; (c) no unsaved workspace, which leaves a machine with no hub unable to add its first folder.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z821 (2026-10-12, D68's preparation, the orchestrator, automode): ids and served names once `hub` goes

- Chosen: the primary's files are served under its folder name and its records keep bare ids; every other hub's records, and every hub's when there is no primary, carry `<name>:`; a saved page naming `hub:` or `engine:` shows that view as unknown (no migration code).
- Not chosen: (b) every hub prefixed always, which renames every id of Axel's portfolio; (c) the first listed hub bare, which makes the folder order change ids.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z820 (2026-10-12, D68's preparation, the orchestrator, automode): the workspace file's shape

- Chosen: the list key is `folders`, VS Code's, each `{ name, path }`, with `primary: <name>` at the top level.
- Not chosen: (b) `roots:` with `key` and `dir`, today's words, which Axel's ruling replaced by `name` and `path`; (c) a `primary: true` flag on a folder, which lets two folders claim it.

Where it applies: D68. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z819 (2026-10-12, D63's landing, the orchestrator, automode): a step for two clipping defects

- Chosen: one new step D69, after D63 and beside D68, before Q72: the source and diff editors' right-click menu and pop-up widgets drawn whole over the page, never cut at the pane's edge; a crowded status bar never cuts an item mid-word, the items that give way following VS Code's status bar as read from its source in D69's /spec.
- Not chosen: folding them into D64, which touches neither the editor's widgets nor the status bar's layout; a note in D63's landing report and no step, the lazy option.

Where it applies: D69. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z817 (2026-10-11, step D67, the orchestrator, automode): D67's landing order

- D67's code adds no reach for any app (it lets a bookmark name a root's top); only the root `oculus-state` over `~/.oculus` needs D63's closure of the private folders, since on main a machine app whose `files:` lists a served root reads any file under it (`server/machine/apps/reach/fs.ts` `serveFs`, `reach/open.ts` `locate`, neither consults `privateFolders`). Options: (a) D67 lands when its review is closed, whatever D63's state, and the root and the bookmark are added at D63's landing (or at D67's if D63 is on main by then), with the look of the real entry taken there; (b) D67 waits for D63, which holds a finished step back on a data change it does not contain; the lazy option is (b), since it needs no change to the plan. Taken: (a).

Where it applies: D67 and D63's landings. Booked in `plan.md` Rulings.

## Z816 (2026-10-11, step D67, the orchestrator, automode): how a bookmark of a root's top is stored

- The writer writes no line for an empty field, so a bookmark added with `path: ''` is stored with no `path` line. Options: (a) an entry with a `root` and no `path` names that root's top, the readers taking a missing path as the empty text, the writer unchanged; (b) `path: ""` written explicitly, which changes the renderer every collection write uses; the lazy option is to leave the root's star unwritable. Taken: (a).

Where it applies: D67. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z815 (2026-10-11, step D63, the orchestrator, automode): the machine's state placed outside `~/.oculus`

- `local.yml` may place the machine's state files and folders outside `~/.oculus` (`sessions_cache`, `sessions_overrides`, `workspaces`, `bookmarks`, `notes`, `changes`, `history`, `approvals`, `schedules`, `schedule_record`, `accounts`, `calendar_dir`, `apps_dir`, `mail_dir`), and `privateFolders` names only `~/.oculus` and each hub's `secrets`. Options: (a) every path those keys name is closed to apps as the private folders are, the set one function of the server's apps folder, `privateFolders` unchanged; (b) `privateFolders` itself widened, which changes what the library rules and the language servers withhold, outside this step; the lazy option is to state the limit and close only `~/.oculus`. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z814 (2026-10-11, step D63, the orchestrator, automode): the saved names of app themes, and a theme that is gone

- A view id starts with `app:` and may hold a `/` (a root key may), so `app:<view id>/<label>` has no single reading. Options: (a) the saved name `<view id>/<label>` and `file_icons: <view id>/<id>`, the label and the id percent-encoded and read by splitting at the last `/`; a colour theme that is gone (its app unapproved, disabled, removed or changed, or its root key not served by this workspace) falls back to the default with a notice on that page, since the colour theme is chosen per browser and the server does not know it; `file_icons`, a key of the configuration, falls back to Seti with a finding keyed `config/appearance.yml`; a page that loads before the `apps` payload draws the default and says nothing until the payload arrives; the find page and the presenter's pages draw an app theme as the workbench does; (b) a server finding for the colour theme, which the server cannot know; (c) the default drawn silently, the reader left to guess why the theme changed; the lazy option is (c). Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z813 (2026-10-11, step D63, the orchestrator, automode): the reader's words for file icons and keybindings

- "Icons" already names the Settings row of a terminal theme's icons and the Icons view, and the key sheet and HELP.md call a keybinding a key. Options: (a) VS Code's name File Icon Theme for the choice, with the colon command `:file-icons` and the Settings row File Icon Theme, and "key" for a keybinding wherever the reader reads it (the approval panel, HELP.md, the key sheet), the manifest point keeping VS Code's name `keybindings`; (b) `:icons` and "keybindings", one word for two things and two words for one; the lazy option is (b). Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z812 (2026-10-11, step D63, the orchestrator, automode): where app settings are written and read

- Z800 writes app settings to the hub layer's `behavior.yml` under `app_settings:`, but `HUB_LIST` lets that layer set only `slurm.resource` and `data_domains`, the config-key writer writes only catalog keys and splits a key at its dots, and the editor's schema refuses an undeclared top-level key. Options: (a) a write kind `app-setting` `{ key, value }` that writes `app_settings` with each setting's whole key as one map key, creating the file when the hub has none, closed to apps; `HUB_LIST` gains `app_settings`; the schema gains it as a map of scalars and lists of strings; the apps watcher judges each value against its declaration, a value outside its type, `enum` or bounds or a key no approved app declares being a finding keyed `config/behavior.yml`; (b) app settings as options-catalog entries generated per app, which writes the shipped catalog from a reader's apps; (c) app settings in a file of their own, which Z800 did not choose; the lazy option is to leave item 12 as written, unbuildable. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z811 (2026-10-11, step D63, the orchestrator, automode): `getConfiguration` synchronous

- VS Code's `getConfiguration(section).get(key)` answers at once. Options: (a) the host holds its app's resolved values, sent when it starts and with each change, so `get` answers at once as in VS Code, and a frame's `oculus.settings.get(key)` is a promise like every frame method; (b) `get` a promise over `oculus/settings/get`, which breaks every ported extension that reads a setting synchronously; the lazy option is (b). Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z810 (2026-10-11, step D63, the orchestrator, automode): the reach of a custom editor

- Item 11 read a custom editor's file under the checks of `fs.readFile`, which a machine app passes only for folders its `files:` names, while Z803's entry said the scope of `open({ file })`. Options: (a) the file the reader opened, under the checks `open({ file })` applies (closed paths and the private folders answer `closed`), for a machine app whatever its `files:`, a root app in its own root; the save writes bytes, text or binary, through a bytes write beside the source save with its `changed` hash, its local-history copy and its refusals; a save while a source tab of the file holds unsaved text is refused `refused:unsaved`; Disable, Remove and Revoke ask through Confirm while a custom editor of the app is dirty, and an approval ended by a change of the app's files posts a notice naming each file whose unsaved changes were lost; (b) the `fs.readFile` checks, so a machine app's editor opens nothing outside its `files:` though the reader chose the file; (c) text files alone through the source save, which leaves a binary editor (an image or a hex editor) unable to save; the lazy option is (c). Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z809 (2026-10-11, step D63, the orchestrator, automode): what goes when a host stops, and where a host's page work lands

- Options: (a) when an app becomes unapproved, disabled, removed or changed, or its host stops, its host's open requests are withdrawn on every page (the host's promise settling `undefined`), its handlers, status items, tree views (drawing the line that the program stopped) and panels go, and its context keys go; a host's panel and a host's run of a command only a frame registered are taken by the page that has the focus, as Z808's commands are; a host's panel is not restored with a page's layout and closes, `onDidDispose` firing, when its page reloads or closes; (b) panels kept open after their host stops, drawing an entry no program answers; (c) a host's panel opened on every page, which draws one panel many times; the lazy option is to leave these states unstated for the builder. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z808 (2026-10-11, step D63, the orchestrator, automode): oculus's own commands run by an app

- Z791 lets an app run oculus's palette colon commands as `oculus.<name>`, and the theme is per browser, so a host's call has no page of its own. Options: (a) an app runs only the colon commands that change what a page shows (`theme`, `file-icons`, `crt`, `tab`, `goto`); the others answer `closed`, since they write configuration (`language`, `interpreter`, `compile-database`, `eslint-config`), start agents (`update`), write the workspaces file (`workspace`, `workspace-save`) or open the system's folder panel (`folder`), which no approval names; a host's call is a request of `app-shell` taken by the page that has the focus, else by the first page that gains it; a frame's call runs on its own page; (b) every colon command, which lets an app start agents and write configuration unasked; (c) no colon command from an app, which drops what Z791 gave for no gain; the lazy option is (b) as Z791 reads, leaving the page unnamed. Taken: (a); Z791 is amended to it.

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z807 (2026-10-11, step D63, the orchestrator, automode): two apps of one name

- Two apps may share a `name` (a machine app and a root app, or root apps of two roots), so the id prefix alone does not keep their ids apart. Options: (a) an id an app earlier in the Views catalogue's order already declares refuses the later app with a finding naming both, and two apps of one name that declare no common id are both offered; (b) every app of a repeated name refused, which refuses apps that never collide; (c) ids prefixed with the view id, which breaks VS Code's id shape for every ported manifest; the lazy option is to leave the collision unhandled, the later registration silently winning. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z806 (2026-10-11, step D67 and D63, the orchestrator, automode): the bookmark of `~/.oculus`

- Options: (a) a root `oculus-state` over `~/.oculus` in Axel's workspace beside `claude`, a bookmark that names a root's top (an empty path), and the private folders closed to every app (a `files:` entry under one refuses the app, an `oculus.fs` read under one answers `closed`), built in D63; (b) a root over the home folder with a bookmark of `.oculus`, which serves the whole home folder; (c) the root alone, the lazy option. Taken: (a).

Where it applies: D63 (the private folders closed to apps) and D67 (the bookmark). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z805 (2026-10-11, step D63, the orchestrator, automode): how a host's contributions and requests reach the page and come back

- Options: (a) a new channel `app-shell`, closed to every app like `app-hosts` and `app-messages` (`CLOSED_CHANNELS` in `data/helpers/files/apps.ts`, a manifest that lists it refused with `findings.apps.carries.app_shell`), carrying for each app with a running host what it registered (command handlers, status items, tree views with a change count per element handle, panels, context keys set by `setContext`) and the open requests of `oculus/ui` (quick pick, input box, message, progress), each with an id; the page asks and answers through `POST /api/app-host` with new actions under the write token: `run` (a command, with its arguments), `provide` (a tree's children or item, a `validateInput`), `answer` (a request's result or its cancel) and `settings`; a request shows on every page the server serves and the first answer settles it, the others withdrawing it; what a manifest declares stays on the `apps` channel's `AppRow`, which gains `contributes`; (b) the registrations inside the `app-hosts` rows, which mixes a stream of requests into a per-host state row read by the Processes view, as Z787 already declined for messages; (c) the page polling the host, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z804 (2026-10-11, step D63, the orchestrator, automode): the library that reads a `when` clause

- Options: (a) `ContextKeyExpr` of monaco-editor 0.57.0 (MIT, Microsoft, released 2026-09-24, already pinned in `package.json` and the editor oculus draws), imported as `monaco-editor/platform/contextkey/common/contextkey` through the package's `./*` export: VS Code's own parser and evaluator, so a clause means in oculus what it means in VS Code; `ContextKeyExpr.deserialize` answers `undefined` for a clause that does not parse, which the manifest reader turns into the refusal, and `evaluate` reads a context of oculus's keys; it runs in Node and in the page (probed: `editorLangId == python && !editorReadonly || view =~ /^ghost./` evaluates true over `{ editorLangId: 'python' }`, and `a && (` deserializes to `undefined`); the import names an internal path of the package, held by the exact pin; key strings (`ctrl+shift+p`, two-part chords) are read by hand with the key names of the same package's `KeyCodeUtils`; (b) `@codingame/monaco-vscode-api` 37.3.11 (MIT, CodinGame), which brings VS Code's whole service graph (49 MB unpacked, seven service-override packages) and replaces oculus's shell rather than a parser; (c) a hand-written parser, the lazy option measured against (a): more code for a grammar the editor already ships. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z802 (2026-10-11, step D63, the orchestrator, automode): colour and icon themes

- Options: (a) `themes` entries `{ label, uiTheme: vs | vs-dark | hc-black | hc-light, path }` naming a VS Code colour theme file of the app (its `include` chain inside the app), converted when the app is read by the converter's mapping moved from `utils/migrations/convert-vscode-themes.ts` into `src/lib/themes/` (the script then imports it), offered in the theme picker and `:theme` as `<label> (<app title>)` under the name `app:<view id>/<label>`, its `tokenColors` giving the code colours as the 19 VS Code themes do; `iconThemes` entries `{ id, label, path }` naming a VS Code file icon theme file (`iconDefinitions` with `iconPath` or `fontCharacter` and its `fonts`, `file`, `folder`, `folderExpanded`, `fileExtensions`, `fileNames`, `folderNames`, `languageIds`, `light`), chosen by a new `appearance.yml` key `file_icons: seti`, a choice in the Settings view and `:icons` in Cmd-K, drawn in every place a file icon is drawn, the icon files served from the app's address; a theme or icon theme of an app that becomes unapproved or disabled falls back to the default with a finding; (b) colour themes alone, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z801 (2026-10-11, step D63, the orchestrator, automode): messages, quick pick, input box and progress

- Options: (a) VS Code's `showInformationMessage`, `showWarningMessage` and `showErrorMessage(message, options, ...items)` as a notification of that tone with the items as its actions, resolving with the item pressed or undefined when the notification is cleared, `modal: true` as oculus's Confirm; `showQuickPick(items, { title, placeHolder, canPickMany, matchOnDescription, matchOnDetail })` and `showInputBox({ title, prompt, value, placeHolder, password, validateInput })` as oculus's quick input over the page (the palette's rows and field), one at a time, a second one cancelling the first as in VS Code, `validateInput` of a host asked through `oculus/provide` kind `validateInput` 150 ms after each change, a frame's input box taking no function; `withProgress({ location: Notification | Window, title, cancellable }, task)` as a notification with a progress bar, its message and Cancel, or a spinner and title in the status bar's left group, Cancel reaching the task's token; each counted under `apps.messages_per_min`; host `oculus.window.*`, frame `oculus.ui.quickPick`, `ui.inputBox`, `ui.message` and `ui.progress` as DESIGN.md names them; (b) messages only, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z800 (2026-10-11, step D63, the orchestrator, automode): settings an app declares

- Options: (a) `configuration` `{ title, properties: { '<app>.<key>': { type, default, description or markdownDescription, enum, enumDescriptions, minimum, maximum, items } } }` with `type` boolean, number, integer, string or array of strings; each is a row of the Settings view under the heading `apps`, its section the configuration's title, its control from its type (toggle, number, text, choice, list); a value is written to the hub layer's `behavior.yml` under `app_settings:` keyed by the setting's key, and a value outside its type or bounds is a finding while the reader uses the default; the host reads `oculus.workspace.getConfiguration(section).get(key)` (`oculus/settings/get`) and hears `onDidChangeConfiguration` (`oculus/event` kind `settings`), a frame `oculus.settings.get(key)` and `onSettings(keys)`; an app reads its own keys alone; (b) a machine file `~/.oculus/app-settings.json`, which the Settings view's layers do not hold; (c) the app's store, the lazy option, which the Settings view cannot show. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z799 (2026-10-11, step D63, the orchestrator, automode): custom editors

- Options: (a) `customEditors` entries `{ viewType, displayName, selector: [{ filenamePattern }], priority: default | option, entry }`; a file whose name matches a `default` editor opens in it from every opener (`tabForKind` and its six callers), a file of an apps folder staying source text; `option` adds Open With... to a Files row's menu and Reopen Editor With... to a tab's menu, each listing Text Editor and every editor that matches, in VS Code's words; the editor's frame gets `document.read()` (the file's bytes, under the checks of `fs.readFile` for the file it opened, a root app only in its own root), `document.save(bytes)` (writes that file and no other through the file save the source editor uses, refused for a closed path or a file outside a root), `document.dirty(flag)` (the tab's unsaved mark, so closing asks), and the handlers `onSave()` for Cmd+S and `onRevert()` for Revert File; (b) read-only custom editors, which leaves an editor unable to edit; (c) Open With only, no default, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z798 (2026-10-11, step D63, the orchestrator, automode): webview views and panels

- Options: (a) a view of `type: webview` is drawn as a frame of the app's file its `entry` names (an `.html` file of the app), with the bridge, its own tab state and the handler `onVisibility(visible)`; a panel is `oculus.window.createWebviewPanel(viewType, title, { entry, preserveFocus })` from the host or `oculus.createPanel(...)` from a frame, a tab of the app drawing that entry, with `title`, `reveal()`, `dispose()` and `onDidDispose`; the host reaches it through `sendToPage` with the panel's tab id; (b) VS Code's `webview.html` string set by the host, which needs inline scripts the app policy refuses and draws HTML the reader never approved; (c) no panels, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z797 (2026-10-11, step D63, the orchestrator, automode): tree views

- Options: (a) a view of `type: tree` gets its rows from the host: `oculus.window.registerTreeDataProvider(viewId, provider)` or `createTreeView(viewId, { treeDataProvider, showCollapseAll, canSelectMany })`, the provider's `getChildren(element)` and `getTreeItem(element)` answering VS Code's TreeItem (`label`, `description`, `tooltip`, `iconPath` as `$(glyph)` or a file of the app, `collapsibleState`, `command`, `contextValue`, `id`, `resourceUri` as `{ root, path }`), elements kept in the host and passed to oculus as handles, `onDidChangeTreeData` sent as `oculus/changed`; the TreeView answers `reveal`, `title`, `description`, `message`, `badge` and `onDidChangeSelection`, `onDidExpandElement`, `onDidCollapseElement`, `onDidChangeVisibility`; drawn with oculus's tree (`ui/tree`), its keys and its virtual rows; a tree view of an app with no host draws a line saying the app has no program to fill it; (b) a frame-driven tree, which a closed tab cannot fill; (c) a flat list, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z796 (2026-10-11, step D63, the orchestrator, automode): views in the side bar and panel

- Options: (a) `viewsContainers.activitybar` and `viewsContainers.panel` entries `{ id, title, icon }`, and `views` keyed by a container id or by `explorer`, each view `{ id, name, type: tree | webview, when, entry }`; each view is a view of the Views catalogue in the Apps group, under its container's title as a heading, opened as a tab and found by Cmd-K; the first opening of a view of an `activitybar` container puts it in a float docked left (the side bar), of a `panel` container in a float docked bottom (the panel), and of `explorer` in the pane that holds the Files view on the page, else beside the active pane; `onView:<id>` fires when a view is drawn; the rail gains no button, since the rail is the reader's `layout.yml`; (b) a rail button per `activitybar` container, which writes into the reader's rail; (c) catalogue tabs with no placement, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z795 (2026-10-11, step D63, the orchestrator, automode): status bar items

- Options: (a) `oculus.window.createStatusBarItem(id, alignment, priority)` in the host, and `oculus.register('statusItem', id, options)` with `oculus.changed` in a frame, each item VS Code's `{ text, tooltip, command, name, backgroundColor of warning or error, accessibilityInformation }` with `show()`, `hide()` and `dispose()`; `$(name)` in the text draws a glyph of `glyphs.yml` and an unknown name as its text; left items are drawn after `latex` and right items before `sessions`, each side by priority, higher first, then by app view id; the bar's right-click menu lists each as `<name> (<app title>)` and hides it as it hides oculus's items; a frame's items go when the app's last tab closes, a host's when the host stops; (b) one Apps item opening a list, which VS Code does not do; (c) no status items, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z794 (2026-10-11, step D63, the orchestrator, automode): menus

- Options: (a) the VS Code menu ids D63 builds: `commandPalette` (a `when` hides a command from Cmd-K), `editor/context` (the source editor's right-click), `editor/title` (the tab bar's actions of a source tab or custom editor: group `navigation` as buttons with the command's icon, the rest in its More Actions menu), `editor/title/context` (a tab's right-click), `explorer/context` (a Files row's right-click), `view/title` (an app view's title actions) and `view/item/context` (an app tree row's right-click, group `inline` as row buttons); an entry `{ command, when, group, alt }`, groups ordered as VS Code orders them (`navigation` first, then by name, `@<n>` inside a group), an app's groups after oculus's own in each menu; another menu id (`scm/*`, `debug/*`, `terminal/*`, ...) drops the entry with a finding naming it, the app offered, since D64 builds the tools' menus; (b) one Apps submenu per menu, which hides app items a level down unlike VS Code; (c) the command palette alone, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z793 (2026-10-11, step D63, the orchestrator, automode): `when` clauses and context keys

- Options: (a) VS Code's when grammar: `!`, `&&`, `||`, parentheses, `==`, `!=`, `=~` with a `/regex/flags`, `<`, `<=`, `>`, `>=`, `in` and `not in`, and a bare key as its truth; the keys oculus sets: `editorTextFocus`, `editorFocus`, `editorLangId`, `resourceExtname`, `resourceFilename`, `resourceLangId`, `resourcePath` (`<root>/<path>`), `explorerResourceIsFolder`, `view`, `viewItem`, `focusedView`, `activeCustomEditorId`, `activeWebviewPanelId`, `isMac`, `isLinux`, `isWindows`, plus each key an app sets with `executeCommand('setContext', key, value)`, whose key must start with the app's name and a dot; a key nothing set is undefined, as in VS Code; a clause that does not parse refuses the app with a finding naming it; (b) no `when`, every item always drawn, which floods menus; (c) only `!` and `&&`, the lazy option, which breaks clauses VS Code extension authors write. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z792 (2026-10-11, step D63, the orchestrator, automode): keybindings

- Options: (a) `contributes.keybindings` entries `{ command, key, mac, linux, win, when, args }` in VS Code's key syntax, a two-part chord included (`ctrl+k ctrl+c`), `mac` taking the place of `key` on macOS; oculus's own keys and the editor's come first: a binding equal to a key oculus resolves is not bound and is a finding naming both, the app still offered; two apps binding one key in one `when` give it to the app first in the Views catalogue's order, with a finding on the other; a binding is resolved after oculus's keys and before the browser, while no field or overlay holds the keyboard unless its `when` asks for `editorTextFocus`; the key sheet (`?`) lists app bindings under Apps, and Cmd-K shows a command's key as its hint; (b) app keys before oculus's, which lets an app take Cmd+S; (c) no keybindings, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z791 (2026-10-11, step D63, the orchestrator, automode): commands, and the host's and frame's API for the shell

- Options: (a) a declared command (`command`, `title`, `category`, `icon` as `$(glyph)` naming a glyph of `glyphs.yml` or a file of the app, `enablement` as a when clause) is listed in Cmd-K as `<category>: <title>` with the app's title as its hint while its app is approved and enabled; choosing it fires `onCommand:<id>` through the manager's `activate`, then runs the handler the host registered with `oculus.commands.registerCommand(id, handler)` (`oculus/register` kind `command`, run by `oculus/provide` kind `command` with the arguments), else the handler of an open tab of the app that registered it with `oculus.register('command', id)` (the frame's handler `onCommand(id, args)`), else a notice naming the command and the app; the host's new members follow VS Code's namespaces, `oculus.commands`, `oculus.window` and `oculus.workspace`, beside the members it has; `oculus.commands.executeCommand(id, ...args)` (`oculus/commands/execute`) runs a command of any approved and enabled app, `setContext` (Z793) and oculus's own palette commands as `oculus.<name>` with one text argument (`oculus.theme`, `oculus.workspace`, ...), and refuses any other id `missing`; (b) a frame-only command handler, which loses commands of apps whose tab is closed; (c) commands listed but run only by opening the app's tab, the lazy option. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z790 (2026-10-11, step D63, the orchestrator, automode): how an app declares what it adds to the shell

- Options: (a) one manifest key `contributes:`, a map holding VS Code's contribution points by their own names and shapes, written in YAML: `commands`, `keybindings`, `menus`, `viewsContainers`, `views`, `customEditors`, `configuration`, `themes` and `iconThemes`; every id an app adds (a command, a container, a view, a custom editor's `viewType`, a setting key, a context key) starts with the app's name and a dot, so two apps never take one id; `appShape` checks the map and a fault refuses the app as every manifest key does, except a menu id or a container D63 does not build, which drops that entry with a finding and leaves the app offered; what an app declares is drawn from its approval on, before its host runs, and an unapproved, disabled, removed or changed app adds nothing; the approval panel lists what the app adds, by kind and count; (b) one top-level key per kind, which an author who knows VS Code's `package.json` has to learn again; (c) registration at run time alone, the lazy option, which leaves a reader nothing to approve and makes `onCommand` and `onView` activation impossible, since nothing is listed before the host runs. Taken: (a).

Where it applies: D63. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z786 (2026-10-10, step D61, the orchestrator, automode): what New workbench in the Workbenches view opens

- Options: (a) a menu of the served roots' tops and Open Folder..., which shows the folder panel Add Folder to Workspace uses (POST /api/folders/pick): a folder inside a served root opens its workbench at that root and path, and a folder outside every served root is added to the workspace by the same act as Add Folder to Workspace and its workbench then opens, as VS Code's Open Folder opens any folder; (b) the same, refusing a folder outside every served root with a line that says to add it first, which leaves the reader to do by hand what the act already does; (c) the roots' tops only, the lazy option, which drops the step line's "New workbench from a folder". Taken: (a).

Where it applies: D61. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z785 (2026-10-10, step D60, the orchestrator, automode): the `tier` of a root in the Settings view

- Options: (a) the Settings view's `roots` fields gain `tier`, a choice of the four words with none allowed, and its help names what each does (`config/catalogs/options.yml:1363-1371`), so a reader sets it where the roots are edited; (b) the docs say it is set in the file, which leaves a Settings edit unable to show it; (c) neither, the lazy option, which hides a key the Settings view would then write around. Taken: (a).

Where it applies: D60. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z784 (2026-10-10, step D60, the orchestrator, automode): how a `tier: projects` repository moves between ideas, active and manuscripts

- Options: (a) by its manifest's `type:` line, which picks the flat scan rule and so the board column, edited in the manifest's source, as a hub project moves by its folder; a write still refuses `type` (DATA-MAP.md:570), the board offers no move, and HELP.md says so beside the `tier` change that archives it; (b) let the editor write `type` for a repository alone, which breaks the one rule every manifest write keeps; (c) say nothing, the lazy option, which leaves a reader with no way to move it. Taken: (a).

Where it applies: D60. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z783 (2026-10-10, step D60, the orchestrator, automode): an app's write to a repository's research project

- Options: (a) answers not found to an app's frame, as a repository side project's `.oculus/project.yml` does today (`sidesFor`, `src/lib/server/edit/writes.ts:329-336`, DESIGN.md:558), so an approved app's writes stay inside the hub's folders; the page's own writes reach it; (b) an app may write it as it writes a hub research project, which lets an app reach a file in a repository outside the hub that its approval never named; (c) leave it to whatever `homeOf` answers, the lazy option, which decides a security boundary by accident. Taken: (a).

Where it applies: D60. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z782 (2026-10-10, step D61, the orchestrator, automode): the status bar's repository item and the last chosen repository

- Options: (a) a status bar item of its own, `repository`, before the branch item and hideable, its tooltip naming the folder and why it is shown; a pick is the last chosen repository, one value for the window kept in the ui store, and a pick made while a file or a workbench decides is kept for when neither does, the picker's heading saying so; (b) the name inside the branch item, which the bar's menu then cannot hide apart; (c) a pick that overrides the active file, which the ruling's order forbids. Taken: (a).

Where it applies: D61. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z781 (2026-10-10, step D61, the orchestrator, automode): where the Workbenches view lives

- Options: (a) a unique view of the Views catalogue's `views` group registered last, after Processes, so it is the eleventh entry and has no chord and every existing chord stays (amended at D61's brief check: placed after Pages it would take `y5` and shift five chords), opened from the rail menu's new item Manage Workbenches; New workbench as Z786 says (amended at D61's brief check); (b) a rail page of its own, which adds a button for a list the menu already reaches; (c) only the rail menu, the lazy option, which the ruling's view replaces. Taken: (a).

Where it applies: D61. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z780 (2026-10-10, step D60, the orchestrator, automode): Deposit and LaTeX for a repository

- Options: (a) a repository's research project has no Deposit, since the deposit mirrors a hub folder's `code/` and a repository is its own git repository; LaTeX reads a research project's `manuscript/` from its folder as `placeOf` gives it, a repository's included, so a repository paper has the LaTeX panel, while a repository side project stays as it is (no panel), since the step line keeps it a side project as now (amended at D60's brief check); (b) keep LaTeX off for research repositories, the lazy option, which leaves a repository paper without its panel. Taken: (a).

Where it applies: D60. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z779 (2026-10-10, step D60, the orchestrator, automode): the board and type a repository's `tier` gives, and an unusable one

- Options: (a) the root's `tier` names the scan rules carrying the same `tier:` word in the hub's layer: `coauthor` and `archive` take that nested rule, the type (the outcome) read from the manifest; `projects` takes the flat rule whose `type` equals the manifest's; a type no such rule names, a `tier` word no rule carries, or a key a scan project already uses is a finding and the repository is read as a side project, so it never vanishes; a research `tier` with no `.oculus/project.yml` is a finding and no project; (b) a fixed map in code from the four words to tiers, which ignores the hub's own layer; (c) drop an unusable repository silently, the lazy option. Taken: (a).

Where it applies: D60. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z778 (2026-10-10, step D60, the orchestrator, automode): the id of a repository's research project

- Options: (a) the root's key (`cathedra`), as a scan project's id is its folder's name, so another manifest's `related:` and `waiting-on:` name it plainly; a key a scan project already uses is a finding and the repository stays a side project; a tab saved on the side id `root:<key>` draws the project view's empty line after the change; (b) keep `root:<key>`, which marks a research project with the side projects' prefix and makes every reference carry it; (c) the repository folder's name, which two roots can share. Taken: (a); none of this hub's six root keys is a hub project's folder name.

Where it applies: D60. Booked in `plan.md` Rulings, the brief and the closed log of `orchestrator-history.md`.

## Z777 (2026-10-10, step D62, ruled by Axel): D62 beside D60 and D61

- Chosen: D62 starts once D59 lands, beside D60 and D61; it needs D59's changes to `ApprovalPanel.svelte` and `docs/apps.md`, nothing of D60 or D61.
- Not chosen: D62 after D61 (the lazy option), which held the three app steps back with no cause.

Where it applies: D62. Booked in `plan.md` Rulings, `queue.md` and the closed log of `orchestrator-history.md`.

## Z776 (2026-10-10, step D59, the orchestrator, automode): existing workbenches renamed too

- Chosen: a workbench kept from before, closed or open at reload, drops a Files or LaTeX tab label equal to its folder name, so every workbench reads Files and LaTeX.
- Not chosen: new workbenches only (the lazy option).

Where it applies: D59 item 5. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z775 (2026-10-10, step D59, the orchestrator, automode): which pages take hub documents as tabs

- Chosen: any page whose key a `docs:` entry's `group` names, the Help page among them.
- Not chosen: the Help page alone, as a special case.

Where it applies: D59 item 1. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z774 (2026-10-10, step D59, the orchestrator, automode): your saved Help page gets the documents

- Chosen: a saved page gains each document of its group once, remembered, so your Help page shows them without a Reset and a document tab you close stays closed.
- Not chosen: added on every reload (a closed tab comes back); saved pages untouched until Reset (the lazy option).

Where it applies: D59 item 1. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z773 (2026-10-10, step D59, the orchestrator, automode): the rail badge under a rice theme

- Chosen: 8px, one step below its 9px under every other theme.
- Not chosen: 9px kept as an exception, since the rice digits are already narrower.

Where it applies: D59 item (7). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z772 (2026-10-10, step D59, the orchestrator, automode): the slide scale under a rice theme

- Chosen: the slide sizes times 12/13 rounded (52, 33, 26, 22, 17 px instead of 56, 36, 28, 24, 18), so a deck under a rice theme and its print follow the same step-down as the chrome.
- Not chosen: slides left out of the step-down (the lazy option, slide text stays larger); slides kept in the sans face under rice, which changes what a rice deck looks like.

Where it applies: D59 item (7). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z771 (2026-10-10, step D59, the orchestrator, automode): what "larger" means for the rice font sizes

- Chosen: the font size: every text under a rice theme is one size below the same text under a VS Code theme. The diagnosis found six size tokens, the slide scale and the app approval panel that kept the VS Code size; all are stepped down.
- Not chosen: the rendered width, no rice text drawing a wider box. The monospace face is wider per letter, so after the fix 681 of 1394 measured texts still take more room under rice; ending that means dropping the monospace face or shrinking about 25%, which replaces the rice look.

Where it applies: D59 item (7). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z770 (2026-10-10, step D59, the orchestrator, automode): where the memories photos and the wallpaper go

- Chosen: `<hub>/.oculus/memories/` and `<hub>/.oculus/wallpaper/`, the hub's own oculus folder; `memories.dir` and `wallpaper.dir` default to `.oculus/memories` and `.oculus/wallpaper`, relative to the hub; the other wallpaper keys stay oculus's.
- Not chosen: two new top-level folders `memories/` and `wallpaper/` in the hub; leaving the images in `tools/oculus/assets/` and moving only the keys, the lazy option.

Where it applies: D59. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z769 (2026-10-10, step D58, the orchestrator, automode): G2 and the engine's documents

- Chosen: G2's guarantee gains the exception for a Markdown document of the engine folder, which `api/docs` serves from inside that folder alone and never from `node_modules` or a dot folder; the docs route joins G2's Code line and its table test the Test line; the orchestrator writes the three lines at landing.
- Not chosen: a new guarded entry for the docs route alone, which is yours to approve; no test for the engine read (the lazy option).

Where it applies: D58. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

Reviewed 2026-10-10 by Axel: agreed.

## Z768 (2026-10-10, step D58, the orchestrator, automode): how a tab and the docs route name a document of the engine

- Chosen: a doc tab's state may carry `engine: true`, its `path` then relative to the engine folder and its id `engine:<path>`; `api/docs?engine=<path>` serves a Markdown file inside the engine's real folder; the manual's and an engine document's answers name paths relative to the engine, so links between them work wherever the engine sits; a saved tab at the guide's old hub path is restated; the Help page's tab names the guide this way, and this hub's `docs:` entry for the guide is removed so one file is one tab.
- Not chosen: a view of its own for the guide with a fixed path, which serves one file and special-cases the manual's link; the server trying the engine folder when a hub path fails, which still breaks when the engine sits outside the hub (the lazy option).

Where it applies: D58. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

Reviewed 2026-10-10 by Axel: agreed.

## Z767 (2026-10-10, step D55's landing, the orchestrator, automode): the hub fields an app sees on feed writes and people

- Chosen: `root?` on the `feed-field` and `feed-delete` writes, as on the LinkedIn posted write, and `file?` (the absolute path of the people file) on a person of a hub other than the first, both kept and documented in `docs/apps.md` with the other hub fields; an app's write naming another `root` answers not found.
- Not chosen: routing a feed write by its item id alone, which sends a first-hub lead titled like a second-hub id to the wrong hub; keeping the two fields undocumented (the lazy option).

Where it applies: D55. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

Reviewed 2026-10-10 by Axel: agreed.

## Z766 (2026-10-10, step D49's landing, the orchestrator, automode): the Apps guide on every hub

- Chosen: a new step, D58, after D49 and D55 and before Q72: the Help page's Apps guide tab and the manual's link to the guide name it by its path in the engine and are served as the manual is, so the guide opens on any hub.
- Not chosen: listing the guide in the engine's `docs:` (the hub's layer replaces that key whole, and the path still resolves against the hub); leaving it, so the guide opens only on this hub (the lazy option).

Where it applies: D58, Q72. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

Reviewed 2026-10-10 by Axel: agreed.

## Z765 (2026-10-10, step D55, the orchestrator, automode): the internal shapes of a second hub

- Chosen: an audit finding of a second hub carries `root`, opened under it by the Audit view; the LinkedIn posted write carries `root`; an app's write naming a second hub's record is refused as an unknown record; a second hub's word with no colour in the first hub's vocabulary is drawn neutral; the workspaces answer marks each hub root with `hub: true` so the page withholds every hub's `secrets`.
- Not chosen: absolute paths on audit findings; apps routed to a second hub; a finding for an uncoloured word; the page's private check left on the first hub only (the lazy option: a second hub's `secrets` would open in the page).

Where it applies: D55. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/D55.md`.

Reviewed 2026-10-10 by Axel: agreed.

## Z764 (2026-10-10, step D49, the orchestrator, automode): the standing spec's rule on HELP.md and the guides

- Chosen: the sentence of `agents/spec.md` that sends detail to "the guide under `docs/` that owns it" becomes "A step writes what a user does into HELP.md as short bullets, what an app builder meets into the Apps guide `docs/apps.md`, and a decision with its reason into DESIGN.md.", following ruling (8), which cuts the guides into HELP.md.
- Not chosen: the sentence left as it is (the lazy option: later steps would be told to write into guides that no longer exist); a clash raised for Axel (ruling (8) already decides it).

Where it applies: D49 and every later step. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/D49.md`.

## Z763 (2026-10-10, step D56, the orchestrator, automode): Reset all pages and a unique view a workbench holds

- Chosen: Reset all pages leaves every workbench and its tabs as they are; a rail page whose arrangement names a unique view (Settings, for instance) that a workbench holds is built without it, and DESIGN.md's unique-view sentence names this exception.
- Not chosen: moving the held view out of the workbench into the rail page (it changes a workbench the reader built); resetting workbenches too (a workbench has its own reset); DESIGN.md left as it is (the lazy option: it would then state a rule Reset all pages breaks).

Where it applies: D56, repair round 1. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/D56-round1.md`.

## Z762 (2026-10-09, step D55, the orchestrator, automode): the shapes of a second hub

- Chosen: (a) `hub: true` on a `roots:` entry of the first hub's layer, with findings for a non-boolean, a hub inside, holding or equal to the first, and a key `side`, `root` or one holding `:`; (b) a second hub's ids `<root key>:<id>`, references never crossing hubs; (c) a `root` field on every record (`hub` or the root key), paths relative to their own hub; (d) each hub built with its own settings, the page's settings and `roots:` the first hub's; (e) career and website the first hub's, feeds and audit merged; (f) a write goes to its record's hub, a new record to the first, the change log naming a second hub's file by its absolute path; (g) a root-key chip on a second hub's cards, rows and entry pages; (h) every hub's `secrets` private; (i) a hub root's own `.oculus/project.yml` not a side project.
- Not chosen: bare ids with collisions refused (the lazy option, against the step's line); `/` as the separator (reads as a path); a hub per page; asking which hub for a new record; a second hub's career and website.

Where it applies: D55. Booked in `plan.md` Rulings (and D55's Step 0) and the closed log of `orchestrator-history.md`.

## Z761 (2026-10-09, step R2, the orchestrator, automode): the supported Node, an unreadable hub, and the app's install check

- Chosen: (a) Node `^24.15.0 || >=26.0.0`, the range every installed package accepts, in `engines`, the start check and the docs, `engine-strict` kept; (b) an unreadable hub reported as the hub lack with its error code; (c) `preapp` runs only the Node and packages check, the app checking the hub and programs over its own engine.
- Not chosen: `engines` kept at `>=24` (the lazy option: npm refuses Node 24.0 to 24.14 and 25 over write-file-atomic while the README says below 24); `engine-strict` dropped (Node 25 installs a package that declares it unsupported); `preapp` removed (missing packages reach Electron's load error).

Where it applies: R2, repair round 1. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/R2-round1.md`.

## Z760 (2026-10-09, step R2, the orchestrator, automode): the scratch port, and where engineDir lives

- Chosen: (a) port 8811 through the scratch engine's `local.yml` or `--default-port`; (b) a new `src/lib/data/places/` holding `engine-dir.ts` and `hub-address.ts`.
- Not chosen: `engine-dir.ts` among the zod schemas of `src/lib/data/shapes/` (the lazy option); moving `file-ops.ts` and `hub-address.ts` together (57 importers, a folder no name fits).

Where it applies: R2. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/R2-cases.md`.

## Z759 (2026-10-09, step D56, the orchestrator, automode): the kept workbench's view state, and Close in the Workbenches menu

- Chosen: (a) each kept workbench entry carries `states: { <instanceId>: <state> }` in browser storage, the ui record of each tab snapshotted at close and written back at reopen, a source tab's unsaved text left out; (b) an optional trailing action on `MenuItem`, drawn as its own button, used for Close.
- Not chosen: a kept layout with no view state (the lazy option: the reopened tabs lose their folder limit); two rows per workbench (the lazy option); a hand-drawn popover (against the Menu primitive).

Where it applies: D56. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/D56-cases.md`.

## Z758 (2026-10-09, step D50, the orchestrator, automode): links in the carry-over, and the findings of D50's review over repair round 1

Replaced by Axel's ruling The move (`plan.md` Rulings): no carry-over code; its findings (d) and (e) are fixed at D50's landing.

- Chosen: (a) a link under a carried folder is copied only when its target lies inside that carried folder, so no secret of `~/.oculus` reaches the hub's tracked folder; (b) a carried path that is itself a link is copied as what it points to, unless it points into the secret folders or at `approvals.json`; (c) a dangling link is left out with a finding and the rest is copied; (d) the DATA-MAP sentences fixed at landing, the apps sentences after open item 31; (e) the test titles and the roots helper fixed at landing.
- Not chosen: the build's refusal of a top-level link (empties Bookmarks or Notes at every start); Z755's boundary at `~/.oculus` (a linked token lands in git); the build's refusal of the whole folder for one dangling link (hides every note).

Where it applies: D50, at its landing, after open item 31. Replaces Z755. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z757 (2026-10-09, step D56, the orchestrator, automode): the shapes D56's brief check found open

- Chosen: (a) the workbench arrangement is a top-level `workbench:` key of `config/layout.yml`, read by `parseArrangement`, replacing Z756 (b)'s `arrangements: workbench:`, so the rail reader and the Settings rail editor never take it for a rail page; (b) reader-facing text calls the page a workbench, code calls its field `folder` and its new identifiers `folderPage`, and DESIGN.md says once that the word keeps its two existing uses; (c) the left pane is one pane of six tabs, Files active; (d) Problems gains an `under` path beside its root `scope`; (e) Repositories lists the repositories inside the folder and the one that holds it; (f) LaTeX takes the folder-only shape `{ root, path, label }` the view already reads; (g) the sessions list shows `sessionsForProject`, sessions working in the folder or filed into it by their area; (h) the action goes on ProjectCard (project view and Projects board), EntryCard, the side project card, FolderFiles, the entry page and the Files folder menu, and not on the venue card or a worktree's opening; (i) a workbench made from the config or by Reset layout takes held unique views in as every build from the config does (DESIGN.md:481), a restored one leaves them out; (j) Reset layout keeps the plan line's words and asks first as Reset of a rail page does; (k) Reset all pages leaves workbenches and their kept layouts as they are; (l) at most 20 kept layouts, the one closed longest ago dropped first; (m) the root itself is named by its key, as a rooted Files tab is; (n) a second opener of an open workbench switches to it and keeps its words, and a Pages rename lasts while it is open; (o) New in its sessions list opens a Terminal tab in the documents pane at the folder; (p) a side project's documents pane shows its `project.yml`, as its card's title opens it; (q) the 19 VS Code classes go first in the Code theme menu, in its dark and light groups; (r) a kept entry that does not read is dropped and the rest of the envelope read; (s) the cards' and entry page's action is "Open Workbench"; (t) Problems, Repositories and the sessions list draw Search's "In {0}/{1}" line with a clear control worded for each view.
- Not chosen: (a) `arrangements: workbench:` kept with an exclusion in `readRail` and in the rail editor's choices, two special cases for one key; (c) panes of a column, against the plan line's one left pane; (d) Problems left at root scope, the lazy option, which shows every problem of the hub in a project's workbench; (e) only repositories inside the folder, which lists none for every hub project; (f) a new LaTeX folder field, a second way to say what the folder-only shape says; (h) the action on every Show in Files, including a venue link that may be a file; (i) leaving held views out of a fresh build, against DESIGN.md:481; (j) "Reset to its arrangement" for both, or no question, which loses unsaved text; (l) no cap (the earlier brief's choice), which lets the kept layouts fill the browser's storage and stop the whole layout saving; (r) refusing the whole envelope, which loses every page.

Where it applies: D56. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/D56.md`.

## Z756 (2026-10-09, step D56, the orchestrator, automode): the Workbenches button, the workbench's arrangement and where a closed workbench is kept

- Chosen: (a) a fixed Workbenches button at the rail's foot beside Bookmarks, always drawn, opening a menu of the open workbenches that switches to one and closes one; (b) the workbench page made from a new `arrangements: workbench:` entry of `config/layout.yml`, which the reader can change like any rail page's, its tabs given the folder when the workbench opens; (c) a closed workbench's layout kept in the browser's saved layout beside the pages, by its folder.
- Not chosen: (a) a new `rail:` entry form such as `{ label, glyph, workbenches: true }`, which adds a key to the rail list, the Settings rows and the rail reader for a button with one job; workbench pages listed only in the Pages view with no button, the lazy option, which leaves out the step line's button; (b) the arrangement written in code, which the reader could not change and Reset could not give back from the config; (c) a file in the hub's `.oculus/` shared across machines, which adds a record file and a lock and keeps one browser's arrangement for every machine.

Where it applies: D56. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/briefs/D56.md`.

## Z754 (2026-10-09, step D46, the orchestrator, automode): the 50 ms bound over queries of several words

- Chosen: B, the file mode's matching moved into a Web Worker (Vite's `?worker`, as Monaco's workers are built), which takes the names once per answer and answers each numbered query with at most 200 rows, the page drawing only the newest answer and keeping the last rows while it waits. The bound of the brief's line 73 is restated as under 50 ms of the page's main thread per keystroke over 100,000 names, with the worker's matching time quoted as measured.
- Not chosen: A, the stock figures accepted with the requirement unmet (the lazy option); C, the rarest word matched first, which returns wrong rows when two words both match many names; D, a new meaning for a query of several words, which changes what a user's query finds.

Where it applies: D46. Booked in `plan.md` Rulings and `agents/briefs/D46-cases.md` (its second section).

## Z753 (2026-10-09, step D50, the orchestrator, automode): the choices of D50's brief check

(f) replaced by Axel's ruling The move (`plan.md` Rulings).

- Chosen: (a) the hub's `.oculus/` tracked in the hub's git, since ruling (9) calls the five files shareable; (b) `loadConfig(engine, hub?)`, every server caller passing `local.hub`, a call with no hub reading the engine alone, so fixture tests are unchanged and no test reads the real hub's layer; (c) `slurm.resource` `''` meaning no cluster, `config.test.ts`'s empty-resource row made true to it, and the hub-list options' defaults set to the engine's general values so Reset writes them, `domains` `{}`; (d) `linkedin_dir` absent is no LinkedIn feed, the website fallback dropped; (e) a write of a hub-list key the hub layer lacks inserts it (file and folder created when absent), its undo removing what it created; (f) a link under a carried folder copied as what it points to, a carried app asked for approval again, a carried note's earlier save copies not carried, each said in the docs; (g) this hub's layer keeps the whole `docs:` list, oculus's guides with it; (h) the hub layer checked per dotted key, a `local.yml` there a finding and never read; (i) the cases over this hub read it only through G14's integrity test.
- Not chosen: `.oculus/` ignored (the lazy option: no `.gitignore` decision, and the shareable files stay machine-local in another folder); `loadConfig` reading `local.yml` itself (every test over the real engine would then read the real hub's layer); `slurm.resource` absent with the `utwente` default kept (a hub with no cluster would poll utwente); a write refused when the hub layer lacks the key (the lazy option: the Settings view could not set a hub key on a fresh hub); links copied as links (a link out of the hub inside its git).

Where it applies: D50. Booked in `plan.md` Rulings, D50's brief ("Decisions taken in this brief", "Closed") and `agents/reviews/D50-brief-check.md`.

## Z752 (2026-10-09, step D52, the orchestrator, automode): the choices of D52's brief check

- Chosen: (a) `checkFundingIdentity` (`funding_no_identity`), `checkFundingStatements`' `funding_no_key` and the keyless funding branch of `checkEntryIdentity` removed with their two sentences, a keyless funding entry named by `entry_no_id` and the schema's `required` finding as in every keyed file; (b) the project page's session row and the person page's folder block moved into `views/shared/sessions/SessionRow.svelte` and `views/shared/links/FolderFiles.svelte`, drawn by both pages and the entry page; (c) `task-card.ts` moved with the card, so the page's card keeps Start Agent on a task; (d) an entry whose link is a file inside a folder of its own (Veni, ENW-XS, VIB.AI) gets no page, its key from its title; (e) the keys written by hand under Axel's ruling (13), every key line listed in the report; an empty slug takes `entry-<n>`, a clash a `-2` suffix in file order, a key YAML would read as other than text is quoted; (f) an undo of a write recorded before the step, naming the entry by its title, refused as a gone entry, nothing written.
- Not chosen: keeping the funding checks beside `entry_no_id` (two sentences for one fact); copying the session row and the folder block into the page (the duplication check, and two copies to keep in step); the page's card without Start Agent (the lazy option); a page for the folder a file link sits in (beyond the ruling's "an entry whose link is a folder"); a new migration script for the keys (a new script needs Axel's approval of what it computes, and the rules let a ruling's rewording be written by hand); an undo that searches for the entry by its old title (a second identity read for a one-off).

Where it applies: D52. Booked in `plan.md` Rulings, D52's brief and `agents/reviews/D52-brief-check.md` ("Closed").

## Z751 (2026-10-09, step D50, the orchestrator, automode): the choices of D50's brief

(d) replaced by Axel's ruling The move (`plan.md` Rulings).

- Chosen: (a) the hub layer may set only the hub list: the keys of `sources.yml` that name hub paths and the hub's served folders (`roots`), `docs` of `layout.yml`, `slurm.resource` and `data_domains` of `behavior.yml`, and `domains`, `venue_themes` and `data_themes` of `catalogs/vocab.yml`; any other key there is a finding and is not applied; (b) a hub key replaces the engine's value of its path whole, a list included; (c) the machine's apps folder defaults to `<hub>/.oculus/apps` and is read once, as the machine folder, never again as the hub root's apps; (d) at start, each of `bookmarks.yml`, `notes/`, `apps/`, `schedules.yml` and `workspaces.json` is copied from `~/.oculus` to `<hub>/.oculus/` when the hub has none, nothing deleted; (e) the engine keeps the general folder layout, and the two website keys, `roots`, `docs`, `slurm.resource` and the four research lists are empty or absent there, this hub's values moved to `<hub>/.oculus/config/`; the `help` arrangement opens oculus's own guides, the hub's documents reached from the catalogue; (f) the chat instruction names the owner from `self: true`, or "its owner", and drops the owner's null-result sentence, which the hub's `CLAUDE.md` carries to the agent.
- Not chosen: any key settable in the hub layer (the lazy option: one merge with no list, and the per-hub structure the ruling refuses); lists merged entry by entry (the engine's entries would stay in every hub); the hub's apps read as root apps (fewer channels for the reader's own apps) or read twice (a `repeated` finding on every app); leaving the files in `~/.oculus` for the reader to move (the lazy option: the bookmarks and notes vanish from the page); moving them (deletes from `~/.oculus`); the hub's documents kept in the engine's `help` arrangement (a hub path in oculus's general defaults).

Where it applies: D50. Booked in `plan.md` Rulings and D50's brief ("Decisions taken in this brief").

## Z750 (2026-10-09, step D51, the orchestrator, automode): the choices of D51's brief check, replacing Z747

- Chosen: (a) all 19 VS Code colour themes through the converter, the two Modern blocks regenerated and their hand-written blocks removed; (b) each token the first key of its list the theme sets, then the first with a registered default; `--chip` follows `--card`; `--muted` skips a candidate stronger than `--ink`; a high-contrast theme's `--line` and `--accent` from contrastBorder and contrastActiveBorder first; (c) a key the theme does not set takes VS Code's registered default, the git extension's `contributes.colors` read at run time and the workbench's registrations held as a table in the converter, oculus's base only where VS Code has no colour and for `--c-scm-conflict-bg`; (d) under `code_theme: tokens` the editor colours code with each VS Code theme's own scoped rules, written by the converter into `src/lib/themes/vscode-rules.json` and nudged to 4.5:1, the six code hues kept for highlight.js; (e) `derive.ts` nudges `--ink-txt` and the code `-txt` tokens on the three Source Control tints for every theme, and the contrast test measures those pairs and fails an `appearance.yml` row whose class has no block; (f) the classes and labels from the label VS Code shows, in the table of D51's brief, after the Modern rows; (g) the converter run from `tools/oculus`, its outputs formatted as `npm run format` leaves them.
- Not chosen: oculus's base as the first fallback (Z747's choice, on the wrong premise that the registered defaults are in no file the converter can read; it drew Default High Contrast Light as oculus's light theme and Dark+ with a navy line); reading the minified workbench at every run (breaks with any VS Code build); six code hues for the editor (the lazy option: every theme's keywords one colour, against the step line's "the editor's colour rules"); the text-on-tint pairs left for later (the lazy option: the step sets those tints for 19 themes); `merge.incomingContentBackground` for the conflict tint (the incoming change, a different meaning); class names from the theme `id` (two disagree with the label VS Code shows); a comment stripper for the theme files (no installed file needs one).

Where it applies: D51. Booked in `plan.md` Rulings, D51's brief ("Decisions taken in this brief") and `agents/reviews/D51-brief-check.md` ("Closed"). Z747 is replaced by it.

## Z749 (2026-10-09, step D52, the orchestrator, automode): the choices of D52's brief

- Chosen: (a) a `key` on every entry of the funding, events, education, applications, tasks, code and statements files: an existing key kept, a folder entry named by its folder, any other by its title as a slug; (b) `key` the first `schema:` field of those seven files, so a write, Edit in File and the identity findings address an entry by a value that does not change when the title is reworded; (c) venues keep `id` as their key; (d) funding's `idRequired` true, so a funding entry without a key is a finding; (e) the page is a view `entry` with the identity `<collection>:<key>`, opened from the title of a card whose link is a hub folder, folder-ness read from the file store's live listing of the parent folder; (f) Show in Files of a folder link opens a Files tab rooted at the folder, a file link keeps today's reveal; (g) the card, its actions and its grip moved to `views/shared/forms/entry/`; (h) the demo hub's collection files keyed by the same rule.
- Not chosen: the key added with `title` left as the identity (the lazy option: the key is carried and read by nothing); keys typed by hand per entry (no rule a reader can apply to the next entry); `id` on venues renamed to `key` (changes a shape every manifest's `venue_id` and the reference index use, which the ruling did not ask about); a folder flag computed when the snapshot is built (goes stale, the snapshot is rebuilt only on `.yml` and `.md` changes); the card copied into the page's folder (a second copy of one card); the card in `views/shared` or `views/shared/card` (both hold 10 items).

Where it applies: D52. Booked in `plan.md` Rulings and D52's brief ("Decisions taken in this brief").

## Z748 (2026-10-09, step D48, the orchestrator, automode): the choices of D48's brief check

- Chosen: (a) `live: false` on the `parked` row of `side_project_status`, read by the ticker, so no status word is written in code; (b) a ticker row's button is exactly the row's height at every text scale from 0.7 to 1.6; (c) a side project's subtasks and undated follow-ups under the heading "side projects", the catalog word of its deadline group; (d) a "related" line (`personal.related`) of project tags on the Personal card; (e) the apps API's `personal` map carrying the new side fields, listed in `docs/apps.md`; (f) a side write's file found through the portfolio the server last published, a `sideProjects` beside `projects` on `WriteTarget`, an id it does not hold refused as not found.
- Not chosen: the word `parked` written in the ticker (the lazy option: a vocabulary word bound in code); `padding: 1px 6px` (taller than the row below a text scale of 1); the raw word `side` or the research "other" heading for side tasks (a raw word breaks the catalog rule, "other" misfiles them); `related` read and not drawn (the lazy option); the apps API's old shape kept by dropping fields (a second shape of one record); the personal roots carried into every write (more plumbing, and a root no longer served would still be written until the next read).

Where it applies: D48. Booked in `plan.md` Rulings, D48's brief ("Decisions taken in this brief" 2, 4, 7-10) and `agents/reviews/D48-brief-check.md` ("Closed").

## Z747 (2026-10-09, step D51, the orchestrator, automode): the choices of D51's brief, replaced by Z750

- Chosen: (a) all 19 VS Code colour themes through the converter, Dark Modern and Light Modern regenerated and their hand-written blocks removed; (b) the mapping of D51's "What to build" 2, each token the first key of its list, alphas composited over `--panel`, `--chip` following `--card`; (c) a missing key falls back to the same token of oculus's base of the theme's type, a high-contrast theme's `contrastBorder` and `contrastActiveBorder` first, a missing tab key left out; (d) a text token short of 4.5:1 nudged by `derive.ts`'s rule, VS Code's value named in the block's comment, the contrast threshold unchanged; (e) the converter at `utils/migrations/convert-vscode-themes.ts` with `--from` and `--check`, its output `src/lib/themes/vscode.css` committed; (f) rows named `vscode-<slug>` with glyph `theme_base` and the label "vscode " plus VS Code's label in lower case, after the Modern rows in VS Code's order.
- Not chosen: the two Modern blocks kept by hand beside the generated ones (the lazy option: two ways to the same kind of theme, and the hand-written sentence stays); `--chip` from `badge.background` (a filled accent where oculus's chip is a neutral surface); VS Code's registered defaults as the fallback (they sit in its compiled workbench, no file the converter can read); a theme that misses 4.5:1 added with the check loosened (the lazy option); a new top-level `utils/` file (the folder is full).

Where it applies: D51. Booked in `plan.md` Rulings and D51's brief ("Decisions taken in this brief").

## Z746 (2026-10-09, step D48, the orchestrator, automode): the choices of D48's brief

- Chosen: (a) a side project's deadlines form a Focus group of their own, `side`, headed "side projects" with the glyph `spark`, after `task`; (b) a parked side project draws no Focus line; (c) a side project's write goes through the existing `writeManifest` and `writeSubtask` requests, the server looking a `side:` or `root:` id up through `readPersonal` and writing only a file it found, with `side_project_schema`'s field names; (d) a ticker row's button takes `padding: 1px 6px`, 18 px high, so the 18 px row keeps its height; (e) the Personal card draws `pin` (first in its status, with its glyph), `priority` (the lane card's flames), `latest`, `waiting-on`, `collaborators` and `related` as oculus draws them for a research project.
- Not chosen: side deadlines under `paper` or `task` (the lazy option; it misnames them); every side project on Focus whatever its status (a parked project's dates would crowd the board); a new write request for side manifests (a second request with the same fields); the 22 px button on an 18 px row (every row with a shown button would grow to 22 px); the six keys read and drawn nowhere (the lazy option: a key the reader writes and never sees).

Where it applies: D48. Booked in `plan.md` Rulings and D48's brief ("Decisions taken in this brief").

## Z745 (2026-10-09, step D47, the orchestrator, automode): the choices of D47's brief check

- Chosen: (a) a pick, pin or unpin in a tab's bar changes only `session` and `label` and keeps the tab's other state (`instances.ts` `pinInstance`, `unpinInstance`), so the Session view's closed sections and order survive a session change; (b) the saved-layout migration functions are renamed for the retired views they carry (`treeWithoutRetired`, `withoutRetiredTabs`) and the workbench held before pages goes through them; (c) the glyph `changes` leaves `glyphs.yml` and `icons.yml`, its last readers gone; (d) the chords read `m1-m5`; (e) each Session section is its own tree, Tab between them, as the Files view's; (f) G29's text is reworded at landing to name the retired tabs carried and dropped (`config`, `changes`, `agents`), with the new test's title; (g) the section state keys are `closed` and `sections`.
- Not chosen: `instances.ts` left as it is (the lazy option: every session pick would reopen the closed sections and reset their order); the old function names kept on functions that now carry three views, and the pre-pages workbench left unmigrated (the lazy option; a retired tab there draws as an unknown view); the glyph kept with no reader (fails `config-folder.test.ts`); one tree for the three heads (`Section.svelte` gives each head the id `head`, and the Files view does not do it); G29's text left saying every tab is kept (false since the `config` drop).

Where it applies: D47. Booked in `plan.md` Rulings, D47's Step 0 and `agents/reviews/D47-brief-check.md` ("Closed"); G29's wording at D47's landing.

## Z744 (2026-10-09, step D46, the orchestrator, automode): the choices of D46's brief check

- Chosen: (a) the file names come from the search route as `GET /api/search?list=names[&root=<key>]`, answered `{ ok, roots: [{ root, paths, error? }], cut }`, a request with no `list` a search as today and an empty, repeated or unknown `list` a 400; (b) the cap is the config key `search.max_names` (default 100000) beside `search.max_hits`; (c) hidden files and folders are listed, `.gitignore` honoured, the private folders left out, no size limit, a file under two roots listed under the deepest; (d) a file opened from the file mode opens in the view the Files view would choose (`tabForKind`, moved into `state/sources/explorer/file-type.ts` and reached through the `explorer` store), as a kept tab with the keyboard in its content; (e) F1, and off macOS Ctrl+P and Ctrl+Shift+P, are kept from a terminal's program in `grid-keys.ts`, the modifier read mac-aware as `appKey` reads it; (f) the editor's right-click "Command Palette" opens oculus's command mode; (g) at most 200 rows are drawn for a query, and `PaletteRow` gains the file icon.
- Not chosen: a route of its own for the names (makes `src/routes/api/(files)/` hold 11 items, and repeats the roots, the token and the timeout); a constant cap beside the `max_hits` key (the lazy option, the one search bound a reader cannot set); ripgrep's default that hides `.scratch/`, `.agents/` and `.oculus/` (the lazy option, 1,708 files Axel opens, the plan ledgers among them); every file opened in a source tab (a PDF or a picture shown as text); the preview tab (a file chosen by name is one the reader means to keep, as VS Code's quick open keeps it); F1 left to the terminal's program (the key then does nothing the reader sees in a terminal); Monaco's right-click palette kept (a second command list beside oculus's).

Where it applies: D46. Booked in `plan.md` Rulings, D46's Step 0 and `agents/reviews/D46-brief-check.md` ("Closed").

## Z743 (2026-10-09, step D41, the orchestrator, automode): the choices of D41's brief check

- Chosen: (a) the link rewrite after a move also rewrites backticked hub paths into the moved file or folder, in the same preview, each kept in its form (from the root or from the file's folder, a `:line` suffix kept); (b) the Audit's wrong-`type` item checks the coauthor `abandoned` folder (`type: abandoned`) besides the flat tiers and the archive outcome folders, its `active` and `published/<year>` folders holding several types; (c) the Markdown entry declares every provider the server offers that VS Code's Markdown support uses (path completion, hover, definition, references, heading rename, document and workspace symbols, folding, selection ranges, code actions, document links), and the Outline takes its symbols, its own heading reading as the fallback while the server is not running; (d) G2's and G36's Code and Test lines gain the Markdown entry, G36 names one Markdown server per root and page, and one started for a rewrite with no tab open ends 60 s after its answer; (e) a rewrite asks every served root whose folder holds both places, the edits merged; (f) the words "File does not exist at path: {0}" for a backticked mark (the server's own sentence, so one kind of mark has one sentence), "This file is no longer in a served folder; Save is not offered until its folder is served again." for the unserved tab, "Update links in Markdown files" as the preview's title; (g) the 68 marks on paths in `.agents/skills/*` that do not exist in the hub stay.
- Not chosen: links only, backticked paths left stale after a move (the lazy option, against item 4 treating them as links); the coauthor tier unchecked (the lazy option); document links and definition only, which still changes the Outline (the server is asked for symbols whatever is declared) and drops what ruling 23 (a) listed as its gain; a new sentence of oculus's for backticked marks beside the server's; the vendored skills' paths exempted, which hides a fact.

Where it applies: D41. Booked in `plan.md` Rulings, D41's Step 0 and `agents/reviews/D41-brief-check.md` ("Closed"). G3's wording is open item 24, for Axel.

## Z742 (2026-10-09, step D40, the orchestrator, automode): the choices of D40's brief

- Chosen: C1 (a), the linter's id `writing`, its name "Writing rules", owner `lint-writing`; C2 (a), every row a warning, with the codes `em-dash`, `en-dash`, `curly-quote`, `ellipsis`, `arrow`, `nbsp` and `wrapped-paragraph`; C3 (a), an em dash or a spaced en dash gets comma, colon and semicolon suggestions and no automatic fix, so Fix All never writes wrong punctuation; C5 (a), three settings, `lint.writing` (on or off), `lint.writing_skip` (files not read, defaulting to the remove-unicode skill's exempt list) and `lint.writing_glyphs` (files where arrows are icons, defaulting to its glyph surfaces); C6 (a), the comments of Python, TypeScript, JavaScript, Svelte, shell, CSS, SCSS, C, C++, Lua and LaTeX, Python docstrings counted.
- Not chosen: the names `ascii` (wrong for wrapped paragraphs) and `prose` (comments and YAML are not prose); paragraphs as info; every row as info (the lazy option, it hides the marks); a `, ` fix Fix All applies (writes "ENW, XS"); a mark with no fix (the lazy option, against the plan line); one key with the lists in code (the lazy option, hub paths in code); one skip list covering the glyph surfaces (would leave an em dash in a `project.yml` unmarked); only D36's languages (the lazy option); docstrings not counted (the hub's only banned characters in Python are in one).

Where it applies: D40. Booked in `plan.md` Rulings and D40's Step 0 and brief. C4 is open item 18 and C7 open item 19, both for Axel.

## Z741 (2026-10-09, step D39, the orchestrator, automode): where a rename's refusal shows, and D39's first review

- Chosen: a refusal that does not depend on the new name is given at `prepareRename` and shows at the caret, and every such check of the rename plan (a file over the write limit or not text, a private folder, unsaved text in another window, a key shared by two sources, from its reference or its definition) moves to the prepare answer; a refusal that depends on the new name is given at `rename` and shows as a notice, where Monaco 0.57 and VS Code put a rename-time reason. This absorbs a premise Z735 got wrong: VS Code shows a rename-time refusal as a notification, and Monaco's rename sends it to the notification service. The rest of D39's first review goes back as repair round 1 (`agents/briefs/D39-round1.md`), with new sentences for a refusal with no words, a closed file over 5 MB and a closed file that is not text.
- Not chosen: every refusal at the caret through Monaco's message controller, which departs from VS Code and reaches into an editor contribution Monaco does not export as API; every rename-time refusal left as a notice with no check moved to the prepare answer, as built (the lazy option); a closed file the page cannot read reported in the report with the generic "could not be made" sentence kept (the lazy option).

Where it applies: D39. Booked in `plan.md` Rulings and `agents/briefs/D39-round1.md`.

## Z740 (2026-10-08, step D36, the orchestrator, automode): the ESLint approval per configuration file, and D36's first review

- Chosen: the ESLint approval and the held ESLint process are per configuration folder: the key is over the folder and the one `eslint.config.*` the process loads with `overrideConfigFile`, so the approval names exactly the code that runs, a nested configuration that was never approved is never loaded, and no lint walks the repository for every configuration file; `DESIGN.md:166`, `docs/files-and-search.md` and the `:eslint-config` list say so. The lint route's body carries an `action` (`lint`, `stop`, `config`, `approve`, `revoke`) and an approval carries the key the reader was shown, so an approval made after the file changed approves nothing; a lint answer carries the hash of the bytes its rows were read from. Sent back as repair round 1: a linter with no answer draws no item; a documentation address is opened only as an `http:` or `https:` address; Fix All is disabled while the tab's text is not the linted text; the hung-child end and the switch-off end get their test rows; the comments, the negation-contrast and the docs' switch values are fixed.
- Not chosen: one key per repository over all its configuration files, as the brief worded it, which approves configurations the process never loads and makes a nested one wait on an unrelated change; removing the `lint.eslint` switch-off from G36's text instead of testing it, and deleting the unused hung-child fixture instead of testing the end it guards (both the lazy option).

Where it applies: D36. Booked in `plan.md` Rulings and `agents/briefs/D36-round1.md`.

## Z739 (2026-10-08, step D39, the orchestrator, automode): the choices of D39's premise recheck on main at a60dcb4fa, all but the closed paths

- Chosen: `diskName` is replaced in `hub-names.ts` by one function that says whether two names are one disk file from the served roots' real folders, used by the unsaved-text refusal, the page's edit plan and the YAML hook; while the page has not read its roots it falls back to the present prefix rule, which errs toward refusing; each side joins its root's real folder with the path, so a file reached through a symlinked folder inside a root counts as another file; a rename writes the new key through the one scalar writer `renderScalar`, so `123` or `null` as a new key is written quoted instead of refused; the function's test is a table in `tests/data/helpers/hub-names.test.ts`.
- Not chosen: a second comparison beside `diskName` (the lazy option); comparing by root and path alone while the roots load; the server's resolved path on one side and the join on the other; a second scalar writer; no test of the function.

Where it applies: D39. Booked in `plan.md` Rulings and D39's Step 0. The closed paths of a language server's edit are open item 16 for Axel.

## Z738 (2026-10-08, step D36, the orchestrator, automode): the choices of D36's premise recheck on main at a60dcb4fa

- Chosen: a `lint.chktex_path`, `lint.ruff_path` or `lint.shellcheck_path` value is read as `latex.texlab_path` reads its value: empty finds the program on PATH, otherwise an absolute path or one starting with `~`, and a named path that cannot be used shows `not_found` naming the path, with no PATH fallback; the status tooltips say "name its absolute path, or one starting with ~, in lint.<linter>_path". The held ESLint processes follow the served roots through the language servers' one follower and end at once when `lint.eslint` is switched off. The comment at `relay.ts:23-25` says texlab sends no ChkTeX rows. The approval key functions take the key kind, so D43's `latexmkrc:` copy is folded into them.
- Not chosen: the path handed to the program runner as written, as the older `latex.<tool>_path` keys do (the lazy option; a relative path would depend on where the server runs); a fallback to PATH, which runs another program than the one named; ESLint processes left to the 15-minute idle after their root leaves or the switch goes off; the comment left as it reads; a third copy of the key functions.

Where it applies: D36. Booked in `plan.md` Rulings, D36's step line and Step 0, the brief's "Rulings on the choices" and the closed log of `orchestrator-history.md`.

## Z737 (2026-10-08, step D43, the orchestrator, automode): the review over D43's repair round 1, closed at landing

- Chosen: the LaTeX status item counts the waiting main files of the followed main's own folder (the same served root and folder path); a Rerun or Restart of a LaTeX build or clean terminal whose task mark names no folder takes the folder from the served root holding the terminal's working folder, and one whose mark names no step and main file is refused with a new word `latex-unmarked` and the sentence "This LaTeX terminal does not record its main file and folder, so what it would run cannot be checked; press Build or Clean of its main file to run it again."; a Rerun of a file that is no longer a main is refused `not-a-main`, as Build is; the clean held before a retry is let go when a later build of that main succeeds; G55 is written with the widening open item 14 ruled, without the report's added clause about Rerun, which the widened sentence already covers, and the case-32 route row is filed under G31.
- Not chosen: the served root as the item's scope, which would show on a hub tab a build waiting in any project; old terminals left ungated on Rerun (the lazy option, and a gap in G55); the owed retry kept after a success, which cleans a good build's files and forces a rebuild nobody asked for.

Where it applies: D43. Booked in `plan.md` Rulings, the closed log of `orchestrator-history.md` and `agents/reviews/D43-refuter.md`, Closed.

## Z736 (2026-10-08, step D43, the orchestrator, automode): D43's first review, what was not sent back

- Chosen: the body of `approve-latex` carries `step`, `recipe` and `last` beside the brief's `target`, `main` and `texts`, so the server recomputes the same step and texts it showed; case 24 reads "`\alph` offers `\upalpha` and `\mitalpha` with their glyphs", since the unimath data has no `alpha` row; with no root followed, the status item reads the entry that has waited longest.
- Not chosen: a body of `target`, `main` and `texts` alone, which cannot name the recipe a weave text came from; case 24 as written, which no data can meet; the entry that waited least long.

Where it applies: D43. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z735 (2026-10-08, step D39, the orchestrator, automode): the choices of D39's brief check

- Chosen: the deck schema's attribute for a map of records is `map: true`; a rename refusal travels as the error's message and shows at the caret, where VS Code shows a language client's refusal, and a null `prepareRename` from any server gives VS Code's "The element can't be renamed."; the options catalog's vocabulary fields (`project_types`, `status_chips`, `entry_statuses`, `slide_tags`) are references, so Find References on `manuscript` lists `sources.yml`'s scan type; D39 is prepared after M6 and D43 land, since D43 also splits `transport.ts` and changes the relay's constructor.
- Not chosen: the word `keyed`, which two other schema readers use for other things; the refusal as a tab notice, which VS Code does not do; vocabulary references from the hub fields only (the lazy option); D39 in flight beside D43.

Where it applies: D39. Booked in `plan.md` Rulings, D39's step line and the closed log of `orchestrator-history.md`. Open item 15, ruled (a) by Axel, holds the guarded entries.

## Z734 (2026-10-08, step D43, the orchestrator, automode): which recipe tools ask for a weave approval

- Chosen: every recipe tool whose program is not a TeX program (latexmk, latex, pdflatex, xelatex, lualatex, bibtex, biber, makeindex, makeglossaries, tectonic) asks once per repository, folder and tools, so `R CMD Sweave`, `python -m pweave`, `quarto` or any program a reader adds is approved before it runs a document's code; the status tip reads 'An automatic build or clean of {0} waits for your approval of the code it would run. Press to see it.'
- Not chosen: Z732 O2's three names `Rscript`, `julia` and `pweave` alone, which would run any other weave program unasked (the lazy option); a tip that names only latexmk's files.

Where it applies: D43. Booked in `plan.md` Rulings, D43's step line and the closed log of `orchestrator-history.md`.

## Z733 (2026-10-08, step D36, the orchestrator, automode): the linters' on and off keys, and D36's order

- Chosen: each `lint.<linter>` key of `behavior.yml` is `true` or `false` with `control: toggle`, as the 22 toggles of `options.yml`; D36 runs after D43, since both rewrite the same lines of `recipes.ts` and that merge is not simple.
- Not chosen: `on` and `off`, which no key of oculus's config uses and which a YAML 1.1 reader takes as booleans; D36 and D43 in flight at once.

Where it applies: D36 (and D43's order). Booked in `plan.md` Rulings, D36's step line and the closed log of `orchestrator-history.md`.

## Z732 (2026-10-08, step D43, the orchestrator, automode): the choices of D43's brief

- Chosen: the words the brief gives for texlab's status items, the not-found tip with its install command, the two LaTeX commands, the three options' help, the latexmkrc and weave approval ask and the waiting status item; a weave recipe approved under the `command:` kind with a `weave` member (repository, main folder, the recipe's tools as written), a weave step being one whose program is Rscript, julia or pweave, and an automatic build waiting on it as on a latexmkrc; the 2415 Unicode math symbols as a catalog file `config/catalogs/unimath.yml` pushed with the other catalogs, its byte cost measured in the report.
- Not chosen: the generic not-found sentence, leaving the weave recipes unasked, a fifth approval kind, a separate route for the symbols, the symbols inside `latex.yml` (the lazy options).

Where it applies: D43. Booked in `plan.md` Rulings, D43's step line and the closed log of `orchestrator-history.md`. Open item 14 holds the guarded entries.

## Z731 (2026-10-08, step M6, the orchestrator, automode): the choices of M6's brief

- Chosen: one exported identity rule in `validate.ts`, run per collection and by `leads()` over the whole leads file, closed leads included; a written field of a type Z724 did not name takes null, `textarea` `""`; every control that writes a file Add or Edit opens is disabled while a source tab holds unsaved text of that file, and every other write (manifests, career, radar, decks, config, memories, audit mutes, deposits, History's undo) is refused in the client's write path before it is sent, with the sentence "<file> has unsaved text in a tab; save or revert it first"; the new keys' words as the brief gives them.
- Not chosen: checking the live leads alone, `""` for every type, the listed controls alone, and booking the other writers as a step of their own (the lazy options).

Where it applies: M6. Booked in `plan.md` Rulings, M6's step line and the closed log of `orchestrator-history.md`. Open item 13 holds the test of the write-path refusal.

## Z730 (2026-10-08, step D39, the orchestrator, automode): the choices of D39's brief

- Chosen: the rename box's preview key Cmd+Enter (Ctrl+Enter off macOS), VS Code's and Monaco's own binding, in place of the Shift+Enter Z725 named; a new schema attribute `keyed: true` on a `records` field, so the deck groups' `slides` carry `from: projects`; the Refactor Preview as an unlisted view `refactor-preview` opened when a preview is asked, with VS Code's words and oculus's refusal sentences; References rows and Go to Definition opening with the whole range the server named, so a hyphenated key is selected whole; `lsp-edit` refusing a path under a `closed_paths` folder (`secrets`), a fix of D23b's delivered work.
- Not chosen: Shift+Enter, a code rule for the deck, a listed view taking chord s9, a YAML word pattern that changes double-click, leaving hyphenated keys half-selected, leaving the secrets gap (the lazy options).

Where it applies: D39. Booked in `plan.md` Rulings, D39's step line and the closed log of `orchestrator-history.md`.

## Z729 (2026-10-08, step D36, the orchestrator, automode): the choices of D36's brief

- Chosen: ChkTeX, ruff and ShellCheck run as one process per lint, ESLint held per repository in a child process of oculus's own (one file in 7 to 17 s through the CLI); the repository's ESLint runs only after an `eslint-config:` approval made in the palette list `:eslint-config`; a `lint:` block in `behavior.yml` (each linter on or off, its path, ChkTeX's arguments); a lint on save and when a clean tab opens; each linter's quick fix, a disable comment, the rule's documentation and Fix All; one status item per linter saying not found, failed, timed out or not approved; files chosen by extension (no `.zsh`, `.bib`, `.sty`; `.slurm` by ShellCheck; JavaScript by ESLint); no new dependency, and ShellCheck installed with brew before the look.
- Not chosen: ESLint through its CLI on every save, ESLint with no approval, no settings, a lint on save only, marks with no fixes, nothing shown for a missing linter, the language map's file sets, eslint_d (the lazy options); the linters as language servers, which needs two servers per language in the relay and an unmaintained ESLint server.

Where it applies: D36. Booked in `plan.md` Rulings, D36's step line and the closed log of `orchestrator-history.md`.

## Z726 (2026-10-08, step D43, the orchestrator, automode): the choices of D43's third premise recheck

- Chosen: texlab started without `latexmk` on its PATH so it never runs a latexmkrc, the latexmkrc approval kept on the build and clean steps; a weave recipe asking once per repository, folder and tools; `brew install texlab` by the orchestrator before the look; an automatic build that waits on an unapproved latexmkrc, shown on the LaTeX status item, and a pressed build that asks.
- Not chosen: an approval before texlab starts with a watcher, which texlab's own watcher outruns; changes after start ignored, weave recipes left out, a look without texlab, a silent skip (the lazy options).

Where it applies: D43; it replaces Z703 (U3)'s approval before texlab starts. Booked in `plan.md` Rulings, D43's step line and the closed log of `orchestrator-history.md`.

## Z725 (2026-10-08, step D39, the orchestrator, automode): the choices of D39's premise survey

- Chosen: hub-key definition, references and rename answered by the YAML server entry through a relay hook, from an index built with the snapshot and overlaid with open tabs; every reference declared in a schema, `waiting-on`, the deck groups and the engine's two keys included; vocabulary values navigable and their rename refused; a project id's rename refused and left to M7's folder move, D39 queued before M7; a Refactor Preview as VS Code's; the rename copy limit raised to the delete limit so the literature radar can be renamed in.
- Not chosen: page-side providers over a new route; the 17 schema fields alone, which leave broken values; no navigation for vocabulary values; ids renamed with their folders left; a Confirm with counts; the radar refused; a disk read per request without the open tabs (each the lazy option of its choice).

Where it applies: D39, M7's order. Booked in `plan.md` Rulings, D39's step line and the closed log of `orchestrator-history.md`.

## Z724 (2026-10-08, step M6, the orchestrator, automode): the choices of M6's third premise recheck

- Chosen: every control that writes a file disabled while a source tab on this browser page holds unsaved text of it; Edit's caret through D33's range when an empty range places a caret, otherwise the placement flag; `""` for a text field and an empty value for a `select` with `from` or a `date`; D33's `asked` nonce reused.
- Not chosen: the three in-place controls alone, or the current workbench page alone (the lazy options); `""` for every field, which marks the first Add on Joint work wrong.

Where it applies: M6. Booked in `plan.md` Rulings, M6's step line and the closed log of `orchestrator-history.md`.

## Z723 (2026-10-08, step D33, the orchestrator, automode): a removed served root and the rows of a nested repository

- Chosen: a command row goes when its repository lies under no served root, and the LaTeX store forgets the targets and diagnostics of a root that is no longer served; fixed at D33's landing.
- Not chosen: rows dropped when their repository is not itself a served root, which removes a nested git repository's live rows; a filter at the problem lists that leaves the dead entries in the stores (the lazy option).

Where it applies: D33. Booked in `plan.md` Rulings, D33's step line and the closed log of `orchestrator-history.md`.

## Z722 (2026-10-08, step M6, the orchestrator, automode): the eight choices of M6's second premise recheck

- Chosen: the Leads view stops sending `lead-add`, which stays a write kind apps may send; the existing identity check extended to empty identities, venues' `id` and the leads feed; M6's stub built on M8's schema format, M8 having landed; a card's in-place controls disabled while a source tab holds unsaved text of the same file; Edit's caret just after `<key>: `; every open of a source file stamped so a second press goes there again; the Literature search's add form kept.
- Not chosen: `lead-add` retired from the apps API (a breaking change to a published shape); two new finding keys beside the existing identity check; an in-place write left to meet the save conflict, where Overwrite would erase it (the lazy option); the caret at the line alone (the lazy option); the second press fixed for M6's callers only (the lazy option); the radar file opened with a stub in place of the add form, which loses the hit's prefill.

Where it applies: M6. Booked in `plan.md` Rulings, M6's step line and the closed log of `orchestrator-history.md`.

## Z719 (2026-10-08, step M6, the orchestrator, automode): the desktop app's EPIPE crash folded into M6

- Chosen: M6, the next step to be prepared, drops a write to a closed output in `src/desktop/app.ts`'s `print` and makes `tests/server/desktop/app-harness.ts` end its Electron when the process that started it ends.
- Not chosen: the fix left to the paused R2 or O35, so it waits for Axel's unpause; a note with no step (the lazy option).

Where it applies: M6 (`plan.md`, M6's "Widened 2026-10-08" line). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z718 (2026-10-08, step D33, the orchestrator, automode): the brief check's choices

- Chosen: Copy copies a Problems row as VS Code's tab-indented JSON; the filter splits terms on commas, a term with a glob character is a path glob, a malformed glob matches literally; "filtered to the root" is a root-key scope drawn as a removable chip; F8 walks the whole problem list whatever a view's filter; a second single press on a preview tab's file keeps the preview and goes to the new place; a reload does not go to an opened place again (`wentTo` saved with the tab), a press after it does; Enter on a Settings card moves into its first field without changing it; the status counts read as VS Code's (1500 is `1K`, 9999 is `9K`); Q118's Audit cases restored whole.
- Not chosen: a path-text filter for the root; F8 following a view's filter; `Intl.NumberFormat`'s `1.5K`; Q118's cases dropped (the lazy option); Monaco's F8 left bound beside the walk (the lazy option).

Where it applies: D33, written into its brief before dispatch (`agents/briefs/D33.md`, "Closed"). Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z717 (2026-10-08, step M8, the orchestrator, automode): a builder's case handed back, the worktree missing `deck/`

- Chosen: the worktree paths of `.agents/plan.yaml` and the state file gain `deck` (the portfolio deck `config/sources.yml:24` names) and the hub's `docs`; M8's worktree and base copy gain `deck/`, and the builder resumes with G14's gate unchanged.
- Not chosen: the deck finding and the portfolio-deck test accepted as the build's baseline (the lazy option).

Where it applies: M8 (`agents/briefs/M8-cases.md`) and every worktree made from now on. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z716 (2026-10-08, step D33, the orchestrator, automode): the choices of D33's third premise recheck

- Chosen: (N1) a single press on a Problems row opens the file in the preview tab and keeps the keyboard in the view; Enter or a double press opens a kept tab with the keyboard in the editor, as VS Code. (N2) D33 builds the one way to go to a place again: `openSourceFile` stamps a fresh `asked` value on every open, the source editor's go-to effect runs once per `asked` in place of once per line and column, and the end line and end column travel in the same tab state; M6, prepared after D33 and M8 land, uses that value and adds none of its own. (N3) Open Editors rows and file tabs draw the problem colour and count as the Files tree does, as VS Code's `workbench.editor.decorations.colors` and `.badges` defaults. (N4) each Settings card gets a card id unique in its pane, built from the file, the option key and its index path; Enter moves the keyboard into the card's first field. (Library) picomatch 4.0.7 as a direct dependency for the filter box's globs and `!` exclusions.
- Not chosen: every press opening a kept tab; D33 waiting for M6, or a second go-again mechanism beside M6's; decorations on the Files tree alone (the lazy option); the colliding card ids left (the lazy option); minimatch; a filter with no globs (the lazy option); a repeated press doing nothing (the lazy option).

Where it applies: D33, written into its brief before dispatch; M6's brief at its next /spec. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z715 (2026-10-08, step M8, the orchestrator, automode): a top-level key other than `languages` in a repository's `.oculus/settings.yml`

- Chosen: the generated schema declares only `languages`, so the editor marks any other top-level key (an `editor:` block, for one); `parseRepoSettings` names such a key as a skipped entry under the Settings view's Languages row, and `docs/files-and-search.md` says so, as Z701 (6) asks of a field no schema declares.
- Not chosen: the schema marking the key while the reader stays silent, two rules for one file; the top level left open, the key neither marked nor listed (the lazy option).

Where it applies: M8, written into its brief before dispatch. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z714 (2026-10-08, step D28, the orchestrator, automode): the brief check's choices

- Chosen: the conflict compare as VS Code's, the source tab's own text editable on the right; each open-file poll checks the path is still inside the roots before reading; a dropped tab unsubscribes its file's channel on the wire and the server stops the poll; files over 2 MB signalled by their stat, at most 200 open-file channels per page; restored drafts keep their base; saves of one tab queued; the language-server edit refuses a NUL anywhere; autosave over every writable file; a 130-byte file drawn within 300 ms.
- Not chosen: a read-only snapshot for Compare; polls living until the page closes; reading a growing log every half second; no bound on a page's channels (the lazy options).

Where it applies: D28, written into its brief before dispatch. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z713 (2026-10-08, step D28, the orchestrator, automode): the change on disk, the deleted mark, the save's order, Revert File and the conflict pane

- Chosen: the open-file channel polled every 500 ms stays (the `files` channel now covers every root but is up to 2 s late and names folders); a source tab's deleted state feeds the struck-through tab label X3e built; the trim runs before the format and the final newline after it, an `after_delay` save never formats, as VS Code; Revert File always reads the file again; the conflict pane's side word is `unsaved@<id>`.
- Not chosen: the `files` channel with a hash read per tab; the label left on the folder listing alone; automatic saves never formatting; two Reverts with different results (the lazy options); reusing Compare Selected's pane shape.

Where it applies: D28, written into its brief before dispatch. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z712 (2026-10-08, step M8, the orchestrator, automode): the schemas of the new oculus files, how they reach the YAML server, and the event roles' text

- Chosen: `.oculus/commands.yml` and D11's `.oculus/launch.yml` get JSON Schemas generated from their readers' own zod shapes, one definition per file; the schemas leave the snapshot build through a callback of the portfolio watcher to the language server relay, so nothing new goes over the socket; `network/events.yml`'s header comment and intro name the new role `co-present`.
- Not chosen: hand-written schemas beside zod readers; the schemas in the `portfolio` payload sent to every page; `launch.yml` checked for syntax only and the events text left incomplete (the lazy options).

Where it applies: M8, prepared after D28 lands. Booked in `plan.md` Rulings and M8's Step 0, and the closed log of `orchestrator-history.md`.

## Z711 (2026-10-07, step X3e, the orchestrator, automode): the head pill on HEAD's graph row

- Chosen: the head pill names the checked-out branch, and carries the short hash only while HEAD is detached, so the branch HEAD is on is read on its row without a tooltip, as in VS Code's graph.
- Not chosen: D9 as written (the short hash always, the branch name grouped as a glyph with its name in a tooltip), stated in the report; it hides the one branch a reader most needs on that row, and keeping it would be the lazy option.

Where it applies: X3e, sent in its round 1. Booked in `plan.md` Rulings, the state file's closed log and `orchestrator-history.md`.

## Z709 (2026-10-07, step D15, the orchestrator, automode): which viewer takes a place another page wrote

- Chosen: only a viewer whose box was hidden when `open` runs again goes to the place in the tab's record that it did not send, which is the tab returning from a window; a viewer in view keeps its own place. Two oculus pages that share one arrangement no longer move each other's PDF when a pane is split or a rail page switched.
- Not chosen: (a) every viewer goes to the record's place, as round 1 built it, and the report states the jump; it leaves a PDF the reader is looking at jumping to another browser tab's page on a redraw. It is the lazy option, since it states the defect instead of fixing it.

Where it applies: D15, fixed at its landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z706 (2026-10-07, step M8, the orchestrator, automode): how the hub's YAML reaches the editor, and the brief check's other choices

- Chosen: the schemas come to the YAML server from the same snapshot build the hub's validation uses, so M8 waits for X3e and D11 to make room in the server's start file; oculus answers which schema each file gets; the YAML server cannot read any file on disk outside oculus's packages; oculus's own catalogs, text files, `.oculus/settings.yml` and apps' `app.yml` are checked through their own readers; career's sections are `type: records`; `suggest_from` and `values_by` become forms of `from:`; the help line is `help` in the code as in the files; the moved manifest schema stays listed in Settings; the hub's existing accented names and glyphs stay; the YAML server's own words in the editor, as pyright's; integer years, career's free keys and the radar's `new-idea-candidate` pass.
- Not chosen: a second reader of the hub in the adapter, globs handed to the server, the disk left readable, hand-written JSON Schemas, a second meaning for `metalist`, two more reference keys, a half rename, settings and app files left unchecked (the lazy options).

## Z705 (2026-10-07, step X3e, the orchestrator, automode): the Files view's choices left by the fourth recheck

- Chosen: HEAD's graph mark keeps the target icon as VS Code's; an empty folder list in a files notice concerns nothing; the repository scan walks folders in oculus's own code; the server's start file split by moving the git watcher's start beside the watcher; the desktop folder sheet stops waiting when its page goes; the palette hints of the language-server commands in the text catalog; a LaTeX build follows the folders of its inputs; the delete measurement awaits the listing; hidden sections keep their place in the order.
- Not chosen: a second icon for HEAD, an empty list read as the whole root, the fdir library, the hints kept in code (the lazy option).

## Z704 (2026-10-07, step D11, the orchestrator, automode): the rite debugger's places, approval, framing and keys

- Chosen: Debug and Debug Console after the TeX view (s6, s7), no shipped chord moved; a debug launch approved as a `command`; a short HELP section and a Debugging guide; the debug messages framed by the library the language servers already use; `~/` read as the home folder in `rite_dap_bin`; a guarded test that a debug launch runs only after approval; a frame outside the roots listed but not opened; the debug keys reach the debugger even from a terminal; breakpoints shared across tabs.
- Not chosen: the brief's clashing order, everything in HELP.md, a second hand-written framing parser, `~` failing, no test (the lazy options).

## Z703 (2026-10-07, step D43, the orchestrator, automode): texlab, and a repository's latexmkrc

- Chosen: texlab and the LaTeX build both wait for an approval of a repository's latexmkrc (Perl that latexmk runs), as the Svelte config does; `brew install texlab` named when it is missing; a `latex.texlab_path` key; `.bib` files get their own language; keys for the unicode-math symbols (off) and the picture preview (on); every texlab feature except formatting, build and forward search; each build error shown once; the Outline keeps its headings while texlab is missing.
- Not chosen: running latexmkrc unapproved, PATH only, `.bib` as LaTeX, the four features of the step text only (the lazy options).

## Z702 (2026-10-07, step D33, the orchestrator, automode): the Problems view

- Chosen: Problems in the Explorer group after the TeX view and the debug views (s8) so no chord moves, Cmd+Shift+M; VS Code's fixed defaults stated in the guide; its own status item; a press selects the whole range (after D28); command errors as editor marks; Files decorations as VS Code's; outside and library rows listed; `source(code)`; the TeX view's own Problems list removed in favour of the view; the Settings cards get the cursor; F8 across files; no guarded entry; per page.
- Not chosen: moving the TeX view's chord, no key, one joined count, the column only, no marks, D45's three lists kept (the lazy options among them).

## Z701 (2026-10-07, step M8, the orchestrator, automode): how the hub's YAML is checked in the editor

- Chosen: references name the registries as the code already does (`people`, `venues`, ..., `projects`, `vocab.<key>`); every YAML tab gets the YAML server, with a schema where its path matches; a co-author's talk is the event role `co-present`; the YAML server never formats a file; `snooze` and `subtasks`, which oculus writes, are allowed everywhere; an unknown field is marked; `.oculus/commands.yml` and oculus's own catalogs and text files get schemas too; the schemas move to a new `config/schemas/` folder; `redownload.py` handles `direct`, `script` and `url`; a key that exists twice in a registry is a finding.
- Not chosen: unresolved names, formatting hub files on save, marking oculus's own fields, letting typos through, only the files the ruling lists (the lazy options).

## Z700 (2026-10-07, step D15, the orchestrator, automode): where a PDF's place is kept

- Chosen: each PDF tab keeps its place (page, offset, zoom, scroll and spread, side panel) across a reload and a new window, and a PDF opened again starts where it was last read, for the last 50 files; the cockpit's deck is left alone under your Z650 and oculus's own equation card is looked at and fixed instead; Restore panes on a document is looked at first and fixed only if it still reloads.
- Not chosen: a place kept per tab only, which a reopen loses; the page alone without the zoom and layout; M4 dropped with no look (the lazy options).

## Z698 (2026-10-07, step D45, the orchestrator, automode): three choices of the second LaTeX repair round

- Chosen: the server tells every page how the last build of a main file ended (a new field on the LaTeX answer), so a page that did not start a build still knows not to show a failed PDF; a page in the desktop app holds the same lock a browser page does, so a PDF window can tell when the page that opened it has closed; a PDF window whose tab closed is freed after about 10 to 20 seconds rather than at once, so a reload of that tab keeps it.
- Not chosen: each page judging only the builds it started itself, a new message between the desktop app and the page for a closed owner, and freeing the window at once (the lazy options).

## Z696 (2026-10-07, step D45, the orchestrator, automode): a second repair round for LaTeX

- Chosen: one more repair round, since a failed build still replaces a PDF window's document, one save can start several LaTeX builds in one folder, a Cmd+click in the desktop window can raise the wrong window, and the status item hides during a build; the fixes are too large to make at landing.
- Not chosen: landing it with those defects booked for later (the lazy option).

## Z695 (2026-10-07, step D45, the orchestrator, automode): three choices of the LaTeX repair

- Chosen: a PDF window whose ChromeTab is missing waits up to 10 seconds, then comes back into the main page as a free float; a duplicated ChromeTab of oculus gets its own identity, so a Cmd+click in a PDF window opens the source in the right page; a PDF window shows notices, so a jump that fails says so.
- Not chosen: the old behaviour that closed a PDF ChromeTab at once, two pages sharing one identity, or failures nobody sees (the lazy options).

## Z694 (2026-10-07, step D23b, the orchestrator, automode): a second repair round for the language features

- Chosen: one more repair round, since a rename can still corrupt a second tab of the same file or wrongly refuse a C header or `.js` tab, and the fix is too large to make at landing.
- Not chosen: landing it with those defects booked for later (the lazy option).

## Z693 (2026-10-07, step D23b, the orchestrator, automode): three choices of the language-features repair

- Chosen: the refusal of an edit to a file open in another oculus page keeps its automatic test, since without it one page's save can overwrite the other's; a file named twice in one edit gets the existing "could not be made" notice; an approval of a Svelte config that changed since you looked approves nothing and shows the new text.
- Not chosen: relying on one live run for the two-page refusal (the lazy option); new notice words for the other two.

## Z692 (2026-10-07, step D23b, the orchestrator, automode): the Svelte plugin of the TypeScript server

- Chosen: the plugin that lets a rename in a `.ts` file reach the `.svelte` files is loaded only after the repository's Svelte config is approved, since it loads the repository's own Svelte, which oculus never runs unapproved; the tooltip and the docs say so.
- Not chosen: loading it always (it would run the repository's code unapproved), or patching the plugin.

## Z691 (2026-10-07, step D23b, the orchestrator, automode): hierarchy items a server does not offer

- Chosen: Show Call Hierarchy and Show Type Hierarchy are left out of the editor's right-click menu and the palette when the file's language server cannot answer them, as VS Code does.
- Not chosen: greyed-out items, which VS Code does not show.

## Z690 (2026-10-07, step D45, the orchestrator, automode): LaTeX hovers, two extras, the status item's reads

- Chosen: both hovers kept where oculus's LaTeX support and the texlab language server each answer, since they show different things; the picture preview while typing `\includegraphics` and the Unicode math symbol completion built with texlab (D43), the symbols off by default as LaTeX Workshop ships them; the status bar's LaTeX item allowed to read the build and the file's root.
- Not chosen: dropping one hover, or leaving the two extras unbuilt (the lazy options).

## Z689 (2026-10-07, step PR4, the orchestrator, automode): Presenter pressed again during a talk

- Chosen: in the oculus desktop window, pressing Presenter again reloads the audience window only when it shows that the presentation ended; during a live talk it only brings the window forward.
- Not chosen: reloading the projector's page on every press, which flashes the slide and drops full screen (the lazy option).

## Z688 (2026-10-07, step PR4, the orchestrator, automode): the audience window after a reload

- Chosen: in the oculus desktop window, pressing Presenter again always brings back a live audience window, even after the presenter screen was reloaded; reloading the audience window itself keeps the talk going, and only closing it ends the presentation.
- Not chosen: leaving the projector stuck on "The presenter screen has ended." after a reload, or a reload of the audience window ending the talk (the lazy options).

## Z687 (2026-10-07, step D23b, the orchestrator, automode): Organize Imports

- Chosen: Organize Imports made to work for every language server that offers it; today it never reaches pyright or clangd, because the editor's built-in client does not ask for it.
- Not chosen: leaving it as it is (the lazy option), which leaves the command dead in every language.

## Z686 (2026-10-07, step D23b, the orchestrator, automode): the TypeScript and Svelte servers and the cross-file edit

- Chosen: the Svelte server runs at once in its safe mode and gets its full features only after you approve the repository's Svelte and Vite config files, asked again when they change; a new guarded rule that no repository code runs before that approval, with its test; renames in TypeScript reach the `.svelte` files through the Svelte team's TypeScript plugin; no background `npm` installs and no server logs in repositories; one shared list of what each server offers; History names an edit made by a language server, in the singular for one file.
- Not chosen: keeping the approval per folder, no test for it, splitting the step, renames that miss `.svelte` files (the lazy options).

## Z685 (2026-10-07, step PR4, the orchestrator, automode): how the presenter screen holds up

- Chosen: presenting survives switching tabs and pages and ends only on End, Esc, closing the audience window or the tab; the audience window notices the presenter page has gone at once, not by a timer, so a hidden presenter never ends the talk; one presenter per deck, a second Presenter press takes the audience over; switching deck ends the presentation; in the desktop app the audience window fills its display without blanking the others, is not opened twice, closes with the window that opened it, gets full screen, and Close Window closes it; P is named on the Presenter control and the first-slide hint, never on the projector; a click on the current slide moves on.
- Not chosen: the state kept only in the view (a page switch would end the talk), the 5-second silence rule, native full screen, leaving the desktop app's half to the landing look (the lazy options).

## Z684 (2026-10-07, step X3e, the orchestrator, automode): eight choices in the Files lists step

- Chosen: the desktop app's folder sheet ends when the page goes away, with its own test; the C++ AST and memory sections can be dragged like the other Files sections; every reader of the file-change notice skips folder-only changes; apps get the new fields and their guide says so; palette descriptions with no new file; refusal sentences keep their no-full-stop form; a folder that was missing is watched once it appears; the guide text goes to the `docs/` pages.
- Not chosen: the lazy versions of each (the AST and memory sections fixed, three readers only, the apps guide left wrong, the palette file squeezed, a missing folder never watched, `HELP.md` only).

## Z683 (2026-10-07, step D45, the orchestrator, automode): the PDF's new window, the SyncTeX click, LaTeX with texlab, Preview

- Chosen: Open in New Window gives a window holding the PDF tab alone (no rail, no status bar), in the desktop app and as a new ChromeTab; inverse search is Cmd or Ctrl and a click (or a double click, a setting), so a plain click still selects text; D45's LaTeX features stay on when texlab later serves the file; a PDF opens in Preview through the existing Open in Program item, `.pdf` mapped to Preview in the shipped config.
- Not chosen: opening the main page with the PDF tab active, or leaving the LaTeX and texlab overlap to whichever step finds it (the lazy options); a full workbench in the new ChromeTab; a plain click for inverse search.

## Z682 (2026-10-07, step D23b, the orchestrator, automode): rename, cross-file edits, symbols, hierarchies, TypeScript and Svelte

- Chosen: a language server's edit of files no tab holds is written to disk as one undoable change in History, open tabs edited unsaved; refused whole when another page has one of the files open, or it touches a library file, a file outside the roots, or creates, renames or deletes a file; F2 rename from every server; workspace symbols under `#` and Cmd+T in the palette; call and type hierarchy in the References view (Shift+Alt+H); the TypeScript server on oculus's own TypeScript; the Svelte server only after you approve running the repository's Svelte, as for pyright's interpreter.
- Not chosen: rename and cross-file actions left refused, or the TypeScript server on a repository's own TypeScript without approval (the lazy options); a new view for hierarchies.

## Z680 (2026-10-07, step PR4, the orchestrator, automode): the presenter screen's shape

- Chosen: a Presenter control and the key P turn the pane into the presenter screen (the slide, the next slide, the notes, the counter, the time of day, a timer with Pause and Reset) and open the audience window, the slide alone; in the desktop app the audience window goes full screen on the second display, in a browser it is a second browser window you move to the projector and press F in; either window's keys and a clicker move both; both draw the saved deck while presenting; End, Esc or closing the audience window ends it.
- Not chosen: a presenter screen in the browser only, or notes in a separate tab with no sync (the lazy options); a new channel of the desktop app to open the audience window, which a browser lacks; drafts drawn on the presenter only, which shows the presenter a slide the audience does not see.

## Z679 (2026-10-07, step D23c, the orchestrator, automode): a remembered cursor just after a word

- Chosen: the cursor goes to that place with nothing selected; a word is selected only when the cursor lies inside it.
- Not chosen: selecting the word that ends just before the cursor (the lazy option, it selects text the reader never pointed at).

## Z678 (1) (2026-10-07, step D23c, the orchestrator, automode): a remembered cursor past the end of its line

- Chosen: the cursor goes to the end of the line with nothing selected; the word under it is selected only when the remembered column lies inside the line.
- Not chosen: selecting the word that ends the line (the lazy option, it selects text the reader never pointed at).

## Z678 (2) (2026-10-07, step D23c, the orchestrator, automode): a library file reached through a link that is later pointed elsewhere

- Chosen: keep it as built. The library tab reads the file the link pointed to when the language server named it, and never any other file.
- Not chosen: refusing the read once the link points elsewhere, which refuses a file that is still exactly what the server named.

## Z678 (3) (2026-10-07, step D23c, the orchestrator, automode): the source tab's head comment, cut to fit the size limit

- Chosen: the comment gets back every sentence D23c removed, and code moves out of `Source.svelte` into a file beside it to stay within 520 lines.
- Not chosen: leaving the comment shortened (the lazy option, and against the rule that comments are never cut to fit a limit).

## Z678 (4) (2026-10-07, step D23c, the orchestrator, automode): what a link press selects in the file it opens

- Chosen: nothing, as before D23c. Only an open that names a symbol (go to definition, the Outline, References) selects its name.
- Not chosen: selecting the file's first word on every link press (the lazy option, a change nobody asked for).

## Z678 (5) (2026-10-07, step D23c, the orchestrator, automode): F4 and Shift+F4 through References results

- Chosen: each location opens with its word selected, the same as a press on the References row.
- Not chosen: going to the line only, which makes the key and the press differ.

## Z678 (6) (2026-10-07, step D23c, the orchestrator, automode): F12 into a library file too large or binary to show

- Chosen: F12 opens the read-only tab, which says why it cannot show the file.
- Not chosen: F12 doing nothing and saying nothing (the lazy option, as built).

## Z678 (7) (2026-10-07, step D23c, the orchestrator, automode): the exception to the dot-folder rule for Python's own install

- Chosen: the exception never applies when the Python install reports the home folder, the filesystem root or a folder holding the home folder, so `~/.ssh` and every other dot folder stay refused whatever the interpreter reports.
- Not chosen: leaving it as built, where an interpreter whose install is the home folder would open every dot folder in it (the lazy option).

## Z676 (2026-10-07, step D23c, the orchestrator, automode): where the keyboard goes after a press in the Outline

The question: D23c makes a press on a symbol in the Files view's Outline select the symbol's name in the editor. As built, the keyboard then stays in the Outline, where before D23c it moved into the editor.

- Chosen: the keyboard moves into the editor, as before; the new select command takes a flag for it that only the Outline sets, so the clangd AST view keeps the keyboard where it is.
- Not chosen: leaving the keyboard in the Outline (the lazy option, a change of behaviour nobody asked for).

## Z675 (2026-10-07, step PR3, the orchestrator, automode): an image dropped on a slide whose name holds a space

The question: PR3's builder found that an image named `my fig.png` is linked as `![my fig](<my fig.png>)`, a form the slide reader does not recognise, so the slide does not draw the image.

- Chosen: write a space and parentheses percent-encoded as well (`my%20fig.png`), the same way as `#`, `%` and `?`, fixed when PR3 lands.
- Not chosen: refusing names with spaces (the lazy option); a second repair round for a one-line change.

## Z674 (1) (2026-10-07, step PR3, the orchestrator, automode): the tests PR3 added that nothing asked for

The question: PR3's builder wrote four tests the plan's test rule does not allow (a test exists only for an entry of the guarded list): the print window's guard rows, the PDF export's address and file name, the palette's offered commands, and the source read that asks the server each time.

- Chosen: keep the print window's guard rows, since they test the safety rule that the print window may call nothing (G47), and book them on that entry; delete the other three, since a failure of any of them is seen at once and loses nothing.
- Not chosen: keeping all four (the lazy option, and it breaks the test rule).

## Z674 (2) (2026-10-07, step PR3, the orchestrator, automode): no test that the print window stays out of the saved window state

- Chosen: no test. The hidden window that prints a deck is built in `print.ts` and never passes through the code that saves window sizes and full screen, so it cannot be saved.
- Not chosen: a test over every window, whose failure would cost nothing lasting.

## Z674 (3) (2026-10-07, step PR3, the orchestrator, automode): an image dropped on a slide whose name holds #, % or ?

The question: an image named `fig#1.png` is copied beside the slide, but the link written into the slide reads `fig#1.png`, which the browser reads as `fig` plus a page anchor, so the image does not show.

- Chosen: write those three characters percent-encoded in the link (`fig%231.png`), so the file keeps its name and the image shows.
- Not chosen: refusing such names (the lazy option: a legal file the reader dropped is refused).

## Z674 (4) (2026-10-07, step PR3, the orchestrator, automode): undo of a slide action after the change log is trimmed

The question: one slide action (New Slide, Delete, an image drop) writes several records to the change log, and its undo takes them all back together. The log is trimmed to its last 500 records, and the trim can cut through one action, after which its undo takes back only part of it (a slide file trashed while the deck still lists it).

- Chosen: the trim keeps whole actions, moving its cut back to the first record of the action it falls inside.
- Not chosen: refusing the undo of an action that lost records (the action can then never be undone); leaving it (the lazy option).

## Z674 (5) (2026-10-07, step PR3, the orchestrator, automode): the History row of a slide reorder

- Chosen: the row reads "order" beside the kind "deck order", in place of "order / order".
- Not chosen: naming it by the deck's file, which the kind column already says.

## Z674 (7) (2026-10-07, step PR3, the orchestrator, automode): three fields PR3 added to the deck data the page receives

- Chosen: keep them as built. A slide's source carries the entry and the line it comes from, and a deck carries its `order:` list; only the Present view reads them, for Edit Slide and the order rows.
- Not chosen: removing them, which removes Edit Slide's jump to the line.

## Z673 (1) (2026-10-07, step D23c, the orchestrator, automode): the test case for a library opened read-only

The question: D23c opens a library file outside every folder oculus serves as a read-only tab. Its first test case, F12 on `os.path.join`, lands on the copy of Python's type descriptions pyright ships inside oculus's own folder, which is inside the hub, so it opens as an ordinary tab and tests nothing of D23c.

- Chosen: the case becomes F12 on `idlelib` (`import idlelib` in a hub Python file), which lands in the Python install under `~/.pyenv`, outside the hub, and must open read-only.
- Not chosen: opening files inside oculus's `node_modules` read-only too (a different rule from the one D23c builds).

## Z673 (2) (2026-10-07, step D23c, the orchestrator, automode): the safety rule against dot folders

The question: D23c's brief refuses to open any file whose path has a folder starting with a dot, so a language server can never make oculus show `~/.ssh/config` or `~/.claude`. The Python install lives in `~/.pyenv/versions/3.13.4`, so the rule refuses every Python library on this machine and F12 into a library does nothing.

- Chosen: one exception. A file under the Python install pyright already reports (`sys.prefix` and `sys.base_prefix`) is allowed for the pyright server that named it. Every other dot folder stays refused.
- Not chosen: the rule as written (no Python library opens, the lazy option); a setting listing allowed folders (a new config key to keep); a fixed list of refused dot folders such as `.ssh` and `.aws` (any folder not on the list opens, `~/.claude` among them).

## Z673 (3) (2026-10-07, step D23c, the orchestrator, automode): three build details

The question: three points the builder proposed, none visible to the reader.

- Chosen: `held.ts` and `watch.ts` move into a subfolder `server/machine/lsp/held/`, since the language server folder is at its 10-item limit; the page learns which folder and language a library file belongs to from its own request, so no new message between server and page is added; a small editor command selects the word at the position a file is opened at.
- Not chosen: a new message from the server naming the folder and language of each library file (more protocol for a fact the page already has).

## Z671 (2026-10-07, step D45, Axel)

Ruled by Axel, so not an automode choice: a PDF opens four ways. "Open in New Tab" (a new OculusTab with oculus's PDF viewer); "Open in New Window" (a new oculus window holding that OculusTab: a ChromeTab with oculus in Chrome, a new oculus desktop window with the oculus desktop window); "Open in Browser" (a ChromeTab with Chrome's PDF viewer, the existing "Open in Browser Tab" renamed); the Preview program. A click on a word in oculus's PDF viewer opens the `.tex` at that line in oculus. Replaces the automode names "Open in Default Browser" and "View LaTeX PDF in Default Browser" and the ChromeTab-only viewer page.

## Z672 (1) (2026-10-07, step M8, the orchestrator, automode): one name for a reference to another file

The question: a field whose allowed values come from another file is marked three ways: `options_from:` in the hub's 16 `schema:` blocks, `from:` in `manifest-schema.yml`, `values_from:` in `options.yml`.

- Chosen: `from:` everywhere; the code that reads it, the apps interface's `optionsFrom` (`docs/apps.md`) and the cockpit self-test change with it.
- Not chosen: the three names kept (the lazy option).

## Z672 (2) (2026-10-07, step M8, the orchestrator, automode): what the word after from: names

The question: today `options_from: people` means the file `registries/people.yml` and `options_from: venue_categories` a list inside `vocab.yml`, and the line does not say which.

- Chosen: a registry by its name (`from: people`), a vocab list with a prefix (`from: vocab.venue_categories`).
- Not chosen: the file path and key written out in every schema; the bare words as today (the lazy option).

## Z672 (3) (2026-10-07, step M8, the orchestrator, automode): fields that apply only sometimes

The question: conditions such as "deadline is for conferences" live only in help text, which no program reads.

- Chosen: a `when:` key, for example `when: { category: conference }`; `required: { when: ... }` for a field required only then; a condition on a project's tier written as a path, `when: { path: projects/archive/** }`.
- Not chosen: a text expression (a small language to keep); raw JSON Schema `if`/`then` in the YAML (unreadable); conditions left in help text (the lazy option).

## Z672 (4) (2026-10-07, step M8, the orchestrator, automode): two names in oculus's settings catalog

The question: `options.yml` says `description:` and `values:` where every other schema says `help:` and `options:`.

- Chosen: renamed to `help:` and `options:`.
- Not chosen: kept and translated in the code (the lazy option).

## Z672 (5) (2026-10-07, step M8, the orchestrator, automode): where the three missing descriptions go

The question: `registries/career.yml`, `feeds/literature-radar.yml` and the side projects' `project.yml` have no field description.

- Chosen: career and the radar get a `schema:` block at their top, as the other 16 hub files have (career's with fields nested under its sections); the side projects, spread over nine folders, share `config/catalogs/side-project-schema.yml`.
- Not chosen: all three in `config/catalogs/` (over its 10-item limit, forcing a subfolder); one combined file (each description away from its file).

## Z672 (6) (2026-10-07, step M8, the orchestrator, automode): the Findings view follows the same rules as the editor

The question: whether a value the editor underlines is also a finding in the Findings view and fails the test that holds the real hub to zero findings.

- Chosen: the hub is checked through the same descriptions with ajv 8.20.0 (MIT) as a new dependency, in place of the hand-written reference table in `validate.ts`.
- Not chosen: a hand-written second copy of the rules in `validate.ts`; underlining in the editor only (the lazy option).

## Z672 (7) (2026-10-07, step M8, the orchestrator, automode): the entries in the hub's data the new checks flag

The question: six things in the data break the rules once a program checks them.

- `pmc-patients` in `registries/data.yml` has `access: public`: becomes `open`, which its own notes describe ("Public, no data use agreement"). Not chosen: a fifth value `public`.
- `outcome` and `doi` on 18 projects outside the archive: allowed on every project, the schema's "Archive (archive tier)" section renamed. Not chosen: moving the text to a new field; deleting it (the lazy option).
- The journal `hcin` has `timing`, `deadline` and `call` for a topical collection: these three allowed on every venue, the month fields conference-only. Not chosen: dropping them (loses the 2026-12-02 deadline).
- The Graz BCI event has `role: present` and no `link`, a co-author presenting: a new role value for a talk a co-author gives, set on it, `link` kept required for a talk Axel gives. Not chosen: `link` optional for every talk (nothing checks his own talks have slides).
- `kuleuven-thesis`, `uhasselt-thesis` and `xai-nl` have no `category`: `thesis` and `meeting` added, the two theses take `thesis`, XAI-NL `meeting`. Not chosen: `journal` or `conference` (false); `category` optional (the lazy option).
- Eight retrieval methods are in use while `data.yml:9` names four, and `tools/data/redownload.py` skips `direct` and `script`: the eight become the allowed list, the comment is rewritten, and `redownload.py` handles `direct` and `script`. Not chosen: the script left skipping those 5 datasets (the lazy option).

## Z672 (8) (2026-10-07, step M8, the orchestrator, automode): which YAML files M8 covers

The question: the files M8's line names, or every YAML file the editor opens.

- Chosen: also the 26 deck `present.yml` files (their description after PR3 lands) and `.oculus/cpp.yml`.
- Not chosen: only the files the line names (the lazy option).

## Z655 (2026-10-06, step PR2)

The question: the transition slide's hint belongs in the foot with no lede (brief part 4), but a section slide's foot is the text after its numbered list (part 1), and the transition has no list.

- Chosen: (d) a section slide may carry `foot:` in its front matter, the key the summary and grid entries of `order:` already use; the transition carries its hint there with no cards, which draws the old slide exactly.
- Not chosen: (a) four numbered cards the builder wrote (words the deck never had, repeating the foot); (b) the hint as the lede (the foot unmet); (c) a text slide (the legend lost).

## Z667 (2026-10-06, step PR3, Axel)

Ruled (a): PR3's builder rewords the 40 carried deck lines by hand in its worktree copies of the 8 files its brief names, and `agents/spec.md:101` gains the sentence that allows hub text a ruling asks to have reworded, each line listed before and after and read by the reviewer. Not chosen: (b) a step of its own; (c) Axel rewords them (the lazy option).

## Z668 (2026-10-06, step PR3, the orchestrator, automode)

PR3's brief, closing its brief check: the `deck-edit` acts `new`, `duplicate`, `delete`, `image`, `create`, `outline`, with `create` and `outline` in the body's shape; the write kind keeps the name `deck-edit` and the line-edit module `server/edit/deck-edit.ts` keeps its own; an image goes into the folder of the slide's file (the folder the reader resolves images against, the deck's folder for every deck on the tree); a project deck's PDF is named after the project folder (`btfno/present/btfno.pdf`), a root's own deck after the root's folder; the slide heading of New Slide comes from the catalog; G1 gets no row (the deck POST is a read, the write route's row covers every body), the desktop and drop cases are looks at landing. Not chosen: renaming the kind to `deck-file` (the two names never meet a reader); the image in the deck's folder linked with `../` (a link that breaks when the slide file moves); `present/present.pdf` for every project (the lazy option: thirteen PDFs of one name).

## Z666 (2026-10-06, step PR3, the orchestrator, automode)

PR3's brief takes six choices, each its recommendation: the slide actions in a slide's right-click menu and the palette, Export to PDF the one new toolbar control; one write kind `deck-edit`, one record per file with its text before and after, undone as one step; `deck-slides` carries several lists and `order:` in one request applied as one edit, so a move across groups is never half done; the live drawing is a POST of the drafts to the deck route, read on the server; the names `slide-<n>.md`, `<stem>-copy.md`, an image's own name then `-2`, `<stem>-slides/`, `<deck folder name>.pdf`; the PDF written through the ops upload, recorded and undone. Not chosen: a toolbar button per act (crowds the reader's controls); a write per file (an act could leave a file and its `order:` entry out of step); one write per group (the lazy option: the existing write kept unchanged, and a move across groups could be half done); a second slide builder in the page (it would draw differently from the server); a file written by the desktop host (outside the change log).

## Z665 (2026-10-06, step PR3, Axel)

PDF export with no new dependency: the slides printed through the browser, the desktop app writing the file with Electron's `printToPDF`. Not chosen: a driven Chromium (playwright-core, puppeteer-core); rasterised pages (modern-screenshot with jsPDF, the lazy option).

## Z664 (2026-10-06, step PR3, Axel)

The 38 carried slide lines with a spaced hyphen are reworded to the prose rule in PR3. Not chosen: keeping them (the lazy option).

## Z663 (2026-10-06, step PR2)

`start.test.ts` 'asks the default port ... starts no second server', red on main's head without PR2: the orchestrator finds the cause read-only and its fix goes into D23's landing as a fix at landing when small, otherwise into the brief of the next step that changes `src/desktop/`. Not chosen: leaving the red test (the lazy option).

## Z662 (2026-10-06, step PR2)

PR2's look on a scratch oculus over the gate's build (port 8793, its own HOME, engine config and local.yml, Z507's form), because Axel's server on 8790 runs the server code of before the landing and answers the old deck shape until it restarts. Not chosen: no look (the lazy option); a restart of Axel's server (his hands).

## Z661 (2026-10-06, step D23)

D23's B1 and St4: a root that stops being served sends `failed` with a new code `root_gone` for each ended server, and a tab still open under it is served again when the root returns; a localhost socket is not a network wait, so the socket tests stay untagged. Not chosen for B1: the status left at `ready` (the lazy option).

## Z660 (2026-10-06, step D23)

D23's wire: `approve` (page to relay, an interpreter the adapter listed) and `legend` (relay to page, clangd's token legend) join Z496's UV-2 vocabulary, as built. Not chosen: (b) an HTTP approve route and the legend inside `state`, more code for the same effect.

## Z659 (2026-10-06, step D23)

D23's case 47: pyright alone peaks at 513 to 553 MB on this machine and through the relay at 532 to 562 MB; the brief's 320.0 MB was wrong and is corrected in the report; no code change, since nothing in D23 causes the size. No option is lazy.

## Z658 (2026-10-06, step D23)

D23's case 46: a root key holding `/` is percent-encoded twice in the page address, as built, and DESIGN.md:438 says so. Not chosen: (b) such a root refused (the lazy option, a hand-edited `workspaces.json` allows it); (c) an opaque root id on the wire, unreadable in logs.

## Z657 (2026-10-06, step D23)

D23's case 45: a changed `lsp` key ends every held server; one a page has documents open in starts again at once under the new folder, the rest on their next document; DESIGN.md:250 says both. Not chosen: (b) every server on its next request, which leaves an open tab without features until the reader acts; (c) the build as it is, which respawns orphans and failed servers (the lazy option).

## Z656 (2026-10-06, step PR2)

The question: PR2's last review finds Z653's tab identity short in three places (the deck menu can leave two tabs on one deck; Open Presentation on the portfolio's own folder opens a second portfolio tab; a deck at a root's own folder shows a "." crumb and a path ending in "/."), and Present tabs of a folder deck now draw a breadcrumb bar and file items in their tab menu.

- Chosen: all three fixed at landing; the breadcrumb bar and file items kept, as an Open LaTeX tab has them, and stated in the report.
- Not chosen: a later step for the three (the lazy option); the breadcrumb bar removed from Present tabs (unlike Open LaTeX, against item 6).

## Z654 (2026-10-06, step Q125)

The question: after its last repair round, Q125's review still finds about 60 DESIGN.md items outside Apps that repeat a guide, a head comment or another item, so item 5 (DESIGN.md states each decision with its reason, in a few sentences) is short. The round cap allows no further round.

- Chosen: (a) Q125 lands after Axel's read, its small findings fixed at landing, and a new step Q126, next after it, reduces the listed items from the review's per-item list.
- Not chosen: (b) a third round (the cap forbids it); (c) the reduction done by the orchestrator at landing (a builder's work, not a fix); (d) Q125 landed with the repeats left (the lazy option).

## Z653 (2026-10-06, step PR2)

The question: brief item 5 puts a Present deck's `root` and `path` in the pane's instance state, and item 6 says Open Presentation opens a deck "as Open LaTeX does", which gives each file its own tab through `{ root, path, label }` in the tab's layout state. Built to item 5, a second Open Presentation re-points the pane's one Present tab (the review over PR2's round 1, Behaviour 1).

- Chosen: (a) `root` and `path` in the tab's layout state beside `label`, so each deck has its own tab and pressing a deck already open focuses it; `slide`, `overview` and `recent` stay in the instance state.
- Not chosen: (b) both in the instance state, one Present tab per pane re-pointed to each deck (the lazy option, already built).

## Z651 (2026-10-06, step PR2)

The question: points PR2's brief check found the brief and the ruled design leave open or state wrongly.

- Chosen: a count counts every slide of a group's members, placed or not, as the design says; the key hint drawn by Present in the foot of every deck's first slide, since no key catalog exists; the Present deck menu also lists the decks opened in that pane before; a summary member with no project slide gives a row with empty mechanism and headline and no finding; a project carries `deck?` (its `present/` folder) for apps in place of `present?`; the `deck-slides` write carries the list it was read from and refuses a changed file; the two old `deck` records keep their History name and their undo is refused; a domain missing from `vocab.yml` is a finding drawn in the neutral tone; the archived `hccnet-fl` and `fed-faithful-ecg` slides become their own decks; the malformed-deck cases are quoted runs, not tests, since no guarded entry covers a malformed deck.
- Not chosen: the key hint on the title slide only (a deck without a title slide would show none); deleting the archive's `PRESENT.md` files (loses the HCCNet-FL slide); widening G32 to malformed input, which is Axel's wording to rule.

Where it is built: PR2. Booked in `plan.md` Rulings and `agents/briefs/PR2.md`.
## Z649 (2026-10-06, step PR2)

The question: the deck format Axel ruled leaves open how a later slide in a file takes its own kind and notes, how the general kinds are written in Markdown, how a deck is named in `slides:`, and the words that replace the hand-typed counts and domain lists.

- Chosen: Slidev's convention for a slide's own front matter (YAML right after the `---`, closed by `---`); `|||` splits two columns; a section's numbered list draws as cards; a deck is named by its folder, or by its project for a `present/` folder; "A dozen active projects..." becomes "{{pillars.count}} pillar projects and {{more.count}} more."; the transition becomes "{{more.count}} more, same backbone"; both summary foots lose their domain lists; new ideas start `nascent`; a project card opens that project's own deck.
- Not chosen: one front matter per file, so a second slide could carry no notes for PR4's presenter screen; keeping the hand-typed lines, which the ruled design removes.

Where it is built: PR2. Booked in `plan.md` Rulings and `agents/briefs/PR2.md`.

## Z648 (2026-10-06, step PR2)

The question: a library for the Markdown slide decks, under `libraries: check`.

- Chosen: the split written by hand (about 30 lines over the existing `splitFrontmatter` and `yaml`), the slides drawn by oculus's Present parts.
- Not chosen: `@slidev/parser` (it would replace only the roughly 50-line split, and brings Slidev's own rules for the decks, such as a slide's last HTML comment taken as notes and a leading yaml code block taken as front matter, which any upgrade can change, and `@slidev/types` with Vue, Monaco, Mermaid and Vite plugins as dependencies); `@marp-team/marp-core` and `reveal.js` (would replace the Present view PR1 just built); `gray-matter` and `front-matter` (front matter is already split by oculus).

Where it is built: PR2.
## Z647 (2026-10-06, step E4g)

The question: E4g's round fix selects an asking app's tab in its pane, but a tab on a page not on screen stays unseen while the app's call waits, and DESIGN.md and the apps guide say the reader sees it.

- Chosen: (a) the question switches to the page that holds the tab before selecting it, as the status bar's jump to an unsaved file does.
- Not chosen: (b) DESIGN.md and the guide narrowed to "selected in its pane", leaving the question unseen, the lazy option.

Where it is built: E4g's landing. Booked in `plan.md` Rulings.

## Z646 (2026-10-06, step Q125)

The question: Q125's builder handed back at its first run: the brief named three guides, so about 100,000 of HELP.md's 165,450 characters (the window, the views table's detail, files and search, terminals and commands) had no destination, and HELP.md and DESIGN.md would each have been cut because the other said a behaviour, leaving it only in code comments.

- Chosen: (a) four more guides under `docs/` (Window, Views, Files and search, Terminals and commands), each the one home of its concern's user-visible behaviour; DESIGN.md keeps the decisions and points to them; every guide a tab of the Help page, chords to h9 (`agents/briefs/Q125-cases.md`).
- Not chosen: (b) the detail kept in HELP.md, which leaves the manual as long as it is, against Z636, the lazy option for HELP.md; (c) the detail dropped where DESIGN.md or a head comment says it, which loses what a reader needs, the lazy option for the facts.

Where it is built: Q125. Booked in `plan.md` Rulings.

## Z643 (2026-10-06, step Q125)

The question: Q125 moves HELP.md's developer sections, which hold the nine diagrams, into README.md and DESIGN.md. The Help view draws diagrams only for the manual (`server/content/docs.ts`, `renderManualParts`; `views/system/help/Diagram.svelte`), so the diagrams would leave oculus, and the guides under `docs/` need a place to be opened.

- Chosen: (a) the Help group lists the Configuration guide (h8), the Source Control guide (h9) and DESIGN.md as Design (from the catalogue, no chord, a chord holding one digit), and the doc view draws DESIGN.md's diagrams in the page's text colour as the manual's are drawn now.
- Not chosen: (b) the diagrams leave the Help view and the code that drew them is removed, which drops a view of the architecture Axel has in oculus; (c) the diagram code kept with nothing using it, the lazy one.

Where it is built: Q125. Booked in `plan.md` Rulings.

## Z641 (2026-10-06, step PR1)

The question: PR1's step line asks for "a key" and a control, and names no key, no label and no time for the pointer.

- Chosen: (a) `F` toggles full screen and Esc leaves it; the control is labelled Present; Space, Page Down and the right arrow move on, Shift+Space, Page Up and the left arrow move back; a click on the slide moves on, a click on a link or a control does not; the pointer hides after 2 s at rest.
- Not chosen: (b) F5, PowerPoint's key, which a browser tab takes as a reload when the deck does not hold the focus; (c) Cmd+Enter, Google Slides' key, a chord where the deck's other keys are single letters. No option was the lazy one.

Where it is built: PR1. Booked in `plan.md` Rulings.

## Z629 (2026-10-06, step O30)

The question: O30, O30's landing look runs the unpackaged app from the gate on a scratch hub, a scratch HOME and a scratch tmux socket, on port 8817, photographs each window with `screencapture -o -l <window id>` and reads each photograph, then quits the app; no window is driven through the remote debugging port, which the runner refused. The cases that need a press, a drag or a key are booked as not looked at.

- Chosen: (a) the look by photographs of the windows.
- Not chosen: (b) no look, the lazy one.

Where it is built: O30's landing. Booked in `plan.md` Rulings.

## Z628 (2026-10-06, step O30)

The question: O30, the three per-case limits of `tests/checks/diagrams/diagrams.test.ts` (:85, :111, :826) are dropped, so the tree checks follow their documented no-limit rule (`vite.config.ts:34-36`, README.md:17) and a red there is a finding of the tree, never machine load; built by step Q124.

- Chosen: (a) drop the three limits.
- Not chosen: (b) keep them and rerun the tree checks alone after a red from load, the lazy one.

Where it is built: step Q124. Booked in `plan.md` Rulings.

## Z627 (2026-10-06, step O30)

The question: O30, the app's build from the checkout writes into folders of its own (an `outDir` and an adapter `out` the app passes to `vite build`, the server told where its handler is by a flag), listed in `.gitignore` and DESIGN.md's tree, so a start never meets another build in the same checkout; built by step O30b after O30 lands. The folder names and the flag are chosen in O30b's brief and listed under its decisions.

- Chosen: (a) folders of the app's own.
- Not chosen: (b) leave it and rely on the landing's lane order, the lazy one.

Where it is built: step O30b. Booked in `plan.md` Rulings.

## Z621 (2026-10-06, step O30)

The question: O30, a pane in an editor's alternate screen is given to an attaching page in the grid's alternate buffer, the normal buffer keeping the shell's text, so the editor draws full screen and leaving it brings the shell's text back; built by step Q123.

- Chosen: (a) switch to the alternate buffer and keep the normal buffer's capture.
- Not chosen: (b) the alternate buffer only, which loses the shell's text when the editor exits; (c) leave it, the lazy one.

Where it is built: step Q123. Booked in `plan.md` Rulings.

## Z620 (2026-10-06, step O30)

The question: O30, a test for the terminal modes given to an attaching page needs a guarded entry.

- Chosen: (a) the entry and its test, built by step Q123; the entry's words are raised to Axel as Z630, since guarded entries are his.
- Not chosen: (b) no entry, the diagnosis's runs standing as the proof, the lazy one.

Where it is built: step Q123. Booked in `plan.md` Rulings.

## Z626 (2026-10-06, step A3)

The question: A3, the commit inside the record's lock reads `schedules.yml` again and refuses 409 `entry-changed` when its text differs from the text the save planned from, so a hand edit made during the lock wait is never overwritten.

- Chosen: read again inside the lock and refuse on a change.
- Not chosen: (b) plan the edit inside the lock, which reworks `planEdit`'s callers for the same effect; (c) keep it, the lazy one.

Where it is built: A3's landing. Booked in `plan.md` Rulings.

## Z625 (2026-10-06, step A3)

The question: A3, a record change that fails after `schedules.yml` was committed writes back the text the save read, so a 500 `record-unwritten` means nothing was saved and HELP.md:25 holds.

- Chosen: (a) write the read text back.
- Not chosen: (b) drop the record key of a new entry before the commit, which covers only the new-entry path; (c) keep it and state the window, the lazy one.

Where it is built: A3's landing. Booked in `plan.md` Rulings.

## Z623 (2026-10-06, step A3)

The question: A3, the builder's shapes stand: the word `record-unwritten`, the `schedule` payload's `ScheduleRow.unchosen`, and the dialog's empty task choice and Run unattended box's third state with their words.

- Chosen: keep them.
- Not chosen: (b) drop `unchosen` and name only the first problem, which leaves an entry's second problem unfixable from the dialog, the lazy one.

Where it is built: A3's landing. Booked in `plan.md` Rulings.

## Z622 (2026-10-06, step A3)

The question: A3, a command entry whose `unattended` value does not read takes off on any save, since the dialog draws no Run unattended box for a command and off is the one value a command takes; HELP.md:25 and DESIGN.md:138 say so in one clause each.

- Chosen: (a) keep the behaviour and state it.
- Not chosen: (b) skip the key for a command, which brings back a Save that closes with the problem still there; (c) leave it unstated, the lazy one.

Where it is built: A3's landing. Booked in `plan.md` Rulings.

## Z619 (2026-10-06, step O30)

The question: the paste mode, and every other mode a program sets, is lost on each new attach of a terminal grid (a reconnect after a Restart, or a page switch), a defect on main before O30. Where is it fixed?

- Chosen: (a) at O30's landing, with the diagnosis's fix in `sessions.ts` and `channel.ts` and its two doc sentences, since O30's HELP.md promises running terminals survive a Restart.
- Not chosen: (b) a step of its own after O30, which ships O30's promise broken until then, the lazy one.

Where it is built: O30's landing. Booked in `plan.md` Rulings.

## Z618 (2026-10-06, step A3)

The question: A3 gets the plan's extra repair round: A3.md item 4 (G46, close() starts nothing) is violated in `launch` and item 3's S19 window stays open through Z614, both too large for landing; the review's other findings go in the same round.

- Chosen: an extra round.
- Not chosen: (b) fix at landing, which is too large for the landing and leaves Z613 and Z614 unreviewed, the lazy one.

Where it is built: A3's repair round 2 (`agents/briefs/A3-round2.md`). Booked in `plan.md` Rulings.

## Z617 (2026-10-06, step A3)

The question: A3, the builder's words stand: `schedules-unwritten` for a schedules file that could not be written, and the sentence of `server-stopped`; `ui.answer_unreachable` becomes the one key for "The server did not answer.", read by the command bar too.

- Chosen: keep the words and fold the duplicate sentence into one key.
- Not chosen: (b) keep both keys, the lazy one, which lets the tray and the command bar drift.

Where it is built: A3's repair round 2 (`agents/briefs/A3-round2.md`). Booked in `plan.md` Rulings.

## Z616 (2026-10-06, step A3)

The question: A3, a run record naming a reason this version does not know shows the catalog sentence `outcome_failed_unknown` instead of the raw word; `outcome_failed_bare` stays for a run with no reason.

- Chosen: a catalog sentence for an unknown word.
- Not chosen: (b) keep showing the raw word, against spec.md's catalog rule, the lazy one.

Where it is built: A3's repair round 2 (`agents/briefs/A3-round2.md`). Booked in `plan.md` Rulings.

## Z615 (2026-10-06, step A3)

The question: A3, an entry the dialog cannot write (neither the byte patch nor the rendered entry holds) is refused 409 with `entry-unwritable` and the sentence "The entry \"{name}\" cannot be changed from here; edit schedules.yml by hand."

- Chosen: a word of its own with a sentence that tells the reader what to do.
- Not chosen: (b) reuse `entry-changed`, whose "try again" cannot help; (c) leave the 500, the lazy one.

Where it is built: A3's repair round 2 (`agents/briefs/A3-round2.md`). Booked in `plan.md` Rulings.

## Z614 (2026-10-06, step A3)

The question: A3, a save that renames or drops a record entry holds the record's lock across the commit: lock, check the record reads, commit schedules.yml, change the record, release; a lock held past LOCK_WAIT_MS refuses before any write with `record-locked`.

- Chosen: (a) hold the lock across the commit.
- Not chosen: (b) keep commit-first with new words for the failure, which leaves the catch-up window of S19 open; (c) keep it, the lazy one.

Where it is built: A3's repair round 2 (`agents/briefs/A3-round2.md`). Booked in `plan.md` Rulings.

## Z613 (2026-10-06, step A3)

The question: A3, a dialog field whose value carries a problem (an unknown task, a wrong flag) opens with no value chosen and asks for one; the server treats a value sent for such a key as a change and compares it with the raw value, so a Save can correct it while an untouched key keeps its bytes.

- Chosen: (a) the field opens empty and the server compares a sent value for a problem key with the raw value.
- Not chosen: (b) compare every key with the raw value, which rewrites keys the reader did not touch against Z609; (c) keep it, the lazy one.

Where it is built: A3's repair round 2 (`agents/briefs/A3-round2.md`). Booked in `plan.md` Rulings.

## Z612 (2026-10-06, step O30)

The question: a one-line terminal paste closed by a line break asks "Paste 1 lines into the terminal?", while HELP.md says only a paste of several lines asks.

- Chosen: (b) keep asking for any paste that holds a line break, with a singular question for one line and HELP.md saying so, since the pasted line runs the moment it is sent.
- Not chosen: (a) let a one-line paste through without a question; (c) change only the HELP sentence and leave "1 lines", the lazy one.

Where it is built: O30's landing. Booked in `plan.md` Rulings.

## Z611 (2026-10-06, step A3)

The question: the diagnosis found A3's one red run was a tree check timing out at vitest's default 5000 ms under machine load, because the brief ran it through a direct `npx vitest run`; it offered a `checks` project in `vite.config.ts` with no time limit, or a change to the brief's command.

- Chosen: (a) briefs run tree checks inside `npm run test:checks`, the project's own way with no limit; A3's verify item 2 split so.
- Not chosen: (b) remove the per-test limit for `tests/checks` in `vite.config.ts`, which widens a limit to make a check pass, against the hub rule on loosening a threshold, so it was filtered out; (c) rerun item 2 until green, the lazy one.

Where it is built: A3's repair round 1 item 10; every later brief. Booked in `plan.md` Rulings.

## Z610 (2026-10-06, step A3)

The question: a server stop between a schedule's claim and its launch leaves the run `started` with no terminal, and that due time never runs.

- Chosen: (a) record the run `failed` with `server-stopped`, the due time handled.
- Not chosen: (b) release the claim so the due time runs at the next start, which can start a run hours late; (c) leave it. The lazy one was (c).

Where it is built: A3's repair round 1 (`agents/briefs/A3-rebuild-round1.md`). Booked in `plan.md` Rulings.

## Z609 (2026-10-06, step A3)

The question: Pause and Resume rewrite a whole entry from its normalised reading, turning `task: radar` into `task: litwatch` and dropping comments and unknown keys; DESIGN says a pause or resume refuses on `record-unread` though it writes no record.

- Chosen: (a) edit the entry's node in place, compare raw lists; pause and resume refuse only on `schedules-unread`, and DESIGN says so.
- Not chosen: (b) hide Pause on a row with a problem, which leaves comments and key order lost on every other row. The lazy one was (b).

Where it is built: A3's repair round 1 (`agents/briefs/A3-rebuild-round1.md`). Booked in `plan.md` Rulings.

## Z608 (2026-10-06, step O30)

The question: O30 put `install.ts` directly in `state/shared`, which the import order check does not place.

- Chosen: (a) its own folder `state/shared/page`, registered in `INNER`.
- Not chosen: (b) merge it into `words/appearance.ts`, a poor fit of concern. Neither was the lazy one; (b) blurs a folder.

Where it is built: O30's extra round 2. Booked in `plan.md` Rulings.

## Z607 (2026-10-06, step O30)

The question: G48's rewritten `start.test.ts` shows windows and takes focus when the landing list runs it, its cleanup can hang, and one Quit check cannot fail.

- Chosen: (a) rows read from main-process recorders, no window shown, a cleanup with a fallback, the Quit row checks the server pid.
- Not chosen: (b) leave the test out of the landing run, which loosens a check. The lazy one was (b).

Where it is built: O30's extra round 2. Booked in `plan.md` Rulings.

## Z606 (2026-10-06, step O30)

The question: Restart reloaded every window to hand over the new write token, losing undo history, open dialogs and scroll, and reloading at the old port after a port move.

- Chosen: (a) the page recovers on its own: socket reconnect and a 403 re-run the load and retry; no reload.
- Not chosen: (b) keep the reload and point it at the new address; (c) a bridge event from the main. The lazy one was (b).

Where it is built: O30's extra round 2. Booked in `plan.md` Rulings.

## Z604 (2026-10-06, step E4)

The question: `color-scheme: dark` on the dark themes leaves an app with no scheme of its own on a white backdrop, and a light theme lets an app follow the system's dark mode.

- Chosen: (a) `color-scheme: light` on the base body, and `oculus.js` sets `light dark` on the app's root unless the app sets its own.
- Not chosen: (b) keep Z593 as built, so the defect it names stays. The lazy one was (b).

Where it is built: E4's landing. Booked in `plan.md` Rulings.

## Z603 (2026-10-06, step E4)

The question: an app's Confirm takes the keyboard on its Confirm button, so an Enter typed into the app confirms an address the app chose.

- Chosen: (a) an app's Confirm opens on Cancel.
- Not chosen: (b) the Confirm button ignores presses for a moment after it opens, a timing guard; (c) leave it. The lazy one was (c).

Where it is built: E4's landing. Booked in `plan.md` Rulings.

## Z602 (2026-10-06, step E4)

The question: round 2's drops left 14 of E4.md's cases with no row, against Z600's text that the case list is the least a table holds.

- Chosen: (a) restore those inputs at landing.
- Not chosen: (b) accept the drops and narrow E4.md's case list. The lazy one was (b).

Where it is built: E4's landing. Booked in `plan.md` Rulings.

## Z601 (2026-10-06, step E4)

The question: the app-store table's brief title names a 405 answer that round item 13 removed.

- Chosen: (a) the title drops "405".
- Not chosen: (b) keep a title no row can meet.

Where it is built: E4's extra round 2. Booked in `plan.md` Rulings.

## Z600 (2026-10-06, step E4)

The question: E4's tables hold rows beyond the cases each brief line lists.

- Chosen: (a) keep every row that gives a different outcome of the table's unit, as the test rule allows; drop a row that repeats an outcome.
- Not chosen: (b) cut each table to the listed cases, which drops the rows that prove round item 12's new answers. The lazy one was neither; (b) loses proof.

Where it is built: E4's extra round 2. Booked in `plan.md` Rulings.

## Z599 (2026-10-06, step E4)

The question: Z595 sent an app's outside link to a browser tab, but the bridge runs in the app's realm, so an app could open any address it builds and carry what it read out in it.

- Chosen: (a) `open({ url })` with a Confirm showing the whole address before a browser tab opens; a link no longer kills the frame.
- Not chosen: (b) leave links killing the frame, with Reload. The lazy one was (b). Z595 is replaced.

Where it is built: E4's extra round 2. Booked in `plan.md` Rulings.

## Z598 (2026-10-06, step O30)

The question: the app lets through only six named Chromium switches, where the brief says every Chromium switch passes.

- Chosen: (a) every `--name` or `--name=value` that is not an oculus flag passes to Chromium; only a positional argument or a wrong oculus value gets the dialog.
- Not chosen: (b) keep the list of six, which refuses `--lang=nl` and every other switch. The lazy one was (b).

Where it is built: O30's repair round 1. Booked in `plan.md` Rulings.

## Z597 (2026-10-06, step O30)

The question: four test files of O30 hold tests no `guarded.md` entry names.

- Chosen: (a) delete them; each behaviour is shown by a run in the report.
- Not chosen: (b) new guarded entries, which need Axel and add tests the entry rule exists to stop.

Where it is built: O30's repair round 1. Booked in `plan.md` Rulings.

## Z596 (2026-10-06, step O30)

The question: O30 added a server flag `--default-port` the brief does not name, and two docs say the server takes one argument.

- Chosen: (a) keep the flag and name it in HELP.md and README.md.
- Not chosen: (b) an environment variable, the same shape hidden. The lazy one was leaving the docs false.

Where it is built: O30's repair round 1. Booked in `plan.md` Rulings.

## Z595 (2026-10-06, step E4)

The question: an app frame that navigates to an outside address is refused by the page policy and the app tab shows that it did not load.

- Chosen: (a) keep the policy; the bridge script turns a press on an outside link into a browser tab through `open`, and other navigation keeps the load-failed message with Reload.
- Not chosen: (b) loosen `frame-src`, which lets an app frame load any address; leaving every link to kill the frame was the lazy one.

Where it is built: E4's landing. Booked in `plan.md` Rulings.

## Z594 (2026-10-06, step E4)

The question: a press inside an app frame does not make its pane the active pane, since Chrome sends the page no focus event for it.

- Chosen: (b) activate the pane when the window blurs and the focused element is a frame of the frame layer, as a press anywhere else in a pane does.
- Not chosen: (a) leave it, the builder's recommendation, which was the lazy one.

Where it is built: E4's landing. Booked in `plan.md` Rulings.

## Z593 (2026-10-06, step E4)

The question: no theme declares `color-scheme`, so an app frame's native controls and scrollbars stay light in a dark theme.

- Chosen: (b) the dark theme classes declare `color-scheme: dark`, checked in the look in both schemes.
- Not chosen: (a) leave it. The lazy one was (a).

Where it is built: E4's landing. Booked in `plan.md` Rulings.

## Z592 (2026-10-06, step O30)

The question: a Copy into New Window of a source tab scrolled to line 3 opens at line 1, so case 12's scroll clause is not met.

- Chosen: (a) a source tab's saved state gains its scroll position, so a copied or moved tab opens where the original was read.
- Not chosen: (b) accept that the copy opens at the top. The lazy one was (b).

Where it is built: O30's repair round, with its review findings. Booked in `plan.md` Rulings.

## Z591 (2026-10-05, step A3)

The question: DESIGN.md:153 says a map built from an outside map's keys skips an own `__proto__` key, and the brief check asked that a schedule named `__proto__` keep its own record entry.

- Chosen: (a) reword DESIGN.md:153 to "A plain object built from an outside map's keys skips an own `__proto__` key; a `Map` keeps it.", which keeps the guard where it applies and lets the record use a `Map`.
- Not chosen: (b) refuse `__proto__` as a schedule name, which adds a refusal for a name only because of how the record is stored. The lazy one was (b).

Where it is built: A3's brief, item 3 and the DESIGN.md line in its write list. Booked in `plan.md` Rulings.

## Z590 (2026-10-05, step A3)

The question: Z586 says a prompt schedule runs "only in the hub or a root the file browser serves"; read literally, a project folder under the hub is refused.

- Chosen: (a) in or under the hub or a served root, so a prompt can run in `projects/x`, and a folder outside them (`~/`, any other folder) is still refused.
- Not chosen: (b) exactly the hub folder or a root folder, which refuses every project folder and makes prompt schedules unusable for project work. The lazy one was (b), the literal reading.

Where it is built: A3's brief, items 1, 2 and 5, Decision 10, cases S49 and S50. Booked in `plan.md` Rulings.

## Z589 (2026-10-05, step A3)

The question: an entry of `schedules.yml` that is not a map (`- just text`, `- null`) had an outcome in the brief but no problem word.

- Chosen: (a) `entry-wrong`, worded "Entry {0} of the file is not a map of keys, so it does not run.", shown with Delete only.
- Not chosen: (b) leave the row without a word, so the reader sees a row that does not run and no reason. The lazy one was (b).

Where it is built: A3's brief, `SCHEDULE_WORDS`, Decision 5, case S38. Booked in `plan.md` Rulings.

## Z568 (2026-10-05, step A3)

The question: the run over A3's round 1 found item 5 unbuilt (a 29 February pattern stops the server process; a due time before the first sessions payload is dropped), and the fix is too large for landing.

- Chosen: (a) the plan's one extra repair round (`repair_rounds`: "one more only when the delta leaves ... an acceptance item unbuilt and the fix is too large for landing"), `agents/briefs/A3-round2.md`.
- Not chosen: (b) fix both at landing, which is larger than a landing fix and would land unreviewed scheduler logic; (c) raise them to Axel, though the plan's own rule settles it. The lazy one was (c).

Where it is built: A3's worktree in round 2. Booked in `plan.md` Rulings.

## Z565 (2026-10-05, step D44)

The question: D44's `tests/data/snapshot/cluster-folder.test.ts` falls under no entry of `agents/guarded.md`.

- Chosen: (a) name it under G15, whose sentence (a manifest with a broken field still shows its project, with a finding) it tests, and whose Code line holds `validate.ts`.
- Not chosen: (b) fold its rows into `resources.test.ts`, which mixes two readers' tables in one file. The lazy one was neither; (a) and (b) cost the same.

Where it is built: `agents/guarded.md`, G15's Test line. Booked in `plan.md` Rulings.

## Z564 (2026-10-05, step D44)

The question: D44's `tests/server/machine/hpc/submit-files.test.ts` falls under no entry, and G43's Code line does not name `keptFiles`, which its rows exercise.

- Chosen: (a) name the file under G43 and add `keptFiles` in `src/lib/server/core/git/files.ts` to G43's Code line; the files of the plan are part of G43's sentence.
- Not chosen: (b) leave it under no entry, which breaks `agents/spec.md:57`. The lazy one was (b).

Where it is built: `agents/guarded.md`, G43's Code and Test lines. Booked in `plan.md` Rulings.

## Z563 (2026-10-05, step O30)

The question: O30's find bar: `findInPage` counts a text box of the page holding the query, so a bar drawn in the page counts itself (the builder's probe2 and probe4).

- Chosen: (a) the bar is a `WebContentsView` over the window's top right loading the server's own small route `/find`, drawn with `ui/` primitives, so the page's document holds no find box and the count is the page's own.
- Not chosen: (b) subtract one from the count and skip the bar's own match, which breaks whenever the box is not the first match or the query is not in it. The lazy one was (b).

Where it is built: `agents/briefs/O30-cases.md`. Booked in `plan.md` Rulings.

## Z562 (2026-10-05, step O30)

The question: O30's spelling suggestions: Electron emits no `context-menu` when the page cancels the DOM right-click, which oculus's text menu does, so Z555 (a)'s mechanism cannot work (the builder's probe3).

- Chosen: (a) keep everything Z555 (a) rules (no library, no native menu, oculus's text menu shows the suggestions at its top in the app) and take the facts from the preload's `webFrame.isWordMisspelled` and `getWordSuggestions`, the page finding the word at the pointer in its own box and replacing it as Paste does, the spell server warmed when the preload loads.
- Not chosen: (b) drop the app's spelling suggestions, which leaves the ruled feature unbuilt. The lazy one was (b).

Where it is built: `agents/briefs/O30-cases.md`. Booked in `plan.md` Rulings.

## Z561 (2026-10-05, step E4)

The question: the Settings section words of the nine `apps.*` entries under the Apps heading (Z558).

- Chosen: (a) two sections: "App limits" for the eight limits and "Closed folders" for `closed_paths`, in the plain words the other sections use.
- Not chosen: (b) one section for all nine, which puts the closed folders among numbers. The lazy one was (b).

Where it is built: E4's brief. Booked in `plan.md` Rulings.

## Z560 (2026-10-05, step E4)

The question: G49's Code line, which I wrote, left out units its approved sentence covers: the page's `open`, the write's target and rate checks, and the apps-folder file's tab choice and file-route answer (E4's closing, C63, C72, C81).

- Chosen: (a) the Code line names them, so spec.md's test rule gives each a G49 test table; the sentence Axel approved under Z523 is unchanged.
- Not chosen: (b) keep C63, C72 and C81 as quoted runs, which breaks spec.md's rule of one test per unit an entry covers. The lazy one was (b).

Where it is built: E4's brief. Booked in `plan.md` Rulings.

## Z559 (2026-10-05, step E4)

The question: the icon of `app_view` (E4's brief check: Z520 gave it lucide `app-window`, which `open_program` already draws, `icons.yml:17`).

- Chosen: (a) `app_view` draws lucide `layout-panel-top`, which no entry of `icons.yml` uses (`grep -c`: 0).
- Not chosen: (b) keep `app-window`, so an app's tab and Open in Program draw the same icon. The lazy one was (b).

Where it is built: E4's brief. Booked in `plan.md` Rulings.

## Z558 (2026-10-05, step E4)

The question: the Settings heading of the `apps.*` limits (E4's brief check: `options.yml:9` requires a heading and HEADINGS has no word for apps).

- Chosen: (a) HEADINGS gains `apps`, drawn "Apps" after `calendar`, and the `apps.*` entries sit under it.
- Not chosen: (b) the entries under `sources`, where a reader looking for the apps' limits would not look. The lazy one was (b).

Where it is built: E4's brief. Booked in `plan.md` Rulings.

## Z554 (2026-10-05, step X3e)

The question: a stop of X3e's recheck after S5 to D20 (`agents/reviews/X3e-brief-check.md`).

- Chosen: (a) H1.4 makes `keptFiles` asynchronous, and X3e's paths gain D44's `src/lib/server/machine/hpc/submit.ts` for its await, added at X3e's dispatch.
- Not chosen: (b) D44's builder makes it asynchronous now, outside D44's brief. (the lazy one was (b)).

Where it is built: X3e's brief, "Rulings after the recheck". Booked in `plan.md` Rulings.

## Z553 (2026-10-05, step X3e)

The question: a stop of X3e's recheck after S5 to D20 (`agents/reviews/X3e-brief-check.md`).

- Chosen: (a) X3e is dispatched after D44 lands, and its D2 change goes into whichever file then holds `Source.svelte`'s load effect after D44's split (`Source.svelte` is 528 lines, over the 520 limit, its folder at 10 items).
- Not chosen: (b) X3e splits it too, two splits that do not merge; (c) no split, which breaks the size rule. (the lazy one was (c)).

Where it is built: X3e's brief, "Rulings after the recheck". Booked in `plan.md` Rulings.

## Z552 (2026-10-05, step X3e)

The question: a stop of X3e's recheck after S5 to D20 (`agents/reviews/X3e-brief-check.md`).

- Chosen: (a) X3e's read failures are worded through D20's failure codes and `server.git` keys (`classifyFailure`, `parse.ts:703-730`): `answered` and `ran` stay, a timeout fills `timed_out`'s two arguments, a signal takes `signal`, and no `server.git.failed` key is added.
- Not chosen: (b) new read keys, two wordings for one ending; (c) the brief as written, which leaves two placeholders unfilled. (the lazy one was (c)).

Where it is built: X3e's brief, "Rulings after the recheck". Booked in `plan.md` Rulings.

## Z438 (2026-10-05, step X3e)

The question: G31 names no notes order file, so the order X3e writes has no guarded test.

- Chosen: (a) G31 widened: Code names `src/lib/server/files/fs/notes.ts`, Test names one new case in the notes test file, 'refuses a write over an order file it cannot read, leaving it'; a lost order file is lost work, which the test rule covers.
- Not chosen: (b) no test and the look alone (the lazy one), which leaves an order file that does not read to be written over unseen.

Where it is built: X3e's brief and `agents/guarded.md` G31 (entered when X3e lands). Booked in `plan.md` Rulings.

## Z439 (2026-10-05, step X3e)

The question: The wire and file shapes X3e adds, which no ruling names.

- Chosen: (a) as the brief takes them: the `files` channel payload `{ root, folders?, bookmarks?, workspaces? }`; the notes order file `{ "version": 1, "order": [...] }`; the refusal codes `roots-changed` and `notes-order-unreadable`; the body fields `keys` and `ids` on `POST /api/fs`; the glyph `head` (ASCII `@`, lucide `target`). Each follows the shape of its neighbours (the `files` payload keeps `root`, which D37's reader uses; the order file carries a version as `workspaces.json` does).
- Not chosen: (b) one new channel per list, which doubles the socket handling for no reader; (c) leaving the shapes to the builder (the lazy one).

Where it is built: X3e's brief, Decisions. Booked in `plan.md` Rulings.

## Z440 (2026-10-05, step X3e)

The question: The `repository_scan_depth` reader: G13 says a wrong value is refused with a finding and its default used, while the setting readers of `settings.ts` throw naming the key.

- Chosen: (a) the new reader throws naming the key, as its siblings in `data/sources/config/settings.ts` do, with one case in `tests/data/sources/config/settings.test.ts` (G13: one case per setting reader); the mismatch between G13's sentence and the setting readers is older than X3e and is raised to Axel as an open item.
- Not chosen: (b) a finding and the shipped value for this one reader, which makes it the only reader of its file to answer differently; (c) no case (the lazy one).

Where it is built: X3e's brief. Booked in `plan.md` Rulings.

## Z441 (2026-10-05, step X3e)

The question: Five defects X3e holds out because no read-only look found their cause: D27-3, the hub Graph's 10 s first read, X3a-1's 5 s Delete, Q88c-19's server half, Q88c-22.

- Chosen: (a) D27-3 is read at X3f's landing look, since its press path is X3f's; the Graph's first read, the 5 s Delete and Q88c-19's server half each go through /diagnose (brief check) on a diagnosis agent before X3e's builder starts, and a cause found joins the brief; Q88c-22 is closed, since the stray folders are gone (`ls config` at the hub root fails) and `~/.oculus/changes.jsonl` names no write that made them.
- Not chosen: (b) the builder asked to find the causes, which a round never does; (c) the five left out with no diagnosis (the lazy one).

Where it is built: X3e's brief, section G. Booked in `plan.md` Rulings.

## Z444 (2026-10-05, step D42)

The question: Four details of D42's Timeline that no ruling names: a malformed paging cursor, a pinned file that goes, the Load more row while a page is read, and Open Timeline for a root the workspace lacks.

- Chosen: (a) as the brief's Decisions 9 to 12 take them: a `before` that is no hash is refused with a 400 and the commits failure line drawn, never read as the first page (which would draw the first page twice); a deleted or renamed pinned file keeps the Timeline on its path, and a pin whose root leaves the workspace is dropped; the Load more row says `files.timeline_reading` while its page is read, as VS Code's says Loading; Open Timeline for a root the workspace lacks says the outcome line, opens the section and scrolls nothing.
- Not chosen: (b) a malformed cursor read as the first page, a pin dropped on any change of the file, and no reading word (the lazy one).

Where it is built: D42's brief, Decisions 9 to 12. Booked in `plan.md` Rulings.

## Z445 (2026-10-05, step S5)

The question: S5's first run: which held value passes the server's check (cases 35 and 22), the closed-groups premise of item 1.6, and the key a catalog finding names.

- Chosen: a value or record equal to one the base holds passes wherever it stands; in a changed record each field is checked in full unless the base held that value at that field (same key in a map, any record in a list) and its check reads no other field, so case 35 is refused and case 22's stray at another key is refused; case 10 reads every heading open, no saved list added since none exists; a finding's key is `<file>:<key path>` with a field as one more dotted segment. In full in `agents/briefs/S5-cases.md`.
- Not chosen: the path checked on every write (refuses untouched records whose folder went), or case 35 dropped (the lazy one), or Decision 6 (a) kept (a crafted write moves a stray to another key).

Where it is built: S5, through `agents/briefs/S5-cases.md`. Booked in `plan.md` Rulings.

## Z446 (2026-10-05, from Q35's owed look)

The question: Q35's owed look found the Audit's arrow keys moving a card cursor that no row draws: `Audit.svelte:115` gives each row `data-card`, but the view never reads `cardCursor`, and before Q35 it passed `cursor={false}`.

- Chosen: (a) a step, Q118, that draws the cursor on the Audit row, as the Inbox and the Focus lanes draw theirs; Q35's brief said the rows keep `data-card` so the keyboard reaches the findings.
- Not chosen: (b) `data-card` taken off the Audit rows, so the arrow keys skip the Audit; (c) left as it is, the lazy one.

Where it is built: step Q118. Booked in `plan.md` Rulings.

## Z447 (2026-10-05, step D11)

The question: D11's local.yml key naming the debug adapter `rite_dap` (O1 of its brief).

- Chosen: (a) `rite_dap_bin`, read as `claude_bin` is: an absolute path or a name on PATH, default `rite_dap`; a live debug look on TEST then needs Axel to set the key in his local.yml, since `rite_dap` is not on PATH (`which rite_dap` exits 1).
- Not chosen: (b) a nested `debug: { adapter }` block, which no other program key uses; (c) (a) plus a fallback to the repository's `bin/debug/rite_dap`, which runs a repository's binary without its text approved, against DESIGN.md:153 (the lazy one).

Where it is built: D11's brief. Booked in `plan.md` Rulings.

## Z448 (2026-10-05, step D11)

The question: D11's DAP transport (O2): hand-written framing or a library.

- Chosen: (a) hand-written Content-Length framing and request pairing in `server/machine/debug/wire.ts` on the `@vscode/debugprotocol` types LA17 ruled, since `@vscode/debugadapter-testsupport` 1.68.0's `ProtocolClient` parses each message unguarded (`protocolClient.js:82`, one bad message throws in the server), waits forever on a bad Content-Length and never settles pending requests when the adapter exits.
- Not chosen: (b) `@vscode/debugadapter-testsupport`'s `ProtocolClient` (the lazy one, three defects to wrap); (c) `node-debugprotocol-client` 0.5.1, last released 2022-11-13 on the deprecated `vscode-debugprotocol` types.

Where it is built: D11's brief. Booked in `plan.md` Rulings.

## Z449 (2026-10-05, step D11)

The question: Where D11 keeps breakpoints, function breakpoints, watch expressions and the chosen launch configuration (O3).

- Chosen: (a) the browser's localStorage under `oculus.debug.v1`, beside the saved layout, read as empty lists when storage throws or holds another shape; chosen because the pages and tabs are already kept per browser there.
- Not chosen: (b) a record file under `~/.oculus/` with a new local.yml key, per machine, needing the unreadable-file handling G31 holds.

Where it is built: D11's brief. Booked in `plan.md` Rulings.

## Z450 (2026-10-05, step D11)

The question: What a launch configuration's `before` may name (O4).

- Chosen: (a) any command of the repository, found by D17's `depends_on` rule (the file's commands, then the saved ones, then the found ones, `server/machine/commands/resolve.ts:5-7`), as a command name already resolves inside `commands.yml`.
- Not chosen: (b) only an entry of `.oculus/commands.yml`, the narrower reading of Z92 (1) (a).

Where it is built: D11's brief. Booked in `plan.md` Rulings.

## Z451 (2026-10-05, step X3e)

The question: X3e's A6 (Alt+Up and Alt+Down move an open editor within its pane): no ruling names it, and the step line, Z263 and Z284 name four lists reordered by drag (roots, bookmarks, notes, sections), with no drop for A6 to follow (X3e brief check finding 8).

- Chosen: (a) A6 removed from X3e's brief, since nothing asked for it and it would add a keybinding no ruling names.
- Not chosen: (b) A6 kept as a decision of the brief with a case, which adds a user-visible keybinding nothing asked for.

Where it is built: X3e's brief. Booked in `plan.md` Rulings.

## Z452 (2026-10-05, step X3e)

The question: X3e shares `Sections.svelte`, `Files.svelte` and the Files view's state with D42 in flight, both restructuring them (A5 adds `sections` to `FilesView` where D42 adds the Timeline's state) (X3e brief check finding 15).

- Chosen: (a) X3e is prepared after D42 lands, its brief closed now against D42's write list and premises checked again at /spec then; its slot goes to Q118. The Z441 diagnoses run before X3e's builder starts, as ruled.
- Not chosen: (b) X3e dispatched now with a hand merge at the second landing, which `agents/spec.md`'s rule on parallel steps does not allow for two structural changes to the same components.

Where it is built: X3e's brief. Booked in `plan.md` Rulings.

## Z443 (2026-10-05, from X3e's /spec)

The question: G13 (approved by Axel) says a wrong config value is refused with a finding naming the key and its default is used; the setting readers of `data/sources/config/settings.ts` (`blockOf`, `settingOf`, :65-81) throw instead, so a wrong value in `behavior.yml` stops the server at start (`server/root/context.ts:273-285`) and, on a change while it runs, is only logged and the old settings kept (`server/root/live-settings.ts:152-170`), with no finding in the page.

- Chosen: (a) the readers made to keep G13, through step Q119: a wrong value gives a finding naming the key and the default is used, so a typo costs one setting and the server still starts. The code breaking an approved rule is a defect, and fixing it keeps the ruling, so it closes in automode.
- Not chosen: (b) G13's sentence changed to what the readers do, which reverses Axel's approved entry (the lazy one, and not the orchestrator's to take).

Where it is built: step Q119. Booked in `plan.md` Rulings.

## Z469 (2026-10-05, from X3e's brief check)

The question: X3e's brief-check closing, open item 1: Z451 removes A6's move of an open editor within its pane; Z284 rules Alt+Up and Alt+Down for roots, bookmarks, notes and section heads.

- Chosen: (a) only the open-editor move is removed and the four lists keep Alt+Up and Alt+Down, which keeps both rulings.
- Not chosen: (b) all of A6 removed, which reverses Z284 (not the orchestrator's to take).

Booked in `plan.md` Rulings.

## Z470 (2026-10-05, from X3e's brief check)

The question: X3e's brief-check closing, open item 2: Add Folder and Remove Folder drop a comment line inside `sources.yml`'s `roots:` list without a word.

- Chosen: (a) every roots write refuses with `files.refused_roots_invalid` when the list holds a comment line among its entries, so no comment Axel wrote is lost and he is told why.
- Not chosen: (b) the comment kept with the entry below it, a change to `setItems`, which four writers share; (c) dropped without a word (the lazy one).

Booked in `plan.md` Rulings.

## Z471 (2026-10-05, from X3e's brief check)

The question: X3e's brief-check closing, open item 3: D5's catalog sentences cover `server/git` and `auth.ts`; the git reads under `server/core/git` (run.ts, compare.ts, files.ts, reads.ts) answer in lower-case English too, which Q88c-6 names.

- Chosen: (a) D5 covers `server/core/git` too, after D42 lands (Z452), the write list widened by the handlers and the tests that call them.
- Not chosen: (b) D5 left at `server/git` and `auth.ts`, which leaves GET /api/git's answers in lower case (the lazy one).

Booked in `plan.md` Rulings.

## Z476 (2026-10-05, from D23's brief, OI-1)

The question: where D23's machine-local files live (clangd's index folders and the remembered interpreter and database choices).

- Chosen: (a) one `config/local.yml` key `lsp`, default `~/.oculus/lsp`, holding `<root key>/<database folder>/` and `choices.json`, as every other machine-local file of oculus has a key with its `~/.oculus/...` default.
- Not chosen: (b) two keys, one per kind of file, which splits one concern; (c) fixed paths with no key (the lazy one), the only machine-local files no key moves.

Booked in `plan.md` Rulings.

## Z477 (2026-10-05, from D23's brief, OI-2)

The question: the status bar items of the language servers.

- Chosen: (a) three items in `RIGHT_ITEMS` before `language`: `language_server`, `interpreter` and `compile_database`, each drawn only when its language is the file's.
- Not chosen: (b) one VS Code `{}` language status item, which hides the interpreter and the database behind a hover.

Booked in `plan.md` Rulings.

## Z478 (2026-10-05, from D23's brief, OI-3)

The question: a library for the server side's JSON-RPC over stdio.

- Chosen: (a) `vscode-jsonrpc` 9.0.3 with `vscode-languageserver-protocol` 3.18.4 (MIT, Microsoft), which carry the framing, the partial reads and every message type the relay rewrites.
- Not chosen: (b) `vscode-jsonrpc` alone, which leaves every message untyped; (c) the framing written by hand (the lazy one under the libraries rule).

Booked in `plan.md` Rulings.

## Z479 (2026-10-05, from D23's brief, OI-4)

The question: a new guarded entry for language server lifetimes.

- Chosen: (a) G36 as the brief words it (a server ends 60 s after its last page closed, at once when its root is no longer served, and with the oculus server; never started twice for one page, root and language), tested by one table over a stub server.
- Not chosen: (b) quoted runs only, which leave a leak of 280 MB per server unguarded (the lazy one).

Booked in `plan.md` Rulings.

## Z480 (2026-10-05, from D23's brief, OI-5)

The question: a file this machine locks by its mode.

- Chosen: (a) opened in Monaco as read-only with the features that change no text (hover, definition, references, the Outline), as VS Code does; truncated files and HEAD or index versions stay in the `Code` window.
- Not chosen: (b) every locked tab kept in the `Code` window, with no language features (the lazy one).

Booked in `plan.md` Rulings.

## Z481 (2026-10-05, from D23's brief, OI-6)

The question: clangd's semantic tokens.

- Chosen: (a) on, with theme rules that map each token type to the TextMate scope VS Code falls back to, so a token is drawn in the theme's colour.
- Not chosen: (b) off (the lazy one), which also leaves Z72 (4) (b1)'s feature list short.

Booked in `plan.md` Rulings.

## Z482 (2026-10-05, from D23's brief check)

The question: a language server under Z72 (1) (a) "ended with their tab" ends 60 s after the last tab of its root and language closes on the page, unless a tab of them opens again inside the 60 s, besides the page closing, the root no longer served and the oculus server's close; written into D23's brief and its cases.

- Chosen: (a) the server ends 60 s after the last tab of its root and language closes, a tab opened again inside the 60 s keeping it.
- Not chosen: (b) at once when the last tab closes, which restarts pyright's index on every close and reopen; (c) kept while the page is open, which leaves Z72 (1) (a)'s "ended with their tab" unbuilt, the lazy option.

Booked in `plan.md` Rulings.

## Z483 (2026-10-05, from D23's brief check)

The question: the References view in the side bar and clangd's AST and memory-usage views are inside D23's ruled scope (Z72 (4) (b1)) and are built in D23; the uncommitted widening of D23b's line that moved them is withdrawn.

- Chosen: (a) the three views built in D23, as Z72 (4) (b1) rules.
- Not chosen: (b) moved to D23b, a deferral inside D23's scope with no ruling behind it, the lazy option.

Booked in `plan.md` Rulings.

## Z484 (2026-10-05, from D23's brief check)

The question: each closed in D23's brief by a session agent, the brief re-read on main's head after H3 lands, every closing listed under the brief check's Closed heading.

- Chosen: (a) every finding closed in the brief before dispatch.
- Not chosen: (b) the findings handed to the builder to settle, which makes the builder find causes and choose shapes, the lazy option.

Booked in `plan.md` Rulings.

## Z486 (2026-10-05, from S5's review)

The question: S5's review Spec 1: the catalog key `empty` takes `true` or words (`empty: <words>`, on `chat.model`, `git.message_model` and `direct_chord`), the words drawn as the choice's empty item, where item 2.2 named `true` only

- Chosen: (a) both forms kept and said in the catalog's head and DESIGN.md.
- Not chosen: (b) `true` only, every empty item drawn with one generic word, which hides what the empty value does, the lazy option; (c) a separate key `empty_label`, two keys for one fact.

Booked in `plan.md` Rulings.

## Z485 (2026-10-05, Axel, from D23's brief)

The question: a new entry G36 in `agents/guarded.md` for language server lifetimes, which Z392 reserves to Axel.

- Chosen by Axel: (a) yes, G36 as worded, with its test.
- Not chosen: (b) no entry, the lifetimes checked only at the landing look, the lazy option.

Booked in `plan.md` Rulings.

## Z487 (2026-10-05, Axel)

Axel asked for a new step: the LaTeX view redone so a `.tex` file opened in the editor is all it takes, as VS Code's LaTeX Workshop. Booked as D45; D15's PDF beside the source moves into it.

Booked in `plan.md` Rulings and the step list.

## Z550 (2026-10-05, from M6's brief)

The questions: what Add writes into a new entry; what `applied` on a lead does; what becomes of the bookmark form, whose file is under no served root; what an entry with an empty or shared identity gets.

- Chosen: (1) the first field, the registry key, the required fields and `status`; (2) the lead set to applied and Applications opened filled from it; (3) the form goes, each bookmark row gets Rename Bookmark... and Remove Bookmark, adding is the star; (4) a finding per such entry.
- Not chosen: (1) every field, or the others as comment lines; (2) only opening Applications, the lazy option; (3) serving `~/.oculus` as a root, which exposes the change log and `connect/`, or keeping the form, the lazy option; (4) only disabled controls, the lazy option.

Where it applies: M6's brief. Booked in `plan.md` Rulings.

## Z549 (2026-10-05, from D20's review over round 1, Behaviour 4.2)

The question: every move of a sash drag writes the layout and appends a record entry, so a few seconds of drag push out the 500 entries the record keeps.

- Chosen: a write equal to the newest entry in all but its time is counted on that entry (`n`, `last`), so every write is still recorded and a drag keeps the older entries.
- Not chosen: recording only writes that change the tab set, which drops writes your ruling on the record says are recorded; leaving it as built, the lazy option.

Where it applies: D20, fixed at its landing (`state/workbench/layout/saved/storage.ts`, DESIGN.md's layout paragraph). Booked in `plan.md` Rulings.

## Z548 (2026-10-05, from A3's brief check)

The question: whether a text control may hold an empty value when its text has a form, such as a cron pattern.

- Chosen: the catalog key `empty: true` on a text control lets a text with a form hold `''`; a text control with no form takes `''` as it does today.
- Not chosen: every text control without `empty` refusing `''`, which widens the change past A3's need and turns a hand-written `''` into a finding.

Where it applies: A3. Booked in `plan.md` Rulings.

## Z547 (2026-10-05, from D11's recheck)

The question: where D11's debug toolbar stands while a session runs.

- Chosen: it floats over the top of the workbench, draggable along the top edge and hidden at the end, its position kept in `oculus.debug.v1`, as VS Code's `debug.toolBarLocation` default `floating`.
- Not chosen: docked in the Debug view's header, the lazy option, out of sight whenever the view is closed.

Where it applies: D11. Booked in `plan.md` Rulings.

## Z546 (2026-10-05, from X3f's review over round 3)

The question: the icons of Open Preview and Open Preview to the Side, now drawn side by side in a Markdown source tab's breadcrumb bar, where Z508 gave `file-search` to Open Preview to the Side.

- Chosen: Open Preview takes lucide `file-search` and Open Preview to the Side `panel-right-open`, so the side icon shows where the tab opens.
- Not chosen: both on `file-search`, two buttons a reader cannot tell apart.

Where it applies: X3f. Booked in `plan.md` Rulings.

## Z534 (2026-10-05, from D20's review)

The question: whether Cancel, a timeout and an output-limit kill end only git, or git and its descendants (a hook's processes).

- Chosen: git and its descendants, as D20 built it.
- Not chosen: git alone, the lazy option, which leaves a hook running and holding the index lock.

Where it applies: D20. Booked in `plan.md` Rulings.

## Z528 (2026-10-05, from D28's brief)

The question: seven designs D28's brief leaves open: how a tab hears its file changed on disk, the names of the save keys and the delay key, a file deleted under a tab, closing under autosave, a fourth autosave value, and the pane while a file is read.

- Chosen: a `source:` channel per open file polled every 500 ms; `trim_trailing_whitespace` and `final_newline` as global keys a language or repository overrides; `editor.autosave_delay_ms`; a deleted file's tab kept and saved again on Save; close saves under the short autosave modes; no `on_window_change`; an empty pane while reading.
- Not chosen: the lazy options (the `files` channel plus focus, language fields only, a deleted tab that saves nothing, the close question in every mode, the old waiting sentence), VS Code's three save keys, page polling.

Where it applies: D28. Booked in `plan.md` Rulings.

## Z526 (2026-10-05, from D20's second brief check, its closing)

The question: four designs the closing took inside D20's brief that no ruling names exactly.

- Chosen: per-mode confirmation sentences as catalog keys picked in `composer.ts`; `approvals-unwritable` naming the path only; Cancel as a `cancel` action on `/api/git` and `/api/deposit` over a registry of runs in flight; the deposit's switch and push without a time limit.
- Not chosen: a sentence key in `agents.yml`; a reason code from `approveTexts`; the request's abort signal; the lazy options (one generic sentence, a documented server restart, only the commands Z519 names).

Where it applies: D20. Booked in `plan.md` Rulings.

## Z525 (2026-10-05, from X3e's diagnoses)

The question: what X3e builds from its three diagnoses, and whether the on-demand git reads move off the event loop too.

- Chosen: the watcher's reads through `execFile`, one per root at a time; the on-demand reads of `GET /api/git` moved to the asynchronous runner as well; the folder panel tied to its request's connection, ended on close, a -128 cancel answered as no folder.
- Not chosen: the on-demand reads left on `spawnSync`, the lazy option, which still held the loop for 2.9 s under load.

Where it applies: X3e. Booked in `plan.md` Rulings.

## Z520 (2026-10-05, from E4's brief)

The question: E4's shapes 1, 2, 4, 5 and 6 that the plan does not name.

- Chosen: as booked in `plan.md` Z520.
- Not chosen, the lazy ones: no rail button; an existing glyph such as `page`; no catalog entries for the limits; the download leak stated and kept; one refusal word for two causes.

Where it applies: E4. Booked in `plan.md` Rulings.

## Z519 (2026-10-05, from D20's second brief check)

The question: seven shapes the brief took without a ruling, the renderer variable's reach, and two rules for one catalog group.

- Chosen: as booked in `plan.md` Z519.
- Not chosen, the lazy ones: English from the server on `approve-seed`; a wrong `confirm` read as false, which drops the confirmation silently; a hung hook with no way out; the variable on every start without checking the usage refresh; two capitalisation rules for one group.

Where it applies: D20, then X3e's re-base. Booked in `plan.md` Rulings.

## Z516 (2026-10-05, from O30's brief)

The question: O30's shapes D4 to D15 that the plan does not name.

- Chosen: as booked in `plan.md` Z516.
- Not chosen, the lazy ones: window state not kept; Electron's own icon and menu; `npm run app` only; no pop-out; the pop-out's tabs closed with a question; the app quit with its last window; a dialog then quit on a port in use; the menu roles only for keys; no find.

Where it applies: O30. Booked in `plan.md` Rulings.

## Z513 (2026-10-05, from D20's brief)

The question: D20's ten shapes the plan does not name.

- Chosen: as booked in `plan.md` Z513.
- Not chosen, the lazy ones: the Focus rows only; an approval keyed by the title alone; Start Here on worktree rows alone; the 10 s constant raised; the confirmation for bypassPermissions alone.

Where it applies: D20. Booked in `plan.md` Rulings.

## Z510 (2026-10-05, from A3's brief)

The question: A3's shapes the plan does not name, choices 1 to 4 and 6 to 9.

- Chosen: `tasks.<task>.schedule`; croner's five fields and nicknames, local time; `form: cron` in the value rule; going = terminal listed and its session not idle; `~/.oculus/schedule.json`; a `schedule` channel; next run and latest five runs in the tray; empty shipped patterns.
- Not chosen, the lazy ones: one `tasks.schedule` map; every croner mode; a check in the reader alone; "terminal listed" alone, which blocks every later run; a record in memory, which loses catch-up; a polled GET route; next run only.

Where it applies: A3. Booked in `plan.md` Rulings.

## Z509 (2026-10-05, from Q119's closing)

The question: `latex.auto_build` is read by the page through its own rule, so a misspelt value builds with no finding.

- Chosen: (a) read in `settings.ts` against its catalog entry in S5's round 1, the same concern as Z494.
- Not chosen: (b) a step of its own, which Z468 rules out; (c) left as it is, the lazy option.

Where it applies: S5's repair round 1, then D45. Booked in `plan.md` Rulings.

## Z508 (2026-10-05, from X3f's round-2 brief)

The question: eight choices the round-2 brief of X3f leaves to the orchestrator.

- Chosen: Z466 carried; the rendered half kept, reached from the palette; Title Case menu items; a `headings` field on `api/docs` from the same render; `[TOC]` in `docs/DATA-MAP.md`; Cmd+S always takes the browser's save dialog away; Open in Browser Tab by file name; lucide `file-search`.
- Not chosen: Z466 left out (a ruling unmet); the rendered half removed (a feature dropped, spec.md:85); the old sentence-case words reused; the headings read off the rendered page or parsed twice (the lazy option); an explicit 24-link list that goes stale; Cmd+S bound inside Monaco only (the lazy option); the file kind read when the menu opens.

Where it applies: X3f's repair round 2. Booked in `plan.md` Rulings.

## Z505 (2026-10-05, from Q119's closing, C1)

The question: four rules the readers apply are not a catalog control, `min`, `max` or list: whole numbers, a program name, an extension with its dot, a bundle id.

- Chosen: (a) two catalog words, `whole: true` and `form: program|extension|bundle_id`, read by the one value rule, so every place refuses the same values.
- Not chosen: (b) the readers keep their own rules, two rules for one value; (c) the rules dropped, so `slurm.days: 1.5` reaches `sacct -S`, the lazy option.

Where it applies: S5's repair round 1. Booked in `plan.md` Rulings.

## Z506 (2026-10-05, from Q119's closing, C3)

The question: `readEditorOptions` and `parseRepoSettings` in `editor.ts` hold their own copy of the catalog's rules for the editor's settings.

- Chosen: (a) folded into S5's round 1: both read through the catalog's rule and their copies go.
- Not chosen: (b) a later step, which keeps a second copy until it runs; (c) left as it is, the lazy option.

Where it applies: S5's repair round 1. Booked in `plan.md` Rulings.

## Z503 (2026-10-05, from D45's brief)

The question: D45's user-visible choices 1 to 7 and 9.

- Chosen: (1) `on_file_change`, LaTeX Workshop's default, with `on_save` and `never`; (2) the PDF.js viewer for every PDF, View in Web Browser opening oculus's viewer with SyncTeX through a `BroadcastChannel`; (3) LaTeX Workshop's settings under `latex:` with its defaults; (4) every unsaved tab saved before a build, as `saveAll`; (5) the TeX view in the explorer group at order 5 and in the Explorer arrangement; (6) the project tab's panel kept, drawn from the new store; (7) LaTeX Workshop's keys, each command also on the title bar, the TeX view and the palette; (9) `pdfjs-dist` 6.4.299, a newer release of LA19's library.
- Not chosen: (1) `on_save` only, (2) two viewers for one kind of file and a raw-PDF browser tab, (3) fixed behaviour, (5) an unlisted view, (6) the old rows left, (7) other keys: each the brief's lazy option; (4) (b) saving only the root's files, which is not VS Code's behaviour.

Where it applies: D45 and D15. Booked in `plan.md` Rulings.

## Z494 (2026-10-05, from Q119's brief check)

The question: Q119's brief check found its line numbers moved on S5's tree, sentences outside its paths made false (DESIGN.md:395, HELP.md:261 and :282, `source.ts:85-99`, `rows.ts:10-11`, `boundaries.test.ts:62-63`, `config.test.ts:369-376`), cases that start real processes, a test placement against G13, an upward import, and no rule for which check makes a value wrong when the reader and S5's catalog control disagree.

- Chosen: every finding closed in Q119's brief by a session agent before S5's repair round 1; one rule for wrong, the catalog entry's control, `min`, `max` and values, read by `settings.ts`, so each bound exists once; case 1's synthetic defaults differ from the shipped ones; cases 25 and 26 on case 11's recorders; the look taken at landing.
- Not chosen: two rules, the reader's and the catalog's, kept side by side; the round sent with the brief as it stands and its premises left for the builder to hit, the lazy option.

Where it applies: S5's repair round 1. Booked in `plan.md` Rulings.

## Z495 (2026-10-05, from X3f's diagnosis)

The question: the diagnosis found and proved the causes of three symptoms; one form of symptom 1, no tab opened and the Files view left active (icons.yml and behavior.yml on TEST), has no cause found after 120 double clicks over a timing sweep on a scratch copy.

- Chosen: repair round 2 carries the three proved fixes; at X3f's landing look that form is tried on TEST with the network requests and `document.activeElement` recorded, and a reproduction goes to `/diagnose` with that evidence.
- Not chosen: holding the round until the form is found, which keeps three proved defects in the Files view; dropping the form, the lazy option.

Where it applies: X3f. Booked in `plan.md` Rulings.

## Z496 (2026-10-05, from D23's brief check closing)

The question: D23's user-visible choices UV-1, UV-2, UV-4 and UV-5, and the folder name Z476 named as `<root key>`.

- Chosen: UV-1 (a) a relative include path resolved against the repository root; UV-2 (a) oculus's messages on the language's own channel; UV-4 (a) two palette commands; UV-5 (a) a `references` view in the Explorer group, the AST and Memory Usage as Files sections, as VS Code's clangd draws them; the folder named by 16 hex digits of the SHA-256 of the root's real path.
- Not chosen: UV-1 (b) paths passed as written, the lazy option; UV-2 (b) a Hub channel and routes, two paths that can arrive out of order; UV-4 (b) one command with modes; UV-5 (b) a rail button, which changes Axel's rail table, and (c) results under the file tree.

Where it applies: D23. Booked in `plan.md` Rulings.

## Z497 (2026-10-05, from D38's brief)

The question: D38's user-visible choices 2 to 13.

- Chosen: each recommendation of the brief: (2) one request per source, merged on the page as each answers; (3) the states ok, limited, timeout, refused, failed, no-key, skipped; (4) one type list mapped to each source; (5) relevance asked of each source, the merged list sorted on the page, on the probe evidence that Crossref and Europe PMC sort by date wrongly; (6) a More control; (7) one hit per DOI, PubMed id or arXiv id, a preprint joined to its published version when a source names both; (8) a small Add form with bucket, project, relevance and why preset; (9) markup stripped and banned characters folded, names kept; (10) `literature:` in `behavior.yml` with `timeout_s: 20`, `per_source: 25`, `cache_min: 30`; (11) the incoming group at order 5, glyph `book`; (12) the tab's instance state, keyless toggles disabled with their key named; (13) a DOI query looked up by DOI.
- Not chosen: the brief's lazy options, (2) one request for all, (3) ok and failed, (4) untranslated types, (6) one page, (7) DOI alone, (8) one press, (9) text as given, (10) constants, (12) a list in `behavior.yml`, (13) a DOI sent as text.

Where it applies: D38. Booked in `plan.md` Rulings.

## Z493 (2026-10-05, from Q119's brief check, section 9)

The question: Q122: `config/catalogs/options.yml:3` and `:9` and `catalog/options.ts:145` define an option's `default` as "the value the tracked file holds", and no check holds it; the shipped files agree today (108 leaf entries, 0 differing).

- Chosen: (b) the three places say what `default` is: the value the Settings view's Reset writes and its Modified filter compares with, and for the settings `settings.ts` reads, the value used when the key is missing or wrong; Q119's case 9 holds that each shipped default reads through its reader.
- Not chosen: (a) a test holding each default equal to the file's value, which goes red after every Settings save and forbids the Modified state S5 builds; leaving the sentence as it is, the lazy option.

Where it applies: S5's repair round 1. Booked in `plan.md` Rulings.

## Z474 (2026-10-05, from D42's review)

The question: D42's review Spec 1: paging by `<hash>^` walks the first parent only, so the page after a merge, or after a side-branch commit at a page boundary, leaves out commits that changed the file; `--skip` under `--follow` repeats the first page on git 2.49.0 (Z434).

- Chosen: (a) the cursor and the answer keep their shape; the server reads the log from HEAD in git's order and answers the 50 rows after the cursor's row, so every page is a slice of one ordering and no commit is lost or repeated.
- Not chosen: (b) the first-parent paging kept, which loses commits in any repository with merges (the lazy one).

Booked in `plan.md` Rulings.

## Z475 (2026-10-05, from D42's review)

The question: D42's review, declined to judge: Open Timeline on a file while a pin holds another file releases the pin (the builder's judgment call).

- Chosen: (a) kept: the reader names a file by the command, so the Timeline shows it, and HELP.md says the pin is released.
- Not chosen: (b) the pin kept and the command showing nothing, which reads as a broken command (the lazy one).

Booked in `plan.md` Rulings.

## Z468 (2026-10-05, Axel)

Axel ruled that no step is ever added: the content of Q118, Q119, Q121 and Q122 is folded into S5 (Q119, Q122) and D33 (Q118, Q121), nothing dropped. Booked in `plan.md` Rulings.

## Z462 (2026-10-05, from Q119's brief)

The question: Q119's brief shares `config/catalogs/options.yml` with S5, which rewrites the entries whose descriptions Q119 edits, and HELP.md:282 and DESIGN.md 358-431 with D11.

- Chosen: (a) Q119 is prepared once S5 has landed, its line numbers read again then; D11, prepared after S5 and H3, follows Q119 in the queue where they share lines.
- Not chosen: (b) prepared now and merged by hand at landing, which the `spec` skill rules out for a merge judged not simple (the lazy one).

Booked in `plan.md` Rulings.

## Z463 (2026-10-05, from Q119's brief)

The question: Q119's brief decision 10: a wrong `port` in behavior.yml while the server runs takes its default under G13, which moves the server to 8790.

- Chosen: (a) the port takes its default as every other setting does, the move stated in HELP.md with its before and after, as G13's words say.
- Not chosen: (b) the port in force kept as a special case, an exception G13 does not name (the lazy one).

Booked in `plan.md` Rulings.

## Z464 (2026-10-05, from Q119's brief)

The question: Q119's brief premise 2: `config/catalogs/options.yml:3` cites `tests/checks/config/options-catalog.test.ts`, which does not exist, and nothing holds a catalog `default` to the tracked file's value.

- Chosen: (a) a step of its own, Q122: the sentence at `options.yml:3` made true, by naming the check that holds each catalog `default` equal to the tracked value or, if none is to exist, by saying what does.
- Not chosen: (b) left as a false sentence (the lazy one).

Booked in `plan.md` Rulings.

## Z458 (2026-10-05, from Q118's brief)

The question: Q118's brief O1: an Audit row has no place link (`Audit.svelte:124-126`) and `AuditFinding` carries no file (`data/model/index.ts:258-264`), so Enter on a row has nothing to open.

- Chosen: (a) each finding carries `file`, the hub-relative path it is about (empty for a missing file or a folder); the place becomes a link that opens it in a source tab, and Enter presses it, as VS Code's Problems list opens a row on Enter; the signature does not read `file`, so every mute is kept.
- Not chosen: (b) Enter presses the mute control, which writes `behavior.yml` from a key press and is not what VS Code gives a row's Enter; (c) Enter does nothing (the lazy one).

Booked in `plan.md` Rulings.

## Z459 (2026-10-05, from Q118's brief)

The question: Q118's brief O2: Enter on a Focus lane card does nothing, its name button carrying no `dataCardToggle` (`LaneCard.svelte:107-109`).

- Chosen: (a) folded into Q118: the name button gets `dataCardToggle`, `LaneCard.svelte` joins the write list.
- Not chosen: (b) a step of its own for one prop; (c) left dead (the lazy one).

Booked in `plan.md` Rulings.

## Z460 (2026-10-05, from Q118's brief)

The question: Q118's brief Decision 4 leaves the doc line of `ToolButton.svelte:106` ("Marks the project-card control...") false once the Audit and the lane card use `dataCardToggle`, and books its rewrite with a later split of the file.

- Chosen: (a) Q118 rewrites that one doc line to name what the prop marks on any card, as a one-line change that keeps the file at its line count, so `ToolButton.svelte` joins the write list.
- Not chosen: (b) booking the rewrite with a later split, leaving a false comment on main (the lazy one).

Booked in `plan.md` Rulings.

## Z461 (2026-10-05, from Q118's brief)

The question: Q118's brief records that a held card cursor may be lost on a reload, since the shell reconciles before a view's channel sends its first rows, for every view that reads the cursor, while the cursor is kept in the instance state the layout restores.

- Chosen: (a) a step of its own, Q121: the card cursor survives a reload in every view that reads it; diagnosed first, then built.
- Not chosen: (b) recorded as a case of Q118 and left (the lazy one); (c) folded into Q118, which is about the Audit rows and would grow into the shell's reconcile.

Booked in `plan.md` Rulings.

## Z454 (2026-10-05, from D11's brief check)

The question: D11's brief check case 31: `loadLocal` (`data/sources/config/local.ts:163-172`) throws on the first wrong `local.yml` key and `loadLocalOrDefaults` (:349-359) then uses every default, against G13 (a wrong value gives a finding naming the key and that key's default is used).

- Chosen: (a) Q119 widened to the readers of `local.ts`: a wrong key gives its finding and only that key takes its default; D11's case 31 expects the finding `local.yml: rite_dap_bin must be a non-empty string`, which holds before and after Q119. The code breaking an approved rule is a defect, fixed as Z443 fixes `settings.ts`.
- Not chosen: (b) a second step for `local.ts`, splitting one defect of one rule over two steps; (c) D11 alone fixing `local.ts` for its own key, which leaves every other key under the defect (the lazy one).

Booked in `plan.md` Rulings.

## Z455 (2026-10-05, from D11's brief check)

The question: D11's brief check N7 and N8: D11's brief shares `config/catalogs/options.yml` with S5 (adjacent hunks at the `claude_bin` and `open_bin` entries, and S5 gives each local.yml entry a `section:` the new `rite_dap_bin` entry then needs) and `config/text/app.yml` line 12 with H3 (one physical line both rewrite).

- Chosen: (a) D11 is prepared once S5 and H3 have landed, as the `spec` skill's Steps 5 says for a merge that is not simple; its brief check findings are closed now, and its premises are read again at its preparation.
- Not chosen: (b) D11 prepared now and the two files merged by hand at landing, which the skill rules out for a merge judged not simple (the lazy one).

Booked in `plan.md` Rulings.

## Z456 (2026-10-05, from D11's brief check)

The question: D11's brief check, declined to judge: whether a debug launch from a repository with no `.oculus/launch.yml` runs with no approval question, while `DESIGN.md:153` names a debug launch among the processes that need approval and Z92 says a launch runs after that approval.

- Chosen: (a) every debug launch asks the approval DESIGN.md:153 requires, the default configuration included, keyed by its launch text as a configured one is.
- Not chosen: (b) the default configuration launching without a question, which breaks DESIGN.md:153 (the lazy one).

Booked in `plan.md` Rulings.

## Z457 (2026-10-05, from D11's brief check)

The question: D11's brief check P6: rite_dap's `evaluate` of an undefined name adds that name to the frame's Module scope as `<undefined>`, so a hover over a comment word or a special form changes what the Variables section shows.

- Chosen: (a) the hover evaluates only a word that a scope of the paused frame already holds (read from the published variables), so a hover never writes into the adapter; a watch and a console line evaluate as the reader typed them, and Variables shows what the adapter answers.
- Not chosen: (b) the client hiding `<undefined>` entries, which hides a value the adapter reports; (c) a fix in cathedra's adapter, outside this repository and this plan (the lazy one for this step, since it leaves the hover writing).

Booked in `plan.md` Rulings.

## Z453 (2026-10-05, step X3f's landing)

The question: the landing look found the keyboard not in the kept tab's editor after a double click (round 1 item 7), cause not known.

- Chosen: (a) X3f lands with its three fixes at landing; the defect is step Q120, its cause found with /diagnose first.
- Not chosen: (b) X3f held off main until the cause is found, holding back the parts the look found working.

Where it is built: step Q120. Booked in `plan.md` Rulings.

## Z442 (2026-10-05, step X3e)

The question: The write-token sentence of `server/core/auth.ts:97` is answered by every route, so capitalising it changes routes outside git.

- Chosen: (a) the sentence is worded once in the server catalog as the other server sentences become (Z439's neighbour, the brief's Decision 8), every route answering it changes with it, and the eleven test assertions quoting the old words follow.
- Not chosen: (b) a second git-only sentence beside it, which says one refusal two ways; (c) leaving it lower case (the lazy one).

Where it is built: X3e's brief, D5. Booked in `plan.md` Rulings.

## Z437 (2026-10-05, step S5)

The question: S5's new list check would refuse the G9 route test's input `'queued'`, and its new catalog-findings test needs a guarded entry.

- Chosen: (a) the input becomes `'revision'`, a status the list holds, so the test still proves a list write's undo through the route; T1 joins G13.
- Not chosen: (b) leave `waiting_status` unchecked by the server (the lazy one), which accepts a value the page refuses.

Where it is built: S5's brief, Decision 25, and `agents/guarded.md` G13. Booked in `plan.md` Rulings.

## Z434 (2026-10-05, step D42)

The question: How D42 pages a file's history, since `--skip` under `--follow` counts the whole walk and repeats page one.

- Chosen: a cursor `before=<hash>` with the path at that commit, which pages correctly (probe: `git log --follow -51 e6ef04947^ -- tools/oculus/HELP.md`).
- Not chosen: (b) read the whole history once and page on the client, which reads every commit of a 1,000-commit file to show 50; (c) keep the cap of 50 with no paging (the lazy one), which hides history.

Where it is built: D42's brief. Booked in `plan.md` Rulings.

## Z435 (2026-10-05, step D42)

The question: D42's user-visible shapes (menu items, row content, date, section controls, tab label) were taken in the brief without booking.

- Chosen: the brief's options (a) for each, as VS Code's Timeline has them.
- Not chosen: the smaller options (author only, no controls, no menu item), the lazy ones, which leave the Timeline short of VS Code's.

Where it is built: D42's brief. Booked in `plan.md` Rulings.

## Z436 (2026-10-05, step H3)

The question: H3's brief check found lines the map makes false outside its write list, a third map it did not name, and no later step keeping the map true.

- Chosen: widen H3 to those lines and add the map to M6's and M8's paths.
- Not chosen: (b) leave them for a later step (the lazy one), which ships a map false at M6's landing and a README calling itself the map.

Where it is built: H3's brief. Booked in `plan.md` Rulings.

## Z433 (2026-10-05, step D44)

The question: whether D44's two checks become guarded tests: Submit runs only a confirmed plan equal to the server's plan at the press, and the warning for a job script that never uses `/local/$SLURM_JOB_ID`.

- Chosen (a): both guarded, in `tests/server/machine/hpc/submit.test.ts`, since a failure of either runs a job against the cluster's I/O rule or one the reader did not confirm.
- Not chosen: (b) neither guarded, checked by quoted runs and the look only (the lazy one), which lets a later change drop either check unseen; (c) only the first, which leaves the scratch warning unprotected.

Where it is built: D44's brief at its /spec run. Booked in `plan.md` Rulings.

## Z430 (2026-10-05, step D44)

The question: where Submit copies a project's code on the cluster. Only btfno's cluster folder is `~/projects/<id>`; six projects' run scripts read their code from another folder by absolute path.

- Chosen (b): a manifest key `paths.cluster` in the path overrides, default `~/projects/<id>`, with D44 writing the six values read from each project's own run script; rsync copies the project's `code/` folder.
- Not chosen: (a) always `~/projects/<id>` (the lazy one), which makes six projects' jobs run their old code; (c) a file on this machine only, which hides a project fact from its manifest; (d) reorganising the cluster folders and scripts first, a different concern.

Where it is built: D44's brief. Booked in `plan.md` Rulings.

## Z431 (2026-10-05, step D44)

The question: which reader parses a job script for Submit's scratch check.

- Chosen (a): `sh-syntax` 0.7.0, MIT, no dependencies, which reads quotes, comments and here-documents.
- Not chosen: (b) `shell-quote`, which reads one command line and no here-document; (c) a hand-written reader (the lazy one).

Where it is built: D44's brief. Booked in `plan.md` Rulings.

## Z427 (2026-10-05, step D37)

The question: Cmd+Z after Format Document on a `.tex` file does not undo the format, and reading the code did not find why.

- Chosen (a): diagnose it on TEST with `/diagnose` while D37 builds, `latex.formatter` set to `tex-fmt` for the probe and put back; the fix joins D37 as a repair round.
- Not chosen: (b) diagnose it at D37's landing look, which needs its own step for the fix; (c) drop it (the lazy one), which leaves HELP.md false.

Where it is built: D37's Step 0 in `plan.md`. Booked in `plan.md` Rulings.

## Z429 (2026-10-05, step X3f)

The question: X3f's builder found that case 33 (a removed file pressed opens the cannot-open line) has no rule in the brief; today a removed file of a name outside the named formats opens a download tab with a dead link.

- Chosen (1): a 404 is read as a `missing` kind and opens the source tab's cannot-open line with Retry, as VS Code opens an editor saying the file was not found; three paths join the step.
- Not chosen: (2) open nothing and say it in the Files view, a new place to say it that nothing names; (3) reword the case to the download tab, which keeps a dead link (the lazy one).

Where it is built: `agents/briefs/X3f-cases.md`. Booked in `plan.md` Rulings.

## Z428 (2026-10-05, step S5)

The question: S5 needs a heading for every option and a control for every text, list and family field, and the catalog keys that say them.

- Chosen: the table and the decisions of `agents/briefs/S5.md`; each field takes the control its value needs (a choice of a short list or of another list's keys, a glyph, a hue or palette colour picker, a multi-pick, a folder or file box, a nested sub-editor), text only for free words and for names the reader makes up.
- Not chosen: keeping text boxes for the fields whose values come from a list (the lazy one), and per-option control code in the view in place of catalog keys, which would put the vocabulary outside `options.yml`.

Where it is built: S5's brief. Booked in `plan.md` Rulings.

## Z151 (2026-10-01 11:43, step Q88b)

The question: building the Files view's file operations takes user-visible choices the plan leaves open: whether they show in History with an undo, their route, the label of a two-file diff, the name rule, Upload's limit, the delete question, where the clipboard lives, what of the Explorer stays X3a's, how local.yml is guarded, where Find in Folder shows, and what a read-only row offers.

- Chosen (a): as Q88b's brief, Decisions 1 to 11: not recorded in History (History is the log of `api/write`'s structured writes, and a source save is not in it either); `POST /api/ops` and `GET /api/ops` for the compare; `{left} vs {right}`; VS Code's macOS name rule; files under the 32 MiB body cap the server has; the delete question always shown, no opt-out key; the clipboard and the compare selection page-wide; multi-select, drag and drop, Duplicate, the title-bar buttons, the Explorer's keys and the menu's key hints X3a's (VS Code's macOS rename key is Enter, which opens a file in oculus; booked on X3a's line for its /spec), the wire shapes taking lists; `config/local.yml` protected from every write and copy through the Files view (it holds this machine's secrets), its compare allowed as the source tab reads it; Find in Folder on every folder row, a root's included, and the root's Find in Workspace gone, as VS Code's source places them; the write items on every row with `denied` said, since a listing has no writable flag.
- Not chosen: (b) each operation a write kind of `api/write`, recorded in History with an undo, which needs a record shape for files and an inverse for a Trash move that `trash` does not report.

Where it is built: Q88b's brief, "Decisions taken in this brief". Booked in the state file's closed log and `plan.md` Rulings.

Reviewed 2026-10-02 (Axel's review of every choice): built wrong. VS Code's Explorer undoes its file operations (`explorer.enableUndo`, default true) and puts the delete question behind `explorer.confirmDelete`. Ruled by Axel: file operations go into History with undo and the delete question gets a setting; built in X3a (Z197).

## Z150 (2026-10-01 11:40, step Q88b)

The question: Q88b's line covers three surfaces, each the size of a step: the Files view's file operations (New File, New Folder, Rename, Delete to the Trash, Cut, Copy, Paste, Upload, Compare Selected, Reveal in Finder, Find in Folder), the Source Control rows' git operations (thirteen, each a new server write or read), and the pane strip (Lock Group, New Text File, the Tab Bar and Editor Actions settings) with the page-wide right-click handler.

- Chosen (a): split by surface into Q88b (Files), Q88c (Source Control, after Q88b, which brings `trash`) and Q88d (the pane strip and the right-click handler), as S3 and X3 were split. X3c waits for Q88d, X3a for Q88b.
- Not chosen: (b) one step for all three, one builder and one review across three surfaces.

Where it is built: `plan.md`'s Q88b and Q88c lines. Booked in the state file's closed log and `plan.md` Rulings.

Axel's review (Z152, 2026-10-01 13:11): Q88c and Q88d merged into one step Q88c, after Q88b and S3c; X3c waits for Q88c. Q88b stays its own step (in flight).

## Z149 (2026-10-01 11:08, step S3c)

The question: S3c's brief check found three things the brief left open about the Settings editor. (1) The rail editor and Reset all pages, drawn as the controls of the `rail` and `arrangements` rows, each carry their own heading; (2) what Modified and Reset mean for a "This browser" row; (3) the ui store keeps a seventh per-browser value, the terminal text size, that the brief did not list.

- (1) chosen (a): drawn as a row's control, each leaves out its own heading, since the row's title and the catalog's description stand in its place; their sentence about what a row is stays. Not chosen: (b) both headings kept under the row's title, a heading twice.
- (2) chosen (a): a "This browser" row is Modified when this browser holds a value of its own, and Reset Setting forgets that value so the config's default applies; the ui store takes null for the wallpaper and the code theme as it does for the text size. Not chosen: (b) no Modified or Reset on those rows, the lazy option.
- (3) chosen (a): the terminal text size is a "This browser" row. Not chosen: (b) left to the terminal's own font tools only, the lazy option.

Where it is built: S3c's brief, "The step's line and its rulings" and What to build 1 and 2. Booked in the state file's closed log and `plan.md` Rulings.

## Z142 (2026-10-01 06:19, step X3d)

The question: X3d's landing look on TEST showed two differences that are on main before the step: a pane's header actions wrap onto a second line when the pane is narrow and its title long (`Pane.svelte`'s `.tools`, about 480 px), and an open editor or diff keeps the old theme's colours after a live theme switch. (1) Fold both into U2, the step that audits every view's look against VS Code's; (2) a step of their own.

- Chosen (1): U2's What to build 3 and its case 11 carry both. Not chosen: (2) a new step, which would split work U2 exists to do.

## Z141 (2026-10-01 05:31, step X3d)

The question: Round-1 ruling 20 said the change row's status letter keeps its mono font; it is drawn in the interface font (`ChangeRow.svelte:212`), which the first build's audit requires, so the ruling's premise was wrong. (1) Keep the interface font, as built. (2) Mono and the audit changed. Neither is the lazy one.

- Chosen (1): the interface font, as built. Not chosen: (2) mono with the audit changed.

Reviewed 2026-10-02 (Axel's review of every choice): the outcome is right and the reason given was not one; the reason is VS Code's. VS Code draws the letter as `.monaco-icon-label:after{opacity:.75;font-size:90%;font-weight:600;...}` (its `workbench.desktop.main.css`), with no font family of its own, so the letter is in the label's interface font, as built.

## Z140 (2026-10-01 05:31, step X3d)

The question: Round-1 ruling 4 asked for one shared declaration of the diff pane's and its file header's wall surface; `tests/ui/theme/colours.test.ts` and `wall.test.ts` accept under `body.wall` only a surface token or the literal `color-mix(in srgb, var(--chip) var(--wall-panel), transparent)`, which 13 components repeat.

- Chosen (2): one surface token, the checks taught it, all 13 components on it, at X3d's landing. Not chosen: (1) two literals and an audit (lazy); (3) one component for header and pane.

## Z139 (2026-10-01 03:36, step X3d)

The question: a renamed file in a group diff is drawn as a new file, since `GitEntry` (`model-sessions.ts:323`) holds no old path.

- Chosen (1): `GitEntry` gains `from`, read with rename detection, and the group diff draws "R" and the old path, in X3d's repair round. Not chosen: (2) leave it (lazy).

## Z137 (2026-10-01 03:20, step Q109)

The question: the names of D30's four keys under `terminal:` in `config/appearance.yml`, which Z82 (a) named only by meaning.

- Chosen (a): VS Code's names for the same settings in the file's snake case: `mac_option_is_meta` (false), `copy_on_selection` (false), `cursor_style` (`block`, `line` or `underline`, VS Code's words; `line` is xterm's `bar`) and `cursor_blinking` (false), each default today's behaviour. Not chosen: (b) names of our own (Option as Meta as `option_meta`), which a reader who knows VS Code would have to learn again.

## Z136 (2026-10-01 03:20, step Q109)

The question: the capped debounce Z135 asks for is a debounce with a maximum wait, which `perfect-debounce` (the five server watchers' only debounce, `grep -rln perfect-debounce src tests`) lacks; `libraries: check` names the candidates: `es-toolkit` 1.52.0 (MIT, Toss, released 2026-08-28, own types) whose `es-toolkit/compat` `debounce` takes `maxWait`, `lodash-es` 4.18.1 (MIT, needs `@types/lodash-es`), or a cap written by hand around `perfect-debounce`.

- Chosen (a): `es-toolkit`'s `debounce` from `es-toolkit/compat` with `maxWait` in all five watchers, and `perfect-debounce` removed from `package.json`, so the server has one debounce. Not chosen: (b) `lodash-es` (two packages for the same function); (c) a cap written by hand (lazy, code a library already has).
- Corrected by the orchestrator, automode, at Q109's brief check (`agents/reviews/Q109-brief-check.md`): to (b) `lodash-es` 4.18.1 (MIT, released 2026-04-01) with `@types/lodash-es` 4.17.12, `perfect-debounce` removed. es-toolkit's `maxWait` is checked only when the debounced function is called, so writes every 450 ms publish a change 1150 ms late against a 1000 ms bound; lodash fires on a timer at `maxWait` (1450, 2450 under the same writes) and raises `maxWait` to at least the wait. Not chosen: (a) es-toolkit kept with the bound widened to `maxWait` plus the quiet (lazy, a check loosened); (c) a cap written by hand (code a library already has).

Reviewed 2026-10-02 (Axel's review of every choice): the first choice, es-toolkit, was wrong and is corrected above to lodash-es. `package.json:26` holds `@types/lodash-es` and `:69` `lodash-es`, and neither `es-toolkit` nor `perfect-debounce` is in it; `maxWait` is passed in `usage/watch.ts:141`, `watch/local.ts:49` and `watch/bookmarks.ts:84`.

## Z131 (2026-10-01 03:08, step S3a)

The question: whether the week's ticker lines follow `focus_label_mode` with the lane cards, reversing a clause of Axel's Z120 (a). Axel: "you decide 131".

- Chosen (a): cards and ticker lines both follow the key, as S3a built it; one setting governs every project name on the Focus board, and the default `short` changes nothing on screen. Not chosen: (b) the ticker keeps the short handle (lazy, the narrower reading).

## Z135 (2026-10-01 03:10, step Q109)

The question: the same restarting perfect-debounce with no maximum wait holds four more watchers back under steady writes: `machine/usage/watch.ts:94` (500 ms, which also watches Claude's session store and so is held while a session works, its 60 s clock the only update), `root/watch/portfolio.ts:396` (200 ms), `root/watch/bookmarks.ts:69` (500 ms) and `root/watch/local.ts:32` (200 ms); found by Q109's diagnosis 3 by reading, confirmed by `grep -rn perfect-debounce src/lib/server`.

- Chosen (a): Q109 makes the cap one shared helper and puts every one of the five watchers on it, each with a test under steady writes, since its subject is the same defect. Not chosen: (b) a step of its own (a tiny step); (c) only the sessions watcher capped (lazy).

## Z134 (2026-10-01 02:47, step Q109)

The question: the `sessions` channel publishes nothing while a session store is written more often than every 500 ms (one debounce with no maximum wait, `src/lib/server/root/watch/sessions.ts:209-216`).

- Chosen (a): diagnosed and fixed in Q109, whose subject is the terminal list reaching the page. Not chosen: (b) a step of its own; (c) nothing built (lazy).

## Z133 (2026-10-01 02:23, step S3a)

The question: `title:` and `icon:` on the `collections` rows of `config/sources.yml` have no reader (`src/lib/data/index.ts:60-69` keeps `key` and `file`).

- Chosen (a): remove them, as Z130 (a) removed keys no code reads; in S3a's repair round 1. Not chosen: (b) keep them (lazy). `tier:` on the `scan` rows is read by the Projects tab's count split and stays.

## Z132 (2026-10-01 02:23, step S3a)

The question: `map_label_mode` says `title` for the full title where the other label modes say `full`.

- Chosen (a): the map takes `short|full`; in S3a's repair round 1. Not chosen: (b) leave the map's word (lazy).

## Z122, taken off this list (2026-10-01 02:23)

Z122 reverses a clause of Axel's Z120 (a), which automode leaves to him; it is open item Z131.

## Z130 (2026-10-01 01:08, step S3a)

S3a's first run: `board.no_funding.label`, `board.no_funding.sub` (`config/layout.yml:132-134`) and `indexes` (`config/sources.yml:64-69`) have no reader in `src`, so the options catalog can neither leave them out nor describe them truthfully. (a) Remove the three keys and their comments; for: the catalog and the files agree, and the Settings editor offers no option that does nothing; against: two more paths for S3a. (b) Build readers; for: nothing removed; against: the no_funding words would duplicate the text catalog, and `indexes` would be a feature no plan line names. (c) Keep them with entries saying nothing reads them; for: no change to the files; against: inert options in the editor. Closed (a): nothing reads them (the cockpit reads its own copy, `tools/cockpit/data/config/layout.yml:128`). The lazy option was (c).

## Z128 (2026-10-01 00:10, step Q107)

The question: two browser tabs each write the ui store whole, so one drops the other's instance records.

- Chosen (a): `save` merges into the saved records and the store follows another tab's saves, the appearance staying each tab's own; in Q107's repair round. Not chosen: (b) only the docs corrected (lazy).

## Z126 (2026-10-01 00:08, on Axel's question whether other steps are too tiny)

The question: which queued steps are small enough to fold into a step they belong with.

- Chosen (a): D26 into D27 (one extension-to-language map, one grammar loader), D29 into D25 (the editor's per-language options), D30 into Q109 (the terminal), D34 into D23b (two more servers on D23's relay), A2 into D20 (starting an agent session). Kept: D15 (widened to `pdfjs-dist` and SyncTeX both ways, not small), D31 (a git poller no queued step covers), the Q85a steps (Z96, Axel's split; Z127). Not chosen: (b) leave them as steps (lazy).

## Z125 (2026-10-01 00:03, on Axel's word against tiny steps)

The question: where the `focus_label_mode` reader (Z120, Z122) and the `stale_days` fold (Z123) are built.

- Chosen (a): inside S3a, whose catalog describes both keys. Not chosen: (b) one small step holding both (lazy, and a tiny step).

## Z123 (2026-10-01 00:00, step S3a's brief check; adds Q113)

The question: `stale_days` and `refresh_stale_days` both set a feed's staleness (`feeds.ts:56-65`), the later always winning, and `stale_days.audit` has no reader.

- Chosen (a): `refresh_stale_days` is the one key, `stale_days` and the fallback `STALE_DAYS` in code removed; built in S3a (Z125). Not chosen: (b) keep both, the catalog describing the dead values (lazy).

## Z122 (2026-10-01 00:00, step Q112)

The question: Z120 (a) had the comment drop the "This week" ticker on the wrong fact that oculus has none; the Focus board draws it and names projects through the same `labelOf` as the cards.

- Chosen (a): the cards and the ticker lines both take `focus_label_mode`, and the comment keeps the ticker. Not chosen: (b) cards only, the comment dropping the ticker (lazy).

Reviewed 2026-10-02 (Axel's review of every choice): Z120 (a) first reversed Axel's ruling on the ticker; this entry and Z131 put it back. The ticker reads `focus_label_mode` (`src/lib/state/boards/ticker.ts:195`) and names projects through `focusLabel(project, labelMode)` at lines 215, 337 and 382.

## Z121 (2026-09-30 23:41, steps S3a and S3b)

The question: four details of the options catalog.

- (1) chosen (a): the file holds one top-level key `options:`, so the merged config gains one key and not six keys named after files. Corrected 23:58 from S3a's brief check: the reason given first, that every other catalog holds one key named for itself, is wrong for `vocab.yml`, which holds 24; the choice stands on the reason above. Not chosen: (b) the six config file names as top-level keys.
- (2) chosen (a): an option's default is the value the tracked file holds. Corrected 23:58 from S3a's brief check: the clause "`null` where leaving the key out means something" is dropped, since the two keys it named hold values in the tracked file (`terminal.font_px: 12.5`, `wallpaper.popover_opacity: 0.97`); their defaults are those values, and their descriptions say what leaving the key out does. Not chosen: (b) the code's fallback, which most readers do not have (lazy).
- (3) chosen (a): a number is refused when oculus's own config readers refuse it, so no min or max fields. Not chosen: (b) `min`, `max` and `integer` in each entry.
- (4) chosen (a): the catalog check fails on a missing or empty description. Not chosen: (b) no such check (lazy).

Reviewed 2026-10-02 (Axel's review of every choice): two reasons were wrong when first given and are corrected above; the built file is right. `grep -c "^options:" config/catalogs/options.yml` prints 1 and the file has 1 top-level key; `config/appearance.yml:32` holds `font_px: 12.5` and `:49` holds `popover_opacity: 0.97`, the defaults the catalog takes.

## Z119 (2026-09-30 23:41, step S3)

The question: whether the Settings editor is one step. Its brief check judged it too large for one builder.

- (a) chosen: three steps, S3a the catalog and its check, S3b the `config-key` write, S3c the editor after both, as Z96 split Q85a.
- (b) not chosen: one step (lazy).

## Z118 (2026-09-30 23:24, step S3)

The question: four shapes of the Settings editor and its catalog that Z94 left open.

- (1) chosen (a): a family of records (the themes, the rail, the arrangements, the collections and the like) is one catalog entry with a `fields:` map explaining each field once. Not chosen: (b) the family explained in one description (lazy).
- (2) chosen (a): every option carries its default except a family and a `local.yml` key. Not chosen: (b) families carry their shipped records as a default.
- (3) chosen (a): the Modified filter is `@modified` typed in the search box, with a filter button that types it, as VS Code does. Not chosen: (b) a checkbox beside the search.
- (4) chosen (a): the per-browser appearance values stay in the Settings view as a group "This browser", and the rail editor and Reset all pages are the controls of their rows. Not chosen: (b) moved out of the Settings view (lazy).

Where it is built: S3's brief, "Decisions taken in this brief" 1 to 4. Booked in the state file's closed log and `plan.md` Rulings.

## Z117 (2026-09-30 22:58, step Q106)

The question: after the dialog fix, where is the keyboard once a tab of another pane is chosen in the palette (Cmd+K)?

- (a) chosen: the chosen tab becomes the active tab and the keyboard goes to it, as VS Code's Quick Open does.
- (b) not chosen: the keyboard goes back to where it was before Cmd+K, so the chosen tab is shown but the other pane stays active. This was the lazy option (no code).

An editor action from the palette (Add Line Comment, Fold All) moves no tab, so the keyboard stays in the editor; the palette's `:tab` and `:goto` commands land on their tab as a picked tab does.

Where it is built: Q106's brief, item 6 (`Palette.svelte`'s `choose` and `run`) and case 19; `HELP.md:90` and `DESIGN.md:218` say it. Booked in the state file's closed log and `plan.md` Rulings.

## Z153 (2026-10-01 13:39, step S3c)

The question: the Terminal text size box and a config number row read a number by one rule; that rule accepts an exponent, so `1e1` is 10.

- Chosen (a): one rule, `1e1` read as 10 in both; `0x10`, `Infinity`, `1,5` and `1x` refused with the config row's message.
- Not chosen: (b) exponents refused in both, which changes a config row's answer; (c) a second rule only for the box.

Where it is built: S3c's round 1. Booked in the state file's closed log and `plan.md` Rulings.

Reviewed 2026-10-02 (Axel's review of every choice): the outcome is right and the reason given was not one; the reason is VS Code's. VS Code reads a number setting with `parseFloat` (`static float(o,e){return typeof o=="string"&&(o=parseFloat(o)),...}` in its `workbench.desktop.main.js`), which reads `1e1` as 10. VS Code would read `0x10` as 0; oculus refuses it with the config row's message instead of reading a wrong number.

## Z154 (2026-10-01 14:12, step Q85b)

The question: seven answers of the state layer that Q85b's rulings did not name, N1 to N7 of its final report.

- Chosen (a), as built: a channel payload checked once per frame by the socket; an agents answer with lists of the wrong type a failed read; a deposit state that is not whole read as none; a lookup by `constructor` or `__proto__` answers nothing; a search body that is null or not JSON says `HTTP 200`; a terminal counts as busy only when `busy` is `true`; a start answer with an id of the wrong type started with no id.
- Not chosen: a schema pass on every read of a payload; partial values whose type says they are whole; the old answers.

Where it is built: Q85b. Booked in the state file's closed log and `plan.md` Rulings.

Reviewed 2026-10-02 (Axel's review of every choice): built wrong. The seven answers were accepted as built without judging each, and a search can fail with the words "HTTP 200" (`src/lib/state/sources/search.svelte.ts:127`). Ruled by Axel: each answer judged on its own and the search error made a sentence; built in D32 (Z197, Z198).

## Z155 (2026-10-01 14:56, step Q85b)

The question: an `/api/agents` answer of 200 whose body lacks the `agents`, `accounts` or `findings` list was handed to the view, which then throws reading `agents.find`.

- Chosen (a): a missing list makes the answer a failed read, as a list of the wrong type already does.
- Not chosen: (b) keep handing such a body on, which keeps the throw.

Where it is built: Q85b's round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z156 (2026-10-01 14:56, step Q88b)

The question: a search scoped to a folder that is not there showed the route's English text, never the catalog sentence.

- Chosen (a): the 400 body carries the refusal word `refused` beside `error`, and the page says the catalog sentence for a word it knows.
- Not chosen: (b) the page matching the route's English text.

Where it is built: Q88b, as the builder's report states it. Booked in the state file's closed log and `plan.md` Rulings.

## Z157 (2026-10-01 15:03, step U3)

The question: a 22 px header (Z146) cannot hold a 26 px search box or text button, so where do a view's inputs and filters go.

- Chosen (a): the header holds the title and 20 px icon actions, with an overflow opener for what does not fit; a bar under the header holds the search boxes, selects, segments, filter toggles and the text buttons whose words carry state.
- Not chosen: (b) a header that grows to hold inputs; (c) every control behind the overflow opener.

Where it is built: U3. Booked in the state file's closed log and `plan.md` Rulings.

## Z158 (2026-10-01 15:14, step Q88b)

The question: the Delete question of a link to a folder said "and its contents", because the listing could not tell a link from a folder.

- Chosen (a): the listing's entry carries `link: true` for a symbolic link, and a link takes the file message.
- Not chosen: (b) keep the folder message for a link.

Where it is built: Q88b's round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z159 (2026-10-01 15:14, step Q88b)

The question: whether a Cut paste that never reached the server clears the clipboard.

- Chosen (a): it keeps the Cut, since nothing moved; a paste the server refused clears it.
- Not chosen: (b) clear it on every failure.

Where it is built: Q88b's round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z160 (2026-10-01 15:22, step U3)

The question: the header keeps icon actions only, and the add actions have no glyph.

- Chosen (a): one new glyph `add` (Lucide `plus`) for the add actions; other actions without a glyph go to the bar as text buttons.
- Not chosen: (b) a glyph for every such action; (c) the add actions in the bar.

Where it is built: U3. Booked in the state file's closed log and `plan.md` Rulings.

## Z161 (2026-10-01 15:36, step U3)

- Chosen (A): U3 changes `TabFace.svelte`'s `.cells` to `--fs-xs` and its focus ring to 1px offset -1px, with that file's type-scale pin; nothing else of the tab strip.
- Not chosen: (B) except `ui/tabs/` from case 8's greps (the lazy option).

Where it is built: U3. Booked in the state file's closed log and `plan.md` Rulings.

## Z162 (2026-10-01 16:00, step Q88b)

- Chosen (a): `protected` refuses by identity only (device and inode); making a file where none is at the path is never refused.
- Not chosen: (b) refuse by name in any letter case even where nothing is at the path.

Where it is built: Q88b's landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z163 (2026-10-01 16:55, step Q85c)

- Chosen (a): the step's paths gain `src/lib/data/sources/yaml-file.ts`, where the `readFile` clone of the five source readers is folded, and the rewrite of allowlist lines 46 and 51-54 to the moved test paths; the changed answers are `flattenText` and `loadConfig`'s merge skipping an own `__proto__` key.
- Not chosen: (b) book the fold and the `loadConfig` defect as later steps, the lazy option.

Where it is built: Q85c. Booked in the state file's closed log and `plan.md` Rulings.

## Z164 (2026-10-01 17:12, step U3)

- Chosen (b): a fresh builder takes over U3's worktree as it stands, starts no agent, finishes every item from the brief and the diff as left, runs the cases and reports.
- Not chosen: (a) resume the interrupted builder, which Axel says cannot be done; (c) discard the worktree, which throws away work with no defect found in it.

Where it is built: U3. Booked in the state file's closed log and `plan.md` Rulings.

## Z165 (2026-10-01 17:12, step D31)

- Chosen (a): DESIGN.md:128, DESIGN.md:344 and the head comment of `src/lib/server/git/git-write.ts` name one exception, the timer of `git.autofetch_minutes`, which runs only `git fetch --prune` through the existing call site, in repositories `git remote` names a remote for, only while the key is above 0.
- Not chosen: (b) keep the rule absolute and reverse Z83, the lazy option.

Where it is built: D31. Booked in the state file's closed log and `plan.md` Rulings.

## Z173 (2026-10-01 18:45, step Q85c)

- Chosen (a): the `meta` loops of `sources/collections.ts` and `sources/registries.ts` and the `fields` loop of `snapshot/normalise.ts` skip an own `__proto__` key, with a case each, in Q85c's repair round 1, so the sentence Q85c adds to `DESIGN.md:148` holds for the data folder.
- Not chosen: (b) a booking for a later step, the lazy option.

Where it is built: Q85c. Booked in the state file's closed log and `plan.md` Rulings.

## Z174 (2026-10-01 18:56, step D35)

- Chosen (a): the readers refuse `slurm.poll_min`, `slurm.quota_min`, `calendar.poll_min` and `mail.poll_min` unless above zero, `slurm.days`, `calendar.days_back` and `calendar.days_ahead` below zero, and `mail.per_signal` unless a whole number above zero; the Settings write refuses the same values through those readers, and `options.yml` states each bound. Built in D35, since a cadence of zero made live is a busy loop against the cluster or a provider.
- Not chosen: (b) the readers left accepting any number, the lazy option, leaving a Settings control that makes a poller misbehave.

Where it is built: D35. Booked in the state file's closed log and `plan.md` Rulings.

## Z175 (2026-10-01 18:59, step Q88c)

- Chosen (a): the two rows D31's corrected table shows differing from VS Code that Z172 did not cover are brought to VS Code's default in Q88c: `git.countBadge`, the count of changed files on the rail item that opens the Repositories view (VS Code's `all`, every repository's changes), and `git.autoRepositoryDetection`, each configured root that is not itself a repository scanned one folder deep for repositories (VS Code's `git.repositoryScanMaxDepth` of 1), each listed on the `git` channel like a root.
- Not chosen: (b) both kept as they are and named in Q88c's list of fixed choices, the lazy option, since a repository inside a configured folder stays unseen and the rail says nothing of pending changes.

Where it is built: Q88c. Booked in the state file's closed log and `plan.md` Rulings.

## Z176 (2026-10-01 19:03, step D27)

- Chosen (a): the one extension-to-language map is a top-level key `languages:` in `config/sources.yml`, oculus's language name to a list of endings, an entry with a leading dot an extension and one without a whole file name compared lowercased, the whole name matched first; shown in the Settings view through a family entry of `options.yml`.
- Not chosen: (b) a map from each ending to its language, which repeats the language name on every line and is not the per-language shape Z78 (2) names; (c) the key in `behavior.yml`, whose keys are thresholds and cadences rather than how a file is read.

Where it is built: D27. Booked in the state file's closed log and `plan.md` Rulings.

## Z174, amended (2026-10-01 19:11, step D35)

- Chosen (a): the bounds have an upper limit as well: `slurm.poll_min`, `slurm.quota_min`, `calendar.poll_min`, `mail.poll_min` and `usage_refresh_min` from 1 to 35791 minutes (the longest a Node timer holds; a larger value fires every millisecond); `slurm.days`, `calendar.days_back` and `calendar.days_ahead` whole numbers from 0 to 3650 (ten years); `mail.per_signal` a whole number from 1 to 500 (Gmail's page ceiling).
- Not chosen: (b) "above zero" alone, the lazy option, which leaves 0.00001 and 40000 minutes spinning.

## Z177 (2026-10-01 19:11, step D35)

- Chosen (a): every `local.yml` key except `calendars`, `calendar_dir`, `mail` and `mail_dir` is read once at start and used from that value everywhere; the per-request re-reads of `hub`, `sessions_overrides`, `bookmarks`, `changes` and the terminal routes' `claude_bin` take the start value, so no key is half live; each such key's description says a change takes effect when the server is started again, and `HELP.md:236` says so. Built in D35.
- Not chosen: (b) the per-request re-reads kept with a sentence describing the split, the lazy option, which leaves a hand-edited `hub` writing to one hub while the page shows another until a restart; (c) every key made live, rebuilding the watchers on a `hub` change, a different concern from Z166, which ruled that these keys take a restart.

Where they are built: D35. Booked in the state file's closed log and `plan.md` Rulings.

Reviewed 2026-10-02 (Axel's review of every choice): built wrong. Axel's question behind Z166 asked whether every YAML file reloads, and the restart exception for `local.yml` was written into Z166's option (a) and chosen again here; D35 then removed the per-request re-reads of `local.yml`. Withdrawn by Z198 and Axel's D35 redo ruling: D35 is taken back out of main and prepared again with every `local.yml` key live and every line of this choice removed.

## Z178 (2026-10-01 19:44, step D27)

- Chosen (a): the `languages` map sits in a new Settings section named Files, the group VS Code's Settings editor puts `files.associations` under, and the status bar and the language picker show each new language by VS Code's own display name: C, C++, CMake, Lua, Ruby, SCSS, Java, Dart, Fortran, Fortran (Fixed Form), Jinja, Svelte and Rite.
- Not chosen: (b) the map under an existing section (Code theme or Roots), which holds keys of another subject; (c) the raw ids (`cpp`, `fortran-fixed`) as display names, the lazy option, since the status bar then shows ids no other language there shows.

Where they are built: D27. Booked in the state file's closed log and `plan.md` Rulings.


## Z179 (2026-10-01 20:58, step Q85d)

- Chosen (b): the bodies the views fetch (Changes, CommitFiles, Diff, Graph, Merge and Source's gutter) are read by the rule the state layer reads the server's answers by, in a new `state/sources/repositories/answers.ts`: a list read item by item, the passing items kept, and an `error` that is not text answered by the view's own failure sentence. The answers that change are each a case that fails on the unchanged tree.
- Not chosen: (a) today's answers kept, a cast list of unchecked items handed on whole and `DESIGN.md:148` naming the views as an exception, the lazy option, since it leaves the untyped input the step exists to end.

Where they are built: Q85d. Booked in the state file's closed log and `plan.md` Rulings.

## Z182 (2026-10-01 21:53, step X3a)

- Chosen (a): the Explorer's problem decorations move to D33, the Problems view, which brings the diagnostics they read, and the Outline section's symbols for code languages move to D23, the language server client, which brings the symbol provider; X3a builds the Outline section with the headings of Markdown and LaTeX files and every other row of the parity inventory.
- Not chosen: (b) X3a builds a diagnostics source and a symbol provider of its own, which D23 and D33 then replace, two builds of one thing; (c) the two rows dropped, the lazy option, since VS Code's Explorer shows both.

Where they are built: X3a, D23 and D33. Booked in the state file's closed log and `plan.md` Rulings.

## Z183 (2026-10-01 21:53, step D35)

- Chosen (a): Z177 amended so `apps_dir` is read again on a change, as Axel's apps ruling C1 (`agents/reviews/E1-rulings.md:7`) puts it beside `calendar_dir` and `mail_dir` and `DESIGN.md:266` has the watcher follow a new `apps_dir`; `DESIGN.md:236` names it among the keys read again. No code, since apps are not built.
- Not chosen: (b) `apps_dir` read at start only, with `DESIGN.md:244` and `:266` rewritten, which reverses Axel's ruling; (c) the two sentences left contradicting each other, the lazy option.

Where they are built: D35 (repair round 1). Booked in the state file's closed log and `plan.md` Rulings.

## Z184 (2026-10-01 22:03, step L4)

- Chosen (a): (1) a browser with a saved layout from before L4 gets the shipped floats, and the Live HPC and Usage tabs move from its Focus page into the docked float with their state; (2) a view opened while its tab sits in a float activates that tab; (3) a kept empty pane stays empty whatever removes its last tab; (4) a press in a float never makes the float the place a view opens; (5) a float has no maximise and stays drawn while a page pane is maximised; (6) a build older than L4 reads the new saved layout as none, since each port keeps its own browser storage.
- Not chosen: (b) saved Focus pages left as they are, so existing browsers never see the float the plan line asks for "on every page", the lazy option; (c) a second instance opened beside the float's; (d) the kept rule on a close and a drag only, so an edge drop or a cross-page move removes a pane a close would keep.

Where they are built: L4. Booked in the state file's closed log and `plan.md` Rulings.

## Z188 (2026-10-01 22:15, step X3a)

- Chosen (a): X3a's brief-check findings other than the picker (Z187) closed in its brief: the default workspace's roots written to `sources.yml` through a new list-edit write; a `history` key in `local.yml`; no catalog entry for `file-nesting.yml`; an `ignored` flag on listed entries; git decorations on the existing `--c-scm-*` tokens with VS Code's letters; the file log as a git read; `local.yml` never copied into the history; Paste into the same folder as Duplicate; folder drags under their own type; Seti colours derived on light themes only.
- Not chosen: (b) each finding left for a later step, the lazy option.

Where they are built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

Reviewed 2026-10-02 (Axel's review of every choice): wrong. It closed about twelve findings in one entry and took user-visible decisions in it (the `roots:` of `sources.yml` written by the default workspace, a `history` key in `local.yml`, the route names, the `file-nesting.yml` shape, the `~/.oculus/history` layout). Redone at X3a's /spec, one entry per decision.

## Z189 (2026-10-01 23:05, step Q35)

- Chosen (a): the Present deck fills its pane as a 16:9 frame at a 1280 by 720 design size, the slide scaled uniformly to the frame and letterboxed on the long side; the slide parts keep their sizes inside the frame; the Overview grid is not scaled.
- Not chosen: (b) the slide's words sized in container units so the slide reflows to any pane shape (a slide then looks different in every pane and on the projector); (c) the slide left at the UI's type size, the lazy option.

Where it is built: Q35. Booked in the state file's closed log and `plan.md` Rulings.

Reviewed 2026-10-02 (Axel's review of every choice): the first version was wrong (the slide parts kept the interface's sizes inside the frame); Z193 corrected it in Q35's brief (`agents/briefs/Q35.md` items 5 and 6) and the round-0 ruling `agents/briefs/Q35-cases.md` fixed case 8. Built by Q35's builder.

## Z191 (2026-10-01 23:04, step D11)

- Chosen (a): D11 waits for D17. Z92 (1) (a) gives each launch configuration a `before`, the name of a command of `.oculus/commands.yml`, and that file is D17's; the tree reads no such file (`grep -rn "commands.yml" src` prints nothing). D17 has no wait of its own, so it is prepared now and D11 after it lands.
- Not chosen: (b) D11 built now with `before` left out and added by D17, which moves part of D11's ruled scope into another step, the lazy option; (c) D11 building its own reader of `commands.yml`, which D17 then rebuilds.

Where it is built: D11, after D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z193 (2026-10-01 23:13, step Q35)

- Chosen (a): Z189 amended. The slide parts are laid out for the 1280 by 720 frame: a slide type scale on the frame in px at the design size (56, 36, 28, 24, 18, times the text size), 64 px padding, Title and Closing centred, reading widths at most 1040 px and centred in place of the `ch` caps, a slide taller than the frame scrolling inside it with `jump.ts` correcting for the scale. Q35's brief check showed that the frame with the parts at the UI's tokens fills about a third of the frame's width and draws words at 6 to 7 px in a 700 px pane.
- Not chosen: (b) the frame with the parts unchanged, which leaves the slide in the frame's left third, the lazy option; (c) no scaling, the deck box stretched and the parts centred, which keeps the UI's sizes but is no slide shape a projector shows.

Where it is built: Q35. Booked in the state file's closed log and `plan.md` Rulings.

## Z195 (2026-10-01 23:18, step D20)

- Chosen (a): D20 waits for D17. `DESIGN.md:150` runs "an agent seeded with a task" only after the reader approved that exact text, the approval kept under `~/.oculus/`; no approval store exists (`grep -rn "approval" src/lib` finds none for a command), and D17's brief builds it (`approvals.json`). D20 then seeds its agents through that store.
- Not chosen: (b) D20 building its own approval store, which D17 then duplicates; (c) D20 seeding agents without approval, against the Processes rule, the lazy option.

Where it is built: D20, after D17. Booked in the state file's closed log and `plan.md` Rulings.


## Z197 (2026-10-02 00:45, steps X3a, D32, Q115)

The question: whether Q114 and Q115 stay steps of their own.

- Chosen (a): Q114 folded into X3a, which already builds the Files view's History (`~/.oculus/history`, item 14 of its brief) and whose brief is written again at /spec; the search's "HTTP 200" error (`search.svelte.ts:127`) folded into D32, which changes the Search view's state; Q115 keeps the six other answers, in `socket.svelte.ts`, `agents.svelte.ts`, `deposit.svelte.ts`, `selectors.svelte.ts` and `pty-io.ts`, which no queued step touches.
- Not chosen: (b) both kept as steps, which builds History twice and touches `search.svelte.ts` in two steps; (c) Q115 folded whole into D32, which puts five files outside the Search view into a Search step.

Where it is built: X3a, D32 and Q115; Q115 folded into D32 by Z198. Booked in the state file's closed log and `plan.md` Rulings.

## Z198 (2026-10-02 00:58, steps D35, D32)

The question: Axel's review that D35 was to end the exception that `local.yml` does not reload, and that a small step of its own wastes tokens.

- Chosen (a): D35 taken back out of its landing and prepared again from its patch, with every `local.yml` key made live (`hub` rebuilding the watchers, `port` rebinding, the session files, `claude_bin` and the stores read again when the file changes) and no key taking a restart. The restart exception written into Z166's option (a) and chosen again at Z177, under which D35 removed the per-request re-reads of `local.yml` (`loadLocalOrDefaults`), is withdrawn. Q115 folded whole into D32.
- Not chosen: (b) D35 landed as built and `local.yml` made live later in S4, which lands a change that makes `local.yml` less live than before; (c) a step of its own for `local.yml`, and Q115 kept as a step, the small steps Axel rejected.

Where it is built: D35 and D32. Booked in the state file's closed log and `plan.md` Rulings.

## Z199 (2026-10-02 01:45, step X3a)

The question: where Add Folder to Workspace and Remove Folder from Workspace write when the workspace in force is the default one (Z188 redone, its first decision).

- Chosen (a): the default workspace's folders are the `roots:` of `config/sources.yml`, written through a new list-edit write of `sources.yml:roots` (each entry `{ key, dir }`, the file's comments kept), as Z76 (a) rules "the default workspace's folders edited from the page". A configured root shown inside a named workspace offers no Remove there, and `refused_root_fixed` says why; the hub and the engine's `config/` folder have no Remove anywhere.
- Not chosen: (b) the default workspace kept in `~/.oculus/workspaces.json` like a named one, `sources.yml` never written, which leaves the configured roots uneditable from the page, against Z76 (a); (c) the Settings view's `config-key` write, which refuses a list of records (`not_single`, `config-key.ts:155-159`).

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z200 (2026-10-02 01:45, step X3a)

The question: where the local history folder is set (brief check 6.2).

- Chosen (a): a `history` key of `local.yml`, default `~/.oculus/history`, beside `workspaces`, `bookmarks`, `notes` and `changes`, in `LOCAL_KEYS`, the options catalog's `local.yml` block and HELP.md's list of the keys; read at every request, so a change of it is live as D35 rules every key; tests point it at a scratch folder.
- Not chosen: (b) a fixed `~/.oculus/history` with no key, which no test can redirect and which breaks the rule that no test writes `~/.oculus`.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z201 (2026-10-02 01:45, step X3a)

The question: the layout of the local history folder (brief check 6.3).

- Chosen (a): one folder per file, named by the first 16 hex digits of the SHA-256 of the file's real path, holding `entries.json` (`{ path, saves: [{ id, at, size, kind }] }`, `kind` `save` or `delete`) and one copy per save named by its id (the time as `YYYYMMDDTHHMMSSmmm`, a `-n` suffix for a second save in the same millisecond); 50 copies of kind `save` kept per file, none over 256 KB (the 2026-09-25 ruling); a copy of kind `delete` up to 5 MB (Z212).
- Not chosen: (b) the file's path as a folder tree under the history folder, which spreads the hub's tree into `~/.oculus` and breaks on a renamed root; (c) VS Code's own layout (`<hash>/entries.json` with random names), whose names say nothing to a reader of the folder.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z202 (2026-10-02 01:45, step X3a)

The question: the names and answers of the step's three new reads and one new write (brief check 4.5, 4.7, 6.3).

- Chosen (a): `POST /api/folders/pick` runs the JavaScript for Automation helper of Z187 and answers `{ ok: true, paths: [...] }` (empty when the panel is cancelled) or `{ error: 'unsupported' | 'failed' }`; `GET /api/history?root=<key>&path=<rel>` answers `{ ok: true, saves: [...] }` newest first, and with `&id=<id>` that copy's text, the id taken only from the file's own `entries.json`; the file's commits through the git reads' own form, `GET /api/git?log=<repository>&path=<rel>` beside `blame`, answering `{ ok: true, commits: [...] }`, 50 at most, `git log --follow` with the path after `--` as a literal pathspec. Each takes the token and answers with the `NO_STORE` headers of the other reads.
- Not chosen: (b) `GET /api/folders?dir=` listing any folder's names, which Z187 replaced; (c) `GET /api/git/file-log`, a second convention beside the git reads'.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z203 (2026-10-02 01:45, step X3a)

The question: the shape of `config/catalogs/file-nesting.yml` and whether the options catalog describes it (brief check 4.2, 6.3).

- Chosen (a): one top-level key `patterns:`, a map from a parent pattern to the list of its children's patterns, seeded with VS Code 1.137.0's default `explorer.fileNesting.patterns`, `${capture}` and `${basename}` kept as VS Code writes them, with a head comment; no options-catalog entry, since no catalog file has one, and `DESIGN.md:44` and `tests/checks/config/config-folder.test.ts` name the file and pin its key.
- Not chosen: (b) VS Code's own form, one comma-separated string per parent, which is harder to read and edit in YAML; (c) an options-catalog entry, a shape no catalog file has.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z204 (2026-10-02 01:45, step X3a)

The question: how the Files view knows a listed entry is ignored by git, to draw it muted (brief check 4.3).

- Chosen (a): a listed entry carries `ignored: true` when the ignored toggle shows ignored entries and git ignores it, from the same `ignoredIn` read and cache the listing uses to leave them out; the listing's other entries are unchanged.
- Not chosen: (b) a second request per folder for its ignored names, which doubles the reads of every expanded folder; (c) no muted state, which leaves a row of VS Code's Explorer out.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z205 (2026-10-02 01:45, step X3a)

The question: the letters and colours of the Explorer's git decorations (brief check 4.4).

- Chosen (a): VS Code's git extension's letters: `M` modified, `U` untracked, `A` added, `D` deleted, `R` renamed, `!` conflict; drawn in the existing `--c-scm-added`, `--c-scm-modified`, `--c-scm-deleted`, `--c-scm-conflict` tokens and their `-txt` pairs, untracked in the added hue as VS Code's default themes draw both green, renamed in the modified hue; a folder holding a changed file takes the colour of the strongest change below it (conflict, then deleted, modified, added) with no letter; an ignored entry in the muted text colour.
- Not chosen: (b) a new `--git-*` token family for the same hues, the duplication the rules file bans; (c) `C` for a conflict, which is VS Code's letter for a copy.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z206 (2026-10-02 01:45, step X3a)

The question: what Duplicate is, which Z151 decision 8 gives X3a (brief check 2.1).

- Chosen (a): Duplicate is Copy and then Paste into the same folder, which names the copy by VS Code's rule (`a copy.md`, `a copy 2.md`), as VS Code's Explorer does; no menu item, since VS Code 1.137.0 has none (`grep -o 'duplicate[A-Za-z]*File' workbench.desktop.main.js` prints nothing); a case proves it.
- Not chosen: (b) a Duplicate menu item VS Code does not have.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z207 (2026-10-02 01:45, step X3a)

The question: what a dragged folder row carries (brief check 6.8).

- Chosen (a): a folder row drags under a drag type of its own, which only the Files tree takes as a drop; a file row keeps `FILE_DRAG`, so the composer and the terminal grid take files as today and never a folder.
- Not chosen: (b) folders under `FILE_DRAG`, which hands the composer and the terminal grid a folder path they were never built for.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z208 (2026-10-02 01:45, step X3a)

The question: which themes Z138's darker Seti colours apply to (brief check 5.3).

- Chosen (a): a theme is light when its `--panel` has a higher WCAG luminance than its `--text`; on a light theme each `--seti-*` is darkened in its own hue until it clears 3:1 on `--panel`, the contrast WCAG asks of a graphic; on a dark theme the values stay seti-ui's.
- Not chosen: (b) `readable` run on every theme, which would lighten `--seti-ignore` and `--seti-grey` on dark grounds, against Z138; (c) a light flag written into each theme, which adds a field every theme must carry.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z209 (2026-10-02 01:45, step X3a)

The question: the palette commands for Switch Workspace, Save Workspace As and Open Folder (brief check 6.3, 6.4).

- Chosen (a): three palette commands, `:workspace` (its results the saved workspaces and the default one, the one in force marked; a pick switches in place), `:workspace-save <name>` (saves the folders in force under the name, refusing an empty or taken name with the Workspaces section's words) and `:folder` (Open Folder: the folder panel, then a Files tab rooted at the chosen folder); the header's menu items open the palette with the command typed. The palette stays the shell's; the commands reach the fs store and the layout store, as the other commands do.
- Not chosen: (b) a quick-pick mode of its own in the palette, a second input form the palette does not have; (c) a dialog of the Files view, which the shell cannot open when the page has no Files tab.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z210 (2026-10-02 01:45, step X3a)

The question: what Show in Files opens for each of its five callers (brief check 6.7).

- Chosen (a): Show in Files of a folder (a project card, a person's supervision folder) opens a Files tab rooted at that folder, or activates one already rooted there, with a `..` row that moves the top one folder up as far as the root that serves it; Show in Files of a file (an entry card's path, a venue card's path, the Repositories view's reveal) reveals it in the page's Files tab as today; the rooted top is the instance state's `top`, which `follow` already uses; a rooted tab draws its folder as its one top row and no workspace header.
- Not chosen: (b) every caller rooting a new tab, which opens a tab per file shown; (c) every caller revealing in the page's tab, against Z1.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z211 (2026-10-02 01:45, step X3a)

The question: how the page knows a bookmark names a folder, with the bookmark still `{ root, path }` (brief check 6.6).

- Chosen (a): the bookmarks read answers each entry with a `kind` of `file`, `folder` or `missing`, from a stat of the path under its root at the read; `bookmarkRows` gives a folder the view `files`, which reveals it expanded and selected, and the rail draws a folder icon for it; a `missing` one is drawn as the Bookmarks section draws a gone file today.
- Not chosen: (b) a guess from the name (no extension), wrong for `Makefile` and for `a.d`; (c) a `kind` written into the bookmarks file, against Z167's unchanged shape.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z212 (2026-10-02 01:45, step X3a)

The question: how the Files view's operations go into History with undo (Q114, folded into X3a by Z197).

- Chosen (a): each operation of `POST /api/ops` that changed something (create, rename, move, copy, paste, upload, trash, delete) is one change-log record (`key: files`, the field the operation, before and after the paths, a new undo kind `file`), drawn in History with its undo control, and Cmd+Z in the Files view undoes the newest one not yet undone, Shift+Cmd+Z takes that undo back, as VS Code's Explorer. The undo is checked as every undo is: a create or copy is moved to the Trash only while the file is as the operation left it (size and modification time), a rename or move goes back only while the target is there and the old name free, and a delete is undone by writing back each file whose content was kept before the delete, up to 5 MB a file as VS Code keeps it (`maxSize` 5e6 in VS Code 1.137.0), a folder coming back empty as in VS Code, the rest in the Trash; the content is kept in the local history (Z201, kind `delete`). The undo of a delete asks first, as VS Code's.
- Not chosen: (b) the operations in History with no undo, which is not what Axel ruled; (c) a folder's files kept whole on delete, which copies a large folder's bytes before every delete for an undo VS Code does not offer.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z213 (2026-10-02 01:45, step X3a)

The question: the setting behind the delete question (Q114, Z151 review).

- Chosen (a): `files.confirm_delete` in `config/behavior.yml`, default `true`, as VS Code's `explorer.confirmDelete`; the delete question gains VS Code's "Do not ask me again" box, which writes `false` through the Settings view's `config-key` write; with it `false` a delete to the Trash goes without the question and a permanent delete still asks, as VS Code's; read again at every config push (D35); described in the options catalog and HELP.md. The drag-and-drop question stays fixed at VS Code's default, as the Settings ruling fixes the Explorer's other confirms.
- Not chosen: (b) a key in `local.yml`, which holds this machine's paths and secrets and no behaviour; (c) the drag-and-drop confirm made a setting too, which the Settings ruling fixed.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z214 (2026-10-02 01:45, step X3a)

The question: the place of the listing toggles and the starting state of the new sections (the brief's decisions 1 and 4).

- Chosen (a): the hidden-files and ignored-files toggles and the File Nesting toggle sit in the workspace header's `...` menu as checked items, kept per tab, as VS Code puts a view's options in its `...` menu; Open Editors, Outline and Timeline start collapsed, as VS Code 1.137.0 registers its Outline (`collapsed:!0`), so the tree keeps its room until a reader opens one; each section's open state kept per tab.
- Not chosen: (b) the toggles kept in the bar beside the filter, which VS Code's Explorer has no place for; (c) the sections open at first, which takes the tree's room before a reader asks for them.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z216 (2026-10-02 01:57, step D24)

The question: how the Personal board finds the six repositories that carry a `.oculus/project.yml` (the ruling of 2026-09-25 left it to /spec, a new config key being Axel's).

- Chosen (a): the board reads every Files root; ordo, scotoma, officium and youtube-downloader join cathedra and game-engine under `roots:` in `config/sources.yml`, so the six are roots of the default workspace and no key is added.
- Not chosen: (b) a new list key the board reads, which the ruling makes a stop and which repeats what `roots:` holds; (c) the saved workspace of `~/.oculus/workspaces.json`, which holds only `~/.claude` and is this machine's file.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z218 (2026-10-02 02:03, step D24)

The question: the hub tier of side projects.

- Chosen (a): a flat scan rule `{ dir: side-projects, type: side-project, tier: personal, optional: true }` after `projects/ideas` in `config/sources.yml`, tier id `side-projects`, its manifests kept in a new snapshot entity kind `personal` and never in `projects`.
- Not chosen: (b) side projects as `projects` with their tier filtered out by each research reader, which needs a filter in every reader of the snapshot's projects and lets any reader added later show them.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z219 (2026-10-02 02:03, step D24)

The question: where the Personal board sits.

- Chosen (a): a view `personal`, "Personal", glyph `spark`, the fourth tab of the Projects page after Archive (`config/layout.yml` arrangement `projects`).
- Not chosen: (b) a rail page of its own, a twelfth button for a handful of cards.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z220 (2026-10-02 02:03, step D24)

The question: the status vocabulary.

- Chosen (a): `side_project_status:` in `config/catalogs/vocab.yml` in the shape of `career_host_status:`: running (`live`, #16a34a), building (`active`, #d4a017), idea (`idea`, #0891b2), parked (`snooze`, #9ca3af), the order the board sorts in.
- Not chosen: (b) the words and colours in code, against the catalog rule; (c) the research status chips, which carry none of the four words.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z221 (2026-10-02 02:03, step D24)

The question: what the board and a card do.

- Chosen (a): a search and a toggle per status kept per tab, cards sorted by status then title; a card draws title, status chip, eli5, next, links and where it lives; the title opens the manifest in the editor, Show in Files opens its folder; no facets, list mode or form.
- Not chosen: (b) the research board's facets and list mode, which read research fields a side project has none of; (c) an edit form, which is Q91's manifest editor.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z222 (2026-10-02 02:03, step D24)

The question: what a wrong manifest gives.

- Chosen (a): an unknown status, a missing title and a key outside the five are findings and the card is still drawn (status `unknown`, the folder name as title); a file that does not parse is a finding and no card; a root without the file gives nothing.
- Not chosen: (b) no card for any wrong field, which hides a side project over a typo.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z223 (2026-10-02 02:03, step D24)

The question: how the repositories' manifests reach the page.

- Chosen (a): the portfolio build reads `<root>/.oculus/project.yml` for each Files root the watcher passes, id `root:<key>`, one card per real directory, each root's `.oculus/` watched so a change reaches an open page.
- Not chosen: (b) a route of its own read on demand, which leaves an open page stale until reloaded.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z224 (2026-10-02 02:08, step M4)

The question: how each equation is written in its PRESENT.md.

- Chosen (a): the LaTeX of `make_equations.py` byte for byte as a single-quoted YAML scalar on the `equation:` line, a `'` doubled; all 13 round-trip through `yaml.safe_load` unchanged.
- Not chosen: (b) a double-quoted scalar, every backslash doubled; (c) a block scalar, which changes the front matter's one-line shape.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z225 (2026-10-02 02:08, step M4)

The question: what is left of the image branch.

- Chosen (a): `deck.equations_dir`, the image lookup, `equationImage`, `equationMissing`, the `<img>` and gap branches and their catalog keys removed; an `equation:` naming an image file becomes the finding `findings.present.equation_image` and draws nothing.
- Not chosen: (b) a file name typeset as LaTeX without a word; (c) the branch kept, which the plan line removes once unused.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z226 (2026-10-02 02:08, step M4)

The question: the dashboard subtitle that names `tools/present`.

- Chosen (a): `config/catalogs/meta.yml`'s subtitle names the Present view as the showcase.
- Not chosen: (b) the subtitle kept, which points at a deck oculus no longer reads.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z227 (2026-10-02 02:26, step D24)

The question: whether research readers see a side project.

- Chosen (a): `readManifests` skips the `side-projects` tier and a new `readPersonal` reads it, so the deposit route, subtask and manifest writes, the chat context and project files never find a side project by id.
- Not chosen: (b) refusals added to each write route, which leaves the next caller of `readManifests` open; (c) the exposure documented, the lazy option.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z228 (2026-10-02 02:26, step D24)

The question: which roots the board reads and how it hears a change.

- Chosen (a): `browserRoots` without the hub and engine roots, deduplicated by real path; each root's `.oculus/` watched, through its parent while it does not exist; the saved workspaces file polled as the git watcher polls it.
- Not chosen: (b) the configured roots only, which leaves a folder added in a named workspace off the board.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z229 (2026-10-02 02:26, step D24)

The question: the `*.yml` ignore rule of youtube-downloader.

- Chosen (a): at the landing `~/workspace/youtube-downloader/.gitignore` gains `!.oculus/project.yml` after line 4, committed with the manifest.
- Not chosen: (b) `git add -f`, which leaves the next change of the file ignored; (c) the file left untracked, the lazy option.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z230 (2026-10-02 02:26, step D24)

The question: what a `links` entry is.

- Chosen (a): text; an entry `posting()` accepts (`http` or `https`) is a link opened in a new tab, every other entry plain text; a non-list or non-text entry a finding.
- Not chosen: (b) any entry a link, which makes a `javascript:` entry from a repository clickable.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z231 (2026-10-02 02:26, step D24)

The question: card ids and what file is read.

- Chosen (a): ids `side:<slug>` and `root:<key>`; only a regular file of at most 64 KiB is read, anything else a finding.
- Not chosen: (b) bare slugs and keys, which collide and can be reserved object keys.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z232 (2026-10-02 02:26, step D24)

The question: a drafted manifest's title.

- Chosen (a): the project's name from its README's first heading (Missal for game-engine).
- Not chosen: (b) the folder name, which is not what the project is called.

Where it is built: D24. Booked in the state file's closed log and `plan.md` Rulings.

## Z233 (2026-10-02 02:26, step M4)

The question: the cockpit deck, which reads the same `equation:` field.

- Chosen (a): `tools/present/build.py` draws a LaTeX value through the deck's MathJax, with an `argmin` macro in `mathconfig.js`, and the sentences of `tools/present` that name the image form are rewritten; the research-cockpit skill's step 6 waits for O29, since skills are edited only by Axel.
- Not chosen: (b) the deck left without its 13 equations until O29, a regression of the public deck.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z234 (2026-10-02 02:26, step M4)

The question: how the 13 lines are written.

- Chosen (a): by the script the brief names, the plan line's "by script": each `equation: eq_<id>.png` replaced by its `make_equations.py` entry, one line per file, checked by a dry run (13 files, one line each).
- Not chosen: (b) 13 hand edits, against spec.md's rule that a builder writes under `projects/` only through a named script.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z235 (2026-10-02 02:26, step M4)

The question: how the 13 are tested.

- Chosen (a): no test reads `tools/present`; `integrity.test.ts` asserts the real hub's 13 slides carry an equation, give no finding and render with no `katex-error`; the comparison with `make_equations.py` is the landing's command.
- Not chosen: (b) the 13 strings as constants in a test, which compares a file with a copy of itself.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z236 (2026-10-02 02:47, step M4)

The question: how the deck draws `\bm{\beta}`, which the vendored MathJax does not define.

- Chosen (a): vendor MathJax 3.2.2's `boldsymbol` extension beside `tex-svg.js`, load it offline, and define `bm` as `\boldsymbol`, so the deck draws a bold beta as the image does.
- Not chosen: (b) `bm` as `\mathbf`, which draws a plain beta; the lazy option. (c) Change the slide's LaTeX, which breaks Z234.

Where it is built: M4 (`agents/briefs/M4-cases.md`). Booked in the state file's closed log and `plan.md` Rulings.

## Z237 (2026-10-02 02:47, step M4)

The question: how the deck draws `\text{\small X}`, which MathJax shows as literal text.

- Chosen (a): `build.py` rewrites it to `{\small\text{X}}` in the value it emits for MathJax; the slide values stay as written; the typeset check counts `merror` and red nodes.
- Not chosen: (b) accept the literal `\small` in the deck; the lazy option. (c) Change the slides' LaTeX, which breaks Z234 and the PNG source.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z238 (2026-10-02 02:47, step M4)

The question: the paths the builder found it needs outside the brief's list, and a blank equation.

- Chosen (a): add the `Equation.svelte` row of `type-scale.test.ts`, one `deck.css` rule for the MathJax card, and the vendored extension file; `slide()` drops a blank equation.
- Not chosen: (b) leave `type-scale.test.ts` failing or the card unbounded, which leaves the step red or a slide overflowing.

Where it is built: M4. Booked in the state file's closed log and `plan.md` Rulings.

## Z239 (2026-10-02 05:20, step D35)

The question: a page that follows the server to its new port lands on a new origin, whose `localStorage` holds none of the workbench layout and none of the "This browser" settings (D35's review, Behaviour 1).

- Chosen (b): the page carries them across. Before it follows, the page writes the layout and the UI settings it holds into `window.name`; the page loaded at the new address reads them from `window.name` before `loadUi` and `loadLayout`, writes them into its own `localStorage`, and clears `window.name`. Nothing goes to the server, and no new shape is seen by the reader: the workbench comes back as it was.
- Not chosen: (a) follow and state the loss, which is the lazy option and drops the reader's open tabs and pages on every port change; (c) tell the page the new address and leave the reader to go, which loses the same state when the reader goes.

Where it is built: D35, repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z240 (2026-10-02 06:50, step Q88c)

The question: the user-visible choices and blocking findings Q88c's brief check left open (`agents/reviews/Q88c-brief-check.md`, sections 5 and 6).

- Chosen (a): each closed in the brief with VS Code's own behaviour, read from VS Code 1.137.0's git extension: the Trash question's strings, singular and plural; Add to .gitignore written as `ignore` writes it; Open File (HEAD) opening the change's left side (HEAD for a staged change, the index for a working-tree change, not offered on an untracked file); the "Reopen Closed Repositories" quick pick with "All Repositories"; Close Other Repositories only with more than one open; Cherry Pick on every commit, an empty pick aborted; Compare with Remote and Compare with... with the ref on the left; Compare with Merge Base against the base `getBranchBase` reads, without writing the setting back; Open Worktree and Open Worktree in New Window; the badge as `countBadge: all`; the status-limit warning with oculus's 200. Oculus's own: `user.useConfigOnly` passed through git's environment variables so the write gate's reading of the argument vector is unchanged; the read module moved into `server/core/git/` to stay under the size and folder limits; the git route given the Files route's Trash guard. Delete Branch runs `-d` only until Axel rules on Z241.
- Not chosen: (b) a smaller brief leaving these to the builder, which is the lazy option and leaves the builder to take user-visible choices.

Where it is built: Q88c. Booked in the state file's closed log and `plan.md` Rulings.

## Z242 (2026-10-02 08:24, step X3a)

The question: how many copies of deleted files the local history keeps (X3a's review, Behaviour 2: a delete keeps a copy of up to 5 MB with no count or total cap, so `~/.oculus/history` grows without bound unless each delete is undone).

- Chosen (a): the newest 50 delete copies are kept over all files, the oldest removed first when a delete adds the 51st, the bound VS Code's local history keeps per file (`workbench.localHistory.maxFileEntries`, 50); an undo of a delete whose copy was pruned refuses with a sentence saying the copy is gone; said in HELP.md beside the 5 MB limit.
- Not chosen: (b) a total size cap in bytes, which needs a size walk of the folder at every delete;
- Not chosen: (c) no cap, the lazy option, which leaves the folder growing without bound.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z243 (2026-10-02 08:24, step X3a)

The question: what a drag of a file from one root onto another does (X3a's review, Spec 3: the brief's case 8 said a copy and a trash of the source; the tree's `moveItem` renames, with copy and remove only across devices, and nothing goes to the Trash).

- Chosen (a): one move, as built and as VS Code does between workspace folders; one `move` record in History, undone by one move back; case 8 is met by `tests/state/sources/explorer/acts/store.test.ts` "moves between two roots in one paste".
- Not chosen: (b) a copy and a trash of the source as the brief said, which puts a file the reader moved into the Trash and makes two History records of one drop.

Where it is built: X3a. Booked in the state file's closed log and `plan.md` Rulings.

## Z244 (2026-10-02 08:24, step D18)

The question: when the Processes view's server read runs (D18's brief check 5.1: the socket has no unsubscribe message, so a read gated on a mounted Processes tab cannot stop when the tab closes).

- Chosen (b): the HPC poller's pattern, as the plan line books it: the page subscribes to `processes` with every channel, the watcher reads every ten seconds while the hub has any subscriber and stops when the last page closes; no new wire message.
- Not chosen: (a) an unsubscribe message on the wire and a hub `unsubscribe`, so reads stop when the last Processes tab closes: a protocol change for every channel, outside the step's subject;
- Not chosen: (c) gate on the first subscribe and say in the docs that reads go on until the page reloads, the lazy option, which leaves the docs' sentence half true.

Where it is built: D18. Booked in the state file's closed log and `plan.md` Rulings.

## Z245 (2026-10-02 08:24, step D18)

The question: which tmux sessions count as oculus's own (D18's brief check 3.4, 6.9, 6.17, 6.18: `listTerminals()` never returns the usage sessions, which live seconds and have no id to stop; a foreign `oculus-` session has no terminal; `#{pane_pid}` of `list-sessions` is the active pane only).

- Chosen (a): every pane of every terminal session (`tmux list-panes -a`), its pane process and every descendant; the usage sessions and foreign sessions are left out of own and of the agent count, and appear only when a pattern matches their command, with no Stop.
- Not chosen: (b) the usage sessions as own with no Stop, which adds an agent to the head line for a few seconds every refresh;
- Not chosen: (c) the active pane only, the lazy option, which leaves a split terminal's other panes out.

Where it is built: D18. Booked in the state file's closed log and `plan.md` Rulings.

## Z246 (2026-10-02 08:24, step D18)

The question: what the head line counts as agents (D18's brief check 6.15, 6.16: a wrapper and its native child would count twice, and counting only listed rows makes the count depend on the patterns).

- Chosen (a): over the whole table by Decision 2's rule, whatever `processes.patterns` holds, a matched agent whose parent is an agent of the same program not counted again; a project is in flight when an oculus terminal or such an agent works in its folder.
- Not chosen: (b) every matched process counted, which doubles a wrapped agent;
- Not chosen: (c) only listed rows, which drops an agent from the head line when the patterns leave its program out.

Where it is built: D18. Booked in the state file's closed log and `plan.md` Rulings.

## Z247 (2026-10-02 08:24, step D18)

The question: how much of each command line the `processes` payload carries every ten seconds (D18's brief check 6.7: the default `node` pattern matches every language server and test worker, and a command line can run to tens of kilobytes).

- Chosen (a): the payload's `command` is cut at 1,000 characters with `...`, which keeps every program and its first arguments; every matching row is listed.
- Not chosen: (b) the whole line, which sends tens of kilobytes per row to every page every ten seconds;
- Not chosen: (c) a row cap, which hides processes the reader is looking for.

Where it is built: D18. Booked in the state file's closed log and `plan.md` Rulings.

## Z248 (2026-10-02 08:37, step M3)

The question: which entries `registries/resources.yml` starts with, and what the 17 manifests' `compute: hpc` and `compute: local` become.

- Chosen (a): three entries, `utwente` (cluster, host `utwente`, the access rules of the UTwente cluster), `this-mac` (machine) and `data` (storage, `~/data`); `hpc` becomes `[utwente]` and `local` becomes `[this-mac]`, each trailing comment kept.
- Not chosen: (b) only the cluster entry, which leaves the eight `local` manifests with no key to name;
- Not chosen: (c) leaving the manifests as they are, which the validator then reports in 17 places and the board stops reading.

Where it is built: M3. Booked in the state file's closed log and `plan.md` Rulings.

## Z249 (2026-10-02 08:37, step M3)

The question: how the board, the card and the form show a list of resource keys.

- Chosen (a): the Compute facet's values are the keys, labelled by the entry's name; the card draws one tag per entry, the HPC glyph on a cluster; the form field is `type: chips, from: resources`, as the datasets field is.
- Not chosen: (b) collapsing the list back to "HPC" or "Local" by kind, which hides which cluster or machine a project uses, the reason the registry exists.

Where it is built: M3. Booked in the state file's closed log and `plan.md` Rulings.

## Z250 (2026-10-02 08:37, step M3)

The question: how the Live HPC poller finds its host once `slurm.resource` names a registry entry, and what happens when the key names no cluster with a host.

- Chosen (a): `hpc_host` of local.yml when set, else the `host` of the cluster entry `slurm.resource` names, resolved at start, at each config push, at each local.yml change and after each portfolio rebuild; a key that resolves to no host gives the existing `unreachable` status with a sentence naming why, and no ssh runs; the server still starts.
- Not chosen: (b) refusing to start, which takes the whole server down over a registry edit;
- Not chosen: (c) resolving at start only, which leaves the poller on a stale host after the registry changes.

Where it is built: M3. Booked in the state file's closed log and `plan.md` Rulings.

## Z254 (2026-10-02, X3a at landing): how a delete finds the delete copies to prune

- Chosen (a): an index `deletes.json` beside the file folders, `{ deletes: [{ folder, id, at }] }`, oldest first; a delete reads it and the folders of the copies it removes; a missing or unreadable index is built again from the folders once; a folder left with no copy is removed.
- Not chosen: (b) every folder read on every delete, the review's B1, whose cost grows with the history.
- Not chosen: (c) an index held in the server's memory, which the module's no-state rule forbids and a restart loses.

Where it is built: X3a's landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z255 (2026-10-02, found at X3a's landing): `~/` in a `local.yml` path key

- Chosen (a): `~/` is the home folder for every path key, as for an account's `dir`; folded into M3's repair round.
- Not chosen: (b) the path keys left as they are, where `history: ~/h` writes under `config/~/h`, the lazy option.

Where it is built: M3's repair round. Booked in the state file's closed log and `plan.md` Rulings.

## Z256 (2026-10-02, A1's first review): the id of a session's diff pane

- Chosen (a): `${side}@${session}:${root}:${path}`; a diff with no session keeps `${side}:${root}:${path}`; the side tokens hold no `@`, so a path cannot produce a session id.
- Not chosen: (b) the brief's `${place}:${session}`, where a file named `a.ts:s-1` takes the id of `a.ts` opened for session `s-1`.
- Not chosen: (c) leaving it, since session ids are long, which keeps a collision the review showed, the lazy option.

Where it is built: A1's repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z258 (2026-10-02, D32's /spec): how the unused-exports script finds its exports

- Chosen (a): `knip` 6.39.0 (ISC, Lars Kappert, released 2026-09-30, supports SvelteKit and Svelte files) in production mode with `--include exports,types`, which leaves every test file out of the reading; an export imported only by test files is reported. A module's tests are read as the test files that import it, so this computes the approved rule. Run on main at 9e8b0cfa it reported 241 unused exports and 110 unused types; five checked by grep: `FILE_FIELDS` (`data/file-ops.ts`, imported nowhere else), `searchArgs` (own file and `tests/data/helpers/search.test.ts`), `codeThemeIds` (own file and `appearance.test.ts`), `languageNamed` (re-exported by `state/shared/words/languages.ts`, imported by one test), `hostZone` (own file and one test).
- Not chosen: (b) a hand-written import resolver over `$lib`, relative paths, re-exports and Svelte module scripts, which repeats what knip does and is the larger job to keep right.
- Not chosen: (c) reading a module's tests as only the test file that mirrors its path, which this repository does not name tests by.

Where it is built: D32. Booked in the state file's closed log and `plan.md` Rulings.

## Z259 (2026-10-02, D32's /spec): the bare-status errors beyond the search

- Chosen (a): every error the page builds from a bare HTTP status becomes a sentence of the catalog: an answer whose body cannot be read says that the server's answer could not be read, and a refused request with no text of its own says the status in a sentence. `grep -rn 'String(response.status)\|HTTP \${' src/lib/state src/lib/views src/lib/ui` lists 29 places in 14 files, the search's two among them.
- Not chosen: (b) the search's two places only, as Z197 worded it, which leaves the same words in the agents, terminal, deposit, writes and twelve other readers, the lazy option.

Where it is built: D32. Booked in the state file's closed log and `plan.md` Rulings.

## Z257 (2026-10-02, D18's first review): the process table and LA18

- Chosen by Axel (b): `systeminformation` dropped; one `ps -axo pid=,ppid=,pcpu=,rss=,lstart=,command=` run oculus starts itself, with a timeout and a kill on `close()`, read by a hand-written parser. The three defects the review found in the library (a command line with a `:` losing its arguments, `started` an hour off after a clock change, an unbounded `ps` child not ended on close) end at their cause.
- Not chosen: (a) the library for the rows and a second `ps` read for the command lines, two reads that can disagree and a child still not ended; (c) the library as it is, the lazy option.

Where it is built: D18's repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z260 (2026-10-02, Axel's report): sticky scroll's structure

- Chosen by Axel (a): D25 gives Monaco the Markdown and LaTeX headings as document symbols, from the parser the Files Outline uses, and bracket-based folding to the brace languages that have no Monaco language service; D23's clangd symbols then replace the folding for C and C++. TypeScript, JavaScript, JSON and CSS already have Monaco's own services (`kit/workers.ts:17-21`), and Python's indented blocks give the indentation model the right scopes.
- Not chosen: waiting for D23 alone, which leaves Markdown and LaTeX with no sticky lines.

Where it is built: D25. Booked in the state file's closed log and `plan.md` Rulings.

## Z261 (2026-10-02, Axel's report): large files uncoloured

- Chosen (a): `editor.paint_limit_kb` defaults to 20480; `config/behavior.yml:113` holds 64, so `orchestrator-state.md` (1,107,333 bytes) opens as plaintext (`views/sources/source/Editor.svelte:8-9,110-111`). Monaco tokenizes a line at a time in the background, viewport first, so the size of the file does not set the cost of a keystroke; the typing delay on that file is measured at D25's landing.
- Not chosen: (b) keeping 64 KB and saying so, the lazy option; (c) removing the key, which drops the setting a slow machine would want.

Where it is built: D25. Booked in the state file's closed log and `plan.md` Rulings.

## Z262 (2026-10-02, Axel's report): the tab's path, Open Editors order, the Files breadcrumb

- Chosen (a): X3c gives a tab the full path of its file as its tooltip, as VS Code's tab hover does (no tab has a `title` today, read on TEST with `[...document.querySelectorAll('[role=tab]')].map(t => t.title)`); a drag along Open Editors reorders the tabs; the breadcrumb above the Files tree (`Files.svelte:198`, `crumbsOf`) goes once X3c's breadcrumbs over a file tab (Z47 4 (a)) are in, since VS Code's Explorer has none.
- Not chosen: a path shown at the bottom of the screen as Finder's path bar, which VS Code does not do and which the status bar's space would carry for one tab only.

Where it is built: X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z264 (2026-10-02, D32's brief check): how the replace text is read

- Chosen (a): the replace text means what it means in VS Code. VS Code's source (`src/vs/workbench/services/search/common/replace.ts` and `src/vs/base/common/search.ts` on main, read for this ruling) reads `\n`, `\t` and `\\` and `$0` in regex mode. It runs JavaScript's `replace` on the match alone only when the text holds `$0`-`$99`, `` $` `` or `$'`, and otherwise writes the text as typed, so `$&` alone stays `$&`. It applies `\u \U \l \L` only directly before `$N`, and Preserve Case to the pattern before the substitution. The search run asks ripgrep for every group's text of each match, and one function of `data/` evaluates VS Code's rules over them, on the page for the live preview and on the server for the write.
- Not chosen: (b) the brief's first reading (JavaScript's `$&` and `$$` always, Preserve Case after the substitution), which differs from VS Code on `$&` alone, `$$` alone and `$1` patterns under Preserve Case; (c) ripgrep's own syntax shown to the reader, the lazy option, which makes the reader learn a second syntax.
- Differences kept, each with its reason, in D32's brief: a file a tab holds with unsaved text is left out (oculus searches the disk, VS Code the open buffer); no Replace All on a folder row (the Search view has no folder rows; a file names its root).

Where it is built: D32. Booked in the state file's closed log and `plan.md` Rulings.

## Z265 (2026-10-02, D32's brief check): a refusal's own text

- Chosen (a): the page shows a refusal's `error` only when it is a refusal word of the catalog, worded from the catalog; the search route's English refusal texts (`search-routes.ts:29-35`, `:51`) become words; any other body text gives the `answer_refused` sentence with the status. The rules file maps an engine's error to a catalog line before it is shown.
- Not chosen: (b) Z259's "a body's own `error` text is kept", which shows English from the server unmapped.

Where it is built: D32. Booked in the state file's closed log and `plan.md` Rulings.


## Z277 (2026-10-02, M3's round review): the worktrees' folder list

- Chosen: `tools/present` added to `worktree_paths` in `.agents/plan.yaml` and the state file. `tools/cockpit/tests/run.sh` runs `test_presentation.py`, which imports `deck_config` from `tools/present`, so in a worktree without that folder the script exits 1 on a file no step changed.
- Not chosen: running the script without `test_presentation.py` in a worktree, the lazy option, which leaves one part of the cockpit's check unrun on every step.

Where it applies: every worktree made from now on. Booked in the state file's closed log and `plan.md` Rulings.

## Z192 (2026-10-02, D14's brief check): the LaTeX view's shape

- Chosen: a view `latex` ("LaTeX") opened from the Files row menu on a `.tex` file or a folder holding one, state `{ root, path }`; `/api/latex` folder forms beside the project form, both with `outline` and `count`; `latex.auto_build` (`on_save`, `never`) in `behavior.yml`; latexmk with the magic comment's program; the save's build not shown; Count Words on a press. This is how LaTeX Workshop is reached and behaves.
- Not chosen: the panel kept on project tabs only, the lazy option, which leaves the funding and application folders without a build.

Where it applies: D14. Booked in the state file's closed log and `plan.md` Rulings.

## Z278 (2026-10-02, D14's brief check): LaTeX formatting

- Chosen: Format Document in a `.tex` source tab through `tex-fmt --stdin` (LaTeX Workshop's other formatter; `latexindent` stops on this machine with `Can't locate File/HomeDir.pm`), an undoable edit of the tab's text, in D14; ChkTeX stays D36's.
- Not chosen: the parity row's formatting left unbuilt, the lazy option.

Where it applies: D14. Booked in the state file's closed log and `plan.md` Rulings.

## Z279 (2026-10-02, D14's brief check): one LaTeX reader on latex-utensils

- Chosen: magic comments, the root and the sections read with `latex-utensils` (LA18), and the Files Outline's hand reader replaced by the same shared reader.
- Not chosen: the hand readers kept beside the library, the lazy option, which leaves two LaTeX section readers.

Where it applies: D14, and the Files Outline and D25's sticky scroll through the shared reader. Booked in the state file's closed log and `plan.md` Rulings.

## Z194 (2026-10-02, D17's brief check): the command files and approvals

- Chosen: the form's `~/.oculus/commands.json` through the write chain; `depends_on` in order; approvals in the one `approvals.json` `DESIGN.md` describes (`command:<sha256>` over the exact text and folders, 0600, rename and read back), shared with the apps; a chain in one task terminal; `remain-on-exit` in the same tmux call; Restart behind a confirmation naming the process.
- Not chosen: a separate approvals file of D17's own shape, which contradicts `DESIGN.md`; Restart with no confirmation, which contradicts the Processes rule.

Where it applies: D17, and the apps and D20 through the shared approvals module. Booked in the state file's closed log and `plan.md` Rulings.

## Z389 (2026-10-04, T1d's first run): which view tests the audits check reads

The check as Z376 (b) set it flags 393 cases in 47 files that test plain `.ts` modules of `src/lib/views/`, whose own folder is `tests/views/`. Options: (a) the check reads only files that import a `.svelte` component, and a file that imports none tests a view-layer module and stays; (b) a new folder for those tests, about 47 files moved and `tests/` mirroring `src/lib/` no longer; (c) the allow list and "audits" titles kept, the lazy option. Chosen (a): every view test that imports a view must draw it, and nothing moves away from the code it tests.

## Z388 (2026-10-04, T1b's round review): a bound cleared on success

`arrival.ts` arms a real 1000 ms timer while a test waits for a signal and clears it when the signal comes. Options: (a) a bound with no timer on success, through `onTestFailed` or the test's `signal`, not verified to carry the message; (b) no Decision 1 cause, since the test awaits the signal; (c) the tests tagged slow, the lazy option. Chosen (b).

## Z387 (2026-10-04, T1b's round): same-branch rows in the failed-read table

Six rows of `shared/answers.test.ts`'s failed-read table turn red only together with a kept row under every control. Options: (a) kept, the lazy option; (b) deleted at landing. Chosen (b): one test per behaviour.

## Z386 (2026-10-04, T1b's round): the refusal words' mapping

After the catalog-text test was deleted, nothing checks that `refusalSentence` maps each of 19 file-operation words to its own key. Options: (a) left, the lazy option; (b) a test of distinct keys over `answers.ts` with the catalog stubbed, added at landing. Chosen (b): it asserts code, not catalog text.

## Z385 (2026-10-04, T1e's review): the route-shape check

`tests/routes/shape.test.ts` reads the source of every API route for structure; no written rule asks for it. Options: (a) deleted, the source-text kind the test rule removes; (b) a rule written into `DESIGN.md` and the check moved to `tests/checks`; (c) kept with no rule, the lazy option. Chosen (a).

## Z384 (2026-10-04, T1e's review): slow tags under 100 ms

Seven file and describe tags and three per-test tags covered tests whose minimum was under 100 ms in both the builder's runs and the reviewer's. Options: (a) a tag stands on a cause or a minimum of 100 ms or more, a file or describe tag only where every test under it meets one, the rest moved to single tests; (b) left as near-the-line tags under Z379, the lazy option, which takes passing tests out of every gate. Chosen (a).

## Z383 (2026-10-04, T1b's review): a process started at module load in a slow-tagged file

The file tag keeps a file's tests out of `npm test` but not its imports, so `commands-pane.test.ts` still runs `tmux -V` and spends about 6 s on import in every quick run. Options: (a) a file-tagged file imports such a module with `await import` inside its slow `beforeAll`, T1b's file in its round and T1c's tmux files in T1a; (b) the brief's premise left as written, the lazy option. Chosen (a).

## Z382 (2026-10-04, T1b's review): work at collection

T1b moved a cold config read (about 118 ms) from a `beforeEach` into a describe body, where it runs at collection and leaves the measured test time. Options: (a) collection work counts with the tests it serves, as a hook does; (b) it does not, the lazy option. Chosen (a): the read goes into that describe's `beforeAll`, and the describe is tagged slow.

## Z381 (2026-10-04, T1b's review): assertion cuts in kept tests and a new fold file

About 94 hunks cut or rewrite assertions of kept tests (shipped constants, catalog text, cases on the same branch as a kept one), and the refusal tables of eight stores moved into a new `shared/answers.test.ts`. Options: (a) accepted as deletions under the test rule and as a fold to the lowest level, each cut listed with its holder, the new file's catalog-text test deleted and its tests given failing lines; (b) every cut put back, the lazy option; (c) accepted with no listing. Chosen (a).

## Z380 (2026-10-04, Axel): the look of Q81

Axel: leave the look of Q81 for later. It waits until he takes it up, is not asked of him in reports, and other landings go on.

## Z377 (2026-10-04, the recurring-findings pass): the size check's line

In 9 of the last 14 steps a builder left a file within 20 lines of the size check's line. Options: (a) `tests/checks/tree/size.test.ts` and `utils/size-check.sh` refuse a file over 880 lines and a component over 520, built in T1a, which splits the 13 files on main over those numbers; (b) the rule stays a sentence in `agents/spec.md`, the lazy option. Chosen (a): a builder then sees the line in its own run.

## Z376 (2026-10-04, /spec T1d): the audits check against Z354

`tests/checks/tree/audits.test.ts` fails a non-rendering case under `tests/views/` unless its title starts with "audits" or it is on `allow-audits.txt`; Z354 says no audits. Options: (a) delete the check and its list; (b) rewrite the check to compute one fact, each case under `tests/views/` whose body reaches no `render()`, no `mount()` and no name the file binds to one, failed with no title escape and no allow list, a kept case of that kind moved to the folder of the code it calls, T1d dispatched after T1b lands; (c) keep "audits" in the titles, the lazy option. Chosen (b): it holds Z354 by a fact a machine computes. What the check computes is the sentence of (b), for Axel's review.

## Z379 (2026-10-04, T1c's landing): the tests near the 100 ms line

Two five-run samples, the builder's and the round reviewer's, taken at different loads, put 8 tagged tests under 100 ms and one untagged test over it, and no test sat on the wrong side in both. Options: (a) the builder's measured tags stand, and T1a chooses the quick list from measured file times within its 30 s limit; (b) retag every test by the minimum over both samples; (c) tag every test near the line, the lazy option. Chosen (a): the line moves with the load, and T1a decides what runs quick.

## Z378 (2026-10-04, the recurring-findings pass): the rule sentences

Nine causes recur in three or more of the 14 steps reviewed since 2026-10-02: builder git commands (8 steps), paths outside the write list unmarked (11), exports with no importer (9), files brought near the size line (9), documents made false (11), assertion edits unlisted (6), first runs not per test (5), history wording (4), reviewer git commands (7). Options: (a) the sentences adopted under Z251 (the user: each such cause ends in a rule sentence or a sentence every brief carries); (b) each raised to Axel; (c) nothing changed, the lazy option. Chosen (a): `agents/spec.md` and the standing demands now carry them, the record in `agents/reviews/recurring-2026-10-04.md`.

## Z375 (2026-10-03, D25's owed look of the hunk bar at 300 px): where the cut Revert Block is fixed

The look found Revert Block drawn under the diff's overview ruler in a pane about 300 px wide, its label cut to "Revert Bl". Options: (a) built in D42, the next open step on the diff view; (b) a step of its own, which enters the plan only by Axel's ruling; (c) left, the lazy option. Taken: (a).

## Z364 (2026-10-03, the slow tier's run): the bare `isMap` imports

- Chosen (a): T1 fixes the three imports and lands with the slow tier green but for X3e's colour finding.
- Not chosen: (b) a fix outside any step; (c) a new step, which only Axel adds.

Where it applies: T1. Booked in the state file's closed log and `plan.md` Rulings.

## Z362 (2026-10-03, D25's landing): the looks not taken

- Chosen (a): the four looks are owed in `queue.md` and taken at the next look session.
- Not chosen: (b) leaving them to their tests, the lazy option.

Where it applies: the owed looks. Booked in the state file's closed log and `plan.md` Rulings.

## Z359 (2026-10-03, D25's landing): the open-editors dirty dot and the colour rule

- Chosen (a): X3e, the Files view step, is widened: the open-editors list's dirty dot takes a colour token the slow colour rule accepts.
- Not chosen: (b) a fix at D25's landing, outside D25's brief (the Files view is X3a's and X3e's); (c) widening the rule to accept `currentColor`, a check loosened, the lazy option.

Where it applies: X3e. Booked in the state file's closed log and `plan.md` Rulings.

## Z358 (2026-10-03, Q91's look): the Focus ticker's cut rows

- Chosen (a): X3e is widened: a ticker row cut by its ellipsis gives its whole text as its tooltip.
- Not chosen: (b) a new step for one tooltip, which only Axel's ruling can add; (c) leaving the cut end unreadable, the lazy option.

Where it applies: X3e. Booked in the state file's closed log and `plan.md` Rulings.

## Z355 (2026-10-03, Axel's test ruling): the tests of the steps in flight

- Chosen (a): the landing of X3c, Q91 and D25 reads each test the step added and deletes those that break `agents/spec.md`'s test rule, as a fix at landing.
- Not chosen: (b) leaving them to T1, which reads the tree at its own base and misses the tests of a step that lands after it; the lazy option.

Where it applies: the landings of X3c, Q91 and D25. Booked in the state file's closed log and `plan.md` Rulings.

## Z352 (2026-10-03, Axel's question): T1 runs alone

- Chosen (a): T1 is prepared once X3c, Q91 and D25 have landed, its timings and its landing's 30 s check are taken with nothing else running, and nothing else is dispatched until it lands.
- Not chosen: (b) T1 beside other steps with timings in quiet moments, which cannot be arranged.

Where it applies: T1 and the queue. Booked in the state file's closed log and `plan.md` Rulings.

## Z349 (2026-10-03, D25's repair round 1): where three test files of D25 live

- Chosen (b): `symbols.test.ts`, `source-options.test.ts` and `compare-header.client.test.ts` go back under `tests/state/` with titles that say what they assert, since `tests/checks/tree/audits.test.ts` lets a case under `tests/views/` that renders nothing stand only as an audit.
- Not chosen: (a) 32 cases titled "audits that ..." while they assert values, the cheaper option; (c) entries in the closed `allow-audits.txt`.

Where it applies: D25, fixed at its landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z330 (2026-10-03, D25's brief check): the language picker's entries and the repository file read again

- Chosen (a): the language picker takes VS Code 1.137's entries: Auto Detect (oculus's detection by name and extension), Configure File Association for '<ending>'... (a second list; its choice writes `sources.yml`'s `languages:` through the undoable `config-value` write), Configure '<language>' language based settings... (the Settings view at `@id:editor.languages`), each language's description `(<name>)` and the one in force `(<name>) - Configured Language`; the Marketplace entry left out. A source-tab save marks the saved file's text, so `.oculus/settings.yml` saved in oculus is read again at once; an edit outside oculus at the Files view's refresh or a reload.
- Not chosen: (b) the brief's earlier picker ("(current)", Configure File Association opening Settings) and a reload to see a changed repository file, the lazy option; (c) a server poll of every root's `.oculus/settings.yml`, while no other Files text is watched.

Where it is built: D25's brief, items 2 and 13, decisions 10 and 11. Booked in the state file's closed log and `plan.md` Rulings.

## Z329 (2026-10-03, /spec D25): the editor options' keys

- Chosen: `editor.tab_size` 4, `editor.insert_spaces` true, `editor.word_wrap` off (off, on, wordWrapColumn, bounded), `editor.minimap` true, `editor.render_whitespace` selection (none, boundary, selection, trailing, all), `editor.sticky_scroll` true, and the family `editor.languages` keyed by language with `tab_size`, `insert_spaces`, `word_wrap` and `rulers`, all in `config/behavior.yml`'s `editor:` block; a repository's `.oculus/settings.yml` with `languages:`, read from the Files root holding the file; a value taken from the tab's choice, the detected indentation, the root's file, `editor.languages`, then the global key; the Settings view naming each root whose file sets a language, with a link.
- Not chosen: a separate `editor.yml`; VS Code's quoted `"[python]"` keys; a global `editor.rulers`, which the list editor cannot hold as numbers.

Where it applies: D25. Booked in the state file's closed log and `plan.md` Rulings.

## Z324 (2026-10-03, /spec X3c): the brief check's findings closed

- Chosen: a pinned tab keeps its pin across a float, a page move and a split; Delete on a pinned tab follows VS Code's `preventPinnedEditorClose` default; Pin Editor and Unpin Editor are palette items of kind `editor` with Cmd+K Shift+Enter as a hint; the tab menu is VS Code 1.137's with Reveal in Finder, Compare, Keep Open disabled off a preview, the Split & Move submenu and the name Show in Files; `wrap_tabs` repaired to `false` with no finding, its actions at the end of the last row; the breadcrumb in the strip's title area; the tooltip's `~` from a home folder the roots answer gains; a `doc` tab read under the hub root; a new tab opens right of the active one; the strip measured against VS Code's stylesheet; the Open Editors Close All keeps pinned tabs.
- Not chosen: a live Cmd+K Shift+Enter chord, which changes what Cmd+K does everywhere; a pin lost on a float; the narrower menu of the first brief, the lazy option; the breadcrumb inside `PaneBody`, which enlarges its drop box.

Where it applies: X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z323 (2026-10-03, D17's look): a task terminal's row title

- Chosen: a task terminal's row in the Terminal tab's list is titled by the project command it ran, as its tab is, a title the reader gave still winning.
- Not chosen: the process tmux reports, which reads `cd` for every task line.

Where it applies: D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z322 (2026-10-03, D17's look): a run's source tab

- Chosen: a command run from a button in another view (the bar, the card, the Files menu) reads its placeholders from the source tab on screen, or else from the source tab whose editor had the focus last, as VS Code's `${file}` reads the last active editor; the default keys keep the active source tab.
- Not chosen: the active tab alone, under which a press on the bar always made the Repositories view active and refused every placeholder but `${workspaceFolder}`, the lazy option; the last-published tab, which a tab merely mounting would take.

Where it applies: D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z321 (2026-10-03, D17's landing, the merge with D32): command refusals in the server's words

- Chosen: the refusals of the terminal route's `command`, `rerun`, `restart` and `capture` actions reach the reader as the server's own sentence (the missing selection, the missing file, a cycle, an unknown command), narrowing Z265 as Z287 did.
- Not chosen: Z265 as it stands, which says "The server refused the request (HTTP 400)" for a missing selection; a catalog word per refusal on the page, which repeats the server's catalog.

Where it applies: D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z320 (2026-10-03, D17's placeholders at landing): the placeholder form

- Chosen: each placeholder becomes `${OCULUS_ARG_<n>+"$OCULUS_ARG_<n>"}` in the run line, its value set in the task's environment, in place of Z305's literal `"$OCULUS_ARG_<n>"`, which closes a run line's own double quotes and splits and globs the value there; a line that evaluates text itself (`eval`, `sh -c`, `$((...))` in bash) still evaluates the value.
- Not chosen: the literal `"$OCULUS_ARG_<n>"`, which splits a value written inside double quotes; refusing a placeholder inside double quotes, which brings back the check Z305 removed.

Where it applies: D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z319 (2026-10-03, S4's look): the two defects of the Settings editors

- Chosen: D25 widened, the step that adds its controls to the Settings editors: Save of an emptied key/value family of single values ends its draft once the file holds what was sent, its cause found at /spec; Undo of a `config-value` write gives back the lines the write replaced, the file's alignment included.
- Not chosen: a new step of its own, against the rule that a defect goes into the step that changes its files; fixing them at landing, since the first has no known cause; an open item, the lazy option.

Where it applies: D25. Booked in the state file's closed log and `plan.md` Rulings.

## Z318 (2026-10-03, D14's look): the seven defects of the LaTeX build and view

- Chosen: a new step D14b after D14, queued after D32b and built by a builder: a build's terminal kept readable when latexmk exits at once, with every terminal refusal a word; the folder read once a build has ended and whenever the view opens or a `.tex` file or PDF in it changes; Format Document undoable; "1 problem" in the singular; Open LaTeX on a folder holding a `.tex` file whether or not it was expanded; the picture hover drawn at the image's size.
- Not chosen: fixing them at landing, too large for a landing fix and three with causes not yet found; an open item, or folding them into D15, the lazy option.

Where it applies: D14b. Booked in the state file's closed log and `plan.md` Rulings.

## Z317 (2026-10-03, D14's landing): the LaTeX refusals as words

- Chosen: every refusal of the LaTeX routes is a word (`LATEX_REFUSALS` in `data/prose/latex.ts`) whose whole sentence is a `refused_*` key of `latex.yml`, said by the page through `refusedAnswer` as the ops refusals are; a root without a path is refused `not-an-action`.
- Not chosen: a catalog key for each engine word filled into a sentence (Standards 2's reading), which keeps a sentence built from the server's parts.

Where it applies: D14, and every later LaTeX route. Booked in the state file's closed log and `plan.md` Rulings.

## Z316 (2026-10-03, D32's look): the three defects of the Search view's replace

- Chosen: a new step D32b after D32, queued after Q91 and built by a builder: the hits of a written file read again after a replace; the cap note and the Replace All question's cap sentence only when the cap cut, a root that ran out of time said to have done so; the Replace Preview opened beside the Search view.
- Not chosen: fixing them at landing, too large for a landing fix; an open item, or a later step on another surface, the lazy option.

Where it applies: D32b. Booked in the state file's closed log and `plan.md` Rulings.

## Z313 (2026-10-03, the Q99 and Q79c looks): the Sessions New button into D20, the Memories exception into X3c

Chosen: the New button's press opening the composer is built in D20, which changes the Sessions and Terminal views, its cause found at D20's /spec; the Memories view's exception joins Z310 in X3c, whose paths already hold `Memories.svelte`.

Not chosen:
- /diagnose by the orchestrator now: investigation outside a step.
- A new step: it needs Axel's ruling.

Where it applies: D20 and X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z312 (2026-10-03, the Q88 look): the Graph's pill menus and the commit time limit into D20

Chosen: built in D20, which changes the Repositories view and runs git there; a pill's right-click opens the name's own menu, and the commit's while a write is in flight; a commit with long hooks completes, and a failed git command says why. The commit Confirm's missing focus and its ground under the right pane join Z310 in X3c.

Not chosen:
- /diagnose by the orchestrator now: investigation outside a step.
- A new step: it needs Axel's ruling.

Where it applies: D20 and X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z311 (2026-10-03, the Q82 look): two tree keys into X3e

Chosen: built in X3e, which rebuilds the Files trees' keys and drag; Cmd+A selects a tree's rows (VS Code's `list.selectAll`) and Cmd+Enter opens a row to the side (`list.openToSide`).

Not chosen:
- X3c: its paths hold no tree.
- A new step: it needs Axel's ruling.

Where it applies: X3e. Booked in the state file's closed log and `plan.md` Rulings.

## Z310 (2026-10-03, the Q81 look): four focus and overlay defects into X3c

Chosen: built in X3c, which already writes the tab strip, the palette and the key sheet's text; its paths widened to the modal ground, the quiet focus helpers and the Memories view. X3c's /spec finds each cause read-only and writes it into the brief, and a cause not found goes to Axel as an open item.

Not chosen:
- /diagnose by the orchestrator now: the investigation would run in the orchestrating session, outside a step.
- A new step: it needs Axel's ruling.

Where it applies: X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z309 (2026-10-03, Z280 (c)): the LaTeX formatter's keys

Chosen: four keys in `behavior.yml`'s `latex:` section beside `auto_build`: `formatter`, one of `none`, `latexindent`, `tex-fmt` and `badness`, default `none`; and `latexindent_path`, `tex_fmt_path` and `badness_path`, each empty by default, meaning the program is found on PATH. They mirror LaTeX Workshop's `latex-workshop.formatting.latex` and its three `.path` settings. Built at D14's landing.

Not chosen:
- One key holding a map of paths: no Settings editor of a scalar draws it, and VS Code keeps a key per path.
- A section of its own: it splits the LaTeX settings across two sections.

Where it applies: D14's landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z308 (2026-10-03, D32's run over round 1): its findings fixed at landing

Chosen: every finding fixed at landing on main, as `agents/reviews/D32-refuter.md` "Closed" lists; the "Replaced ..." sentence only after a Replace All with any later change writing the count back, and a toggle during a run cancelling it and running again, both as VS Code does.

Not chosen:
- A second repair round: the cap allows one only for an unbuilt acceptance item whose fix is too large for landing.
- Leaving findings 8 and 9 as partial: both are defects of item 5 and item 2.

Where it applies: D32's landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z307 (2026-10-03, the Q99 look): two terminal defects into D20

Chosen: built in D20, which already carries the terminal look's other defects (Z297) and works in the terminal views; D20's /spec finds each cause read-only and writes it into the brief, and a cause not found goes to Axel as an open item.

Not chosen:
- /diagnose by the orchestrator now: the investigation would run in the orchestrating session, outside a step.
- A new step: it needs Axel's ruling, and D20 already holds the terminal work.

Where it applies: D20. Booked in the state file's closed log and `plan.md` Rulings.

## Z305 and Z280 (2026-10-03, Axel's rulings)

Z305: (a), placeholder values as environment variables, at D17's landing. Z280: (c), VS Code's formatter setting with none, latexindent, tex-fmt and badness, default none, a path per program, at D14's landing, tex-fmt installed. Ruled by Axel; booked in `plan.md` Rulings and the state file's closed log.

## Z306 (2026-10-03, S4's round 2 review, R2-b): list values in key/value families

Chosen: the options catalog decides. `holds: lists`, which Z302 put on a family whose keys hold lists of records, also marks a key/value family whose keys hold lists of values; `sources.yml` `languages` carries it. The write reads the catalog entry, so an emptied `read_limits`, `deck.tag_tones` or `tab_split` refuses a list, and Undo of the write that emptied `languages` still takes lists, since the catalog says so. Fixed at landing on main, since S4's rounds are spent.

Not chosen:
- The empty-table clause as built: a table with no entries takes a list, a wrong configuration accepted.
- Refusing every list in an empty table: Undo of emptying `languages` would be refused.
- A second catalog word for lists of values: `holds: lists` already says each key holds a list.

Where it applies: S4's landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z304 (2026-10-02, D17's round 2 report, D17-B): the marker a chain prints before each command

Chosen: (b), the printed line carries a per-run token with the command's name, and the store advances only on that exact line. A command's own output can hold a line equal to the next command's name (a make target echoing `test`, say); with the bare name, its errors would then resolve from the next command's folder. Fixed at landing on main, since D17's rounds are spent.

Not chosen:
- (a), the bare name as built: the lazy option, a known wrong folder kept.

Where it applies: D17's landing. Booked in the state file's closed log and `plan.md` Rulings.

## Z303 (2026-10-02, D14's round 1 report, D14-glyph): the LaTeX tab's glyph, again

Chosen: (a), `journals` (`[n]`, `newspaper`), a typeset page that no view uses; the tree has it now. Z300 chose `paper` on a wrong premise: `paper` is the Document view's glyph, and `tests/state/workbench/navigation/registry.test.ts` refuses two views sharing one.

Not chosen:
- (b), `paper` for LaTeX and another glyph for Document: it changes a view D14 does not own.
- (c), `paper` for both with an exemption in the registry test: the lazy option, a check loosened.
- (d), `publish`: Source Control's Publish action, replaced by Z300.

Where it applies: D14. Booked in the state file's closed log and `plan.md` Rulings.

## Z302 (2026-10-02, S4's refuter report, B5): an emptied `tab_rollup`

Chosen: (a), a family entry of the options catalog may carry `holds: lists`, meaning each key of the map holds a list of records; `tab_rollup` carries it. The editor draws the rollup form for `tab_rollup: {}`, and the write refuses a key holding a single record under such a family, so a shape the boards' roll-up does not take is never saved.

Not chosen:
- (b), the records form for an empty map: the lazy option; the reviewer's probe saved `{ projects: { label: x, keys: [a], color: red } }`, a shape the roll-up does not take, and no reader refused it.
- Guessing from the family's name or fields: no rule in the catalog says it.

Where it applies: S4, repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z301 (2026-10-02, D17's refuter report): the form's place, preset names, the approvals folder, the approval key and quoted placeholders

Chosen:
- The command form and the approval dialog stay drawn by the shell (a default key asks with no bar mounted; a wall surface under a tinted view is refused), moved from `shell/keys/` to `shell/commands/`.
- Found presets keep three names, `cmake: <n>`, `cmake build: <n>` and `ctest: <n>`, so a configure and a build preset of one name stay apart; HELP.md says so.
- Each approvals write makes the approvals folder 0700 when it is looser; `~/.oculus` is 0755 on this machine.
- A command's approval key includes the repository's real absolute path, as an app's folder is in its hash in DESIGN.md's Approval paragraph, so approving a text in one repository does not approve it in another; within the processes rule's "that exact text on this machine".
- A placeholder inside single or double quotes in a run line is refused at save and at run, since a value inside double quotes can run `$(...)` unapproved.
- A chain is approved as one text, every line with its folder, as DESIGN.md already says.

Not chosen:
- The form in `shell/keys/`: that folder holds keys.
- One `cmake:` name for all presets: a configure and a build preset named `default` collide and one is dropped.
- A folder of its own for the approvals file: it moves a path `local.yml` names by default.
- The key without the repository, as built: one approval covers every repository holding the same text.
- Leaving quoted placeholders: the lazy option; a selection can run code no one approved.

Where it applies: D17, repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z300 (2026-10-02, D14's refuter report, Spec 2 and Spec 3): where the LaTeX reader lives, and the LaTeX tab's glyph

Chosen: the reader at `data/prose/latex.ts`, beside `markdown.ts`, whose head comment says it is one rule imported by both sides, the same concern; the LaTeX tab draws the existing `paper` glyph (`[d]`, `file-text`), a page of text.

Not chosen:
- `data/helpers/files/latex.ts`, as built: that folder holds helpers about file names, paths and kinds.
- `publish` (`cloud-upload`), as built: it is Source Control's Publish action and reads as "upload".
- A new glyph key: it adds a vocabulary entry where `paper` already reads as a document.

Where it applies: D14, repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z299 (2026-10-02, D14's refuter report, Behaviour 4): the Outline of a file the LaTeX parser refuses

Chosen: on a refusal by `latex-utensils`, the shared reader reads the sectioning commands with a line scan that skips `%` comments and returns them with `refused: true`; the Files Outline and the LaTeX view draw them, and the LaTeX view keeps its line that the file was not parsed. One reader module stays, as Z279 wanted.

Not chosen:
- Z279 as built, a refused file listed as skipped: the Outline of three real hub files went from 20, 18 and 21 headings to 0, and any file mid-edit with an unclosed brace or a lone `$` shows an empty Outline.
- A tolerant parser library in place of `latex-utensils`: it reverses the library Axel named in LA18.
- Keeping the last good outline while a file is unreadable: it leaves a file never parsed (the three real files) empty.

Where it applies: D14, repair round 1. Booked in the state file's closed log and `plan.md` Rulings.

## Z298 (2026-10-02, D17's report, D17-A): the errors of a task terminal no pane shows

Chosen: (a), one capture when the task terminal ends: the commands store asks the server for the terminal's captured output (tmux `capture-pane`, a new `capture` action of the terminal route) and reads its diagnostics from it. VS Code's problem matchers read a task's output whether or not its terminal is on screen, so the errors reach the Problems view (D33) for every task. Sent to D17's builder in its repair round.

Not chosen:
- (b), a page subscription per running task terminal: one tmux control client per task and a grid size for a grid that does not exist.
- Leaving it: the lazy option; D33's Problems view would show nothing for a task not on screen.

Where it applies: D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z297 (2026-10-02, the terminal look): two terminal defects

Chosen: built in D20, which starts agents in Terminal tabs from a task or a worktree and so works in the terminal views and their start: an armed Kill draws armed, and a Terminal tab whose shell is starting draws the terminal starting, never the composer. `TerminalList.svelte` and `terminals.svelte.ts` join D20's paths at its /spec.

Not chosen:
- A new step: it needs Axel's ruling.
- Leaving them: both are defects of delivered work.

Where it applies: D20. Booked in the state file's closed log and `plan.md` Rulings.

## Z296 (2026-10-02, the U4 look): a long word crossing its box in a narrow Focus pane

Chosen: built in Q91, which already works in the Focus view (its follow-up rows): a Focus lane card's note (`Band.svelte`) and the career panel's summary (`CareerPanel.svelte`) wrap a long word inside their box, so nothing crosses a border and the view never scrolls sideways. Both files join Q91's paths at its /spec.

Not chosen:
- A new step: it needs Axel's ruling, for two style rules.
- Leaving it: text drawn across a card's border is a defect of delivered work.

Where it applies: Q91. Booked in the state file's closed log and `plan.md` Rulings.

## Z295 (2026-10-02, the A1 light look): the branch item gone over a diff tab

Chosen: built in X3c, the tab strip step, which reads the file of the tab on screen for its breadcrumbs and tooltip: `repoStatus` also takes a tab whose state names its repository by folder, as a diff tab does, so the status bar keeps its branch and sync items, as VS Code's does for a diff editor. `src/lib/state/workbench/navigation/status.ts` joins X3c's paths at its /spec.

Not chosen:
- A new step: it needs Axel's ruling, and the fix is a few lines in the function X3c's tab reads sit beside.
- Leaving it: the branch item vanishing under a diff is a defect of delivered work.

Where it applies: X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z294 (2026-10-02, the Q78 look): an active tab out of sight

Chosen: built in X3c, the tab strip step: the strip scrolls the active tab into view whenever a tab becomes active, as VS Code's does.

Not chosen:
- A new step: it needs Axel's ruling and would change the strip X3c changes.

Where it applies: X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z293 (2026-10-02, the U3 look): its two defects

Chosen: U3-look-1 (a tab's title shrinking to one letter at 150% text in a narrow pane) in X3c, the tab strip step; U3-look-2 (the Text size row showing no current size) in D25, which adds Settings controls, with `BrowserControl.svelte` added to its paths.

Not chosen:
- New steps: they need Axel's ruling and would change the files X3c and D25 change.

Where it applies: X3c and D25. Booked in the state file's closed log and `plan.md` Rulings.

## Z292 (2026-10-02, the R18 look): the palette's row overlap

Chosen: built in X3c, which already changes the palette's commands; `src/lib/shell/keys/Palette.svelte` joins its paths at its brief closure, and a long row keeps to one line cut with an ellipsis, as VS Code's quick pick.

Not chosen:
- A new step: it needs Axel's ruling and would change the file X3c changes.

Where it applies: X3c. Booked in the state file's closed log and `plan.md` Rulings.

## Z291b (2026-10-02, after Axel lowered `workers_at_once` to three): the steps in flight beyond three

Chosen: none is stopped. D14, D17 and S4 finish their builds; D18 and D32, whose builders are done, land; that leaves three in flight, and no builder is dispatched while three or more steps are in flight.

Not chosen:
- Stopping a running builder: it throws away about 2.5 h of work that a continuation builder would redo, and the load it saves lasts only until that continuation runs.

Where it applies: the next /spec dispatches. Booked in the state file's closed log and `plan.md` Rulings.

## Z289 (2026-10-02, the owed looks): the looks' defects folded into the queued steps

Chosen: every defect of `agents/reviews/owed-looks.md` is built in a queued step whose files it touches, each named in that step's brief or, for a step not yet prepared, on its plan line for its /spec:
- X3c (the tab strip): M3-4 (a Markdown preview table's first column squeezed to letters), D13a-4 (the Markdown preview on by default and over half a narrow pane), Q88c-15 (Editor Actions Position's "Title Bar", no check mark, a float's More under Hidden), Q88c-16 (New Text File opens a note form), Q88c-17 (closing a tab activates its left neighbour), L4-1 (Float and Return to Page lose the terminal's scroll position), L4-2 (a Terminal tab titled by an internal id).
- Q91 (the project view and its manifest editor): M3-1 (no glyph on machine and storage resource tags), M3-2 (the chips field's keyboard-active choice drawn as chosen), M3-3 (the card's More menu in mixed casing), Q88c-18 (the manifest editor says "saving" during a git write).
- X3e (the Files view's lists, with Z269's repository scan): X3a-1 to X3a-7, Q88c-1 to Q88c-14 and Q88c-19 to Q88c-22, D27-3, D13a-5, A1-4, and the hub's Graph reading for about 10 s at a count of 0.
- D25 (the editor's options): D13a-1, D13a-2, D27-1, D27-2, D27-4, D27-5, A1-1, A1-2, A1-3.
- D28 (saving a source file): D13a-3 (a small file waits 4 to 6 s for its first snapshot).
- D15 (PDF reading and the document frame): M4-1 (formulas near-white on the equation card), M4-2 (an equation card cut in a narrow pane), M4-3 (Restore panes reloads the document frame).
- D20 (an agent from a task or a worktree, the sessions step): Q66-1 (a transcript above Node's string limit reads as no turns and is read whole again on every activity).

Not chosen:
- New steps for them, which need Axel's ruling and would change the same files as the steps named.
- Leaving them in the owed-looks record only, the lazy option.

Where it applies: the briefs of X3c, Q91 and X3e, and the plan lines of D25, D28, D15 and D20.

## Z288 (2026-10-02, Axel's look): five defects folded into X3c

Chosen: the five defects of Axel's look on 2026-10-02 are built in X3c: (1) a file tab draws a path breadcrumb (root, folders, file) in place of its file-name header row, at VS Code's measured size; (2) the tab's own buttons (Save, Revert, the star, Open in Program, Preview, Blame) move to the right end of the tab strip and the second row goes; (3) the breadcrumb's size is VS Code's, measured from its stylesheet; (4) a long palette result stays on one line with an ellipsis; (5) a click on a rail button never writes a rail reorder, its cause found read-only while X3c's brief is closed (the orchestrator, automode).

Not chosen:
- A new step, which needs Axel's ruling and would change the same strip, header and palette files as X3c.

Where it applies: `agents/briefs/X3c.md`.

## Z287 (2026-10-02, D32's review): the pattern refusal's reason

Chosen: a pattern ripgrep cannot read is refused with the catalog sentence and ripgrep's own reason in it, as VS Code's Search view shows ripgrep's regex parse error (the orchestrator, automode).

Not chosen:
- The catalog sentence alone, as Z265 reads. It hides which part of the regular expression is wrong.

Where it applies: `agents/briefs/D32-round1.md` ruling 4.

## Z286 (2026-10-02, Q91's brief check): the card's tree, revising Z283

Chosen: the explorer tree moves under `views/shared/explorer/`, and the Files view and every card (the board's open card and the project tab's) draw it; each card's tree has its own state record `<tab id>#files:<project id>`, cleared when the tab closes and followed on a rename; the card's finder box stays above the tree and lists flat matches while text is typed; the tree's row menu gains Open in Program; a `followup:` list of one note is written as that note, and emptying the note's text removes the note (the orchestrator, automode).

Not chosen:
- An allow row in the boundaries test so the card imports from `views/sources/`. Cheaper, and it widens the layer rule instead of meeting it: the lazy option.
- The tree replacing the finder. The tree's filter reads only listed folders, so project-wide search, opening in a program, sizes and recency would be lost.
- The tree in the project view only (Z283 as first booked). The board card would keep a second, different file list for the same project.

Where it applies: `agents/briefs/Q91.md` items 1 and 4, decisions 1-4.

## Z285 (2026-10-02, D32's report): the Replace Preview request

- Chosen: the preview read is a POST carrying the hits in its body, the same shape as the replace, so no address length limits it.
- Not chosen: (a) leaving the HTTP 431 past about 1400 hits in one file with its failure sentence; (c) refusing such a replace, the lazy option.

Where it applies: D32, its repair round. Booked in the state file's closed log and `plan.md` Rulings.

## Z284 (2026-10-02, X3e's /spec): where each reordered list is written, and the scan depth key

- Chosen: roots reorder within their group (default workspace: `sources.yml` through the `roots` write's `order` action; named workspace: `workspaces.json` through `POST /api/fs` `order-roots`); the hub and config folder fixed; the notes' order in `~/.oculus/notes/order.json`, a new note on top; the sections' order in the Files tab's instance state; Alt+Up and Alt+Down move a focused row; `repository_scan_depth` in `config/sources.yml`, default 1, range 0 to 3.
- Not chosen: notes left newest first with no stored order, the lazy option; moving the fixed roots, which no file holds.

Where it applies: X3e. Booked in the state file's closed log and `plan.md` Rulings.

## Z283 (2026-10-02, Q91's /spec): the project's file list as the Files view's tree

- Chosen: the project view draws the Files view's tree rooted at the project's folder, through one component moved out of `Files.svelte` and drawn by both; the card in the project view drops its flat list, the board's open card keeps it; several follow-up notes are read-only in the editor.
- Not chosen: restyling the card's flat list to look like the tree, the lazy option; the tree in every board card, which has no height to live in.

Where it applies: Q91. Booked in the state file's closed log and `plan.md` Rulings.

## Z282 (2026-10-02, S4's brief check): Processes in the merged System page

- Chosen: `processes` registers last in the merged group (order 9, after Gallery, lower right pane) with no chord; the second of D18 and S4 to land makes the merge; the group keeps the `settings` glyph and the rail button `sliders`.
- Not chosen: taking a chord from another view for Processes, which moves a chord a reader already uses; leaving the placement to whoever lands, the lazy option.

Where it applies: S4, D18. Booked in the state file's closed log and `plan.md` Rulings.

## Z281 (2026-10-02, D17's brief check): default build and test, clickable errors

- Chosen: `default: build` / `default: test` on a command; Cmd+Shift+B and Cmd+Alt+T run them for the repository of the active source tab's file; one error pattern `path:line[:column]` then `error` or `warning`, clickable in the task terminal and published for D33 in D14's diagnostics shape.
- Not chosen: the three widened parts left out of D17, the lazy option.

Where it applies: D17. Booked in the state file's closed log and `plan.md` Rulings.

## Z418 (2026-10-04, Axel's report of X3c): a new step for the file tab's actions and opening

- Chosen: a new step X3f, first in the queue after T1a's landing, for the double click, the file actions on every file tab and Open Preview; its /spec reproduces each on TEST and finds the causes.
- Not chosen: folding them into X3e, eleventh in the queue, which leaves them broken for ten landings; a note in X3c's landing report and no step, the lazy option.

Where it applies: X3f. Booked in `plan.md` Rulings and the queue.

## Z849 (2026-10-12, open item 67's rulings, the orchestrator, automode): a folder holding both manifests

- Chosen: the top `project.yml` is read and `.oculus/project.yml` is a finding naming both files.
- Not chosen: neither read (hides a project over a second file); `.oculus` wins.

Where it applies: D71. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z850 (2026-10-12, open item 67's rulings, the orchestrator, automode): where the `repos.yml` entries go

- Chosen: research tools to `projects/software/<id>`; theses and school work to `side-projects/school/<id>`; the other personal repositories to `side-projects/<id>`; research-hub stays no project (a hub never is one) and keeps its place in the Repositories view; game-engine, cathedra and youtube-downloader are projects already.
- Not chosen: all flat under `side-projects/`; research tools under `side-projects/`.

Where it applies: D71. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z851 (2026-10-12, open item 67's rulings, the orchestrator, automode): theaxec.github.io as a project

- Chosen: `side-projects/theaxec.github.io/project.yml` in the hub, its `clone_dir` pointing at the website's present folder, so no path to the website changes.
- Not chosen: moving the website (every path to it changes, `CLAUDE.md` among them); a manifest inside the website repository (Jekyll would publish it).

Where it applies: D71. Booked in `plan.md` Rulings and the closed log of `orchestrator-history.md`.

## Z852 (2026-10-12, D71's preparation, the orchestrator, automode): the clone command

- Chosen: one palette command `:clone` listing the account's GitHub repositories and a typed URL, also in the Repositories view's menu; the project folder asked through the folder panel; a folder under no hub scan folder added to the workspace.
- Not chosen: a separate `:clone-github`; Clone on cards only.

Where it applies: D71. Booked in `plan.md` Rulings.

## Z853 (2026-10-12, D71's brief check, the orchestrator, automode): the guarded entries of D71's tests

- Chosen: G29, G8, G13 and G32 gain a sentence each; new entries G78 (the usage transcripts left out of every list), G79 (the deposit on the project's own `code/`, Fetch and the comparisons changing nothing), G80 (Clone and `:clone`), G81 (the per-folder repository depth and the cloned projects on the git channel).
- Not chosen: no new entries and no tests for those behaviours, the lazy option.

Where it applies: D71. Booked in `plan.md` Rulings; the entries are written into `agents/guarded.md` at D71's landing.

## Z854 (2026-10-12, D72's preparation, the orchestrator, automode): the venue field kept read-only

- Chosen: the venue editor keeps `id` read-only, the field projects refer to a venue by, and lets `name` be edited.
- Not chosen: both read-only, the lazy option; `name` read-only as first worded, which leaves `id` editable.

Where it applies: D72. Booked in `plan.md` Rulings.

## Z855 (2026-10-13, D71's look, the orchestrator, automode): the Live HPC view on a hub that names no cluster

- Chosen: a plain state for a hub whose settings name no cluster (no poll, no retry, no `unreachable`, no error colour); a named cluster that does not answer keeps `unreachable`.
- Not chosen: leaving it as it is, the lazy option.

Where it applies: D73 (Z861). Booked in `plan.md` Rulings.

## Z856 (2026-10-13, D64's look, the orchestrator, automode): the History words for Add Configuration and an app's writeFile

- Chosen: the fields `add-configuration` and `write-file`, shown in History as "Add Configuration" and "Write File", VS Code's names for the command and the API.
- Not chosen: keeping "Upload", the lazy option, which names an action the user never took.

Where it applies: D64, fixed at its landing. Booked in `plan.md` Rulings.

## Z857 (2026-10-13, D64's look, the orchestrator, automode): the focused source tab kept while hidden

- Chosen: the source tab focused last keeps its file and status until the tab is closed, so the Debug view's Start and the project commands find the open file behind another tab of its pane.
- Not chosen: leaving it, the lazy option.

Where it applies: D73 (Z861). Booked in `plan.md` Rulings.

## Z858 (2026-10-13, D64's landing, the orchestrator, automode): the guarded entry of the debug channel test

- Chosen: a new entry G82, a debug session the server holds is never hidden from the page, tested by `tests/server/machine/debug/channel.test.ts`.
- Not chosen: the test under G77, whose sentence it does not test; no test, the lazy option.

Where it applies: D64, at its landing. Booked in `plan.md` Rulings.

## Z859 (2026-10-13, D72's brief check, the orchestrator, automode): the venue fields kept read-only, replacing Z854

- Chosen: `name` read-only as Axel's ruling on open item 72 says, and `id` read-only too, the field projects name a venue by.
- Not chosen: `id` editable, the lazy option; Z854's editable `name`, which reverses Axel's ruling and is his to rule (open item 82).

Where it applies: D72. Booked in `plan.md` Rulings.

## Z860 (2026-10-13, D72's brief check, the orchestrator, automode): the guarded entries of D72's tests

- Chosen: rows under G8 and G9; G25 widened to the palette page; G28's sentence names the entry and career editors in place of the source-tab Add; G32 gains the new collections, the records shapes and the referrer joins.
- Not chosen: a new entry for Delete's question; no tests, the lazy option.

Where it applies: D72. Booked in `plan.md` Rulings; the entries are written into `agents/guarded.md` at D72's landing.

## Z861 (2026-10-13, Axel's question why two steps were added, the orchestrator, automode): D74 and D75 folded into D73

- Chosen: the two steps Z855 and Z857 added are removed and their content folded whole into D73, the first step not yet prepared, as Axel's Z468 requires (no step is added; work goes into existing steps).
- Not chosen: folding them into D72, whose builder is mid-build; keeping the two steps, the lazy option, which breaks Z468.

Where it applies: D73. Booked in `plan.md` Rulings.

## Z937 (2026-10-19, O38's review, the orchestrator, automode): a server push on a `recover` channel; the Login node sessions ride the Live HPC watcher's one batched ssh; access checked once per open

- Chosen: the Recover view and the Login node section follow a run by a server push on a `recover` channel, the cluster's sessions read in the Live HPC watcher's batched command, the access login requests made once per open; the page polls nothing, as DESIGN.md "Live data" says (the brief's polling corrected).
- Not chosen: the page polling every 3 s with an exception written into DESIGN.md, which keeps a login request per credentialed source and up to four ssh commands per open view every 3 s; that is the lazy option.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z938 (2026-10-19, O38's review, the orchestrator, automode): keep `vocab.<key>.<field>` as built

- Chosen: a `from:` source written `vocab.<key>.<field>` offers the keys of the map whose row carries that field as true (`from: vocab.statuses.chip`), as ruling 175 (b) built it.
- Not chosen: a separate list key for the chip picker, which duplicates the `chip` flags.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z939 (2026-10-19, O38's review, the orchestrator, automode): keep `name` on a `url` row

- Chosen: a `url` source's `urls` row takes an optional `name`, the file name it is saved as, used by the nine cellxgene sets and pdebench.
- Not chosen: files saved under the address's last segment, which breaks the readers of the cellxgene sets and pdebench.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z940 (2026-10-19, O38's review, the orchestrator, automode): an optional `md5` on a `url` row; the pdebench and pbc rows written

- Chosen: a `url` row takes `md5` beside `sha256`, at most one; pdebench gets its five DaRUS rows with their md5 from PDEBench's `pdebench_data_urls.csv`, and pbc-cirrhosis a `url` source of the UCI 878 zip with its sha256 and `path: ~/data/pbc-cirrhosis`.
- Not chosen: pdebench left with `retrieval: []` and pbc as a library call, which leaves two sets with no Recover; that is the lazy option. Hashing the pdebench files with sha256 needs downloading them first.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z941 (2026-10-19, O38's review, the orchestrator, automode): remove the shape and its form

- Chosen: the options catalog's `holds: lists` shape of record fields is removed with the code that serves it alone, since no shipped entry uses it after `boards` replaced `tab_rollup`.
- Not chosen: keep it with no entry, which keeps about 111 lines of `Rollup.svelte` and its branches serving nothing; that is the lazy option.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z942 (2026-10-19, O38's review, the orchestrator, automode): keep the names as built

- Chosen: the vocabulary names the step found beyond the brief's list stay as built: `submit_ready`, `new_idea`, `default_task`, `lead_declined`, `default_application`, `lead_applied`; the tiers flags `main`, `backlog`, `personal`, `type_folders`, `outcome_folders`; the hub's `career_host_status` flags `in_flight`, `waiting` and `default`; the venue tier `fallback`.
- Not chosen: renaming any of them, which no reader asked for.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z943 (2026-10-19, O38's review, the orchestrator, automode): the help in the editor schema of vocab.yml

- Chosen: the help of each flag of `statuses`, `types` and `tiers` and of `publication_kinds` is the description of its key in vocab.yml's editor schema (hover and the suggest panel), with no Settings row and no Settings write of a catalog file, since rulings 166 and 167 change no behaviour.
- Not chosen: Settings listing and writing vocab.yml (new behaviour no ruling asked for); the help in the header comment alone, the lazy option.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z944 (2026-10-19, O38's review, the orchestrator, automode): `dead: <place>`

- Chosen: the `dead` flag of `types` is the type's place in the Archival band, a whole number from 1, so the band keeps the base's order nogo, dropped, disproved, abandoned, paused.
- Not chosen: a second list naming the Archival order (membership written twice, which can drift); paused first as built (an order changed against rulings 166 and 167).

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z945 (2026-10-19, O38's review, the orchestrator, automode): the map's order

- Chosen: the Settings choices of `focus.applications_open`, `education_open`, `applications_sent` and `counts.*.match` list the statuses in the order of the one `statuses` map (the legend's order), and a project type picker the order of `types` (`type_order`'s), since one map holds one order.
- Not chosen: a second order list for the Settings choices, which duplicates the vocabulary that ruling 166 made one map.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z946 (2026-10-19, O38's review, the orchestrator, automode): keep them as bare hints

- Chosen: `cmd_theme_hint` and `cmd_file_icons_hint` stay as the bare argument hints `<theme>` and `<file icon theme>`, as `cmd_language_hint` reads `<language>`; the inline list of names they held is gone.
- Not chosen: deleting the keys, which leaves the two list modes the only ones with no argument hint.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z947 (2026-10-19, O38's review, the orchestrator, automode): book G116 and remove the constant assertion

- Chosen: the tests of the `boards` and `counts` config readers (`boards.test.ts`'s malformed-row table, `counts.test.ts`, `count-row.test.ts`) are booked as guarded entry G116; the describe 'the shipped boards', an assertion over shipped constants, is removed.
- Not chosen: fold the rows into another file, which moves tests without changing what they guard.

Where it applies: O38's repair round 1, `agents/briefs/O38-round1.md`. Booked in `plan.md` Rulings.

## Z948 (2026-10-19, O38's review over round 1, the orchestrator, automode): the Fetch POST keeps its access check

- Chosen: the access login requests of a dataset run in the route's GET and in the Fetch POST, which needs the credential to download, and never on a push; round 1's clause "in that GET alone" is read as "never on a push or a timer".
- Not chosen: remove the check from the Fetch POST, which would start a download with a credential no service accepted and fail inside curl.

Where it applies: O38's landing, finding Spec R1-a of `agents/reviews/O38-refuter.md`, "Repair round 1, refuted". Booked in `plan.md` Rulings.

## Z949 (2026-10-19, O38's review over round 1, the orchestrator, automode): keep the slow tag and the end signal

- Chosen: the unpack rows of `safety.test.ts`, which run the real 7z-wasm program, wait on the run's end signal in place of `vi.waitFor` and are tagged slow, so they run in `npm run test:slow` and `npm run test:landing` and not in `npm test`.
- Not chosen: put back the 60 s `vi.waitFor` margin so the rows run in `npm test`, which the round's rule against a wall-clock margin rules out.

Where it applies: O38's landing, finding Spec R-2 of `agents/reviews/O38-refuter.md`, "Repair round 1, refuted". Booked in `plan.md` Rulings.

## Z950 (2026-10-20, O44's first run, the orchestrator, automode): which table strips keep a translucent mix over a wallpaper

- Chosen: the strips that do stay in place over scrolling content keep their mix: Processes' Stop column (over the command and folder cells scrolling sideways), and the table heads of Problems and Gallery (their tables sit in the pane body, so the head stays over the rows), through one prop of `Table.svelte`. Every other table head sits in a box that scrolls only sideways, scrolls away with its rows, and paints nothing over a wallpaper.
- Not chosen: taking the tables out of their sideways-scrolling boxes so their heads stick, which would scroll the whole pane sideways in seven views; or keeping the brief's rule, the lazy option, which left a second translucent layer under heads nothing scrolls under and let scrolled text show behind the Stop button.

Where it applies: O44's brief, Part 2 class 1, cases 7 and 26, decision 6. Booked in `plan.md` Rulings.

## Z951 (2026-10-20, O45's builder report, the orchestrator, automode): what Unpack does when 7-Zip reports a problem

- Chosen: 7-Zip's status is read. An error (status 2 or above) fails that archive with a log line naming the status, and nothing of it is placed; a warning (status 1) places the archive and logs the warning.
- Not chosen: failing on a warning too, which blocks a set over a message that changes nothing; or leaving it, the lazy option, under which an archive 7-Zip could not fully open is placed half and reads unpacked.

Where it applies: O45, carried by its repair round. Booked in `plan.md` Rulings.

## Z952 (2026-10-20, your report of the completion menu, the orchestrator, automode): giving every completed key a description

- Chosen: a step O46, after O45 and before O39. The keys of the catalog files (`statuses` and the rest of `vocab.yml`, and the glyphs, icons, agents, latex, text and schema files) are described in the shape oculus reads them with; each group of dotted settings (`wallpaper`, `slurm`, `lint`, `terminal`, `editor` and the others) gets a help line of its own in `catalogs/options.yml`, which the menu shows.
- Not chosen: a description made up from the names of the keys inside a group, the lazy option, which tells the reader nothing; or folding it into O39, the repository move.

Where it applies: O46. Booked in `plan.md` Rulings.

## Z953 (2026-10-20, O46's brief, the orchestrator, automode): where a group of settings keeps its description

- Chosen: `catalogs/options.yml` gets a second top-level key, `option_groups:`, holding for each config file the help line of each group of dotted settings (`wallpaper`, `slurm`, `focus` and the others). Only the editor's schema reads it, so the Settings view and the writes see nothing new; a group with no help line, and a help line for something that is no group, are findings.
- Not chosen: a group entry inside `options:`, which every reader of the options would take for a setting (the Settings view would list it, and a write of a whole group would be allowed); or the help lines kept in code, the lazy option, which puts text for a reader where no other help line lives.

Where it applies: O46. Booked in `plan.md` Rulings.

## Z954 (2026-10-20, O46's brief, the orchestrator, automode): the names of the settings that leave browser storage

- Chosen: `theme`, `text_size`, `icons`, `brackets`, `monospace`, `wallpaper.show` in `appearance.yml`; `status_bar.hidden`, `status_bar.quiet`, `status_bar.repository` in `behavior.yml`; `crt.default` renamed `crt.on`, since it no longer means what a browser starts on.
- Not chosen: names copied from the old browser fields (`textScale`, `statusQuiet`), which break the files' lower-case underscore naming; keeping `crt.default`, the lazy option, which leaves a key whose name says the opposite of what it now does.

Where it applies: O46. Booked in `plan.md` Rulings.

## Z955 (2026-10-20, O46's brief, the orchestrator, automode): where an options file keeps its group help lines, and the manifest schema its prefix help lines

- Chosen: each `config/options/<file>.yml` holds `options:` (its entries, without a file-name level) and `groups:` (each group path to its help line); `config/schemas/manifest-schema.yml` gets a `groups:` of the same shape for the `project.yml` prefixes `status`, `followup`, `code_availability`, `repository`, `reproduced`.
- Not chosen: a group entry inside `options:`, which every reader of the options would take for a setting; the help lines kept in code, the lazy option.

Where it applies: O46. Booked in `plan.md` Rulings.

## Z956 (2026-10-20, O46's brief, the orchestrator, automode): which field a record list in the workspace file's `settings:` is overridden by

- Chosen: an options entry names it under `key:`: `rail` by `page`, `floats` by `view`, `latex.recipes`, `latex.tools` and `themes` by `name`, `focus.ticker_sources` by `collection`; a map family by its keys; a record list without `key:` replaced whole.
- Not chosen: the first field of each record taken as its key, which is a guess the reader cannot see; every list replaced whole, the lazy option, which makes a workspace copy every rail entry to change one.

Where it applies: O46. Booked in `plan.md` Rulings.

## Z957 (2026-10-20, O46's brief, the orchestrator, automode): the state files under `~/.oculus` and how a page reaches them

- Chosen: `layouts.json` (each workspace's arrangement and its unread copy), `layout-writes.json` (the last 500 layout writes per workspace), `views.json` (each tab's view state), `debug.json` (breakpoints and watches), JSON written only by the server; one route under `src/routes/api/(machine)/` and a channel `state` on the existing socket; the server is the one save turn for every page and window.
- Not chosen: one file for all of it, which makes every view-state change rewrite the arrangement; keeping the desktop host's turn beside the server's, the lazy option, which leaves two turns for one file.

Where it applies: O46. Booked in `plan.md` Rulings.

## Z958 (2026-10-20, O44's review, the orchestrator, automode): the shell's text over the wallpaper

- Chosen: the breadcrumb row (`PaneStrip.svelte`), the folded pane's strip (`FoldedPane.svelte`) and the tab menu's refusal line (`StripSaid.svelte` in `PaneView.svelte`) keep the wallpaper surface O44's builder gave them, and the four files join O44's write list.
- Not chosen: taking them back off the surface, which leaves shell text over the picture that ruling 177 puts on a surface; leaving the choice open for Axel, the lazy option, which holds the step for a choice the ruling already answers.

Where it applies: O44. Booked in `plan.md` Rulings.

## Z959 (2026-10-20, O46's first run, the orchestrator, automode): how a workspace overrides, orders and removes entries of oculus's lists

- Chosen: a keyed list in a workspace file's `settings:` is merged by its key with the workspace's entries first in the workspace's order, then oculus's other entries in oculus's order; `{ <key>: x, removed: true }` takes oculus's entry out, and `x: null` takes a family's key out; every write of such a value (the rail's drag and Hide, the Settings editors' Remove and Move) writes the reader's list with those markers; decision 4 of O46's brief replaced, ruling 180's point 3 kept.
- Not chosen: a list or family in `settings:` replacing oculus's value whole, which reverses ruling 180's point 3 and is Axel's to rule; decision 4 as written with Hide and Remove refused on a shipped entry, the lazy option, which breaks two working features and G96's case.

Where it applies: O46, through `agents/briefs/O46-cases.md`. Booked in `plan.md` Rulings.

## Z960 (2026-10-20, Axel's look at Focus, the orchestrator, automode): a block surface lines up with the boxes beside it

- Chosen: a block `Surface` paints inside its column (`inset: -4px 0`) and, over a wallpaper only, pads its content 8 px left and right, so its edges line up with the cards, lanes and fitted boxes beside it in every view; without a wallpaper nothing changes; Focus's Quick add and its said line are then aligned with Tasks and the awaiting box.
- Not chosen: fitting Quick add and the said line alone, the lazy option, which leaves the other 49 block Surfaces (Data's intro among them) 8 px wider than the cards beside them; keeping the bleed and widening cards to match, which moves every card.

Where it applies: O46, through `agents/briefs/O46-cases.md`. Booked in `plan.md` Rulings.

## Z961 (2026-10-20, Axel's addition to O46, the orchestrator, automode): which faded things lose their fade under the pointer

- Chosen: the rule covers every card or node faded for being archival or inactive: the Pillars view's off-pillar lines (`LineCard` `muted`) and archival card, dormant lines and domains (`LineCard`, `DomainCard` `dormant`), expired leads (`LeadCard` `expired`, opacity and grayscale) and archived nodes of the map and notes graph (`Nodes.svelte`, `Graph.svelte`); each shows at full strength while the pointer is over it or the keyboard focus is inside it.
- Not chosen: the Pillars view's off-pillar and archival cards alone, the lazy option, which leaves the same fade unreadable on hover in four other places; also lifting the fade of disabled controls, chips and tags, which mark a control that does nothing, not old content.

Where it applies: O46, through `agents/briefs/O46-cases.md`. Booked in `plan.md` Rulings.

## Z962 (2026-10-20, open item 181's ruling (a), the orchestrator, automode): how Add Command... writes the repository's commands file

- Chosen: the repository is the one whose command bar the form was opened from; the entry is added to its `.oculus/commands.yml` in place, the file made from its template when missing; Save approves the chain the form lists; Edit and Delete on every plain entry of the file, keys the form does not show kept, a typed entry keeping Open File only; the `saved` source, `saved.ts` and `~/.oculus/commands.json` removed.
- Not chosen: a repository picker in the form, which the bar already makes needless; Edit and Delete only on entries the form wrote, the lazy option, which needs a marker in the file.

Where it applies: O46, through `agents/briefs/O46-cases.md`. Booked in `plan.md` Rulings.

## Z963 (2026-10-20, O46's review, the orchestrator, automode): the names of the three appearance toggles

- Chosen: `rice.icons`, `rice.brackets` and `rice.monospace`, a group like `terminal`, `wallpaper` and `crt`, since a top-level `icons` collides with the top key `icons:` of `config/catalogs/icons.yml` in the merged map; the pages name the built paths.
- Not chosen: renaming the icons catalog's top key, a change to a catalog every view reads that O46 does not own; leaving the brief's names on the pages, the lazy option.

Where it applies: O46, repair round 1 (`agents/briefs/O46-round1.md`). Booked in `plan.md` Rulings.

## Z964 (2026-10-20, O46's review, the orchestrator, automode): scheduled commands and the approval of their chain

- Chosen: Schedule... on every plain entry of the repository's `.oculus/commands.yml` (where the saved commands went), not on typed entries or found commands, which never had it; the Schedule... dialog lists the chain and its Save approves it as the command form's Save does; a due run of a chain not approved stays refused, with a message naming Edit and Schedule...; `HELP.md` says so.
- Not chosen: a schedule that runs an unapproved chain, which undoes the approval rule; stating the consequence in the report alone, the lazy option.

Where it applies: O46, repair round 1 (`agents/briefs/O46-round1.md`). Booked in `plan.md` Rulings.

## Z965 (2026-10-20, O46's review over round 1, the orchestrator, automode): the chain Schedule... approves

- Chosen: the dialog's Save sends the chain it lists; the schedules route approves it only when it equals the chain it resolves from `commands.yml` at the save, refuses `entry-changed` otherwise so the dialog lists the new chain, and writes the approval after the schedules file is committed, so a refused save approves nothing.
- Not chosen: approving the server's chain whatever the dialog listed, which lets a pull between the draw and the press approve lines the reader never saw; stating the window in the report alone, the lazy option.

Where it applies: O46, fixed at landing. Booked in `plan.md` Rulings.

## Z966 (2026-10-20, O46's review over round 1, the orchestrator, automode): the tests no guarded entry asked for

- Chosen: `tests/views/shared/forms/entry-card.test.ts` removed, since the order of a card's fields guards nothing of cost and the split is proved by reading and the look; `approval.test.ts` and `schedule-dialog.test.ts` booked as a new guarded entry G117 (a scheduled command runs only a chain approved as listed); O46's other new test files named under the entries their units fall under, or removed, at landing.
- Not chosen: keeping every new test under entries written to fit them; leaving tests that no entry names, the lazy option.

Where it applies: O46, at landing. Booked in `plan.md` Rulings.

## Z967 (2026-10-21, O39's /spec, the brief check's finding on the new repository's instructions, the orchestrator, automode): the rules file of the new repository

- Chosen: part A's builder writes `tools/oculus/CLAUDE.md` with an `AGENTS.md` symlink beside it, holding the hub rules that bind work on oculus (git, reports and claims, the working rules for code, the plan rules, the writing rules) and no research rule; the new repository's `.claude/settings.local.json` and the copy of the oculus memories into the memory folder of sessions started in `~/workspace/oculus` are made in part C on Axel's yes, since they live outside the repository and decide what a session may do.
- Not chosen: the permission file and the memory copy written by the builder in part A; keeping every oculus session started from the hub folder so the hub's `CLAUDE.md` and memory load, the lazy option.

Where it applies: O39, part A item 4 and part C items 15 and 16. Booked in `plan.md` Rulings.

## Z968 (2026-10-21, O39 part A's build, the builder's stop on a red G25 check, the orchestrator, automode): how the layers overview is drawn

- Chosen: the overview `docs/diagrams/layers.svg` is drawn by `drawnApart()` of `utils/diagrams/drawing/apart.mjs` with `rankdir=LR`, as the channels diagram is, so no two arrows run along each other by construction; DESIGN.md's overview figure changes from the curved top-to-bottom layout to the orthogonal left-to-right tracks of `channels.svg`.
- Not chosen: a construction of its own for the overview, a design nothing names; a Graphviz `mclimit` value that passes this tree and may fail the next import, the lazy option.

Where it applies: O39, part A item 5. Booked in `plan.md` Rulings.

## Z969 (2026-10-21, O39 part A's review, a point declined, the orchestrator, automode): a workspace file that changes a VS Code row's group

- Chosen: the code theme choice keeps each VS Code code theme under its shipped row's `group`, while the UI theme list draws the workspace file's row, since ruling VS Code list in config reads the code themes from oculus's shipped rows and never from the list a workspace file makes; the brief's sentence that the two lists cannot disagree holds for the shipped config.
- Not chosen: the code list following a workspace file's group, which reverses that ruling for groups.
- Withdrawn (2026-10-21): raised to Axel as open item 188 at his question.

Where it applies: O39, part A item 5. Booked in `plan.md` Rulings.

## Z970 (2026-10-21, O39 part A's review over round 1, Finding 5, the orchestrator, automode): the page's start theme for an app theme not drawn

- Chosen: the round's change is kept: in the desktop window, an app's theme that is pending, offered by no acting app, or whose file does not load is drawn in the start theme (`app_theme`), the same theme the host fills the window with, where the base drew the first theme or the class `app-theme` with no sheet; the reach of open item 186's ruling includes `themes.ts:79`, `findings.yml:59` and the `app_theme` help.
- Not chosen: taking the change back out at landing, which leaves the page and the host on two themes while an app theme loads.

Where it applies: O39, part A item 5 and round item 1. Booked in `plan.md` Rulings.

## Z971 (2026-10-21, O39 part A's landing, the guarded entries the builder's report proposed, the orchestrator, automode): the entries the new theme tests stand under

- Chosen: two new entries, G118 (a page and a desktop window start on one theme from the first paint; an app's theme the `theme` or `app_theme` option names is drawn from the file the first load carries, and the host fills the window from the same file, read through its own server or fetched from an oculus it did not start; a theme that cannot be drawn is passed over to the start theme by both) and G119 (Theme and Code theme are two lists that never read each other; each theme is drawn under its row's group with its row's words; every theme Shiki bundles has a shipped row but a duplicate of a VS Code theme; Cmd-K's `:theme` follows the Settings order). The new tests of the workspace folder projects, the undo of their manifests, the code theme list findings and the closed app themes are named under G32, G9, G13 and G77.
- Not chosen: leaving the tests under no entry, which the guarded page does not allow, and folding the window colours into G47, which guards the window's safety and not its colours.

Where it applies: O39, part A. Booked in `plan.md` Rulings.

## Z972 (2026-10-22, O57's review, Behaviour B1, the orchestrator, automode): how the files that open a chat's index are headed

- Chosen: the venue catalogue and the pillars registry that open the index are headed by their absolute path (`# <primary folder>/.oculus/data/research/venues.yml (venue catalogue)`), so a project chat of a project in another hub, told that hub's folder as `{0}`, reads the primary's file and not its own hub's.
- Not chosen: one clause of the instruction saying the head files are the primary's, which still leaves a relative path the chat resolves against `{0}`; leaving the brief's heading as dictated, the lazy option.

Where it applies: O57, repair round 1 item 5. Booked in `plan.md` Rulings.

## Z973 (2026-10-24, O55's /spec, the Archival band, the orchestrator, automode): how the Archival band reads the rows of `categories:`

- Chosen: a row of `categories:` may carry `archival: true`, shipped on `dead-ends` alone. The Pillars view's Archival band holds the projects in such rows, grouped by stage in the order of the `dead` numbers of `stages`; `realProjects` (the venue counts, the Orphans card, the pillar lines) is every project in no such row. Ruling 303 has the band read the rows of `categories:`, and the flag follows `record: true` and `rail: true`.
- Not chosen: band membership inferred from the rows whose `stages:` block names only dead stages, which drops a hub row naming a dead stage among others out of the band without a word; the band naming the row `dead-ends` by key, which breaks when a hub renames or removes it.

Where it applies: O55. Booked in `plan.md` Rulings.

## Z974 (2026-10-24, O55's /spec, the brief check's finding on cases and entries, the orchestrator, automode): the guarded entry O55's tests stand under

- Chosen: a new entry G124, "A project is on every board whose keys it meets and in the category of the first row of `categories:` that holds it; its role is the first row of `roles:` whose field holds `self`, and Mine only keeps what names `self` or names no one; a project no board takes, a manifest naming no lead and a terminal project on a chip lane are findings", added to `agents/guarded.md` at O55's landing; the config findings under G116, the manifest parse under G32, the reload under G29. A project hidden from every board, or shown on the wrong one, is work the user does not see.
- Not chosen: no entry, which leaves the board rule with no test; one entry per board key, which splits one guarantee into several.

Where it applies: O55. Booked in `plan.md` Rulings.

## Z975 (2026-10-24, O55's refutation, decisions 11 and 12 on Archive and on boards naming no `role:`, the orchestrator, automode): where New project is offered, and whom it names

- Chosen: a board offers New project only when its own rule, held with `boardTakes`, takes the project the write makes, so with the shipped config Archive draws none; on a board naming no `role:` (Personal, Software) the write names the user in the field of the first row of `roles:` that has one, as Lit Watch's New project does; a change made while the reload's workspace is presumed is written when the answer confirms that workspace. The button then always makes a project that appears on the board where it was pressed, and no new project starts with a no-lead finding.
- Not chosen: New project kept on Archive with the project landing on Projects, the lazy option, since the button would make something the board does not show; a terminal stage written from Archive, which makes a new project that is already done; Personal and Software projects written without a lead, which gives each one an Audit finding the user did not cause.

Where it applies: O55. Booked in `plan.md` Rulings.

## Z995 (2026-10-25, O70's look at landing, the orchestrator, automode): how wide the career banner's track record is

- Chosen: the track record's section spans two columns of the banner's grid wherever the grid has two or more, and its table's headings and cells wrap between words and never inside one. At a pane wide enough for five columns but not six the track record stands under the other four, two columns wide; from about 1520 px the five sections stand in one band.
- Not chosen: a table one column wide whose words break inside them ("SUPERVI SOR", "FUNDING OBTAINE D"), and a table one column wide that scrolls sideways and hides Publications and Other outputs. Both were the lazy options: each keeps case 11's one band of five at 1400 px by drawing a table that cannot be read.

Where it applies: O70. Booked in `plan.md` Rulings.

## Z996 (2026-10-25, O75's /spec, the orchestrator, automode): the list each group button of a project board's bar opens

- Chosen: a bits-ui Popover holding a bits-ui Command, both of the bits-ui oculus already pins: a search field over the values, the arrows moving between them, a press or Enter toggling a value with the list left open.
- Not chosen: a text field written by hand above oculus's menu list inside the dropdown menu, its keys taken back from the menu's own. Neither was the lazy option.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z997 (2026-10-25, O75's /spec, the orchestrator, automode): the names of a board's list columns in `boards:`

- Chosen: the cells `title, stage, venue, lane, next, with, domain, pillar, funding`, the old `status`, `focus` and `authors` gone; every board's default columns are Project (or Paper, Software), Stage, Venue, Lane, Next and With, and Domain, Pillar and Funding stay choosable in the column menu.
- Not chosen: the old names kept with new drawings, the lazy option, since `status` would draw the stage, `focus` the lane and `authors` the With line.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z998 (2026-10-25, O76's /spec, the orchestrator, automode): the words of the Orphans card's tag

- Chosen: `pillars.untagged` reads "<n> on no line", true of every orphan, one with a `pillars:` naming no line of the file included.
- Not chosen: the tag removed. Keeping "<n> untagged" was the lazy option.

Where it applies: O76. Booked in `plan.md` Rulings.

## Z999 (2026-10-25, O76's /spec, the orchestrator, automode): the provisional line's note

- Chosen: the sentence "Its promotion trigger is in its entry of the pillars file." dropped, since the pillars schema has no trigger field and oculus cannot know where a hub writes one.
- Not chosen: "Its promotion trigger is written in the pillars file.", true of this hub only. Keeping the sentence was the lazy option.

Where it applies: O76. Booked in `plan.md` Rulings.

## Z1000 (2026-10-25, O76's /spec, the orchestrator, automode): the tip on a pillar card's counts

- Chosen: the counts row wrapped in oculus's Tooltip with `focusable`, so the tip shows on the pointer's rest and on keyboard focus.
- Not chosen: the browser's `title`, which never shows for the keyboard, the lazy option.

Where it applies: O76. Booked in `plan.md` Rulings.

## Z1001 (2026-10-25, O75's /spec, the orchestrator, automode): line 2 of a project board's bar at a narrow width

- Chosen: the slices that do not fit fold, last in, first out, into a "+<n>" button at the line's end that opens a list of them headed by category, so the bar stays two lines as ruled.
- Not chosen: line 2 wrapping to a third line, the lazy option, against the ruled "at most two lines".

Where it applies: O75. Booked in `plan.md` Rulings.

## Z1002 (2026-10-25, O75's /spec, the orchestrator, automode): a picked value that no button shows

- Chosen: a facet with a picked value always has its button, its list holding the value at 0 when no project holds it, and a role value applied only while the bar offers the Role group.
- Not chosen: a line of in-force chips kept for such values. Leaving a value hidden while it narrows the board was the lazy option.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z1003 (2026-10-25, O75's /spec, the orchestrator, automode): the badge and the mark when Situation or Venue fold into More

- Chosen: More carries the red blocked badge and the amber venue mark of the facets it holds.
- Not chosen: leaving them hidden inside More, the lazy option.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z1004 (2026-10-25, O75's /spec, the orchestrator, automode): the headings of a board drawn as one grid

- Chosen: a board whose row says `cards: grid` draws its cards and its list as one section, with no heading and no folding.
- Not chosen: headings forced onto a grid board. Neither was the lazy option.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z1005 (2026-10-25, O75's /spec, the orchestrator, automode): the deadline toggle on a board with no dated project

- Chosen: it reads "deadline 0" and stays pressable.
- Not chosen: hiding it at 0. Neither was the lazy option.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z1006 (2026-10-25, O75's /spec, the orchestrator, automode): the header row of each section's table in the list view

- Chosen: each section's table draws its own header row, not sticky, under the sticky section heading.
- Not chosen: one header row above the first section. Neither was the lazy option.

Where it applies: O75. Booked in `plan.md` Rulings.

## Z1007 (2026-10-25, O77's review, the orchestrator, automode): the two duplication copies and the six comment-width lines red on main

- Chosen: O77's repair round 1 ends them, its paths widened by those files (`Collection.svelte`, `Projects.svelte`, `Data.svelte`, `Venues.svelte`, two new partials, and six comments rewrapped), an internal effect only.
- Not chosen: a later step for them, the lazy option.

Where it applies: O77. Booked in `plan.md` Rulings.

## Z1008 (2026-10-25, O77's landing, the orchestrator, automode): the gap under the outcome line of a collection view

Z1007 called its change internal only. One effect is visible: the partial `views/shared/writes/SaidBody.svelte` that the collection view and the project boards now share draws the outcome line with an 8 px gap under it, the project boards' gap, where the collection view had 6 px (refutation over round 1, Spec R2).

- Chosen: 8 px on both, so the line sits the same on every board that draws it.
- Not chosen: a gap prop on the partial to keep 6 px on the collection view, which keeps two looks for one line; the lazy option is leaving the change unsaid.

Where it applies: O77. Booked in `plan.md` Rulings.

## Z1009 (2026-10-25, O78's /spec, open item 405, the orchestrator, automode): the form and names of the collection flags of ruling 386

Ruling 386 (a) puts on each entry of `collections:` the oculus features that read it, "the same form as flags on vocabulary words", and names no flag. Today the features pick a collection by key: the Focus band's positions and teaching columns (`state/boards/focus/focus-lanes.ts:207-214`), the Awaiting box (`state/boards/focus.ts:538`, `state/boards/focus/filter.ts:459-461`), the Applications rail badge and tab count (`state/workbench/rail-badges/rail-badges.svelte.ts:262`, `views/boards/collection/rail-part.ts:11`, `views/boards/collection/Collection.svelte:13`, `data/sources/config/sections/counts.ts:38`), the entry a lead's applied press writes (`state/feeds/lead-application.ts:18`), Disseminated in (`state/boards/board/stats.ts:79`), tasks (`state/forms/new-entry.ts:22`, `views/shared/forms/entry/task-card.ts:15`, `shell/keys/lists/task-hub-list.svelte.ts:41`, `shell/keys/rows/CommandRows.svelte:126,139`, `views/boards/focus/rows.ts:78`) and joint work (`state/forms/referrers.ts:19`, `data/snapshot/normalise.ts:146`, `views/boards/person/Person.svelte:172`).

- Chosen: one boolean key per feature on the entry, as a flag on a vocabulary word is: `band_positions`, `band_teaching`, `awaiting`, `open_badge`, `lead_applications`, `dissemination`, `tasks` and `joint_work`. Oculus's `sources.yml` sets `band_positions`, `awaiting`, `open_badge`, `lead_applications` and `dissemination` on applications, `band_teaching` and `dissemination` on education, `dissemination` on events, `tasks` on tasks and `joint_work` on joint-work. `lead_applications` and `tasks` name one collection per hub: a second entry carrying one is a finding and the first is used. The others may stand on several entries, whose entries are joined as every hub's are today.
- Not chosen: one list `flags: [...]` on the entry, a form no other flag of oculus's config has. The lazy option is a table in code from feature to key, which keeps the keys in code.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1010 (2026-10-25, O78's /spec, open item 406, the orchestrator, automode): the words of `registry:` (ruling 387)

Ruling 387 (a) gives a `collections:` entry a `registry:` field naming which oculus registry the file is. The code's registry kinds are `RegistryName` (`venues`, `datasets`, `pillars`, `domains`, `funding`, `people`, `organisations`, `resources`; `data/sources/registries.ts:25-34`) and the feeds `leads` and `radar` (`data/snapshot/normalise.ts:80`), and Literature is found by its key (`data/sources/collections.ts:43`, `server/edit/feeds/literature.ts:40`, `server/edit/feeds/feed-route.ts:55`). O78's step line lists statements as a registry and leaves funding out; no code reads statements as a registry (`grep -rn "'statements'" src` hits only `views/shared/explorer/tree/make/make-words.ts:62`), and funding is carried as the scheme entities (`snapshot.entities.funding`).

- Chosen: `registry:` takes `datasets`, `venues`, `pillars`, `domains`, `funding`, `people`, `organisations`, `resources`, `literature`, `leads` or `radar`, oculus's `sources.yml` setting each on today's entry of that name (`datasets` on `data`). Statements carries none and stays a collection view. An unknown word, and a word on two entries of one hub's list, is a finding, the first entry being used. An entry whose registry is `datasets`, `venues`, `pillars`, `domains`, `leads` or `radar` draws no card-list view, its own view drawing it; `funding`, `people`, `organisations`, `resources` and `literature` keep their collection views. A hub list with no entry of a registry reads that registry from oculus's entry of it, as a hub list leaving a key out does today.
- Not chosen: `registry: data`, the key's word, where the code, the record list of the data file (`datasets:`) and the entity kind say `datasets`. The lazy option is keeping the step line's list as written, statements a registry nothing reads and funding left keyed in code.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1011 (2026-10-25, O78's /spec, open item 407, the orchestrator, automode): a collection view's place, label, glyph and Make Folder a Hub line on its entry

A collection view's place in the catalogue is `COLLECTION_PLACES` by key (`state/workbench/layout/tabs/left-out.ts:19-31`), its label and glyph the text words `views.<key>` and `views.<key>_glyph` (`config/text/views/boards/collection.yml:49-70`, read by `views/boards/collection/Collection.svelte:15-17`), and its line in Make Folder a Hub a switch on the key (`views/shared/explorer/tree/make/make-words.ts:51-90`). A hub collection keyed `grants` is placed in Registries, labelled `views.grants` and given no line. The rules file asks every reader-facing string from a catalog file under `config/text/` (`agents/spec.md`, "What every package obeys"), and ruling 396 (a) keeps glyph names in text words.

- Chosen: the entry carries `group:` (a rail page's `page` or a key of `nav_groups`) and `order:` (its place in the group), and `label:`, `glyph:` and `about:`, each the dotted key of a text-catalog word (`label: views.funding`, `glyph: views.funding_glyph`, `about: files.make_collection_line_funding`), so the words stay in `config/text/` and a renamed key keeps them. Oculus's `sources.yml` names today's words; `COLLECTION_PLACES`, the key-built `views.${id}` lookups and `collectionLine` go. An entry with no `label:` is labelled by its file's own `title:`, with no `glyph:` drawn with the text word `views.collection_glyph`, with no `about:` given no line, and with no `group:` placed in Registries after the placed ones, as now. A `label:`, `glyph:` or `about:` naming no word of the catalog is a finding naming the entry, and the field reads as absent.
- Not chosen: the words written on the entry itself, which puts reader words outside `config/text/` against the rules file. The lazy option is `group:` and `order:` alone with the words left keyed by the collection's key, so a renamed key still loses its label and glyph.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1012 (2026-10-25, O78's /spec, open item 408, the orchestrator, automode): the ticker's category words

The words of `ticker_categories` (`config/defaults/behavior.yml:57`) are named in code: their headings (`views/boards/focus/rows.ts:395-404`), their nouns and sentences (`views/boards/focus/CommandCenter.svelte:72-101`) and their glyphs (`state/boards/board/ticker-lines.ts:13-21`). Ruling 396 (a) moves the glyph names of `ticker-lines.ts:13-25` to text words, (b) glyphs from config words being the lazy option.

- Chosen: `ticker_categories` becomes a keyed map in `config/catalogs/vocab.yml`, in drawing order, each word `{ label, glyph, noun, overdue_noun }`, each value the dotted key of a text-catalog word (`overdue_noun` optional, `noun` used when it is absent), and the flag `manifests: true` on the word the project manifests' deadlines carry. Oculus's words are today's: paper (`manifests: true`), funding, event, teaching, position, collab, task, conference, naming today's headings and nouns, and the category glyphs as new text words `focus.command.glyph_<word>` beside them, which carries ruling 396 (a) for the category entries of `GLYPHS`; overdue, followup and subtask stay for O80. paper, funding and conference get the nouns `word_paper` (paper), `word_funding` (funding) and `word_conference` (conference call), where today an entry line in those categories falls back to "joint work"; oculus's own configuration sends no entry line there, so no line changes. The key under `focus:` in `behavior.yml` is removed. A line's due and overdue sentences are chosen by its source, oculus's own kinds: a manifest's deadline, a funding scheme, a venue's call (with its month form), and a lead or an entry, whose sentences are the generic ones with its category's noun, so position reads "position deadline in 3d" through its noun and `position_deadline` goes. A field naming no word of the catalog is a finding naming the file and the word, and the field reads as absent (the heading `focus.command.kind_other`, no glyph). Every line reads as it does today.
- Not chosen: the words and glyph names written on the vocab word, which is option (b) of ruling 396 and puts reader words outside `config/text/`. The lazy option is leaving the switches.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1013 (2026-10-25, O78's /spec, open item 409, the orchestrator, automode): the events the reader only attended

Disseminated in leaves out an events entry whose `role` is `attend` (`state/boards/board/stats.ts:97`), naming a key and a word of the hub's events schema in code.

- Chosen: a `dissemination_skip:` condition on the entry, in the shape of a `When` (`data/model/model-collections.ts:120-124`: each key a field, a value or a list of values), an entry it matches not counted; oculus's events entry carries `{ role: attend }`.
- Not chosen: a flag on a schema option, which is a plain word. The lazy option is leaving the test in code.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1014 (2026-10-26, O78's /spec, open item 410, the orchestrator, automode): where a collection's ticker lines come from

`ticker_sources` (`config/defaults/behavior.yml:59-69`) names a source per row by `collection`, and `state/boards/ticker.ts:93-111` compares the rows with the words `projects`, `funding`, `leads` and `venues` written in code to find the scheme, lead and venue-call loops. A hub that keys funding `grants` gets no scheme lines, and one that keys tasks `todo` no task lines. No hub or workspace file sets `ticker_sources` (`grep -rln ticker_sources` over the hubs' and workspaces' `.oculus/` folders: none).

- Chosen: a `collections:` entry carries `ticker: { category: <word of ticker_categories>, undated: true }` (`undated` optional), and `ticker_sources` and its option go. The scheme, lead and venue-call loops take their category from the `ticker:` of the entry whose `registry:` is `funding`, `leads` and `venues`, and an entry collection's lines from its own `ticker:`, in each hub by its own list; the manifests' deadlines carry the word flagged `manifests: true` (Z1012). Oculus's entries carry today's rows: funding `funding`, events `event`, education `teaching`, tasks `task` with `undated: true`, applications `position`, joint-work `collab`, leads `position`, venues `conference`. A `category:` naming no word of `ticker_categories` is a finding naming the entry, and the entry gives no lines. `chat_context` stays a list of keys, which a hub sets in its own `config.yml` as today, since it compares keys with keys and names no word in code.
- Not chosen: `ticker_sources` rows naming a `registry:` beside `collection:`, which keeps two lists of one collection's settings and a merge key that a registry row lacks. The lazy option is the rows left as they are with the four words in code.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1015 (2026-10-26, O78's /spec, open item 411, the guarded entries of O78's tests, the orchestrator, automode): which entries O78's tests stand under

The rules file allows a test only as the test of one entry of `agents/guarded.md` (`agents/spec.md`, "What every package obeys"); O78's brief made six cases tests without naming an entry.

- Chosen: the findings of a `collections:` entry (cases 5, 6, 7 and the text-key and category findings) are rows of a new describe 'the fields of a collections entry' in `tests/data/sources/collections.test.ts`, under G32 (the collections parser); registries by `registry:` change the rows of `tests/data/sources/registries.test.ts` (G32); Make Folder a Hub's written list (case 11) changes 'makes a hub of two collections' in `tests/routes/hubs/make.test.ts` (G9); joint work by flag changes the rows of `tests/state/forms/referrers.test.ts` (G32, the referrer joins); the collection a flag or a registry names in each hub (cases 2 and 3) is a new entry G131, "a feature reads the collection its flag or its `registry:` names, in each hub by that hub's own list, never by a key written in code", Code `src/lib/data/helpers/hub-names.ts` (the helpers of O78's item 4) and `src/lib/state/client/selectors.svelte.ts`, Test `tests/data/helpers/hub-names.test.ts`, every row of describe 'the collection a flag or a registry names', added to `agents/guarded.md` at landing.
- Not chosen: no test of cases 2 and 3, which leaves the step's main rule with a run only. The lazy option is that one.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1016 (2026-10-26, O78's /spec, open item 412, collection views across hubs, the orchestrator, automode): a key that is a view id, and one key in two hubs

A collection's view id is its key (`views/boards/collection/Collection.svelte:15`), and `venues`, `data`, `pillars`, `domains`, `leads` and `radar` are also the ids of oculus's own views (`Venues.svelte:5`, `Data.svelte:5`, `Pillars.svelte:5`, `Domains.svelte:5`, `Leads.svelte:5`, `Radar.svelte:6`). Today a registry key gets no card-list view by key; once a registry is found by `registry:`, a hub entry keyed `venues` with no `registry:` would get a card-list view under an id oculus's Venues view holds.

- Chosen: a plain collection whose key is the id of one of oculus's own views is a finding naming the entry and gets no card-list view; its entries are still read. A collection view is registered once per key and joins that key's entries of every hub as today, its `group:`, `order:`, `label:` and `glyph:` from the first hub in the workspace's order (the primary first) whose entry has that key; a feature's flag or registry is read per hub, so a key that is the funding registry in hub A and a plain collection in hub B is read by the funding features in A only.
- Not chosen: a card-list view under a changed id, which gives one view two ids to keep apart. The lazy option is leaving the collision to whichever registers last.

Where it applies: O78. Booked in `plan.md` Rulings.

## Z1017 (2026-10-26, O78's build, open item 413, the options description of `ticker:` and `dissemination_skip:`, raised by O78's builder, the orchestrator, automode): how the settings catalogue describes the two map fields of a collections entry

The options catalogue checks a field with no `control:` and no `fields:` as a text (`data/sources/config/catalog/schemas/options.ts:288-291`), so `config/options/sources.yml` describing `ticker:` and `dissemination_skip:` by a help line alone makes the schema refuse both on oculus's own `config/defaults/sources.yml` and on the `.oculus/config.yml` Make Folder a Hub writes (9 problems, `tests/checks/config/config-folder.test.ts`, 3 tests failed in the builder's final run). The catalogue already has a key/value field family, fields `key` and `value`, the form of a board's `match:` (`config/options/layout.yml`, `match:`), which is the shape of a `When` (`data/model/model-collections.ts:120-124`) that Z1013 gave `dissemination_skip:`; it has a single record for a family with no `key` field only on its own-reader files (`schemas/options.ts:44-46`, `OWN_READER`).

- Chosen: (a) `dissemination_skip:` is described as a key/value field family, `key` the entry field and `value` a text or a list of texts, as `match:` is; `ticker:` is described as a field family with no `key` field marked `holds: record`, a single record of its fields (`category` a choice from the words of `ticker_categories`, `undated` a toggle), the word beside `holds: lists` in the options vocabulary, which the options reader, the schema, the value rule and the Settings editors (`state/system/config/editors/fields.ts`, `draft.ts`, `rows.ts`) read. Settings then edits both fields and the schema checks them.
- Not chosen: (b) a new control `record` for both fields, which leaves the key/value family form unused for a field already in its shape and puts a family under the controls; (c) flattening the fields into `ticker_category`, `ticker_undated` and a text, which reverses Z1013 and Z1014. The lazy option is (d) a `map` control taking any map unchecked and drawn read-only.

Where it applies: O78, its repair round 1. Booked in `plan.md` Rulings.

## Z1018 (2026-10-26, O78's review, open item 414, the rail page of a collection view whose entry names no group, raised by the orchestrator's read of O78's diff, the orchestrator, automode): how a collection view with no `group:` finds its place

O78's `src/lib/views/boards/collection/registration.ts:14-15` places a collection view whose `collections:` entry names no `group:` in the group `'registries'`, from order 100: a word of `config/defaults/layout.yml` (the rail page key `registries`, `layout.yml:17`) written in the code, against the rule that no config word and no hub key is written in code, and an order number with no source. A hub that renames or drops that rail page gets its unplaced collection views in a group that no longer exists.

- Chosen: (a) a rail entry of `layout.yml` carries the flag `unplaced_collections: true` (set on the Registries entry), described in `config/options/layout.yml`; a collection view whose entry names no `group:` is placed in the group of the first rail entry carrying the flag, after the highest `order:` of that group's placed views; no entry carrying it, or two, is a finding, and with none the view is placed in no group and is reached from the view catalogue's ungrouped views. Settings edits the flag as it edits the rail's other fields.
- Not chosen: (b) `group:` required on every `collections:` entry, a missing one a finding, which changes case 8 of the brief and makes every hub name a group for each entry it lists; (c) the group taken from the rail entry whose `page:` is the one the Venues view's arrangement holds, which gives a meaning to where a view is pinned. The lazy option is (d) the word left in code with a comment.

Where it applies: O78, its repair round 1. Booked in `plan.md` Rulings.

## Z1019 (2026-10-26, O80's /spec, open item 417, where the Focus sections list lives, the orchestrator, automode): ruling 402's `focus: sections:` and the `focus:` map oculus already has

Ruling 402 (a) puts a `focus: sections:` list in `layout.yml`. `config/defaults/behavior.yml:38` already holds a top-level `focus:` map (the Focus horizons, `refresh_stale_days`, `applications_open`), and oculus's config files are merged into one map where a top-level key in two files is a finding and the later file wins (`src/lib/data/sources/config/merge/merge.ts:120-124`), so a `focus:` key in `layout.yml` would be a finding on oculus's own config and would replace one of the two maps.

- Chosen: (a) `sections:` is a key of the existing `focus:` map in `config/defaults/behavior.yml`, so the path is `focus: sections:` as ruled, described in `config/options/behavior.yml` beside the map's other keys.
- Not chosen: (b) a top-level `focus_sections:` in `layout.yml`, which keeps the file the ruling names and changes the key it names; (c) the whole `focus:` map moved from `behavior.yml` to `layout.yml`, which moves keys no ruling asks to move. The lazy option is (d) the order kept in `Focus.svelte`.

Where it applies: O80. Booked in `plan.md` Rulings.

## Z1020 (2026-10-26, O80's /spec, open item 418, the name and shape of a Focus lane's move, the orchestrator, automode): ruling 391 leaves the name open

Ruling 391 (a) has a Focus lane row name what a move onto it writes, replacing "the lane's first stage or chip" (`src/lib/state/boards/focus.ts:316-318`, `:371`, `:376`), and leaves the key's name open (`move_writes:` proposed).

- Chosen: (a) a `focus_lanes` row carries `move_writes:`, a map with one field: `stage: <word of stages>` for a lane with `stages`, `chip: <word of chips>` for a lane with `chips`; the move writes that word under the rules it follows today (a stage the lane holds is kept, the chips of the other chip lanes are taken off). A lane without `move_writes:` takes no move, a `move_writes:` naming a word the lane does not hold, or naming both fields, is a finding. Oculus's rows get the word each lane writes today (run `exploring`, push `in-prep`, revise `revision`, review `submitted`, blocked chip `blocked`, backburner chip `parked`, scope `scoping`, derisk `de-risking`, build `building`, idea `nascent`).
- Not chosen: (b) `move_writes: <word>` alone, read as a stage or a chip by the lane's other key, which gives one value two meanings; (c) a key named `writes:`, shorter but less plain about when it applies. The lazy option is (d) the first word kept.

Where it applies: O80. Booked in `plan.md` Rulings.

## Z1021 (2026-10-26, O80's /spec, open item 419, `lead_declined` on two words of oculus's own vocabulary, the orchestrator, automode): ruling 393 makes `lead_declined` single-use

Ruling 393 (a) makes each single-use flag carried by two words a config finding. Oculus's own `config/catalogs/vocab.yml:163,166` gives `lead_declined: true` to `declined` and to `dismissed`, so the ruling as written makes oculus's shipped config a finding. `lead_declined` is read twice: `declinedWord` (`src/lib/data/accounts/leads.ts:41-44`), the word the decline control writes, and `isLeadDeclined` (`:51-54`), the leads the Leads view hides until asked. The hub holds no lead with status `dismissed` (`grep -c dismissed` over `.oculus/data/academic/leads.yml`: 0).

- Chosen: (a) `dismissed` keeps `lead_closed: true` and loses `lead_declined`; a dismissed lead is closed and listed as done, and no longer held back with the declined ones.
- Not chosen: (b) `lead_declined` kept on many words for the hiding, with a new single-use flag for the word the control writes, which replaces the flag ruling 393 names (a reversal, the user's); (c) `dismissed` removed from the vocabulary, which turns any hub's dismissed lead into a finding. The lazy option is (d) the finding left on oculus's own config.

Where it applies: O80. Booked in `plan.md` Rulings.

## Z1022 (2026-10-26, O80's /spec, open item 420, the words of a project board registered from `boards:`, the orchestrator, automode): a board's label and glyph

Ruling 388 (a) registers the board views from `layout.yml` `boards:` in its order. Each board's tab words and glyph are looked up today by keys built from its id (`views.${id}`, `views.${id}_glyph`, `src/lib/views/boards/projects/Projects.svelte:11-12`), so a board added in `boards:` draws a raw key.

- Chosen: (a) a `boards:` entry carries `label:` and `glyph:`, each the dotted key of a text-catalog word, as a `collections:` entry does under Z1011; oculus's six boards name today's words (`views.projects`, `views.projects_glyph` and so on); a board naming none, or a key the catalog lacks, is a finding and is drawn with its key and the glyph `paper`.
- Not chosen: (b) the words written on the entry, which leaves them untranslated (ruling 396 (a) keeps reader words in text words); (c) the key-built lookup kept. The lazy option is (c).

Where it applies: O80. Booked in `plan.md` Rulings.

## Z1023 (2026-10-26, O80's /spec, open item 421, what the Idea cluster does beyond its layout, the orchestrator, automode): the cluster rows of ruling 389 and the two behaviours tied to the cluster `idea`

Ruling 389 (a) gives a `focus_clusters:` row a key, label, glyph, muted and layout (`columns` or `full_width`). Two more behaviours hang on the word `idea` in code: a lane of the Idea cluster is sorted by title, every other lane by deadline then title (`src/lib/state/boards/focus.ts:303`), and the awaiting-a-response box counts only the projects on lanes of the three clusters of `CLUSTERS` (`:483-510`).

- Chosen: (a) a cluster row also carries `sort: title` (a row without it sorts by deadline, then title) and `awaiting: true` (the awaiting box counts the projects on its lanes, as a `collections:` entry's `awaiting:` flag counts its entries); oculus's rows: `now`, `parked`, `incubate` with `awaiting: true`, `idea` with `sort: title` and `layout: full_width`. A lane naming a cluster no row has is a finding.
- Not chosen: (b) both behaviours tied to `layout: full_width`, which gives a layout word a meaning beyond layout; (c) the title sort dropped and every cluster counted, which changes the board. The lazy option is (d) `IDEA` kept in code for the two behaviours.

Where it applies: O80. Booked in `plan.md` Rulings.

## Z1024 (2026-10-26, O80's /spec, open item 422, the view group of the project boards, the orchestrator, automode): the rail page key `projects` written in code

The project boards are registered in the group `'projects'` (`src/lib/views/boards/projects/Projects.svelte:13`) and the career panel opens a board in the group `BOARD_GROUP = 'projects'` (`src/lib/views/boards/focus/career/CareerPanel.svelte:85`): the rail page key of `config/defaults/layout.yml:10` written in code, which ruling 388 (a) and the rule that no config word is written in code end, as Z1018 ended `'registries'` for collection views.

- Chosen: (a) a rail entry carries `project_boards: true` (set on the Projects entry), described in `config/options/layout.yml`; the boards are registered in that entry's group in the order of `boards:`, and the career panel reads the same group; no entry carrying it, or two, is a finding (`unplacedGroup`'s findings in `src/lib/data/sources/config/rail.ts` are the pattern), and with none the boards are in no group.
- Not chosen: (b) a `group:` on each `boards:` entry, which lets one board stray from the others with nothing gained; (c) the group taken from the arrangement that pins the `projects` view. The lazy option is (d) the word left in code.

Where it applies: O80. Booked in `plan.md` Rulings.

## Z1025 (2026-10-26, O80's first run of the cases, open item 424, a board keyed as a module view id, the orchestrator, automode): where the finding is made

Case 17 of O80's brief asks for a finding when a `boards:` key equals a view id a module registers (`focus`). The builder handed it back (`agents/reviews/O80-report.md`, "The case handed back: case 17"): the module view ids exist only in `src/routes/views.ts:58` (`import.meta.glob`), `boardsFindings` runs on the server, and the boundary table (`tests/checks/tree/boundaries.test.ts:346-347`) lets neither data nor server import the routes or the views; the config payload (`src/lib/data/model/index.ts:267-277`) carries no `from` map, so a finding made on the page cannot name its file.

- Chosen: (b) the page makes the finding: the board-views function is given the module view ids and returns a finding for each clash, naming the board, and the board is not registered; the config payload gains the `from` map; `allFindings` takes the page's config findings as a fourth source.
- Not chosen: (c) the module view ids written into config, a second list kept in step with the modules by hand. The lazy option is (a), the board left out of the registration with no finding, which drops the finding the case asks for.

Where it applies: O80. Booked in `plan.md` Rulings and in `agents/briefs/O80-cases.md`.

## Z1026 (2026-10-26, O82's /spec, open item 429, the status word of a poll Slurm did not answer, the orchestrator, automode): the word in the HPC payload

Ruling 428 has the HPC poll tell three failures apart: ssh not connecting, Slurm not answering, any other error. The payload's `status` (`HpcStatus`, `src/lib/data/model/model-sessions.ts:619`) has `starting`, `ok`, `unreachable`, `error` and `unconfigured`, and apps read it (`docs/apps.md:421`), so the second failure needs a word of the public payload.

- Chosen: (a) a new status word `slurm_down`, added to `HpcStatus` and to `docs/apps.md:421`; `unreachable` then means ssh did not connect, `error` anything else.
- Not chosen: (b) `error` kept with a new key `cause: ssh | slurm` beside it, which an app must read two keys for. The lazy option is (c), `unreachable` kept for both with only the hint telling them apart, which leaves an app unable to tell them apart.

Where it applies: O82. Booked in `plan.md` Rulings and in `agents/briefs/O82.md`.

## Z1028 (2026-10-26, O83's /spec, open item 433, how the HPC payload says its queue is this poll's, the orchestrator, automode): the liveness of the queue in the HPC payload

Ruling 432 puts `stale` on every failed poll whose Recent or Capacity table is older than its queue, so `stale` no longer tells a poll whose `squeue` answered (queue live, Recover reading) from one whose `squeue` failed too (queue kept). The page (the counts, the pill, the badge, the live controls, the status bar) and Recover's `recover()` must tell them apart, and apps read the payload (`docs/apps.md:421`).

- Chosen: (a) A poll whose `squeue` answered publishes `lastOk` and `updated` with the same time, and every failed poll whose `squeue` did not answer publishes its own `updated`, later than `lastOk`; the queue is this poll's when the status is `ok`, or when `lastOk` equals `updated`. `docs/apps.md` says so. Pros: no new key; `lastOk` keeps its meaning, the time the cluster last answered for the queue. Cons: an app compares two strings.
- Not chosen: (b) A new key `queueLive?: true` on a poll whose `squeue` answered. Pros: explicit. Cons: a third new public key beside `stale`, carrying what `lastOk` already says. The lazy option is (c), reading `stale` as the queue being live, which ruling 432 makes false: a full failure after a partial poll would show a frozen queue as live and send Recover's command to a cluster whose Slurm does not answer.

Where it applies: O83. Booked in `plan.md` Rulings and in `agents/briefs/O83.md`.
Builds on it: O83

## Z1029 (2026-10-26, O81's /spec, open item 434, the shape of a `venue_categories` word that carries the ribbon flag, the orchestrator, automode): the rows of `venue_categories`

Ruling 399 (a) puts a flag on a `venue_categories` word that draws its Venues section's month ribbon, its name open with `ribbon` proposed, set on `conference`. Today `venue_categories` is a list of bare words (`config/catalogs/vocab.yml:272`, `[journal, conference, thesis, meeting]`), which holds no flag; the Venues view's two headings are the catalog words `venues.journals` and `venues.conferences` (`config/text/views/sources/venues.yml:8,17`), and `thesis` and `meeting` have none. The hub writes no `venue_categories` (`grep -n venue_categories ~/workspace/research-hub/.oculus/config.yml` prints nothing); its venues are 46 journals, 27 conferences, 2 theses and 1 meeting, and the theses and the meeting are drawn in no section today.

- Chosen: (a) `venue_categories` becomes a list of rows `{ key, label, ribbon? }`, the shape of `venue_tiers` beside it: `label` the words of the word's section, `ribbon: true` the flag, set on `conference`. A venue whose category no word names is drawn in an "other" section last, as a board draws its projects in no category row. Pros: one shape for the two venue lists; every word carries its heading words in the vocabulary, so a hub that adds a category gives its words with it. Cons: the shape of the key changes for a hub that writes it, which no hub does.
- Not chosen: (c) the bare word list kept, each heading read from a catalog key made from the word (`venues.category_<word>`). Cons: a word a hub adds has no heading words, and a catalog key is built from a config word in code. The lazy option is (b), the bare word list kept and a second key `venue_ribbon: [conference]` beside it: two lists kept in step by hand, and no heading words for the theses and the meeting.

Where it applies: O81. Booked in `plan.md` Rulings and in `agents/briefs/O81.md`.
Builds on it: O81

## Z1030 (2026-10-26, O81's /spec, the brief check's findings, two files outside the step's paths, the orchestrator, automode): `UNION_FIELD` and a G124 row

O81's brief check found two things the step's own requirements need outside its write list. `unionWords` (`src/lib/data/shapes/vocab-keys.ts:229-262`) tells the rows of a list apart by the field `UNION_FIELD` (`:204-212`) names, and `venue_categories`, which O81 turns into rows, is not named there, so two hubs naming one category with different words give two sections of one key. G124 (`agents/guarded.md`) covers `src/lib/state/boards/board/presets.ts`, which O81 writes for the record board, and states "A board offers New project only when its rule takes the project the write makes"; the record board offers none.

- Chosen: (a) `UNION_FIELD` names `venue_categories: 'key'`, so the union holds each category once with the first hub's row, as G127 states; and the record board's New project answer comes from G124's rule unchanged (a new project is in no record row, so the board does not take it), with one row of G124's test 'New project on a board' saying so. Pros: one section per word, as the step's line says; G124 holds with no exception. Cons: two paths widen, `vocab-keys.ts` by one line and `tests/state/boards/board/board-rules.test.ts` by one row in a describe O79 does not touch.
- Not chosen: (c) the section function deduplicating keys itself, leaving `vocabOf()` with two rows of one key for every other reader. The lazy option is (b), no change: duplicate sections in a two-hub workspace, and a record board whose New project rests on a special case G124 does not state.

Where it applies: O81. Booked in `agents/briefs/O81.md` (items 4 and 6, premises 17 and 18, the paths) and `agents/reviews/O81-brief-check.md` (Closed).
Builds on it: O81

## Z1031 (2026-10-26, O81's first run, three cases handed back before any change, the orchestrator, automode): the record take in `BoardRule`, case 28's finding, the venue form's labels

O81's builder ran every case on the unchanged tree and handed back three points (`agents/reviews/O81-report.md`). The record board's projects and its New project answer are both read from `preset.rule` by `boardTakes`, which applies `roles` only while a `self` is named, so a rule taking the role and nothing else offers New project and takes 115 projects with no `self` (cases 18 and 26). The brief's premise 13 said a `collections:` entry keyed with a module view's id is left out with a finding; `registerCollections` drops it silently (case 28). And with `venue_categories` as rows the venue form shows each row's label.

- Chosen: (a) `BoardRule` gains `record: string[] | null`, null on every `boards:` row, set by the record preset to the record rows' keys, and `boardTakes` then takes only a project in a record row on which the user holds the role, nothing with no `self`; case 28 gives the existing `findings.collections.view_id` for every module view's id, raised so that no caller's findings replace another's and with no second hand-written list of view ids; the form reads each row's label, the value staying the key.
- Not chosen: (c) a new finding word for case 28, when the existing one already says what happens; a second word field for the form, which ruling 434 did not name. The lazy option is (b): filtering after `boardItems` and hiding New project by the view's id, the exception item 6 forbids, and dropping case 28's finding.

Where it applies: O81. Booked in `agents/briefs/O81-cases.md`.
Builds on it: O81

## Z1032 (2026-10-26, O81's review, Behaviour 1, the orchestrator, automode): the `list` field each hub's vocabulary gains on the `config` channel

O81 gives each hub's vocabulary (`HubVocab`, `src/lib/data/model/model-collections.ts`) a field `list`: the hub's merged `collections:` as written and the file it was read from (`src/lib/data/index.ts:666`), which the page reads to raise case 28's finding at the entry's place (cases ruling 2). It reaches the `config` channel apps read, and `docs/apps.md:423` describes each hub's `lists` as `{ domains, venue_themes, data_themes }`, already leaving out `collections` and `words`.

- Chosen: (a) keep `list`, and give `docs/apps.md:423` the lists as they are: `{ domains, venue_themes, data_themes, collections, list, words }`, `list` being the hub's `collections:` list as written with the file it was read from; the text in the report's Doc text, applied at landing.
- Not chosen: (b) a second shape of the payload for apps with `list` taken out, a second wire shape to keep in step with the first. The lazy option is (c): landing the field with the apps guide not saying it.

Where it applies: O81. Booked in `agents/briefs/O81-round1.md` item 4.
Builds on it: O81

## Z1033 (2026-10-26, /spec O85, the orchestrator, automode): which Settings rows name the hub they write

Ruling 440 gives a hub choice to the Settings rows of a hub's words, categories and form fields, the three `docs/HELP.md:527` names. The write places every key of the hub list (`HUB_LIST`, `src/lib/data/helpers/hub-names.ts`) in the primary hub's `config.yml` (`placeOf`, `src/lib/server/edit/writes/config/config-place.ts`), and 36 of those 49 keys are read from each hub's own file: `scan`, `collections`, `chat_context`, `new_project_dir`, `memories_dir`, `wallpaper_dir`, the 22 keys of `vocab.yml`, `manifest_fields` and the seven `audit.*` keys (`readHub` per hub in `src/lib/server/root/watch/build.ts`, the audit over each hub's merged config at `src/lib/server/root/watch/portfolio/portfolio.ts:632`, `hubPictures` in `src/lib/server/content/images.ts:391`, the chat index per hub in `src/lib/server/machine/pty/start/context.ts:3`, `createIdea` under the chosen hub's config at `src/lib/server/edit/writes.ts:674`). The other 13 are read from the primary alone: `portfolio_deck`, `linkedin_dir`, `career_file`, `bookmarks`, `schedules`, `apps_dir`, `app_settings`, `wallpaper.image`, `docs`, `counts`, `slurm.resource`, `lint.writing_skip` and `lint.writing_glyphs` (`lintSettings` over the primary's config at `src/lib/server/root/context.ts:218`, `docs` and `counts` from the `config` channel's primary config at `src/lib/state/workbench/navigation/rail.ts:44` and `rail-badges.svelte.ts:149`, `wallpaper.image` at `src/lib/server/content/wallpaper.ts:10`, `apps_dir` and `app_settings` at `src/lib/server/root/watch/apps.ts:167,349`, `slurm.resource` at `src/lib/server/machine/hpc/host.ts:89`), while `docs/data-map.md`'s "A second hub" names only three of them as not read.

- Chosen: (a) O85 covers the 36 keys, each row naming the hub it writes, the primary first and chosen; the 13 keep writing the primary with no choice; the data map's sentence names all 13.
- Not chosen: (b) the words, categories and form fields alone, the lazy option, a narrower reading of the defect 440 rules on.

Premise corrected by O85's brief check: `linkedin_dir` is read from each hub's own file (`src/lib/data/index.ts:201-206`), so the split is 37 keys read per hub and 12 read from the primary alone; the choice stands.

Where it applies: O85. Booked in `plan.md` Rulings (open item 444) and O85's line.
Builds on it: O85

## Z1034 (2026-10-26, /spec O85, the orchestrator, automode): the internal widenings O85's brief check found

O85's brief check (`agents/reviews/O85-brief-check.md`) found places the step's own line needs that the brief's paths left out: undo of a Settings record (`undo.ts` `recordLayers`), the page's list and family write (`editors/writer.ts`), its type (`shapes.ts`), the folder lists of the controls (`editors/sources.ts`), the unsaved-text guard (`write-files.ts`), the value checks under the primary's folder (`config-fit.ts`, `config-sources.ts`), and a second hub's merged values and pruned defaults, which the page cannot compute without the server-only hub layer. Each is needed for the line's "the write lands in that hub's `.oculus/config.yml`" and "shows that hub's value", and none shows the user anything the line does not name.

- Chosen: (a) under ruling 374 (a), the brief takes these paths, a GET route `src/routes/api/(docs)/hub-settings/+server.ts` read by the Settings view alone that answers a hub's slice of the server's kept parse, the guarded entries' test files (G8, G9, G28, G96), and the cases the implied inputs give (cases 18 to 31).
- Not chosen: (b) a page copy of the hub layer's merge and pruning, which needs a split of `hub-layer.ts` that O79 also changes and keeps two copies of one rule; (c) leaving undo, list rows and the guard on the primary, the lazy option, which ships a write that cannot be undone and a list row that writes the wrong hub.

Where it applies: O85. Booked in `agents/briefs/O85.md` (decisions 4, 7 and 8) and the brief check's "Closed" heading.
Builds on it: O85

## Z1035 (2026-10-26, O85's first run, the orchestrator, automode): a draft and a typed text kept by hub

O85's builder found that a Settings draft and the text typed in a box are kept by file and key alone (`src/lib/state/system/config/editors/slots.ts:90-96`, `src/lib/state/system/config/typed.ts`), so a draft made with a second hub chosen would be drawn on the primary's row and written there, against item 4 of the brief.

- Chosen: (a) a draft and a typed text made with a hub other than the primary chosen are kept under file, key and that hub's name, one for the primary under file and key alone as now; the write list gains `slots.ts`, `typed.ts`, `views/system/workbench/editors/Editor.svelte` and `settings/Control.svelte`.
- Not chosen: (b) holding the hub choice still while a draft is held, the lazy option; (c) dropping the draft on a switch, which loses the reader's work (G28).

Where it applies: O85. Booked in `agents/briefs/O85-cases.md`, ruling 2.
Builds on it: O85

## Z1036 (2026-10-26, O85's first run, the orchestrator, automode): a second hub's row says when its file is being read or does not parse

Case 16 of O85 asked a second hub's row to say its file's state "as the primary's row does", but the primary's row draws no such sentence and sends its write whatever the file's state (`Item.svelte:117-141`, `write.ts:93-114`); the sentence is on the group's line, which stays the primary's (decision 6).

- Chosen: (a) a row with a hub other than the primary chosen, whose file is being read, could not be read, is cut or does not parse, draws that file's sentence (`loading`, `unreadable`, `cut`, `unparsed`) and sends nothing; the primary's rows stay as they are.
- Not chosen: (b) the same for the primary's rows too, a change no item of the brief names; (c) saying nothing and leaving it to the server's `not_parsed`, the lazy option.

Where it applies: O85. Booked in `agents/briefs/O85-cases.md`, ruling 1.
Builds on it: O85

## Z1037 (2026-10-26, O79's repair round 1, the orchestrator, automode): the cause of a missing primary key travels in the snapshot

Item 2 of O79's round asks the card line to read the one computed cause of a file having no primary key. The card line runs in the page, so the cause travels in the snapshot's `Collection` and `FeedData` as `key_fault?`, which makes it a field of the apps payload's `collections` record, written in `docs/apps.md:410` beside `primary_key?` (as Z1032 added `list` to the `config` channel).

- Chosen: (a) `key_fault?` on the snapshot's `Collection` and `FeedData` and in the apps payload, absent when the file has a primary key, documented in the apps guide.
- Not chosen: (b) the card line pointing to the Audit finding instead of naming the cause, which item 2 rules out; (c) the cause computed again in the page from the raw schema, a second copy of the rule item 1 removes, the lazy option.

Where it applies: O79. Booked in `plan.md` Rulings, open item 457.
Builds on it: O79

## Z1038 (2026-10-26, O79's landing, the orchestrator, automode): the findings of the review over O79's repair round 1 are fixed at landing

The review over round 1 (`agents/reviews/O79-refuter.md`, "Repair round 1, refuted") is the last round's, so its findings go to no builder; each is small and inside the brief and its round.

- Chosen: (a) fixed at landing on main: a sixth cause `unread` for a `schema:` that does not read, whose refusal and card line point to the schema's finding, in `server.yml` and `collection.yml`, `KeyFault`, `noPrimaryKey` and `noPrimaryKeyLine`, asserted by a writes-collection row; the `none` cause carrying the named key when the `collections:` entry names one, its sentence then naming both steps; `primary_key?` and `key_fault?` written on the feeds row of `docs/apps.md`, as Z1037 chose; the doc comment of `placeInFile` rewrapped at 100 columns; "a list or a map" in `docs/HELP.md` and `docs/data-map.md`; the assertions over catalog constants (`draft-entry.test.ts` first row, `feeds.test.ts:202-204`) removed; `draft-entry.test.ts` and the normalise row booked under G8's Test line with `draft-entry.ts` and `normalise.ts` on its Code line; the undo refusal of a feed entry listed among the visible changes in the landing report.
- Not chosen: (b) raising each to Axel as an open item, though none needs his ruling; (c) landing with the false refusal and the undocumented feeds keys, the lazy option.

Where it applies: O79's landing.
Builds on it: O79

## Z1039 (2026-10-26, /spec O86, the orchestrator, automode): the schedule key that names a task's hub

O86's line asks that "a schedule or a request runs the task of the hub it names", and names no key. A schedule's `runs` holds `task:` alone for an update task (`RUNS_KEYS` in `src/lib/data/helpers/run/schedules.ts`), and the server starts every scheduled task in the primary (`runEntry` in `src/lib/server/machine/runs/schedules/run.ts`). A board's `hub:` key in `config/options/layout.yml` already names a hub by its name.

- Chosen: (a) `hub:` in `runs` beside `task:`, the hub's name; absent is the primary; a value not text is `hub-wrong`, a name no hub holds `hub-unknown`, and such an entry does not run; the dialog writes `hub:` only for a hub other than the primary.
- Not chosen: (b) a `folder:` path for the task's hub, which ties the schedule to one machine's folder and gives `folder: hub` a second meaning; (c) every schedule left on the primary's task, the lazy option, which leaves the line unbuilt.

Where it applies: O86. Booked in `plan.md` Rulings, open item 458.
Builds on it: O86

## Z1040 (2026-10-26, /spec O86, the orchestrator, automode): each hub's last run of a task

The tray's last-run cell, the Focus board's refresh line and the "updated" notice read the feeds summary, which keeps only the latest run over the hubs (`feedsOf` in `src/lib/data/snapshot/hubs/merge.ts:241-264`). With a row per task and hub, a hub whose own run is old would show another hub's date.

- Chosen: (a) the feeds summary carries `byHub`, one row `{ hub, radar, scout, linkedin }` per hub in the hubs' order, written in `docs/apps.md`; the tray row, the refresh line and the notice read the row's hub, each named by its hub when two hubs hold the task; the Inbox row reads the machine's one `notesRun`.
- Not chosen: (b) every hub's row showing the latest over all hubs, which shows a stale hub as fresh; (c) no last run, refresh line or notice for a second hub's task, the lazy option.

Where it applies: O86. Booked in `plan.md` Rulings, open item 459.
Builds on it: O86

## Z1041 (2026-10-26, /spec O86, the orchestrator, automode): the update tasks in a workspace with no primary

Today a workspace with no primary offers no update task and refuses a press with `no-primary` (`tasksWithFile` and `startUpdateTask` in `src/lib/server/machine/runs/schedules/task.ts`), only because the task was a file of the primary. Ruling 441 offers the task of every hub that holds its file.

- Chosen: (a) with no primary, each hub's tasks are offered in the folders' order and a press runs the task in its hub; a schedule save stays refused, since `schedules.yml` is the primary's; the tray says no hub holds a task file, or that the workspace holds no hub.
- Not chosen: (b) every task refused with no primary as now, the lazy option, a narrower reading of ruling 441.

Where it applies: O86. Booked in `plan.md` Rulings, open item 460.
Builds on it: O86

## Z1042 (2026-10-26, O85's review, the orchestrator, automode): a Reset of a settings file's last key beside a comment

O85's builder added `keptAsMap` (`src/lib/server/edit/writes/config/config-reset.ts`), which no item asks for: on main a Reset of the last key of a hub's `.oculus/config.yml` that also holds a comment is refused with "is not a map of keys" and nothing is written; with it, the key comes out and the file keeps its comments and `{}`, which the next write replaces. It holds for the primary's file and for a second hub's, which O85's Reset into any hub reaches.

- Chosen: (a) kept, booked at landing as a visible change with its before and after.
- Not chosen: (b) taken out, which leaves a Reset of such a file refused for every hub; (c) kept unbooked, the lazy option.

Where it applies: O85. Booked in `agents/briefs/O85-round-1.md`, "Ruled, no change".
Builds on it: O85

## Z1043 (2026-10-26, O86's brief check, the orchestrator, automode): a schedule save naming a hub the workspace does not hold

O86's brief check found that the save route refuses every entry with a disk problem (`checkSave` in `src/lib/server/machine/runs/schedules/routes.ts:150-161`), while the brief's case 25 kept a save of `hub: nope`.

- Chosen: (a) the save is refused `hub-unknown` and writes nothing, as every disk problem is now; the dialog keeps the pair chosen and labelled with its hub, so nothing moves silently, and a save after choosing an offered pair goes through.
- Not chosen: (b) a save that keeps an unknown hub, which needs an exception in `checkSave` for one problem word; (c) the dialog moving the entry to the primary's pair, which changes a schedule without the reader choosing it.

Where it applies: O86. Booked in `agents/briefs/O86.md`, "Decisions taken in this brief" 7.
Builds on it: O86

## Z1044 (2026-10-26, /spec O84, the orchestrator, automode): how the Settings row and the Person button write `self` into the primary's local.yml

Every config write refuses `local.yml` today (`config-key.ts:122`, `config-value.ts:217`, `config-reset.ts:127`), and the one writer of a `local.yml` (`accounts/connect/rows.ts`) is not in History.

- Chosen: (a) the existing config key and reset writes open for the one key `self` of `local.yml`, landing in the primary's file as a byte-range edit checked by `checkLocal`, logged by key and value and undone in History, as the Settings write of `self` is today; every other key stays refused, apps stay closed out.
- Not chosen: (b) a new write kind outside History, like the account rows, which loses the Undo the setting has now; the lazy option.

Where it applies: O84. Booked in `agents/briefs/O84.md`, "Decisions taken in this brief" 1.
Builds on it: O84

## Z1045 (2026-10-26, /spec O84, the orchestrator, automode): a person of another hub whose key the primary also holds

`self` is a bare key resolved from the primary (`resolvedId`, `hub-names.ts:549`), so it cannot name `L:kim` while P holds kim.

- Chosen: (a) such a person is not offered by the Settings choice, and their "this is me" button is drawn disabled with a tip naming the person the key names first and their hub.
- Not chosen: (b) a stored form naming a hub (`self: L:kim`), a new user-visible shape no ruling names; (c) the button pressing anyway and marking P's kim, which marks the wrong person.

Where it applies: O84. Booked in `agents/briefs/O84.md`, "Decisions taken in this brief" 2.
Builds on it: O84

## Z1046 (2026-10-26, O84's brief check, the orchestrator, automode): the page applying a rename whose places lie in a hub's `.oculus/` folder

The Refactor Preview applies a rename through `lspEdits.plan` and `lsp-edit`, which refuse every file under a dot folder other than `.oculus/notes/` (`edits.ts:243`, `lsp-edit.ts:63`), so a rename of a hub key whose places are in `.oculus/data/`, the workspace file or `local.yml` is refused at Apply today, and O84's rename of the `self` person could not be applied.

- Chosen: (a) both accept a file in a hub's own `.oculus/` folder, still refusing a nested dot folder, `node_modules`, the `secrets` folder and `~/.oculus`, with a `local.yml` checked by `checkLocal` before it is written.
- Not chosen: (b) only `local.yml` let through, which leaves the rename of every other hub key refused; (c) no change, the lazy option, which leaves O84's rename unapplied.

Where it applies: O84. Booked in `agents/briefs/O84.md`, "What to build" 8 and "Decisions taken in this brief" 6.
Builds on it: O84

## Z1047 (2026-10-26, O89's report, the orchestrator, automode): three tree checks red on main, from earlier landings

`npx vitest run tests/checks/source/comment-width.test.ts tests/checks/tree/duplication.test.ts` on main at 7a028c25a fails three tests: 17 comment lines past the hundredth column over 15 files, `FoldHead.svelte:46` and `GroupHead.svelte:39` holding the same 9 lines, and `language.test.ts:160` and `config-cache.test.ts:269` holding the same 9 lines. No file O89 changed is among them. Each landing ran only the related tests, which do not import these files, so the checks were not run.

- Chosen: (a) the three are fixed in O89's repair round 1, the step in flight that lands next among those that draw cards and headings, with the path list widened to the named files; the fix rewraps each comment within the column, and takes each copied block into one place both read.
- Not chosen: (b) the heading pair left for O88, which leaves main red until O88 lands and O88's brief carrying a defect it was not written for; (c) no fix until Axel rules, the lazy option, which leaves main red.

Main also fails `tests/checks/diagrams/palette.test.ts` (`docs/palette.md` lists "Track record" where the palette gives the project boards), regenerated by `npm run docs:palette` in the same round; and one comment line, `tests/state/system/settings/editor-saved.test.ts:10`, that O89's base does not hold, is rewrapped at O89's landing.

Where it applies: O89 round 1, which also builds ruling 467 (a), the selection that makes each landing run these checks.
Builds on it: O89

## Z1048 (2026-10-27, /spec O88, the orchestrator, automode): the side-bar sections and tree rows that fold

Rulings 448 (a) and 461 (b) make `GroupHead` the only code for a grouping heading of a view. Besides the views those rulings name, the tree has headings that fold in the side bars and trees: the stacked sections of the Files view and the Session view (`views/shared/explorer/sections/Section.svelte`, `views/sources/files/sections/Notes.svelte`), the Changes groups of Source Control (`repositories/changes/Changes.svelte`) and of an app's source control (`repositories/apps/AppSourceGroup.svelte`), the LaTeX panel's Math Symbols groups and Structure sections (`academic/latex/Symbols.svelte`, `Structure.svelte`), the sessions list's Customizations rows (`session-list/Customizations.svelte`), and the rows of the References, Problems, commit-file and diff-file trees.

- Chosen: (a) they stay as they are. Each is a side-bar section head with its own actions and drag, or a row of a tree with its twistie, both drawn as VS Code draws them in those places, and none heads a group of a view's cards or lists. O88's brief names each with this reason.
- Not chosen: (b) they draw `GroupHead` too, which would put a card view's sticky strip into VS Code's side bars and trees and break their parity with VS Code.
- The lazy option: none; both options cost the same to write into the brief.

Where it applies: O88. Booked in `plan.md` Rulings (open item 488) and O88's line.
Builds on it: O88

## Z1049 (2026-10-27, O92's brief check, the orchestrator, automode): two comments the step makes false, outside its paths

The brief check of O92 (`agents/reviews/O92-brief-check.md`, Names) found two comments outside the step's paths that the step makes false: `src/lib/views/structure/map/Legend.svelte:4` and `:11` name `Controls.svelte` and the bar's stage chips, which the step deletes; `src/lib/state/shared/lists/lists.ts:2` names a collection's Hub chips, which the step deletes. Widening the paths to these two comments changes nothing a user sees, adds no requirement and adds no case.

- Chosen: (a) the brief's paths gain `Legend.svelte` lines 1-15 and `lists.ts` lines 1-5, and the comments name the new bar.
- Not chosen: (b) the paths stay and the two comments stay false after the step.
- The lazy option: (b).

Where it applies: O92's brief. Booked in `plan.md` Rulings (open item 499) and the state file's closed log.
Builds on it: O92


## Z1050 (2026-10-27, O95's brief check, the orchestrator, automode): two paths the step needs outside its list

The brief check of O95 (`agents/reviews/O95-brief-check.md`, Names, findings 1.1 and 1.2) found that the step's new view makes the committed `docs/palette.md` stale (it lists every registered view and `tests/checks/diagrams/palette.test.ts` checks it), and that `src/lib/state/boards/board/ticker-lines.ts:22-24` says "a venue's call opens the Venues view", which the step makes false. Neither changes what the step builds: one is a generated page, the other a comment.

- Chosen: (a) the brief's paths gain `docs/palette.md` (written by `npm run docs:palette`, added to Verify 1) and `ticker-lines.ts`, whose comment says what a venue's call now opens.
- Not chosen: (b) the paths stay; the palette check goes red and the comment stays false after the step.
- The lazy option: (b).

Where it applies: O95's brief. Booked in `plan.md` Rulings (open item 512) and the state file's closed log.
Builds on it: O95


## Z1051 (2026-10-27, O96's brief check, the orchestrator, automode): the files O96 needs outside its list

The brief check of O96 (`agents/reviews/O96-brief-check.md`, findings F1.1, F3.2 to F3.4 and F6.2) found that the step cannot be done inside its paths: sentences it makes false in `config/catalogs/vocab.yml` (lines 53, 55, 56, 90, 264), `config/options/catalogs/vocab.yml` (29, 347), `src/lib/data/shapes/catalog-files/vocab.ts` (148, 154, 162, 201, 330) and `CardLinks.svelte:24-26`; the heading's colour, which `Disclosure.svelte` cannot take; the Map's Stage group and board facets, which the Projects section reuses from `map-bar.ts`; and the No funding card, a card of the Funding view whose strip the step's line narrows. Each widening keeps a sentence true, reuses code that exists, or reaches a card the line already names; none adds a requirement.

- Chosen: (a) the brief's paths gain those lines and files, `Disclosure.svelte` an optional tone prop, `map-bar.ts` the export of `stageGroup`'s listing, and `NoFundingCard.svelte` the narrowing every card gets.
- Not chosen: (b) the paths stay; the sentences stay false, the Stage and category groups are written a second time inside `bar.ts`, the heading is drawn uncoloured, and the No funding card ignores the picks.
- The lazy option: (b).

Where it applies: O96's brief. Booked in `plan.md` Rulings (open item 514) and the state file's closed log.
Builds on it: O96


## Z1052 (2026-10-27, O95's first run, the orchestrator, automode): G124's new rows in a new test file

O95's builder found on its first run that `tests/state/boards/board/board-rules.test.ts` is 862 lines (`wc -l`), so G124's new rows would take it past the 880-line limit the size check applies to tests (`tests/checks/tree/size.test.ts`). A new file for tests the step already writes changes nothing a user sees and adds no requirement.

- Chosen: (a) the describe 'New project on a board' moves whole into a new `tests/state/boards/board/board-new-project.test.ts` with the new rows, G124's Test line naming both files.
- Not chosen: (b) the rows written into `board-rules.test.ts`, which then fails the size check.
- The lazy option: (b).

Where it applies: O95's round-0 ruling `agents/briefs/O95-cases.md`. Booked in `plan.md` Rulings (open item 515) and the state file's closed log.
Builds on it: O95


## Z1053 (2026-10-27, O98's /spec, the orchestrator, automode): O98's paths widened to the readers its change reaches

O98's brief check found readers of `hpc_host`, `slurm.resource`, the `hpc` channel and the fetch outside the step's paths (`referrers.ts`, `watch/local.ts`, `server-context.ts`, `shapes.ts`, `status.ts`, `git-remote.ts`, `watch/git.ts`, `core/git/state.ts`, `data/accounts/connect.ts`, `machine.ts`, `config-key.ts`, `state/system/config`, `workbench.yml:24`, `config/options/behavior.yml:201`, `docs/data-map.md` base lines 16 and 79-131, the recover tests and the context fixture), and folders and files near their limits (`src/lib/server/machine/hpc/` at ten items). Each is a file the step's own change makes wrong or breaks when left out; writing them adds no requirement and changes nothing a user sees beyond what the step line and rulings 500 to 510 already give.

- Chosen: (a) the brief names every such file on its paths and in its items, and names the splits the limits need (a new folder under `hpc/` for the resolver and the aggregator).
- Not chosen: (b) the paths kept as the step line drew them, which leaves the step unable to build without breaking those readers.
- The lazy option: (b).

Where it applies: `agents/briefs/O98.md` "What is on the tree", "What to build" items 1, 2, 4, 6, 13, 17, 18 and 20, and "Paths this step writes". Booked in `plan.md` Rulings (open item 516) and the state file's closed log.
Builds on it: O98


## Z1054 (2026-10-28, O97's /spec, the orchestrator, automode): the keys O97's rows need beyond rulings 511 and 517

O97's worked rows in its Step 0 need keys rulings 511 (3) and 517 (1) do not name: Recover's access check names PhysioNet, Kaggle and Synapse in code (`access.ts:20-25`, `:52-70`), WoS and Scopus are off without a key, the setup sentences are words per service (`config/text/views/sources/data.yml:93-104`), GEO's series folder is computed, Stanford picks the md5 element of a list, a checksum carries its kind, and `DOWNLOAD_SERVICES` fixes four services. Ruling 518 (2) (b) asks for cards showing set fields with an Add field menu on families whose options entry says so, and names no key.

- Chosen: (a) a Recover row's `access` address (2xx open, 401 or 403 credentialed), `auth[].required`, `auth[].help`, `{hole|series}`, `[name=value]` in a path, a field record's `kind` and `else`, a `downloads` row's `service` any key a row's `auth` names, and the catalog key `sparse: true`.
- Not chosen: (b) the services kept in code for access, the setup words and the four download services, which leaves service names in code against ruling 509.
- The lazy option: (b).

Where it applies: `agents/briefs/O97.md` "Decisions taken in this brief" 2 and 3, "What to build" items 2, 5, 8 and 9. Booked in `plan.md` Rulings (open item 527) and the state file's closed log.
Builds on it: O97


## Z1055 (2026-10-28, O98's round 1, the orchestrator, automode): which connections a failure row reads

O98's review found (B5) that the ssh poll (`clusters/connections.ts:166-176`) and the git fetch (`core/git/state.ts:154-160`) read the same `connections.failures` rows, so a git fetch to GitHub failing with `Permission denied (publickey)` shows the fix "Put the key on the cluster in Account setup", which points at the wrong service.

- Chosen: (a) a row's `for`, a list of `cluster` and `git`, both when absent; the cluster rows of the Hub text get `for: [cluster]`, the git sign-in row `for: [git]`, and a new git row for a refused key.
- Not chosen: (b) one fix sentence worded for both, which cannot name the right place to put a key for both a cluster and a git host.
- The lazy option: (b).

Where it applies: `agents/briefs/O98-round1.md` item 5, O98's Hub text. Booked in `plan.md` Rulings (open item 528) and the state file's closed log.
Builds on it: O98


## Z1056 (2026-10-28, O97's brief check, the orchestrator, automode): the row keys the tree's sources need beyond the named ones

O97's brief check found mechanisms of the present sources that no named row key can say: the browser's ask by ISSN, Copy BibTeX by a Semantic Scholar id (`bibtex.ts:53-60`), Scopus's empty result as one `error` entry (`scopus.ts:78-79`), a DOI lookup's 404 as no hit (`common.ts:211-221`), the entry fields that pick files (DANDI's `assets`, TCIA's `series`, Hugging Face's `patterns` glob), Kaggle's `owner/slug`, figshare's repeated names put under the article id, PhysioNet's `throttle`, and a Europe PMC link whose source is not `MED`.

- Chosen: (a) the keys `query.issn`, `query.id`, `none_when`, `missing: none`, `pick` with `glob`, `{hole|path}`, `clash`, `pace.field`, and `links` holes filled from the hit's fields.
- Not chosen: (b) those mechanisms kept in code per source, which leaves service code in oculus against ruling 509.
- The lazy option: (b).

Where it applies: `agents/briefs/O97.md` "What to build" items 2, 4, 5, 6 and 7, decision 6, cases 8, 24 to 26 and 28. Booked in `plan.md` Rulings (open item 530) and the state file's closed log.
Builds on it: O97


## Z1057 (2026-10-28, O97's first run, the orchestrator, automode): an answer's required part, and every match of a pattern

O97's builder found on its first run that GEO's old reader refuses a page without `<title>Index of` (`geo.ts:44`), which no row key can say, and that the UT browser writes a journal's two ISSNs in one cell (`ISSN: 1053-8119 (1095-9572)`), which the `match` operation, giving one match, cannot read as the `issn` list.

- Chosen: (a) a row's `expect`, a path or selector the answer must hold, else the answer is refused with a line naming the row; and `match` with `all: true`, every match as a list.
- Not chosen: (b) GEO's check and the ISSN split kept in code, which leaves service code in oculus against ruling 509.
- The lazy option: (b).

Where it applies: `agents/briefs/O97-cases.md`, the first run's rulings (b) and the ISSN line; O97's Hub text. Booked in `plan.md` Rulings (open item 531) and the state file's closed log.
Builds on it: O97

## Z1058 (2026-10-29, O97's round 1, the orchestrator, automode): the row keys the built rows use beyond the named ones

O97's review (Spec 1) found row keys in the reader's grammar that item 2, rulings 511 (3) and 517 (1) and the brief's decisions 2 and 6 do not name. Round 1 removed every key no row uses (`text: true`, `names`, `with_terms`, `expect`'s `path`) and listed the rest, each with the row of `tests/server/core/reader/rows.yml` that reads with it: the operations `last`, `split` and `resolve`, the field keys `value`, `each`, `map`, `pattern`, `suffix`, `all`, `host` and `markup`, the records, term, row and step keys, the hole operations, and the formats `text` and `none` (the table in `agents/reviews/O97-report.md`, "Repair round 1", item 1).

- Chosen: (a) keep them as built, each a general mechanism a source's row needs, with its line in the options catalog.
- Not chosen: (b) remove some and write those rows another way, which breaks each row that uses one and needs another mechanism in its place.
- The lazy option: none; (b) costs more and fixes nothing.

Where it applies: `src/lib/data/sources/config/settings/rows/grammar.ts`, `config/options/behavior.yml`, O97's Hub text. Booked in `plan.md` Rulings and the state file's closed log, the kind of open item 530.
Builds on it: O97

## Z1059 (2026-10-29, O101's /spec, the orchestrator, automode): the Zenodo calls written over oculus's own fetch

No library is taken for the Zenodo REST API. The one candidate on npm, `zenodo` 4.1.1 (MIT, cheminfo, released 2026-10-07), calls InvenioRDM's `/api/records` endpoints for drafts, files, publish and versions, but has no access links, which the review record's share link needs, and it brings `ml-spectra-processing` and `@zip.js/zip.js`.

- Chosen: (a) the calls written over `timedFetcher`.
- Not chosen: (b) the package, with the share link written by hand beside it.
- The lazy option: (b).

Where it applies: `src/lib/server/git/deposit/`. Booked in `plan.md` Rulings and the state file's closed log, open item 551.
Builds on it: O101

## Z1060 (2026-10-29, O101's /spec, the orchestrator, automode): the terms the review copy replaces

The step's line says the review copy replaces "the terms the project lists" and names no key.

- Chosen: (a) `code_availability.anonymize`, rows `{ term, as }`, `as` "Anonymous" when absent, replaced in file names, text contents, the title and the description; a binary file holding a term refused by name.
- Not chosen: (b) a plain list of terms each replaced by "Anonymous", which reads wrongly for an institution or a dataset.
- The lazy option: none.

Where it applies: `config/schemas/manifest-schema.yml`, the deposit's server code. Booked in `plan.md` Rulings and the state file's closed log, open item 552.
Builds on it: O101

## Z1061 (2026-10-29, O101's /spec, the orchestrator, automode): where Zenodo's address ships

Rulings 509 and 537 put service addresses in oculus's defaults beside the feature that reads them; no key names Zenodo's deposit address.

- Chosen: (a) `deposit.zenodo: https://zenodo.org/api` in `config/defaults/behavior.yml`, with its options entry.
- Not chosen: (b) a row of `recover.sources`, a list of dataset readers.
- The lazy option: none.

Where it applies: `config/defaults/behavior.yml`, `config/options/behavior.yml`. Booked in `plan.md` Rulings and the state file's closed log, open item 553.
Builds on it: O101

## Z1062 (2026-10-29, O101's /spec, the orchestrator, automode): the grant of the published record

Zenodo names a funder by id or name, and an award by id or by title and number. `funding.yml` has no award number, and its `funder` (a key of `organisations.yml`) is filled on none of its 11 entries.

- Chosen: (a) `funding.yml` gains `award`; the funder's name from its `organisations.yml` entry; the award sent when `award` is set; the Hub text adds the funders and fills `funder`, and `award` where a statement gives the number.
- Not chosen: (b) the funder read from the `meta` row labelled Funder, a free-text label.
- The lazy option: (b).

Where it applies: `funding.yml` and `organisations.yml` in the hub (Hub text), the deposit's metadata. Booked in `plan.md` Rulings and the state file's closed log, open item 554.
Builds on it: O101

## Z1063 (2026-10-29, O101's /spec, the orchestrator, automode): the creators' names

A personal creator of a Zenodo record needs a family name and a given name; `people.yml` holds one `name`.

- Chosen: (a) `people.yml` gains `family`, the given name being the rest of `name`; ORCID and affiliations from the entry; the Hub text fills `family` for the people the deposit names.
- Not chosen: (b) `name` split at its last space, wrong for a family name such as Van Hulle.
- The lazy option: (b).

Where it applies: `people.yml` in the hub (Hub text), the deposit's metadata. Booked in `plan.md` Rulings and the state file's closed log, open item 555.
Builds on it: O101

## Z1064 (2026-10-29, O102's /spec, the orchestrator, automode): the hub setting the website button reads

Ruling 542 (4) has the button write the three files and run "the CV command the hub names", and the audit build them in memory, replacing the title match of `audit.website`; no key names the website's folder or the command.

- Chosen: (a) `website: { folder, cv, kinds }`, `kinds` moved from `audit.website.kinds`, `audit.website` removed.
- Not chosen: (b) `audit.website` kept with a `cv` key, though the generation is no audit setting.
- The lazy option: none.

Where it applies: `config/defaults/behavior.yml`, `config/options/behavior.yml`, the hub's `.oculus/config.yml` (Hub text). Booked in `plan.md` Rulings and the state file's closed log, open item 557.
Builds on it: O102

## Z1065 (2026-10-29, O102's /spec, the orchestrator, automode): the supervised students' home

`data.yml`'s `students` lists 17 students (name, thesis topic, degree and year); `education.yml` holds supervision entries that name the students in `sub` text; ruling 542 (1) names no home for a student.

- Chosen: each supervised student of `data.yml`'s `students` a `people.yml` entry (its `name`, `role: student`), and the `education.yml` supervision entry of the student's year and programme listing them under `students:`, rows `{ person, topic, degree }`, the generator printing a row as `title` (the name), `location` (the topic) and `duration` (the degree); a supervision entry made where none holds the student.
- Not chosen: (b) free-text rows `{ name, topic, degree }` on the supervision entry, not chosen, since a student is a person the hub already names in `education.yml`'s `sub` lines.
- The lazy option: (b).

Where it applies: the hub's data files (Hub text), the generator of `data.yml`. Booked in `plan.md` Rulings and the state file's closed log, open item 558.
Builds on it: O102

## Z1066 (2026-10-29, O102's /spec, the orchestrator, automode): the projects' homes

None of `data.yml`'s 20 projects matches a manifest's, a funding entry's or an education entry's title (normalised title compare); four are funded research projects (FL4PHM, AI-HCC, FAIR's real-world-evidence use case, ELIXIR Belgium) and the rest are pieces of software and student projects. Ruling 543 (2) gives the manifests `role` and `min` for the projects.

- Chosen: each project of `data.yml`'s `projects` on the entry that means it: a funded research project on its `funding.yml` entry, which gains `role` and `min` beside 543 (2)'s fields, any other project on the manifest of that work, a new manifest where none is the work (`tier: personal`, `type: finished`, under `side-projects/<id>/`, for a project that is no research); `role`, `min` and `hide` on the entry.
- Not chosen: (b) every project a manifest, not chosen, since a funded project such as FL4PHM is a grant the hub keeps in `funding.yml`.
- The lazy option: none.

Where it applies: the hub's data files (Hub text), the generator of `data.yml`. Booked in `plan.md` Rulings and the state file's closed log, open item 559.
Builds on it: O102

## Z1067 (2026-10-29, O102's brief check, the orchestrator, automode): the CV's named links on the person's entry

Ruling 542 (1) puts the person facts of `data.yml`'s `personal`, its links among them, on the `self` entry of `people.yml`. `personal.links` is a map of six named links; `people.yml`'s `links` is a list of addresses (`type: tags`), filled on none of its 30 entries.

- Chosen: (a) `links` a list of rows `{ name, url }`, written back by name by the generator.
- Not chosen: (b) the plain list kept and the names guessed from each host, wrong for an address such as `mailto:`.
- The lazy option: (b).

Where it applies: `people.yml` in the hub (Hub text), the generator of `data.yml`. Booked in `plan.md` Rulings and the state file's closed log, open item 561.
Builds on it: O102

## Z1068 (2026-10-29, O102's /spec, the orchestrator, automode): the order of the entries inside a website section

The website keeps its entries in a hand-kept order inside each section (a `yaml.safe_load` read of `publications.yml`); no manifest field holds that order, and the generator must keep it.

- Chosen: (a) a field `rank` of the `publication:` record, a number, lowest first, filled once in the hub patch from today's order.
- Not chosen: (b) the order computed from `year` and the title, not chosen, since it moves entries the website places by hand.
- The lazy option: (b).

Where it applies: the hub's data files (Hub text), the generator. Booked in `plan.md` Rulings and the state file's closed log, open item 564.
Builds on it: O102

## Z1069 (2026-10-29, O102's /spec, the orchestrator, automode): the titles of the website's sections

Each section of `publications.yml` has a title ("International Journal Papers", "Other publication" and six more); the rows of `audit.website.kinds`, which become `website.kinds`, carry none.

- Chosen: (a) a field `title` on each row of `website.kinds`, filled once in the hub patch with today's titles.
- Not chosen: (b) the titles in oculus's text catalog, not chosen, since they are the hub's words for its own website.
- The lazy option: none.

Where it applies: the hub's data files (Hub text), the generator. Booked in `plan.md` Rulings and the state file's closed log, open item 565.
Builds on it: O102

## Z1070 (2026-10-29, O102's /spec, the orchestrator, automode): the shape of a publication record's links

The website's `links` is a map of a name to an address printed in key order; `people.yml`'s `links` becomes rows `{ name, url }` under 561.

- Chosen: (a) the record's `links` a list of rows `{ name, url }` in the printed order, the generator writing the map back with `Code` last.
- Not chosen: (b) the map kept as the website has it, not chosen, since the hub then holds two shapes for named links.
- The lazy option: none.

Where it applies: the hub's data files (Hub text), the generator. Booked in `plan.md` Rulings and the state file's closed log, open item 566.
Builds on it: O102

## Z1071 (2026-10-29, O102's /spec, the orchestrator, automode): the Dongho Chun paper's stage

A change staged in the website's repository moves the Dongho Chun paper to `journal` with `pub_post: '(Accepted)'` (`git diff --cached` there); its manifest says `stage: published` (`projects/archive/published/2026/dongho-ecg-clustering/project.yml:2`), the case ruling 544 settled for HCCNet-FL. `audit.stage_folders` keeps `published` under `projects/archive/published`, `projects/coauthor` and `projects/archive/phd` (`.oculus/config.yml:37`).

- Chosen: (a) the manifest set to `accepted` in the hub patch, as HCCNet-FL's is, and `accepted` added to the `published` row of `audit.stage_folders`, so an accepted paper stays in the folder it is in.
- Not chosen: (b) the manifest left at `published`, not chosen, since the generated entry then drops the `(Accepted)` the website shows.
- The lazy option: (b).

Where it applies: the hub's data files (Hub text), the generator. Booked in `plan.md` Rulings and the state file's closed log, open item 567.
Builds on it: O102

## Z1072 (2026-10-29, O102's /spec, the orchestrator, automode): the website.yml keys head.html reads

Ruling 542 (6) has `head.html` read the person's name and links from `website.yml`; its structured data also prints the given and family name, the job title, the affiliations, keywords and the subjects the person knows (`_includes/site/head.html`), which `website.yml` does not hold.

- Chosen: (a) `website.yml` gains `given_name`, `family_name`, `job_title`, `affiliations`, `keywords` and `knows_about`, filled once in the website patch from the text `head.html` holds today.
- Not chosen: (b) those values read from the generated `data.yml`, not chosen, since `data.yml` is the CV's file and these are the website's own.
- The lazy option: none.

Where it applies: the hub's data files (Hub text), the generator. Booked in `plan.md` Rulings and the state file's closed log, open item 568.
Builds on it: O102

## Z1073 (2026-10-29, O101's /spec, the orchestrator, automode): how the review copy and the published copy reach Zenodo

Zenodo keeps no folders: a record's files are flat, and its help says to upload a zip of a folder, whose structure the record page then shows (support.zenodo.org, Can I upload folders). Node writes no zip file itself and oculus has no zip dependency (`package.json`). Candidates: `fflate` 0.8.3 (MIT, one maintainer, last change 2026-07-20, no dependencies) and `yazl` 3.3.1 (MIT, last change 2024-11-23, one dependency) (`npm view`); the system `zip` is at `/usr/bin/zip` on this Mac.

- Chosen: (a) each upload one file `<repo>.zip` of the copy, written in memory with `fflate` 0.8.3.
- Not chosen: (b) the system `zip` run through oculus's program runner, not chosen, since it depends on a program a machine may lack and the runner's 20 s limit; (c) `yazl`, not chosen, older and with a dependency; (d) the files uploaded one by one, not chosen, since their folders are lost.
- The lazy option: (d).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 569.
Builds on it: O101

## Z1074 (2026-10-29, O101's /spec, the orchestrator, automode): how a term of code_availability.anonymize matches

Ruling 552 replaces each `term` by its `as`; it does not say whether a term matches without regard to case. A name written "Faes" in a comment and "faes" in a path is the same identifying term.

- Chosen: (a) a term matches without regard to case, in file names, text contents, the title and the description, and is replaced by its `as` as written.
- Not chosen: (b) a term matches only as written, not chosen, since a term in another case then reaches the reviewers.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 570.
Builds on it: O101

## Z1075 (2026-10-30, O102's first run, the orchestrator, automode): the cases the brief got wrong

O102's builder handed back seven cases (A to G) and four points (H) before any change (`agents/reviews/O102-report.md`); each was checked on the tree (`agents/briefs/O102-cases.md`, its first paragraph).

- Chosen: (a) the cases ruling `agents/briefs/O102-cases.md`: key order inside an entry not compared; the seven manifest titles set to the website's; one section per `kinds` row with `form: journal` for Dongho Chun's manifest and the catch-all row removed; profile rows carrying their own location and duration where they differ; a `shared` block in `career.yml` `profiles`; six full names in `people.yml`; one `education.yml` entry per academic year; `cv_status` on funding entries, a `sections:` map in `website.yml` and link rows `{ name, url, handle }`.
- Not chosen: (b) each record storing its key order, the seven titles left as differences, the catch-all kept, the records' values printed in the employer CVs, both emails on the `self` entry, the short names printed and a `runs:` list, not chosen.
- The lazy option: the titles left as differences (B (b)), the catch-all kept (C (b)) and the short names printed (F (b)).

Where it applies: the generator, the hub's data files, `website.yml`. Booked in `plan.md` Rulings and the state file's closed log, open item 571.
Builds on it: O102


## Z1076 (2026-10-30, O101's /spec, the orchestrator, automode): the review copy's file list

The brief check found that what ships is git's answer in the mirror (`deposit.ts:688-700`) and that no gitignore matcher exists in `src`.

- Chosen: (a) the file list made by git itself, as `restage` makes the mirror's, in a temporary folder with its own `git init`, so a project with no mirror needs no Adopt.
- Not chosen: (b) a hand-written gitignore matcher, not chosen, since negation, `**` and directory patterns then differ from what the GitHub deposit ships; (c) For review refused until Adopt, not chosen, since a project deposited only on Zenodo would need a GitHub mirror.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 572.
Builds on it: O101

## Z1077 (2026-10-30, O101's /spec, the orchestrator, automode): For review on a project that holds a DOI

Item 5 wrote `code_availability.doi` on every press, so a second press replaced the DOI.

- Chosen: (a) refused while `status: deposited`; with `status: review-anon` it makes a new version of the same record with the anonymised copy, keeping the DOI, and a share link when `review_link` is empty.
- Not chosen: (b) a new record each press, not chosen, since it breaks ruling 534's one DOI from submission to publication.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 574.
Builds on it: O101

## Z1078 (2026-10-30, O101's /spec, the orchestrator, automode): the time limit of a Zenodo upload

spec.md asks a time limit to have its config key; the whole zip is one request.

- Chosen: (a) `deposit.zenodo` gains `timeout_s`, shipped as 600, the limit of one upload; every other Zenodo call keeps the reader's limit.
- Not chosen: (b) the reader's limit for every call, not chosen, since an upload of a large `code/` is held to the limit of a small answer.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 578.
Builds on it: O101

## Z1079 (2026-10-30, O101's /spec, the orchestrator, automode): the zip's name and entries

The brief left the zip's root and its name's terms open.

- Chosen: (a) `<repo>.zip` with the terms replaced in `<repo>`, its entries the paths relative to `code/` with no top folder, as the GitHub repository holds them.
- Not chosen: (b) the zip's name left as the repository's, not chosen, since the name falls back to the project id, which can hold a person's key (`deposit.ts:263-268`).
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 579.
Builds on it: O101

## Z1080 (2026-10-30, O101's /spec, the orchestrator, automode): two Zenodo presses at once

`running.ts:36` answers a second run of a busy key a signal nothing can abort.

- Chosen: (a) a Zenodo action refused while a run of the same project's key is registered, by a check `RunningGit` gains.
- Not chosen: (b) the page's refusal only, not chosen, since a second page makes a second draft and record.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 580.
Builds on it: O101

## Z1081 (2026-10-30, O101's /spec, the orchestrator, automode): a failure after publish

`DELETE .../draft` on a published record removes only the draft (InvenioRDM, Drafts and records).

- Chosen: (a) the DOI written the moment the record's answer arrives; a failure of the share link or the manifest write after publish names the published DOI and the call that failed, and the next For review press goes by 574.
- Not chosen: (b) the draft deleted on every failure, not chosen, since a published record has no draft to delete and its DOI would be lost.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 581.
Builds on it: O101

## Z1082 (2026-10-30, O101's /spec, the orchestrator, automode): the DOI Publish acts on

The brief never said how the record id is read from the DOI.

- Chosen: (a) the record id read from `10.5281/zenodo.<n>`, and a DOI whose record's `conceptdoi` is not that DOI refused, naming the concept DOI.
- Not chosen: (b) the DOI taken as given, not chosen, since a version DOI typed in its place makes a new version of the wrong concept or fails at Zenodo.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 582.
Builds on it: O101

## Z1083 (2026-10-30, O101's /spec, the orchestrator, automode): the order of O101 and O102 and the family names of one-word names

Both steps change the hub's `people.yml` entries `peeters`, `dongho` and `ward`.

- Chosen: (a) O101 lands after O102, its hub patch applied after O102's; a one-word `name` takes its family name from the website's `_data/data.yml` (`dongho` Chun, `ward` Ceyssens), and a person no file gives one for is left without `family` and listed, never invented.
- Not chosen: (b) O101's patch first, not chosen, since O102 changes the same `people.yml` entries and gives their full names.
- The lazy option: (b).

Where it applies: the Zenodo deposit. Booked in `plan.md` Rulings and the state file's closed log, open item 584.
Builds on it: O101

## Z1084 (2026-10-30, O102's review, the orchestrator, automode): the fields of a `website.kinds` row

The review of O102 (`agents/reviews/O102-refuter.md`) raised it.

- Chosen: (a) `order`, `pub_pre` and `pub_post` stay fields of the hub's `website.kinds` rows, as O102's builder built them, replacing the brief's stage rule, since the words are the website's and the hub holds them.
- Not chosen: (b) the words fixed by stage in oculus's code, as item 2 of the brief said, not chosen, since oculus would then hold website words and a new section would need a code change.
- The lazy option: (b).

Where it applies: O102's repair round 1 (`agents/briefs/O102-round1.md`). Booked in `plan.md` Rulings and the state file's closed log, open item 586.
Builds on it: O102

## Z1085 (2026-10-30, O102's review, the orchestrator, automode): the CV's name and the people field `family`

The review of O102 (`agents/reviews/O102-refuter.md`) raised it.

- Chosen: (a) the CV's names read from the `self` entry of `people.yml` (ruling 542 (1)), `last-name` its new field `family` and `first-name` its `name` with the family name taken off, the field added in O102 as O101 also uses it, and a `self` entry with no `family` or a `name` not ending with it a finding.
- Not chosen: (b) `given_name` and `family_name` kept in the website's `website.yml`, not chosen, since the name is then held twice and a change in `people.yml` leaves the CV as it was.
- The lazy option: (b).

Where it applies: O102's repair round 1 (`agents/briefs/O102-round1.md`). Booked in `plan.md` Rulings and the state file's closed log, open item 587.
Builds on it: O102

## Z1086 (2026-10-30, O102's review, the orchestrator, automode): the data keys O102 adds

The review of O102 (`agents/reviews/O102-refuter.md`) raised it.

- Chosen: (a) the keys stay as built: the manifest's `publication:` and `cv:` records, the collections' `cv_*` fields and `students`, the career rows' `key`, `cv_section`, `cv_rank`, `funding` and `records`, `profiles.shared`, the people `links` rows; each listed in the report with its file, shape and reader.
- Not chosen: (b) each reworked to the brief's first wording (`role`, `min` and `hide` on the entry), not chosen, since the built shapes hold every field the website prints and case 1 gives no difference with them.
- The lazy option: (b).

Where it applies: O102's repair round 1 (`agents/briefs/O102-round1.md`). Booked in `plan.md` Rulings and the state file's closed log, open item 588.
Builds on it: O102

## Z1087 (2026-10-30, O102's review, the orchestrator, automode): where a research-line finding is listed

The review of O102 (`agents/reviews/O102-refuter.md`) raised it.

- Chosen: (a) in the audit's Missing data section, as built, since the research lines are the website's file and the Findings view's data check reads the hub's files.
- Not chosen: (b) in the data check, as item 1 of the brief worded it, not chosen, since the data check would then read the website's file.
- The lazy option: (b).

Where it applies: O102's repair round 1 (`agents/briefs/O102-round1.md`). Booked in `plan.md` Rulings and the state file's closed log, open item 589.
Builds on it: O102

## Z1088 (2026-10-30, O102's review, the orchestrator, automode): the events `link` rule and the CV's media rows

The review of O102 (`agents/reviews/O102-refuter.md`) raised it.

- Chosen: (a) in the hub's `events.yml` schema, `link` required for `role: present` only while the status is `upcoming` or `planned`, and the role option `media` (an article or a video about my work) for the two articles and the CHI video.
- Not chosen: (b) a deck folder made for each of the 19 past talks, not chosen, since no deck exists for them.
- Not chosen: (c) the media rows left as `present`, not chosen, since the schema says `present` is a talk or a poster I give.
- The lazy option: (b).

Where it applies: O102's repair round 1 (`agents/briefs/O102-round1.md`). Booked in `plan.md` Rulings and the state file's closed log, open item 590.
Builds on it: O102
- 2026-10-30, O104's /spec (ruling 374 (a), internal widenings of the brief check): `record.ts`, `record-menu.ts`, `docs/diagrams/`, the six files of stale sentences and the test files added to the paths; the editor's helper placed at `views/boards/editor/editor-target.ts`; no catalog file added. Named in the next report.
- 2026-10-30, O104's first run (ruling 374 (a)): `views/feeds/leads/Leads.svelte` added to the paths, to hand `LeadCard` its ident. Open item 598 (a) closed in automode.
- 2026-11-01, O111's review (Z1093, open item 619): what a Settings search draws past its cap of 25 entries in a row. A list whose matches all fall past the cap draws no entry, and the line under the row counts them, so the count is exactly what is not on screen; the alternative showed the whole list with its count wrong, and was the lazy option. Applied in O111's repair round 1 (`agents/briefs/O111-round1.md`).
Builds on it: O111
- 2026-11-01, O111's look (Z1094, open item 620): a row of Settings draws a search's matches only when it stands near what the list shows, and the rest draw as a scroll reaches them; without it the first letter took 1.2 s in a release build. Named in the next report.
Builds on it: O111
- 2026-11-01, O111's look (Z1095, open item 621): the Settings editor's false line "The file changed since this edit was started" ended, in O111's landing; a later step for it was the lazy option. Named in the next report.
Builds on it: O111
- 2026-11-02, O120's handed-back cases: the Career page reads the keyboard cursor as the Inbox does, so its cards draw the outline and their controls; leaving `cursor={false}` was the lazy option. Named in the next report.
Builds on it: O120
- 2026-11-03, O138 widened by the Offered status ruling: `offered` closes the deadline and meets it, as `applied` and `interview` do, so an application with an offer stays in the Focus board's awaiting box, drawn in emerald `#059669`, which no status uses. Named in the next report.
Builds on it: O138
- 2026-11-03, O136's handed-back round item: the editor's message for a family in the wrong form is built at landing as a conditional schema, so oculus's words show only for a map written as a list or a list written as a map, and an empty value, a text or a number keep the editor's own words; the message on the plain form was the lazy option. Named in the next report.
Builds on it: O136
- 2026-11-03, O135's brief check: the note's header reading and the inserted text live in `front-matter.ts`, the one module of the note scan the views layer may import, and the action id beside `SAVE_ACTION` in `editor-status.svelte.ts`; a new allow-list line for `note-links` was the weaker option. Named in the next report.
Builds on it: O135
- 2026-11-04, O144's brief check: the period reader takes EDTF level 0's date-time to the second, alone and never inside a span, as level 0 has it, so the hub's one time is `2026-10-27T11:00:00`; two periods order by the first day of the start, then the last day of the end, newest first, which is a total order; a collection entry's words that are not a period go to its `note`, since `about` is the CV text, and a career row's to its `about`; a lead's "not stated (posted <day>)" gives no deadline. Accepting the minute form outside the standard was the lazy option. Named in the next report.
Builds on it: O144
- 2026-11-04, O144's review: the portfolio payload apps read carries a funding scheme's period as `when`, the name the hub's funding entries now hold, in place of `date`, which no entry fills after the hub rewrite; dropping the field, which leaves apps no period of a scheme, was the lazy option, and keeping `date` filled from `when` keeps the old name over new data. The card sort lives in `state/boards/collection/card-order.ts`, as built. A lead note made of the posting's deadline words opens "Deadline as posted: ". Named in the next report.
Builds on it: O144
- 2026-11-04, O141's round 0: Scope takes crimson `#e2374d`, the one Scope tone that meets every bar with the fewest theme hues; it is the red of Blocked in 48 themes, and the two headers never touch in any of the 128 layouts; orange, magenta, rose and pink each leave open pairs under 10 and need more theme hues. Keeping cyan-d was the lazy option. Named in the next report.
Builds on it: O141
- 2026-11-04, O141's round 0: Jobs keeps `grey-d` in place of `amber-s` (7 theme hues against 11), since `amber-s-lane` is under 10 from `--panel` in 26 themes and the header would all but vanish; the reviewer reproduced both runs. Named in the next report.
Builds on it: O141
- 2026-11-04, O141's review: Tomorrow Night Blue's added `--c-blue` goes into the VS Code theme converter's output as a table of tokens oculus adds to a converted theme, in place of a block in themes.css, which moved that class from place 47 to place 2 of the Settings class-word list; keeping it in themes.css was the lazy option. Round 1 item 5. Named in the next report.
Builds on it: O141
- 2026-11-04, O141's round 0 report: the headers under 10 from `--panel` (Review's slate 3.2 in nord, Jobs's grey-d and Backburner's grey in a few themes) are folded into O141's round 1 as item 6 and case C13, under the rule that a finding no brief covers goes into the step that changes its files; leaving them was the lazy option. Named in the next report.
Builds on it: O141
- 2026-11-04, O141's landing: the converter's `ADDED` table stays in `utils/migrations/convert-vscode-themes.ts`, and `src/lib/themes/vscode-map.ts`'s head says the converter alone adds those tokens to three shipped themes; an app's colour theme is the app author's file under its own class, and keying oculus's tokens to it by a label it happens to share would recolour a theme oculus does not ship. Moving the table into `vscode-map.ts` was the builder's recommendation, not taken. Named in the next report.
Builds on it: O141
- 2026-11-04, O141's landing: the hues item 6 needs stay as measured where a token's value departs from its name (Nord's `--c-slate` the brown `#4b432c`, `--c-grey-d` lighter than `--c-grey` in Nord, One Dark and Solarized); every slate and grey-d reader in those themes changes with them, as ruling 672 (a) named in its cons, and each head comment names the hues and the rule that picked them. Named in the next report.
Builds on it: O141
- 2026-11-05, O145's /spec: drag and drop in the Overview uses the tree's own drag (the HTML5 drag events and the Slides view's list arithmetic moved into `state/life/arrange.ts`) and adds no library; `svelte-dnd-action` and `@atlaskit/pragmatic-drag-and-drop` were checked by the library audit (`agents/reviews/library-audit.md`, section C, "Drag and drop"), which kept the tree's drag, and the step writes no new drag mechanism. Named in the next report.
Builds on it: O145
- 2026-11-05, O145's brief check: the findings whose fix stays inside the step line ("its tests", "every sentence naming it", "every label", the Overview as where a deck is arranged) were written into the brief, not raised as an open item, since the step line already asks for them: the paths widen to `GroupHead.svelte:63-67`, `tests/routes/edit/deck-slides.test.ts:297-303`, `docs/HELP.md:266` and `docs/palette.md`; every deck and `order:` entry gets a tile (title tiles for members that draw no slide, `ideas` among them; placeholder tiles for entries that place no slide), and the Overview is drawn for a deck with an entry or a group and no slide, so nothing the Slides view arranged becomes unarrangeable. The internal ones: `Overview.svelte` moves into the new `present/arrange/` so `present/` stays at 10 items; C11's pattern narrowed so it no longer matches `'slides.md'` in `deck-new.ts:27`. The brief's own decisions 6 and 7: group headers do not fold, so the view's saved state gains no key; the arranging controls are disabled while a write is in flight. Reversing any of them is a change of the brief before the build. Recommended as taken; raising the inside-the-line ones as an open item was the lazy reading of the scope rule, since it would hand back work the step line already orders.
Builds on it: O145
- 2026-11-05, O145's repair round 1: the brief's key rule (item 3, every key on any control is the control's) is narrowed to fields, since the wide rule stopped the deck's keys on the presenter screen's Pause button and on a slide's links, which the base allowed; the hold after an arranging write ends at the next files push or 3 s after the answer, whichever comes first, in place of a hold with no bound; the rule sentence writes each vocabulary word by its label. Each is reversible by a change of the round before it lands.
Builds on it: O145
- 2026-11-06, O148's /spec: the Project facts strip keeps its room on a slide when the pane's toggle is off, its words hidden, so a slide is laid out and measured the same way in every pane and window whatever each pane's toggle, and the store's one measure per deck and slide stays true; giving the room back with the toggle off would make two panes on one deck measure one slide two ways, and would need a measure per toggle. Named in the next report.
Builds on it: O148
- 2026-11-06, O148's /spec: `{{project.<field>}}` takes the sixteen field names of the strip (form, stage, chips, domain, pillars, datasets, lead, supervisors, collaborators, year, venue, funding, compute, code, reproduced, tier), filled with the words the strip draws, a list joined with ", "; a field the project leaves empty is filled with nothing and raises a finding, an unknown name or a placeholder outside a project's deck stays as written with a finding, and `{{project.count}}` stays the count of a group named `project`. The year is the manifest's `year` as written at any stage. Named in the next report.
Builds on it: O148
- 2026-11-06, O150's /spec: the portfolio deck's one group finds `[projects/*/*/present, projects/*/*/*/present, projects/*/*/*/*/present]`, not the ruled `projects/*/*/present`, since the ruled glob misses every deck one folder deeper (today `archive/failed/fed-faithful-ecg`, `archive/published/2026/dongho-ecg-clustering` and `archive/published/2026/hccnet-fl`; 22 decks found against 25), and the ruling's goal is every research project's deck, the failed and stopped ones included (open item 685). One glob per depth a project sits at (`projects/<a>/<b>/` to `projects/<a>/<b>/<c>/<d>/`, the 95 research manifests at depths 3, 4 and 5) rather than `projects/**/present`: both find the same 25 decks, and `**` walks every folder under `projects/` (virtualenvs included), 1455 ms against 24 ms (`fs.globSync` in the hub), paid on every deck read, each filter pick and each snapshot build among them. A project placed a level deeper than today's deepest is not found by the list. The tier filter keeps only research projects' decks. Named in the next report.
Builds on it: O150
- 2026-11-06, O150's /spec: the deck's order becomes `title.md`, `engine.md`, `{ slides: research }`, `closing.md`; the two summaries and the idea grid leave the order, since a summary or a grid of every research project is one slide with a row or card per project (25 today, about 95 after O151), and both were measured Too tall at 25 (a summary and a grid of `research` placed in the look's copy, O146's measure, 1280 by 720); filtered to the 11 submitted decks the summary fits and the grid stays Too tall, so a summary would draw only under a narrowing; the filter bar does the narrowing the three groups did; `transition.md`, which counted the second group, is deleted; the title slide's lede drops its two counts (a group's count is its slides, not its projects) and its legend names the one group. Named in the next report.
Builds on it: O150
- 2026-11-06, O149's /spec: a saved rail page is given the `doc` tabs its arrangement adds later, once, by their `id`, recorded in `Page.docs`, as it is given views; without it the Decks guide tab reaches only a fresh Help page or one put back by Reset, never the Help page a reader already has (`viewIds` leaves every `doc` tab out, `instance.ts:99-107`). A page with no record of an arrangement document's id is given it once, so a reader who closed an older guide tab (Apps guide, Templates, Data map, Palette) sees it once more and can close it for good. Leaving the tab to Reset was the lazy option. A page made fresh or put back by Reset records the engine ids of its guide tabs at its making, so a tab closed after a Reset stays closed; the comments that describe the giving and the record are rewritten. The tab stands after Palette, the last guide, so no guide's key changes; one of the hub's Help documents (HPC how-to) loses its `h9` key, since the keys go to the first nine Help entries. Named in the next report.
Builds on it: O149
- 2026-11-06, O151's /spec: a new deck's slide kind follows the stage vocabulary (`idea` for the stages flagged `idea: true`, nascent and scoping, and for an exploring or de-risking project whose sources hold no method or result; `project` for every other, the failed and stopped ones included); figures are referenced in place from the project's manuscript or `results/`, never copied, at most two a slide, never a PDF; a number comes from the manuscript where one exists; a field the sources do not fill is left out; the fit is measured at text scale 1; `deck.title` is a headline of the project's point, as on the 25 decks; the unread `extra:` blocks of `btfno` and `covert-applied` become `notes:`. Named in the next report.
Builds on it: O151
- 2026-11-06, O151's build: a deck too tall for its frame is split into more slides of the same kind, every value kept word for word, the first slide keeping the deck's header (tag, title, sub, hook, specs, mechanism, headline, notes) and each later slide carrying its own title "<short name>, <what it shows>". A figure's explanation that does not fit under its figure moves to a later slide as a panel of the figure's caption and its explanation, so the reader knows which figure it reads; a figure too tall to share a slide gets a slide of its own with its caption. A text slide is split by its sections, each slide opening with its own heading. `mechanism` and `headline` stay on the first slide, since the summary slide reads them there (`read.ts:614`). Shrinking text or figures to fit was not taken: the fit is measured at text scale 1 and the type scale is the theme's. Named in the next report.
Builds on it: O151
- 2026-11-06, O155's brief check: the step's paths widen to every place that names a vocabulary key a hub may set (`HUB_LIST`, `OWN_HUB_KEYS`, `config-folder.test.ts`, `docs/data-map.md`, `docs/HELP.md:586`, `docs/templates.md:469-472`, G126) and to `model-deck.ts`, `deck-edit.ts` and `readOtherHub` in `src/lib/data/index.ts`, since without them no hub can set `deck_order`. `deck_order` is merged `{ kind: 'whole' }` and drawn in Settings by the existing `list` control; it follows the whole-list rule, so a hub's list of the wrong kind or naming one key twice is a finding and oculus's list stands, and a key no category holds is a finding and is not read. The deck order's test wording goes into the guarded entries G32, G124 and G126, no new entry. Named in the next report.
Builds on it: O155, O150
- 2026-11-06, O157's brief check: the slide layout adds no test, since views have no guarded entry; its pure module is checked by one quoted run and the slides at the landing look. The print page and the audience window take the app's text scale, so every surface draws one size. The facts strip and the key hint keep their own sizes outside the text factor, O158 redesigning the strip. The cases are computed on the measured room, 1023 by 418 on a project slide and 1040 by 534 on a plain one. Named in the next report.
Builds on it: O157, O158, O151
- 2026-11-06, O157's review: the key hint of a deck's first slide is drawn in the frame's bottom padding, out of the flow, so it takes no room and a slide that fills its room never scrolls in the pane; leaving the hint in the foot and the slide scrolling by its height was the lazy option. The audience window and the print page set the text size in an effect over the configured look. Named in the next report.
Builds on it: O157, O158
- 2026-11-06, O162's brief check: the `first` prop of `Slide.svelte` and `Framed.svelte`, which only the key hint read, goes with the hint, and the six places that pass it (`Present.svelte:419`, `Tile.svelte:115`, `Presenter.svelte:110,122`, `print/+page.svelte:190`, `show/+page.svelte:276`) stop passing it; nothing a user sees changes. Keeping the prop with no reader was the lazy option. Named in the next report.
Builds on it: O162
- 2026-11-08, O170's brief check: `src/lib/server/root/context.ts` (the wrapper that forwards `nextRead`), three test fakes of `SchedulesWatcher` and the comments of `Head.svelte` join O170's paths; nothing a user sees changes by them. Leaving the fakes and the wrapper out would not compile, and leaving the comments would make them false. Named in the next report.
Builds on it: O170
- 2026-11-08, O172's brief check: `src/lib/views/shared/card/Clamp.svelte` moves into a new folder `card/text/` beside the new `FieldMarkdown.svelte`, since `card/` is at its limit of ten items; nothing a user sees changes. Named in the next report.
Builds on it: O172
- 2026-11-11, O186's brief check: the read-only open of a Settings file row (Catalogs, Schemas, Texts) is a button of its own, `Show File`, tip `Open oculus's {0} in a tab that only reads it`, with Show Defaults' glyph and route, since Show Defaults' words "the values in force where you set none" are false of `schemas/cpp-schema.yml` and `schemas/deck-schema.yml`; the heading lines keep Show Defaults. Show Defaults' words on every row, false on two, was the lazy option. Named in the next report.
Builds on it: O186
- 2026-11-25, O193's /spec (open item 785): the README screenshots are taken with Electron, already a dependency, through a hidden window and `capturePage()`; Playwright or Puppeteer would each add a dependency for one command. Named in the next report.
Builds on it: O193
- 2026-11-25, O193's /spec (open item 786): `utils/folder-check.sh`, `utils/size-check.sh` and `utils/size-allow.txt` move into `utils/tree/`, and the capture command goes in `utils/shots/`, since `utils/` is at its limit of ten items; nothing a user sees changes. Named in the next report.
Builds on it: O193
- 2026-11-25, O193's brief check (open item 787): the Explorer screenshot shows a short made-up manuscript the capture command writes into its scratch copy, with one uncommitted sentence for Source Control to list; the demo fixture's five-line `main.tex` is unchanged. Named in the next report.
Builds on it: O193
- 2026-12-06, O204's /spec (open item 815): O204 adds no guarded entry; G54's test gains the rows of the `row_hidden` key, and the rest of the step (the repository rows, the title row, the narrow rows, a commit and a suggestion with nothing staged, the openers) is checked by the runs the builder's report quotes and by the look on landing, `suggest` being no unit of G33. Not chosen: a new entry for the openers' kind check, whose test could not catch a future opener that skips the check, which is what the step's part M guards by the `source` tab's own hand-over. Named in the next report.
Builds on it: O204
- 2026-12-06, O204's /spec (open item 816): a view whose title says more than its tab (the editor, the merge editor, Recover, Output) keeps its title row while its tab row shows, so no words of its title are lost. Not chosen: moving those words onto the tab label. Named in the next report.
Builds on it: O204
- 2026-12-06, O204's /spec (open item 817): a `source` tab over a non-text file that no other view can show (a binary in an apps folder, a binary at HEAD or in the index) draws its existing cannot-open line in place of the bytes. Not chosen: handing it to the file view's binary answer. Named in the next report.
Builds on it: O204
- 2026-12-15, O221's /spec (open item 888): the check run again after a write in a code folder is guarded by G156, widened by one clause, with a new test in its describe of `checks.test.ts`. Not chosen: a new entry for it, or no test. Named in the next report.
Builds on it: O221
- 2026-12-15, O221's /spec (open item 889): Show on the DEPOSITS header is drawn with a funnel-over-lines icon (`list-filter`), and the DEPOSITS header stays with its four buttons when no row is left, the sentence under it. While the deposits are being read or the read failed, no section is drawn, as today. Not chosen: the Tasks icon; the sentence alone, which leaves Show nowhere to press. Named in the next report.
Builds on it: O221
- 2026-12-15, O221's first run (cases ruling, case 15): the git watcher leaves writes inside a repository's object store (`.git/objects` at any depth) out of the `files` channel, so a run of the deposit checks cannot set off the next one; a folder inside `.git/objects` shown in the Files view is no longer refreshed by a write. Not chosen: the deposit checks passing over a whole-root message for the root that holds `~/.oculus`, the lazy option, which also loses the check after a Discard or a Pull on that root.
Builds on it: O221
- 2026-12-15, O221's landing (open item 890): `docs/HELP.md:153` rewritten: Fetch All on the DEPOSITS header in place of a Check Deposits control nothing draws, and the check a few seconds after the writes in a code folder pause. Not chosen: the line left as it is, the lazy option.
Builds on it: O221
- 2026-12-22, O237's /spec (brief check 1.8, 2.1, 2.4, 6.12, 8.3): the palette's commands are `:float-page` and `:make-page`; the float's own menu items act on the whole float; a floated page's menu has Make this a page in place of Return to Page; a workbench whose layout joins a docked float is kept under Saved layouts; the icon of Float this page is a small window over a larger one. Not chosen: Return to Page beside Make this a page for a floated page, which would leave the page nowhere; the joined workbench's layout let go without a word, the lazy option. Named in the next report.
Builds on it: O237
- 2026-12-22, O238's /spec (decisions 1 to 9 of its brief): the merged item is named Server with the plug icon; an account shows "5h / week" shares only when it has a five-hour window, else each limit with its length ("codex 13% month", "codex 33% week"); "usage down" stands before the last figures; a failed cluster's word stands before the job counts; a count of zero is not said; the usage item is never cut; an account with no figure is left out; a finding group never breaks across the columns; the HPC icon stands alone while it polls first and with no cluster. Not chosen: colour alone for a failed cluster, the lazy option.
Builds on it: O238
- 2026-12-23, O237's round 1 (review Spec 2, Standards 1, Behaviour 1): `:float-page` is unavailable, with the palette's "Unavailable", in the own window of a float that is no page; going to a float another window draws says "This is open in a window or browser tab of its own" at once, taken away when the browser switches, with no waiting time; the menus of a float with no tab leave out the docks of edges that have a float. Not chosen: a longer waiting time, and a dock item that says why it does nothing, the lazy options. Named in the next report.
Builds on it: O237
- 2026-12-23, O237's landing (the look): a float made from a layout of several panes starts larger than a float of one, by how many panes it has beside and under one another, at the middle and at most the window. Not chosen: the size of a float of one pane for every float, the lazy option, which cut the Explorer's parts too narrow to read. Named in the next report.
Builds on it: O237
- 2026-12-25, O242's first run of the cases (1015): Push Tags names the remote git is configured to push to, on a detached HEAD too; a question of push names the branch the push reaches (`Push main to origin/main?` where main tracks origin/dev), and a sync that pulls from one branch and pushes to another says both; a token in the query of a remote's address is taken out of git's messages and of a deposit's `code_availability.url`. Not chosen: the rules as the brief had them, the lazy option, which named places the push does not reach. Named in the next report.
Builds on it: O242
- 2026-12-25, O242's review (1017): where a remote has push refspecs, a push question names the ref they send to (`Push main to origin/refs/for/main?`), or the remote alone where several may go, and a push the configuration forces says `The configuration of origin forces this push.`; a sync that pushes to an address says it once; a remote whose name is an address, which git writes for itself after a filtered fetch, is not listed; a removal git refuses says the remote is not in the repository's own configuration. Not chosen: the questions as built, the lazy option, which named a branch the push leaves where it was. Named in the next report.
Builds on it: O242
- 2026-12-25, O243's repair round (1018): a transcript that someone shortens by hand and that grows past its old length before the next scan keeps the removed lines in its session, as it did with the old cache; removing the cache folder reads it again. Not chosen: a digest of the last line read, checked at every read, for a state no program makes. Named in the next report.
Builds on it: O243
- 2026-12-25, O242's repair round (1019): Push Tags to a remote set up as a mirror pushes the tags alone and overwrites nothing, as its question says, where git by itself would also delete what only the remote has; Publish Branch says when the configuration forces the push. Not chosen: a warning in the question, the lazy option, and no Push Tags there. Named in the next report.
Builds on it: O242
