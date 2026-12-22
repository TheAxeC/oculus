# O236 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O236, session names shared with Claude and the Processes view's rows. Next: step O238, the usage and HPC items of the status bar.

## Open items

None.

## The check of Steps 1

The runner lists no agent of O236: the builder, the brief check and the two reviewers are finished.

## Not done

- The `UserPromptSubmit` hook is not yet in `~/.claude/settings.json`. The app that runs today does not know that hook and would write the first message it is sent, whole, into its log. The hook is added right after the app is replaced by a build with O236.
- `~/Applications/oculus.app` is not replaced; that waits for Axel's word. Until then a rename made in it reaches Claude only after the replacement.

## What landed

O236 from base 99ba1c047, the whole range (the build and repair round 1) with the fixes at landing, 56 paths (`git diff --cached --name-only --no-renames`). Built: a session renamed in Oculus has that name in Claude, by the two name lines at the end of its history file and, while it runs, by the answer to a `UserPromptSubmit` hook; a name given in Claude shown in Oculus wherever a session is named; a name that waits kept in `~/.oculus/sessions.json` with the names it replaces; the third hook in the block of the Status page and its words; in Processes, an ended process saying whose collection it waits for, each command as the words that say what runs on one line, and a press that opens the whole command.

The names already given are copied over once: each of the nine titled entries of `~/.oculus/sessions.json` holds `replaces`, the name Claude has for it or none. The first scan of a build with O236 writes them for the sessions that are closed; a running one takes its name at its next message once the hook is there.

## Fixes at landing

1. A program's name comes from the path `ps` gives for it (`comm`) in place of a reading of its folders, for the words drawn and for the parent an ended process waits for (`src/lib/data/helpers/run/program.ts`, `src/lib/server/machine/processes/ps.ts`, `table.ts`, `live.ts`, `read.ts`, `ProcessRow.program` in `src/lib/data/model/machine/model-machine.ts`, `processes.ts` and `command.ts` of `src/lib/state/system/machine/processes/`; review over round 1, Spec 1 to 3).
2. A scan's answer carries its read of the given name in every Claude transcript it took, so a rename and the settle after a scan go on from there (`src/lib/server/sessions/stores/transcripts.ts`; Behaviour 2).
3. With the registry entry unreadable at a rename, a name the last scan showed as given counts as given, so the rename reaches Claude and a clear takes effect (`lastSeen` in `src/lib/server/sessions/names/session-names.ts`; Behaviour 1).
4. The comments the review found false (`transcripts.ts`, `session-names.ts`, `program.ts`; Standards 1) and those the two changes above made false (`stores/changes.ts`, `names/transcript-name.ts`, `sessions/index.ts`, `root/hooks.ts`, `root/watch/sessions.ts`).
5. The diagrams made again on main's head, `docs/diagrams/layer-server.dot` being the one conflict of the cherry-pick.

## Before and after

- Sessions, notifications, Details, Processes: a session named in Claude: before, its automatic title; after, the name given in Claude, "(Branch)" names too.
- Claude's prompt box and resume list: a session renamed in Oculus: before, Claude's old name; after, the Oculus name, a running one from its next message.
- Clearing the name of a running session: before, Claude kept the old name; after, Claude takes the automatic title as its name.
- History, Undo of a rename after another name was given in Claude: before, undone; after, refused, since the name has moved on.
- Status, Claude Code hooks: before, a block of two hooks; after, three.
- Processes, an ended process: before, `<defunct>`; after, "Ended, waiting for claude (PID 97800) to collect its result", muted.
- Processes, a command: before, the whole line with its folder and wrapping; after, what runs, on one line, cut at its end, for programs in a folder with a space too.
- Processes, a press on a row: before, nothing in a wide pane; after, the whole command under it, and first in the details of a narrow one.
- Processes, sorted by Command: before, by the whole line; after, by the words shown.

## What was found

The findings of the review over round 1 are closed as `agents/reviews/O236-refuter.md` "Closed after round 1" lists them. Of 539 processes running at the landing, none keeps its folder in the words drawn.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree (602.1 s): prettier, the ASCII gate, svelte-kit sync, eslint, the stand-ins and svelte-check (0 errors, 0 warnings) passed; the checks run 183 passed with one red, `tests/checks/source/comment-width.test.ts` on four comment lines, rewrapped after it; the unit run 2324 passed and the slow run 1286 passed, with eleven files red on the time limits of 5, 10 and 20 s alone while O237's builder ran its own tests.
Rerun after the rewrap with `--testTimeout 180000 --hookTimeout 180000`: the files red on time, 6 files, 185 passed, and with `--tagsFilter slow` 5 files, 114 passed; `comment-width.test.ts` with `size.test.ts` 2 files, 12 passed; prettier clean. The gate was not repeated whole after the rewrap, which changed comments alone.
Unused exports 323, as at the base. The name cases of the builder, pointed at the gate worktree: 175 ok, 0 not. Main's staged tree was made from the gate's staged change, 56 paths in both.

## The look

On the real hub: the build run from the gate worktree over the real workspace on port 8795, its page state apart from Axel's; his app was not touched. Seen in Processes, narrow and wide: the groups' names, each command on one line and cut at its end, the ended rows muted with the parent's name and PID, Claude's shell processes and git's shown short, a row opened by the pointer and by Enter and closed again, the opened command over several lines across every column with the table's width unchanged, the narrow row's details with Command first. Seen in Sessions, Details and the Processes headings: this plan's own session renamed to Oculus, undone in History (the name before it back in each place), and renamed again; the ended session Linfoot in Details. The Status page's hooks part with its three hooks and its words. The new hook asked by hand: the waiting name for the renamed session, `{}` for another one, and the request's text not in the log.

## Agents

Builder accd01968bafbe21d (claude-opus-5-6): 577174 tokens, 652 tool uses, 119.1 minutes, of which round 1 took 243747 tokens, 235 tool uses, 37.9 minutes. Brief check ad9e6dac8a042080a (claude-opus-5-6): 310076 tokens, 58 tool uses, 7.1 minutes. Reviewer a344762e0c4cf892f (claude-opus-5-6): 286827 tokens, 37 tool uses, 8.9 minutes; over round 1 afaa0472ecee786f3 (claude-opus-5-6): 275575 tokens, 43 tool uses, 11.4 minutes. The builder's first report did not pass its bar: one repair round.

## Next

O238's landing, then O237's review once its builder reports.
