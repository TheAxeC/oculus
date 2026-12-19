Every item of repair round 2 is built, with the landing fixes kept. Not done: the looks. The spec bars a builder from running a page, so no drawn part of this round was seen; each was checked by reading it against the views it is modelled on and by `npm run check`, and the section "Looks owed at landing" names, for each part, the view, the state to put it in and what should be seen.

# O232 report

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md` in the worktree (read with `grep -n "^## Open items" -A8` and `sed -n 229,234p`), the section "Open items":

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
>
> - Open item 971 (2026-12-19, O232 review over round 1): two choices before O232 lands.
>   - Q1, five test files that no entry of `agents/guarded.md` names (spec.md: a test exists only as the test of a guarded entry; a step needing a new entry asks Axel). The O232 brief and its round asked for `tests/server/machine/usage/logged-out.test.ts` and the owner test without booking an entry. The files: `logged-out.test.ts` (a logged-out account's refresher sends no `/usage`, the status bar word and hover, a logged-out account still checked each tick), `tests/state/findings/owner.test.ts` (which group a finding lands in), `tests/state/findings/apps.test.ts` and `tests/server/machine/apps/manifest/app-folder.test.ts` (which Apps row a finding lands on), `tests/state/findings/settings.test.ts` (which Settings line a finding lands on).
>     - (a) A new guarded entry for the logged-out refresher, keeping `logged-out.test.ts`; the other four files deleted at landing. [...]
>     - Recommended (a).
>   - Q2, the edge and heading of the two findings sections, which no ruling names. [...]
>     - Recommended (b).

(The options' pros and cons are in the file, lines 226-233, and are not repeated here.) The worktree's copy still lists 971; the round's brief cites it as ruled: the landing fixes delete the four placement test files and keep `logged-out.test.ts` as guarded entry G170 (Q1 (a)), and item 3 keeps the 3px red edge and the field-label heading "(ruling 971 Q2)". This round raises no open item: the rule of `agents/spec.md` makes a part drawn unlike its neighbours a defect, and every choice this round made is under "Judgment calls".

## Repair round 2, item by item

| Item | State | Where, and the check |
| --- | --- | --- |
| 1 Focus's findings section as a Focus window | DONE | `src/lib/views/boards/focus/findings/FocusFindings.svelte` (316 lines) and the new `finding-lines.ts` (168): the section is the command center's box (`box('red', content)`, `TickerGroup.svelte`), its heading `FoldHead` with the glyph `focus.findings.heading_glyph: warn` (the glyph of the status bar's findings item, `StatusBar.svelte:282`), the title "Findings" and the search at the heading row's end (`end`), where `CommandCenterView.svelte:151-165` puts its buttons. Two `TickerGroup`s, "Records" (glyph `cards`) and "Hubs and folders" (glyph `folder`), each a column of the box as the command center's groups are. Each group is one ticker line with `fold`, the chevron drawn by `FoldControl` through a `folder` snippet as `CommandCenterView.svelte:142-150` draws it; its fold is kept in the tab's state under `findings:<group key>` and starts closed (`tab.ts:71-73`, `foldList` puts `findings:` keys in the `opened` list as it puts `attention:` keys). Findings are `under` rows, `plain`, with the message as the label (ink), the place as the row's link and Mute as the row's action, revealed (`reveal`). `FindingsGroup.svelte` is deleted (`rm`); `grep -rn FindingsGroup src tests config --exclude=local.yml`: no output. The status bar press opens the first non-muted group (`FocusFindings.svelte:209-217`). `npm run check` 0 errors |
| 2 The card mark as a chip | DONE | `FindingsMark.svelte` (60): `<Tooltip text={tip}><Chip label={String(n)} glyph="warn" tone="red" /></Tooltip>` in a span as `RootChip.svelte` wraps its Chip, the chip's ground `--chip: var(--c-red-bg)`, no colour literal (`grep -nE "#[0-9a-fA-F]{3,6}\|rgb" FindingsMark.svelte`: none). The tip: `plural('finding.card_count')` ("1 finding", "3 findings"), then each message on its own line cut at 44 characters with `...` |
| 3 The record page section like RecordField | DONE | `FindingsSection.svelte` (69): heading in RecordField's `.label` rule (`--fs-xs`, 700, uppercase, 0.04em, accent) with the warn glyph at 12px in front; lines at `--fs-md` (the field values' size), each a `FindingLine` with no glyph (the heading has it), ink, cut, whole on hover, its place an accent link, its mute revealed on hover or focus; `border-left: 3px solid var(--c-red)` and no other border, no radius, no ground |
| 4 Every other finding line matched to its view | DONE | One `FindingLine.svelte` (171) for every place: a 12px warn glyph in `--c-red-txt`, the message cut and whole on hover (`title` set when it is cut), the place as an accent link (`ToolButton plain cut`) or muted words for a file no served root holds, the mute at the line's end; size and line from the place that holds it; `quiet` for a muted message, `reveal` for a mute shown on hover or focus. Per place under "Visible changes" |
| 5 Words | DONE | New keys under `focus.findings` in `config/text/views/boards/focus.yml`; `group_muted` and `file_root_tip` removed (`grep -rn "group_muted\|file_root_tip" src tests config --exclude=local.yml`: no output). Each changed file's head comment names what it draws and the view it is modelled on. History grep below |
| 6 The report | DONE | this file |

## Landing fixes kept

Each was read on the tree after the round's last change:

| Fix | Check |
| --- | --- |
| `hubOfFinding` private in `owner.ts` | `grep -n "function hubOfFinding" src/lib/state/system/findings/owner.ts`: one hit, no `export` |
| The finding shape in `src/lib/data/model/entities/model-findings.ts` beside `entities/model-entities.ts` | both files there; `src/lib/data/model/model-entities.ts` deleted (`git status`: `D`) |
| The missing-collection match by file | `places.ts:17-31`: `files.some((one) => one.hub === audit.hub && (one.file === audit.where \|\| one.file.endsWith('/' + audit.where)))` |
| A refused app folder's row draws its root | `Apps.svelte:184-185`, `<span class="root">{row.root}</span>` |
| A Present tile's line shows the slide on a press | `Tile.svelte:13-15` and `pressed()`: a press on the message shows the slide; the file and the mute control keep their own press |
| `logged-out.test.ts` waits on a promise, G170 | the file in the related run below: passed |
| The four placement test files deleted | `git status`: `D` for `owner.test.ts`, `apps.test.ts`, `settings.test.ts`, `app-folder.test.ts` |
| The page heading in the field-label style | item 3 above |
| The Focus row's message `flex: 1 1 16em` | the row it styled was in `FindingsGroup.svelte`, which item 1 replaces; the message of a Focus finding is now the ticker row's label, cut by the ticker |

## Visible changes, before and after

Before is what the landing look showed (the round-1 build with the landing fixes); after is this worktree.

### Focus's findings section, modelled on the command center (`CommandCenterView.svelte`)

- The box: before, its own section with a dark band behind each group; after, the command center's box, `box('red', ...)` from `TickerGroup.svelte`, with the 3px red left edge the command center has, no band.
- The heading: before, "FINDINGS" with its count, a hand-made fold and the search under it; after, the command center's heading row (`FoldHead`): the fold control, the warning triangle, "Findings", and the search box at the row's right end, 16em wide, in the size, border and ground of the command center's buttons there (`--fs-sm`, `--panel`, the field's 1px `--line` border, 26px high as a default `ToolButton`).
- The columns: before, one list of groups; after, two columns as the command center lays its groups: "RECORDS" with the cards glyph on the left, "HUBS AND FOLDERS" with the folder glyph on the right, each caption in the command center's caption style (small accent capitals with a glyph, as "NEEDS ATTENTION").
- A record's group: before, a group heading with a hub chip and the record's title, open; after, one ticker line, closed until opened: the page glyph, "**2 findings**" bold in the error colour (as the command center's "12 days since your last LinkedIn post" carries its tone), "on", the record's name as an accent link that opens its page, then the chevron.
- A hub's, Workspace's, Oculus's or a folder's group: before, a group heading, open; after, one closed ticker line: the hub (data), workspace (open folder), Oculus (settings) or folder glyph, "**3 findings**" in the error colour, "in research-hub" (or "in Workspace", "in Oculus", "in theaxec.github.io"), then the chevron.
- The muted group: before, "Muted", folded, last; after, one ticker line at the end of the right column: the quiet-bell glyph and "4 muted" in the muted colour, closed; with nothing muted, a muted line "no muted findings" that takes no press.
- A finding's row: before, a red message that wraps, a line under each row, the place in monospace, and the X of Mute drawn on every row at rest; after, a ticker row set in under its group's line, one line high, the message in ink cut at the row's end with the whole message on hover (the ticker's cut-name hover), the place as an accent link (underlined on hover and focus) that opens the file at the line, and Mute as the row's button, drawn while the row is hovered or holds the focus. A row whose place has no file to open, or no place, keeps its Mute drawn (see "Judgment calls").
- The primary-key choice under a finding: before, a full-width block under the row; after, under the run that ends with that finding, set in 1.25em, at `--fs-xs` (`KeyChoice.svelte`).
- The status bar's findings press: before, Focus scrolled to the section, unfolded; after, the same, and the first non-muted group's line is opened.
- No finding, or none the search keeps: before, a sentence at the list's size; after, the same sentence at the ticker's size (`--fs-xs`, 14px line), muted.

### A record's card, modelled on the hub chip (`RootChip.svelte`) beside it

- The mark: before, the words "2 findings" in small bold red letters; after, a chip with the capsule, size and border of the hub chip beside it: the warning triangle and "2" in the error colour on the error colour's tint (`--c-red-bg`), no word.
- Its hover: before, the messages, one to a paragraph, wrapping; after, the card's ordinary tooltip: "2 findings", then one line per message, cut with "..." so no message wraps.

### A record's page, modelled on its fields (`RecordField.svelte`)

- The section: before, a box with a 1px grey border, rounded corners and a 3px red left edge; after, the 3px red left edge alone, no other border, no corners, no ground (over a wallpaper the page's `Surface` layer, as every block outside a card has).
- The heading: before, "FINDINGS" in the field-label style; after, the same with the warning triangle (12px) in front.
- A line: before, a red message that wraps, the place in small monospace muted, Mute drawn at rest; after, at the field values' size (`--fs-md`): the message in ink, cut with the whole message on hover, the place as an accent link, Mute drawn while the line is hovered or holds the focus. No glyph per line, since the heading carries it.

### The other places, each against its own view's rows

- Career, website findings under the toolbar: before, `FindingLine`s, red messages wrapping, mono places; after, the record page's section (above), so the pane reads as a record's page, whose blocks the Career cards are.
- Apps, under an app's row and a refused folder's row: before, red wrapping messages, mono places, Mute drawn; after, at the row's state size (`--fs-sm`) on the row's 22px line (`--tree-row`), the small red triangle, the message muted as the state line above it is (`Apps.svelte:267-269`), the place an accent link, Mute drawn on hover or focus as the row's menu is (`Apps.svelte:288-296`).
- Settings, under a setting's row (`Item.svelte`): before, red wrapping messages, mono places, Mute drawn; after, `--fs-sm` and muted as the row's description (`Item.svelte:340-343`), the small red triangle, the place an accent link, Mute drawn on hover or focus as the row's gear is (`Item.svelte:324-327`).
- Settings, under a file's line or a list row (`List.svelte`): before, as above; after, `--fs-sm`, muted as the lines' help (`.about`, `List.svelte:251-252`), the small red triangle, an accent place, Mute always drawn as the list's buttons are.
- Settings, under the scope bar (`ScopeBar.svelte`): before, as above; after, `--fs-sm`, muted as the bar's own lines (`ScopeBar.svelte:221-222`), the small red triangle, an accent place, Mute always drawn as the bar's buttons are.
- A collection's missing-file line (`Collection.svelte`): before, a red wrapping line at the top; after, on a `Surface` with the 8px gap below that the outcome line of `SaidBody.svelte` has, at its size (`--fs-md`) and muted as it is, the small red triangle, an accent place, Mute always drawn as the toolbar's buttons are.
- A Present tile's too-tall line (`Tile.svelte`): before, the message cut on the tile with a tooltip and Mute after it; after, at the size and muted colour of the caption's place above it (`--fs-sm`, `.at`), the small red triangle, the message cut with the whole message on hover, the slide's file as an accent link, Mute always drawn as the tile keeps its title drawn.
- Mute's hover: before "Mute this finding. It stays true, leaves every count, and moves to the group Muted of Focus's findings section."; after "... and moves under the line of muted findings in Focus's findings section."
- Settings help of `audit_ignore` (and its comment in `config/defaults/behavior.yml:25`): before "... is drawn only in the group Muted of Focus's findings section."; after "... is drawn only under the line of muted findings in Focus's findings section."

### The step's other visible changes, unchanged by this round

- The Findings view and its System tab are gone; no tab or rail button counts findings.
- The status bar findings item opens Focus at its findings section; with `focus.sections` leaving it out, the item shows its count, takes no press, and its hover ends "Focus's findings section is turned off in focus.sections."
- The status bar usage item says "logged out" for logged-out refreshers, with "Logged out: backup, uhasselt." in its hover, and "ok" while another refresher runs.
- Apps lists a folder refused as an app as its own row, named by the folder with its root, saying "not an app".
- Settings draws a finding of the scope's file that no row covers under the scope bar.
- Career's toolbar keeps Write the website; the per-row button of the old Audit section is gone with the view.
- The words that named the Findings view (the server's schema refusal, Present's deck refusal, the help of `editor.languages` and the LaTeX keys, the `counts` comment) name Focus's findings section.

## The ticker's additions

`TickerRow` (`ticker-rows.ts`) gains three optional fields, general to the primitive, and `TickerGroup` one snippet:

```ts
/** Bold words at the start of the name, in the tone's colour when the row has a tone. */
lead?: string;
/** Words drawn after the name as a link in the accent colour, reported through `onlink`. */
link?: string;
linkTitle?: string;
```

```svelte
<!-- Ticker.svelte: a new prop onlink?: (id: string) => void; the link after the name -->
{#if row.link !== undefined && row.link !== '' && onlink !== undefined}
    <button type="button" class="link" title={row.linkTitle} onclick={() => onlink(row.id)}>
        {row.link}
    </button>
{/if}
```

`TickerGroup.svelte` gains `runEnd?: Snippet<[string]>`, drawn after each run's ticker with the run's key (the findings section draws its primary-key choice there). `rowWords` joins `lead` and `link` with the other words, so a cut row's hover and the fold control's name hold them. No other caller of the ticker passes them, so the command center and the other ticker users draw as they did: `grep -rln "onlink\|runEnd\|linkTitle" src/lib` names, besides the ticker's three files and the findings section's two, only `Graph.svelte`, `Map.svelte`, `Markdown.svelte`, `RenderedMarkdown.svelte` and `TurnList.svelte`, whose `onlink` is their own prop (`Graph.svelte:72`, a link between two nodes), not the ticker's.

## Judgment calls

- Muted or ink message per place: ink on the record page, Career and Focus, where the finding line is the content; muted in Apps, Settings, the scope bar, a collection and the Present tile, where it sits as a secondary line beside lines those views draw muted (named per place above). Item 4 allows muted only there.
- Mute revealed or drawn per place: revealed where the view reveals its row buttons (Focus, the record page and Career, Apps, a setting's row); drawn where the view keeps its buttons drawn (the Settings list and scope bar, a collection, the Present tile).
- A Focus finding row with no link (no place, or a place with no file to open) keeps Mute drawn (`keptButton`, `FocusFindings.svelte:146-153`, through the ticker's `kept`): such a plain row holds nothing the keyboard can focus, and on a device with a pointer the ticker leaves an unkept button out of the page until its row is opened by the pointer or the focus (`Ticker.svelte:384-396`, `display: none`), so without it the keyboard could not reach Mute there. The command center keeps a button drawn by the same means.
- Hub and folder names in a group line are words, not links: the brief names a link for the record's name only, and a hub or folder has no page to open. The mockup's samples drew them as links; its words are samples.
- Glyphs from `config/catalogs/glyphs.yml`, no new glyph: record `page`, hub `data`, Workspace `folder_open`, Oculus `settings`, folder `folder`, muted `bell_quiet`, the captions `cards` and `folder`.
- The captions read "Records" and "Hubs and folders".
- The tooltip cut is 44 characters: the bubble is 280px wide at `--fs-xs` (11px) less its padding, and the tooltip takes text with `white-space: pre-line`, so a line is cut by count with room for wide letters.
- A finding of a record whose page the reader opens from the group line: the link on the name opens the page; a press elsewhere on the line opens or closes the group, as a command center line folds.
- Each group starts closed, the muted one included; the status bar's press opens the first non-muted group.

## Limitations

- Pre-existing, not changed: `RecordPage.svelte` uses `--danger`, which no token defines (`grep -rn -- "--danger:" src config --exclude=local.yml`: no output).

## Looks owed at landing

Each on 8790, Focus and the views named, with the real hub:

- Focus, findings section folded open: the heading row reads like the command center's above it (fold control, triangle, "Findings", the search at the right in the buttons' height); two columns, "RECORDS" and "HUBS AND FOLDERS"; every group a single closed line with a red bold count; the record's name an accent link.
- Focus, a group opened: its findings set in under it, one line each, ink, cut; the place in accent; Mute appears on hover and on Tab; the primary-key choice, for a file with no primary key, under its finding.
- Focus, the status bar's findings press from another tab: Focus comes forward scrolled to the section, open, with its first group open.
- A project board card with a finding (BTTD's field finding in research-hub, or any record the audit names): the red chip with the triangle and the count beside the hub chip, same height; hover: "1 finding" then the cut message.
- That record's page: the red edge, "FINDINGS" in the field-label style with the triangle, ink lines, accent place, Mute on hover.
- Apps, Settings (a setting with a finding, a list, the scope bar), a collection whose file is missing, Career with a website finding, Present's Overview with a too-tall slide: each line at its view's row size and colour as listed above.

## Verification after the last change

Run from the worktree under `nice -n 10`, vitest at `--maxWorkers 2`.

| Check | State | Command and output |
| --- | --- | --- |
| prettier | DONE | `npx prettier --check` over the 31 files this round changed and `Apps.svelte` again after its last comment edit: "All matched files use Prettier code style!" |
| eslint | DONE | `npx eslint` over the changed `.ts` and `.svelte` files: no output, exit 0 |
| ASCII gate | DONE | the spec's perl command over `src tests config` (the tree has no `bin`; `find` with `bin` prints "bfs: error: bin: No such file or directory"): no output, exit 0 |
| YAML parses | DONE | `yaml.safe_load` over `config/text/views/system/audit.yml`, `config/options/behavior.yml`, `config/defaults/behavior.yml`, `config/text/views/boards/focus.yml`: ok for each |
| npm run check | DONE | "COMPLETED 4841 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| folder-check | DONE | `sh utils/tree/folder-check.sh`: no output, exit 0 |
| unused exports | DONE | `sh utils/unused-exports.sh` against `../migration-O232-base/unused-exports.txt`: the only lines that differ are the moved files' existing lines, `model-entities.ts: Chip` now at `entities/model-entities.ts`, and `audit.svelte.ts: AuditKind` now at `findings/audit.svelte.ts`. No new unused export |
| npm run diagrams | DONE | exit 0; `docs/diagrams/layer-views.*` and `layers.*` rewritten (FindingsGroup gone, `finding-lines.ts` added) |
| tests/checks | DONE | `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2`: "Test Files 23 passed (23); Tests 345 passed, 9 skipped (354)" (the skips: `OCULUS_TEST_HUB` is not set). After the last comment edit in `Apps.svelte`: `tests/checks/source/comment-width.test.ts tests/checks/diagrams/`, "Test Files 3 passed (3); Tests 50 passed (50)" |
| Tests importing a changed file, and the guarded ones | DONE | found with `grep -rl` over `tests` for each changed module, the fixture `workbench-fixture.ts` and its importers, G140's Career test and G1's mute row: `tests/data/sources/config/workspace-layer.test.ts tests/routes/edit/audit-mute.test.ts tests/data/shapes/catalog-files/vocab.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/server/machine/usage/logged-out.test.ts tests/state/system/settings/row-writer.test.ts tests/state/system/settings/editor-saved.test.ts tests/state/system/config/sparse-card.test.ts tests/state/workbench/options-pages.test.ts tests/routes/sessions/website.test.ts`: "Test Files 11 passed (11); Tests 266 passed (266)". No test imports a `.svelte` file this round changed except through `workbench-fixture.ts` (Item.svelte) |
| Looks | NOT DONE | the spec bars a builder from running a page; see "Looks owed at landing" |
| No process left running | DONE | every `node`, `vitest` or `svelte` process's working folder from `lsof -a -p <pid> -d cwd`: none in `migration-O232` |

How often the last round ran: `npm run check` three times, `tests/checks` four times, the related tests twice. The first `tests/checks` run stopped on `FocusFindings.svelte` declaring `kept` twice (a prop and the new function, now `keptButton`), the second on a `RecordPage.svelte` comment past column 100 and the diagrams not yet regenerated; the third passed, and the fourth followed the unused-exports check, which named `FindingRun`, a new export with no importer (now module-private), and the comment and word edits that remove "the group Muted". No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npx vitest run` with no file).

