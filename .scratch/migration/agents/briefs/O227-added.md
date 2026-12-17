# O227, an item added while it is built (Axel's ruling on open item 929)

Axel ruled that the work of open item 927 is part of O227 rather than a step of its own. It is item 6 of the brief, built with items 1 to 5, under every rule of the brief (no new test unless a guarded entry calls for one, the cases first run on the unchanged tree, the verify list, the report).

## Item 6. Update tasks in their own group of the Sessions list

- What is on the tree: an update task starts an ordinary interactive Claude session in the root of its hub, its first message the catalog's sentence naming the task's file `.oculus/tasks/<task>.md` (`src/lib/server/machine/runs/schedules/task.ts:1-20`, `TASKS_FOLDER` and `taskFile` at `:92-97`); the Sessions list lists every session from its transcript, so the task's session stays listed among the others after its tab closes. The list's groups and folds are `src/lib/views/sessions/session-list/session-list.ts` (`listRows`, the fold keys `list` and `terminals` and a workspace's path, `:1-60`).
- Before: an update task's session is a row among the other sessions, named by its first message. After: it is a row of a folded group "Update tasks" of the Sessions list, after the sessions and before Terminals, each row named by its task (the task's label as the update tray names it), the group drawn only while it holds a row, its fold kept in the pane's state under a key of its own, as the other groups' are.
- A session is an update task's when its first message is the sentence the server starts a task with, naming a file under `.oculus/tasks/`; the sentence is read from the one place the server takes it, never matched by a second copy of its words. A session whose first message only mentions such a file in other words is not one.
- Its row keeps everything a session row has (Resume, the menu, the hover words); the badge and the waiting count count it as they count any session.
- Every visible word through `t()`; ASCII; no history in a comment; the head comments of the files changed made true.

## Cases

- C22. A session started by the update tray for the task `news` of the research hub: it stands under "Update tasks", named by the task's label, and not among the other sessions.
- C23. A session whose first message is a prompt that mentions `.oculus/tasks/news.md` in other words: it stands among the other sessions.
- C24. No update task session: no "Update tasks" group is drawn.
- C25. The group folded, then the list drawn again: it stays folded.

## Paths this item writes

- `src/lib/views/sessions/session-list/session-list.ts`, `SessionList.svelte`, `SessionWorkspace.svelte`, and the state that tells a session's kind where the list reads it (`src/lib/state/sessions/`), named in the report
- `src/lib/server/machine/runs/schedules/task.ts` only if the sentence must be exported to be read in one place
- the catalog file of the Sessions list under `config/text/views/sessions/`
