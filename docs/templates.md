# Templates

Every YAML file oculus reads, and the Markdown file of each update task, as a file you can copy. Copy a block into the file named above it, then uncomment the keys you want to set. A commented key shows its default; leaving it commented keeps that default.

## Contents

[TOC]

---

## Where each file goes

| File | Place | Who writes it |
|---|---|---|
| `config.yml` | `<hub>/.oculus/config.yml` | Make Folder a Hub..., or you; a folder holding it is a hub |
| `local.yml` | `<hub>/.oculus/local.yml` | Make Folder a Hub..., or you; this machine only, keep it out of git |
| `.gitignore` | `<hub>/.oculus/.gitignore` | Make Folder a Hub..., with `local.yml`, or you |
| `bookmarks.yml` | `<hub>/.oculus/bookmarks.yml` | the Files view's star, or you |
| `workspaces/<name>.yml` | `<hub>/.oculus/workspaces/` | Save Workspace As, or you |
| `schedules.yml` | `<hub>/.oculus/schedules.yml` | Make Folder a Hub..., the update tray, or you |
| `tasks/<task>.md` | `<hub>/.oculus/tasks/` | you |
| `notes/<name>.md` | `<hub>/.oculus/notes/`, or the folder `notes_dir` names | New Note, or you |
| `project.yml` | `<project>/project.yml` or `<repository>/.oculus/project.yml` | Make Folder a Project, or you |
| `settings.yml` | `<repository>/.oculus/settings.yml` | Add Repository Configuration..., or you |
| `commands.yml` | `<repository>/.oculus/commands.yml` | Add Repository Configuration..., Add Command..., or you |
| `launch.yml` | `<repository>/.oculus/launch.yml` | Add Repository Configuration..., Add, Edit and Delete Configuration, or you |
| `cpp.yml` | `<repository>/.oculus/cpp.yml` | Add Repository Configuration..., the compile database item's Add, Edit and Delete Configuration, or you |
| `app.yml` | `<apps folder>/<name>/app.yml` | you |
| the hub's data files | the paths `collections:` names | oculus's views, or you |
| `present.yml` | a deck folder | the Present view's Overview, or you |

These have no template, since they hold pictures or oculus writes them:

- `<hub>/.oculus/memories/` and `<hub>/.oculus/wallpaper/`: picture folders.
- `order.json` at the top of the notes folder (`<hub>/.oculus/notes/`, or the folder `notes_dir` names): the order the Notes list shows the notes in.
- `<repository>/.oculus/app-data/<name>.json`: the store of a root app.

## config.yml

The hub's own settings. A key of oculus's `config/catalogs/vocab.yml` set here is laid over oculus's value by its shape: a map word by word, `categories` row by row by `key`, and a list whose order is its meaning whole. `manifest_fields` adds fields to the form of this hub's projects. Any other key set here replaces oculus's value for this hub. A key not shown here is a finding.

```yaml
# Where projects are found: folders relative to the hub. A project is a folder holding project.yml
# or .oculus/project.yml, at any depth below a dir. `optional: true` means a missing folder is fine.
# oculus names none, so a hub with no rule has no projects.
# scan: []
#   example:
#   - { dir: projects/ideas }
#   - { dir: side-projects, optional: true }
#   - { dir: projects/active }
#   - { dir: projects/manuscripts }
#   - { dir: projects/software, optional: true }
#   - { dir: projects/coauthor }
#   - { dir: projects/archive }

# The folder a new project is made in, per tier (research, personal, software).
# Each folder is a scan folder or lies under one.
# new_project_dir: {}
#   example: { research: projects/ideas, personal: side-projects }

# The folder of the hub's own deck, opened by the Present view when no deck is named.
# portfolio_deck: deck

# The hub's data files, one entry each, a `key` and a `file`, and fields that say what the file is
# and which features read it, so a hub keys its files as it likes: `registry:` the registry or feed
# it is (datasets, venues, pillars, domains, funding, people, organisations, resources, literature,
# leads, radar); the flags `band_positions`, `band_teaching`, `awaiting`, `open_badge`,
# `lead_applications`, `dissemination` (with `dissemination_skip:`) and `tasks`; `ticker:` the word
# of `ticker_categories` its lines carry, naming the command center group of its dated lines, with
# `undated: true` for open work with no date (the lines of the file flagged `tasks` are Tasks lines,
# dated or not); `sort:` the fields of the file's schema its cards are sorted by, in their order:
# pinned first, then by those fields read left to right, then in the file's order, the status field
# in the order of its options, a field of the type `date` oldest first, a field of the type
# `period` newest first (the later start first, then the later end, a value that is no period
# after the periods), any other field alphabetically, case and accents ignored, and a missing
# value last; a field the schema does not name is a finding, and a `collections:` entry with no
# `sort:` draws its cards by their title;
# `group:`, `order:`, `label:`, `glyph:` and `about:`, its place in the view catalogue and the
# dotted keys of its name, glyph and line in Make Folder a Hub; and `primary_key:`, the field an
# entry is found by, for a file with no `schema:` only (the Findings view's Set as primary key
# writes it), since a schema flags its own. The domains registry holds each domain's colour and
# label and which domains expect a dataset; the venues and datasets registries hold their theme
# words as the options of their `themes` field. A file the list leaves out has no view, and Make
# Folder a Hub writes the ticked entries as they stand here.
# collections:
#   - { key: data, file: ".oculus/data/research/data.yml", registry: datasets, about: files.make_collection_line_data }
#   - { key: venues, file: ".oculus/data/research/venues.yml", registry: venues, ticker: { category: conference }, about: files.make_collection_line_venues }
#   - { key: pillars, file: ".oculus/data/pillars/pillars.yml", registry: pillars, about: files.make_collection_line_pillars }
#   - { key: domains, file: ".oculus/data/pillars/domains.yml", registry: domains, about: files.make_collection_line_domains }
#   - { key: statements, file: ".oculus/data/research/statements.yml", sort: [status, title], group: registries, order: 3, label: views.statements, glyph: views.statements_glyph, about: files.make_collection_line_statements }
#   - { key: people, file: ".oculus/data/people/people.yml", registry: people, sort: [name], group: registries, order: 4, label: views.people, glyph: views.people_glyph, about: files.make_collection_line_people }
#   - { key: organisations, file: ".oculus/data/people/organisations.yml", registry: organisations, sort: [name], group: registries, order: 5, label: views.organisations, glyph: views.organisations_glyph, about: files.make_collection_line_organisations }
#   - { key: resources, file: ".oculus/data/research/resources.yml", registry: resources, sort: [kind, name], group: registries, order: 6, label: views.resources, glyph: views.resources_glyph, about: files.make_collection_line_resources }
#   - { key: funding, file: ".oculus/data/academic/funding.yml", registry: funding, ticker: { category: funding }, sort: [status, when, deadline], group: academic, order: 0, label: views.funding, glyph: views.funding_glyph, about: files.make_collection_line_funding }
#   - { key: events, file: ".oculus/data/academic/events.yml", dissemination: true, dissemination_skip: { role: attend }, ticker: { category: event }, sort: [status, when], group: academic, order: 1, label: views.events, glyph: views.events_glyph, about: files.make_collection_line_events }
#   - { key: education, file: ".oculus/data/academic/education.yml", band_teaching: true, dissemination: true, ticker: { category: teaching }, sort: [status, when], group: academic, order: 2, label: views.education, glyph: views.education_glyph, about: files.make_collection_line_education }
#   - { key: applications, file: ".oculus/data/academic/applications.yml", band_positions: true, awaiting: true, open_badge: true, lead_applications: true, dissemination: true, ticker: { category: position }, sort: [status, deadline, when], group: academic, order: 3, label: views.applications, glyph: views.applications_glyph, about: files.make_collection_line_applications }
#   - { key: tasks, file: ".oculus/data/academic/tasks.yml", tasks: true, ticker: { category: task, undated: true }, sort: [status, deadline], group: academic, order: 5, label: views.tasks, glyph: views.tasks_glyph, about: files.make_collection_line_tasks }
#   - { key: literature, file: ".oculus/data/literature/literature.yml", registry: literature, sort: [title], group: literature, order: 2, label: views.literature, glyph: views.literature_glyph, about: files.make_collection_line_literature }
#   - { key: leads, file: ".oculus/data/academic/leads.yml", registry: leads, ticker: { category: lead }, about: files.make_collection_line_leads }
#   - { key: radar, file: ".oculus/data/literature/radar.yml", registry: radar, about: files.make_collection_line_radar }

# The keys of the collections list whose files a chat's index holds for this hub, in this order.
# chat_context: [funding, events, education, applications, tasks]

# The registry words of the collections list whose files are feeds, each read by its feed view and
# not as a collection, leads by Position Leads and radar by Lit Watch. A registry left out is read
# as a collection. None by default.
# feed_registries: []
#   example: [leads, radar]

# The update tasks the Update tray offers for this hub, in its order. A row is offered while the hub
# holds its file .oculus/tasks/<task>.md; `label` and `note` are its tray row's words, `view` the
# view a notice of its run opens, and `last_run` where its last run is read: radar, scout, linkedin
# (the last post) or inbox (the machine's triage notes); a row without it shows no last run.
# `stale_days` is the whole days from 0 up after that run at which the Focus refresh strip nudges
# to run the task; a row without it is never nudged, and a linkedin row takes none. None by
# default.
# update_tasks: []
#   example:
#   - { task: litwatch, label: Lit Watch, note: "new-paper radar (web | minutes)", view: radar, last_run: radar, stale_days: 14 }
#   - { task: scout, label: Scout, note: "academic openings (web | minutes)", view: leads, last_run: scout, stale_days: 7 }
#   - { task: linkedin, label: LinkedIn, note: draft a post from _linkedin/, view: linkedin, last_run: linkedin }
#   - { task: inbox, label: Inbox, note: Gmail triage over the private mailbox, view: inbox, last_run: inbox, stale_days: 2 }

# The documents a project card marks a project for, in its order: a file inside the project folder
# and the short label the card shows for it. New project writes its README under the name of the
# first .md row that sits in the project folder itself, and no README when no row does. A
# project's manifest sets its own place of a document as `paths.<label>`; a label of cluster,
# code_dir or deck_dir is a finding.
# project_docs:
#   - { name: README.md, label: README }
#   - { name: code/README.md, label: CODE }
#   - { name: manuscript/main.pdf, label: PDF }
#   - { name: manuscript/main.tex, label: TEX }

# The folder of a project that holds its code, against the project folder: the folder the deposit
# mirrors, the folder an HPC submit sends a job's code from and a folder a project chat is told to
# read. Inside it the audit reads only the documents of project_docs and the files the audit
# setting requires, and a change to any other file in it rebuilds nothing. A project's manifest
# sets its own as `paths.code_dir`; a project whose folder holds its code folder has a deposit.
# code_dir: code

# The folder of a project that holds its deck, against the project folder: the Present view and
# the portfolio read a project's slides from its present.yml there. A project's manifest sets its
# own as `paths.deck_dir`.
# deck_dir: present

# The word a meta.log line of the leads feed holds after its leading date when the line records a
# run of the position scout, matched in any case; the newest such date is the scout's last run.
# None by default, and empty reads no run, so the Focus board's refresh strip leaves the scout out.
# leads_run_word: ''
#   example: scout

# A website's LinkedIn posts folder, read by the LinkedIn view. None by default.
# linkedin_dir: path/to/_linkedin

# The start of a file name in the LinkedIn folder that marks the file as an idea not yet posted:
# the LinkedIn view's new idea is written under it, and Mark posted renames such a file to the
# next number. None by default, and empty marks no file as an idea.
# linkedin_idea_prefix: ''
#   example: xx-

# The career file, shown in the Career view and edited in its editor, which the website's CV is written from.
# career_file: .oculus/data/academic/career.yml

# The photo wall's folder, inside the hub.
# memories_dir: .oculus/memories

# The wallpaper images' folder, inside the hub.
# wallpaper_dir: .oculus/wallpaper

# The hub's folder of secrets, which no language server, app, library lookup or writing fix
# reaches. Empty names none.
# secrets_dir: secrets

# The hub's notes folder, inside the hub: its .md files are the notes of the Notes section, with
# `order.json` and `attachments/` at its top. oculus ships `.oculus/notes`.
# notes_dir: .oculus/notes

# Where oculus keeps the bookmarks, the schedules and the apps. A path that starts with `~` is
# under your home folder; any other relative path is read from the primary hub's folder. Read from
# the primary hub.
# bookmarks: .oculus/bookmarks.yml
# schedules: .oculus/schedules.yml
# apps_dir: .oculus/apps

# The wallpaper: `<hub name>/<file path>` (the path inside that hub's wallpaper folder), `random`, or empty for none. Read from the primary hub.
# wallpaper:
#   image: ""

# The hub's own documents, each a tab of the page its group names.
# docs: []
#   example:
#   - { label: "Lab handbook", path: docs/handbook.md, group: help }

# The clusters Live HPC polls, in the order it draws them: the keys of `kind: cluster` entries of
# the resources registry. The empty list is no cluster. Read from the primary hub alone.
# `cluster_folder` is the folder on the cluster a Submit copies a project's code to when its
# manifest names no `paths.cluster`, `{id}` standing for the project's id; empty names none, and
# such a project is refused. `unsent` is the globs of the code folder's files a Submit does not
# copy. Both are read from the project's own hub, and both are off by default. `log_dirs` is where
# the log of a finished job Slurm no longer holds is looked for, in order, under the job's working
# folder, each a folder pattern holding a file with the job id in its name, and `.` the working
# folder with Slurm's own `slurm-<id>.out`. Read from the primary hub alone; oculus ships `[.]`.
# `scratch_roots` is each cluster's per-job scratch folder by its key: the absolute folder that
# holds one folder per job named by `$SLURM_JOB_ID`. Submit warns about a job script that never
# names `<folder>/$SLURM_JOB_ID`, and Recover's Verify and Unpack work there; a cluster with none
# gets no such warning, and Recover refuses its Verify and Unpack. Read from the primary hub alone;
# oculus ships none.
# slurm:
#   resource: []
#   cluster_folder: ''
#   unsent: []
#   log_dirs: [.]
#   scratch_roots: {}
#   example:
#   slurm:
#     resource: [my-cluster]
#     cluster_folder: '~/projects/{id}'
#     unsent: [__pycache__, '*.npy', 'results/**', 'logs/**']
#     log_dirs: [logs, ., '*/logs']
#     scratch_roots: { my-cluster: /local }

# The key Account setup makes for a cluster: the type ssh-keygen makes (ed25519, ecdsa or rsa) and
# the path of the key file, `{type}` standing for the type and `{resource}` for the cluster's key.
# oculus ships `ed25519` and `~/.ssh/id_{type}_{resource}`. Read from the primary hub alone.
# clusters:
#   key_type: ed25519
#   key_file: ~/.ssh/id_{type}_{resource}

# The rows that tell a failed ssh or git connection apart, read in order: the first row whose
# `match` a line of the error output holds names the failure with its `kind` and its `fix`. A row's
# `for` names the connections whose output it reads, `cluster` for a cluster's poll and `git` for a
# fetch; a row without it reads both. oculus ships six rows; a hub's rows are laid over them by
# `kind`, a new row read before oculus's, `{ kind: x, removed: true }` taking one out. Read from the
# primary hub alone.
# connections:
#   failures: []
#   example:
#   connections:
#     failures:
#       - { kind: Key refused, for: [cluster], match: 'Permission denied (publickey)', fix: Put the key on the cluster in Account setup }
#       - { kind: Git key refused, for: [git], match: 'Permission denied (publickey)', fix: "Add this Mac's ssh key to the git host, or use its https address and sign in in Account setup" }

# The providers a reader signs in with, one row each: `google` and `microsoft` for the mail and the
# calendars, and a git host, any row with a `credential_address`, for git. Every address is an
# https address; `{tenant}` stands for a Microsoft account's directory and `{id}` for a message's
# id. oculus ships the `google`, `microsoft` and `github` rows; a hub's rows are laid over them by
# `key`, `{ key: x, removed: true }` taking one out, and Connect, the refresh and Account setup say
# which row or field is missing. Read from the primary hub alone.
# sign_in: []
#   example:
#   sign_in:
#     - key: google
#       name: Google
#       authorize: https://accounts.google.com/o/oauth2/v2/auth
#       token: https://oauth2.googleapis.com/token
#       calendar: https://www.googleapis.com/calendar/v3
#       mail: https://www.googleapis.com/gmail/v1/users/me
#       mail_link: 'https://mail.google.com/mail/u/0/#inbox/{id}'
#       calendar_scope: https://www.googleapis.com/auth/calendar.readonly
#       mail_scope: https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/gmail.send
#     - key: microsoft
#       name: Microsoft
#       authorize: https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize
#       token: https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token
#       calendar: https://graph.microsoft.com/v1.0
#       mail: https://graph.microsoft.com/v1.0
#       calendar_scope: Calendars.Read offline_access
#       mail_scope: Mail.ReadWrite Mail.Send offline_access
#     - key: github
#       name: GitHub
#       device_code: https://github.com/login/device/code
#       token: https://github.com/login/oauth/access_token
#       user: https://api.github.com/user
#       register: https://github.com/settings/applications/new
#       git_scope: repo
#       credential_address: https://github.com

# The folder of Node.js's releases Recover's cluster side downloads the build for the cluster from.
# oculus ships `https://nodejs.org/dist/`. Read from the primary hub alone. `sources` are the
# Recover sources of this hub's datasets: one reader row per source kind, the `kind` of a dataset's
# source being the row's `key` and the source's other fields filling the row's holes. A row may
# also hold `access`, `archive`, `pick`, `clash`, `expect` and `pace.field`. oculus ships eleven
# rows, laid over by the hub's by `key`; a source of a kind no row names is not fetched, and the
# Data view says so. `data_dir` is the folder under the home folder, written relative to it, that
# holds the datasets on this Mac and on every cluster alike: Recover acts only on a dataset whose
# `path:` is under `~/<data_dir>/`, and with it empty on none. `partitions` is the Slurm partition
# of Recover's Verify and Unpack jobs by the cluster's key; a cluster with none gets its default
# partition. Both are read from the primary hub alone, and oculus ships neither.
# recover:
#   node_download: https://nodejs.org/dist/
#   data_dir: ''
#   partitions: {}
#   sources: []
#   example:
#   recover:
#     data_dir: data
#     partitions: { my-cluster: main-cpu }

