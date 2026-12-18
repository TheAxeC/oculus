# O229 report

Everything in the brief is done. The brief and the send-back disagree on one point: brief item 15 says not to write `docs/HELP.md` and `docs/data-map.md`, and send-back item 7 asks for their lines. I wrote them, as the send-back asks. The section "Doc text" lists what was written.

## Open items of the state file

`sed -n 191,195p .scratch/migration/orchestrator-state.md` (the worktree's copy, at base 16f162022) prints the heading "## Open items (only what Axel must rule on; ...)", one paragraph of rule text, then "## Closed items". There is no entry under it. This step raises none.

## The cases' first run (on the base tree 16f162022), beside their run on the built tree

The first run is carried from the previous round. Each new test file was copied into a copy of the base tree (`git show 16f162022:<path>`) and run there before the code it tests was changed.

The built-tree runs come from one command, `env -u TMPDIR nice -n 10 npx vitest run tests/data/sources/manifests tests/data/hubs/workspace-projects.test.ts tests/data/sources/collection-schema.test.ts tests/routes/hubs/hub-routing.test.ts tests/state/forms/new-entry.test.ts tests/state/shared/hubs.test.ts tests/routes/hubs/record-folders.test.ts tests/checks/config/integrity.test.ts --reporter verbose`. It printed "Test Files 11 passed (11)" and "Tests 175 passed | 7 skipped (182)".

**The demo hub with `scan:` removed**
- Base: there was no case run for it; base reads the demo through `scan:`.
- Built: `integrity.test.ts > the demo hub > validates with no findings` and `holds exactly what a second count of the tree finds` both pass.
- Built: `workspace-projects.test.ts > is the hub's one project, read once, when the hub's walk meets it first, the folder named directly` passes, and so does its "through a link" row.

**A `project.yml` with no id, one whose id is not its folder name, and one naming a collection**
- Base: every walk row of `manifests.test.ts` failed, for example `AssertionError: expected [] to deeply equal [ 'hub:a', 'hub:b', 'hub:beta', ...]`.
- Built: `manifests.test.ts` rows "a project.yml with no id as no record...", "a project.yml whose id is not its fol..." and "a folder naming a collection the hub ..." pass.

**A funding folder with `collection: funding`**
- Base: `expected [ 'a', 'b' ] to deeply equal [ 'a', 'b', 'x', 'y' ]`.
- Built: the row "a funding folder naming its collectio..." passes.

**A record's folder inside another record's folder**
- Base: failed with the other walk rows.
- Built: the row "a record's folder inside another rec..." passes.

**A hub folder inside a workspace folder, and a workspace folder inside another**
- Base: failed with the other walk rows.
- Built: the rows "a folder holding .oculus/config.yml i..." and "a workspace folder inside another as ..." pass.

**The event row**
- Base: `expected [ 'seen', 'talk', 'went' ] to deeply equal [ 'poster', 'seen', 'talk', 'went' ]`.
- Built: the row "an event to present with no folder as..." passes.

**A collection's `schema:` adding `grant`, and the project form (G168)**
- Base: `TypeError: shippedSchema is not a function`.
- Built: all 7 rows of `collection-schema.test.ts` pass, among them "a funding file adding the field grant..." and "the project form: the shipped project...".

**H2 options-only row, and the same row with `type: text`**
- Base: the row `{ field: status, options: [a, b] }` gave no status field. With `type: text` it gave `{"field":"status","type":"text","options":["a","b"]}`.
- Built: the rows "a hub row setting the choice list of ..." and "the same row with type text: a findin..." pass.

**Which hub a record belongs to, cases 1 to 6**
- Base, case 1: `["research-hub:tool"]`.
- Base, cases 3 and 4: the record stayed under research-hub with the finding "hub: key hub is not declared by the schema of this file".
- Base, case 5: `inner:q` was not read.
- Base, case 6: the write was refused only by the hub part.
- Built: every row of `workspace-projects.test.ts > which hub a record belongs to` passes:
  - "is the hub whose folder holds it...";
  - "is the primary hub for a project outside every hub";
  - "is the hub its hub: names...";
  - "is no hub, with a finding naming the file and the hub, for a hub: naming no hub";
  - "is the inner hub for a project with no hub: in the folder of a hub inside a hub";
  - "is no hub with no primary, for a project outside every hub".
- Built: `hub-routing.test.ts > refuses a record that belongs to no hub in a workspace with no primary, naming the record and its folder, and writes nothing (C16)` passes.

**Two `tasks` collections in one hub**
- Base: flagged `["tasks"]`, with the finding "tasks is already set on the entry tasks; that entry is the one read".
- Built: `new-entry.test.ts > addTask > with two tasks collections in one hub, none picked / the first picked / the second picked, writes to the collection picked or asks which` passes, and so does "with one tasks collection, none picked".
- Built: `hubs.test.ts > offer the collections of 'two collections of one kind in one hu...'` and "two in the primary beside one in anot..." pass.

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| 1 ids from `id:`, `no_id`, `id_unusable`, `id_twice`, `collection_unlisted` | done | manifests.test.ts rows (above) |
| 1 Make Folder a Project writes `id:` | done | `make.test.ts` 'makes a project' expects `manifest.id === 'f'`: 35 passed; `record-folders.test.ts > writes Make Folder a Project's id from the row's id` passes |
| 2 `scan:` removed | done | `grep -rn "scan:" docs README.md config src tests` shows no settings key (the matches are local variables named `scan`) |
| 3 one projects reader | done | hub.ts / manifests.ts; workspace-projects.test.ts |
| 4 shipped schemas and the G168 merge | done | collection-schema.test.ts, 7 passed |
| 5 link fields (`link:` kept on venues only); person folder removed | done | `grep -rn "link" config/schemas/collections/` shows `link` only in venues.yml:20 |
| 6 `new_entry_folders` and the Settings "New entries" rows; "Inside a project's folder" section | done | `config/options/sources.yml:14` "section: New entries", lines 180, 192, 198 "section: Inside a project's folder"; `new-entry-folders.test.ts` passes |
| 7 one Add (box "Give it a folder" and Folder) | done | `entry-add.test.ts`: 61 passed with `writes.test.ts`; the new row "asks the box and the Folder from the setting of the hub the box opens on, and sends the place only while the box is ticked..." passes; record-folders.test.ts Add rows pass |
| 8 Make Folder for Entry, Attach Folder to Entry..., Detach Folder, with their words and refusals | done | the record-folders.test.ts rows listed above all pass |
| 9 Show What Points Here | done | `state/sources/explorer/view/owned.ts`; read, its look at landing |
| 10 section heads | done, no view changed | section "Section heads" |
| 11 Processes groups | done | processes.ts, ProcessTable, Processes.svelte; read, its look at landing |
| 12 apps API (`new-entry` with `folder`, `new-idea` removed, the three moves) | done | apps.ts OPEN_WRITES / CONFIRMED_WRITES; docs/apps.md rows |
| No-primary write refused naming the record | done | hub-routing.test.ts C16 row (above) |
| Two writing collections asked | done | new-entry.test.ts, hubs.test.ts rows (above); LeadCard / lead-apply.ts `applyTargets` |
| 13 test hubs and the tests that encoded `scan:`, `manifest_fields`, `new_project_dir`, `id_not_folder` | done | `grep -rn -i "manifest_fields\|new_project_dir\|manifest-schema\|manifest_schema" docs README.md src config tests` prints nothing |
| Leads statuses (send-back ruling) | already true at base | `git show 16f162022:config/catalogs/vocab.yml` line 170: `declined: { color: "#ea580c", lead_closed: true, lead_declined: true }`; no leads schema shipped |
| 14 data change | listed below, not applied | builders write no hub data |
| 15 docs | done | section "Doc text" |
| 16 comments | done | the `grep` above prints nothing; comment-width check green |
| prettier | done | `npx prettier --check` over the 283 changed files: "All matched files use Prettier code style!" |
| eslint | done | `npx eslint` over the changed .ts/.svelte: exit 0, no output |
| ASCII gate | done | the spec's gate over src, tests, config: 0 lines |
| `npm run check` | done | "COMPLETED 4822 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| `sh utils/unused-exports.sh` | done, one changed line | compared with the base's list (made by running the script on `git archive 16f162022` in scratch): the only differing line is `src/lib/server/edit/writes.ts`, whose facade list loses `createIdea` and `newIdea` and gains `folderMoveWrite` (see judgment calls) |
| `npm run diagrams` | done | exit 0; `docs/diagrams/` regenerated; `tests/checks/diagrams/` green in the checks run |
| `sh utils/tree/size-check.sh` | done | exit 0 |
| Last round, non-slow | green | `env -u TMPDIR nice -n 10 npx vitest run --tagsFilter '!slow' --exclude 'tests/checks/**' --maxWorkers=4`: "Test Files 329 passed / 114 skipped (443)", "Tests 4324 passed / 1542 skipped (5866)" |
| Last round, slow | green | the same with `--tagsFilter slow --testTimeout 20000` (package.json `test:slow`): "Test Files 134 passed / 309 skipped (443)", "Tests 1542 passed / 4324 skipped (5866)" |
| Last round, checks | green | `env -u TMPDIR nice -n 10 npx vitest run tests/checks --testTimeout 0 --hookTimeout 0 --maxWorkers=4` (package.json `test:checks`): "Test Files 23 passed (23)", "Tests 345 passed / 9 skipped (354)" |

**Runs of the last round.** There were three runs, one per tier, and each was green the first time. The three tiers together cover every test file, so they include every file in the related list below.

**Related test files.** The list is `grep -rlF <module path>` under `tests/` for each of the 137 changed or moved `src/lib` modules, 225 test files in all:

checks/config/arrangements.test.ts, checks/config/config-folder.test.ts, checks/config/config.test.ts, checks/config/integrity.test.ts, checks/config/templates.test.ts, checks/diagrams/diagrams.test.ts, checks/source/keys.test.ts, checks/tree/boundaries.test.ts, data/helpers/files/languages-join.test.ts, data/helpers/hub-names.test.ts, data/hubs/connection-keys.test.ts, data/hubs/deck-globs.test.ts, data/hubs/decks.test.ts, data/hubs/hub-folders.test.ts, data/hubs/hub-portfolio.test.ts, data/hubs/self.test.ts, data/hubs/website-files.test.ts, data/hubs/workspace-projects.test.ts, data/run-chain.test.ts, data/shapes/catalog-files/vocab.test.ts, data/snapshot/cluster-folder.test.ts, data/snapshot/normalise.test.ts, data/snapshot/relation-shapes.test.ts, data/snapshot/resources.test.ts, data/snapshot/schema-rules.test.ts, data/snapshot/tier-stage.test.ts, data/sources/career.test.ts, data/sources/collection-schema.test.ts, data/sources/collections.test.ts, data/sources/config/boards.test.ts, data/sources/config/catalog/options-schema.test.ts, data/sources/config/layers/hub-vocab.test.ts, data/sources/config/settings/new-entry-folders.test.ts, data/sources/config/settings/shown-statuses.test.ts, data/sources/documents/docs.test.ts, data/sources/documents/places.test.ts, data/sources/feeds.test.ts, data/sources/manifests/clones.test.ts, data/sources/manifests/hub-files.test.ts, data/sources/manifests/manifests.test.ts, data/sources/manifests/project-fields.test.ts, data/sources/present.test.ts, data/sources/registries.test.ts, data/website/cv-fields.test.ts, data/website/paper-fields.test.ts, routes/docs/audit.test.ts, routes/docs/deck.test.ts, routes/docs/docs.test.ts, routes/docs/primary-key.test.ts, routes/docs/wallpaper.test.ts, routes/edit/apps/app-gate.test.ts, routes/edit/apps/app-setting.test.ts, routes/edit/audit-mute.test.ts, routes/edit/config-key.test.ts, routes/edit/config-value.test.ts, routes/edit/deck-slides.test.ts, routes/edit/rail.test.ts, routes/edit/roots.test.ts, routes/edit/undo/config-save.test.ts, routes/edit/undo/hub-settings.test.ts, routes/edit/undo/undo.test.ts, routes/edit/undo/user-key.test.ts, routes/edit/write.test.ts, routes/files/file-undo.test.ts, routes/files/history.test.ts, routes/files/project-files.test.ts, routes/git/clone.test.ts, routes/git/deposit.test.ts, routes/git/zenodo.test.ts, routes/hubs/hub-deck-writes.test.ts, routes/hubs/hub-routing.test.ts, routes/hubs/hub-secrets.test.ts, routes/hubs/hub-undo.test.ts, routes/hubs/hub-writes.test.ts, routes/hubs/make.test.ts, routes/hubs/record-folders.test.ts, routes/hubs/settings-secrets.test.ts, routes/machine/commands.test.ts, routes/machine/hpc.test.ts, routes/machine/recover.test.ts, routes/sessions/latex.test.ts, routes/sessions/terminal-actions.test.ts, routes/sessions/website.test.ts, server/accounts/connect/account-rows.test.ts, server/accounts/connect/git/routes.test.ts, server/accounts/connect/oauth.test.ts, server/accounts/mail/routes.test.ts, server/core/changes.test.ts, server/core/credentials.test.ts, server/edit/app-store.test.ts, server/edit/config-key.test.ts, server/edit/config-value.test.ts, server/edit/deck/deck-acts.test.ts, server/edit/deck/deck-globs.test.ts, server/edit/feeds.test.ts, server/edit/lines.test.ts, server/edit/literature.test.ts, server/edit/writes-collection.test.ts, server/edit/writes.test.ts, server/files/workspace/folder-settings.test.ts, server/files/workspace/workspaces.test.ts, server/git/deposit/compare/check-runs.test.ts, server/git/deposit/compare/checks.test.ts, server/git/deposit/compare/code-tree.test.ts, server/git/deposit/deposit-commit.test.ts, server/git/deposit/deposit-compare.test.ts, server/git/deposit/deposit-index.test.ts, server/git/deposit/deposit-remote.test.ts, server/git/deposit/deposit-rows.test.ts, server/git/deposit/deposit.test.ts, server/git/deposit/reproduced.test.ts, server/git/deposit/zenodo-copy.test.ts, server/git/git-scan-depth.test.ts, server/machine/apps/host-manager.test.ts, server/machine/apps/tools/language-features.test.ts, server/machine/apps/tools/languages.test.ts, server/machine/apps/tools/tasks.test.ts, server/machine/apps/tools/terminals/terminals-page.test.ts, server/machine/debug/channel.test.ts, server/machine/hpc/clusters/cluster-row.test.ts, server/machine/hpc/clusters/setup.test.ts, server/machine/hpc/submit.test.ts, server/machine/lsp/choices.test.ts, server/machine/pty/agent-pane.test.ts, server/machine/pty/channel-resize.test.ts, server/machine/pty/channel.test.ts, server/machine/pty/ended.test.ts, server/machine/runs/commands/placeholders.test.ts, server/machine/runs/commands/run.test.ts, server/machine/runs/recover/access.test.ts, server/machine/runs/recover/plan.test.ts, server/machine/runs/recover/runs.test.ts, server/machine/runs/recover/safety.test.ts, server/machine/runs/recover/sources.test.ts, server/machine/runs/schedules/commands.test.ts, server/machine/runs/schedules/file.test.ts, server/machine/runs/schedules/record.test.ts, server/machine/runs/schedules/run.test.ts, server/machine/runs/schedules/waiting.test.ts, server/root/hooks-server.test.ts, server/root/no-workspace.test.ts, server/root/process/config-cache.test.ts, server/root/watch/deck-folders.test.ts, server/root/watch/glob-drop.test.ts, server/root/watch/settings-watch.test.ts, server/root/watch/website-watch.test.ts, server/root/workspace-follow.test.ts, server/sessions/hooks.test.ts, server/sessions/transcript-routes.test.ts, shell/commands/debug/debug-toolbar.test.ts, shell/keys/clone-rows.test.ts, shell/rail/schedule-dialog.test.ts, state/boards/board/board-new-project.test.ts, state/boards/board/board-rules.test.ts, state/boards/board/exclude.test.ts, state/boards/board/items.test.ts, state/client/created-ids.test.ts, state/client/held-unsaved.test.ts, state/client/socket.test.ts, state/client/terminal/terminal-close.test.ts, state/feeds/literature-merge.test.ts, state/feeds/radar-words.test.ts, state/forms/choices.test.ts, state/forms/entry-save.test.ts, state/forms/form-draft.test.ts, state/forms/new-entry.test.ts, state/forms/page-entry.test.ts, state/forms/record-values.test.ts, state/forms/referrers.test.ts, state/sessions/list-order.test.ts, state/sessions/served-roots.client.test.ts, state/sessions/source/draft-entry.test.ts, state/sessions/source/website-store.test.ts, state/sessions/terminal/chain-marker.client.test.ts, state/sessions/terminal/ending.client.test.ts, state/sessions/terminal/grid-size.test.ts, state/sessions/terminal/matchers.client.test.ts, state/sessions/terminal/reading-tab.test.ts, state/shared/hub-words.test.ts, state/shared/hubs.test.ts, state/sources/clone-after.test.ts, state/sources/clone.test.ts, state/sources/fs-root-left.client.test.ts, state/sources/notes-folder.test.ts, state/sources/registries/browser.test.ts, state/sources/registries/venue-words.test.ts, state/sources/repositories/changes/limited.test.ts, state/sources/repositories/changes/owner-rows.test.ts, state/sources/repositories/changes/untracked.test.ts, state/sources/settings-readers.test.ts, state/sources/workspaces-real.test.ts, state/system/apps-tools/decorations.client.test.ts, state/system/apps-tools/languages.client.test.ts, state/system/apps-tools/scm.client.test.ts, state/system/apps/app-keys.test.ts, state/system/apps/contributions.test.ts, state/system/apps/document.test.ts, state/system/apps/flows.test.ts, state/system/apps/methods.test.ts, state/system/apps/page-commands.client.test.ts, state/system/apps/shell.test.ts, state/system/apps/store-cache.test.ts, state/system/config/sparse-card.test.ts, state/system/deposit-route.test.ts, state/system/entry-forms.test.ts, state/system/lsp/edits.test.ts, state/system/schedule-lines.test.ts, state/system/settings/cluster-rows.test.ts, state/system/settings/hub-scope.test.ts, state/system/settings/machine-section.test.ts, state/system/settings/row-writer.test.ts, state/system/settings/theme-groups.test.ts, state/workbench/layout/folder-opener.test.ts, state/workbench/navigation/notice-sources.test.ts, state/workbench/navigation/registry-glyphs.test.ts, state/workbench/options-pages.test.ts, ui/html.dom.test.ts, views/boards/focus/rows.test.ts, views/shared/changes/discard-untracked.test.ts, views/shared/changes/untracked-writes.test.ts, views/shared/explorer/add-app.test.ts, views/shared/explorer/opening-apps.test.ts, views/shared/forms/entry-add.test.ts, views/sources/repositories/diff/diff-read.test.ts, views/system/workbench/scopes.client.test.ts.

**Causes of the red tests of the previous round, each read and fixed.**
- **Tests that still encoded the old form.** These are rewritten to the new form:
  - `manifest-fields.test.ts` becomes `project-fields.test.ts`, now read through `projectFields` and the build's findings;
  - `templates.test.ts`, `reader.test.ts`, `clone-exclude.test.ts`, `sparse-card.test.ts`, `workspace-findings.test.ts`, `hub-folders.test.ts`, `hub-secrets.test.ts`, `deck.test.ts`, `routes/edit/config-key.test.ts`, `credentials.test.ts`, the zenodo fixture and `markdown-created.test.ts`, whose `scan:` lines are removed;
  - `collection-schema.test.ts`;
  - `keys.test.ts`, which loses the `scan.ts` row.
- `writes.test.ts > the id, which no write sets`: the old words said the id is the folder's name, which is no longer true. The expectation now holds the new `server.yml:565` words.
- `entry-add.test.ts`:
  - the stub gains `fs.roots` and `selectors.hubVocabs`;
  - each expected field list gains the box and the Folder;
  - the `asked` helper shows a box and a conditional line;
  - one row is added for the setting and the place sent.
- **Layer and order checks.**
  - The views now reach the hub lists through `state/shared/page/hub-lists.ts`.
  - The shell reaches the writing targets through `state/forms/new-entry.ts`.
  - The folder-move writers move from `server/files/project/` to `server/edit/records/`, since they import `server/edit`.
- **Duplication.** `missingFolders` is now one function, in records.ts, imported by record-undo.ts.
- **Comment width.** The 15 lines are rewrapped.
- **Timeouts.** hub-portfolio, self, config-save, website, deposit-rows, deck-folders, cycles, catalog-file-keys and history failed only with "Test timed out in 5000ms" in a full run that ignored the tiers' timeouts. Each is green in its own tier above.
- **Diagrams and palette.** Fixed by `npm run diagrams`.

## Files with line counts

`git diff --stat 16f162022`: 258 files changed, 10042 insertions(+), 10325 deletions(-). That count includes the regenerated `docs/diagrams/` and the two ledger files the orchestrator changed (`briefs/O229.md`, `guarded.md`), neither of them written by me.

**New** (`wc -l`):

| File | Lines |
|---|---|
| config/schemas/collections/academic/applications.yml | 22 |
| config/schemas/collections/academic/education.yml | 38 |
| config/schemas/collections/academic/events.yml | 29 |
| config/schemas/collections/academic/funding.yml | 33 |
| config/schemas/collections/academic/tasks.yml | 18 |
| config/schemas/collections/literature/literature.yml | 20 |
| config/schemas/collections/pillars/domains.yml | 12 |
| config/schemas/collections/pillars/pillars.yml | 14 |
| config/schemas/collections/projects/projects.yml | 118 |
| config/schemas/collections/registries/data.yml | 57 |
| config/schemas/collections/registries/organisations.yml | 12 |
| config/schemas/collections/registries/people.yml | 25 |
| config/schemas/collections/registries/resources.yml | 13 |
| config/schemas/collections/registries/statements.yml | 13 |
| config/schemas/collections/registries/venues.yml | 26 |
| src/lib/data/sources/config/settings/folders.ts | 223 |
| src/lib/data/sources/records/hub.ts | 217 |
| src/lib/data/sources/records/manifests.ts | 670 |
| src/lib/data/sources/records/project-rows.ts | 148 |
| src/lib/server/edit/block/block-edit.ts (moved) | 343 |
| src/lib/server/edit/block/block-render.ts (moved) | 86 |
| src/lib/server/edit/block/block-source.ts (moved) | 162 |
| src/lib/server/edit/records/record-undo.ts | 233 |
| src/lib/server/edit/records/records.ts | 773 |
| src/lib/state/shared/page/hub-lists.ts | 65 |
| src/lib/state/sources/explorer/view/owned.ts | 78 |
| src/lib/state/system/config/other-rows/entry-folder-rows.ts | 96 |
| src/lib/views/shared/forms/entry/entry-folder.ts | 124 |
| src/lib/views/shared/forms/entry/FolderMoveAsk.svelte | 62 |
| src/lib/views/shared/forms/entry/project-add.ts | 127 |
| src/lib/views/system/workbench/settings/other-rows/NewEntryRows.svelte | 133 |
| tests/data/sources/collection-schema.test.ts | 150 |
| tests/data/sources/config/settings/new-entry-folders.test.ts | 173 |
| tests/data/sources/manifests/hub-files.test.ts | 112 |
| tests/data/sources/manifests/project-fields.test.ts | 191 |
| tests/fixtures/hubs/demo/.oculus/data/projects/projects.yml | 6 |
| tests/fixtures/hubs/demo/talks/poster-robust-embeddings-under-shift/project.yml | 10 |
| tests/routes/hubs/record-folders.test.ts | 455 |

**Removed:**
- config/schemas/manifest-schema.yml
- config/options/schemas/manifest-schema.yml
- src/lib/data/sources/config/settings/scan.ts
- src/lib/data/sources/manifests.ts
- src/lib/views/boards/projects/NewIdea.svelte
- src/lib/views/shared/forms/NewIdeaForm.svelte
- tests/data/sources/config/layers/manifest-fields.test.ts
- tests/data/sources/scan.test.ts
- the three `server/edit/block-*.ts` files (moved, see above)

**Sizes.**
- Largest changed sources: data/index.ts 880, selectors.svelte.ts 853, model-entities.ts 874, portfolio.ts 865, docs.ts 863, writes.svelte.ts 855, writes.ts 812, bodies.ts 811.
- Largest Svelte files: Palette.svelte 514, Tree.svelte 497, ProjectCard.svelte 488.
- None is over 880 / 520 (`wc -l` over the changed files), and `sh utils/tree/size-check.sh` exits 0.
- `server/edit/` holds 9 items, and `state/shared/page/` holds 6.

## Data change (research hub and the repositories; not applied)

- Each `project.yml` with no `id:` gets `id: <its folder name>`.
- `scan:` and `new_project_dir` in `.oculus/config.yml` are replaced by `new_entry_folders`:
  - projects research, personal and software at their present places;
  - funding at `funding/` with `folder_by_default: true`.
- Each `link:` that names a folder moves: the folder gets a `project.yml` with `id:`, `collection:` and the entry's fields, and the row leaves the collection file.
- The five people lose `folder:`.
- Each collection file's `schema:` keeps only the fields its hub adds, plus the options-only rows.
- `.oculus/data/projects/projects.yml` is made, with the rows of `manifest_fields` as its `schema:`.
- `tools/manuscript` gets a `project.yml` with `tier: software`.
- The bioinformatics runs are split per open item 932 (2).
- ENW-XS gets `funding/2026-nwo-enw-xs/` (932 D3).
- Each upcoming or planned event with `role: present` gets a folder, or else it raises the new finding.

## Doc text (written)

**`README.md:93`**
- Before: "Oculus writes the folder's `.oculus/project.yml`."
- After: "Oculus writes the folder's `.oculus/project.yml`, whose `id:` is the folder's name; the project is named by that id from then on, and renaming the folder does not change it."

**`docs/HELP.md`**
- 129: New project now opens the Add box. It holds the fields of the projects schema, the hub when the board takes projects of more than one, then the box "Give it a folder" and the Folder, which start from the tier's row of `new_entry_folders`.
- 144: the Editor's controls are the fields of the record's schema, meaning the shipped fields with the file's `schema:` added. For a project, that is the projects schema with the rows of the hub's projects file.
- 207-208 (new):
  - "Attach Folder to Entry..." gets a bullet saying what it picks, what it moves, and where it is not offered;
  - "Show What Points Here" gets a bullet saying its muted label is the collection's rail name, or Project, and that it is kept per tab.
- 458: the sentence "A student's supervision folder is its block." is removed, since the person's folder is gone.
- 516 (new): the "New entries" rows: one per collection the hub lists without the feeds, one per tier for projects ("Projects, research"), each with its place and the box.
- 557-558 (new): Processes shows App programs first, then one group per terminal headed "<terminal> | <n> processes" with Stop, then Other processes. Each group has its own table and sort, and its fold is kept per tab.

**`docs/data-map.md`**
- The key block drops `scan`, `new_project_dir` and `manifest_fields`, and adds `new_entry_folders` and `deposit.shown_statuses`. It now matches HUB_LIST exactly, checked by `comm`.
- 203: "ninety keys" are read from the primary's file alone, with the missing keys added; "the other 63 keys".
- 363: the section column names the projects schema's `sections:`.
- 389-395: three paragraphs replace the lines on `scan`, `link:` and the manifest schema:
  - the walk through the hub and every workspace folder;
  - the id from `id:`;
  - `collection:` and `hub:`;
  - the shipped projects schema plus the `schema:` of the projects file.
- 399: the `id` row reads "the project's id, written once when the project is made, read-only".

**`docs/templates.md`**
- The settings and project templates carry `new_entry_folders` in place of `scan:` and `new_project_dir`, and `id:` on `project.yml`.
- The projects file template is new.
- The funding, events, education and applications templates lose their `schema:` `link` row and the `link:` line of their example entry.
- The events template gains a comment that a talk to present has a folder of its own, made by Make Folder for Entry, and that without one it is a finding.
- The projects file paragraph names "Make Folder for Entry".

**`docs/apps.md`**
- The `new-entry` row gains `folder? {root?, path}`.
- The `new-idea` row is removed.
- `make-folder`, `attach-folder` and `detach-folder` rows are added, each one asking first.
- The sentence on the 409 refusal when there is no primary, naming the record, is added, along with a refusals bullet.

`grep -rn -i "scan:\|manifest_fields\|new_project_dir\|manifest-schema\|manifest_schema\|new-idea\|createIdea\|supervision folder\|link path" docs README.md src config tests --exclude-dir=diagrams` finds only `new-idea-candidate` (the radar format's word) and local variables named `scan`.

## Section heads

**Rule 933 (a):** TreeSection is for a pane of rows that are selected and walked as a tree; GroupHead is for a page of content read in place. Every importer was read, and each already follows the rule, so no view changed.

**GroupHead (pages read in place), kept:**
- shell/rail: ScheduleList, UpdateTray
- career: Career
- present/arrange: Group
- boards: Editor; focus Band and Lanes; Listing; Projects
- feeds: Inbox, Leads, Linkedin; radar Bucket and Radar
- AccountSetup, GitSteps
- Venues
- Pillars
- AuditSection, Findings
- Keys
- hpc: Capacity, Login, Quota, Recent (not written: O233 holds them)
- AppHosts, Processes
- Usage
- status: Gallery, Hooks, Status
- Catalogue, settings List

**TreeSection (tree rows), kept:**
- latex: Commands, Structure, Symbols
- DepositList, DepositZenodo
- Customizations, SessionList
- changes: Graph, Changes, Branches, Stashes, Tags, Worktrees
- explorer: Section
- AppSource, RepoList
- debug: Breakpoints, CallStack, LoadedSources, Variables, Watch
- workbench: Pages, Workbenches

## Judgment calls

**The two docs.** The brief and the send-back clash on `docs/HELP.md` and `docs/data-map.md`. I followed the send-back and wrote both.

**Visible wording**
- The Attach picker's title reads "Attach Folder to Entry: {folder}".
- A target that a hub holds two of is labelled "{hub} | {rail name}".
- "Other processes" uses the GroupHead count.
- The new `id_read_only` sentence reads "the id is the key every link to the project names; the form does not change it".
- The events template comment and the person sentence removed from HELP.md:458 follow from item 5.

**Add, Attach and Processes behaviour**
- Each Processes table keeps its own sort under the key `sorts`; the old `sort` key is no longer read.
- QuickPick gains `group` and `empty`.
- Attach offers no feed collections and no collections without a `primary_key`.
- A projects Add with no tier gets the default tier.
- Chips fields are asked as a multi-pick.
- The required reminder shows on tier and stage.
- The Lit Watch Idea opens the Add box.

**Where code sits**
- The folder-move writers sit in `server/edit/records/` (records.ts, record-undo.ts), because they call the entry and manifest writers of `server/edit`, which `server/files` may not import.
- The three `block-*.ts` files moved into `server/edit/block/`, so that `server/edit` stays at 10 items or fewer.
- The views read the hub lists through `state/shared/page/hub-lists.ts`, which takes the hub vocabularies. The layer table lets a view reach those data helpers only through state.
- The palette takes `taskTargets`, `targetWords` and `collectionsKeyed` from `state/forms/new-entry.ts`, since the shell row allows `state/forms/new-entry`.

**Exports**
- `writes.ts` re-exports every body parser under its own name. `folderMoveWrite` joins that list in place of `newIdea`. It is the one name on the unused-exports line that differs from the base.
- Exports used only inside their own file are no longer exported: `collectionSchema` and `folderOfRecord` (collections.ts), `placeProblem` and `PlaceProblem` (folders.ts), `placeOf` and `isRecordId` (manifests.ts), the five move functions (records.ts), `FolderPlace` (bodies.ts), `openPage` (entry-add.ts) and `projectRowsOfHub` (hub.ts).
- `project-fields.test.ts` now reads the rows through `projectFields` and the findings through the build.

**Tests and docs**
- `make.test.ts` checks the data file with `toHaveProperty('entries')`, because a template that adds no field has no `schema:`.
- data-map line 203 and its key block also gained `deposit.shown_statuses` and the right counts, which were wrong before this step.
- The guarded test paths that moved:
  - `record-folders.test` is now in `tests/routes/hubs/`;
  - `new-entry-folders.test` is now in `tests/data/sources/config/settings/`;
  - the hub-files rows of `manifests.test` are now `hub-files.test.ts`.
- The G128 text in `guarded.md` still names `manifest_fields`. It is in the ledger, which I may not edit.

## Visible changes, before and after

- **Board, New project.** Before: its own form. After: the Add box, with the projects schema's fields, the hub when there is more than one, then "Give it a folder" and the Folder.
- **Lit Watch, Idea.** Before: the New project form. After: the Add box of a project, filled with the paper's id, title and spark.
- **Every collection's Add.** Before: only the schema's fields. After: the schema's fields, then "Give it a folder" (ticked by the collection's setting) and the Folder (starting at its place followed by the key typed).
- **Settings, Sources.** Before: a "Project scan" section holding `scan`, `new_project_dir`, `project_docs`, `code_dir` and `deck_dir`. After:
  - a "New entries" section, with one row per collection and one per project tier, each with a place and a box;
  - an "Inside a project's folder" section with `project_docs`, `code_dir` and `deck_dir`.
- **Card and page menus.** Before: no move items. After: Make Folder for Entry on an entry that is a row, and Detach Folder on one read from its own folder, with the question "Make Folder for {title}" or the Detach question first.
- **Files, folder menu.** Before: Make Folder a Hub... and Make Folder a Project. After: also Attach Folder to Entry..., whose picker has the placeholder "Pick the entry to give this folder", entries under each collection's rail name, and the empty state "Every entry has a folder".
- **Files toolbar.** Before: no toggle. After: the Show What Points Here toggle; while it is on, a record's folder shows a muted label with the collection's rail name, or Project.
- **Processes.** Before: one table, with terminals mixed in. After: "App programs", then one group per terminal, its strip reading "{terminal} | {n} processes" with Stop, then "Other processes". Each group has its own table and sort, and folds.
- **Palette, Add Task.** Before: the first tasks collection of the hub was taken. After: with two in one hub, a second list names each "{hub} | {rail name}".
- **Lead card, Applied.** Before: the first applications collection. After: with two in one hub, one item per collection.
- **Apps panel.** Before: words for `new-idea`. After: words for `new-entry` with a folder, plus the three moves.
- **Write refusal with no primary hub.** Before: the hub part was named. After: "{record} in the folder {folder} belongs to no hub, since it lies outside every hub and the workspace has no primary hub, so it is not written; ..." (`server.yml:638`), status 409.
- **Project form id help and refusal.** Before: "the id is the name of the folder...". After: "the id is the key every link to the project names; the form does not change it".
- **new_idea_tip.** After: "Add a project, as a row of the projects file or in a folder of its own".
- **Findings.**
  - Before: a `project.yml` whose id was not its folder name was a finding. After: it is the record of its id.
  - "{file} has no id", the id-twice finding, the collection-unlisted finding and the event-without-folder finding are new.
  - The audit's "link path missing" finding is gone.
- **Person page.** Before: a "Supervision folder (path)" block. After: no block.
- **Entry page and card.** Before: Show in Files and Open Workbench for every path in `link`, `url` or `folder`. After: one of each, for the entry's own folder only.

## Wrong or impossible in the brief

- **HELP.md and data-map.md.** Brief item 15 and its Cases section say these two are not written, while send-back item 7 asks for their lines. Both are written. If the lines should not have been written, those hunks of HELP.md and data-map.md come out at landing.
- **The leads statuses.** Send-back line 7 says `declined` "is added" to `lead_statuses`. It was already there at base: `git show 16f162022:config/catalogs/vocab.yml` line 170 reads `declined: { color: "#ea580c", lead_closed: true, lead_declined: true }`. Nothing was changed for it, and no leads schema is shipped, as ruled.
