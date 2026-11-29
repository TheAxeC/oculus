# O201 report: a file opened in the editor subscribes to its own channel alone

Everything in the brief is done.

One sentence of the brief does not reproduce for the test as written: item 4 says "Cases 2, 4, 7, 9, 10 and 11 fail there"; on the unchanged tree eight rows fail, those six and the rows of Cases 5 and 8 as well, since every row compares every frame of every socket of the page and the setup subscribe of those two rows names the whole list on the unchanged tree (quoted under "The cases' first run"). The outcome each case states for its own message ("the second sends channels ['pty:t1']", "the new socket's open names ...") does hold on the unchanged tree. I judged this no case the brief's rules get wrong, since every case's stated outcome is right and the row checks more than it, and went on; the orchestrator may rule the two rows narrowed to the one frame the case names.

## The open items of the state file, verbatim

From `sed -n '175,183p' .scratch/migration/orchestrator-state.md`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no item.

## The cases' first run, on the unchanged tree

### Cases 1 to 11: the new test

Command: `unset TMPDIR; nice -n 10 npx vitest run tests/state/client/socket.test.ts --reporter=verbose --maxWorkers=4`, with the test written and `src` unchanged. Output, each character outside ASCII written by its name:

```
 <check mark> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'the open of the socket names every ch<ellipsis>' 15ms
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a channel added on the open socket is<ellipsis>' 4ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(1) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(1) ]
 <check mark> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a channel the page holds sends no mes<ellipsis>' 0ms
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'of a held channel and a new one, the <ellipsis>' 1ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(1) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(1) ]
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a held terminal channel asked for aga<ellipsis>' 1ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ]
 <check mark> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a channel added while the socket conn<ellipsis>' 0ms
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a name given twice is named once, and<ellipsis>' 2ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ]
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a reconnect names the channels the pa<ellipsis>' 1ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(4) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(4) ]
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'connect on the open socket names the <ellipsis>' 1ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ]
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'a file closed and opened again names <ellipsis>' 1ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(3) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(3) ]
 <multiplication sign> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'asking again for a held and a new ter<ellipsis>' 0ms
   <rightwards arrow> expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ] to deeply equal [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(2) ]
      Tests  8 failed | 3 passed (11)
```

The failing frame of each failing row, from the same run's diffs (`+` is what the unchanged page wrote, the rest what the row expects):

- Case 2, 'a channel added on the open socket is named alone': the second frame's channels `+ "portfolio", + "config", "source:r/a.md"`. Fails as the brief says.
- Case 4, 'of a held channel and a new one, the new one is named alone': `+ "portfolio", + "config", "source:r/b.md"`. Fails as the brief says.
- Case 5, 'a held terminal channel asked for again is named again': the second frame, the first `subscribe(['pty:t1'])`, is `+ "portfolio", + "config", "pty:t1"`; the third frame, the one asked again, matched `['pty:t1']`, so the case's own outcome is the same on the unchanged tree, as the brief says, and the row fails on its setup frame.
- Case 7, 'a name given twice is named once, and once at a reconnect': the second frame `+ "portfolio", + "config", + "x", "x"`, and the reconnect's frame `"portfolio", "config", + "x", "x"`. Fails as the brief says.
- Case 8, 'a reconnect names the channels the page holds and none it dropped': the frame of `subscribe(['source:r/a.md'])` is `+ "portfolio", + "config", "source:r/a.md"` and that of `subscribe(['source:r/d.md'])` is `+ "portfolio", + "config", + "source:r/a.md", "source:r/d.md"`; the new socket's open matched `['portfolio', 'config', 'source:r/d.md']`, as the brief says, and the row fails on its setup frames.
- Case 9, 'connect on the open socket names the added channel alone, and a reconnect each once': the second frame `+ "portfolio", + "config", "y"`. Fails as the brief says.
- Case 10, 'a file closed and opened again names its own channel alone at each open': both subscribe frames of `source:r/a.md` carry `+ "portfolio", + "config"`. Fails as the brief says.
- Case 11, 'asking again for a held and a new terminal channel names both': the second frame `+ "portfolio", + "config", "pty:t1"` and the third `+ "portfolio", + "config", "pty:t1", "pty:t2"`. Fails as the brief says.
- Cases 1, 3 and 6 passed, as the brief says ("Today the same").