# The literature sources of the Literature search, read from the primary hub, in the order the
# search lists them. A row is a reader row: `key`, `name`, `format` (json, xml, html, text or
# none), `address` with `{name}` holes, `query` (each term of the search form to the parameter it
# is sent as), `paging`, `pace`, `wait`, `auth` (the `downloads` row of local.yml it reads, with
# `required: true` for a source that is off without it), `records` and `fields`. oculus ships
# eight rows, laid over by the hub's by `key`, `{ key: x, removed: true }` taking one out. `prefer`
# names, by source key, whose value a merged paper takes for its fields, its abstract and its PDF.
# literature:
#   sources: []
#   prefer: {}

# The journal browser of this hub's venues: one reader row, asked only when Search, More or Read
# from the browser is pressed. `query.issn` is what Read from the browser asks by; `filters`,
# `sorts` and `paging.sizes` are the choices the Journal Browser view offers.
# venues:
#   browser: {}
#   example:
#   browser:
#       key: utbrowser
#       name: UT Journal Browser
#       format: html
#       address: https://library.wur.nl/WebQuery/utbrowser
#       query:
#           words: { param: title }
#           issn: { param: q, params: { wq_fld: q } }
#       filters:
#           - label: Open access status
#             params: { wq_flt: journal/oa-status, wq_val: '{value}' }
#           - { label: JCR quartile, params: { wq_flt: jcr/category/kwartiel, wq_val: '{value}' } }
#       sorts:
#           - { label: CiteScore, params: { wq_srt_desc: citescore } }
#           - { label: SNIP, params: { wq_srt_desc: snip } }
#           - { label: SJR, params: { wq_srt_desc: sjr } }
#           - { label: 'Title, A to Z', params: { wq_srt_asc: journal/title } }
#           - { label: 'Title, Z to A', params: { wq_srt_desc: journal/title } }
#       paging:
#           kind: offset
#           param: wq_ofs
#           size: wq_max
#           sizes: [20, 50, 100]
#           total:
#               select: '#searchresult-functions .navbar-brand'
#               op: match
#               pattern: '/ (\d+)'
#       records: { select: 'table#records tbody tr' }
#       fields:
#           title: 'a[title="more info"]'
#           issn: { select: div.issns, op: match, pattern: '\d{4}-\d{3}[\dXx]', all: true }
#           publisher: div.author
#           fee: a.apc_discount
#           open_access: { select: li.open_access, attr: title }

# The addresses of the page links, read from the primary hub: a row is a `key` and an `address`
# holding `{id}`, and other holes filled from the hit's fields. A link whose row is missing is not
# drawn. oculus ships seven rows, laid over by the hub's by `key`, `{ key: x, removed: true }`
# taking one out.
# links: []
#   example:
#   links:
#     - { key: doi, address: 'https://doi.org/{id|path}' }
#     - { key: shellcheck, address: 'https://www.shellcheck.net/wiki/{id}' }

# The Zenodo deposit of the Deposits view's For review and Publish: `address` the base of every
# call, `timeout_s` the seconds one upload is given (every other call keeps the reader's limit),
# and `auth` the entry the token is read by, from the `downloads` row it names in the primary
# hub's local.yml, sent in its header after its prefix to `address` alone. Each field laid here
# replaces oculus's own, so a hub that sets only `address` (Zenodo's sandbox) keeps oculus's
# `timeout_s` and `auth`. `default_ignore` is the patterns the deposit's generated .gitignore
# adds when a project's code folder holds no .depositignore; none by default. `shown_statuses` is
# the words of `deposit_statuses` the Deposits view's Show ticks when a tab opens, read from the
# primary hub alone; the count on the Deposits tab is the rows with a tag among the projects of
# these statuses.
# deposit:
#   default_ignore: []
#   shown_statuses: [deposited, review-anon, pending]
#   zenodo:
#     address: https://zenodo.org/api
#     timeout_s: 600
#     auth: [{ header: Authorization, prefix: 'Bearer ', row: zenodo, required: true }]
#   example:
#   deposit:
#     default_ignore: [attic/]

# The writing rules: the globs of the files they leave alone, and of the files that draw arrows
# as icons, matched against the path from the file's root. Both empty by default.
# lint:
#   writing_skip: []
#   writing_glyphs: []
#   example:
#   writing_skip: ['**/vendor/**', '**/manuscript/**/*.tex']

# The conventions the audit holds this hub's projects to, each off until it is set but
# `deposit_freshness`, which is on until it is set to false. A project of a tier
# `research_audit.skip_tiers` names is held to none of them.
# `required_files`: a file a project must hold, a row requiring its file when each key it names
# is met: the project's stage meets `stages` (a word block of the stages: `words`, `not_words`,
# `flags`, `not_flags`), its tier meets `tiers` (a word block of the tiers: `words`, `not_words`),
# the project holds the folder `folder`, and it lies under one of the hub folders `folders` (a
# project of a workspace repository lies under none).
# `required_sections`: a heading a file of a project must hold while the dotted manifest key `key`
# has a value; a line holds it when it is the heading or starts with it and a space.
# `stage_folders`: the hub folders a project at the stages `stages` is kept under, matched by whole
# path segments; a project of a workspace repository is held to none.
# `markers`: the open markers a project's documents and the collection entries are scanned for,
# each matched in its own case; a marker that starts and ends with a letter or a digit is matched
# only as a whole word, and any other as it is written, so `%TODO` is found in `%TODO2`.
# `provisional_mark`: the mark that tags a manifest result as not final, matched in any case.
# `skip_folders`: the folders of a project whose files never change what the audit finds, besides
# its code folder. All three are off by default.
# `deposit_freshness`: whether the deposit check and the reproduction check run over the projects
# whose deposit status carries `shipped` and whose deposit mirror is on this machine: the tree the
# code folder would ship against the deposit's `origin/main`, and the commit a dated run names in
# `reproduced.commit` against it. false runs neither; true, the default, runs both.
# audit:
#   required_files: []
#   required_sections: []
#   stage_folders: []
#   markers: []
#   provisional_mark: ''
#   skip_folders: []
#   deposit_freshness: true
#   example:
#   audit:
#     required_files:
#       - { file: README.md, stages: { not_flags: [terminal] } }
#       - { file: present/present.yml, tiers: { words: [research] } }
#       - { file: code/README.md, folder: code }
#     required_sections:
#       - { file: README.md, heading: "## Data", key: datasets }
#     stage_folders:
#       - { stages: { words: [accepted, published] }, folders: [projects/archive/published] }
#     markers: ['%TODO', '%VERIFY', TODO, FIXME, TBD]
#     provisional_mark: '[PROVISIONAL]'
#     skip_folders: [attic]