## Files and line counts

This round's 31 files, `wc -l`: `Ticker.svelte` 427, `ticker-rows.ts` 98, `TickerGroup.svelte` 191, `FocusFindings.svelte` 316, `finding-lines.ts` 168 (new), `KeyChoice.svelte` 71, `Focus.svelte` 490, `tab.ts` 329, `state/boards/focus.ts` 831, `status.ts` 693, `FoldHead.svelte` 116, `GroupHead.svelte` (comment), `FindingLine.svelte` 171, `FindingsMark.svelte` 60, `FindingsSection.svelte` 69, `MuteFinding.svelte` 59, `RecordPage.svelte` 129, `RecordCard.svelte` 426, `findings.svelte.ts` (comment), `groups.ts` (comment), `Career.svelte` 234, `Tile.svelte` 248, `Apps.svelte` 297, `Item.svelte` 396, `List.svelte` 290, `ScopeBar.svelte` 254, `Collection.svelte` 513, `config/text/views/boards/focus.yml` 176, `config/text/views/system/audit.yml`, `config/defaults/behavior.yml` 1044, `config/options/behavior.yml` 2195 (both behavior files have those lengths at the base). Deleted: `src/lib/views/boards/focus/findings/FindingsGroup.svelte`. Largest component: `Collection.svelte` 513 of 520. `src/lib/views/boards/focus/findings/` holds 3 items.

