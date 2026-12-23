# O239 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O239, usage sessions out of Claude's list, two guards, and connecting an account remotely. Next: no step is queued.

## Open items

- 1008 (2026-12-23, O239's look; the code is main's own, from before O239). In a workspace without a hub the usage figures are never renewed: the usage check starts Claude in the home folder (`primaryDir ?? homedir()`, `src/lib/server/root/context.ts:447`), where Claude asks "Trust this folder?" and says "This is your home folder, so Yes lasts for this session only", so the account reads "down". Which folder does the check use when no hub is open?
  (a) The first folder of the open workspace the account already trusts, read from the account file the usage figures come from; with none, the account says "Claude asks a question" and a press opens Claude's screen, as a Remote Control row does. Pro: works with no press wherever the reader already uses Claude, and with one press elsewhere. Con: the list of trusted folders is not documented by Claude, so a change of it leads to the question.
  (b) One folder of Oculus's own, which the reader trusts once per account by the same press. Pro: the same in every workspace, and nothing undocumented is read. Con: every reader answers a question for each account before the first figures. The lazy option.
  Recommendation: (a), since the figures then come without a question for a reader who uses Claude in the workspace's folders.

## The check of Steps 1

The runner lists no agent of O239: the builder, the brief check and the two reviewers are finished.

## Not done

- `~/Applications/oculus.app` is not replaced; that waits for Axel's word.

## What landed

O239 from base 437d455f3 with the fixes at landing, 68 paths (`git diff --cached --name-only --no-renames`). Built: a usage session runs with Remote Control off; the entries G183 and G184 with their tests; in the Usage view a Remote Control section under each Claude account, with Add folder, each folder's state and Disconnect; a connected folder served whichever workspace is open and while Oculus is closed, and again when Oculus opens; a heading of its own for an account the open workspace does not have; a float's own window kept open when its change cannot be saved.

## Fixes at landing

1. The wait for the lock of the folders' record pauses at every turn and reads a lock file it cannot open as one that names no process, so an unreadable lock no longer stops the server (`takeLock`, `holderOf` in `src/lib/server/core/json.ts`; review of round 1, Behaviour 1).
2. A holder of that lock renews it every second and a lock not renewed for a minute, by the waiter's own looks, is taken over; the machine's name is read once per process (`renewLock` in `json.ts`, `withRecord` in `src/lib/server/machine/usage/remote/record.ts`, `LOCK_WAITS` in `keeper.ts`; review of round 1, Behaviour 2).
3. The read of a remote server's history ends at tmux's timeout of 5 s (`boundHistory` in `src/lib/server/machine/pty/tmux.ts`, `remote/sessions.ts`; review of round 1, Behaviour 3).
4. The comments of `keeper.ts`, `json.ts` and `src/lib/views/system/machine/usage/Usage.svelte` say what the code does (review of round 1, Standards 1 and 2).

## Before and after