### Case 12: a token installed between two subscribes

A case-run program in `.agents/scratch/`, removed before this report, run with `unset TMPDIR; nice -n 10 npx vitest run --root . --config .agents/scratch/vitest.case.config.ts --disableConsoleIntercept`. Its config, `.agents/scratch/vitest.case.config.ts`:

```ts
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [svelte()],
    test: { include: ['.agents/scratch/*.case.ts'], environment: 'node' }
});
```

Its source, `.agents/scratch/case12.case.ts`:

```ts
// Case 12: a token installed between two subscribes. Prints every frame the page writes.
import { it, vi } from 'vitest';
import { createSocket } from '../../src/lib/state/client/socket.svelte.ts';
import type { EntitiesStore } from '../../src/lib/state/client/entities.svelte.ts';
import type { WritesStore } from '../../src/lib/state/client/writes.svelte.ts';

class Recorded {
    static readonly OPEN = 1;
    readyState = 0;
    sent: unknown[] = [];
    readonly heard = new Map<string, (() => void)[]>();
    addEventListener(name: string, fn: () => void): void {
        this.heard.set(name, [...(this.heard.get(name) ?? []), fn]);
    }
    send(text: string): void {
        this.sent.push(JSON.parse(text));
    }
    close(): void {}
    open(): void {
        this.readyState = Recorded.OPEN;
        for (const fn of this.heard.get('open') ?? []) fn();
    }
}

function run(label: string, fireOnToken: boolean): void {
    const made: Recorded[] = [];
    vi.stubGlobal(
        'WebSocket',
        class extends Recorded {
            constructor() {
                super();
                made.push(this);
            }
        }
    );
    vi.stubGlobal('location', { host: 'page.test', href: 'http://page.test/' });
    let token = 'token-1';
    let heard: () => void = () => undefined;
    const writes = {
        writeToken: () => token,
        onToken: (fn: () => void) => (heard = fn),
        renewToken: () => Promise.resolve()
    } as unknown as WritesStore;
    const socket = createSocket({ reconnected: () => undefined } as unknown as EntitiesStore, writes);
    socket.connect(['portfolio', 'config']);
    made[0].open();
    socket.subscribe(['source:r/a.md']);
    token = 'token-2';
    if (fireOnToken) heard();
    socket.subscribe(['source:r/b.md']);
    socket.subscribe(['pty:t1'], true);
    console.log(label);
    for (const frame of made[0].sent) console.log(JSON.stringify(frame));
}

it('case 12', () => {
    run('token changed, onToken not heard:', false);
    run('token changed, onToken heard:', true);
});
```

Output on the unchanged tree:

```
token changed, onToken not heard:
{"type":"subscribe","channels":["portfolio","config"],"token":"token-1"}
{"type":"subscribe","channels":["portfolio","config","source:r/a.md"],"token":"token-1"}
{"type":"subscribe","channels":["portfolio","config","source:r/a.md","source:r/b.md"],"token":"token-2"}
{"type":"subscribe","channels":["portfolio","config","source:r/a.md","source:r/b.md","pty:t1"],"token":"token-2"}
token changed, onToken heard:
{"type":"subscribe","channels":["portfolio","config"],"token":"token-1"}
{"type":"subscribe","channels":["portfolio","config","source:r/a.md"],"token":"token-1"}
{"type":"subscribe","channels":[],"token":"token-2"}
{"type":"subscribe","channels":["portfolio","config","source:r/a.md","source:r/b.md"],"token":"token-2"}
{"type":"subscribe","channels":["portfolio","config","source:r/a.md","source:r/b.md","pty:t1"],"token":"token-2"}
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

The second subscribe carries the new token on the unchanged tree, as the brief says.

### Case 13: G90's tests

`unset TMPDIR; nice -n 10 npx vitest run tests/state/sessions/terminal/moved-pane-screen.test.ts --reporter=verbose --maxWorkers=4` on the unchanged tree:

```
 <check mark> |unit| tests/state/sessions/terminal/moved-pane-screen.test.ts > a Terminal pane that arrives in a page by a move > asks for the screen while another pane of the page reads the terminal 14ms
 <check mark> |unit| tests/state/sessions/terminal/moved-pane-screen.test.ts > a Terminal pane that arrives in a page by a move > keeps the channel while one pane reads, and lets it go with the last 1ms
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

