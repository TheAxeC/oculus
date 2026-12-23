# O239, repair round 1

The rules of `agents/spec.md` and of `agents/briefs/O239.md` hold. The review is `agents/reviews/O239-refuter.md`; its findings are named here by heading and number. Every item is built in this round, or handed back with the run that proves it cannot be built as written.

One sentence of the brief is replaced. Item 5, "When", said: "A folder whose account leaves the settings has its session ended and keeps its line in the file." It now says: a folder whose account is not in the settings of the open workspace stays served, and keeps its line in the file. The ruling "Open item 1007" Q2 (a) decides it: a folder stays connected until Disconnect is pressed. The accounts come from the hubs of the open workspace, so an account leaves the settings whenever the reader opens a workspace without it.

## What to build

1. **A folder stays connected whatever workspace is open** (Behaviour 1 and 2, Spec 1, Standards 2).
   - Building the keeper ends no server and starts none. The turn at the end of `remoteFolders` goes, with its comment.
   - A server of a folder in the record is ended by Disconnect alone. An account that is not in the settings has no row, its folders stay served, and they have their rows again once a workspace with the account is open.
   - A folder is started again only for an account in the settings, as now.
   - A server that runs for a folder the record does not hold is still ended at a refresh, as now, and shown until then where its account is drawn.
   - The head comment of `keeper.ts`, the comment on `turn` and every other text about this say what is then true. The parameters of `turn` and `settle` that serve only the removed turn go.
   - `docs/HELP.md`, Usage: the lines on Remote Control also say, in plain words, that a folder stays connected while a workspace without its account is open, and that Disconnect is found again by opening a workspace that has the account.
2. **Presses wait their turn and are never refused because another is running** (Behaviour 3, Standards 1).
   - The turns and presses of one keeper run one after another, in the order they were asked, so they do not race each other for the lock.
   - The wait for a lock another Oculus holds has no bound of its own while that Oculus runs. Each hold ends by itself, since a stop is bounded and every tmux call has its timeout, and the lock of a process that has ended is taken over by `takeLock`.
   - A turn or press that waits when the keeper is closed does no more work of the keeper's own; a press the reader made is still carried out and answered.
   - The refusal `busy`, its case in `usage-refusal.ts` and its text in `usage.yml` go, with every comment that speaks of it, unless a path can still give it; then the report names the path.
   - The comment on `LOCK_WAITS` says what is true of the waits as they then are.
3. **The state is read when the line it stands on has left the visible screen** (Behaviour 4).
   - The screen of a running Claude is read with its history (`capture-pane -S -`), the last match still deciding. The screen of an ended one is read as now, the visible part alone.
   - A Claude started again in its pane starts with no history, so nothing of the run before is read as this one's: `remoteAgainArgs` clears it in the same call.
   - Measured on a real Claude 2.1.357 at 80 by 12: the QR code is drawn above the "Ready" and "Capacity" lines, which stay visible; what can push them out is a tab of a few rows or a long list below them. The comment on `COLS` and `ROWS` says why the size is what it is, in a form that is true.
4. **Claude's words count only as the line Claude writes** (Behaviour 5). The real lines, as `capture-pane -p -J` gives them, `<check mark>` and `<middle dot>` standing for the characters:

   ```
   Enable Remote Control? (y/n) y

   <middle dot><check mark><middle dot> Ready <middle dot> research-hub <middle dot> main
       Capacity: 0/32 <middle dot> New sessions will be created in the current directory
   ```

   - `Capacity: n/m` counts at the start of a line, after spaces only.
   - `Enable Remote Control? (y/n)` counts as a line of its own, as now with nothing after it, and starts the line.
   - `Trust this folder?` counts when only spaces and characters that are no letter, digit or slash stand before it, and nothing but spaces after it.
   - `You must be logged in to use Remote Control` counts at the start of a line, with or without `Error: ` before it.
   - The colours are taken off before the reading, as now.
5. **The mark of a remote folder is read whatever the folder's path holds** (Behaviour 6). In `parseTerminal` the mark is found from the end of the row, where the pid is the last field and the mark the one before it, since neither can hold a tab. The comment on `LIST_FORMAT` says so where it names the two.
6. **The report** (Proof 1 and 2). It says a refused Add is said directly under the heading, above the rows, and its judgment calls 1, 2 and 3 say what is then true.

## Cases

The builder's first task, before any change: the first run of cases 1 to 6 on the worktree as it stands, over the stand-ins of the report's own programs. Each gives the wrong result there. No new test is kept: no entry of `guarded.md` covers them.

1. Two accounts with a folder each, both served; a keeper is built whose settings hold one of the two, and refreshed twice: both servers run, no Ctrl+C and no `kill-session` was sent, the record holds both lines, and the account left has its one row. A keeper with both accounts, built after it, has both rows and starts nothing.
2. The same with the list of sessions failing once while the keeper is built: the same result.
3. Four folders of one account, and a Claude that outlasts the ten seconds: four Disconnects asked at once are carried out in the order asked, each answers done, no server is left and the record is empty. An Add asked after them is done after them.
4. Another process holds the lock for 30 seconds of the clock, then lets go: a Disconnect asked meanwhile is done after it and answers done. A lock of a process that has ended: the press is done.
5. A running screen whose "Capacity: 2/32" line stands in the history alone: connected, 2 sessions. A pane whose Claude is started again after such a screen: connecting until the new one says otherwise, and the arguments of the start hold the clearing of the history after the start.
6. Screens: `    Capacity: 1/32` then a line `    Trust this folder? review`: connected, 1. `Trust this folder?` then a line ` /w/Capacity: 1/32 notes`: asking. The real lines above: connected, 0, with the question answered above them. `Enable Remote Control? (y/n) ` last: asking. An ended screen with a folder named `You must be logged in to use Remote Control` inside another line: the last line Claude printed, not the login.
7. A terminal row whose folder is `/w/a<tab>b/hub` and that carries the mark: `remote` is true. A row without the mark, its folder with a tab as well: not remote.
8. Cases 18 to 25 of the brief, run again, with the last line of case 18 ("work left the settings") now giving both sessions.

## Paths

The files of the brief's list and of the report's. No other file is expected; one that is needed is changed and named with its item.

## Verify before you report

The ten checks of `agents/briefs/O239.md`, once, after the last change, in the same form and limits, check 4 with `--ignore-unknown`. The unused exports stay 322.

## Report

Rewrite `agents/reviews/O239-report.md` so that it is the report of the step as it now is, with a section "Repair round 1" after the open items: each of the 6 items with what was built and its proof, the cases' first run and their run after the change. Keep the shape and the rules of the brief's "Report".
