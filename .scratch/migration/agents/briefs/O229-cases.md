# O229, the ruling on the builder's hand-back

Rules file: `.scratch/migration/agents/spec.md`. The brief `agents/briefs/O229.md` stands, with these rulings (ruling 938 in `plan.md`'s Rulings) on the report `agents/reviews/O229-report.md`. Build the whole brief under them.

## H1, how a shipped schema is found

The registry words gain `statements`, `events`, `education`, `applications`, `tasks` and `projects`, in `REGISTRY_WORDS` (`src/lib/data/model/model-collections.ts`) and on their lines of `config/defaults/sources.yml`, the `projects` line item 3 adds included. The flags stay as they are, each still read by its feature. Every shipped schema is found by its registry word alone, never by the collection's key (G131). The events rule of item 5 (936 (9)) finds events by the registry word `events`. The test hubs' own `collections:` lists carry the same words. Where a guarded entry or a page names the registry words as a list, it is brought in line (`docs/templates.md` among the paths; `docs/data-map.md` and `docs/HELP.md` lines go to the report's "Doc text" section as item 15 says).

## H2, the choice lists of shipped select fields

- Each kind's shipped schema holds its own choice list for each select field oculus ships (H2a (b)).
- The shipped status lists are, in this order:
  - funding: in-prep, planned, submitted, contributing, awarded, rejected, withdrawn, stopped
  - applications: active, applied, interview, offered, accepted, not-applied, declined, rejected, withdrawn
  - events: upcoming, planned, completed, cancelled, not-attending
  - education: ongoing, planned, completed, cancelled
  - tasks: doing, todo, done, dropped
  - statements: draft, ready
  - leads: open, applied, declined
- A hub's collection file may hold a row `{ field: <a shipped select field>, options: [...] }` that sets that field's choice list for that hub (H2b (a)). The row sets the list only: any other key on it is a finding naming the file and the field, and the shipped field stands. Item 4's "a hub row naming a field oculus ships is a finding" holds for every other row.
- Cases added: a hub row `{ field: status, options: [a, b] }` in a funding file: the funding status offers a and b; the same row with `type: text` added: a finding naming the file and `status`, the shipped field used with its shipped list.

## A second writing collection in one hub

A hub holding two collections flagged `tasks`, or two flagged `lead_applications`, is asked which one a palette task or a lead's Applied writes into, offered the same way the hub is offered today, each choice named by the collection's name as the rail shows it. Today the first is taken and the second never receives an entry (`addTask` in `src/lib/state/forms/new-entry.ts`, `applyFromLead` in `src/lib/views/shared/card/feed/lead-apply.ts`). Cases added: two `tasks` collections in one hub: the palette asks which, and the task lands in the one picked; one: no question, as today.

## H3

The schema merge's guarded entry is G168 in `agents/guarded.md`; the brief now says G168.

## Which hub a record belongs to

With `scan:` removed, the walk finds records with no hub attached. Each record's hub is decided by this rule (Axel's ruling 920, decisions 4 and 5), which O229 builds in the walk and the collection reader:

- A record whose `project.yml` holds `hub: <key>` belongs to the hub with that key. A `hub:` naming no hub of the workspace is a finding naming the file and the key, and the record is read under no hub. A hub's key is unique in the workspace; two hubs with one key is a finding.
- A record with no `hub:` key belongs to the nearest hub whose folder holds the record's folder.
- A record with no hub above it belongs to the workspace's primary hub. With no primary hub it belongs to no hub, and a write to it is refused with a message naming the record.
- A hub inside another hub's folder owns the records inside its own folder that have no `hub:` key.

In this step a hub is still what it is today: a workspace folder holding `.oculus/config.yml` (`src/lib/server/files/workspace/folders.ts:198`), and its key is that folder's name in the workspace file. A hub inside another hub's folder is therefore a workspace folder inside another. `hub` is a field of the shipped project schema (item 4), a select whose choices are the workspace's hubs, so a `project.yml` holding it raises no unknown-key finding and its form offers it. Cases added: a project folder inside research-hub's folder: research-hub's; a project in a workspace folder outside every hub: the primary hub's; the same with `hub: other` where `other` is a second hub: `other`'s; `hub: nosuch`: the finding; a hub inside a hub with a keyless project inside the inner one: the inner hub's; no primary hub and a project outside every hub: no hub, and Add or an edit on it refused.