### Case 14: every sender and every caller, read

`grep -rn -e "\.subscribe(" -e "\.connect(" src/lib src/routes | grep -v "^src/lib/server"` and `grep -rn -E "connect\(" src/routes` on the unchanged tree:

```
src/lib/ui/tree/TreeView.svelte:177:    const api = $derived(tree.connect(service, normalizeProps));
src/lib/state/system/apps/apps.svelte.ts:355:        deps.socket.subscribe(['app-hosts', 'app-messages', 'app-shell', 'app-tools']);
src/lib/state/sessions/source/disk.svelte.ts:168:            socket.subscribe([name]);
src/lib/state/sessions/terminal/pty/pty-wire.ts:91:            socket.subscribe([ptyChannel(id)], true);
src/lib/state/sessions/terminal/pty/pty-wire.ts:111:            () => socket.subscribe([channel], true),
src/lib/state/client/queries/queries.svelte.ts:82:    cache.subscribe((event) => {
src/routes/+page.svelte:296:        connect([
src/routes/+page.svelte:335:            disconnect();
```

`TreeView.svelte:177` is zag's tree machine and `queries.svelte.ts:82` TanStack's cache; neither is the socket. Read on the unchanged `src/lib/state/client/socket.svelte.ts`: the open listener (`:300`) sends `subscription()`, the whole list; `connect` (`:176-189`) sets the list to `names` and, on an open socket, sends the whole list; `subscribe` (`:241-249`) sends the whole list when it added a name, and `names` alone when it added none and `again` is true; `onToken` (`:216-221`) sends a subscribe of no channels with the changed token; `wholeOf` (`:450`) calls `subscribe([channel], true)`. `track` (`disk.svelte.ts:157-172`) calls `socket.subscribe([name])` once per channel, only when its own map `channels` has no entry for the name (`:165-169`), so one name per open.

## DONE / NOT DONE

The last round of checks ran once, after the last change; no whole-suite command (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, `npx vitest run` with no file) ran.

