# O229 report

NOT DONE: the brief is not finished. The data layer (the walk, the hub rule, the shipped schemas, the schema merge, the new findings, the link and person-folder removal) is built and its new tests pass, but these are not built: the one Add form (item 7), the new-entry / make-folder / attach-folder / detach-folder writes and their apps API (items 7, 12), every UI part of open item 934 except the person page and the entry page's folder (Settings "New entries" rows, the Files folder menu, the Attach picker, Show What Points Here, the card and page Make Folder / Detach items, the Processes groups, the section-heads audit), the two-writing-collections question, the shipped leads schema, `docs/templates.md`, `docs/apps.md`, `README.md` 92-93, `npm run diagrams`, and the rewrite of the tests that still encode `manifest_fields` and `new_project_dir`. 119 tests in 28 files are red on this tree (listed below). The step needs another builder round.

## Open items of the state file

Not repeated here: this round did not open `orchestrator-state.md` (the brief's paths exclude the ledger beyond this report), so no open item is quoted from it. Not verified.

## The cases' first run (on the base tree 16f162022)

Every new test file was copied into a copy of the base tree laid by a case-run program (`git show 16f162022:<path>`) and run there with vitest before the code it tests was changed.

- Which hub a record belongs to, the six cases (`owner-cases.ts` on the base copy, run earlier in this task): 1 and 2 gave `["research-hub:tool"]` with no finding, the project inside research-hub's folder not read at all; 3 (`hub: other`) and 4 (`hub: nosuch`) gave the record under research-hub with the finding "hub: key hub is not declared by the schema of this file"; 5 (inner hub) gave `["research-hub:tool"]`, `inner:q` not read; 6 (no primary) gave `["tool:tool"]`, its write refused only because `routeRefusal` (server/edit/writes/hubs.ts) knows no hub `tool`.
- `tests/data/hubs/workspace-projects.test.ts` on base: 4 failed, e.g. "is the hub's one project, read once, when the hub's walk meets it first, the folder named directly".
- `tests/data/sources/manifests/manifests.test.ts` on base: every walk row failed; the failing line of the hub rows is `AssertionError: expected [] to deeply equal [ 'hub:a', 'hub:b', 'hub:beta', ...]` (base finds no project without `scan:`); the funding folder row `expected [ 'a', 'b' ] to deeply equal [ 'a', 'b', 'x', 'y' ]`; the event row `expected [ 'seen', 'talk', 'went' ] to deeply equal [ 'poster', 'seen', 'talk', 'went' ]`; the no-tier rows `TypeError: Cannot read properties of undefined (reading 'tier')`.
- `tests/data/sources/collection-schema.test.ts` (G168) on base: `TypeError: shippedSchema is not a function` (the base has no shipped schemas).
- `tests/data/sources/new-entry-folders.test.ts` (G13) on base: the file fails to load (base has `scan.ts`, no `new_entry_folders`).
- H2 cases (`cases-added.ts` on base, earlier in this task): the row `{ field: status, options: [a, b] }` gave no status field; with `type: text` it gave `{"field":"status","type":"text","options":["a","b"]}`.
- Two `tasks` collections (base): flagged `["tasks"]` with the finding "tasks is already set on the entry tasks; that entry is the one read". The question to the user is not built.

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| H1 registry words, shipped schemas found by word | done | `npx vitest run tests/data/sources/collection-schema.test.ts`: 7 passed |
| H2 choice lists per kind, options-only row, other keys a finding | done (leads not shipped, see below) | collection-schema.test.ts rows 4 and 5 pass |
| H2 leads `open, applied, declined` | NOT DONE | see "wrong or impossible" |
| H3 G168 test | done | collection-schema.test.ts |
| Which hub a record belongs to (walk and collection reader) | done | `tests/data/hubs/workspace-projects.test.ts`, 6 hub cases pass |
| No-primary write refused naming the record | NOT DONE | refused today only by `routeRefusal` ("server.workspace.no_hub_named"), which names the hub part, not the record |
| `hub` field on the shipped project schema, choices the hubs | done | `foreign_key: hubs`; workspace-projects.test.ts case 3 |
| Item 1 ids and the findings `no_id`, `id_unusable`, `id_twice`, `collection_unlisted` | done | manifests.test.ts rows |
| Item 1 Make Folder a Project writes `id:` | NOT DONE | no Make Folder write exists |
| Item 5 `link:` removed but venues; `url` web only; entry page reads its own folder | done | `npm run check` 0 errors; `showActions`/`ownFolder` in entry-actions.ts |
| Item 5 person `folder` removed, box removed | done | `grep -n folder src/lib/state/boards/person.ts` prints nothing |
| Item 5 presented event with no folder is a finding | done | manifests.test.ts "an event to present..." |
| Item 7 one Add form | NOT DONE | |
| Item 12 apps API | NOT DONE | |
| Item 13 demo hub | done | `tests/checks/config/integrity.test.ts`: 7 passed |
| Item 13 tests encoding `manifest_fields`, `new_project_dir` | NOT DONE | manifest-fields.test.ts, writes.test.ts:188, hub-vocab.test.ts, board-new-project.test.ts, config-value.test.ts:414, templates.test.ts:75, markdown-created.test.ts:218, keys.test.ts:135 |
| Item 14 data change | listed below, not applied (no hub data is written by a builder) | |
| Item 15 docs | NOT DONE | `docs/templates.md` still holds `scan:` (line 46), `new_project_dir` (58), `manifest_fields` (894) |
| Item 16 comments | partly | the stale `data/sources/manifests.ts` and scan comments named in this report's file list are fixed; `manifest_schema` comments remain in writes.ts:12, writes/manifest.ts:8,89,110, state/forms/schema.ts:71,78,136, selectors.svelte.ts:571, validate.ts:64, snapshot/schema/manifest.ts:1, editor-target.ts:7, payload.ts:7, tones.ts:202, new-project.ts:2, writes.svelte.ts:618, NewIdeaForm.svelte:19,22,86 |
| UI of open item 934 | NOT DONE except the person page and the entry page's folder | |
| prettier | done | `prettier --write` then `--check` on the changed .ts/.svelte files |
| eslint | done | `npx eslint` on the changed files: no output |
| ASCII gate | done | the gate printed 0 lines |
| `npm run check` | done | `COMPLETED 4812 FILES 0 ERRORS 0 WARNINGS` |
| `sh utils/unused-exports.sh` | not run | |
| `npm run diagrams` | not run | tests/checks/diagrams/diagrams.test.ts: 3 failed |
| Related tests | RED | `npx vitest run tests/data tests/checks tests/state/boards tests/state/sources tests/routes/docs tests/views/shared tests/views/boards tests/routes/sessions tests/state/forms`: Test Files 28 failed, 111 passed; Tests 119 failed, 2099 passed, 9 skipped |

Red files of that run, with their failing counts: schema-rules.test.ts 42, hub-portfolio.test.ts 15, imports/order.test.ts 7, terminal-chat.test.ts 6, manifest-fields.test.ts 6, references.test.ts 6, compose.test.ts 5, decks.test.ts 5, tree/size.test.ts 3, diagrams.test.ts 3, board/items.test.ts 2, hub-vocab.test.ts 2, collections.test.ts 2, tree/boundaries.test.ts 2, templates.test.ts 2, config.test.ts 2, and one each in choices.test.ts, board-rules.test.ts, board-new-project.test.ts, resources.test.ts, catalog-files/vocab.test.ts, self.test.ts, source/keys.test.ts, source/history.test.ts, source/comment-width.test.ts, source/catalog-file-keys.test.ts, imports/cycles.test.ts, diagrams/palette.test.ts. Their causes were not read in this round. Number of runs of the last round: 1.

## Files with line counts

`git diff --stat 16f162022`: 131 files changed, 2105 insertions, 2760 deletions, plus the new files. New: config/schemas/collections/ (15 files), src/lib/data/sources/config/settings/folders.ts 220, src/lib/data/sources/records/hub.ts 209, src/lib/data/sources/records/manifests.ts 667, tests/data/sources/collection-schema.test.ts 156, tests/data/sources/new-entry-folders.test.ts 153, tests/fixtures/hubs/demo/.oculus/data/projects/projects.yml 6, tests/fixtures/hubs/demo/talks/poster-robust-embeddings-under-shift/project.yml 10. Removed: config/schemas/manifest-schema.yml, config/options/schemas/manifest-schema.yml, src/lib/data/sources/config/settings/scan.ts, src/lib/data/sources/manifests.ts, tests/data/sources/scan.test.ts. Largest changed sources: data/index.ts 861, server/content/docs.ts 863, portfolio.ts 865, selectors.svelte.ts 876, model-entities.ts 874, tests manifests.test.ts 863; none over the 880 / 520 limits (`wc -l` over the changed files). The ledger files briefs/O229.md, briefs/O229-cases.md and guarded.md differ from the base in the worktree; this round did not write them.

## Data change (research hub and repositories; not applied)

- Each `project.yml` with no `id:` gets `id: <its folder name>`.
- `scan:` and `new_project_dir` in `.oculus/config.yml` are replaced by `new_entry_folders` (projects research, personal, software at their present places; funding at `funding/` with `folder_by_default: true`).
- Each `link:` naming a folder moves: the folder gets a `project.yml` with `id:`, `collection:` and the entry's fields, and the row leaves the collection file.
- The five people's `folder:` is removed.
- Collection `schema:` blocks keep only hub-added fields and options-only rows.
- `.oculus/data/projects/projects.yml` is made with the rows of `manifest_fields` as its `schema:`.
- `tools/manuscript` gets a `project.yml` with `tier: software`.
- The bioinformatics runs are split per open item 932 (2); ENW-XS gets `funding/2026-nwo-enw-xs/` (932 D3).
- Each upcoming or planned event with `role: present` gets a folder, or it becomes the new finding.

## Doc text (docs/HELP.md, docs/data-map.md; never written)

- HELP.md:129 says New project writes `<folder>/<id>/project.yml` under the tier's folder; the place is now `new_entry_folders`.
- HELP.md:144 names `manifest-schema.yml` and `manifest_fields`; the form is the shipped projects schema plus the `schema:` of projects.yml.
- HELP.md:456 describes the person page; its supervision folder block is gone.
- data-map.md:67 `scan:`, :77 `new_project_dir:`, :124 `manifest_fields:` are removed keys.
- data-map.md:390 says manifests are found by walking `scan:`; the walk goes through the hub and every workspace folder.
- data-map.md:392 says an entry names its folder in `link:`; a record's folder is its own folder.
- data-map.md:394 names `manifest-schema.yml` and `manifest_fields`.

## Section heads

Not checked in this round.

## Judgment calls

- A row of `projects.yml` wins over a folder with the same id; the folder gets the `id_twice` finding.
- `readOtherHub` takes only `workspaceFolders` and `primaryHub` from the workspace it is given; the server passed the whole primary portfolio, which overwrote the other hub's own collections list.
- The projects file is checked by the schema check as a list of projects held to the project form; a hub `schema:` row may be an options-only row `{field, options}`.
- `findings.manifests` words: "{0} has no id"; "{0} and {1} both hold the id {2}; {1} is not read"; "{0} names the collection {1}, which this hub does not list".
- The `new_entry_folders` place findings name the setting only.
- An event's folder finding: "the event {0} is one to present and has no folder for its slides and notes; Make Folder for Entry gives it one".
- The audit's "link path missing" check is removed with `link:`.
- A hub task's agent starts in the host's own folder when the entry is read from one (a funding scheme's subtask included); the funding `link:` folder is gone.
- Group by Owner places a collection entry at its own folder only.
- `lead` is not required in the shipped academic schemas; `themes` is not shipped for venues or datasets.
- The rest stand as in the earlier hand-back: each hub's build walks the whole workspace and keeps its own records; a hub folder is never a record; the watcher watches every workspace folder.

## Visible changes

- Person page: before, a "Supervision folder (path)" block under the card for a person with `folder:`; after, no block.
- Entry page and card: before, Show in Files and Open Workbench for every path in `link`, `url` or `folder`, a file selected in the page's Files tab; after, one Show in Files and one Open Workbench for the entry's own folder, none for an entry that is a row.
- Findings: before, a `project.yml` whose id was not its folder name was a finding; after, it is the record of its id, and "{file} has no id" is new.
- Audit: before, "link path missing: {path}"; after, gone.

## Wrong or impossible in the brief

- H2 leads: leads are a feed whose file a scout writes with no schema, addressed by the `primary_key:` its collections entry names (`feedPrimaryKey`). A shipped leads schema merged into that file makes `keyFaultOf` (model-collections.ts) return `{ cause: 'none', named }`, so every lead write would be refused. The vocabulary `lead_statuses` (config/catalogs/vocab.yml:169) also holds `closed` and `dismissed`, which the ruled list leaves out. Shipping the leads schema needs a ruling on how a feed with a shipped schema is keyed.
