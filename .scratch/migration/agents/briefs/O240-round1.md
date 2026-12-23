# O240, repair round 1

The rules of `agents/spec.md` and of `agents/briefs/O240.md` hold. The review is `agents/reviews/O240-refuter.md`; its findings are named here by heading and number. Every item is built in this round, or handed back with the run that proves it cannot be built as written.

Three sentences of the brief are replaced:

- Decision 7 ("Two servers show one question between them; the one that closes ends it.") now says: each Oculus server has a usage session of its own per account, and only that server types into it and ends it.
- Item 5, "The session's id": "the same at every check of an account, made from the account's folder" now says: the same at every check of an account by one server, made from the account's folder and the server's process id. The bullet "Two servers on one tmux, and a rebuild" is replaced by item 1 below, and case C12b by the cases below.
- Item 2, "When a question and a prompt are both on the screen, the later one counts." now ends: a question under a prompt counts below a rule line of its own, as every question Claude was captured asking stands. A reader's status line under the prompt may hold the same mark, and a check that took it for a question would hold the account there with no end.

## What to build

1. **A usage session belongs to the server that started it** (Spec 1 and 2, Proof 1 and 2, Behaviour 1). Two servers that share one session cannot tell who types, who ends it, or why it is gone; with a session each, every one of those has one answer.
   - The id follows from the account's folder and the server's process id (`process.pid`), so two servers never hold the same id for one account. It is still one `isOwnTerminal` takes, and never that of a Remote Control folder or of another account.
   - The mark also holds the process id of the server that started the session. A mark without it is no mark of a usage session.
   - Before a check starts its session, the usage sessions no server needs any more are ended: every marked session, of whatever account, whose server no longer runs (`processRuns`, `core/json.ts`), and one of this check's own id with this account's mark. A marked session of another server that runs is never ended, typed into, looked at or taken over. A session of the check's id without the mark is left alone and the account is `down`, as now. A list that fails ends nothing.
   - Nothing is taken over any more: the check always starts its own session. `asksHere`, and every branch, parameter and sentence that serves only the taking over or a second server's look at the same session, go.
   - A session that is gone while its question stands was ended by Claude itself: `question_refused`, as item 3 of the brief says.
   - What item 3 of the brief says of the folder holds per server: a folder the reader comes to trust through one server's question is seen as trusted by the other at its next look, whose own question is then ended and whose check starts anew. A question whose answer Claude does not record as trust, the home folder's among them, stays with each server until it is answered there.
   - A rebuild in one server stays as it is: the refresher that follows starts its sessions only after the end of those of the one before.
   - The list, the panes and the Processes read treat the usage sessions of every server alike, by the mark.
   - The head comments of `refresh.ts` and `session.ts`, the comments of `usage-mark.ts`, `pollers.ts` and any other text that says two servers share a session, or that the id follows from the account alone, say what is then true.
2. **The settings say what the sessions are** (Standards 1). `config/options/behavior.yml`, the help of `usage_refresh_min` and of `usage_refresh_model`, and the comment over `usage_refresh_min` in `config/defaults/behavior.yml`: the word "hidden" goes, since the Usage view opens such a session, and each sentence stays whole. Any other text of the tree that calls a usage session hidden follows.

Spec 3 is closed by the replaced sentence of item 2 above and asks for no change of code.

## Cases

As the brief's, with a stand-in for tmux that holds the sessions of both servers, a clock of its own and a stand-in for the process ids that run. Run first on the worktree as it stands, then after the change.

- R1. Server 1 shows its question; server 2 starts for the same account and folder, and its first look at the screen fails: server 1's session is neither ended nor typed into, and server 1 stays `asking`. Server 2's own check ends `down` as any failed start does, and touches no session but its own.
- R2. Two servers with workspaces A and B, both asking: two sessions, two ids. A yes to B's: server 2 types `/usage` once into its own and is `running`; server 1 still asks about A and nothing was typed there.
- R3. A comes to be trusted while both ask about A: a yes in server 1's session makes server 1 `running`; server 2 at its next look ends its own question, starts anew and is `running`. Neither is ever `down`.
- R4. A question about an MCP server, and one in the home folder, asked by both: a yes to server 1's makes it `running`; server 2 stays `asking`, never `down`.
- R5. Server 1 closes while both ask: its session alone is ended; server 2 stays `asking`.
- R6. Sessions left by servers that no longer run, one of this account, one of another account and one of an account the settings do not hold: all ended at the next check of any account. One of a server that runs: left. A list that fails: none ended.
- R7. A session of the check's id with this account's mark: ended, then the check's own started. One of that id without the mark: left alone, `down`, `start_failed`.
- R8. A rebuild while a question stands: one kill, then the second refresher's start under the same id, and nothing published by the first.
- R9. Server 1 in the middle of reading the figures while server 2 starts: both end `running`, each with one `/usage` in its own session.
- C2, C3b, C7 to C14, C16, C18, C19 and C20 of the brief, again.

## Paths

The files of the brief's list and of the report's, and `config/options/behavior.yml` and `config/defaults/behavior.yml`. Another file that is needed is changed and named with its item. `config/local.yml` is never opened, printed or searched.

## Verify before you report

The nine checks of `agents/briefs/O240.md`, once, after the last change, in the same form and limits. The unused exports stay 322.

## Report

Rewrite `agents/reviews/O240-report.md` so that it is the report of the step as it now is, with a section "Repair round 1": both items with what was built and its proof, the cases' first run and their run after the change. Every statement about two servers sharing a session goes. Keep the shape and the rules of the brief's "Report".