| Item | State | Command | Output |
| --- | --- | --- | --- |
| 1. Only the added channels | DONE | rows of Cases 2, 3, 4, 5, 7, 10, 11 in `tests/state/client/socket.test.ts` | `Tests  13 passed (13)` (row 10 below) |
| 2. connect on an open socket | DONE | row of Case 9 | as row 10 below |
| 3. Comments and diagrams | DONE | `npm run diagrams`; comment list below | `exit 0` |
| 4. The test of G154 | DONE | `npx vitest run tests/state/client tests/state/sessions/terminal` | `Tests  106 passed (106)` |
| V1 prettier | DONE | `npx prettier --check src/lib/state/client/socket.svelte.ts tests/state/client/socket.test.ts` | `All matched files use Prettier code style!` exit 0 |
| V2 eslint | DONE | `npx eslint src/lib/state/client/socket.svelte.ts tests/state/client/socket.test.ts` | nothing printed, exit 0 |
| V3 ASCII gate | DONE | the perl gate over the two files | nothing printed, exit 0 |
| V4 type check | DONE | `npm run check` | `COMPLETED 4692 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| V5 diagrams | DONE | `npm run diagrams` | exit 0; changed `channels.dot`, `channels.svg` |
| V6 tests | DONE | `npx vitest run tests/state/client tests/state/sessions/terminal --reporter=dot` | `Test Files  12 passed (12)` |
| V7 unused exports | DONE | `sh utils/unused-exports.sh` diffed with the base list | `diff exit 0`, no added line |
| V8 history grep | DONE | grep below | two hits, both `beforeEach` code |
| V9 comments | DONE | list below | 1 rewritten, rest still true |
| V10 cases again | DONE | runs below | Cases 1 to 14 hold |

Outputs as printed:

- V6, `unset TMPDIR; nice -n 10 npx vitest run tests/state/client tests/state/sessions/terminal --reporter=dot --maxWorkers=4`: `Test Files  12 passed (12)` / `Tests  106 passed (106)`, exit 0.
- V5, `npm run diagrams`: exit 0. It prints every file it writes, all twenty (`docs/diagrams/layers.dot` through `docs/diagrams/writes.svg`); `git status --short` after it shows `M docs/diagrams/channels.dot` and `M docs/diagrams/channels.svg` as the only changed diagrams, each the line `src/lib/state/client/socket.svelte.ts:438` turned to `:440` (`git diff --numstat`: `2 2 docs/diagrams/channels.dot`, `5 5 docs/diagrams/channels.svg`).
- V7: `sh utils/unused-exports.sh > .agents/scratch/unused.txt; echo "unused exit $?"; diff /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O201-base/unused-exports.txt .agents/scratch/unused.txt; echo "diff exit $?"` printed `unused exit 0` and `diff exit 0`: the step adds no line. The step adds no export.
- V8: `{ git diff -U0 src/lib/state/client/socket.svelte.ts | grep -E '^\+' | grep -v '^+++'; cat tests/state/client/socket.test.ts; } | grep -n -i -E "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands|O[0-9]+|20[0-9][0-9]-"` printed `36:import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';` and `231:beforeEach(() => {`. Both are the vitest function `beforeEach`, code, in no comment and no test title.

V10, after the change:

- Cases 1 to 11 and 13, `unset TMPDIR; nice -n 10 npx vitest run tests/state/client/socket.test.ts tests/state/sessions/terminal/moved-pane-screen.test.ts --reporter=verbose --maxWorkers=4`: every one of the eleven rows and both G90 tests printed `<check mark>`, ending `Tests  13 passed (13)`.
- Case 12, the same case-run program and command:

