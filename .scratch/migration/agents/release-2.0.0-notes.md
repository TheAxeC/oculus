Oculus 2.0.0 is the third public release of Oculus, a local research workbench: the projects, manuscripts, grants, data and code of a research hub in one VS Code-like app. Oculus is under the MIT license.

A hub made for 1.1.0 needs the changes listed under "Moving a hub from 1.1.0" before 2.0.0 reads it whole. Oculus changes none of these files itself, and the Findings view names what is left, with the file and the line.

## What is new since 1.1.0

Hubs, projects and records:

- A project is found wherever its `project.yml` lies in the workspace's folders, at any depth, and is named by its `id:`, so a folder can be moved or renamed freely.
- A hub is a record too: a workspace can hold several, one inside another, and the Hubs view lists them.
- A hub can name the people, datasets and other records of another hub of the workspace without keeping such a file itself.
- The CV and website files take the projects and talks of every hub of the workspace.
- An entry of any collection (a grant, a talk, a person) can have a folder of its own, and Add makes either one, a row or a folder.
- Oculus ships the fields of every collection it knows, and a hub's file only adds its own.
- A finding is shown on the project, entry, setting or app it is about, and Focus groups them by record.
- The board filters can exclude a choice as well as include it, and offer the projects that have no value.
- A project records the day it was submitted, and its cards show the days since.

Focus:

- Focus has a filter line of its own, with the time windows for deadlines, leads, calls and tasks, and Quick add as its last button.
- A project card is its name and one row of tags, with its target venue under a dashed diamond before it is written up. Each lane says which stages it holds.
- A box with nothing in it is not drawn.

Code and deposits:

- The Deposits view replaces the Deposit view: every project's code deposit in one list, each with its changes, commit box, graph, stashes, tags and branches, as the Repositories view shows a repository.
- Oculus says when a deposit is behind its code folder, and when a reproduction was run on an older version of it.
- Changes can be grouped by the project or entry they belong to, a workbench shows and commits only its own folder's changes, and new files are listed as VS Code lists them.
- Suggest writes a commit message for a change of any size.

Sessions and terminals:

- A session named in Oculus has that name in Claude as well, and the other way round.
- Usage connects a folder to Claude's apps on your phone or at claude.ai, and a session started there can go on in a terminal of Oculus.
- The Session view shows what a session and its agents changed.
- The Sessions view lists sessions and terminals as two sections, each with its own count.
- Terminals use the theme's own sixteen colours, handle accented and other non-English letters, and send a new line on Shift+Enter in Claude Code.

The window:

- A float holds a whole layout, can be split and docked, and can be made from a page or turned into one.
- The status bar shows the usage of each Claude and Codex account and the cluster's running and pending jobs, and groups its other items.
- The limits on the number of search results, listed files, kept changes and an app's size are gone.
- Opening a file, typing in a terminal and long sessions hold up the window less.

## Moving a hub from 1.1.0

Keep a copy of the hub, or commit it, before you start. `docs/templates.md` holds every file with its keys, and `docs/data-map.md` explains them.

The hub:

- Give the hub a record: a `project.yml` in its folder, or in its `.oculus/`, with `collection: hubs`, an `id:` and a `title:`. A folder with only `.oculus/config.yml` is no longer a hub.
- In the workspace file, `primary:` is now that `id:`, not the folder's name.

In the hub's `.oculus/config.yml`:

- Remove `scan:`. Every folder of the workspace is searched.
- Replace `new_project_dir:` with `new_entry_folders:`.
- Move the rows of `manifest_fields:` into the `schema:` of the hub's projects file, `.oculus/data/projects/projects.yml`.
- Write each folder or file as a workspace folder and a path inside it, `{ root: my-hub, path: deck }`, in place of a plain path. This holds for `portfolio_deck`, the `file:` of each row of `collections:`, `docs`, `bookmarks`, `schedules`, `career_file`, `website.folder` and the other folder settings.
- Set `website.files` and `website.file_header` if Oculus writes your website: they no longer have a value of their own.
- Rename `website.cv_fields.rank` to `weight`.

In the projects and data files:

- Give every `project.yml` an `id:`. The folder's name no longer stands in for it.
- Rename `rank:` under `cv:` to `weight:`. The highest weight now comes first, where the lowest rank did.
- Remove from each data file's `schema:` the fields Oculus ships for that collection, and keep the ones you added.
- Give each talk you will present a folder of its own, with Make Folder for Entry.

In your settings, if you changed them:

- `focus.refresh_stale_days` is now `stale_days` on a row of `update_tasks`.
- `focus.deadline_horizon_days`, `focus.leads_horizon_days` and `focus.conf_horizon_months` are now the windows of Focus's filter line, and `quick_add` is no longer a section of Focus.
- `file_index.max_per_project`, `changes.keep`, `search.max_hits`, `search.timeout_s`, `search.max_names`, `apps.max_files`, `apps.max_mb`, `apps.host_output_kb` and `apps.scan_entries` are gone.
- `status_bar.repository` is a workspace folder and a path inside it, `{ root, path }`.
- A row of `floats` has a `name` and a `root` layout in place of a `view` list, and the view `deposit` is now `deposits`.

On this machine:

- The arrangement of your pages starts again from the default. The old one is kept in `~/.oculus/layouts.json`, unread.
- Merge the hooks block the Status view prints into `~/.claude/settings.json` again. A third hook gives a running session the name you set in Oculus.

## Archives

- `oculus-2.0.0-darwin-arm64.zip`: the macOS app for Apple silicon.
- `oculus-2.0.0-linux-arm64.tar.gz` and `oculus-2.0.0-linux-x64.tar.gz`: the Linux app folder, started by its `oculus` program.

None of the archives is signed by a developer identity. The macOS bundle is signed ad hoc, so macOS asks for confirmation the first time it opens (right-click the app, then Open). The Linux archives carry no signature.

The app names, at its first window, any program it needs and cannot find (the Claude CLI, and on Linux `zenity` and `xdg-open`), with what does not work without it.

The archives bundle two programs under other licenses, cloc (GPL-2.0) and 7z-wasm (LGPL-2.1 with the unRAR restriction), as separate programs. `docs/third-party.md` names their terms and sources.