# The website the primary hub's files are written into, a setting of the primary hub only. `folder`
# is the website's folder relative to the hub: the Career view's Write the website writes the three
# files of `files` named `cv`, `papers` and `industry` from the hub's files, and the audit compares
# the three with what the hub gives; empty writes and checks nothing. `cv` is the command run in
# that folder once the files are written, approved on its first run; empty runs nothing. `kinds`
# are the sections of the publications file in order: a manifest carrying `publication:` goes to
# the section `kind` of the first row whose `stages` hold its stage and whose `forms` hold its form,
# a row leaving one out placing no condition on it; `order` is whether its entries say the user's
# place among the authors, and `pub_pre` and `pub_post` the words printed before and after an
# entry's venue. A manifest no row takes gives no entry and a finding. `paper_fields` are the fields
# of an entry in order, each row writing a key `key`: left without a `from` it takes the record's
# own field of that key, and with one the value the word names: `project_title` or `project_year`
# the manifest's title or year, `author_place` the word of `author_places` for the user's place
# where the row of `kinds` says `order`, `kind_pre` or `kind_post` the words of that row, and
# `links_with_code` the links, the code link last under the name `code_link_name`. `paper_list` is
# the key a section holds its entries under. A hub with no row in `paper_fields`, or an empty
# `paper_list`, stops Write the website, and a word `code_link_name` or `author_places` does not
# hold where an entry needs it is left out and is one finding of the audit. `code_statuses` are the
# two words of a code deposit's status the code link reads, `deposited` for a published deposit and
# `review_copy` for the anonymous review copy, whose DOI is never linked; either left empty gives no
# code link and one finding of the audit. `doi_origin` is the address a DOI resolves at; left empty it gives no
# link by DOI and one finding of the audit. `file_header` is the comment line each generated file
# opens with, none when empty. `schema_section` is the `section:` word of a collection schema's
# fields that feed the website, which an entry's card and page do not draw; left empty every field
# is drawn.
# `site_programs` is the key of the website's own file whose map holds the research lines a paper
# may name; left empty it reads none, and a paper that names a line is one finding of the audit.
# `cv_sections` are the sections of the CV's file in order, each row writing a section `key` with
# the fields `fields` (at least one): a row's period goes in the field `cv_fields.timestamp` names
# as a timestamp under `period: timestamp` and in the field `cv_fields.period_text` names otherwise;
# in an employer CV the period is the period text, in the same field the row's `period` picks, and a
# supervision entry's student is always in the field `cv_fields.period_text` names. `record_fields`
# are what an employer CV's row of the section takes from the record it names when it holds none of
# its own, the fields `cv_fields.record_place` and `cv_fields.period` name when left out, and
# nothing for an empty list. `order` is the order of the section's rows: `by_date` puts the newest
# first, by the end of a row's period, an open end newest, then by its start, the rows with no
# period last; `by_hand`, which a row with no `order` is, puts the rows with a weight in the field
# `cv_fields.weight` names first, highest first, then the rows with none, newest first. Rows the
# order leaves equal keep the order they are read in: the collections' entries, the manifests, then
# the career file's lists. Another `order` is a finding of Settings and reads as `by_hand`, and a
# weight that is no whole number is a finding of the audit and reads as none. A key must start with
# a lower-case letter, hold only lower-case letters, digits, `_` and `-`, and not be the word of
# `cv_fields.person_block`; a key that breaks this, a row with no field and a key an earlier row
# holds are findings of Settings; a CV row whose section no row lists is written nowhere and is a
# finding of the audit, and a hub with no row stops Write the website. `cv_lists` are the career
# file's lists the CV reads, each row a `list`, the `section` its rows go to unless one names its
# own, and `reference: true` where the rows are built from the person each names. `cv_entry_fields`
# are the fields a collection entry writes on the CV under another name: the entry's field `from`,
# where it holds one, is written as `key`, and `own: false` leaves the entry's own field of that key
# out. `cv_fields` holds one word per role, each the name of a field the CV reads from the hub's
# records or writes in its files: the record's `period`, `section`, `weight` and `record_key`; a
# supervision entry's `students` with `student_person`, `student_topic` and `student_degree`; a
# reference's `reference_person` and `reference_reason` with the CV's `reference_name` and
# `reference_email`; a career row's `funding` with the funding entry's `funding_title`,
# `funding_place` and `funding_about` and the CV's `award_title`, `award_place` and `award_content`;
# an employer CV's `records` and `record_place`; the CV's `period_text`, `timestamp`, `row_title`,
# `row_place` and `rows`; the person block `person_block` with `first_name`, `last_name`,
# `person_links`, `link_email`, `link_orcid` and `link_place`; the career file's `profiles` and
# `profile_shared` with `shared_place`, `shared_email` and `shared_links`; and the sections
# `students_section` and `projects_section`. A role left empty reads nothing and writes nothing, and
# while `cv_sections` holds a row it is one finding of the audit.
# `cv_words` are the words a period prints, each a key of its own: twelve `months`, January first,
# `open_end` for a period with no end and `award_time` after the day of a timestamp. A period
# needing a word the setting lacks prints without it and is a finding of the audit; an empty
# `award_time` prints the day alone and is none. `files` gives the website's four files, each a path
# relative to its folder, `site` its own file; oculus names none, so a hub with a website sets all
# four. A path that is empty, is absolute, leaves the folder or names the file of another key
# stops Write the website and is one finding of the audit. The headings of the sections are the
# website's own, in `sections:` of its own file.
# website:
#   folder: ''
#   cv: ''
#   kinds: []
#   paper_fields: []
#   paper_list: ''
#   code_link_name: ''
#   author_places:
#     lead: ''
#     supervisor: ''
#     collaborator: ''
#   code_statuses:
#     deposited: ''
#     review_copy: ''
#   doi_origin: https://doi.org/
#   schema_section: ''
#   file_header: ''
#   site_programs: ''
#   cv_sections: []
#   cv_lists: []
#   cv_entry_fields: []
#   cv_fields:
#     period: ''
#     section: ''
#     weight: ''
#     record_key: ''
#     students: ''
#     student_person: ''
#     student_topic: ''
#     student_degree: ''
#     reference_person: ''
#     reference_reason: ''
#     reference_name: ''
#     reference_email: ''
#     funding: ''
#     funding_title: ''
#     funding_place: ''
#     funding_about: ''
#     records: ''
#     record_place: ''
#     period_text: ''
#     timestamp: ''
#     row_title: ''
#     row_place: ''
#     award_title: ''
#     award_place: ''
#     award_content: ''
#     rows: ''
#     person_block: ''
#     first_name: ''
#     last_name: ''
#     person_links: ''
#     link_email: ''
#     link_orcid: ''
#     link_place: ''
#     profiles: ''
#     profile_shared: ''
#     shared_place: ''
#     shared_email: ''
#     shared_links: ''
#     students_section: ''
#     projects_section: ''
#   cv_words:
#     months: []
#     open_end: ''
#     award_time: ''
#   files:
#     site: ''
#     cv: ''
#     papers: ''
#     industry: ''
#   example:
#   website:
#     folder: site
#     cv: python _scripts/cv_pdf_generator.py --save --quiet
#     kinds:
#       - { kind: thesis, forms: [thesis] }
#       - { kind: papers-in-review, stages: [submitted, revision], pub_pre: "Submitted to ", pub_post: "(Under review)" }
#       - { kind: journal, stages: [accepted, published], forms: [journal], order: true }
#     paper_list: papers
#     code_link_name: Code
#     author_places: { lead: first, supervisor: senior, collaborator: coauthor }
#     paper_fields:
#       - { key: authors }
#       - { key: title, from: project_title }
#       - { key: order, from: author_place }
#       - { key: links, from: links_with_code }
#     cv_sections:
#       - { key: experience, fields: [title, location, duration, url, about, hide], order: by_date }
#       - { key: awards, fields: [award, event, date, location, content, hide], period: timestamp }
#     cv_lists:
#       - { list: references, section: references, reference: true }
#       - { list: positions, section: experience }
#     cv_entry_fields:
#       - { key: title, from: cv_title }
#       - { key: status, from: cv_status, own: false }
#     cv_fields: { period: when, section: cv_section, weight: cv_weight, period_text: duration, rows: content, person_block: personal }
#     code_statuses: { deposited: deposited, review_copy: review-anon }
#     site_programs: programs
#     cv_words:
#       months: [Jan., Feb., Mar., Apr., May, Jun., Jul., Aug., Sep., Oct., Nov., Dec.]
#       open_end: Current
#       award_time: '15:59:00-0400'

# The values of the settings apps declare, by the setting's whole key. The Settings view writes it.
# app_settings: {}

# The counts the view tabs draw and the rail sums, by view id, in the form of `counts` in oculus's
# config/defaults/layout.yml. Set here, it replaces oculus's whole map for this hub.
# counts: {}

# This hub's words, each in the form of the key of the same name in oculus's
# config/catalogs/vocab.yml, and this hub's records are drawn in them. A map is laid over oculus's
# word by word: a word named here replaces oculus's in oculus's place, a new word comes after
# oculus's, and `<word>: null` takes oculus's word out. Only the words that differ are written.
# A word taken out, or left out of a list replaced whole here such as `roles`, also leaves every
# list that names it (a category's stages, a Focus lane's stages and chips and the words of its
# move_writes, a funding stage's statuses, a count's match, a board's tier and role, whose one word
# leaves an empty list); in a list written here, each such word is a finding at its place in this
# file, and it is not read. A flag a word carries for one use (`new_idea` of stages,
# `default_task`, `default_application` and `task_done` of statuses, `lead_declined`,
# `lead_applied` and `default_lead` of lead_statuses, `manifests` of ticker_categories, `default`
# of tiers, `archival` of pillar_kinds, `default` of radar_buckets and of radar_relevance) is
# carried by one word at most: two words carrying it are a finding naming both, and the flag then
# gives no word.

# The hex each palette token stands for.
# palette: {}
#   example:
#   palette: { "#0f766e": c-teal }

# The stages of this hub's projects, each with its label, its glyph, its colour and the flags that
# say what it does.
# stages: {}
#   example:
#   stages:
#     exploring: { label: Experimenting, icon: orange, color: "#f59e0b", live: true, on_map: true }
#     trialling: { label: trialling, icon: blue, color: "#2563eb", live: true, on_map: true }
#     stopped: null

# The forms of this hub's projects' output, each with its label and its glyph.
# forms: {}
#   example:
#   forms:
#     dataset: { label: "dataset release", icon: page }

# The chips of this hub's projects, each with its label, its glyph and the flags that say what it
# does.
# chips: {}
#   example:
#   chips:
#     on-hold: { label: on hold, icon: black, blocked: true }

# The statuses of this hub's collection entries, each with its colour and the flags that say what
# it does.
# statuses: {}
#   example:
#   statuses:
#     on-hold: { color: "#9ca3af", waiting: true }

# The statuses of this hub's Position Leads, each with the flags that say what it does and a
# colour.
# lead_statuses: {}
#   example:
#   lead_statuses:
#     shortlisted: { color: "#2563eb" }

# The colour of a Position Lead's fit chip, by its fit.
# leads_fit: {}
#   example:
#   leads_fit: { strong: "#16a34a", moderate: "#b45309", reach: "#9ca3af" }

# The colour of each collection lane bar of Focus, by the lane, as a palette tone.
# focus_lane_tones: {}
#   example:
#   focus_lane_tones: { funding: teal }

# The colour of each filter group of a project board's bar, by the group, as a palette tone.
# facet_tones: {}
#   example:
#   facet_tones: { form: teal }

# The kinds of project a manifest's `tier` names, each with its label. A tier named here replaces
# oculus's row of that key whole, so a row of oculus's the hub names is written with every field it
# keeps. `default: true` marks the tier a new project takes on a board naming no tier, or naming
# several with this one among them; one tier carries it at most, so a hub that moves it writes
# oculus's `research` row without it.
# tiers: {}
#   example:
#   tiers:
#     teaching: { label: Teaching, default: true }
#     research: { label: Research, unmarked: true }

# The words a manifest's `code_availability.status` takes, each with its label and its flags. A
# word named here replaces oculus's row of that word whole. `push: public` and `push: private` name
# the word Push writes for a repository of that visibility, one word each; `shipped: true` marks a
# deposit made, which the deposit check and the reproduction check read; `unmarked: true` leaves
# the word off a project card's tags.
# deposit_statuses: {}
#   example:
#   deposit_statuses:
#     archived: { label: archived, shipped: true }
#     legacy: null

# The words a manifest's `reproduced.status` takes, each with its label and its flags. A word named
# here replaces oculus's row of that word whole. `dated: true` marks a run with a date, which the
# card's details and a deck draw and the audit asks for, and whose `reproduced.commit` the
# reproduction check compares with the deposit; `unmarked: true` leaves the word off a project
# card's tags.
# reproduced_statuses: {}
#   example:
#   reproduced_statuses:
#     partial: { label: partly reproduced, dated: true }

# The tiers the audit's research rules leave alone, and whose projects the Orphans card leaves out.
# research_audit: {}
#   example:
#   research_audit: { skip_tiers: [personal, software] }

# The colour of a dataset's access chip, by its access.
# data_access: {}
#   example:
#   data_access: { embargoed: "#7c3aed" }

# The command center's deadline groups, in the order it draws them, each with the dotted keys of the
# words of its heading, its glyph and the noun of a line's due and overdue sentences; the one word
# `manifests: true` marks is the group of the projects' own deadlines. A collection's `ticker:`
# names the command center group its dated lines are drawn in; the lines of the file flagged
# `tasks` are Tasks lines, dated or not, and take only their glyph from it.
# ticker_categories: {}
#   example:
#   ticker_categories:
#     report: { label: views.statements, glyph: views.statements_glyph, noun: focus.command.word_task }

# The categories this hub's projects are filed under, each a row with its `key` and its `color`; a
# row naming no colour is a finding and is drawn with none. A row's `sort` orders its section's
# cards after the pinned ones, a list of `stage`, `year` (newest first, no year last) and `title`,
# and a row with none goes by stage, then title. A row named here replaces oculus's row of that key
# whole, its `sort` included, in oculus's place, a new row comes after oculus's, and
# `{ key: <key>, removed: true }` takes oculus's row out.
# categories: []
#   example:
#   categories:
#     - { key: idea, label: { one: early idea, other: early ideas }, color: "#7c5cff", stages: { words: [nascent, scoping] }, sort: [title] }
#     - { key: released, removed: true }

# The colour this hub's project boards draw their rail count in, written #rrggbb, in place of
# oculus's: the primary hub's on every board, another hub's on a board whose `hub:` names it.
# rail_color: "#16a34a"

# The lists below are replaced whole, since their order is their meaning: set here, the list is
# this hub's in full. A row of the wrong kind, or two rows naming one `key` (one `label` in a list
# of stages, one word in `deck_order`), is a finding, and oculus's list stands; `focus_clusters`
# is read row by row, such a row being a finding and not read.

# The clusters the Focus board groups its lanes in, in drawing order, each with the dotted keys of
# the words of its heading (`label`) and its glyph (`glyph`), whether it is drawn muted, its
# `layout` (`columns`, its lanes side by side under its heading, or `full_width`, each lane a
# section of its own under the lane's label), `sort: title` to order its cards by title, and
# `awaiting: true` to count its lanes' projects in the awaiting box.
# focus_clusters: []
#   example:
#   focus_clusters:
#     - { key: now, label: focus.cluster_now, glyph: focus.now_glyph, muted: false, layout: columns, awaiting: true }
#     - { key: idea, glyph: focus.ideas_glyph, muted: true, layout: full_width, sort: title }

# The Focus lanes, in the order they are drawn, each with the cluster it is drawn in, the stages or
# chips it takes, and what a move onto it writes (`move_writes`, a `stage` of its stages or a
# `chip` of its chips); a lane without `move_writes` takes no move.
# focus_lanes: []
#   example:
#   focus_lanes:
#     - { key: run, label: Run, sub: "getting the numbers", color: "#16a34a", cluster: now, stages: [exploring], move_writes: { stage: exploring } }
#     - { key: idea, label: Idea, sub: "ideas not started yet", color: "#b5638a", cluster: idea, stages: [nascent], move_writes: { stage: nascent } }

# The stages stacked inside the Focus Funding column, each with the statuses it matches.
# fund_stages: []
#   example:
#   fund_stages:
#     - { label: "Submitted", color: "#16a34a", statuses: [submitted, under-review] }

# The stages stacked inside the Focus Job applications column, each with the statuses it matches.
# position_stages: []
#   example:
#   position_stages:
#     - { label: "Applied", color: "#0891b2", statuses: [applied] }

# The stages stacked inside the Focus Teaching & supervision column, each with the statuses it
# matches.
# teaching_stages: []
#   example:
#   teaching_stages:
#     - { label: "Ongoing", color: "#16a34a", statuses: [ongoing] }

# The roles a person holds on a project, in the order the project form offers them, each with the
# manifest field that lists its people.
# roles: []
#   example:
#   roles:
#     - { key: lead, label: Lead, field: lead }
#     - { key: student, label: Student, field: collaborators }

# The categories a venue's category takes, in order: `key` the word a venue's category writes,
# `label` the heading of its section of the Venues view and its word in the venue form, and
# `ribbon: true` the month ribbon over that section.
# venue_categories: []
#   example:
#   venue_categories:
#     - { key: journal, label: Journals }
#     - { key: conference, label: Conferences, ribbon: true }
#     - { key: workshop, label: Workshops, ribbon: true }

# The kinds a pillar line's `kind` takes, in order: `key` the word a line's kind writes, `label`
# the heading of its section of the Pillars view, `color` the hue of that heading, and
# `archival: true` the kind of the lines off the pillars, whose cards are muted and whose section
# holds the Archival card. A line whose kind names no row is drawn under Other.
# pillar_kinds: []
#   example:
#   pillar_kinds:
#     - { key: pillar, label: Pillar, color: "#2563eb" }
#     - { key: provisional, label: Provisional, color: "#d97706" }
#     - { key: offpillar, label: Off-pillar, color: "#9ca3af", archival: true }

# The tiers a venue's tier takes, best first, each with its glyph, colour and label; the glyph is
# what a project card's Venue tag draws in the tier's colour, and a tier with none draws the venue
# glyph.
# venue_tiers: []
#   example:
#   venue_tiers:
#     - { key: core, glyph: crown, color: "#7c3aed", label: core }
#     - { key: unrated, color: "#94a3b8", label: unrated, assignable: false }