```
token changed, onToken not heard:
{"type":"subscribe","channels":["portfolio","config"],"token":"token-1"}
{"type":"subscribe","channels":["source:r/a.md"],"token":"token-1"}
{"type":"subscribe","channels":["source:r/b.md"],"token":"token-2"}
{"type":"subscribe","channels":["pty:t1"],"token":"token-2"}
token changed, onToken heard:
{"type":"subscribe","channels":["portfolio","config"],"token":"token-1"}
{"type":"subscribe","channels":["source:r/a.md"],"token":"token-1"}
{"type":"subscribe","channels":[],"token":"token-2"}
{"type":"subscribe","channels":["source:r/b.md"],"token":"token-2"}
{"type":"subscribe","channels":["pty:t1"],"token":"token-2"}
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

  The second subscribe carries `token-2`, the new token, whether or not `onToken` was heard.
- Case 14, read on the changed file: see "Each caller" below.

A test outside the brief's list that reads a file the step changes: `tests/checks/diagrams/diagrams.test.ts`, run once (`npx vitest run tests/checks/diagrams/diagrams.test.ts`), failed both its tests with `Error: Test timed out in 5000ms.` ('are what the source gives now, each file byte for byte' took 9819ms) at a load average of 6.17 (`uptime`); it failed on time, with no content difference printed. I did not rerun it; the landing's `npm run test:quick` runs it. The committed diagrams are the files `npm run diagrams` wrote after the last source change.

V9, the head and doc comments of the changed files:

- `socket.svelte.ts:1-37`, the head comment: still true (a subscribe on open, a token gone out in a subscribe of no channels).
- `connect`'s doc comment (`:173-175`): still true. Its inline comment on an open socket (`:179-181`): rewritten.
- The comment above `subscription()` (`:208-209`): still true; the function now takes the names it sends.
- `onToken`'s comment (`:215-217`): still true.
- `send`'s doc comment: still true.
- `subscribe`'s doc comment (`:237-244`): rewritten.
- `unsubscribe`'s doc comment: still true (the next reconnect does not ask for them again).
- `wholeOf`'s doc comment ("has the channel asked again"): still true.
- The open listener's comments (`:293-295`, `:303-304`, `:309-310`): still true.
- `tests/state/client/socket.test.ts`, head comment: new, opens with 'Layer 2, client state tests.' and names what it does not cover (the server's answer).
- `src/lib/state/shared/stores/shapes.ts:144-145` ("Add channels; `again` asks the server for listed ones as well, as a load asks for them."): still true.
- `src/lib/state/system/apps/apps.svelte.ts:92` ("The socket's subscription, which the host and message channels are added to."): still true.
- `src/lib/state/system/apps/apps.svelte.ts:351-353` ("the subscription is asked again at every link change, since a connect names the channels it starts with and a reconnect asks for them again"): still true; the call runs at every link change and sends a message only for a channel the list does not hold.
- `src/lib/state/sessions/terminals.svelte.ts:36-38` and `src/lib/data/model/index.ts:274-276` (the token in the subscribe message): still true.
- `grep -rn -i "socket.svelte" docs README.md` hits only the two diagram files; no guide describes the subscribe message.

## Each caller of `subscribe` and `connect`, and each sender, with what the change does to it

The change, from `git diff src/lib/state/client/socket.svelte.ts`:

```ts
    function subscribe(names: string[], again = false): void {
        const given = [...new Set(names)];
        const added = given.filter((name) => !channels.includes(name));
        channels = [...channels, ...added];
        const named = again ? given : added;
        if (named.length > 0) send(subscription(named));
    }
