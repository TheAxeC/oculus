# Oculus

Oculus shows the research hub's YAML and Markdown files as boards, lists and documents, in a browser tab or in its own app. Four guides stand beside this one:

- the [Data map](data-map.md): the files and their keys;
- the [Decks guide](decks.md): how to write a deck;
- the [Apps guide](apps.md): how to build an app;
- the [templates](templates.md): every file Oculus reads.

`README.md` says how to run and check Oculus.

## Contents

[TOC]

---

## The window

Oculus runs in a browser tab, or as its own app (`oculus.app`, the Linux folder of a release, or Electron from the checkout), on macOS, Linux and Windows through WSL2. The menu bar's items run what their keys and palette commands run.

The app starts the server, and a quit stops it and leaves the tmux sessions running. When the server ends on its own, a dialog gives its exit code and reason and offers Restart, and the open windows reconnect to the new server.

On Linux the folder panel is `zenity` and the opener `xdg-open`, and under WSL2 the opener is `wslview`. A missing one is named at start, and Oculus starts all the same.

### The rail

The rail holds one button per entry of `rail:` in `config/defaults/layout.yml`, with the open workspace file's `settings:` laid over it entry by entry, by `page`.

- A button shows its page, made from its arrangement under `arrangements:` the first time and as you left it after that. Reset gives the arrangement back.
- A badge is the sum of the counts the page's views give the rail, those whose row of `counts` says `rail: true`, in the most urgent of their colours, red before amber before green.
- A drag moves a button, and Hide in its right-click menu hides it. Both are written into the open workspace file's `settings:`.
- The entry carrying `project_boards: true` (Projects) holds the project boards of `boards:` in its group.
- The entry carrying `unplaced_collections: true` (Registries) holds the collection views whose `collections:` entry names no group.
- Update, at the foot, opens the update tray: the schedules of the schedules file and the four update tasks, each a file `.oculus/tasks/<task>.md` of a hub that a Claude session follows. The tray offers the task of every hub that holds its file.
- Chat, in the update tray, starts a Claude session over the portfolio, whose index holds the projects of every hub and the files of the collections each hub's `chat_context` names.
- A schedule runs a task, a command of a repository's `.oculus/commands.yml` or a prompt on a cron pattern, in local time. A run missed while Oculus was stopped starts once when it starts again, and a due run while the last one still works is skipped. The entries' keys are in the [Data map](data-map.md#bookmarks-schedules-and-tasks).
- Run unattended starts Claude on a task or a prompt with `--dangerously-skip-permissions`. A scheduled command runs only while you have approved its chain of commands.

### Pages and panes

A page is a working surface: a tree of splits and panes, each pane a strip of tabs.

- The layout is saved as it changes, into `~/.oculus/layouts.json`, one arrangement per workspace, and every browser tab and app window of one server shares it.
- Eleven views exist once: Settings, Focus, Usage, Live HPC, Findings, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is.
- A view opened for something (a project, a person, an entry, a document, a file, a diff) lands in the first of these places that exists:
  1. a workbench's documents pane;
  2. the pane that took the last such tab;
  3. the pane you are in, if it holds such tabs;
  4. an empty documents pane;
  5. a new pane split off to the right.
- A single click on a file opens a preview tab, which the next single click replaces. Typing, a double click or a second click keeps it.
- Float, in the pane menu or a tab's menu, or a drag of a tab with Alt held, puts a pane in a float over every page. A float is split, resized, folded and maximised as a page is. Let go within 24 px of the left, right or bottom edge to dock it; let go on a docked float, it becomes a part beside the pane under the pointer, or in the middle adds its tabs to it. Return to Page puts the float back where it stood, or beside the page's largest pane when its place is gone.
- Float this page, in the pane menu, a rail button's menu, a row of Pages or Workbenches, or `:float-page`, moves a whole page into a float. Its button and every other way to it then go to the float, and the page on screen stays.
- Make this a page, in a float's menu or `:make-page`, turns the float the reader was last in into a page and shows it.
- A pane from the arrangement stays, empty, when its last tab closes, and a pane you split off closes with its last tab.
- Lock Group keeps a pane's tabs to the ones opened in it.
- The tabs a page starts with are pinned, and only Close in a tab's menu closes one.
- Reopen Closed Tab reopens the tabs the last close closed, and the window keeps every closed tab until it reloads.
- Go Back and Go Forward walk the tabs you made active and, in a source tab, the places you jumped to. Each window keeps every step until it reloads.
- The unsaved text of a source tab or a form survives a tab switch and a reload.
- Shift+F10 or the menu key opens the right-click menu of the focused control.
- A hover text taller than the window has room for scrolls: move the pointer onto it and turn the wheel, or press Page Up and Page Down while its control has the focus.
- A long hover in the text editor scrolls too: move the pointer onto it and turn the wheel. It stays open while the pointer is on it.

### Workbenches

A workbench is a page for one folder, laid out as the rail's Explorer page, with Files, Repositories, Deposits (for a project with a deposit, limited to its row), Sessions, Search and the TeX view limited to that folder.

- Open Workbench is on a project card, a collection card whose `link` is a folder, an entry page and a person's folder block.
- Open in New Files, on a folder in Files, opens a workbench for that folder.
- A folder has one workbench at most.
- On a workbench Problems is limited to the folder and Terminal starts in it.
- Closing a workbench keeps its layout under Saved layouts in the Workbenches view, which reopens it, until Delete layout drops it. Reset layout rebuilds it from `workbench:` in `config/defaults/layout.yml`.

### The palette

The palette finds views, projects, entries, files and commands by typing.

- Cmd+K opens it outside the editor. In the editor Cmd+K starts the editor's chords, and Cmd+Shift+P, F1 and Cmd+P open the palette.
- A typed word matches fuzzily, letters in order (`rpls` finds RAW-PLS). `:` starts a command, and `:` and a number goes to that line. Every command is listed in [the palette page](palette.md).
- `#` searches the workspace's symbols through the language server.
- Cmd+P finds every file whose name or path the query matches across the served roots, the folders of the workspace. It lists hidden files, honours `.gitignore`, and skips `node_modules`, `.git`, `.svelte-kit` and `.svelte-kit-app`. The list holds every name and grows as the names arrive; the palette says the files are being listed until the list has ended, and closing the palette ends it.
- `:task-add <title>` adds a task, with the status of `statuses` that carries `default_task` (`todo` in Oculus's), to the Tasks file of a hub that holds one. With more than one such hub it asks which.

### The status bar

The status bar, along the window's foot, follows the repository and the file of the active tab.

- The repository, branch and sync items follow the first of these that exists:
  1. the repository holding the active tab's file;
  2. the workbench's folder;
  3. the repository picked from the repository item's list;
  4. the repository holding the primary hub's folder.
- Switching branch and Sync ask first. Sync pushes when the branch is only ahead, and otherwise pulls then pushes.
- The bar's right-click menu hides or shows an item or a whole group of items, and writes what you hide into the open workspace file's `settings:`, a group as `group:<name>`. With no workspace file open, the menu offers Save Workspace As... in place of the items.
- Do Not Disturb, in the notifications list of the bell, keeps new notifications from showing as toasts. It holds on every page and after a reload.

## The views

### Focus

The deadlines, follow-ups and tasks across the portfolio, the projects waiting on someone, and the projects on their lanes.

- Its sections, and their order, are `focus.sections` of `config/defaults/behavior.yml`: the command center, the tasks, the findings, the Awaiting box, the band and the lanes. Quick add is the last button of the filter line.
- A project sits on the lane of `focus_lanes` whose `stages` holds its `stage`, or on Blocked or Backburner when its `status.chips` carry `blocked` or `parked`. Dropping a card on a lane writes what the lane's `move_writes` names: the stage, or the chip.
- A lane's cards go by deadline, then by the manifest's `submitted` day, the oldest first, then by title; a cluster with `sort: title` orders them by title alone. A card at a stage that carries `pauses_countdown` (submitted) draws its `submitted` day with the days since it.
- A card names the manifest's `venue` after its other tags: as its venue at a stage that carries `placed` (in preparation and after), and before that, its diamond dashed, as its target venue. A press opens the venue's page.
- The command center, at the top, lists the dates of the records while they lie within the Deadlines window of the filter line, a project's deadline until its stage carries `deadline_met`, and the feed lines: what the Lit Watch, Inbox and Scout feeds say needs doing, and the nudges to refresh a stale feed.
- The filter line under the header holds Mine only, the Role, Tier, Pillar and Hub groups, and five windows, Deadlines, Leads, Calls, Overdue tasks and Tasks ahead, each a list of choices. Clear all, drawn while a pick or a window differs from a new tab's, sets them back.
- Mine only, on the filter line, keeps what names you in `lead:`, `collaborators:` or `supervisors:` and what names no one. It is on at the start, and it and Role are drawn only while a person has `self: true`; it is greyed out while every project is yours. A feed line stays whatever the filter.
- The band, above the lanes, is the work that is not a project, in three columns: the funding schemes by `fund_stages`, the entries of the files flagged `band_positions` by `position_stages`, and those flagged `band_teaching` by `teaching_stages`.

### Awaiting board

The projects behind one name of the Awaiting box of Focus: a name of Waiting on or Under review, or Blocked's count, opens it.

- It holds the projects the name counts under the Focus filter in force at the press.

### Project boards

The projects a board's rule takes, as cards or as a list: Projects, Supervision, Coauthor, Archive, Personal and Software in Oculus's `boards:`.

- Each key of `boards:` in `config/defaults/layout.yml` is a board view. A project shows on every board whose keys it meets: its `tier`, your role on it, its `stages`, `chips` and `forms`, its `hub` and any `match` field.
- A workspace file's `settings:` adds a board under `boards:`. Its `label` is the board's name (`Theses`) and its `glyph` a glyph name (`book`). Its `tier`, `role`, `stages`, `chips` and `forms` name words of any hub of the workspace, so a tier one hub adds in its `.oculus/config.yml` needs no line in another's.
- Your role is the first row of `roles` whose field holds the person `self` names:
  - Lead: `lead:`;
  - Supervisor: `supervisors:`;
  - Collaborator: `collaborators:`;
  - Other: any other project that names people.
- A board draws one section per row of `categories` that holds a project, the first row holding it, in that order, then "other". Inside a section the pinned projects come first, then each follows the row's `sort`.
- A click on a value in a filter group's list includes it; the minus button at the row's end, or Shift+Enter, excludes it, and Alt-click excludes a slice of the second line.
- Within a group a project is kept when it carries an included value and hidden when it carries an excluded one, an exclude winning; the groups combine, and the Present view, the Map and a collection page filter the same way.
- A filter group whose one value every project of the bar holds, before any filter, is not drawn while none of its values is included or excluded: Role on a board where you lead every project, Tier on a board of one tier. The Present view, the Map and a collection page's Projects section draw their groups by the same rule.
- A card's TAGS line shows the words of the project's `tags:`, the first few and then "+n", which draws the rest. A press on a tag opens a board titled with it in the same pane, holding every project of every hub that has the tag, the finished ones included. It has the bar of a project board and no New project. One tab stands for one tag.
- Case and the spaces around a tag make no difference: `ECG` and `ecg` are one tag to the card, the tag's board, the Tags group and a board's `match`. A card shows the words its project writes, and a filter group and the form's list the spelling most projects write.
- Tags, in More after Datasets, filters by tag, and "No tag" stands for the projects without one. The Present view, the Map and Deposits have the group too.
- New project opens the Add box of a project: the fields of the projects schema, the hub when the board takes projects of more than one, then the box "Give it a folder" and the Folder. The box is ticked at first when the tier's row of the hub's `new_entry_folders` says so, and the Folder starts at that row's place followed by the id typed. Ticked, it writes the project's `project.yml` with a README in that folder; clear, it writes the project as a row of the hub's projects file. Either way it writes the board's tier, the stage carrying `new_idea`, and you in the field of the board's role. It is on the boards whose rule takes the project it writes, and offers the hubs that have the board's tier.
- A project card's title opens the project page beside the board as a preview tab, which the next project opened from the board replaces.
- A project no board takes, a manifest without `lead:` and a `tier` that is no word of `tiers` are findings.

### Project

One project's page, in the layout every record page shares: the card with its fields in two columns (one in a narrow pane), a row of count buttons, one per row of `categories` and then the total, then the record's blocks under small labels. A count button opens the record's board, "Projects of <name>", with that row's projects picked, and the total opens it with all of them. A project's row counts the projects it is related to by `related:`, either way, and its blocks are its files, its subtasks and its follow-ups.

- Each row of the project's `meta:` is a field of its own at the top of the right column, its label over its value, and a row without a label stands under META. A card shows none of them, and a board's search finds their words.
- The FILES block lists every file of the extensions in `file_index.ext`, newest first.
- A follow-up's `after:` keeps it off Focus until that date, and Done keeps it on the card, struck through.

### Editor

The form of one record: a project, an entry, a person, a lead, a Lit Watch paper or the career file. Edit, on a card's menu and on a record's page, opens it.

- It has one control per field of the record's schema: the fields Oculus ships for its collection with the fields the `schema:` of its file adds (for a project, the projects schema Oculus ships with the rows of the hub's projects file), grouped by the `section:` of each field.
- Tags lists the tags in use, those of the projects of every hub and of the entries of every collection, and narrows them as you type. Enter takes the word you typed, in the spelling in use when it is a tag already, and an arrow key to a tag of the list then Enter takes that one. A `tags` field whose schema line has `options` or a `foreign_key` lists those instead.
- F2 on the primary key in the file renames it everywhere it is named.
- Save writes only the changed fields and keeps the file's other lines and comments. A refused field keeps what you typed, and unsaved edits survive a tab switch and a reload.
- A field that picks people offers Add person with the typed name when no person matches, and writes the person to the people file of the record's hub.

### Deposits

The projects' code deposits, read as repositories: one row per project with a deposit (a mirror made, a code folder, or a code_availability naming a repo or a url), in one list. A chosen row shows its commit box, Changes, Graph, Stashes, Tags, Branches, Remotes and Worktrees over the mirror, then the comparison with origin/main, the checks and the Zenodo record. Show keeps the rows of the deposit statuses it ticks and, with Needs attention, the rows that need work; while the tab shows every deposit, the project boards' filter bar under the toolbar narrows them further. The bar is hidden until Toggle Filters, left of Show, is pressed; the button carries a dot while a filter is in force, whether the bar is shown or not, and `/` shows the bar and puts the cursor in its search box.

- The mirror is kept under ~/.oculus/deposits. Changes lists Staged (the mirror's index against HEAD), Changed and Untracked (the code folder's tree against the index), as Repositories draws its groups. Stage copies a file into the index, Commit commits the index as staged, and Take into Code Folder, where Repositories has Discard, copies the index version back after asking.
- Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror is made and sent through the deposit's own route: Commit and its list, Sync Changes, Publish Branch, the Graph's Push and Publish Branch, Continue of a rebase, and the `...` menu's Push, Sync, Publish Branch and Push Tags. Fetch All, on the DEPOSITS section's header, fetches every mirror with a remote, then compares what each code folder would ship with `origin/main` and the project's `reproduced.commit` with the deposit; the checks also run at start, after each automatic fetch, and a few seconds after the writes to a file of a project's code folder pause, that last run with no fetch, and a hub turns them off with `audit: { deposit_freshness: false }`.
- Set as Reproduced Commit, on a commit of the Graph, and Set HEAD as Reproduced Commit, on a deposit's row, ask for the date and a note, then write the project's `reproduced.status`, `reproduced.date`, `reproduced.commit` and `reproduced.note` and run the checks again.
- For review stops the upload at a file whose bytes still hold a term of `code_availability.anonymize`.
- Publish sends a new version of the record the `doi` names, or a new record when there is none.
- Both write `doi`, `zenodo_status`, `zenodo_date` and, for review, `review_link` into the manifest's `code_availability`. The `deposit.zenodo` keys are in [the hub's settings](data-map.md#the-hubs-settings), and the `downloads` rows in [this machine's values](data-map.md#this-machines-values).

### Inbox

Your mailboxes, with what each thread asks of you and a drafted answer.

- Each account is a `mail` row of [this machine's values](data-map.md#this-machines-values).
- A thread is on your plate when it is unread in the inbox, carries the `todo` label, or is one unlabelled message that is no reply or forward. A thread whose newest message is your own, or that is in the trash, leaves it.
- The notes per thread are in `triage.json` in the folder `mail_dir` names, written by the card and by the Inbox update task.
- Send and Archive are the only writes to a mailbox.

### Position Leads

The academic openings the scout update task found, from the `leads` feed.

- Applied leaves the new entry in the Applications file's unsaved text until you save it, and lists the hubs that could take it with the primary first.
- Each status control writes the one word of `lead_statuses` carrying its flag (`lead_applied`, `lead_declined`, `default_lead`).
- A lead with a `deadline` goes to Expired once the day has passed, `rolling: true` or not. A lead with no day stays live until it is closed.

### LinkedIn

The posts and post ideas of the folder `linkedin_dir` names, one file each.

### Calendar

Your calendars, read-only.

- Oculus reads the calendars that the `calendars` rows of [this machine's values](data-map.md#this-machines-values) name. Their tokens and calendar links are files at mode 0600 in the folder `calendar_dir` names.
- `calendar.poll_min`, `calendar.days_back` and `calendar.days_ahead` set the polling.

### Post

A LinkedIn post with its body rendered, opened from the title of its card in LinkedIn.

- Edit opens the post's text file in a source tab. Mark posted moves the tab to the numbered file.

### Files

The folders of the workspace as a tree, with Open Editors, Outline, Backlinks, Timeline, Bookmarks, Notes and Tags.

- Every create, rename, move, copy, paste, upload and delete is undoable in History. Delete moves to the Trash after asking, and an undone delete restores every file, whatever its size.
- Before each save the old text of a file, whatever its size, is kept in the local history (`~/.oculus/history`, every copy kept). The Timeline section lists those copies and the file's commits.
- The star on a row bookmarks it in the bookmarks file.
- Show Hidden Files, Show Ignored Files and File Nesting are kept per tab.
- A notes folder is `.oculus/notes/` of each hub. A note saves itself 800 ms after the last edit (`notes.autosave_ms`).
- `[[name]]` links to a note of the same hub, and renaming or moving a note rewrites every link that names it in its hub.
- A note's name is refused when it is empty, starts with a dot, or holds a control character or one of `/ \ : [ ] # ^ |`.
- A pasted picture is saved to `attachments/` of the hub's notes folder, whatever its size.
- Make Folder a Hub..., Make Folder a Project, Make Folder a Git Repository and Add Repository Configuration..., in a folder's menu, write the files the [Data map](data-map.md#the-files) names, from their templates. Make Folder a Hub... asks for the hub's key, the folder's name to start with, and refuses a key that is empty, holds `/` or `:`, or is another hub's key; it writes the hub's record `project.yml` at the folder's top (`collection: hubs`, the key as `id:` and `title:`) beside the files ticked, and writes nothing when a file it would write is there already, naming that file. On a folder that holds `.oculus/config.yml` and no hub record it writes the record alone. It is offered inside a hub's folder, and not on a folder that is a hub already. Make Folder a Project writes the folder's name as the project's id, and writes nothing when the name holds `/` or `:` or a project of the folder's hub holds that id already.
- Attach Folder to Entry..., in the menu of a folder no record owns, picks an entry that is a row of its collection file, grouped under each collection's name as the rail shows it, and gives it the folder: the folder's `project.yml` takes the row's fields and the row leaves the file. It is not offered on a hub's folder or a folder inside a record's folder.
- Detach Folder, in the menu of a record's own folder and of its card, moves the record back into a row of its collection file once asked: the folder and its files stay, and its `project.yml` goes to the Trash. It is refused when the `project.yml` holds a field the collection file has no place for, such as `repository:`.
- Show What Points Here, on the toolbar, shows beside each folder a record owns the name of its collection as the rail shows it, or Project for a project, muted. It is kept per tab.
- The private folders, the `secrets` folder of every hub and `~/.oculus`, are left out of search, the language servers, linter fixes and apps.
- `files.folder_arrows` draws the Files view's folder arrows as the icon theme says (theme, the default), always (shown) or never (hidden); with them hidden an open folder draws an open-folder icon.

### Repositories

VS Code's Source Control over every repository of the workspace: its folders, the repositories below them, and the folders projects are cloned into.

- The repositories below a folder are searched down to `repository_scan_depth` levels: the global option takes 0 to 3, 1 when unset, and a workspace folder's own `repository_scan_depth` takes any whole number from -1, which means no limit ([the workspace file](data-map.md#the-workspace-file)).
- Pull is `git pull`, Sync pulls then pushes, and Fetch runs `git fetch --prune`. On a deposit mirror a Pull that would conflict is taken back and refused.
- `git.autofetch_minutes` above 0 fetches every repository with a remote and every deposit mirror with a remote once each period, then runs the deposit checks. The default is 0.
- A failed fetch is named with the kind and the fix of the first row of `connections.failures` whose `match` git's or ssh's error output holds.
- A write that runs the repository's hooks, Stage All's add of new files, and each group action of a workbench's Repositories has no time limit and Cancel stops it. Other git commands time out after 10 seconds (60 for Fetch).
- A git host you signed in to in Account setup answers git's requests for credentials at its `credential_address`, through Oculus's credential helper.
- Removing a worktree refuses while it holds uncommitted work.
- Oculus keeps the repositories nested in the repository holding a hub's folder out of that repository's git, as the [Data map](data-map.md#repositories-below-a-hubs-repository) says.
- `git.untracked_changes` lists new files in Changes with the letter U (mixed, the default), in an Untracked group of their own (separate), or nowhere and uncounted (hidden).
- Suggest writes the message from the whole change. When claude gives none for it, as for a change longer than it can read, Suggest asks once more with the list of the changed files and their counts of lines.
- On a workbench, Changes lists the paths under the folder alone, and its counts, Stage All, Unstage All, Discard All, Open Changes, Suggest and Commit act on those paths. Commit commits what is staged under the folder and leaves a path staged outside it staged; with nothing staged there it first stages the folder's changed files, and its new files unless `git.untracked_changes` is hidden. It is refused during a merge or a cherry pick.
- Group by Owner, in the head of Changes, sorts the change groups under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project or entry that holds each path; a collection's own data file, and the file of a feed, is drawn directly under its collection's group after the entry rows, and a path no record holds directly under Hub. A project is named as its card names it. A project or entry of another hub carries that hub's key. It is not offered on a workbench, nor for a repository that holds no record.

### Sessions

The agent sessions on this machine and, in a section of their own, Oculus's terminals, each with its count. The sections of the picked session stand under them.

- The sessions are grouped by workspace, in the order of the workspace's folders, other groups after them by name; inside a group pinned first, then by start time, newest first.
- The sessions an update task started are taken out of their workspaces into the group Update tasks, drawn after the workspaces' groups and closed until you open it, each named as the update tray names its task. The session picker of a session view keeps them under their workspace.
- A press shows the session's terminal, or its transcript, in the page's Terminal tab.
- Resume in a terminal, in a session's menu and in Details, continues a session that has ended. It also takes over a session you started from your phone or claude.ai: after your yes, the program that runs it there ends and the conversation goes on in a terminal, with Remote Control on. Your phone then lists it as a new entry.

### Search

A pattern across the files of the workspace, with replace.

- It runs ripgrep over the served roots and leaves out:
  - ignored files;
  - folders whose name starts with a dot, apart from each hub's `.oculus/notes/`;
  - `node_modules`, `.git`, `.svelte-kit` and `.svelte-kit-app`;
  - the private folders.
- Find in Folder, in a folder's menu in Files, limits it to that folder.
- An answer holds every hit. The files with hits appear as the search finds them, and the count, the time and the roots that failed come when it ends; a new search in the tab ends the one running.
- A page opened again runs the last search of a Search tab again when the tab is shown, unless its text was changed since. Results you dismissed before are listed again.
- Replace All over the whole answer is one History record. A file changed since the search, locked or binary stops Replace All at that file, and the answer names the files written before the stop.

### TeX view

Commands, Structure and Math Symbols for the LaTeX file in front.

- A file builds through its root, the first of these that exists:
  1. the file a `% !TEX root = <path>` comment names;
  2. the file itself, if it has `\documentclass`;
  3. the main file that includes it;
  4. the only main file of its folder.
- `% !TEX program = xelatex` or `lualatex` picks the engine and `% !LW recipe = <name>` a recipe. The recipes and tools are `latex.recipes` and `latex.tools`.
- A build that would read a `latexmkrc` or run document code (`Rscript`, `julia`, `pweave`, `quarto`, `R CMD Sweave`) waits until you approve it, and a changed file asks again.
- `latex.auto_build` is `on_file_change` (the default), `on_save` or `never`. A failed build's errors go to Problems and the editor.
- texlab serves LaTeX and BibTeX tabs, and `latex.formatter` picks the formatter of Format Document.

### Terminal

Terminals running Claude, Codex or a shell, inside tmux, so they survive a server restart.

- A task's terminal (a LaTeX build, clean or citation check, a project command, Write the website, an app's task, a scheduled command) is a tab of the Terminal panel and never a row of the Sessions view's Terminals section. After its line ends, the tab shows its last output and its exit status until you close it, and a run again (a save, Rerun, Restart, Write the website again) shows the new run in the same tab; after a restart of Oculus an ended task's tab is gone.
- An option that makes the agent ask less (Accept edits, Auto, Bypass permissions, Full access) asks first, every time.
- A start from a task's `agent` button runs the task's text only after Approve and Start, kept in the approvals file. A changed text asks again.
- An agent typed in a shell terminal is detected from the process table within five seconds.
- Each pane of a tmux session you started yourself is a terminal while Claude or Codex runs in it. Attach to Session takes it in, and closing its tab leaves the tmux session running.
- Lock this tab keeps the tab's box and its grids from taking typing until it is unlocked, and holds after a reload.
- A terminal starts with git's credential settings for the git hosts you signed in to.
- Closing a tab, pane or page ends its terminals, asking when one runs a program. Moving and reloading keep them running. Closing the tab with the screen of a Remote Control folder leaves the folder connected; only Disconnect in Usage ends it.

### Problems

The errors and warnings of language servers, commands, LaTeX builds and linters.

- ChkTeX, Ruff, ESLint and ShellCheck run on the saved file. `lint.chktex`, `lint.ruff`, `lint.eslint`, `lint.shellcheck` and `lint.writing` switch them, and ESLint waits for your approval of the repository's configuration.
- The writing rules warn on Markdown, YAML and comments, and skip the files of `lint.writing_skip`.
- The filter takes comma-separated terms: a word, a path glob, or a term after `!` to leave out.

### References

Find All References, implementations, call and type hierarchies, and the places that name a hub key.

- A location in a library opens a read-only tab.

### Debug

The debugger: a program of cathedra's rite language (`.rite`) under Oculus's own adapter `rite_dap`, or another language under an app's debugger. One debug session runs at a time.

- Its configurations are `configurations:` of the repository's `.oculus/launch.yml` ([the files](data-map.md#the-files)). With none, Start runs the open file with its debugger's first configuration. `before` names a project command that runs first.
- Each launch of `rite_dap` asks first, and the yes is kept. `rite_dap_bin` in this machine's values names the adapter's program.
- Breakpoints and watches are kept in `~/.oculus/debug.json`.

### Debug Console

The program's output, and expressions evaluated while the debugger is paused.

### Notes Graph

The notes of every hub as a graph: a node per note and an edge per `[[link]]`, filtered to one hub.

### Session

The Details, Changes, Timeline and Agents of one agent session, in a tab of its own.

### Source

One text file in the editor, with its language server.

- A file locked, too long, not UTF-8, or a version at a commit opens read-only. A save is atomic and refuses a file with a NUL byte or that is not UTF-8.
- When the file changes on disk, a tab with no unsaved text reloads it, and a tab with unsaved text keeps it and says so.
- On save: `editor.trim_trailing_whitespace`, then the language's `format_on_save`, then `editor.final_newline`. One Cmd+Z undoes all of it. `editor.autosave` is `off`, `after_delay` or `on_focus_change`.
- Indentation, word wrap and rulers come from the first of these that sets them:
  1. the tab's own choice;
  2. the file;
  3. the repository's `.oculus/settings.yml`;
  4. `editor.languages`;
  5. the global keys.
- Python (pyright), C and C++ (clangd), TypeScript and JavaScript, Svelte, YAML, Markdown, and LaTeX and BibTeX (texlab) have a language server per folder, which stops 60 seconds after the last tab closes. A repository's own interpreter, `svelte.config.*` and `vite.config.*` wait for your approval.
- clangd uses a `compile_commands.json` at the root or in `build/*/`, or a configuration of `.oculus/cpp.yml`.
- In a hub YAML file a value whose schema field has `foreign_key:` is a link to its entry, and F2 renames the key in every file after a Refactor Preview.
- An edit a server makes to other files is one History record. It is refused whole when a file it names is:
  - open in another page;
  - outside the workspace, or in `secrets` or `~/.oculus`;
  - changed on disk.
- A write over a hub file that a source tab of the page holds unsaved text of is refused, whichever control sent it, with a note to save or revert the tab first.

### File

A picture, a PDF in Oculus's viewer, or, for any other file the editor leaves to it, the file's name with a link.

### Document

A local HTML file in one of the served roots, in a frame of its own so its stylesheets and scripts run.

### Doc

A document of the hub's `docs:`, or a guide of Oculus's own folder, rendered. A relative link to another Markdown file opens that document as a tab.

### Markdown Preview

One Markdown file rendered, as it was last saved.

- `$...$` and `$$...$$` are typeset with KaTeX, here and in the text fields of the cards. A formula KaTeX cannot typeset shows as its source in red.

### Math Preview

The math at the caret of a `.tex` tab, rendered.

### Diff

The diff of a file staged or changed, a commit, a stash, a worktree against its branch, or the edits a replace or a refactor would make.

- In a file's own diff each hunk can be staged, unstaged or reverted, whole or for the lines selected in it.

### Merge

The three-way merge of one conflicted path, Incoming and Current above the Result. Complete Merge writes the Result over the file and stages it.

### Refactor Preview

A language server's edit before anything is written, one check per file and edit. Apply writes the checked edits.

### Customization

One file the Sessions view's Customizations section lists, read-only and with its syntax highlighted: an account's `CLAUDE.md`, a skill, a subagent or a settings file.

### Language server output

Every line one language server wrote to its standard error, read-only.

### Collection views

The entries of one data file as cards or as a table: Funding, Talks & Events, Education & Service, Applications and Tasks on the Academic Life page, Statements, People, Organisations, Resources and Hubs on Registries, and Literature on its page.

- The file is the one the collection's entry of `collections:` names ([collection files](data-map.md#collection-files)). A collection has a view while a hub lists it.
- Hubs names no file: its cards are the hubs of the workspace, each the record its folder's `project.yml` holds ([the files](data-map.md#the-files)). A hub's card shows its title, a primary mark on the primary hub, its key, its folder as the workspace folder's name and the path inside it, the address of the repository its record names, with a lock beside it when that repository is private, a tag per collection with the number of records it holds there, which opens that collection's view on the hub's entries alone (the projects' tag opens nothing, since the strip at the card's foot opens the projects by stage), and the count of its findings: those of its `.oculus/config.yml`, its `.oculus/local.yml`, the data files its collections read and, for the primary hub, the website's files. Its page adds the repository's visibility, description, homepage, topics and date, and lists those findings beside the findings about its record.
- A card is headed by the entry's display, the filled field of the lowest `display:` rank of its file's schema, else its primary key.
- The cards go pinned first, then by the `sort:` of the collection's entry.
- Add asks for the new entry's primary key and the fields its schema marks required, writes the entry to the file of the hub whose `collections:` lists the collection, and opens its page. With more than one such hub it asks which.
- The entries of a file with no primary key are read-only, and the Findings view offers Set as primary key on it.
- More, in the view's bar, holds a Projects section on a collection whose cards draw a strip of projects at their foot: Category, Stage, Form, Tier, Role and Pillar. An include narrows each card's strip to the projects it includes, an exclude takes the projects it excludes out of each strip, and a card whose strip is left empty is hidden. A card that draws no project is hidden by an include and stays under an exclude alone.

Literature has its own rules for adding a paper:

- A paper's key is the first author's surname, the year and the first word of the title, with `b`, `c` and on added when the key is taken.
- Add looks a DOI, an arXiv paper or a PubMed paper up through the sources of the Literature search and saves the paper they merge into. Any other address is saved as an entry of its address.
- Save to Literature, on a Literature search hit or a Lit Watch paper, writes the paper to the Literature file of a hub that holds one. With more than one such hub it asks which.
- A paper with the DOI of one already kept, or with its title when either has no DOI, is refused.

### Memories

The pictures of every hub's memories folder, `memories_dir`, and of every folder under it.

- The walk skips a folder whose name starts with a dot and a link to a folder.
- Add takes a JPEG or PNG and puts it in the primary hub's folder.

### Career

The career file of the primary hub, drawn as record cards: the strategy, and the positions, degrees, awards, references and employer CV profiles the website's CV is written from.

- Edit opens the editor on the career file beside the page.
- Write the website writes the projects and the collection entries of every hub of the workspace that name you in `lead:`, `supervisors:` or `collaborators:`, under the primary hub's website settings and career file. One that does not name you is left out, and in a hub of your own, the primary hub or one with a record you lead, it is a finding. Two rows with nothing to tell their order apart come with the primary hub's first.
- Write the website writes one History record per file. A manifest that carries `publication:` at a stage without `public`, or with `negative` or `dead_end`, gives a finding in place of an entry.

### Entry

The page of one entry, a lead or a Lit Watch paper, laid out as a project's page. An entry's row counts the projects that name it, and the people, funding schemes and settings that name it are a line of tags on its card. When its `link` is a folder of the hub, that folder's documents, files and sessions are its blocks. A lead or a paper draws its feed's card with no row. The title of an entry card opens the page.

- A press on one of the entry's `tags`, on its card or its page, opens the board of the projects with that tag, as on a project's card. With none it says "No project has the tag <tag>." A `tags` field whose schema line has `options` or a `foreign_key` is not pressed.
- Delete asks first, naming the records that refer to the entry, and Undo in History brings it back.

### Pillars

The research lines of the `pillars` file, and the projects whose `pillars:` name each.

- The lines are drawn in one section per row of `pillar_kinds`, then Other. The Orphans card is drawn in the first row's section and the Archival card in the section of `offpillar`.

### Domains

The projects by application domain, in the colour of their cards, from the `domains` file.

### Map

The pillars and the projects as a graph, linked by pillar membership and by `related:` edges. An edge one manifest lists has one arrow, from that manifest, and an edge each manifest lists has two.

- The layout is Graphviz's neato from a seed the tab keeps, so a page saved with a map draws the same picture again.
- A link drawn in link mode writes a `related:` edge into the manifest.
- While no stage is included the map draws the projects at stages without the `terminal` flag, and an excluded stage is not drawn.

### Listing

The projects of the Archival, Orphans or No funding card, as closed project cards, opened from that card's title.

### Venues

The venue catalogue of the `venues` file, in one section per row of `venue_categories`.

- A row with `ribbon: true` draws the month ribbon of its venues' deadlines and meetings.
- Read from the browser asks the hub's journal browser by the venue's first ISSN, then the next while no hit answers, and writes the fee and the open-access status of the one journal it finds.

### Journal Browser

The journal browser of a hub, the row `venues.browser` of its `.oculus/config.yml`, searched by words.

- Only a press asks the browser: Search and More send one request each. Add writes the journal into the hub's venues file.

### Data

The datasets of the `data` file, with their provenance and the sources each comes back from.

- A set whose sources are all of kinds its hub's `recover.sources` rows name has a Recover control.

### Person

The page of a person, laid out as a project's page. The row counts the projects whose `lead:`, `collaborators:` or `supervisors:` name them, then `<n> waiting on <name>` for the projects whose `waiting-on:` names them.

### Recover

The files of one dataset, fetched and checked on this Mac or on a cluster of `slurm.resource`.

- Fetch downloads every missing, partial or different file, and a partial file resumes. It waits for the `downloads` row a source's `auth` needs.
- A run goes on when the view or the window closes.
- On a cluster the download runs on the login node, and Verify and Unpack are `sbatch` jobs. Unpack there fetches Node.js from the folder `recover.node_download` names.

### Literature search

One query to the sources of `literature.sources`, Oculus's rows laid over by the primary hub's by `key`.

- A source whose row's `auth` needs a `downloads` row is asked once you have set that row.
- Results with one DOI, PubMed id or arXiv id merge, each field taken from the source `literature.prefer` puts first.

### Lit Watch

The new papers that touch the active and the manuscript projects, from the `radar` feed, one group per bucket of `radar_buckets`. Running Lit Watch from the update tray sweeps again.

### Present

A deck on screen, with its overview, full screen, presenter screen and PDF export. The [Decks guide](decks.md) gives a deck's files and keys.

- The deck menu opens the portfolio deck (`portfolio_deck`), a project's `present/` deck, or one opened from Files.
- A slide's edit, add, duplicate and delete, from its right-click menu, and every change in the Overview are written at once, and History undoes each.
- In a browser, Export to PDF opens the print dialog.
- A deck whose groups hold project decks draws the Projects board's filter, which narrows the slides on screen and leaves the deck's files as they are.

### Apps

The installed apps and the state of each.

- An app needs your approval, and runs, in a sandboxed frame, only while its files are the ones you approved.
- An app reaches the folders of the workspace apart from `~/.oculus`, Oculus's `config/`, a hub's `secrets` folder and every `local.yml`.
- What an app adds shows while it is approved and enabled. The [Apps guide](apps.md) has the rest.

### Help

This manual. The Help page beside it holds the Keyboard Shortcuts view, Oculus's guides and the hub's documents whose `docs:` entry names the group `help`.

### Keyboard Shortcuts

The keys the workbench, the palette, the debugger, the editor, the LaTeX tab and the apps bind, and in the app the desktop app's own, each with what it does, built from the code that binds it.

### Settings

The options by scope, with a search over them.

- The scope is the file the rows write:
  - Workspace: [the workspace file](data-map.md#the-workspace-file);
  - Primary hub and Hub: [a hub's settings](data-map.md#the-hubs-settings);
  - This machine: [this machine's values](data-map.md#this-machines-values);
  - Repository: a folder's `.oculus/settings.yml` ([the files](data-map.md#the-files)).
- In the Workspace scope, each folder's row shows its name and its path; its edit button opens the boxes for both, with Choose... in the desktop app; a path that does not exist, is a file, or is another folder's path is refused under the row. Renaming a folder renames every place that names it in the hubs' settings and the workspace file's settings, in the same Save. The primary is picked among the hubs by key.
- A change is held as unsaved until Save, and a save is one write of the file, its comments and its other keys kept.
- A field whose text breaks its form is marked, with the sentence saying what it must be, and holds no change, so Save writes nothing for it until the text fits.
- Reset takes your value out of its file. An entry of Oculus's you remove is written as `removed: true` in a list or `null` in a map.
- New entries, in a hub's sources, has one row per collection the hub lists, its feeds left out, and for the projects one per tier ("Projects, research"), each with the place its Folder starts at and the box "Give it a folder", which ticks that box in Add at first: the hub's `new_entry_folders`.
- A place, a setting that names a folder or a file, is a workspace folder picked from a list and a path inside it typed beside it, with Choose... in the desktop app, in a setting's row and in a field of a list or family card alike; a pick outside every folder of the workspace is refused under the row.
- The value of a `downloads` secret stays on the server.

### Account setup

Your own app registration at Google and Microsoft, the sign-in to a git host, and the key and account of each cluster.

- Your app's client is saved to `~/.oculus/connect/`, and a git host's token in `git-<key>.json` there, at mode 0600.
- Make key runs `ssh-keygen` with the type `clusters.key_type` names and keeps a key file that is there. The host's key is added to `~/.ssh/known_hosts` once you compare its fingerprints and trust them.
- Put the key on the cluster logs in once with the password you type, which goes to that one ssh alone. Save writes the cluster's row of `clusters:` in [this machine's values](data-map.md#this-machines-values) of the primary hub.

### Views

The views and documents by group, each with its key.

### Pages

The pages in three groups, Rail pages, Workbenches and Your pages, each row with the time the page was last shown. A press on a page's row shows that page.

### Status

The connection, the snapshot (the hubs' records the page holds, with a count of each kind), the Claude Code hooks block, and the Gallery of every interface primitive on sample data.

### Findings

The problems found in the hubs' files, each with its file and line, and in the Audit section what the hub is missing.

- Each convention under `audit:` ([the hub's settings](data-map.md#the-hubs-settings)) applies once the hub sets it.
- Mute writes a finding's signature to `audit_ignore:` in the open workspace file's `settings:`.
- A Website finding of a generated file that differs offers Write the website while `website.cv_sections` holds a section, `website.cv_lists` a row, every key of `website.cv_fields` a word, `website.paper_fields` a row and `website.paper_list` a word.

### History

The writes Oculus made on this machine, newest first, each with Undo.

- The log is `~/.oculus/changes.jsonl` and keeps every write. A source tab's saves go to the local history.

### Processes

The terminals, the processes matching `processes.patterns` and the app programs, the program of each app whose `app.yml` names a `host`.

- App programs come first, then one group per terminal, its head `<terminal> | <n> processes` with Stop, then Other processes. Each group has its own table and sort, and folds; a fold is kept per tab.

### Live HPC

The queue and quota of each cluster `slurm.resource` names, one section each.

- Each cluster is an entry of the resources file ([collection files](data-map.md#collection-files)), reached over ssh with your row of `clusters:` ([this machine's values](data-map.md#this-machines-values)).
- It runs `squeue`, `sacct` and `sinfo` on each cluster over ssh every `slurm.poll_min` minutes, and reads the disk usage every `slurm.quota_min` minutes.
- Refresh now reads all of these at once, the disk usage included. When the last read of the disk usage failed, the disk heading says from when the shown figures are.
- In a narrow pane each job takes two lines; its other fields show on hover and in its fold.
- Submit Job, on a `.slurm` file, shows the plan (the folders, the rsync arguments, the `sbatch` command) before it runs, warns when the script does not use the cluster's per-job scratch folder (`<root>/$SLURM_JOB_ID`, the root its `slurm.scratch_roots` member names; a cluster with none gets no warning), and copies with rsync, which adds and updates files on the cluster.

### Usage

What each agent account of the `accounts` rows has spent, refreshed every `usage_refresh_min` minutes.

- The figures of a Claude account are read by starting Claude for a moment: in the workspace's primary hub or, in a workspace without one, in the first of its folders the account already trusts.
- When Claude asks a question before it starts, the account says "Claude asks a question". Press those words and answer on Claude's screen. The figures are read right after a yes, and the screen closes.
- After a No, the account is down until the next refresh, which asks again.
- Remote Control lists the folders of this computer in which Claude's apps, on your phone or at claude.ai, can start sessions of that account. Add folder takes a folder of the workspace, or any other.
- A folder stays connected until you press Disconnect, whichever workspace is open and also while Oculus is closed. One that ended, after a lost network or without a login, starts again at the next refresh.
- Usage shows every connected folder in every workspace. The folders of an account the open workspace does not have stand under that account's name, below the workspace's own accounts, with their state and Disconnect alone.
- When Claude asks a question about a folder, press its row and answer on Claude's screen. Oculus never answers for you.
- The state covers this computer only: it shows no folder another computer connects, and not whether a phone is connected.

### Workbenches view

The open workbenches, one in a float marked so, and under Saved layouts the closed ones, each reopened with the layout it had.

## The keys

Off macOS, Cmd is Ctrl.

`?`, the palette's `:keys` and the app's Help > Keyboard Shortcuts open the Keyboard Shortcuts view. It lists the keys of the workbench, the palette, the debugger, the editor, the LaTeX tab and the apps, and in the app the desktop app's own.

A letter then a digit opens a view. The letter is the group's `chord` (on its `rail:` entry, or in `nav_groups` for the float), and the digit is the view's place, so the first nine views of a group have a chord.

| Key | What it does |
|---|---|
| 1-9 / Ctrl+1-9 | show that rail page / that tab of the focused pane |
| Ctrl+] / Ctrl+[ | next / previous tab of the focused pane |
| Ctrl+Tab / Ctrl+Shift+Tab | next / previous tab (in the app) |
| Cmd+W | close the active tab, asking over unsaved text (in the app) |
| Cmd+Shift+T | reopen the tabs closed last (in the app) |
| Ctrl+- / Ctrl+Shift+- | go back / forward through the tabs and places visited; off macOS back is Ctrl+Alt+- |
| Cmd+N; Cmd+Shift+N / Cmd+Shift+W; Cmd+,; Cmd+R | new text file; new window / close window; settings; reload (in the app) |
| Tab / Shift+Tab | move between controls; in an editor Tab indents, and Escape then Tab moves on |
| arrows, Home / End | along the rail or a tab strip |
| arrows, Home / End, a letter | in a tree: move a row, open or close a folder, first / last row, next row starting with that letter |
| Delete | close the focused unpinned tab |
| f1, p1-p6, e1-e4, s1-s9, c1-c7, l1-l3, r1-r7, b1-b3, t1, y1-y8 | open a view of a group (f Focus, p Projects, e Incoming, s Explorer, c Academic Life, l Pillars, r Registries, b Literature, t Present, y System) |
| w1, w2 | Live HPC, Usage |
| a1-a9 | the Apps view, then the apps and the views they add |
| h1 / h2 / h3-h7 / h8, h9 | Help / Keyboard Shortcuts / the Apps guide, Templates, Data map, Palette and Decks guide, in the Help page's order / the hub's `docs:` entries of the Help group |
| j / k, i / o | move the card cursor left / right, up / down a row |
| Esc | clear the card cursor |
| Enter | open what the cursor is on |
| / | focus the board's search; in Search, back to the query box |
| g g / G | top / bottom of the page |
| n | new agent session in the page's Terminal tab |
| Cmd+Shift+F / Cmd+Shift+H | Search / Search with replace |
| Enter; Up / Down | in a Search box: run; walk every text it ran |
| Cmd+Alt+Enter / Cmd+Shift+1 / Cmd+Backspace | in Search: Replace All / replace the focused row / dismiss it |
| Enter, F2 | on a Files row: rename |
| Cmd+Down / Space | on a Files row: open / open in the background |
| Cmd+Enter | on a Files or Repositories row: open beside |
| Cmd+Backspace | on a Files row: delete |
| Cmd+C / Cmd+X / Cmd+V; Esc | on a Files row: copy / cut / paste; drop the cut |
| Cmd+Alt+C / Cmd+Alt+Shift+C | on a Files row: copy the path / the relative path |
| Cmd+Z / Cmd+Shift+Z | in the Files tree: undo / redo the last file operation |
| Cmd+A; Shift+Up / Shift+Down | in the Files tree: select every row; extend the selection up / down |
| Esc / Enter | in a Files name box: cancel / accept |
| Alt+Up / Alt+Down | move a root, bookmark, note or section of Files |
| Cmd+S | save the source tab, the Settings tab's changes, or an app's tab |
| Alt+Z | toggle word wrap |
| Cmd+Shift+M; F8 / Shift+F8 | Problems view; next / previous problem |
| Cmd+Shift+B / Cmd+Alt+T | default build / default test of the repository |
| Cmd+Alt+B / Cmd+Alt+C / Cmd+Alt+V | LaTeX build / clean / view PDF, in a `.tex`, `.sty` or `.cls` tab |
| Cmd+Alt+J | LaTeX: show the caret's line in the PDF, in a `.tex` tab |
| Cmd+Alt+M / Cmd+Alt+X | Math Preview, in a `.tex` tab / TeX view |
| Cmd+Alt+[ / Cmd+Alt+] | promote / demote sections, in a `.tex` tab |
| Enter / Alt+Enter | in a LaTeX list environment: new `\item` / plain new line |
| Cmd+L, then Cmd+B, I, U, E, R, T, S, C, N, 6 or - | wrap in `\textbf`, `\textit`, `\underline`, `\emph`, `\textrm`, `\texttt`, `\textsl`, `\textsc`, `\textnormal`, `\textsuperscript`, `\textsubscript`, in a `.tex` or `.bib` tab |
| Cmd+L, then Cmd+Enter / Cmd+W | insert `\item` / surround with a command, in a `.tex` tab |
| Cmd+L, then Cmd+L / Ctrl+Shift+M | select the line / tab focus mode, so Tab leaves the editor, in a `.tex` tab; off macOS the second is Ctrl+M |
| Ctrl+Shift+M, then Cmd+B, I, R, T, S, Shift+B or C | wrap in `\mathbf`, `\mathit`, `\mathrm`, `\mathtt`, `\mathsf`, `\mathbb`, `\mathcal`, in a `.tex` or `.bib` tab |
| Cmd+K | open the palette, or close it when open; in the editor, the first key of the editor's chords |
| Cmd+K Shift+Enter | in the editor: pin or unpin the tab |
| Cmd+Shift+P, F1 | palette in command mode |
| Cmd+P | find a file by name |
| Cmd+T | symbols of the workspace (in the app) |
| Shift+Enter | palette, on `:task-add`: add and open |
| : | command line |
| F2 | rename the symbol; on a hub key in YAML, rename it in every file |
| F12 / Cmd+click | go to definition; on a hub key, open its entry; on a Markdown link, follow it |
| Shift+Alt+F12 | all references and implementations |
| F4 / Shift+F4; Shift+Alt+H | next / previous reference; call hierarchy |
| Alt+O | switch source and header |
| Alt+F5 / Shift+Alt+F5 | next / previous change |
| F5 | start or continue debugging |
| Shift+F5 / Cmd+Shift+F5 | stop / restart debugging |
| F9 | toggle a breakpoint |
| F10 / F11 / Shift+F11 | step over / into / out |
| Enter, Tab, Up / Down | in the Debug Console: send, complete, history |
| Cmd+F | find in a terminal, or in the app's window for a view with no find of its own |
| Ctrl+Enter / Cmd+Enter | commit; send a diff comment |
| Enter, Shift+Enter, Delete | on a terminal row: show / split / kill (twice) |
| Shift+F10 | the right-click menu of the focused control |
| arrows | on a docked float's handle: resize it |
| F / P / O | in Present: full screen / presenter screen / overview |
| Right / Left, Page Down / Page Up, Space / Shift+Space | in Present: next / previous slide |
| Home / End | in Present: first / last slide |
| Escape | in Present: close the overview, then end presenting |