# The colour of a venue's rank tag and of its cost tag on its card, by a fragment of its
# free-text `quartile` and of its `free`: the first fragment, in the map's order, that the text
# holds with case ignored decides, and a text that holds none is drawn grey. Laid over oculus's
# maps word by word.
# venue_ranks: {}
# venue_costs: {}
#   example:
#   venue_ranks: { "core a*": "#7c5cff", sjr q2: "#2563eb" }
#   venue_costs: { diamond: "#16a34a" }

# The texts that, held by a venue's `quartile` or `timing` with case ignored, mark it on the
# month ribbon as running every other year.
# venue_biennial: []
#   example:
#   venue_biennial: [biennial, every two years]

# The texts a venue's `jif` is written as when it has no impact factor, compared trimmed and with
# case ignored; a project card's venue line and the venue's card leave such a JIF out.
# venue_no_jif: []
#   example:
#   venue_no_jif: [none, "-", n/a]

# The buckets of Lit Watch, in the order they are drawn, each with its glyph, label and colour;
# `default: true` marks the bucket an entry whose bucket no row names is drawn under and the one a
# Literature card's Add form preselects; `spark: true` marks a bucket whose papers offer the card's
# Idea form.
# radar_buckets: []
#   example:
#   radar_buckets:
#     - { key: cite_baseline, glyph: green, label: "Cite / baseline", color: "#16a34a", default: true }

# The words a Lit Watch entry's `relevance` takes, the closest first, each with its colour;
# `default: true` marks the one a Literature card's Add form preselects. Laid over oculus's map
# word by word.
# radar_relevance: {}
#   example:
#   radar_relevance:
#     critical: { color: "#b91c1c" }

# The order a deck places the categories in: the decks a group of a deck adds by `discover: true`
# go category by category in this order, the decks of one category by its row's `sort` and then
# the board's own order (stage, then title), then the decks whose project no row holds, by folder.
# A deck reads no pin: a pinned project's deck is placed as any other. A category left out comes
# after the listed ones, in the order of `categories`. Each word is a `key` of this hub's
# categories; a key no row holds, or a key named twice, is a finding.
# deck_order: [publications, other-outputs, in-review, in-flight, released, umbrella, idea, dead-ends]
#   example:
#   deck_order: [idea, in-flight, publications]

# The fields this hub adds to the form of its own projects. A row is a field of the form with
# `field:`, the key of project.yml it adds, beside its `label`, `type`, `section`, `help` and, where
# its widget takes them, `foreign_key`, `options` and `required`. The field is drawn after oculus's
# fields of its section, in this order, and is a known key of this hub's manifests only. A row with
# no field, naming a field the form already has or an earlier row names, a section the form lacks,
# a type the form does not draw or a `foreign_key` that names no collection of the hub, `projects`
# or vocab list is a finding, and the row is left out.
# manifest_fields: []
#   example:
#   manifest_fields:
#     - { field: grant_id, label: Grant, type: text, section: Core, help: "The grant number." }
```

## local.yml

This machine's own values. Keep the file out of git. Oculus reads the keys from the primary hub's file only, except `accounts`, `calendars`, `mail` and `clusters`, whose rows are read from every hub. A path that starts with `~` is under your home folder; any other relative path is read from the hub's folder.

```yaml
# The port the server listens on. Read when the server starts.
# port: 8790

# The key of your own person, which the Person page's "this is me" button writes: a person of any
# hub, read from this hub's people first.
# self: me

# This machine's account on each cluster of slurm.resource: the user name ssh logs in with and the
# key file it offers, an absolute path or one under ~/. A cluster with no row connects as ssh's
# own configuration says. Account setup's Save and Settings write the rows. The rows of every
# hub's file are read, the primary hub's first.
# clusters: []
#   example:
#   clusters:
#     - { resource: my-cluster, user: me, key_file: ~/.ssh/id_ed25519_my-cluster }

# The programs oculus starts.
# claude_bin: claude
# codex_bin: codex
# commit_message_account: personal
# The program an https address is handed to: /usr/bin/open on macOS, xdg-open on Linux, wslview
# under WSL2.
# open_bin: /usr/bin/open
# rite_dap_bin: rite_dap

# The agent account folders the Usage view reads. Without rows, ~/.claude and ~/.codex.
# accounts:
#   - { tool: claude, dir: ~/.claude, label: personal }
#   - { tool: codex, dir: ~/.codex, label: personal }

# Calendar accounts, added by the Calendar view. provider: google, microsoft or ics.
# calendars:
#   - { provider: google, label: work }
# calendar_dir: ~/.oculus/calendar

# Mail accounts, added by the Inbox view. provider: google or microsoft.
# mail:
#   - { provider: google, label: work }
# mail_dir: ~/.oculus/mail

# The address the Literature search sends to a source whose row names a `contact` parameter.
# literature:
#   mailto: you@example.org

# Accounts for the services the reader rows name, one row per service: a row's `auth` names the
# `service` it reads, for the Literature search's keys and the Data view's Recover, and the
# Deposits view's For review and Publish read the Zenodo token from the row `deposit.zenodo.auth`
# names (`zenodo`), which no reader row is handed. A row nothing names is read and unused.
# downloads:
#   - { service: physionet, user: <user name>, secret: <password> }
#   - { service: kaggle, user: <user name>, secret: <key> }
#   - { service: synapse, secret: <token> }
#   - { service: wos, secret: <key> }
#   - { service: zenodo, secret: <personal access token, scopes deposit:write and deposit:actions> }

# Where oculus keeps this machine's files.
# changes: ~/.oculus/changes.jsonl
# history: ~/.oculus/history
# approvals: ~/.oculus/approvals.json
# lsp: ~/.oculus/lsp
# schedule_record: ~/.oculus/schedule.json
# sessions_cache: ~/.oculus/transcript-cache.json
# sessions_overrides: ~/.oculus/sessions.json

# The folders a session's workspace is looked for under: a session outside a repository is filed
# under the folder one level below the deepest of them that holds its working folder.
# sessions_roots: [~/workspace, ~/data, ~]
```

## .gitignore

Keeps `local.yml` out of git. Make Folder a Hub... writes it beside `local.yml`.

```gitignore
# local.yml holds this machine's own values and its secrets: keys, tokens and passwords.
local.yml
```

## bookmarks.yml

The star in the Files view writes this file. An entry with a `root` and no `path` is the root's top.

```yaml
title: Bookmarks

schema:
  - field: label
    type: text
    label: Label
    primary_key: true
    display: 1
    required: true
    help: The name the bookmark is listed and found by.
  - field: root
    type: select
    label: Root
    help: The key of the root the file browser serves that the file or folder lies under.
  - field: path
    type: text
    label: Path
    help: The file or folder inside the root; left out, the bookmark is the root's top.

entries:
#  - { label: Manual, root: my-repo, path: docs/manual.md }
#  - { label: My repo, root: my-repo }
```

## workspaces/\<name>.yml

One workspace: the folders oculus opens. The file name is the workspace's name.

```yaml
# Each folder: a name (letters, digits, `.`, `_`, `-`) and a path (`~/...` or absolute).
# `repository_scan_depth` (0 up, or -1 for no limit) overrides the global depth for that folder.
folders:
  - { name: my-hub, path: ~/research/my-hub }
#  - { name: my-tool, path: ~/code/my-tool, repository_scan_depth: 2 }

# The hub whose .oculus/local.yml and own files this machine uses.
primary: my-hub

# The workspace's own values of oculus's options, keyed as oculus's config/defaults/ files key
# them, with no file names. The Settings view writes them. A key of a hub's config.yml (the
# wallpaper image, the scan folders and the other hub settings) is set there and not here.
# A scalar or a list without a key field replaces oculus's value whole. A keyed list (rail by
# `page`, floats by `view`, themes, latex.recipes and latex.tools by `name`,
# code_themes.vscode by `class`, code_themes.shiki by `id`) overrides oculus's entry with the
# same key, and `removed: true` takes oculus's entry out. A map (counts, boards, nav_groups and the others)
# overrides by its keys, and a key set to null takes oculus's key out. A rail entry's
# `project_boards: true` places the project boards of `boards` in that entry's group, and a board
# added here, with its `label` and `glyph` words, is a view of its own in that group.
# The six catalogs, `agents`, `patterns` (file nesting), `glyphs`, `icons`, `latex_editing` and
# `latex_unimath`, are laid over oculus's in oculus's place: an entry named here replaces oculus's
# where it stands, a new entry comes after oculus's, `<name>: null` takes one out, and a Unicode
# math row is matched by its `command`, `{ command: <command>, removed: true }` taking it out.
# `locale` is the display language: `en`, or the languageId of a display language an approved,
# enabled app contributes. `text` replaces words of the interface by the dotted key of oculus's
# text catalog, over the display language and over oculus's English words.
# settings:
#   code_theme: vscode-dark-2026
#   terminal: { font_px: 14 }
#   rail:
#     - { page: focus, label: Focus board }
#     - { page: literature, removed: true }
#   counts:
#     hpc: null
#   glyphs:
#     red: R
#   latex_unimath:
#     - { command: mbfalpha, detail: "U+1D736", documentation: "bold alpha" }
#   locale: en
#   text:
#     views.settings: Preferences
```

## schedules.yml

A list of schedules. Each runs one thing: an update task, a command of a repository's `commands.yml`, or a prompt.

```yaml
# - name: Weekly radar
#   runs: { task: litwatch }        # a task of the hub's update_tasks in .oculus/config.yml
#   when: "0 7 * * 1"               # cron; without `when` it runs only from Run now
#   paused: true
#   unattended: true                # runs without asking for permissions
#
# - name: Lab radar
#   runs: { task: litwatch, hub: lab }  # the task of the hub named lab; without `hub`, the primary's
#   when: "0 7 * * 3"
#
# - name: Nightly build
#   runs: { command: build, folder: ~/code/my-tool }
#   when: "0 2 * * *"
#
# - name: Morning summary
#   runs: { prompt: "Summarise yesterday's commits.", folder: ~/research/my-hub }
#   when: "0 8 * * 1-5"
```

## Update tasks

An update task is a row of the `update_tasks` list of a hub's `.oculus/config.yml` and a Markdown file of that hub, `.oculus/tasks/<task>.md`, and any hub of the workspace may have them. The four templates below are the tasks `litwatch`, `scout`, `inbox` and `linkedin`, and the example rows of `update_tasks` in the config.yml template list them. The Update tray and a schedule start a Claude Code session in the folder of the hub whose task it is and ask it to follow the file step by step, so the file is the whole instruction for one run. The tray offers each row of every hub whose file the hub holds, the primary's first and each hub's in the order of its rows, under the row's label, and names a row by its hub when two rows have that label; a schedule names its hub with `hub:`, the primary when it names none, and its task must be one the hub's `update_tasks` lists. A save from the Schedule dialog keeps the `hub:` an entry names, the primary's name included, writes none for an entry that names none and runs the primary's task, and writes `hub:` for the task of any other hub. Each template has the same sections: what the task does, the steps, the guardrails and the finish line. Replace every `<...>` with your own words; the rest can stay as it is.

### .oculus/tasks/litwatch.md

Lit Watch adds new papers to the radar file, which the Lit Watch view draws.

```markdown
# Lit Watch: the literature radar

This file is the whole instruction for one run of the Lit Watch update task. The radar is the file the `radar` key of `.oculus/config.yml` names (`.oculus/data/literature/radar.yml` by default); oculus's Lit Watch view draws it.

## What it does

