# Data map

The [templates](templates.md) give every file with its keys and a comment on each, and [Help](HELP.md) describes the views that draw them.

## Contents

[TOC]

---

## The files

A folder is a hub when its `project.yml` (or `.oculus/project.yml`) says `collection: hubs`; the record's `id:` is the hub's key, which names it everywhere, and the hub's settings are `.oculus/config.yml` in that folder. A workspace's primary hub is the one its `primary:` names ([The workspace file](#the-workspace-file)), and it holds what belongs to you and to this machine. Each path below is relative to the hub, unless the key named beside it moves the file.

A finding is a fault in a hub's files that Oculus reports in the Findings view, with the file and the line.

| File | What it holds | Moved by |
|---|---|---|
| `project.yml` | the hub's record: `collection: hubs`, its key as `id:`, its `title:`, its `note:`, and under `repository:` where it is kept on its remote | |
| `.oculus/config.yml` | the hub's settings | |
| `.oculus/local.yml` | this machine's values, kept out of git | |
| `.oculus/workspaces/<name>.yml` | one workspace: its folders, its primary hub and its settings | |
| `.oculus/bookmarks.yml` | your bookmarks of the Files view | `bookmarks` |
| `.oculus/schedules.yml` | the schedules of the update tray | `schedules` |
| `.oculus/tasks/<task>.md` | the steps of one update task (`litwatch`, `scout`, `linkedin`, `inbox`), which a Claude session follows | |
| `.oculus/data/<kind>/<file>.yml` | the data file of one collection, at Oculus's default path | `collections` |
| `.oculus/data/academic/career.yml` | the career file | `career_file` |
| `<folder>/project.yml` or `<folder>/.oculus/project.yml` | the manifest of one project | |
| `deck/` | the hub's own deck, a `present.yml` and its slide files ([Decks guide](decks.md)) | `portfolio_deck` |
| `.oculus/notes/` | the notes, one Markdown file each, and `order.json`, their order in the Notes list | |
| `.oculus/memories/` | the pictures of the Memories view | `memories_dir` |
| `.oculus/wallpaper/` | the wallpaper images | `wallpaper_dir` |
| `.oculus/apps/<name>/` | one app of this machine ([Apps guide](apps.md)) | `apps_dir` |
| the LinkedIn folder | the posts of the LinkedIn view, in the folder the key names | `linkedin_dir` |

A repository of the workspace may hold its own `.oculus/` folder:

| File | What it holds |
|---|---|
| `.oculus/project.yml` | the repository's manifest, a project like any other |
| `.oculus/settings.yml` | `languages:`, the editor options per language, as the records of `editor.languages` take them |
| `.oculus/commands.yml` | the named commands, each `{ name, run, cwd, depends_on, default, problemMatcher }`, or a `type` an app defines in place of `run` |
| `.oculus/launch.yml` | `configurations:`, the debug configurations, each `{ name, type, request, program, cwd, before }`. The `type` `rite` runs a program of cathedra's rite language under Oculus's adapter `rite_dap`, and any other `type` takes the arguments of the app's debugger beside them |
| `.oculus/cpp.yml` | `configurations:`, the compile configurations clangd is started with, each `{ name, compile_commands, fallback_flags }` |
| `.oculus/app-data/<name>.json` | the store of an app the repository holds, written by Oculus |

`~/.oculus/` is Oculus's machine state, which Oculus writes there, or where the keys of `local.yml` put it:

- the change log;
- the local history;
- the approvals;
- the language servers' state;
- the schedules' run record;
- the stores of the machine's apps.

The Files view's menu of a folder writes these files, each from its template:

- Make Folder a Hub... writes the hub's record `project.yml` with the key you give it, `.oculus/config.yml`, the hub files you tick (`local.yml` with its `.gitignore`, `schedules.yml`) and the data files of the collections you tick.
- Make Folder a Project writes `.oculus/project.yml` with the folder's name as its `id:`. It writes nothing when that name holds `/` or `:`, or when a project of the hub the folder belongs to holds that id already, and says which.
- Make Folder a Git Repository runs `git init`.
- Add Repository Configuration... writes the ticked ones of a repository's missing `settings.yml`, `commands.yml`, `launch.yml` and `cpp.yml`.

## The hub's settings

`.oculus/config.yml` may set these 153 keys. Oculus skips any other key and reports it as a finding.

```yaml
portfolio_deck:           # the folder of the hub's own deck, a place: `{ root: <workspace folder>, path: <path inside it> }`
collections:              # the data files, the registries and the feeds, each a key, a file (a place) and the fields of what it is
chat_context:             # the collections whose files a chat's index holds for the hub
feed_registries:          # the registry words of the collections whose files are feeds, each read by its feed view
leads_run_word:           # the word a line of the leads feed's meta.log holds after its date for a run of the position scout
update_tasks:             # the update tasks the update tray offers, in the tray's order
project_docs:             # the documents a project card marks a project for, each a file of the project and its label
code_dir:                 # the folder of a project that holds its code, relative to the project folder
deck_dir:                 # the folder of a project that holds its deck, relative to the project folder
new_entry_folders:        # where the folder of a new entry of each collection is made (a place), and whether Add gives it one at first (by collection; for projects, by tier)
linkedin_dir:             # the website's LinkedIn folder, a place: `{ root: <workspace folder>, path: <path inside it> }`
linkedin_idea_prefix:     # the start of a LinkedIn file name that marks an idea not yet posted
career_file:              # the career file, a place: `{ root: <workspace folder>, path: <path inside it> }`
memories_dir:             # the pictures of the Memories view, a place: `{ root: <workspace folder>, path: <path inside it> }`
wallpaper_dir:            # the wallpaper images, a place: `{ root: <workspace folder>, path: <path inside it> }`
secrets_dir:              # the folder that holds the hub's secrets, a place `{ root, path }`
notes_dir:                # the folder that holds the hub's notes, a place `{ root, path }`
bookmarks:                # where your bookmarks are kept, a place: `{ root: <workspace folder>, path: <path inside it> }`
schedules:                # where the schedules are kept, a place: `{ root: <workspace folder>, path: <path inside it> }`
apps_dir:                 # where the machine's apps are kept, a place: `{ root: <workspace folder>, path: <path inside it> }`
wallpaper.image:          # the wallpaper shown: <hub key>/<file>, or random
docs:                     # the hub's documents, each listed in a group of the view catalogue, its `path` a place
counts:                   # the views that draw a count, and where
palette:                  # the colour token each hex is drawn as (by word)
stages:                   # the stages of projects, with their words and flags (by word)
forms:                    # the forms of a project's output (by word)
chips:                    # the chips of projects, with their words and glyphs (by word)
statuses:                 # the statuses of collection entries, with their colours and flags (by word)
lead_statuses:            # the statuses of Position Leads, with their flags (by word)
focus_clusters:           # the clusters the Focus lanes are grouped in, in drawing order (row by row)
focus_lanes:              # the Focus lanes, in order, with what a move onto each writes (whole)
fund_stages:              # the stages stacked in the Focus Funding column, in order (whole)
position_stages:          # the stages stacked in the Focus Job applications column, in order (whole)
teaching_stages:          # the stages stacked in the Focus Teaching & supervision column, in order (whole)
focus_lane_tones:         # the colour of each collection lane bar of Focus (by word)
facet_tones:              # the colour of each filter group of a board's bar (by word)
tiers:                    # the kinds of project a manifest's tier names (by word)
deposit_statuses:         # the statuses of a project's code deposit, with their words and flags (by word)
reproduced_statuses:      # the statuses of a project's reproduction, with their words and flags (by word)
research_audit:           # the tiers the audit's research rules skip (by word)
roles:                    # your roles on a project, highest first (whole)
categories:               # the categories a project is filed under, each with its colour (by key)
deck_order:               # the order a deck places the categories in (whole)
rail_color:               # the colour of a project board's rail count (the hub's value)
leads_fit:                # the fit colours of the Position Leads (by word)
data_access:              # the colour of a dataset's access chip (by word)
venue_categories:         # the categories of venues, in order (whole)
pillar_kinds:             # the kinds of pillar lines, in order (whole)
venue_tiers:              # the tiers of venues, in order (whole)
venue_ranks:              # the colour of a venue's rank tag, by a fragment of its quartile (by word)
venue_costs:              # the colour of a venue's cost tag, by a fragment of its fee text (by word)
venue_biennial:           # the texts that say a venue runs every other year (whole)
venue_no_jif:             # the texts a venue's jif is written as when it has no impact factor (whole)
radar_buckets:            # the buckets of Lit Watch, in order (whole)
radar_relevance:          # the words a Lit Watch entry's relevance takes, closest first, with their colours (by word)
ticker_categories:        # the command center's deadline groups, with their words (by word)
slurm.resource:           # the clusters Live HPC polls, in order
slurm.cluster_folder:     # the folder on the cluster a Submit copies a project's code to and runs its job in
slurm.unsent:             # the globs of the code folder's files a Submit does not copy to the cluster
slurm.log_dirs:           # where the log of a finished job is looked for under its working folder, in order
slurm.scratch_roots:      # each cluster's per-job scratch folder, by its key in slurm.resource
clusters.key_type:        # the type of the key Account setup makes for a cluster
clusters.key_file:        # the path of that key, with {type} and {resource} put in
connections.failures:     # the rows that tell a failed ssh or git connection apart (by kind)
sign_in:                  # the providers you sign in with: google, microsoft and git hosts (by key)
recover.node_download:    # the folder of Node.js's releases Recover's cluster side downloads from
recover.data_dir:         # the folder under the home folder that holds the datasets, here and on every cluster
recover.partitions:       # the Slurm partition of Recover's jobs, by cluster
lint.writing_skip:        # the files the writing rules skip
lint.writing_glyphs:      # the files the writing rules let draw arrows as icons
audit.required_files:     # the files the audit asks a project to hold; their `folders` are places
audit.required_sections:  # the headings a project's file must hold while a manifest key has a value; their `folders` are places
audit.stage_folders:      # the folders a project at a stage is kept under; their `folders` are places
audit.markers:            # the open markers the audit looks for in a project's documents and in every collection entry
audit.provisional_mark:   # the mark that tags a manifest result as not final
audit.deposit_freshness:  # on unless the hub sets false: compare each deposited project's deposit with its code folder and the commit of its dated run
audit.skip_folders:       # the folders of a project whose files never change what the audit finds
website.folder:           # the website's folder, which Write the website writes its three files into, a place: `{ root: <workspace folder>, path: <path inside it> }`
website.cv:               # the command run in that folder after a write
website.kinds:            # the sections of the website's publications, by stage and form
website.paper_fields:     # the fields an entry of the publications writes, in order
website.paper_list:       # the key a section holds its entries under
website.code_link_name:   # the name the code link prints with
website.author_places.lead:         # the word of the user's place among the authors, as lead
website.author_places.supervisor:   # the same, as supervisor
website.author_places.collaborator: # the same, as collaborator
website.code_statuses.deposited:    # the word of a published code deposit's status
website.code_statuses.review_copy:  # the word of the anonymous review copy's status
website.doi_origin:       # the address a DOI resolves at
website.schema_section:   # the section word of a collection schema's fields that feed the website
website.file_header:      # the comment line each generated file opens with
website.site_programs:    # the key of the website's own file whose map holds the research lines
website.cv_sections:      # the CV's sections in order, each with its row order, fields, period and record fields
website.cv_lists:         # the lists of the career file the CV prints, each with its section
website.cv_entry_fields:  # the fields of a collection entry the CV takes
website.cv_fields.<role>: # the field each role of the CV reads, one key per role
website.cv_words.months:  # the twelve month words of the CV's periods
website.cv_words.open_end:   # the CV's word for a period with no end
website.cv_words.award_time: # the time and zone after the day of a CV timestamp
website.files.site:       # the website's own file, relative to its folder
website.files.cv:         # the CV's file, relative to the website's folder
website.files.papers:     # the publications' file, relative to the website's folder
website.files.industry:   # the employer CVs' file, relative to the website's folder
app_settings:             # the values of the settings apps declare
literature.sources:       # the reader rows of the Literature search, each the address, parameters and fields one source is read by (by key)
literature.prefer:        # the order of the sources a merged paper takes its fields, abstract and PDF from
recover.sources:          # the reader rows Recover lists a dataset's files with, one per source kind (by key)
venues.browser:           # the reader row of the hub's journal browser
links:                    # the addresses page links are built from (by key)
deposit.default_ignore:   # the patterns the deposit's generated .gitignore adds when the code folder holds no .depositignore
deposit.shown_statuses:   # the deposit statuses the Deposits view's Show ticks when a tab opens
deposit.zenodo.address:   # the address every call of the Deposits view is built from
deposit.zenodo.timeout_s: # the seconds one upload of a project's zip is given
deposit.zenodo.auth:      # the header, prefix and downloads row of the token every Zenodo call carries
```

Oculus lays each key over its own value in the way the key's comment names:

- By word: a word the hub names replaces Oculus's in Oculus's place. A new word comes after Oculus's words, and `<word>: null` takes one out.
- By key, by kind and by row: Oculus lays the rows over its own rows the same way, by their `key` (`kind` for `connections.failures`). `{ key: <key>, removed: true }` takes a row of `categories` out.
- Whole: the hub's list replaces Oculus's. A row of the wrong kind, or two rows naming one key, leave Oculus's list standing with a finding.
- Row by row, for `focus_clusters`: a row of the wrong kind, or one naming the key of an earlier row, is a finding.
- Every other key replaces Oculus's value whole.

The deck skips a key of the hub's `deck_order` that no row of `categories` holds, and the key is a finding.

A word the hub's values no longer give, taken out with `<word>: null` or left out of a list replaced whole, also leaves every word list that names it:

- a category's stage words;
- a Focus lane's stages, chips and `move_writes`;
- a count's `match`;
- a board's `tier` and `role`;
- `research_audit`'s `skip_tiers`.

In Oculus's own values a row left with no word stays. In a list or a row the hub writes itself, each such word is a finding naming the hub's file at the word's place.

Oculus reads ninety keys from the primary hub's file alone: `portfolio_deck`, `career_file`, `bookmarks`, `schedules`, `apps_dir`, `app_settings`, `wallpaper.image`, `docs`, `counts`, `slurm.resource`, `slurm.log_dirs`, `slurm.scratch_roots`, `clusters.key_type`, `clusters.key_file`, `connections.failures`, `sign_in`, `recover.node_download`, `recover.data_dir`, `recover.partitions`, `lint.writing_skip`, `lint.writing_glyphs`, `literature.sources`, `literature.prefer`, `deposit.shown_statuses`, `website.folder`, `website.cv`, `website.kinds`, `website.paper_fields`, `website.paper_list`, `website.code_link_name`, `website.author_places.lead`, `website.author_places.supervisor`, `website.author_places.collaborator`, `website.code_statuses.deposited`, `website.code_statuses.review_copy`, `website.doi_origin`, `website.schema_section`, `website.file_header`, `website.site_programs`, `website.cv_sections`, `website.cv_lists`, `website.cv_entry_fields`, the forty keys of `website.cv_fields`, `website.cv_words.months`, `website.cv_words.open_end`, `website.cv_words.award_time`, `website.files.site`, `website.files.cv`, `website.files.papers`, `website.files.industry` and `links`. When another hub sets one of them, the primary's value stands and the key is a finding of that hub's file. Oculus reads the other 63 keys from each hub's own file, and a place among them resolves under the workspace folder it names.

A place a hub writes names its workspace folder: `{ root: <folder>, path: <path> }`. A place with no `root`, a `root` the workspace does not list, or a path that is absolute or climbs out with `..` is a finding on the key and is not used, and Oculus's value is read. Only Oculus's own defaults write a place with no `root`, meaning the hub's own folder.

## This machine's values

`.oculus/local.yml` holds the values of this machine. The primary hub's file gives every key. Oculus joins the four lists `clusters`, `accounts`, `calendars` and `mail` over every hub's file, marks each row with its hub, and puts the primary's rows of `clusters` first. When a hub other than the primary sets any other key, the primary's value stands and the key is a finding naming the hub.

| Key | What it holds | When unset |
|---|---|---|
| `port` | the port the server listens on, bound to 127.0.0.1 | 8790 |
| `self` | your own person, the key of a person of any hub's people | nobody is marked |
| `clusters` | your account on each cluster of `slurm.resource`: rows of `resource`, `user` and `key_file` | ssh's own configuration |
| `sessions_cache` | the folder of the session layer's byte-offset cache, one file per transcript | `~/.oculus/transcript-cache` |
| `sessions_overrides` | the per-session overrides | `~/.oculus/sessions.json` |
| `changes` | the change log | `~/.oculus/changes.jsonl` |
| `history` | the local history, a copy of a file before each save and each delete | `~/.oculus/history` |
| `approvals` | the commands, launches, apps, interpreters and Svelte configurations you approved | `~/.oculus/approvals.json` |
| `lsp` | the language servers' state per served root | `~/.oculus/lsp` |
| `schedule_record` | the schedules' run record | `~/.oculus/schedule.json` |
| `claude_bin` | the Claude command line the chat terminals, agents and update tasks start | `claude` on PATH |
| `commit_message_account` | the Claude account the suggested commit message runs under, the label of a `claude` row of `accounts` | Claude's default folder |
| `open_bin` | the program an https address is handed to | the platform's opener |
| `rite_dap_bin` | the rite debug adapter the Debug view starts | `rite_dap` on PATH |
| `accounts` | the Claude and Codex folders the Usage view reads: rows of `tool`, `dir` and `label` | `~/.claude` and `~/.codex` |
| `calendars` | the calendar accounts: rows of `provider` (google, microsoft or ics) and `label` | no calendar |
| `calendar_dir` | the calendar credential files | `~/.oculus/calendar` |
| `mail` | the mail accounts: rows of `provider` (google or microsoft) and `label` | no mail |
| `mail_dir` | the mail credential files and the triage notes | `~/.oculus/mail` |
| `literature.mailto` | the contact address the Literature search's sources are sent | none |
| `downloads` | the secrets the reader rows of the hub's settings and the Zenodo deposit sign in with: rows of `service`, `user` and `secret` | none |

A path value of `local.yml` resolves under the home folder for `~` or a value starting with `~/`, and against the folder of the hub that holds the file for any other relative value.

## The workspace file

`.oculus/workspaces/<name>.yml` of a hub is one workspace.

```yaml
folders:                  # the folders it opens, in the order the Files view lists them
  - { name: research-hub, path: ~/workspace/research-hub, repository_scan_depth: 2 }
primary: main             # the key of the hub whose settings, records and state are the workspace's own
settings:                 # your values of Oculus's options for this workspace
  code_theme: vscode-dark-2026
```

A folder's `path` is absolute or starts with `~`. Its `repository_scan_depth` is how many levels below it Oculus searches for repositories, any whole number from -1: 0 searches the folder alone and -1 every level.

A `primary:` that is no hub's key is a finding, "primary {key} is no hub key", and the workspace has no primary.

Without `primary:` the workspace has no primary hub. It then has no bookmarks file and no schedules, Settings refuses the eighty-four keys of the primary and writes a hub's other keys only once a hub is picked, and an update task and an app's new record are refused.

`settings:` holds each option of Oculus's defaults files and catalogs, keyed as the merged config keys it, with no file names. In `settings:`, a key of the hub's settings, a key no option names and a value its option refuses are findings, and Oculus's value stands for each. Besides the options, it takes these keys:

```yaml
agents:                   # the composer's agents (by name)
patterns:                 # the file nesting patterns (by pattern)
glyphs:                   # the glyphs' ASCII stand-ins (by name)
icons:                    # the icon map (by name)
latex_editing:            # the sections of the LaTeX tables (by name)
latex_unimath:            # the Unicode math rows (by command)
text:                     # words of the interface, by the dotted key of the text catalog
locale:                   # the display language: en, or the languageId an app contributes
```

Oculus lays the six catalogs, `agents` to `latex_unimath`, over its own entry by entry, in the same way as a hub's keys by word. `{ command: <command>, removed: true }` also takes an entry of `latex_unimath` out. `text` is laid over the display language and over Oculus's English words, key by key.

## Bookmarks, schedules and tasks

`.oculus/bookmarks.yml` is a collection file whose schema Oculus writes with the first bookmark: each entry is `{ label, root, path }`, the `label` its primary key, the `root` the key of a root the Files view serves and the `path` the file or folder inside it, left out for the root's top.

`.oculus/schedules.yml` is a list of entries, each `{ name, runs, when, paused, unattended }`. `runs` holds one of these:

- `{ task, hub }`: an update task of the named hub or of the primary;
- `{ command, folder }`: a command of a repository's `.oculus/commands.yml`;
- `{ prompt, folder }`: the first message of a Claude session started in the folder.

`when` is a cron expression, `paused: true` keeps the entry from running, and `unattended: true` starts the Claude session of a task or a prompt with `--dangerously-skip-permissions`.

`.oculus/tasks/<task>.md` may lie in any hub. The update tray offers the task of every hub that holds its file.

## Collection files

A registry is a data file whose entries other records name by key, such as the people or the venues file. A feed is a data file an update task writes: `leads`, the openings the scout finds, and `radar`, the papers Lit Watch finds.

Each data file is named by an entry of `collections:` in `.oculus/config.yml`, which holds these fields:

- `key` and `file`: the collection's key, and its file, a place `{ root, path }`. The entry of the `hubs` collection names no file: every hub is a record of it, read from its folder.
- `registry:` the registry or feed the file is: `datasets`, `venues`, `pillars`, `domains`, `statements`, `people`, `organisations`, `resources`, `funding`, `events`, `education`, `applications`, `tasks`, `literature`, `projects`, `hubs`, `leads` or `radar`.
- the flags, each `true` or absent:
  - `band_positions` and `band_teaching` stack the file's entries in the Focus band's positions and teaching columns;
  - `awaiting` lists its entries in the Awaiting box;
  - `open_badge` draws its open count as a green badge;
  - `lead_applications` is where a lead's applied press writes;
  - `dissemination` lists its entries on a project card's Disseminated in, and `dissemination_skip` leaves entries out of that list;
  - `tasks` is the file Add Task and the task lines read.
- `ticker:` `{ category, undated }`: the word of `ticker_categories` the file's lines carry, which names the command center group of its dated lines, and `undated: true` when an undated entry is open work.
- `sort:` the fields of the file's schema its cards are sorted by, after the pinned cards.
- `group:`, `order:`, `label:`, `glyph:` and `about:`: where the file's view sits in the view catalogue and the dotted keys of its words.
- `primary_key:` the field an entry is found by, for a file with no `schema:` only.

The table gives Oculus's own list of collections (`config/defaults/sources.yml`), with the primary key the template's schema flags. A hub keys its files as it likes, and Oculus reads a registry or feed the hub's list leaves out from its own entry of it. A collection has a view while a hub lists it.

| Key | Registry | Default file | One entry is | Primary key | View |
|---|---|---|---|---|---|
| `data` | `datasets` | `.oculus/data/research/data.yml` | a dataset | `key` | Data |
| `venues` | `venues` | `.oculus/data/research/venues.yml` | a journal or conference | `id` | Venues |
| `pillars` | `pillars` | `.oculus/data/pillars/pillars.yml` | a research line | `key` | Pillars, Map |
| `domains` | `domains` | `.oculus/data/pillars/domains.yml` | an application domain | `key` | Domains |
| `statements` | `statements` | `.oculus/data/research/statements.yml` | a reusable manuscript statement | `key` | Statements |
| `people` | `people` | `.oculus/data/people/people.yml` | a person | `key` | People, Person |
| `organisations` | `organisations` | `.oculus/data/people/organisations.yml` | a university, hospital, funder or company | `key` | Organisations |
| `resources` | `resources` | `.oculus/data/research/resources.yml` | a cluster, machine or storage | `key` | Resources, Live HPC |
| `funding` | `funding` | `.oculus/data/academic/funding.yml` | a grant application or programme | `key` | Funding |
| `events` | `events` | `.oculus/data/academic/events.yml` | a talk, visit or conference | `key` | Talks & Events |
| `education` | `education` | `.oculus/data/academic/education.yml` | a course, supervision or service role | `key` | Education & Service |
| `applications` | `applications` | `.oculus/data/academic/applications.yml` | a position application | `key` | Applications |
| `tasks` | `tasks` | `.oculus/data/academic/tasks.yml` | a task | `key` | Tasks |
| `literature` | `literature` | `.oculus/data/literature/literature.yml` | a paper kept for reading and citing, keyed by its citation key | `key` | Literature |
| `leads` | `leads` | `.oculus/data/academic/leads.yml` | an opening the scout found | `title` | Position Leads |
| `radar` | `radar` | `.oculus/data/literature/radar.yml` | a paper the literature scout found | `title` | Lit Watch |
| `projects` | `projects` | `.oculus/data/projects/projects.yml` | a project with no folder of its own | `id` | the project boards |
| `hubs` | `hubs` | none, read from each hub's folder | a hub | `id` | Hubs |

Each file lists its entries under `entries:` (the `data` file under `datasets:`) and opens with a `schema:` block that declares every field and flags its primary key with `primary_key: true`. The file's keys are the fields its schema declares. Oculus writes `snooze`, `subtasks` and `followup` into any entry, whatever its schema.

A duplicate or empty primary key is a finding, and so is one that is neither a text nor a number; such a row is not read. A row's key may hold `/` and `:`, and such a row stays a row: Add with "Give it a folder", Make Folder for Entry and Attach Folder to Entry... refuse it, since the `id:` of a `project.yml` holds neither. A file whose schema does one of these is a finding too:

- flags no primary key, or two;
- flags a field whose value is a list or a map;
- cannot be read;
- flags a primary key beside a `primary_key:` of the file's `collections:` entry.

Oculus draws such a file and refuses every edit, Add and remove of its entries, with a sentence naming the cause.

A schema is a list of fields, each a map with `field` and `type`. A type outside this table is a finding, and the field's value is read as `text`.

| Type | Value |
|---|---|
| `readonly` | any value, shown and not edited |
| `text` | one line |
| `textarea` | several lines |
| `lines` | a list of strings, edited one per line |
| `select` | one of `options`, or a key from `foreign_key` |
| `chips` | a list of strings, edited as `tags` |
| `tags` | a list of strings |
| `date` | `YYYY-MM-DD` |
| `period` | a date or a span, EDTF: a year `2025`, a month `2025-09`, a day `YYYY-MM-DD`, a moment `YYYY-MM-DDTHH:MM:SS`, with an optional `Z`, `+HH:MM` or `-HH:MM`, a span `2025-09/2026-09`, an open span `2025/..` |
| `checkbox` | `true` or `false` |
| `keymap` | a map of names to values, shown and not edited |
| `rows` | a list of maps whose text fields `fields` names, each edited as a card |
| `metalist` | a list of `{ label, value }` |
| `raw` | a nested map |
| `records` | a list of maps with the fields `fields` lists; with `map: true`, a map from a name to one such map |

| Attribute | Meaning |
|---|---|
| `label` | the field's name on screen |
| `options` | the allowed values of a `select` or `tags` field, each a word or `{ key, label }` |
| `primary_key` | `true` on the one field an entry is found by and a reference stores, a field of one value |
| `display` | a whole number from 1: what a card heading and a reference to the entry show, the filled field of the lowest rank first |
| `foreign_key` | where the keys come from: a collection by its key in the hub's `collections:`, a registry that list leaves out by its key in Oculus's own list, `projects`, `vocab.<list>`, `vocab.<map>.<field>` (the keys of a vocabulary map whose row carries the field as `true`, such as `vocab.statuses.acknowledged`), a list of these, or `{ field, sources }`, the target another field of the entry picks by its word |
| `required` | `true`, or `{ when: ... }` |
| `when` | the field is allowed only while these fields hold these values; the key `path` matches the file's path from the hub as a glob |
| `help` | the hover text in the editor |
| `section` | the group of the editor the field is drawn in, on a top-level row: a name of the `sections:` list of the projects schema Oculus ships (`config/schemas/collections/projects/projects.yml`) in the order of that list, any other name after them, and a row with no section under Other, last. A card leaves out the rows of the section `Website`, and the entry's page draws them as one group after its fields |
| `open` | `true` on a `records` or `raw` field: the schema check passes keys the field does not declare |
| `fields` | the fields of each record of a `records` field |
| `map` | `true` on a `records` field that is a map from a name to a record |
| `filter` | `true` on a `select`, `tags`, `text` or `period` field draws a filter of it beside the search of the field's view |

The field flagged `primary_key: true` is the one a write finds the entry by, and its value is required. An empty value of any other field passes for every type.

A file whose `collections:` entry names a `registry:` Oculus ships a schema for, in `config/schemas/collections/`, is read with that schema, and the rows of its own `schema:` add fields after it, the projects file's among them. A row naming a field of Oculus's schema is a finding and Oculus's field stands, save a row of `field` and `options` alone naming a `select` field, which sets that field's choices. A row naming a field an earlier row of the file adds is a finding too, "{file} adds the field {field} a second time; the later row is left out and the earlier one stands".

A schema may set `folder: { when: { <field>: <a word or a list of words> } }`. An entry whose fields hold, for each field it names, one of the words given is to have a folder of its own, and such an entry that is a row of the file is a finding naming Make Folder for Entry. A collection file of a hub may set `folder:` the same way. When Oculus's schema of the collection sets `folder:`, a `folder:` of the hub's file is a finding and Oculus's stands.

Oculus reads these fields of the collection files by name:

- `venues`: a venue is shown by its `short`, else its `name`. Its `issn`, a list, is what Read from the browser asks the hub's journal browser by, and `fee` and `open_access` are the fields it writes. `deadline_month` and `held_month` are allowed only when `category: conference`.
- `domains`: `color`, written `#rrggbb`, colours the domain's project cards, and `expects_datasets: true` makes the Audit report an active project of the domain that names no dataset.
- `resources`: Live HPC polls a cluster of `slurm.resource` only when its entry has a `host`. The `host` is an ssh alias, a DNS name or an address. The user name comes from this machine's row of `clusters:` in `local.yml`.
- `events`: an event with `role: present` and a `status` of `upcoming` or `planned` keeps its slides and notes in a folder of its own, by the `folder:` of Oculus's events schema; one that is a row of the file is a finding.
- `funding`: `statement` is required when `status` is a word whose row of `statuses` carries `acknowledged`, `awarded` and `contributing` in Oculus's vocabulary.
- `radar`: an `idea` entry carries `motif`, `maps_to` and `idea_spark`. The other buckets carry `project`, `relevance` and `why`, and a `preemption` entry also `threatens`.
- every file: Focus draws the dates of a file whose entry sets `ticker:`, under the group its `ticker:` names, and the follow-ups and subtasks of every file.

## The career file

The career file, at `career_file`, is one map: the goal, the next milestone with its day and the order of work, and the positions, degrees, awards, references and employer CV profiles the website's CV is written from, together with the projects and the collection entries of every hub of the workspace that name you in `lead:`, `supervisors:` or `collaborators:`. The Career view draws it. A record or a person it names by key is the primary hub's when that hub holds the key, and otherwise the one of the other hub that holds it.

## Project manifests

A record that owns a folder of work, such as a paper, a tool or a study, is a project. Its manifest is a `project.yml` at the folder's top or in its `.oculus/`, so the manifest moves, is archived and is deleted with its folder.

Oculus finds the manifests by walking the hub's own folder and every folder of the workspace, to any depth. The walk stops at a record's folder, walks through a hub's folder, and skips a dot folder, `node_modules` and a symbolic link. A record is named by its `id:` key, never by its folder's name: a `project.yml` with no `id:` is a finding, "{file} has no id", and so is an `id:` that is no text or holds `/` or `:`; neither is read. Within one collection an id names one record: the first record of the id is read, the rows of the collection file before the folders the walk finds, and a second record of that id in the same collection is the finding, "{first} and {second} both hold the id {id}; {second} is not read", and is not read. Two collections may each hold a record of one id.

A folder holding `.oculus/config.yml` and no hubs record is a finding on that file and no hub. Two hubs records of one key: the later in the walk's order is a finding and no hub. A hub key that is empty or holds `/` or `:` is a finding and no hub. Deleting a hub's record takes the workspace's `primary:` line with it when the line names the hub.

A `project.yml` that holds `collection:` is the folder of an entry of that collection, a key of the hub's `collections:` list; one naming no collection of the list is a finding. A `project.yml` with no `collection:` is a project. Any other entry is a row of its collection file, and Make Folder for Entry, Attach Folder to Entry... and Detach Folder move an entry between its row and a folder of its own.

A record belongs to the hub its `hub:` key names; else to the nearest hub whose folder holds its folder; else to the workspace's primary hub. With no primary hub it belongs to no hub, and a write to it is refused naming the record. A `hub:` naming no hub of the workspace is a finding.

The keys of a project's `project.yml` are the fields of the projects schema Oculus ships, `config/schemas/collections/projects/projects.yml`, and the fields the `schema:` of the hub's projects file, `.oculus/data/projects/projects.yml`, adds. The keys of an entry's `project.yml` are the fields of its collection's schema. The editor marks any other key, and the key is a finding.

| Key | What it holds |
|---|---|
| `id` | the project's id, written once when the project is made, read-only |
| `tier` | the kind of project, a word of `tiers` (required) |
| `stage` | where the project stands, a word of `stages` (required) |
| `form` | the form of the output, a word of `forms` |
| `short`, `title` | the short handle and the full title; a reference shows `short`, else `title` |
| `status.chips`, `status.line` | the chips on the card, words of `chips`, and one line read at a glance |
| `pin` | `true` keeps the card at the top of its board |
| `venue` | the venue aimed at or published in, a `venues` id |
| `links`, `tags`, `year` | web addresses or paths; the words the project is found by, shown on its card, pressed to open every project with the word, and filtered by, `ECG` and `ecg` being one tag; and the year |
| `meta` | facts that have no field of their own, a list of `{ label, value }`, either key left out where a row has none, shown on the project's page and found by the board search |
| `eli5`, `next`, `latest`, `results`, `ideas` | the plain summary, the next action, the latest change, one result per line and one avenue per line |
| `domain`, `pillars`, `funding`, `datasets`, `compute` | the domain, research lines, grants, datasets and resources the project names |
| `lead`, `collaborators`, `supervisors` | people keys; a project naming no lead is a finding |
| `waiting-on`, `related` | people or projects it waits on, and the projects it builds on or feeds |
| `deadline`, `submitted`, `snooze` | the next deadline, the day the paper was last submitted to the venue that holds it now (drawn with the days since on its cards while the stage carries `pauses_countdown`), and the day before which the project stays off the ticker |
| `followup`, `subtasks` | the follow-up notes and the checklist, written from the project's card |
| `code_availability.*` | the code deposit: `status` (a word of `deposit_statuses` in vocab.yml), `date`, `url`, `doi`, `repo`, `description`, `homepage`, `topics`, `visibility`, `anonymize`, `review_link`, `zenodo_status`, `zenodo_date` |
| `repository.*` | the repository on its remote: `url`, `visibility`, `description`, `homepage`, `topics`, `date` |
| `reproduced.status`, `reproduced.date`, `reproduced.commit`, `reproduced.note` | whether the whole pipeline was run again from the raw data (`status`, a word of `reproduced_statuses` in vocab.yml), and for a run its date, the deposit commit it was run from and what it needed |
| `outcome`, `doi` | how the project ended, and the published paper's DOI |
| `paths` | where a document is kept away from its usual place, and `cluster`, the project's folder on the cluster |
| `publication.*` | the website's publications entry, every key of the record whose value is not null held as the file gives it; the rows of `website.paper_fields` say which are written |
| `cv.*` | the CV's projects row: `title`, `url`, `when`, `about`, `role`, `hide`, `cv_hide`, `weight` (a whole number, higher first in its section); any other key is held as written |

A `followup:` note is `{ do, after, done, lead, supervisors, collaborators }`: its `after` hides it until that date, and `done: true` keeps it on its card, struck through, and takes it off the Focus board. The three people fields of a note each hold a person key or a list of keys, which Mine only and the Role list read in place of the project's own people. A `subtasks:` line takes the same three fields.

A project's Focus lane follows from its stage and chips: it sits on the lane of `focus_lanes` whose `stages` holds its `stage`, or on Blocked or Backburner when its `status.chips` carry `blocked` or `parked`.

## Keys and links

A foreign key is a field whose schema line has `foreign_key:`. Its value must be a primary key of the collection it names, or a word of the vocabulary list it names (`config/catalogs/vocab.yml` of Oculus, under the hub's values).

The editor offers those entries, each shown by its display: the filled field of the lowest `display:` rank of the target's schema, else its primary key. A field with `options` takes only the keys of its options. A `text` field is only completed from its list.

A `foreign_key:` that is empty, names nothing, or names a collection with no primary key is a finding, and the field's list is empty. A value that matches nothing is a finding, and the editor marks it.

In the editor:

- Cmd+click on a foreign key opens the entry;
- Find All References lists every place that names it;
- F2 renames a registry entry's key everywhere it is named.

Below, each file is named by its collection key, and `[ ]` marks a list.

```yaml
project.yml:
  venue: venues id
  domain: domains key
  pillars: [pillars key]
  funding: [funding key]
  datasets: [data key]
  compute: [resources key]
  lead: [people key]
  collaborators: [people key]
  supervisors: [people key]
  waiting-on: [people key, or a project]
  related: [a project]
  tier: vocab tiers
  stage: vocab stages
  form: vocab forms
  status.chips: [vocab chips]
people:
  affiliations: [organisations key]
funding:
  funder: organisations key
funding, events, education, applications, tasks:
  lead, collaborators, supervisors: [people key]
events, education, applications:
  related: [a project]
venues:
  category: vocab venue_categories
  tier: vocab venue_tiers
  themes: [an option of the themes field]
pillars:
  kind: vocab pillar_kinds
data:
  access: vocab data_access
  themes: [an option of the themes field]
literature:
  projects: [a project]
radar:
  bucket: vocab radar_buckets
  project: a project
  maps_to: a project, or new-idea-candidate
deck present.yml:
  groups.<name>.slides: [a project]
config.yml:
  slurm.resource: [resources key of an entry with kind cluster and a host]
```

A link between a project and another record is written on one side only. A project names what it belongs to: its venue, domain, pillars, funding, datasets, compute and people. A record that is about projects names them:

- an event, a teaching entry or an application in its `related:`;
- a literature entry in its `projects:`;
- a Lit Watch paper in its `project:`.

The view of either side finds the other by reading the side that names it.

The vocabulary keeps each word in one list:

| Field | List |
|---|---|
| a project's `stage:` | `stages` |
| a project's `form:` | `forms` |
| each of a project's `status.chips` | `chips` |
| a project's `tier:` | `tiers` |
| a collection entry's `status` | `statuses` |
| a Position Lead's `status` | `lead_statuses` |

A project's category on the boards is the first row of `categories` whose `stages` and `forms` blocks hold it.

A status that is no word of its list is a finding. The finding names the closest word of the list when that word is within half the written word's length in single-letter changes, rounded down. A stage word or a form written as a chip is a finding naming the field it belongs in.

For each key `slurm.resource` lists, Live HPC checks that it names a `resources` entry with `kind: cluster` and a `host`, and says in the section of that key's cluster which condition fails.

The Audit checks a field that names a path, and reports a missing path for the `link` of the `funding`, `events`, `education` and `applications` files.

## Several hubs

Every folder at any depth in the workspace's folders whose record says `collection: hubs` is a hub, and Oculus reads the records of all of them into one portfolio. The settings and this machine's values of several hubs combine as [The hub's settings](#the-hubs-settings) and [This machine's values](#this-machines-values) say. The rest combines as follows:

- Your files: the bookmarks, the schedules, the machine's apps and their `app_settings` are the primary's. `self` names a person of any hub, resolved in the primary first.
- A reference: every record has the id `<hub key>:<key>`, and the files hold keys. A reference names the record of its key in its own hub's file, else the record of the one other hub that holds the key. A key that two other hubs hold and its own hub does not names no record, and the Audit reports it. Each key `slurm.resource` lists resolves in the primary first, then in the one other hub that holds it.
- A write: a change to a record goes to its own hub's file. A new project goes to any hub of the workspace, and a new entry to a hub that holds its collection. When more than one hub could take it, the form asks which, the primary first.

## Repositories below a hub's repository

In the git `info/exclude` of the repository that holds a hub's folder, Oculus keeps one block between `# BEGIN nested-repos` and `# END nested-repos`, listing the repositories nested in that repository, walked from its top, so that repository's git ignores them, and writes that block alone, with no control.