Paths: every file is under the round's paths (`src/**` of O232's brief, `src/lib/ui/display/ticker/**` for the general `lead`, `link`, `onlink` and `runEnd`, `config/text/**`); `config/defaults/behavior.yml` and `config/options/behavior.yml` are in O232's brief ("What is on the tree"), changed here only for the words of the muted line.

## Raise sites given an owner

Unchanged by this round and by the landing fixes (`git diff --stat HEAD` over `src/lib/data/snapshot src/lib/data/sources src/lib/server/content/audit src/lib/server/root` names only an import line of `normalise-parts/retrieval.ts`). File findings (`record` set at the raise site; the hub name written by `partFindings`, `src/lib/data/snapshot/hubs/merge.ts:306`, and by `src/lib/server/root/watch/build.ts:122` for a repository's project):

- `src/lib/data/snapshot/validate.ts`: `projectRecord` :50; manifest findings :115, :168, :188, :219, :238, :371, :410; collection field findings :287 (`recordOf`); a reference :466; registry rows :516, :545.
- `src/lib/data/snapshot/validate-kinds.ts`: :29 (`recordAbout`), :49, :70.
- `src/lib/data/snapshot/schema/check.ts:427`: an entry of a checked document, through the document's `owner`.
- `src/lib/data/snapshot/schema/run.ts`: :218 (an entry of a collection), :590 (a project's file).
- `src/lib/data/sources/collections.ts:367`: an entry of a collection file.
- `src/lib/data/sources/documents/places.ts:167`: a project's places.
- `src/lib/data/sources/documents/feeds.ts`: the lead findings by the feed's primary key.

Audit findings (`record` written with the hub at `src/lib/server/content/audit/rules.ts:340-344`): `projects.ts` project findings :147, :198, :216, :231, :247, :259, :305, :368, :393, :430, :479, :508, :521, entry findings :161, :567, :579, :588, :599; `freshness.ts:143`.

Findings with no record, each about no one record: a file that does not parse, a schema block, a collection's own list entry, the config findings, the apps findings, the workspace file's findings, the deck findings, the docs findings, the Career source findings, the audit's hub-wide kinds. Each goes to the workspace, Oculus, its folder or its hub by `findingOwner`.

## Kind files of the card

`RecordCard.svelte:347` draws `<FindingsMark about={findingsOf} />`. Hands its record: `ProjectCard.svelte` (`projectAbout`), `EntryCard.svelte` (every collection, people included), `VenueCard.svelte`, `DatasetCard.svelte`, `DomainCard.svelte`, `LineCard.svelte`, `LeadCard.svelte` (`leads`), `RadarCard.svelte` (`radar`), `PostCard.svelte` (`linkedin`). Hands none, being no record of a hub's file: `ArchivalCard`, `OrphansCard`, `NoFundingCard`, `LiteratureCard`, `InboxCard`, `CareerCard`, `Gallery`. Pages handing `findingsOf` to `RecordPage`: `Project`, `Entry`, `Person`, `Post`.

## Doc text

The docs are not written by the step. The current lines, printed with `sed -n <line>p` this round, and what each should read:

- `docs/HELP.md:45`: "- Eleven views exist once: Settings, Focus, Usage, Live HPC, Findings, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is." Should read: "- Ten views exist once: Settings, Focus, Usage, Live HPC, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is."
- `docs/HELP.md:101`: "... the command center, the tasks, the quick add, the Awaiting box, the band and the lanes." Should read: "... the command center, the tasks, the findings, the quick add, the Awaiting box, the band and the lanes."
- `docs/HELP.md:386`: "- The entries of a file with no primary key are read-only, and the Findings view offers Set as primary key on it." Should read: "- The entries of a file with no primary key are read-only, and its finding in Focus's findings section offers Set as primary key on it."
- `docs/HELP.md:540-546`, the section "Findings", should read:

  ```
  ### Findings

  The problems found in the hubs' files and the configuration, each with its file and line, and what the audit finds a hub is missing, are drawn where they belong: a record's findings as a red chip with their count on its card, each message in the chip's hover, and as a section at the top of its page; a setting's finding under its row in Settings, and a finding of the scope's file that no setting covers under the scope bar; an app's under its row in Apps, and a folder that is no app as its own row, saying "not an app"; a slide drawn taller than its frame as a line under its tile in Present; a missing collection file at the top of its view; a website file at the top of Career. Every open finding is also in Focus's findings section: one line per record on the left, one per hub, the workspace, Oculus or a folder on the right, each opening to its findings, with the muted findings last. The status bar counts the open ones and opens that section.

  - Each convention under `audit:` ([the hub's settings](data-map.md#the-hubs-settings)) applies once the hub sets it.
  - Mute, on any finding's line, writes the finding's signature to `audit_ignore:` in the open workspace file's `settings:`; a muted finding leaves every count and every place but the line of muted findings in Focus.
  - A website finding of a generated file that differs is drawn at the top of Career, whose toolbar holds Write the website while `website.cv_sections` holds a section, `website.cv_lists` a row, every key of `website.cv_fields` a word, `website.paper_fields` a row and `website.paper_list` a word.
  ```
- `docs/data-map.md:15`: "A finding is a fault in a hub's files that oculus reports in the Findings view, with the file and the line." Should read: "A finding is a fault in a hub's files that oculus reports with the file and the line, on the record it is about and in Focus's findings section."
- `docs/decks.md:13` ends: "... a fault oculus reports in the Findings view, with the file and the line." Should end: "... a fault oculus reports with the file and the line in Focus's findings section."
- `docs/apps.md:119`: "A fault makes the folder no app; the Findings view names it as `apps[<name>]` with a sentence. An unknown `glyph` is the one fault that still offers the app." Should read: "A fault makes the folder no app; Apps lists the folder as its own row, named by the folder, saying "not an app", with each finding under it, and Focus's findings section names it as `apps[<name>]`. An unknown `glyph` is the one fault that offers the app all the same."
- `docs/apps.md:846`, the last cell: "look for `apps[<name>]` in Findings" should read "look for the folder's row in Apps, or `apps[<name>]` in Focus's findings section".
- `docs/apps.md:860`, the last cell: "read `apps[<name>]` in Findings" should read "read the lines under the app's row in Apps".
- `docs/templates.md:79`: "(the Findings view's Set as primary key" should read "(the Set as primary key of the file's finding in Focus's findings section".
- `README.md:51`: "- **System**: change settings and look at oculus itself: its views, pages, processes, status, findings, audit and the history of its writes." Should read: "- **System**: change settings and look at oculus itself: its views, pages, processes, status and the history of its writes."

## Data change

Files outside the repository that name the view `findings`; none was opened (the spec bars `~/.oculus/` and any hub), so what each holds is not verified:

- `~/.oculus/layouts.json`: a saved layout made from the shipped System page holds the tab entry `{ "view": "findings", "pinned": true }`, and a page's view list may name `findings`. The landing removes those entries once (`grep -n '"findings"' ~/.oculus/layouts.json`).
- A hub's `.oculus/config.yml` overriding `counts` whole with a `findings` row: that row is a config finding. The landing takes it out where one exists.
- A workspace file or hub setting whose `focus.sections` leaves out `findings`: the section is not drawn there; add `findings` to draw it.
- `~/.oculus/page-state.json` may hold, in a Focus tab's state, fold keys written by the round-1 build. An `opened` entry `findings:muted` keeps its meaning (the muted line open; `git show HEAD:src/lib/state/boards/focus/tab.ts` line 75 put that key in `opened` too). A `closed` entry `findings:<group>` of a group the reader closed is not read, since every findings key is now looked up in `opened` (`tab.ts:71-73`), and `foldToggled` (`tab.ts:86-93`) leaves it in place. It changes nothing drawn; the landing may drop such entries once.

## Wrong premises

- The step's usage line: gmail refreshing with two logged out gives "refreshing", not "ok"; gmail running gives "ok".
- `Listing.svelte` shows a set of projects, no record, so it hands none to its page.
- The docs findings are about config documents, not records.
- No check raises a finding about a LinkedIn post; the post card and page hand their record all the same.
- The Apps view has no line per root, so a finding about a root's apps folder is drawn in Focus only.

## First runs on the base copy, and the round-1 case programs

The runs of every case on the unchanged tree, and the case programs run on the round-1 tree, are recorded in the report as the wip commit holds it: `git show HEAD:.scratch/migration/agents/reviews/O232-report.md`, sections "The round's case program", "The step's cases on the built tree" and "First runs on the base copy". They ran before the landing fixes: since then the missing-collection case matches by file, not by scope alone, and the four placement test files those sections name are deleted. This round changes drawing only, apart from the fold of the findings groups (`tab.ts`), which `npm run check` and the Focus state tests above cover.

## History-words grep

`git diff -U0 HEAD` over this round's files, its added comment lines, against `\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands|\b[OQDZXG][0-9]+[a-z]?\b|20[0-9][0-9]-[0-9][0-9]`: one hit, `/** Draw the warning glyph before the message. */` (`FindingLine.svelte`), an order on the line.

## Commands that wrote files

Every edit of the source, config and this report was made with the Edit and Write tools. Besides those:

- `rm src/lib/views/boards/focus/findings/FindingsGroup.svelte`.
- `npx prettier --write src/lib/ui/display/ticker/ticker-rows.ts src/lib/views/shared/card/record/findings/FindingLine.svelte`, after the check flagged both (line breaks only; the diff was read against a copy in the session's scratch folder).
- `npm run diagrams` wrote `docs/diagrams/*`.
- Shell redirects wrote run outputs and file lists to the session's scratch folder `/private/tmp/claude-502/s/422489677454/scratchpad/` only.
