# O229 send-back

Your report leaves these items of the brief unbuilt, with no run or reference that proves any of them cannot be built as written. Build every one of them in the same worktree, under the same brief (`agents/briefs/O229.md`) and cases ruling (`agents/briefs/O229-cases.md`), then write the report again at the same path, whole, in the same shape. The size of the work, the time it takes and "it did not fit" are not reasons to hand an item back; a shortcut or a narrower reading of an item is a finding.

## The ruling on the leads statuses

Leads get no shipped schema. The lead statuses are open, applied, closed and dismissed, plus declined: `declined` is added to `lead_statuses` in `config/catalogs/vocab.yml`, and `closed` and `dismissed` stay. Leads stay keyed by their `primary_key:` as now, so no lead write is refused.

## Unbuilt items

1. The one Add form (item 7).
2. The writes for a new entry, Make Folder, Attach Folder and Detach Folder, with their apps API (items 7 and 12), Make Folder a Project writing `id:` (item 1) among them.
3. The refusal of a write when the workspace has no primary hub, naming the record, not only the hub part.
4. Every visible part of open item 934 not yet built: the Settings "New entries" rows, the Files folder menu, the Attach picker, Show What Points Here, the Make Folder and Detach items on the card and the page, the Processes groups, and the section heads by one rule.
5. The question to the user when two collections of one kind (two writing collections) are set, in place of the finding alone.
6. The rewrite of every test that still encodes `manifest_fields` or `new_project_dir` (manifest-fields.test.ts, writes.test.ts, hub-vocab.test.ts, board-new-project.test.ts, config-value.test.ts, templates.test.ts, markdown-created.test.ts, keys.test.ts), and every other red file your run listed: each of the 119 failing tests in 28 files is read for its cause and fixed, never loosened.
7. The docs: `docs/templates.md`, `docs/apps.md`, `README.md` lines 92-93, and the lines of `docs/HELP.md` and `docs/data-map.md` your report lists.
8. The comments that still name `manifest_schema`, at the places your report lists (item 16).
9. `npm run diagrams`, and `sh utils/unused-exports.sh`.

## Before you report

Run every check of the brief's "Verify before you report" over the files the step changes, and the related tests your report ran, and quote the lines they print. The report opens with NOT DONE only if an item is still unbuilt, each with the run or the reference that proves it cannot be built as written.