- Claude's list of sessions on the phone and on claude.ai: before, the sessions Oculus starts to read the usage can appear there; after, a new one does not.
- Usage view, under each Claude account, below Account and above Live sessions: before, nothing; after, a foldable section "Remote Control" with the number of its folders, with no number while there is none.
- Its heading: before, nothing; after, a button "Add folder" with a menu of the workspace's folders not yet added, then "Other folder...", which opens the system's folder panel.
- A row: before, nothing; after, a coloured dot, the folder's name with its whole path on hover, and at the right "connected, 2 sessions" (green), "connecting" (amber), "Claude asks a question" (amber) or "not connected: <why>" (red), and under the pointer or focus "Disconnect".
- `<why>`: after, "Claude Code needs a login", "the folder is not there", "Claude Code did not start", "Claude Code is not running", or the last line Claude printed.
- A press on "Claude asks a question": before, nothing; after, Claude's own screen opens in a terminal tab with the keyboard in it.
- Disconnect with sessions running: after, "Disconnect hub? This ends 1 running session." with Cancel and Confirm; with none running it disconnects at once.
- A refused Disconnect: after, the row says "not disconnected: <why>". A refused Add: after, a line directly under the section's heading, above the rows, says "Folder not added: <why>".
- A Codex account: unchanged.
- A float's own window whose change the server refuses to save: before, the window closes and the change is gone; after, it stays open, draws the float as it is stored, and the notice says why.
- Help, Usage and Terminal sections: after, the lines of item 9.
- Usage view, below the workspace's accounts and above "Last seven days", in a workspace without an account that has connected folders: before, nothing of that account; after, a foldable heading with the account's name, as the other accounts' headings but with no dot, plan or Refresh, and under it the section "Remote Control" with its folders, their state and Disconnect, and no Add folder. It goes with its last folder.
- Usage view in a workspace with no account: before, "No usage accounts are configured." whatever is connected; after, that text only while no folder is connected, and otherwise the headings above in its place.
- Help, Usage: before, "A folder stays connected until you press Disconnect, also while Oculus is closed."; after, "A folder stays connected until you press Disconnect, whichever workspace is open and also while Oculus is closed.", and a new line on where the folders of an account the open workspace does not have stand.

## What was found

Open item 1008, above.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree with the fixes in: `test:quick: 364.6 s; every command passed`, svelte-check 0 errors and 0 warnings, exit 0. The lock was run through a lock of another machine name, of a process id in use by another program, of this process's own id, one that cannot be read, a link to nothing, a folder in its place, a holder that runs longer than the age, and a process with no file handle left: each is taken over or, for the folder, refused with a reason, the server's timer going on throughout, and the running holder is not overtaken. `npm run build` exit 0. Unused exports 322 (322 before). Main's staged tree was made from the gate's staged change, 68 paths, both `git write-tree` bb0edb667.

## The look

On the real hub: the build run from the gate worktree over the real workspace on port 8795, its page state and its list of folders apart from Axel's; his app was not touched. Used and seen: the section under gmail, backup and uhasselt, none under codex; Add folder with its list, a folder already added left out; oculus for backup, which that account does not trust, "Claude asks a question", its press opening Claude's screen, left unanswered; oculus for gmail "connecting", then "connected, 0 sessions"; research-hub for uhasselt "not connected: Claude Code needs a login", whole on the hover where the row cuts it; the server ended by hand, its pane kept by tmux, the row "not connected", and Refresh connecting it again; Disconnect with and without running sessions, its question, Cancel and Confirm; the look's server closed, the folders still served; opened again with two folders listed and none running, both connected; a workspace without a hub in the light theme and a narrow pane, with headings for backup and uhasselt that go with their last folder; a float's own window whose save was refused, still open with the notice, then closed once the save went through. A real usage session of both accounts was started with `--settings {"remoteControlAtStartup":false}`, and Claude's own record of backup's names no link to Remote Control while the figures renewed. The remote server is in neither Live sessions nor Claude's own list of sessions. The two running sessions of the Disconnect question were made by the look's own server changing the count it sent to that page. "Other folder..." was not pressed, since it opens the macOS folder panel on Axel's screen; it asks for the folder through `pickOne`, as every other place that picks a folder does.

## Agents

Builder a23b75182e372ef96 (claude-opus-5-6): 582496 tokens, 677 tool uses, 86 min 43 s, of which round 1 354072 tokens, 228 tool uses, 34 min 25 s. Brief check a0f6b56ab3b01e626 (claude-opus-5-6): 281911 tokens, 53 tool uses, 7 min 40 s. Reviewer a9249ea9373eff964 (claude-opus-5-6): 355844 tokens, 57 tool uses, 8 min 26 s. Reviewer over round 1 a2187b40635fd5fa6 (claude-opus-5-6): 303020 tokens, 50 tool uses, 13 min 48 s. The builder's first report did not pass its bar; one repair round; 4 fixes at landing.

## Next

No step is queued.