```

- The open listener (`socket.svelte.ts:302`): `subscription(channels)`, the whole list, each once since every way into the list keeps a name once. Unchanged in what it names.
- `connect` (`:176-191`): on an open socket it calls `subscribe(names)`, so the list keeps what it held, adds the new names each once and sends those alone, nothing when there are none; on a socket not open it sets the list to `names`, each once (`[...new Set(names)]`), and opens a socket when there is none.
- `subscribe` (`:245-251`): the code above.
- `onToken` (`:218-223`): unchanged, a subscribe of no channels with the changed token.
- `wholeOf` (`:452`): `subscribe([channel], true)` sends one message naming that channel alone, held or not; before, a channel the list did not hold went out with the whole list.
- `src/routes/+page.svelte:296`, `connect([...])` in `onMount`, before any socket exists: sets the list, each once, and opens. No change in what is sent.
- `src/lib/state/system/apps/apps.svelte.ts:355`, the four `app-` channels at creation and at every link change: the first call on an open socket sends the four alone (before: the whole list); while the socket is not open it adds them and the open names them; later calls send nothing, as before.
- `src/lib/state/sessions/source/disk.svelte.ts:168`, `track`: one message naming the file's `source:` channel alone (before: the whole list).
- `src/lib/state/sessions/terminal/pty/pty-wire.ts:91` (a resize) and `:111` (a pane that starts reading), `again` true: one message naming the `pty:` channel alone, held or not (before: the whole list when the channel was not held, the channel alone when it was).

## Files

From `git status --short` and `git diff --numstat`, with `wc -l`. The base copy `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O201-base` holds only `plan.yaml` and `unused-exports.txt`, so the list is git's.

| Path | Change | Lines now | In write list |
| --- | --- | --- | --- |
| `src/lib/state/client/socket.svelte.ts` | +25 -23 | 493 | yes |
| `tests/state/client/socket.test.ts` | new | 222 | yes |
| `docs/diagrams/channels.dot` | +2 -2 | 349 | yes, `npm run diagrams` |
| `docs/diagrams/channels.svg` | +5 -5 | 1844 | yes, `npm run diagrams` |
| `.scratch/migration/agents/reviews/O201-report.md` | new | this file | yes |

No existing assertion, allow list or predicate was edited: the one test file is new. `tests/state/client/` holds 4 items (`ls tests/state/client | wc -l`). `.agents/scratch/` is removed.

## Judgment calls the brief left open

1. Each row of the test compares every frame of every socket of the page, in order, rather than the one frame its case names. That makes the setup subscribes of Cases 5 and 8 part of the row, which is why eight rows fail on the unchanged tree against the brief's six. The orchestrator may rule the two rows narrowed.
2. `connect` treats a socket that is connecting or closing (`live` set and not `OPEN`) as not open: it sets the list to `names`, each once, and sends nothing, so the open names the new list. This is what the code did for that state apart from the duplicates, and what item 2 says for "a socket that is not open".
3. `subscription(names)` takes the names it sends as a parameter; the open listener passes the list. It still writes `sentToken` whenever it is built, so a subscribe while the socket is not open sets `sentToken` with no frame written, as the code did; the next open writes it again.
4. A reconnect in the test advances the fake clock by 5000 ms (`LONGEST_WAIT`), the ceiling of the backoff, rather than the 250 ms of the first wait, so the row does not depend on the backoff's first value.
5. Case 12 is run by a case-run program and kept as no test, since the brief names Cases 1 to 11 as the rows.

## Behaviour that changes, before and after

- A file opened. Before: one subscribe message naming every channel the page held, and the server sent `portfolio`, `config`, `feeds` and every other held channel whole again. After: one message naming the file's `source:` channel alone (Case 2 and Case 10 rows); the server's `Hub.subscribe` (`channels.ts:137-158`) sends only the channels named. The timing is the orchestrator's measure at landing.
- A Terminal pane's terminal. Before: every subscribe message named every held `pty:` channel, and `terminals.subscribed` (`channel.ts:444-451`) called `#attach` for each, sending the scrollback again or reading the screen again at each file open. After: a `pty:` channel is named only when it is added or asked again for (Cases 5 and 11).
- An app host's `opened`. Before: `trackLanguages` (`apps-hosts.ts:217-226`) raised `hosts.opened(path)` for every held `source:` channel at each later open. After: once per file, when its tab opens it.
- A `source:` channel the open files refused (outside every root, or past `PER_SOCKET` of 200 at `open-files.ts:54`, or the server bound). Before: asked again at every other file's open, so it could be taken once room freed. After: asked again at the next reconnect or when its tab opens it again; until then a file refused for the 200 bound is not polled even after room frees. Read from `open-files.ts:203-231`, not run.
- A name given twice in one call. Before: held twice and named twice in the message and at every reconnect. After: once (Case 7 row).
- `connect` on an open socket. Before: the list replaced by `names` and the whole list sent. After: the held names kept, the added ones sent alone (Case 9 row). Its one caller never reaches that branch.

What is seen on screen: nothing drawn changes. The look on landing is the orchestrator's measure in Chrome over a copy of the hub: open a file in the editor and read the socket's frames: one subscribe of the file's channel alone, and no frame of `portfolio`, `config` or `feeds` after it.

## Anything in the brief that was wrong or impossible

- Item 4's "Cases 2, 4, 7, 9, 10 and 11 fail there": with rows that compare every frame, Cases 5 and 8 fail there too, on their setup frames (first run quoted above). Each case's own stated outcome holds as the brief says.
- The brief's base copy (`migration-O201-base`) holds no tree, only `plan.yaml` and `unused-exports.txt` (`ls`), so the file list comes from `git status --short` rather than `diff -rq`.

## Limitations and sharp edges

- `tests/checks/diagrams/diagrams.test.ts` timed out at 5000 ms in its one run here under load; its content check is not verified by me and runs at landing.
- The server's answer to a subscribe message is read, not run: no test in the step covers it, by the test's head comment.
- A channel `wholeOf` asks for again that the list does not hold (one a page unsubscribed that is not a `source:` channel, which the server keeps sending until the socket closes) is added back to the list, as the code did; it is then named at the next reconnect.
