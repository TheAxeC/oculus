# Brief check, step O221 (oculus `.scratch/migration`), on main at 1f3d51f21

Usage: ab612da9e5553177e, claude-opus-5-5, 214932 tokens, 73 tool uses, 8m 6s

The plan has no Goal section (`grep -n '^## ' .scratch/migration/plan.md` prints only the step list, Could run in parallel, Rulings, Agents and Blocked). The goal used: a deposit's tag and Changes count follow an edit of its code folder without a fetch; the deposit list's controls sit on the DEPOSITS section header; the toolbar matches the Repositories view's. The brief's screen list is identical to the ruled one (`diff` of `plan.md` lines 4038-4042 and the brief's lines 42-46 prints `SAME`).

## Names

1. Item 6's destination folder is full. `git ls-files src/lib/data/helpers/files | awk -F/ '{print $6}' | sort -u | wc -l` prints `10`; adding `files-named.ts` makes 11, which `utils/tree/folder-check.sh` refuses (spec.md:49), and verify item 4 runs that script. `src/lib/data/helpers` also holds 10 entries.
2. `files-named`: `git grep -n "files-named" -- src tests config docs README.md DESIGN.md utils` gives the seven importers the brief lists, all in the write list; no test or doc names the file. `tests/checks/imports/order.ts:116` lists `'state/shared/answers'`, still true (the folder keeps three files).
3. `show_statuses`: no row exists; `list-filter` is unused in `icons.yml` and its drawing exists. The stand-in `"[=]"` is already used by `glyphs.yml:102 published` and `glyphs.yml:135 applications`. Placing the row "beside `sliders` under the same comment" puts it under `# the System page's rail button and its Views and Pages views` (glyphs.yml:183, icons.yml:182), which would be false for it.
4. Controls moving to the section head, hits outside the write list: `src/lib/ui/tree/TreeItem.svelte:26-27` ("A row given `showActions` draws them always, for a section head whose one control adds to the section") made false; `src/lib/ui/tree/TreeSection.svelte:41-44` ("for a control that adds to the section, which a reader looks for first") made incomplete; `config/text/views/boards/deposits.yml:34-35` (`none_shown`, `none_shown_hidden`, "Tick more statuses in Show") made misleading, since Show becomes an icon whose hover is `deposits.show_title`, so the word Show is drawn nowhere; `docs/HELP.md:150` stays true, with the same remark about the word Show. `ViewTools.svelte:2-7`, `deposit.svelte.ts:74` and `Section.svelte:12-14` stay true.
5. When the checks run, hits outside the write list: `src/lib/server/git/deposit/deposit-git.ts:39-41` ("by the deposit checks of compare/, which the server's start, a timer (the automatic fetch) and Fetch All run") made more incomplete; `docs/HELP.md:153` ("the checks also run at start and after each automatic fetch") made incomplete, and the brief's premise names only line 150. `docs/HELP.md:215`, `config/options/behavior.yml:1304`, `deposit-routes.ts:29-33,179-181`, `git-start.ts:131-135` and `model-deposits.ts:56` stay true.

## The step line

`grep -n '^- O221' plan.md` gives line 1910. Every part maps to an item: checked again (items 1-3), no fetch (item 2, case 1), a short pause (items 2, 5), tag and count follow (items 1-3 and "What it must do"), the controls on the header (items 9-11), the toolbar as the Repositories view's (item 8), one step (Parts A and B); open item 888 is the Cases note, 889 (1) item 12 and (2) item 11. No part is without a requirement.

## Premises

- `checks.ts` head comment, `fieldsOf` (192-214), `run`, `checkProjects`, `close`, `keep` and `publish`: hold. `markOf` reads a row only when its mirror is made and `hasDeposit(row)` holds; the brief leaves out `hasDeposit`.
- The git watcher premise is incomplete: `touch` is at git.ts:452 and `announceFiles` at 348; the watcher also publishes a whole-root `{ root }` with no write behind it, from `refresh(root)` (git.ts:812, `announceFiles(root, null)`), called after every git-route action (`src/routes/api/(git)/git/+server.ts:44`) and after each root's automatic fetch (`autofetch.ts:253`). `THROTTLE = 2000` (git.ts:119): continuous writes give one message every 2 s.
- `deposit.svelte.ts:311-324`, `layer-rows.ts` (state row at 308, `server: ['server/**', 'data/**']` at 377), `Repositories.svelte:319-331`, `DepositList.svelte:145`, `TreeSection.svelte:39-45`, `GraphActions`, `WorkspaceHeader.svelte:140-150`, `Deposits.svelte:436-452`, the line counts 518, 213 and 509, and the glyph premise: hold. The `tools` snippet is at 356-413. `ViewTools.svelte:33-41` also draws Reopen Closed Repositories as a toolbar button while a row is closed. The Graph head draws its actions only while open and without `showActions`.

## Cases and checks

1. Item 14's 540 is the size test's limit, not the rules file's: spec.md:48 holds a component at or under 520, and a file that would pass it is split in the step; `Deposits.svelte` is 518.
2. Cases 4, 6, 7 and 9 assert that no run happened, so spec.md:72 asks for a fake clock advanced past the deadline; item 5 passes durations only, no clock. The git watcher takes a `clock` for this (git.ts:126-127).
3. Case 13's state is wrong: `deposit-show.svelte.ts:122` keeps the chosen row whatever Show ticks, so the case needs no row chosen, and the bar hidden for `none_shown_hidden`.
4. Case 14 misses the toolbar's Reopen Closed Repositories button (`ViewTools.svelte:34-41`).
5. Case 18 depends on the focus: head controls are tab stops only while the head row holds the focus (TreeItem.svelte:35-37).
6. Verify item 9 cites standards-page rules on list items and sentence length that `agents/spec.md` does not hold.
7. The verify list omits `tests/checks/config/glyph-config.test.ts`, which holds the new glyph row.
8. Cases 8 and 10 by quoted runs: consistent.

## The question

- Item 1 could pass without the goal: the match is on path spelling (a symlinked root, `/var` against `/private/var`, a trailing slash).
- Item 2 could pass without "a burst gives one run": the 1500 ms quiet is shorter than the watcher's 2000 ms window, so under continuous writes a run fires about every 2 s and the most wait never acts; the quiet has to be longer than `THROTTLE`. Its words "the last message that added to the set" let later messages for a waiting project not extend the quiet; they should be "the last message that reached a code folder".
- Item 6 cannot pass (Names 1). Item 7 could leave incomplete text elsewhere (Names 5).
- Cases 1-10 all run on messages the test publishes; nothing checks that the watcher's real message reaches a code folder or that the row redraws. A look item is missing: edit a file of a deposited code folder on 8790 and see the row's count and tag change within seconds, with no fetch.
- Case 6 passes trivially (`foldersNamedUnder('', undefined, code)` is false).
- Item 11 keeps the controls away while loading and on a failed read, against "always shown". Case 13 and case 18 as in Cases and checks 3 and 5.

## Implied inputs

1. A whole-root `{ root }` message with no write behind it (refresh after every git-route action and after each automatic fetch): under item 1 it runs every deposit of that root; after an automatic fetch it duplicates the `checkAll(true)` that follows. The expected result is missing.
2. Messages at the watcher's real cadence (one every 2 s for 20 s): expected at most one run per most wait and one after; not reachable with a 1500 ms quiet.
3. A write only inside an ignored folder of a code folder (`__pycache__`, `.venv`): the expected result is missing.
4. `~/.oculus` inside a workspace root: a run's writes spanning more than 64 folders give a whole-root message matching every code folder; "cannot cause a `files` message of its own" is false then. Expected: no run from the checks' own writes.
5. A code folder that is its own repository, or writes under `code/.git`.
6. A workspace root inside or equal to a code folder: two messages for one write. Expected: one run.
7. A code folder that is a symlink, or a root spelled otherwise than `Deposit.code`: expected no run, as on the page; the test fixture under macOS's temporary folder is such a spelling.
8. A deposit deleted between runs: harmless.
9. The replay of the latest `files` message at `hub.read` (channels.ts:193): expected no run, no code folders being kept before the first run.
10. Loading and a failed read: item 11 draws no section, so the four controls are unreachable; today Fetch All stays in the toolbar. A user-visible decision taken silently.
11. A narrow pane (about 200 px): no case says what gives way.
12. Keyboard order: the head buttons are reachable only from the head row.
13. Fetch All turns during every run after a write: consistent with the screen list, but not named in the before and after.

## ADRs

`ls docs/adr` prints `ls: docs/adr: No such file or directory`; the configuration names no ADR folder. The brief's line matches.

## Dictated text

The screen list's lines (42-46), the tooltip, the reason clause of item 6, the clause of item 7, the stand-in `"[=]"` (repeats two stand-ins, no rule forbids it), the head comment "Layer 3, view partial of Deposits.svelte" and the describe title 'what a run of the deposit checks covers and what it survives': each found with `grep -n` in the brief, each holds. `LC_ALL=C perl -ne 'print "$.:$_" if /[^\x20-\x7E\n]/' briefs/O221.md` prints nothing.

## Declined to judge

- The 285 px width claim (8790 not touched). Whether lodash `debounce` under fake timers works with the real-git fixture (no test run). The number of `files` messages one save gives. Whether a workspace root holding `~/.oculus` is configured here (needs `config/local.yml`). VS Code's Explorer header as the model.

## Closed

- Names 1: the functions move into `src/lib/data/helpers/files/paths.ts`, the `/` path rules both sides already read (state row names `data/helpers/files/paths`), so no folder grows and `layer-rows.ts` leaves the write list (items 6, Paths).
- Names 3: stand-in `"[=]"` replaced by an unused one chosen by the builder with the `grep` that shows it unused; the row goes under a new comment naming the Deposits view's section header (item 12).
- Names 4: `TreeItem.svelte` and `TreeSection.svelte` join the write list, their `showActions` sentences rewritten (item 15); Show's hover reads its label "Show" (no `title`), so `none_shown` and `none_shown_hidden` stay true, and `deposits.show_title` is removed when nothing else reads it (item 9).
- Names 5: `deposit-git.ts` lines 39-41 join the write list (item 7); `docs/HELP.md:153` is named in the report's "Doc text" with its replacement line, for the orchestrator to bring to Axel (item 7, Report).
- Premises: `hasDeposit` added (item 1); the whole-root refresh message stated with its expected result (item 1, case 11); `ViewTools`' toolbar button added to case 22.
- Cases and checks 1: item 14 now requires the partial `DepositTools.svelte`, and the limits read 520 and 880.
- Cases and checks 2 and The question on item 2: the waits run on a `Clock` (`src/lib/server/core/files/file-poll.ts`) passed through the options, default `systemClock`, as the git watcher does; the quiet is 3000 ms (longer than the watcher's 2000 ms window), the most wait 10000 ms, the quiet counted from the last message that reached a code folder; Libraries checked rewritten (no `debounce`); cases 2 and 12 at the real cadence.
- Cases and checks 3, 4, 5: cases 21, 22 and 26 rewritten with their states.
- Cases and checks 6: verify item 9 removed.
- Cases and checks 7: `tests/checks/config/glyph-config.test.ts` added to verify item 4.
- The question on item 1 and Implied 7: case 17 (a spelling that differs: no run, as the page) and the test's fixture folders taken through `realpathSync` so the messages match.
- The question on cases 1-10: look item added, case 27.
- Case 6 trivial: kept as a row (it guards the pass-over), noted as such.
- Implied 1-9: cases 11 to 19 added with expected results; "What it must do" says when the checks' own writes could reach a code folder and why they do not (`.git/objects` dropped by the git watcher, the mirrors folder holding no code folder).
- Implied 10: open item 889 point (3), closed in automode: while loading and on a failed read no section is drawn, as today; the failed read offers Retry, which reads the list again (item 11).
- Implied 11-13: cases 23, 26 and the before-and-after line for Fetch All turning after a save.