- Defensive: for each project in <the project folders to watch, for example projects/active/*>, find new papers and put each in one bucket: `preemption` (it could take the project's novelty claim), `cite_baseline` or `adjacent`.
- Ideas: for each motif below, find papers that could start a new idea, in the bucket `idea`, each with its `motif` and its `maps_to` (a project id, or `new-idea-candidate`).

## Motifs

1. <a method or topic to watch>
2. <another>

## Steps

1. Read the radar file: collect every `url` already there and `meta.last_run`.
2. List the projects to watch, and the motifs above.
3. For each project and each motif, search for papers since `meta.last_run` (on the first run, <the years to cover>). For a project, read its `project.yml` and `README.md` first to find its claim and its search terms. One subagent per project or motif may search in parallel.
4. Drop every hit whose `url` is already in the file. Add the new ones under `entries:` with `found:` set to today, in the fields of the file's `schema:`, and set `meta.last_run` to today. Keep every earlier entry as it is.

## Guardrails

- Real papers only, each with a working address. Never make one up.
- The radar is a watch: it changes no project file and no manuscript.
- Write every value in plain ASCII.
- <what the radar file must never be: committed, shared, ...>

## Finish

End with the number of new entries in each bucket and the files changed.
```

### .oculus/tasks/scout.md

Scout adds open positions to the leads file, which the Position Leads view draws.

```markdown
# Scout: open positions

This file is the whole instruction for one run of the Scout update task, and it is the search spec: edit it to tune what the scout looks for. The leads are the file the `leads` key of `.oculus/config.yml` names (`.oculus/data/academic/leads.yml` by default); oculus's Position Leads view draws it.

## Profile

<who the positions are for: the field, the degree, the years of experience, the languages>

## What to look for

- Include: <the kinds of position and the topics that are in scope>
- Exclude: <the kinds of position and the topics that are not>
- Where: <the countries or cities>

## Fit

- strong: <squarely in profile>
- moderate: <adjacent>
- reach: <one point of overlap>

## Sources

- <a job board or a search address>
- <another>

## Steps

1. Read the leads file and collect every logged `url`, and every title with its institution.
2. Search the sources above for positions open today or later.
3. For each position in scope that the file does not hold, rate its fit with a one-line reason.
4. Add each new position at the top of `entries:`, in the fields of the file's `schema:`, with `status: open`. Write `deadline` as the posting's closing day, `YYYY-MM-DD`, or leave it out when the posting gives none; write `rolling: true` for a posting that reads applications as they arrive, with or without a day; and put every other word the posting says about its deadline in `note`. Keep the `schema:` block as it is.
5. Add one line at the top of `meta.log` that starts with today's date and holds the word `scout`, then the sources checked and the count of new leads. Oculus reads the scout's last run from the newest such line, so a run that finds nothing still writes its line.

## Guardrails

- Only real positions that are open today, each with its address. Never make one up.
- Change only the leads file, and never a lead whose `status` is no longer `open`.
- Write every value in plain ASCII.

## Finish

End with the new leads (title, institution, deadline, fit) and the `meta.log` line written.
```

### .oculus/tasks/inbox.md

Inbox writes a note for each thread on your plate into the triage file, which the Inbox view draws.

```markdown
# Inbox: email triage

This file is the whole instruction for one run of the Inbox update task. It needs a mail connector of the Claude session (<the connector's name>); without it, say so and stop. The notes go to `<mail_dir>/triage.json`, where `mail_dir` is the key of `.oculus/local.yml` (`~/.oculus/mail` by default). Oculus reads the mailboxes itself; this task writes only what each thread wants.

## Steps

1. Collect the threads on the plate: <the searches that find them, for example the unread threads in the inbox>. If none is found, write an empty set of notes and stop.
2. Read each thread and give it a `kind`: `reply` (it waits for an answer, and the note holds a draft), `action` (it asks for something to be done, which `what` states) or `info`.
3. Read `triage.json` when it exists, keep every note of a thread not read this run, and write the file as `{ "run": "<today>", "notes": { "<account key>-<thread id>": { "kind": "reply", "what": "...", "draft": "...", "written": "<ISO 8601 time>" } } }`. The account key is the `<provider>-<label>` of the mailbox's `mail:` row of `local.yml`.

## Guardrails

- Never send a message and never make a draft in the mailbox; a draft lives in the note only.
- Never set `triaged`: the Inbox view sets it.
- An empty plate gives an empty set of notes; never pick other mail to fill it.
- <the language and the tone of a draft>

## Finish

End with the number of threads on the plate and the count of each `kind` written.
```

### .oculus/tasks/linkedin.md

LinkedIn drafts a post into the posts folder, which the LinkedIn view draws; the view's Mark posted records the post once it is made.

```markdown
# LinkedIn: draft a post

This file is the whole instruction for one run of the LinkedIn update task. The posts are the folder `linkedin_dir` of `.oculus/config.yml` names: `NN-<slug>.md` is a post made, with `title`, `date`, `category` and `publish` in its front matter, and a file whose name starts with the `linkedin_idea_prefix` of `.oculus/config.yml` is an idea. This task drafts and never posts; the LinkedIn view's Mark posted records a post once it is made.

## Steps

1. Pick a topic: the most timely idea, or a real milestone of a project (read its `project.yml` and `README.md`).
2. Draft the post in <the voice and the length to write in>, and show it for review.
3. On request, save the draft as an idea, its name the `linkedin_idea_prefix` followed by `<slug>.md`, with `publish: False`.

## Guardrails

- Never post: there is no LinkedIn connector.
- Claim only what is true; the folder may be public.
- <what a post must never hold>

## Finish

End with the path of any file written.
```

## notes/\<name>.md

A note is a Markdown file in the hub's notes folder, `<hub>/.oculus/notes/` unless the hub's `notes_dir` names another, and its file name without `.md` is its title. Copy this head to the top of a note to give it tags.

```markdown
---
tags: []                # the note's tags, each a word: [paper, review]
---
```

`tags:` is the one key oculus reads. It takes a list, each text item one tag, or one text whose words, split on spaces and commas, are the tags; a tag of digits only is not read. A `#` inside the head starts a YAML comment, so a tag is written there without it or quoted (`"#paper"`). A `#word` in the note's text is a tag too, of letters, digits, `_`, `-` and `/`, not only digits, and not in code. Any other key is kept in the file and not read. The preview hides the head.

## project.yml

One project. `tier` and `stage` are required, and a project naming no `lead` is an Audit finding. Every other key is optional.

```yaml
# --- Core
tier: research          # research, personal or software: the kind of project, which with your
                        # role and the stage puts it on its boards
stage: nascent          # nascent, scoping, umbrella, de-risking, exploring, in-prep, building,
                        # submit-ready, submitted, revision, accepted, published, released, failed
                        # or stopped; the stage puts the project on its Focus lane
# form: journal         # journal, conference, thesis, abstract, poster or tech-report
# short: my-project     # short name for cards and lists
# title: ""
# status:
#   chips: []           # from the chips list, such as blocked, parked, numbers-to-run, results-in;
                        # blocked and parked put the card on the Blocked and Backburner lanes
#   line: ""            # one short line
# pin: true             # keep the card at the top of its board
# venue: ""             # a venue's id from the venues registry
# links: []
# tags: []
# year: 2026

# --- Content
# eli5: ""              # two plain sentences
# next: ""              # the next action
# latest: ""            # what changed last
# results: []           # one claimable result per line
# ideas: []             # one avenue per line

# --- Connections (keys of other files)
# domain: ""            # domains registry
# pillars: []           # pillars registry
# funding: []           # funding registry
# lead: []             # people registry: who leads the project, several for co-first authors
# collaborators: []     # people registry
# supervisors: []       # people registry: who supervises the work, listed last among the authors
# waiting-on: []        # people or projects
# related: []           # other projects
# datasets: []          # data registry

# --- Dates
# deadline: YYYY-MM-DD
# submitted: YYYY-MM-DD # the day last submitted to the venue that holds the paper now
# followup: []          # written by the card: { do, after, done, lead, supervisors, collaborators }, hidden until after
# snooze: YYYY-MM-DD    # off the ticker until this date
# subtasks: {}          # written by the card: { do, deadline, done, snooze, lead, supervisors, collaborators }

# --- Deposit and compute
# code_availability:
#   status: pending     # the GitHub repository's, a word of deposit_statuses in vocab.yml: deposited, review-anon, pending, legacy or none
#   date: YYYY-MM-DD    # the GitHub repository's
#   url: ""
#   doi: ""             # the deposit's DOI: For review and Publish write the Zenodo concept DOI, a DOI of another service is typed here
#   repo: ""            # public repository name, lowercase words joined by dashes
#   description: ""
#   homepage: ""
#   topics: []
#   visibility: public  # public or private
#   anonymize: []       # rows { term, as }: each term replaced by as (Anonymous) in the review copy
#   zenodo_status: none # the Zenodo deposit's: none, review-anon or deposited
#   zenodo_date: YYYY-MM-DD # the Zenodo deposit's
# repository:
#   url: ""             # the remote; Clone fetches it
#   visibility: private # public or private
#   description: ""
#   homepage: ""
#   topics: []
#   date: YYYY-MM-DD
# compute: []           # resources registry
# reproduced:
#   status: reproduced  # a word of reproduced_statuses in vocab.yml: reproduced, legacy or none
#   date: YYYY-MM-DD    # the day of the run, for a status that carries dated
#   commit: ""          # the deposit commit the run was made from, a full or short hash in quotes
#   note: ""

# --- Outcome
# outcome: ""           # a citation, or why it stopped
# doi: ""

# --- Website
# publication:          # the paper's entry in the website's publications; the rows of
                        # website.paper_fields say which of its fields an entry writes and which
                        # value comes from the rest of the manifest (a key not below is held too,
                        # and needs a row in the hub's manifest_fields, since the manifest schema
                        # does not name it)
#   authors: ""         # the authors as the website prints them
#   book: ""            # the venue as the website prints it
#   program: []         # research lines, keys of the map website.site_programs names in the website's own file
#   url: ""             # the address the title links to
#   links: []           # { name, url } rows in the order the website prints them, the code link left out
#   abstract: ""
#   pub_last: ""        # a mark printed after the authors, such as Spotlight
#   hide: false         # kept off the website while it stays in the file
#   cv_hide: false      # kept off the CV while it stays on the website
#   rank: 1             # the place in its section, lowest first
# cv:                   # the project's row in the CV's projects
#   title: ""           # when it is not the manifest's title
#   url: ""
#   when: 2015-01/..    # the period, which the CV prints as Jan. 2015 - Current
#   about: ""
#   role: ""
#   hide: false         # kept off the CV
#   cv_hide: false      # kept off the CV while it stays on the website
#   weight: 1           # the row's weight in the CV's projects, a whole number; higher comes first

# --- Rare
# paths: {}             # code_dir, deck_dir, cluster and a project_docs label, each when not the hub's
```

`id` is the folder's name and is never written. `subtasks` and `snooze` are written by the card.

## settings.yml

Editor settings for the files of one repository, per language. Any other top-level key is not read.

```yaml
languages:
#  python:   { tab_size: 4, insert_spaces: true, word_wrap: "off", rulers: [100], format_on_save: true }
#  markdown: { word_wrap: "on" }
```

## commands.yml

Named commands of one repository, run from the Repositories view, a project card or Run Command. Add Command... on a project card's command bar, on the command bar the Repositories view draws for each repository and the Deposits view for each project folder, or on the menu of the repository's row in the Repositories view adds an entry at the end of the list, and makes the file from this template when the folder has none; Edit and Delete on an entry with a `run` change only that entry and keep its other keys and your comments.

```yaml
commands:
#  - name: build
#    run: npm run build
#    cwd: app                  # a folder inside the repository
#    default: build            # build or test; one of each
#  - name: test
#    run: npm test
#    depends_on: [build]       # runs these first
#    default: test
#    problemMatcher: $tsc      # a matcher an app declares
```

## launch.yml

Debug configurations of one repository.

```yaml
configurations:
#  - name: Debug the open file
#    program: ${file}
#  - name: Benchmark
#    program: utils/benchmark/fib.rite
#    cwd: utils
#    before: build             # a command of commands.yml, run first
#    type: rite                # or the type of an app's debugger
#    request: launch           # launch or attach
```

## cpp.yml

Compile configurations clangd can use for one repository.

```yaml
configurations:
#  - name: debug
#    compile_commands: build/debug   # a folder holding compile_commands.json
#    fallback_flags: [-std=c++20, -Iinclude]
```

## app.yml

An app's manifest. `name`, `title` and `bridge` are required. The Apps guide explains each key.

```yaml
name: my-app                 # lowercase letters, digits and dashes; equals the folder's name
title: My app
bridge: 1
# description: ""            # up to 200 characters
# glyph: app_view            # a glyph name
# entry: index.html
# reads: []                  # channels
# writes: []                 # write kinds
# connects: []               # https origins the page may reach
# host: host.mjs             # a program run on this machine
# files: []                  # machine apps: folders the page may read
# secrets: true
# activation: [onTab]        # needs host
# depends: []                # other machine apps
# contributes:
#   commands: []
#   keybindings: []
#   menus: {}
#   viewsContainers: {}
#   views: {}
#   customEditors: []
#   configuration: {}
#   themes: []
#   iconThemes: []
#   languages: []
#   grammars: []
#   snippets: []
#   semanticTokenTypes: []
#   semanticTokenModifiers: []
#   semanticTokenScopes: []
#   jsonValidation: []
#   configurationDefaults: {}
#   debuggers: []
#   breakpoints: []
#   taskDefinitions: []
#   problemPatterns: []
#   problemMatchers: []
```

## The hub's data files

Every data file has the same shape: an optional `title:`, a `schema:` that lists its fields, and the entries. The one field of the schema flagged `primary_key: true` is the one an entry is found by: every entry holds a value there, no two entries hold the same one, and a reference to the entry from another file stores it. A schema that flags no field, or two, is a finding, and its entries are drawn but take no edit, Add or remove. The fields carrying `display:` ranks are what a card heading and a reference to the entry show: the filled field of the lowest rank, else the primary key. Each template ends with one entry, commented, holding every field; uncomment it and fill it in.

A new entry is written into the file of the hub that lists its collection. With more than one hub listing the collection, Add asks which hub's file takes it, and the `new-entry` write names that hub by its `root`; an app's `new-entry` reaches the primary hub alone.

A schema line takes these keys:

```yaml
- field: name          # the key in each entry
  type: text           # text, textarea, date, period, checkbox, select, tags, metalist, raw or records
  label: "Name"        # the words for the field in the editor, a list's column and a card or page; the field name when absent
  primary_key: true    # the field an entry is found by; one field, never a list or map field
  display: 1           # what a reference to the entry shows, the lowest filled rank first
  required: true       # or required: { when: { role: present } }
  options: [a, b]      # the values a select or tags field takes: a word, or { key: a, label: "A" }
  foreign_key: people  # takes the primary keys of a collection by its key, `projects`, or `vocab.<list>`
  filter: true         # select, tags, text or period: a filter of the field beside the view's search
  when: { category: conference }   # the field is allowed only while this holds
  help: "One line."    # shown in the editor and on hover
  section: Core        # the editor's group; a name of the form's list keeps its place, another comes after them, and a row with none goes under Other, last
  # records only: fields (the inner schema), open (more keys allowed), map (a map, not a list)
```

### .oculus/data/research/venues.yml

```yaml
title: Venues
schema:
  - { field: name,           type: text,     display: 2, required: true, section: Core, help: "The venue's full name." }
  - { field: id,             type: text,     primary_key: true, section: Core, help: "The id a project's venue names." }
  - { field: short,          type: text,     display: 1, section: Core, help: "Short name or acronym." }
  - { field: category,       type: select,   foreign_key: vocab.venue_categories, section: Core, help: "journal, conference, thesis or meeting." }
  - { field: jif,            type: text,     section: Indexing, help: "Impact factor." }
  - { field: quartile,       type: text,     section: Indexing, help: "Quartile in its category." }
  - { field: tier,           type: select,   foreign_key: vocab.venue_tiers, section: Core, help: "flagship, strong or specialist." }
  - { field: wos,            type: text,     section: Indexing, help: "Web of Science indexing." }
  - { field: scopus,         type: text,     section: Indexing, help: "Scopus indexing." }
  - { field: format,         type: text,     section: Core, help: "LaTeX class or template." }
  - { field: free,           type: text,     section: Core, help: "Open-access and charge note." }
  - { field: wants,          type: textarea, section: Content, help: "What it publishes." }
  - { field: themes,         type: tags,     options: [{ key: core-ml, label: "Core ML" }, { key: clinical, label: "Clinical" }], section: Content, help: "Theme words: core-ml or clinical." }
  - { field: link,           type: text,     section: Core, help: "Web address." }
  - { field: timing,         type: text,     section: Dates, help: "When submissions are open." }
  - { field: deadline,       type: date,     section: Dates, help: "Next submission deadline." }
  - { field: deadline_month, type: text,     when: { category: conference }, section: Dates, help: "Usual deadline month, such as Aug." }
  - { field: held_month,     type: text,     when: { category: conference }, section: Dates, help: "Usual month it is held." }
  - { field: call,           type: text,     section: Dates, help: "Call-for-papers address." }
  - { field: email,          type: text,     section: Core, help: "Editorial office address." }
entries:
#  - name: Neurocomputing         # required; renaming it keeps every project's venue
#    id: neucom                   # required; what a project's venue names
#    short: NEUCOM
#    category: journal            # journal, conference, thesis or meeting
#    jif: "6.5"
#    quartile: ""                 # the journal's quartile
#    tier: strong                 # flagship, strong or specialist
#    wos: "yes"
#    scopus: "yes"
#    format: elsarticle
#    free: "read-and-publish deal"
#    wants: ""                    # what it publishes
#    themes: [core-ml]            # keys of the themes field's options
#    link: https://example.org
#    timing: "rolling"
#    deadline: YYYY-MM-DD
#    deadline_month: Aug          # conferences only
#    held_month: Dec              # conferences only
#    call: https://example.org/cfp
#    email: editor@example.org
```

### .oculus/data/research/data.yml

The datasets are listed under `datasets:`, not `entries:`.

```yaml
title: Data
schema:
  - { field: key,         type: text,     primary_key: true, required: true, section: Core, help: "The dataset's key, used by a project's datasets." }
  - { field: name,        type: text,     display: 1, required: true, section: Core, help: "Full name." }
  - { field: modality,    type: text,     section: Core, help: "Kind of data." }
  - { field: themes,      type: tags,     options: [{ key: eeg, label: "EEG" }, { key: ecg, label: "ECG" }], section: Core, help: "Theme words: eeg or ecg." }
  - { field: description, type: textarea, section: Content, help: "What it holds and why it is used." }
  - { field: size,        type: text,     section: Core, help: "How large it is." }
  - { field: path,        type: text,     label: "Folder", section: Recovery, help: "The dataset's folder under ~/data, the same on this Mac and on the cluster; Recover fetches into it." }
  - { field: access,      type: select,   foreign_key: vocab.data_access, section: Core, help: "open, registration, credentialed or private." }
  - { field: source,      type: text,     section: Core, help: "Source address." }
  - { field: notes,       type: textarea, section: Content, help: "What a reader of the set should know, and the steps a person follows that no source states." }
  - field: retrieval
    type: records
    section: Recovery
    help: "How the set comes back: its sources, each with a kind and the fields that kind takes, fetched in the order written."
    fields:
      - { field: kind,       type: select, options: [physionet, zenodo, figshare, dandi, huggingface, stanford, geo, kaggle, tcia, synapse, url, library, request, derived], required: true, help: "Where the files come from. physionet to url are downloads Recover runs; library, request and derived are stated on the card." }
      - { field: project,    type: text,   when: { kind: physionet }, required: { when: { kind: physionet } }, help: "The PhysioNet project's slug, as in physionet.org/content/<project>/." }
      - { field: version,    type: text,   when: { kind: [physionet, dandi] }, required: { when: { kind: [physionet, dandi] } }, help: "The project's or dandiset's version, written as text." }
      - { field: archive,    type: checkbox, when: { kind: physionet }, help: "Whether the set comes as PhysioNet's one zip of the whole project; it is checked by its size." }
      - { field: throttle,   type: text,   when: { kind: physionet }, help: "The rate the download is held to, as curl's --limit-rate takes it (5M is five megabytes a second)." }
      - { field: record,     type: text,   when: { kind: zenodo }, required: { when: { kind: zenodo } }, help: "The Zenodo record number." }
      - { field: collection, type: text,   when: { kind: [figshare, tcia] }, required: { when: { kind: tcia } }, help: "The figshare collection id, or the TCIA collection name." }
      - { field: article,    type: text,   when: { kind: figshare }, help: "The figshare article id, for a set that is one article." }
      - { field: files,      type: tags,   when: { kind: [physionet, zenodo, figshare, stanford, geo] }, required: { when: { kind: geo } }, help: "The file names to fetch; every file of the source when absent." }
      - { field: dandiset,   type: text,   when: { kind: dandi }, required: { when: { kind: dandi } }, help: "The DANDI dandiset number." }
      - { field: assets,     type: tags,   when: { kind: dandi }, help: "The asset paths to fetch; every asset when absent." }
      - { field: repo,       type: text,   when: { kind: huggingface }, required: { when: { kind: huggingface } }, help: "The Hugging Face dataset, as owner/name." }
      - { field: patterns,   type: tags,   when: { kind: huggingface }, help: "The file patterns to fetch (* matches within a folder, ** across folders); every file when absent." }
      - { field: druid,      type: text,   when: { kind: stanford }, required: { when: { kind: stanford } }, help: "The Stanford Digital Repository druid." }
      - { field: accession,  type: text,   when: { kind: geo }, required: { when: { kind: geo } }, help: "The GEO series accession, such as GSE180759." }
      - { field: dataset,    type: text,   when: { kind: kaggle }, required: { when: { kind: kaggle } }, help: "The Kaggle dataset, as owner/slug." }
      - { field: series,     type: tags,   when: { kind: tcia }, help: "The series instance UIDs to fetch; every series of the collection when absent." }
      - { field: ids,        type: tags,   when: { kind: synapse }, required: { when: { kind: synapse } }, help: "The Synapse entity ids (syn...) whose files are fetched." }
      - field: urls
        type: records
        when: { kind: url }
        required: { when: { kind: url } }
        help: "The files of a url source, each an address with its sha256 or its md5 when the entry knows one; a row gives at most one of the two."
        fields:
          - { field: url,    type: text, required: true, help: "The file's web address." }
          - { field: sha256, type: text, help: "The file's sha256, checked after the download; not beside md5." }
          - { field: md5,    type: text, help: "The file's md5, checked after the download, for a source that publishes no sha256; not beside sha256." }
          - { field: name,   type: text, help: "The name the file is saved under; the address's last part when absent." }
      - { field: call,       type: text,   when: { kind: library }, required: { when: { kind: library } }, help: "The library call that fetches the set." }
      - { field: contact,    type: text,   when: { kind: request }, required: { when: { kind: request } }, help: "Who grants access to the set." }
      - { field: from,       type: tags,   foreign_key: data, when: { kind: derived }, required: { when: { kind: derived } }, help: "The datasets the set is built from." }
      - { field: script,     type: text,   when: { kind: derived }, required: { when: { kind: derived } }, help: "The project script that builds the set, as its path in the hub." }
      - { field: into,       type: text,   when: { kind: [physionet, zenodo, figshare, dandi, huggingface, stanford, geo, kaggle, tcia, synapse, url] }, help: "A folder below the dataset's folder that the source's files land in; the folder itself when absent." }
      - { field: unpack,     type: checkbox, when: { kind: [physionet, zenodo, figshare, dandi, huggingface, stanford, geo, kaggle, tcia, synapse, url] }, help: "Whether the source's archives are unpacked into their folder after the check." }
      - { field: strip,      type: text,   when: { kind: [physionet, zenodo, figshare, dandi, huggingface, stanford, geo, kaggle, tcia, synapse, url] }, help: "How many leading folders the unpack drops of every path an archive holds, counted below folder when the source names one." }
      - { field: folder,     type: text,   label: "Folder in the archive", when: { kind: [physionet, zenodo, figshare, dandi, huggingface, stanford, geo, kaggle, tcia, synapse, url] }, help: "A folder inside each archive; the unpack takes only its contents, which land in the archive's folder, and strip counts below it." }
datasets:
#  - key: my-eeg                  # required; what a project's datasets names
#    name: "My EEG set"           # required
#    modality: EEG
#    themes: [eeg]                # keys of the themes field's options
#    description: ""
#    size: "12 GB"
#    path: ~/data/my-eeg          # the folder under ~/data on this Mac and on the cluster
#    access: open                 # open, registration, credentialed or private
#    source: https://example.org
#    notes: ""
#    retrieval:                   # one row per source; the kinds and their fields are the schema's
#      - kind: zenodo
#        record: "1234567"
#        unpack: true             # unpack the source's archives after the check
#        folder: data/train       # only this folder of each archive, its contents in the archive's folder
#      - kind: url
#        urls:
#          - { url: https://example.org/labels.csv, sha256: "" }   # or md5:, never both
#      - kind: derived
#        from: [my-raw-eeg]
#        script: projects/my-eeg/code/build.py
```

### .oculus/data/pillars/pillars.yml

```yaml
title: Pillars
schema:
  - { field: key,     type: text,     primary_key: true, required: true, section: Core, help: "The pillar's key, used by a project's pillars." }
  - { field: title,   type: text,     display: 1, required: true, section: Core, help: "Name." }
  - { field: kind,    type: select,   foreign_key: vocab.pillar_kinds, section: Core, help: "The line's kind, a key of pillar_kinds." }
  - { field: goal,    type: textarea, section: Content, help: "One-line aim." }
  - { field: color,   type: text,     section: Core, help: "A hex colour of the palette." }
  - { field: funding, type: text,     section: Connections, help: "Granted support only." }
  - { field: blurb,   type: textarea, section: Content, help: "What it covers." }
entries:
#  - key: tensor                  # required; what a project's pillars name
#    title: "Tensor methods"      # required
#    kind: pillar                 # a key of pillar_kinds: pillar, provisional or offpillar
#    goal: ""
#    color: "#2563eb"
#    funding: ""                  # granted support only
#    blurb: ""
```

### .oculus/data/pillars/domains.yml

```yaml
title: Domains
schema:
  - { field: key,              type: text,     primary_key: true, required: true, section: Core, help: "The domain's key, used by a project's domain." }
  - { field: title,            type: text,     display: 1, required: true, section: Core, help: "Name, the label of a project card of the domain." }
  - { field: blurb,            type: textarea, section: Content, help: "What it covers." }
  - { field: color,            type: text,     section: Core, help: "The colour of a project card of the domain, as #rrggbb." }
  - { field: expects_datasets, type: checkbox, section: Connections, help: "Whether an active project of the domain must list a dataset." }
entries:
#  - key: heart                   # required; what a project's domain names
#    title: "Heart"               # required
#    blurb: ""
#    color: "#dc2626"             # #rrggbb; a neutral tone when absent
#    expects_datasets: true       # the Audit reports an active project with no dataset
```

### .oculus/data/people/people.yml

Your own entry is the one whose key `self` names in the primary hub's `.oculus/local.yml`; it may be in any hub of the workspace. The website's CV takes its given name from your `name` with the space and the `family` at its end taken off, and its family name from `family`.

```yaml
title: People
schema:
  - { field: key,          type: text,     primary_key: true, required: true, section: Core, help: "The person's key." }
  - { field: name,         type: text,     display: 1, required: true, section: Core, help: "Full name." }
  - { field: family,       type: text,     section: Core, help: "The family name, the end of name." }
  - { field: affiliations, type: tags,     foreign_key: organisations, section: Connections, help: "Organisation keys, the primary first." }
  - { field: role,         type: text,     section: Core, help: "Who they are to you." }
  - { field: orcid,        type: text,     section: Core, help: "ORCID." }
  - { field: email,        type: text,     section: Core, help: "Email address." }
  - field: links
    type: records
    section: Core
    help: "Web addresses, in the order a CV prints them."
    fields:
      - { field: name,   type: text, required: true, help: "What the address is, such as LinkedIn." }
      - { field: url,    type: text, required: true, help: "The full address." }
      - { field: handle, type: text, help: "The account name a CV prints in place of the address." }
  - { field: work,         type: text,     section: Content, help: "What the work with the person is about." }
  - { field: tags,         type: tags,     section: Core, help: "Words that describe the person and the work with them." }
  - { field: note,         type: textarea, section: Content, help: "Free notes on the person and the work with them." }
  - { field: folder,       type: text,     section: Connections, help: "A student's supervision folder." }
entries:
#  - key: me                      # required
#    name: "Your Name"            # required
#    family: "Name"               # the family name, the end of name
#    affiliations: [my-uni]       # organisation keys, the primary first
#    role: ""
#    orcid: 0000-0000-0000-0000
#    email: you@example.org
#    links:
#      - { name: LinkedIn, url: "https://www.linkedin.com/in/you", handle: you }
#    tags: []
#    note: ""
#    folder: ""                   # a student's supervision folder
```

### .oculus/data/people/organisations.yml

```yaml
title: Organisations
schema:
  - { field: key,     type: text,   primary_key: true, required: true, section: Core, help: "The organisation's key." }
  - { field: name,    type: text,   display: 1, required: true, section: Core, help: "Full name." }
  - { field: kind,    type: select, options: [university, hospital, funder, company, other], required: true, section: Core, help: "Kind." }
  - { field: country, type: text,   section: Core, help: "Two-letter country code." }
  - { field: links,   type: tags,   section: Core, help: "Web addresses." }
entries:
#  - key: my-uni                  # required
#    name: "My University"        # required
#    kind: university             # required: university, hospital, funder, company or other
#    country: NL
#    links: []
```

### .oculus/data/research/resources.yml

```yaml
title: Resources
schema:
  - { field: key,    type: text,     primary_key: true, required: true, section: Core, help: "The resource's key, used by compute and slurm.resource." }
  - { field: name,   type: text,     display: 1, required: true, section: Core, help: "Name." }
  - { field: kind,   type: select,   options: [cluster, machine, storage], required: true, section: Core, help: "Kind." }
  - { field: host,   type: text,     section: Core, help: "The host ssh connects to for a cluster or remote machine: an ssh alias, a DNS name or an address, with no user name." }
  - { field: access, type: textarea, section: Core, help: "How it is reached." }
  - { field: links,  type: tags,     section: Core, help: "Web addresses." }
entries:
#  - key: my-cluster              # required; what compute and slurm.resource name
#    name: "My cluster"           # required
#    kind: cluster                # required: cluster, machine or storage
#    host: my-cluster             # an ssh alias, a DNS name or an address
#    access: ""
#    links: []
```

### .oculus/data/research/statements.yml

```yaml
title: Statements
schema:
  - { field: key,       type: text,     primary_key: true, required: true, section: Core, help: "Short name." }
  - { field: title,     type: text,     display: 1, required: true, section: Core, help: "Name." }
  - { field: status,    type: select,   options: [draft, ready], required: true, section: Core, help: "Draft or ready." }
  - { field: tags,      type: tags,     section: Core, help: "Filter words." }
  - { field: note,      type: textarea, section: Content, help: "Where it is used." }
  - { field: statement, type: textarea, section: Content, help: "The verbatim text." }
entries:
#  - key: data-availability       # required
#    title: "Data availability"   # required
#    status: ready                # required: draft or ready
#    tags: []
#    note: ""                     # where it is used
#    statement: ""                # the verbatim text
```

### .oculus/data/academic/funding.yml

```yaml
title: Funding
schema:
  - { field: key,       type: text,     primary_key: true, required: true, section: Core, help: "The key a project's funding names." }
  - { field: title,     type: text,     display: 1, required: true, section: Core, help: "Scheme or application." }
  - { field: sub,       type: text,     section: Core, help: "Scheme or role." }
  - { field: funder,    type: select,   foreign_key: organisations, section: Core, help: "The funder's organisation key." }
  - { field: award,     type: text,     section: Core, help: "The funder's number of the award, which a Zenodo deposit names with the title." }
  - { field: status,    type: select,   options: [in-prep, planned, submitted, contributing, awarded, rejected, withdrawn, stopped], required: true, section: Core, help: "Where it stands." }
  - { field: when,      type: period,   section: Dates, help: "When it happens: a year, a month, a day or a span, such as 2025-09/2026-09 or 2025/.." }
  - { field: deadline,  type: date,     section: Dates, help: "Shows on Focus while live." }
  - { field: meta,      type: metalist, section: Core, help: "Label and value rows." }
  - { field: tags,      type: tags,     section: Core, help: "Filter words." }
  - { field: note,      type: textarea, section: Content, help: "Notes." }
  - { field: statement, type: textarea, section: Content, help: "The funder's acknowledgment, verbatim." }
  - { field: link,      type: text,     section: Core, help: "A path in the hub." }
  - { field: url,       type: text,     section: Core, help: "The call's address." }
  - { field: followup,  type: text,     section: Dates, help: "A standing reminder." }
  - { field: lead,          type: tags,     foreign_key: people, required: true, section: Connections, help: "Who leads it." }
  - { field: collaborators, type: tags,     foreign_key: people, section: Connections, help: "Who works on it with the lead." }
  - { field: supervisors,   type: tags,     foreign_key: people, section: Connections, help: "Who supervises it." }
  - { field: cv_section, type: text,     label: "CV section", section: Website, help: "The CV section the grant is listed in, such as grants; none keeps it off the CV." }
  - { field: cv_weight,  type: text,     label: "CV weight", section: Website, help: "The entry's weight in its CV section, a whole number; higher comes first." }
  - { field: cv_title,   type: text,     label: "CV title", section: Website, help: "The title the CV prints, when it is not the title." }
  - { field: cv_url,     type: text,     label: "CV address", section: Website, help: "The address the CV links, when it is not the url." }
  - { field: cv_status,  type: text,     label: "CV status", section: Website, help: "The status the CV prints for the grant." }
  - { field: role,       type: text,     label: "CV role", section: Website, help: "Your role as the CV prints it." }
  - { field: location,   type: text,     label: "Location", section: Website, help: "Where, as the CV prints it." }
  - { field: about,      type: textarea, label: "CV text", section: Website, help: "What the CV prints under it." }
  - { field: hide,       type: checkbox, label: "Hidden on the CV", section: Website, help: "Kept off the CV while it stays listed." }
entries:
#  - key: my-grant                # required; what a project's funding names
#    title: "My grant"            # required
#    sub: ""                      # scheme or role
#    funder: my-funder            # an organisation key
#    award: ""                    # the funder's award number
#    status: in-prep              # required: in-prep, planned, submitted, contributing, awarded,
#                                 # rejected, withdrawn or stopped
#    when: "2026/2030"            # a year, a month, a day or a span
#    deadline: YYYY-MM-DD
#    meta:
#      - { label: Amount, value: "250k" }
#    tags: []
#    note: ""
#    statement: ""                # required when awarded or contributing
#    link: funding/2026-my-call   # a path in the hub
#    url: https://example.org/call
#    followup: ""
#    lead: [my-key]               # required; people keys
#    collaborators: []            # people keys
#    supervisors: []              # people keys
```

### .oculus/data/academic/events.yml

```yaml
title: Talks & Events
schema:
  - { field: key,      type: text,     primary_key: true, required: true, section: Core, help: "Short name." }
  - { field: title,    type: text,     display: 1, required: true, section: Core, help: "Event." }
  - { field: sub,      type: text,     section: Core, help: "Place." }
  - { field: role,     type: select,   options: [present, co-present, attend, media], required: true, section: Core, help: "Your role; media is an article or a video about your work." }
  - { field: status,   type: select,   options: [upcoming, planned, completed, cancelled, not-attending], required: true, section: Core, help: "Where it stands." }
  - { field: when,     type: period,   section: Dates, help: "When it happens: a year, a month, a day or a span, such as 2025-09/2026-09 or 2025/.." }
  - { field: deadline, type: date,     section: Dates, help: "Shows on Focus while live." }
  - { field: meta,     type: metalist, section: Core, help: "Label and value rows." }
  - { field: tags,     type: tags,     section: Core, help: "Filter words." }
  - { field: note,     type: textarea, section: Content, help: "Notes." }
  - { field: link,     type: text,     required: { when: { role: present, status: [upcoming, planned] } }, section: Core, help: "Slides of a talk you are still to give." }
  - { field: related,  type: tags,     foreign_key: projects, section: Connections, help: "Project ids." }
  - { field: followup, type: text,     section: Dates, help: "A standing reminder." }
  - { field: lead,          type: tags,     foreign_key: people, required: true, section: Connections, help: "Who leads it." }
  - { field: collaborators, type: tags,     foreign_key: people, section: Connections, help: "Who works on it with the lead." }
  - { field: supervisors,   type: tags,     foreign_key: people, section: Connections, help: "Who supervises it." }
  - { field: cv_section, type: text,     label: "CV section", section: Website, help: "The CV section the event is listed in, such as news; none keeps it off the CV." }
  - { field: cv_weight,  type: text,     label: "CV weight", section: Website, help: "The entry's weight in its CV section, a whole number; higher comes first." }
  - { field: cv_title,   type: text,     label: "CV title", section: Website, help: "The title the CV prints, when it is not the title." }
  - { field: cv_url,     type: text,     label: "CV address", section: Website, help: "The address the CV links." }
  - { field: location,   type: text,     label: "Location", section: Website, help: "Where, as the CV prints it." }
  - { field: about,      type: textarea, label: "CV text", section: Website, help: "What the CV prints under it." }
  - { field: hide,       type: checkbox, label: "Hidden on the CV", section: Website, help: "Kept off the CV while it stays listed." }
entries:
#  - key: my-talk                 # required
#    title: "My talk"             # required
#    sub: "Amsterdam"
#    role: present                # required: present, co-present, attend or media
#    status: upcoming             # required: upcoming, planned, completed, cancelled
#                                 # or not-attending
#    when: "2026-10"              # a year, a month, a day or a span
#    deadline: YYYY-MM-DD
#    meta: []
#    tags: []
#    note: ""
#    link: network/my-talk        # required when role is present
#    related: []                  # project ids
#    followup: ""
#    lead: [my-key]               # required; people keys
#    collaborators: []            # people keys
#    supervisors: []              # people keys
```

### .oculus/data/academic/education.yml

```yaml
title: Education & Service
schema:
  - { field: key,      type: text,     primary_key: true, required: true, section: Core, help: "Short name." }
  - { field: title,    type: text,     display: 1, required: true, section: Core, help: "Course or role." }
  - { field: sub,      type: text,     section: Core, help: "Institution and role." }
  - { field: status,   type: select,   options: [ongoing, planned, completed], required: true, section: Core, help: "Where it stands." }
  - { field: when,     type: period,   section: Dates, help: "When it happens: a year, a month, a day or a span, such as 2025-09/2026-09 or 2025/.." }
  - { field: deadline, type: date,     section: Dates, help: "Shows on Focus while live." }
  - { field: meta,     type: metalist, section: Core, help: "Label and value rows." }
  - { field: tags,     type: tags,     section: Core, help: "Filter words." }
  - { field: note,     type: textarea, section: Content, help: "Notes." }
  - { field: link,     type: text,     section: Core, help: "A path in the hub." }
  - { field: related,  type: tags,     foreign_key: projects, section: Connections, help: "Project ids." }
  - { field: followup, type: text,     section: Dates, help: "A standing reminder." }
  - { field: lead,          type: tags,     foreign_key: people, required: true, section: Connections, help: "Who leads it." }
  - { field: collaborators, type: tags,     foreign_key: people, section: Connections, help: "Who works on it with the lead." }
  - { field: supervisors,   type: tags,     foreign_key: people, section: Connections, help: "Who supervises it." }
  - { field: cv_section, type: text,     label: "CV section", section: Website, help: "The CV section the entry is listed in, such as academic; none keeps it off the CV." }
  - { field: cv_weight,  type: text,     label: "CV weight", section: Website, help: "The entry's weight in its CV section, a whole number; higher comes first." }
  - { field: cv_title,   type: text,     label: "CV title", section: Website, help: "The title the CV prints, when it is not the title." }
  - { field: cv_url,     type: text,     label: "CV address", section: Website, help: "The address the CV links." }
  - { field: location,   type: text,     label: "Location", section: Website, help: "Where, as the CV prints it." }
  - { field: about,      type: textarea, label: "CV text", section: Website, help: "What the CV prints under it." }
  - { field: hide,       type: checkbox, label: "Hidden on the CV", section: Website, help: "Kept off the CV while it stays listed." }
  - field: students
    type: records
    label: "Students"
    section: Connections
    help: "The students supervised, each a row of the CV's students in place of the entry."
    fields:
      - { field: person, type: text, required: true, foreign_key: people, help: "The student, by key." }
      - { field: topic,  type: text, help: "The topic, as the CV prints it." }
      - { field: degree, type: text, help: "The degree, as the CV prints it." }
      - { field: when,   type: period, help: "When the student was supervised, where it differs from the entry's." }
entries:
#  - key: ml-course               # required
#    title: "Machine learning"    # required
#    sub: "University"
#    status: ongoing              # required: ongoing, planned or completed
#    when: "2025-09/2026-09"      # a year, a month, a day or a span
#    deadline: YYYY-MM-DD
#    meta: []
#    tags: []
#    note: ""
#    link: education/courses/ml   # a path in the hub
#    related: []                  # project ids
#    followup: ""
#    lead: [my-key]               # required; people keys
#    collaborators: []            # people keys
#    supervisors: []              # people keys
```

### .oculus/data/academic/applications.yml

```yaml
title: Applications
schema:
  - { field: key,      type: text,     primary_key: true, required: true, section: Core, help: "Short name." }
  - { field: title,    type: text,     display: 1, required: true, section: Core, help: "Position." }
  - { field: sub,      type: text,     section: Core, help: "Institution." }
  - { field: status,   type: select,   options: [active, applied, interview, offered, accepted, not-applied, declined, rejected, withdrawn], required: true, section: Core, help: "Where it stands." }
  - { field: when,     type: period,   section: Dates, help: "When you applied: a year, a month or a day." }
  - { field: meta,     type: metalist, section: Core, help: "Label and value rows." }
  - { field: tags,     type: tags,     section: Core, help: "Filter words." }
  - { field: note,     type: textarea, section: Content, help: "Notes." }
  - { field: link,     type: text,     section: Core, help: "A path in the hub." }
  - { field: url,      type: text,     section: Core, help: "The posting." }
  - { field: related,  type: tags,     foreign_key: projects, section: Connections, help: "Project ids." }
  - { field: deadline, type: date,     section: Dates, help: "The deadline, if any." }
  - { field: followup, type: text,     section: Dates, help: "A standing reminder." }
  - { field: lead,          type: tags,     foreign_key: people, required: true, section: Connections, help: "Who leads it." }
  - { field: collaborators, type: tags,     foreign_key: people, section: Connections, help: "Who works on it with the lead." }
  - { field: supervisors,   type: tags,     foreign_key: people, section: Connections, help: "Who supervises it." }
entries:
#  - key: my-postdoc              # required
#    title: "Postdoc position"    # required
#    sub: "University"
#    status: active               # required: active, applied, interview, offered, accepted,
#                                 # not-applied, declined, rejected or withdrawn
#    when: 2026                   # a year, a month or a day
#    meta: []
#    tags: []
#    note: ""
#    link: applications/my-postdoc
#    url: https://example.org/job
#    related: []                  # project ids
#    deadline: YYYY-MM-DD
#    followup: ""
#    lead: [my-key]               # required; people keys
#    collaborators: []            # people keys
#    supervisors: []              # people keys
```

### .oculus/data/academic/tasks.yml

```yaml
title: Tasks
schema:
  - { field: key,      type: text,     primary_key: true, required: true, section: Core, help: "Short name." }
  - { field: title,    type: text,     display: 1, required: true, section: Core, help: "What to do." }
  - { field: status,   type: select,   options: [doing, todo, done, dropped], required: true, section: Core, help: "Where it stands." }
  - { field: deadline, type: date,     section: Dates, help: "Shows on Focus while live." }
  - { field: kind,     type: text,     section: Core, help: "Review, admin, teaching." }
  - { field: note,     type: textarea, section: Content, help: "Notes." }
  - { field: tags,     type: tags,     section: Core, help: "Filter words." }
  - { field: followup, type: text,     section: Dates, help: "A standing reminder." }
  - { field: lead,          type: tags,     foreign_key: people, required: true, section: Connections, help: "Who leads it." }
  - { field: collaborators, type: tags,     foreign_key: people, section: Connections, help: "Who works on it with the lead." }
  - { field: supervisors,   type: tags,     foreign_key: people, section: Connections, help: "Who supervises it." }
entries:
#  - key: review-paper            # required
#    title: "Review a paper"      # required
#    status: todo                 # required: doing, todo, done or dropped
#    deadline: YYYY-MM-DD
#    kind: review
#    note: ""
#    tags: []
#    followup: ""
#    lead: [my-key]               # required; people keys
#    collaborators: []            # people keys
#    supervisors: []              # people keys
```

### .oculus/data/literature/literature.yml

The papers kept for reading and citing. Save to Literature on a card of the Literature search or Lit Watch writes an entry, and so does Add on the Literature view, which takes a DOI, an arXiv or PubMed id, or an address. Oculus makes the key, the citation key: the first author's surname, the year and the first word of the title.

```yaml
title: Literature
schema:
  - { field: key,      type: text,     primary_key: true, required: true, section: Core, help: "The citation key: the first author's surname, the year and the first word of the title." }
  - { field: title,    type: text,     display: 1, required: true, section: Core, help: "The paper's title." }
  - { field: authors,  type: tags,     filter: true, section: Core, help: "The authors in order, one name per entry." }
  - { field: venue,    type: text,     filter: true, section: Core, help: "The journal or conference; a venue of the venues registry by this name opens from it." }
  - { field: year,     type: period,   filter: true, section: Core, help: "The year it appeared." }
  - { field: doi,      type: text,     section: Core, help: "The DOI, without the address in front of it." }
  - { field: url,      type: text,     section: Core, help: "The paper's address." }
  - { field: abstract, type: textarea, section: Content, help: "The abstract, as plain text." }
  - { field: keywords, type: tags,     filter: true, section: Content, help: "Words the paper is found by." }
  - { field: projects, type: tags,     foreign_key: projects, filter: true, section: Connections, help: "The projects the paper is for." }
  - { field: source,   type: select,   options: [search, lit-watch, hand], filter: true, section: Core, help: "Where it came from: search, lit-watch or hand." }
  - { field: added,    type: date,     section: Dates, help: "The day it was saved." }
  - { field: note,     type: textarea, section: Content, help: "Notes on the paper." }
entries:
#  - key: smith2024blockterm      # required; the citation key
#    title: "Block-term tensor regression for ECoG"   # required
#    authors: [John Smith, Marc M. Van Hulle]
#    venue: Neurocomputing
#    year: 2024
#    doi: 10.1016/j.neucom.2024.127654
#    url: https://doi.org/10.1016/j.neucom.2024.127654
#    abstract: ""
#    keywords: [tensor]
#    projects: [my-project]
#    source: search               # search, lit-watch or hand
#    added: YYYY-MM-DD
#    note: ""
```

### .oculus/data/academic/leads.yml

Written by the scout. `meta.log` holds one dated line per pass.

```yaml
schema:
  - { field: title,    type: text,     primary_key: true, display: 1, section: Core, help: "Position." }
  - { field: inst,     type: text,     section: Core, help: "Institution." }
  - { field: country,  type: text,     section: Core, help: "Country." }
  - { field: typ,      type: text,     section: Core, help: "Kind of position." }
  - { field: focus,    type: textarea, section: Core, help: "What it is about." }
  - { field: fit,      type: textarea, section: Core, help: "How it fits; strong, moderate or reach colours the card." }
  - { field: status,   type: select,   foreign_key: vocab.lead_statuses, section: Core, help: "Where it stands: open, applied, declined, closed or dismissed." }
  - { field: date,     type: date,     section: Dates, help: "Day found." }
  - { field: deadline, type: date,     section: Dates, help: "The deadline, a day." }
  - { field: rolling,  type: checkbox, section: Dates, help: "Applications are read as they arrive, with or without a deadline." }
  - { field: url,      type: text,     section: Core, help: "The posting." }
  - { field: note,     type: textarea, section: Content, help: "Notes on the posting." }
meta:
  log: []
entries:
#  - title: "Assistant professor" # required
#    inst: "University"
#    country: NL
#    typ: tenure-track
#    focus: ""
#    fit: "strong: ..."           # strong, moderate or reach colours the card
#    status: open                 # open, applied or declined
#    date: YYYY-MM-DD
#    deadline: YYYY-MM-DD
#    rolling: false               # true when it reads applications as they arrive
#    url: https://example.org/job
#    note: ""                     # every other word the posting says about its deadline
```

### .oculus/data/literature/radar.yml

Written by the literature scout. `meta.last_run` is the day of its last pass.

```yaml
schema:
  - { field: title,      type: text,     primary_key: true, display: 1, required: true, section: Core, help: "Title." }
  - { field: authors,    type: text,     section: Core, help: "Authors in order." }
  - { field: venue,      type: text,     section: Core, help: "Where it appeared." }
  - { field: year,       type: period,   section: Core, help: "Year." }
  - { field: url,        type: text,     required: true, section: Core, help: "Address; the sweep deduplicates by it." }
  - { field: bucket,     type: select,   foreign_key: vocab.radar_buckets, required: true, section: Core, help: "preemption, cite_baseline, adjacent or idea." }
  - { field: project,    type: select,   foreign_key: projects, section: Connections, help: "The project it was found for." }
  - { field: relevance,  type: select,   foreign_key: vocab.radar_relevance, section: Core, help: "How close it is: high, med or low." }
  - { field: why,        type: textarea, section: Content, help: "Why it matters." }
  - { field: found,      type: date,     section: Dates, help: "Day found." }
  - { field: threatens,  type: textarea, section: Content, help: "The claim a pre-emption puts at stake." }
  - { field: motif,      type: text,     section: Content, help: "Idea: the pattern taken from it." }
  - { field: maps_to,    type: text,     foreign_key: projects, section: Content, help: "Idea: the project, or new-idea-candidate." }
  - { field: idea_spark, type: textarea, section: Content, help: "Idea: the idea itself." }
  - { field: dismissed,  type: checkbox, section: Core, help: "Set by Lit Watch when you dismiss it." }
meta:
  last_run: ""
entries:
#  - title: "A paper"             # required
#    authors: "A. Author, B. Author"
#    venue: "A journal"
#    year: "2026"
#    url: https://doi.org/10.0000/x   # required
#    bucket: adjacent             # required: preemption, cite_baseline, adjacent or idea
#    project: my-project          # not on an idea
#    relevance: med               # a word of radar_relevance: high, med or low; not on an idea
#    why: ""                      # not on an idea
#    found: YYYY-MM-DD
#    threatens: ""                # preemption
#    motif: ""                    # idea only
#    maps_to: my-project          # idea only: a project, or new-idea-candidate
#    idea_spark: ""               # idea only
#    dismissed: true              # set by Lit Watch
```

### .oculus/data/academic/career.yml

One record of sections, shown in the Career view and edited in its editor: the strategy (the goal, the next milestone with its day, the order of work and its note) and the career record the website's CV is written from. A row of `positions` goes to the CV's experience, of `degrees` to its education, of `awards` to its awards and of `references` to its references, unless it names another section in `cv_section`; `cv_weight` is the row's weight in its section, a whole number, higher first in a section ordered by hand, and `key` names the row for a profile row's `records`. A reference names a person of `people.yml` by key, whose name and email the CV prints. An award that names a funding entry by key (`funding`) takes its title, place and text from the entry where it prints none of its own. `profiles` holds the employer CVs: `shared`, the place, email, website parts (`parts`) and links (`links`, by name) they all print, and one map per profile whose rows may name the records they stand for (`records`), taking from the first record what the row's section of the employer CV prints and the row does not: the place and the period in `awards`, the period and the address in `projects`, the place and the period in the others. A row's period is its `when`, which the CV prints in one form, such as Sep. 2025 - Sep. 2026, and an open end as Current.

```yaml
schema:
  - { field: title, type: text, section: Strategy, help: "The title of the strategy card and of the editor's tab." }
  - { field: goal, type: text, section: Strategy, help: "The position the plan works toward." }
  - { field: milestone, type: text, section: Strategy, help: "The next milestone." }
  - { field: milestone_date, type: date, section: Strategy, help: "The day of the next milestone." }
  - { field: order_note, type: textarea, section: Strategy, help: "A note over the order of work." }
  - field: order
    type: records
    section: Strategy
    help: "The order of work."
    fields:
      - { field: task, type: text, required: true, help: "What to do." }
      - { field: when, type: period, help: "When it is due." }
      - { field: note, type: text, help: "A remark." }
  - field: positions
    type: records
    section: Positions
    help: "The positions held, the CV's experience."
    fields:
      - { field: key, type: text, help: "The key a profile row names this position by." }
      - { field: title, type: text, required: true, help: "The position as the CV prints it." }
      - { field: location, type: text, help: "Where." }
      - { field: when, type: period, help: "When it happens: a year, a month, a day or a span, such as 2025-09/2026-09 or 2025/.." }
      - { field: url, type: text, help: "An address the title links to." }
      - { field: about, type: textarea, help: "What the CV prints under it." }
      - { field: hide, type: checkbox, help: "Kept off the CV." }
      - { field: cv_section, type: text, help: "Another CV section the row goes to." }
      - { field: cv_weight, type: text, help: "The row's weight in its section, a whole number; higher comes first." }
  - field: degrees
    type: records
    section: Degrees
    help: "The degrees and the courses taken, the CV's education."
    fields:
      - { field: key, type: text, help: "The key a profile row names this degree by." }
      - { field: title, type: text, required: true, help: "The degree as the CV prints it." }
      - { field: location, type: text, help: "Where." }
      - { field: when, type: period, help: "When it happens: a year, a month, a day or a span, such as 2025-09/2026-09 or 2025/.." }
      - { field: url, type: text, help: "An address the title links to." }
      - { field: about, type: textarea, help: "What the CV prints under it." }
      - { field: hide, type: checkbox, help: "Kept off the CV." }
      - { field: cv_section, type: text, help: "Another CV section the row goes to." }
      - { field: cv_weight, type: text, help: "The row's weight in its section, a whole number; higher comes first." }
  - field: awards
    type: records
    section: Awards
    help: "The awards, the CV's awards."
    fields:
      - { field: key, type: text, help: "The key a profile row names this award by." }
      - { field: award, type: text, help: "The award as the CV prints it." }
      - { field: event, type: text, help: "The event it was given at." }
      - { field: when, type: period, help: "When it happens: a year, a month, a day or a span, such as 2025-09/2026-09 or 2025/.." }
      - { field: location, type: text, help: "Where." }
      - { field: content, type: textarea, help: "What the CV prints under it." }
      - { field: funding, type: text, help: "A funding entry, by key, whose title, place and text the award takes." }
      - { field: hide, type: checkbox, help: "Kept off the CV." }
      - { field: cv_weight, type: text, help: "The row's weight in its section, a whole number; higher comes first." }
  - field: references
    type: records
    section: References
    help: "The references the CV names."
    fields:
      - { field: person, type: text, required: true, foreign_key: people, help: "The person, by key." }
      - { field: reason, type: text, help: "What the reference can speak to." }
  - field: profiles
    type: records
    section: Profiles
    map: true
    help: "The employer CVs by name, and `shared`, the block they all print."
    fields:
      - { field: location, type: text, help: "In shared: the place every employer CV prints." }
      - { field: email, type: text, help: "In shared: the email every employer CV prints." }
      - { field: links, type: tags, help: "In shared: the names of the user's links every employer CV prints." }
      - { field: titles, type: tags, help: "The lines printed under the name." }
      - field: summary
        type: records
        help: "The profile paragraph."
        fields:
          - { field: title, type: text, help: "The heading." }
          - { field: text, type: textarea, help: "The paragraph." }
          - { field: text_compact, type: textarea, help: "The paragraph of the one-page CV." }
      - field: skills
        type: records
        help: "The skills, by category."
        fields:
          - { field: title, type: text, help: "The heading." }
          - field: content
            type: records
            help: "One row per category."
            fields:
              - { field: category, type: text, help: "The category." }
              - { field: items, type: textarea, help: "The skills of the category." }
              - { field: compact, type: checkbox, help: "Whether the one-page CV prints the row; a row without it is printed." }
      - field: experience
        type: records
        help: "The positions this CV prints."
        fields: &profile-rows
          - { field: title, type: text, help: "The heading." }
          - field: content
            type: records
            help: "One row per entry. A row names the records it stands for, and takes from the first one the place and period, in projects the period and address, where it prints none of its own."
            fields:
              - { field: records, type: tags, help: "The keys of the records the row stands for: career rows, collection entries or projects." }
              - { field: title, type: text, help: "The entry as this CV prints it." }
              - { field: role, type: text, help: "The role, for a project." }
              - { field: location, type: text, help: "Where, when this CV prints it differently." }
              - { field: when, type: period, help: "When, when this CV prints it differently." }
              - { field: url, type: text, help: "An address, when this CV prints another." }
              - { field: about, type: textarea, help: "What this CV prints under it." }
              - { field: about_compact, type: textarea, help: "What the one-page CV prints under it." }
              - { field: compact, type: checkbox, help: "Whether the one-page CV prints the row; a row without it is printed." }
      - { field: projects, type: records, help: "The projects this CV prints.", fields: *profile-rows }
      - { field: education, type: records, help: "The degrees this CV prints.", fields: *profile-rows }
      - { field: teaching, type: records, help: "The teaching this CV prints.", fields: *profile-rows }
      - field: awards
        type: records
        help: "The awards this CV prints."
        fields:
          - { field: title, type: text, help: "The heading." }
          - field: content
            type: records
            help: "One row per award. A row names the records it stands for, and takes the first one's place and period where it prints none of its own."
            fields:
              - { field: records, type: tags, help: "The keys of the records the row stands for." }
              - { field: award, type: text, help: "The award as this CV prints it." }
              - { field: event, type: text, help: "The event it was given at." }
              - { field: location, type: text, help: "Where, when this CV prints it differently." }
              - { field: when, type: period, help: "When, when this CV prints it differently." }
              - { field: compact, type: checkbox, help: "Whether the one-page CV prints the row; a row without it is printed." }
      - field: letter
        type: records
        help: "The cover letter of the application."
        fields:
          - { field: recipient_name, type: text, help: "Who it is to." }
          - { field: recipient_address, type: text, help: "Their address." }
          - { field: date, type: text, help: "The date as the letter prints it." }
          - { field: title, type: text, help: "The subject line." }
          - { field: opening, type: text, help: "The greeting." }
          - { field: closing, type: text, help: "The closing words." }
          - { field: body, type: textarea, help: "The letter." }

title: Career strategy
# goal: ""
# milestone: ""
# milestone_date: YYYY-MM-DD
# order_note: ""
# order:
#   - { task: "Apply for the fellowship", when: "2026-11", note: "" }
# positions:
#   - { key: postdoc, title: "Postdoc", location: "A university", when: "2024/..", about: "" }
# degrees:
#   - { key: phd, title: "PhD", location: "A university", when: "2019/2023" }
# awards:
#   - { award: "Best paper", event: "A conference", when: "2023-06" }
#   - { funding: a-fellowship }
# references:
#   - { person: a-person, reason: "PhD supervisor" }
# profiles:
#   shared: { location: "A city", email: "me@example.org", links: [linkedin] }
#   industry:
#     experience:
#       title: Experience
#       content:
#         - { title: "Researcher", records: [postdoc] }
```

## present.yml

A deck: this file and Markdown slides in one folder. The [Decks guide](decks.md) gives every key with its value when unset, and an example of every slide kind. The Present view draws the Projects board's filter over a deck's project decks: its controls are kept with the pane and write nothing to this file.

```yaml
deck:
  title: "My deck"

# defaults:
#   tag_tones: {}            # a slide tag to the hue its chip wears

# groups:
#   active:
#     find: { folders: projects/*/*/present, tiers: [research], stages: [in-prep] }
#     discover: true         # also take decks found beyond `slides`
#     slides: []             # project ids, in order

# order: []                  # slide files and groups, in the order shown
```
