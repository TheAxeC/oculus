Everything in the brief is done (item 5 is the orchestrator's at landing and was not run here).

# O198 report: the Claude usage bars rebuilt without holding the server's thread

## Open items of the state file, verbatim

`sed -n 178,184p .scratch/migration/orchestrator-state.md`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no item.

## The cases' first run (unchanged tree)

### How the cases were run

- Base copy: `cp -Rp src .agents/scratch/base/src`, plus `package.json` and a link to `node_modules`, taken while `git status --short` printed nothing; `diff -rq src .agents/scratch/base/src` printed nothing at that time.
- Snapshot for Case 1, copied once with `cp -Rp` / `cp -p` into `.agents/scratch/snap/`: the usage folders `~/.oculus/usage/claude/{.claude,.claude-work,.claude-backup}` and the three account files (`~/.claude.json` into `snap/accounts/.claude/`, `~/.claude-work/.claude.json`, `~/.claude-backup/.claude.json`), with `now` fixed at the copy's end (`snap/now.txt` = 1795978522962). Counts of the snapshot (`ls | grep -c '\.json$'`, `find -mmin -10080 | wc -l`) at the copy: `.claude` 6341 / 873, `.claude-work` 6031 / 796, `.claude-backup` 5221 / 847, 2516 inside the window. The account dirs of the snapshot hold only their `.claude.json`, so the fold finds no transcripts; the fold runs in the worker on both trees.
- Both trees run through `watchUsage` with a stub hub, the base from `.agents/scratch/base` (its own worker, found by `ownFolder()` from the copy's `package.json`) and the changed tree from the worktree.
- A preload `probe.mjs`, loaded with `--import` in the main thread and in the worker, wraps the `node:fs` readers for paths under the scratch folder and records each call's kind, path and time per thread. "Files parsed" is the count of `readFileSync` of a `.json` under `/usage/`, which is where `jsonFile` reads a status file.
- Commands, from `.agents/scratch` with `S=$PWD`:
  - Case 1: `TMPDIR=$S GIT_CEILING_DIRECTORIES=$S PROBE_ROOT=$S PROBE_SUMMARY=1 nice -n 10 node --import $S/probe/probe.mjs cases/case1.mjs <tree> $S/case1-<label>.json`
  - Cases 2 to 19: `TMPDIR=$S GIT_CEILING_DIRECTORIES=$S PROBE_ROOT=$S nice -n 10 node --import $S/probe/probe.mjs cases/cases.mjs <tree> <label>`
  - Case 1 comparison: `node cases/compare.mjs case1-base.json case1-changed.json`

### Case 1, first run on the base copy

```
tree <worktree>/.agents/scratch/base
snapshot now 1795978522962; status files inside the window 2516; inside the hour 19
{"rebuild":1,"maxDelayMs":3469,"statusFilesParsed":17612,"accountReadsMs":3464,"readOn":"main","published":1,"cloneEqual":true}
{"rebuild":2,"maxDelayMs":3464,"statusFilesParsed":17612,"accountReadsMs":3461,"readOn":"main","published":1,"cloneEqual":true}
{"rebuild":3,"maxDelayMs":3418,"statusFilesParsed":17612,"accountReadsMs":3414,"readOn":"main","published":1,"cloneEqual":true}
{"rebuild":4,"maxDelayMs":3550,"statusFilesParsed":17612,"accountReadsMs":3546,"readOn":"main","published":1,"cloneEqual":true}
{"rebuild":5,"maxDelayMs":3544,"statusFilesParsed":17612,"accountReadsMs":3541,"readOn":"main","published":1,"cloneEqual":true}
error lines 0
publishes 6, accounts written to <worktree>/.agents/scratch/case1-base.json
```

17612 is the 17593 files of the three folders plus the 19 of the last hour, which `liveClaude` parsed a second time.

### Cases 2 to 19, first run on the base copy

```
case 2: {"account":{"label":"a2","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0","seven_day:33@1796065266"],"live":[]},"errors":[]}
case 3: {"account":{"label":"a3","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0","seven_day:90@1795986066"],"live":[]},"statusFilesRead":["inside.json","outside.json"]}
case 4 with cache: {"label":"a4","email":"","tier":"","tierLabel":"","fetchedAt":"2026-11-29T19:00:06.000Z","windows":["five_hour:50@1795287666","seven_day:40@1796151666","weekly_model:12@1796238066"],"live":[]}
case 4 mergeClaudeWindows(cached, []): ["five_hour:0@0","seven_day:40@1796151666","weekly_model:12@1796238066"]
case 4 with cache, windows equal to mergeClaudeWindows(cached, []): false
case 4 no cache: {"label":"a4b","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:50@1795287666"],"live":[]}
case 4 status files read: ["old1.json","old2.json","old.json"]
case 5: {"account":{"label":"a5","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0"],"live":[]},"errors":[]}
case 6: {"account":{"label":"a6","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:25@1795982466"],"live":["good"]},"errors":[]}
case 7: {"tool":"codex","label":"c7","dir":"<worktree>/.agents/scratch/fx/base/c7/accounts/c7","email":"","organisation":"","tier":"pro","tierLabel":"Pro","billing":"","windows":[{"name":"primary","usedPercent":12,"resetsAt":1795982466,"windowMinutes":300,"observedAt":""},{"name":"secondary","usedPercent":30,"resetsAt":1796410866,"windowMinutes":10080,"observedAt":""}],"live":[]}
case 8 tier labels by publish: ["New","New"]
case 9 with refresherFor: [["a9",{"state":"running","since":"x","reason":"","lastRefresh":"y","renewed":false}],["c9","no refresher key"]]
case 16 worker answers cloned equal (JSON.stringify of structuredClone): [true]
case 16 answer keys: [["rows","files","bytes","readFiles","readBytes"]]
case 9 without refresherFor: [["a9","no refresher key"],["c9","no refresher key"]]
case 10: {"publishes":0,"failedLines":["usage watch: cannot rebuild: The \"path\" argument must be of type string. Received type number (123)"]}
case 11: {"publishesAfterClose":0,"controlPublishes":1}
case 12 asks (now() calls): [{"value":"2026-11-29T19:01:07.000Z","publishesBefore":0},{"value":"2026-11-29T19:01:08.000Z","publishesBefore":1}]
case 12 publishes: [{"builtAt":"2026-11-29T19:01:07.000Z","accounts":["a12","b12"]},{"builtAt":"2026-11-29T19:01:08.000Z","accounts":["a12","b12"]}]
case 13: {"label":"a13","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:44@1795982466"],"live":["future"]}
case 14: {"label":"a14","email":"link@example.test","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:14@1795982466"],"live":["link"]}
case 14 files read: ["accounts/link14/.claude.json","accounts/link14/.claude.json","usage/link14/s.json","usage/link14/s.json"]
case 15: [{"label":"one","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:15@1795982466"],"live":["shared"]},{"label":"two","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:15@1795982466"],"live":["shared"]}]
case 17: {"foldLastReadEnd":"1795978871790.75","foldThreads":1,"accountFirstReadStart":"1795978871792.27","accountReadsOnMainThread":true,"days":1}
case 18: {"publishes":1,"failedLines":[],"account":{"label":"a18","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0"],"live":[]}}
case 19: {"account":{"label":"a19","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0","seven_day:19@1795978926"],"live":[]},"statusFilesRead":["week.json"]}
```

The first run's Case 4 equality line compared whole window objects; the program was changed to compare the printed window strings, as the ruling asks, and the line was taken again on the base with the final program (below).

Each case, as the first run found it on the unchanged tree:

| Case | First run |
|---|---|
| 1 | about 3.5 s blocked per rebuild, 17612 files parsed on the main thread |
| 2 | `seven_day:33` from the 6-day-old file |
| 3 | both files read; window from the file outside the week (90%) |
| 4 | old files' windows stand in; status files read |
| 5 | zero `five_hour`, no live, no error |
| 6 | bad and array files skipped |
| 7 | Codex row as printed |
| 8 | `New` in the publish after `setTiers` |
| 9 | refresher on the Claude row only, none without `refresherFor` |
| 10 | one failed line, no publish |
| 11 | no publish after `close` |
| 12 | second publish from an ask made when it starts |
| 13 | future file inside and live |
| 14 | link's basename and `<link>/.claude.json` |
| 15 | both rows carry the shared folder |
| 16 | answer cloned equal |
| 17 | accounts read after the fold, on the main thread |
| 18 | a folder at the account file's path publishes the defaults |
| 19 | file at exactly 10080 minutes read |

### The case the brief's rules got wrong: Case 18, with the ruling

- Rule (brief): "an account read that throws in the worker (an account file the reader cannot open as a file, such as a folder at its path): one `failed` line and no publish, as a throw in `answered` gives today."
- Result: the named input does not throw on the unchanged tree. `jsonFile` (`accounts.ts:59-65` after the change, `:38-44` at the base) catches the `readFileSync` and answers null, and `claudeFile` gives its defaults. A `node -e` run on the base printed `readFileSync throws EISDIR`, then `claudeAccount {"email":"","organisation":"","tier":"","billing":"","subscriptionCreatedAt":""}`, `claudeCachedUsage {"fetchedAt":"","windows":[]}`. Through `watchUsage` it gave `case 18: {"publishes":1,"failedLines":[],...}`.
- Ruling (orchestrator, `briefs/O198-cases.md` item 1): Case 18 is checked by reading. The account reads run inside the worker's request that `serve.ts:18-24` catches, so a throw there reaches `failed` as one line with no publish, the path Case 10 runs. Item 2's sameness holds for the folder input, which publishes the same row after the change (rerun below).

The other two rulings of `briefs/O198-cases.md`:

- Ruling 2, Case 12: the first publish carrying its own ask's accounts is no difference a user can meet. It is named under the host- and user-visible changes below.
- Ruling 3: one parse per in-window status file is accepted as an internal detail. It is named under the judgment calls below.

### Case-run program sources

`probe/probe.mjs`:

```js
// Case-run probe, loaded with --import in the main thread and in every worker thread. It wraps the
// node:fs readers for paths under PROBE_ROOT and records, per thread, each call's kind, path and
// time (absolute milliseconds, comparable across threads). The main thread reads its own record
// through globalThis.__probe; a worker posts its record on the BroadcastChannel "probe" just before
// it posts an answer, with a structuredClone check of that answer.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { BroadcastChannel, isMainThread, parentPort, threadId } from 'node:worker_threads';

const root = process.env.PROBE_ROOT ?? '/nonexistent-probe-root';
const clock = () => performance.timeOrigin + performance.now();
let calls = [];

function classify(name, path) {
    if (path.includes('/usage/')) {
        if (name === 'readFileSync' && path.endsWith('.json')) return 'status-read';
        return 'account';
    }
    if (path.endsWith('.claude.json')) return 'account';
    if (path.includes('/projects') || path.includes('/sessions')) return 'fold';
    return 'other';
}

for (const name of ['readFileSync', 'readdirSync', 'statSync', 'openSync', 'realpathSync', 'existsSync']) {
    const original = fs[name];
    const wrapped = function (path, ...rest) {
        const text = String(path);
        if (!text.startsWith(root)) return original.call(this, path, ...rest);
        const start = clock();
        try {
            return original.call(this, path, ...rest);
        } finally {
            calls.push({ name, path: text, kind: classify(name, text), start, end: clock() });
        }
    };
    if (original.native) wrapped.native = original.native;
    fs[name] = wrapped;
}
syncBuiltinESMExports();

/** Per kind: the number of calls, the first start and the last end. */
function summary(list) {
    const kinds = {};
    for (const call of list) {
        const held = (kinds[call.kind] ??= { count: 0, first: call.start, last: call.end });
        held.count += 1;
        held.first = Math.min(held.first, call.start);
        held.last = Math.max(held.last, call.end);
    }
    return kinds;
}

function take() {
    const taken = calls;
    calls = [];
    return process.env.PROBE_SUMMARY
        ? { thread: threadId, kinds: summary(taken) }
        : { thread: threadId, kinds: summary(taken), calls: taken };
}

globalThis.__probe = { take, clock };

if (!isMainThread && parentPort) {
    const channel = new BroadcastChannel('probe');
    channel.unref();
    const post = parentPort.postMessage.bind(parentPort);
    parentPort.postMessage = (message, ...rest) => {
        if (message && typeof message === 'object' && 'id' in message) {
            let cloneEqual = null;
            try {
                cloneEqual = JSON.stringify(structuredClone(message)) === JSON.stringify(message);
            } catch (error) {
                cloneEqual = `clone threw: ${error.message}`;
            }
            channel.postMessage({ ...take(), posted: clock(), cloneEqual, answer: message });
        }
        return post(message, ...rest);
    };
}
```

`cases/case1.mjs`:

```js
// Case 1: five usage rebuilds over the snapshot, as the watcher builds them, with the server
// thread's blocking measured by monitorEventLoopDelay (resolution 10 ms). Usage: node --import
// <probe> case1.mjs <tree root> <out.json>
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { BroadcastChannel } from 'node:worker_threads';

const [tree, out] = process.argv.slice(2);
const snap = join(import.meta.dirname, '..', 'snap');
const now = Number(readFileSync(join(snap, 'now.txt'), 'utf8'));
const usageRoot = join(snap, 'usage');
const names = ['.claude', '.claude-work', '.claude-backup'];
const accounts = names.map((name) => ({
    tool: 'claude',
    label: name,
    dir: join(snap, 'accounts', name)
}));

const WEEK = 10080 * 60 * 1000;
let inWindow = 0;
let inHour = 0;
for (const name of names) {
    for (const file of readdirSync(join(usageRoot, name))) {
        if (!file.endsWith('.json')) continue;
        const age = now - statSync(join(usageRoot, name, file)).mtimeMs;
        if (age <= WEEK) inWindow += 1;
        if (age <= 60 * 60 * 1000) inHour += 1;
    }
}
console.log(`tree ${tree}`);
console.log(`snapshot now ${now}; status files inside the window ${inWindow}; inside the hour ${inHour}`);

const workerPosts = [];
let wakeWorker = null;
const channel = new BroadcastChannel('probe');
channel.onmessage = (event) => {
    workerPosts.push(event.data);
    wakeWorker?.();
};
const nextWorkerPost = (count) =>
    new Promise((resolve) => {
        const check = () => {
            if (workerPosts.length >= count) resolve(workerPosts[count - 1]);
        };
        wakeWorker = check;
        check();
    });

const publishes = [];
let wakePublish = null;
const hub = {
    publish(channelName, payload) {
        publishes.push({ channel: channelName, payload });
        wakePublish?.();
    }
};
const errors = [];
const error = console.error;
console.error = (...args) => {
    errors.push(args.join(' '));
    error(...args);
};

const { watchUsage } = await import(join(tree, 'src/lib/server/machine/usage/watch.ts'));
const histogram = monitorEventLoopDelay({ resolution: 10 });
histogram.enable();
const watcher = watchUsage(hub, { accounts, tiers: {}, usageRoot, now: () => now });
await new Promise((resolve) => {
    wakePublish = () => publishes.length >= 1 && resolve();
});
await nextWorkerPost(1);
globalThis.__probe.take();

const rows = [];
for (let rebuild = 1; rebuild <= 5; rebuild += 1) {
    histogram.reset();
    const before = publishes.length;
    await watcher.refresh();
    const post = await nextWorkerPost(rebuild + 1);
    // The histogram records a late tick when its timer next runs, so one timer turn is let pass.
    await new Promise((resolve) => setTimeout(resolve, 30));
    const maxMs = histogram.max / 1e6;
    const main = globalThis.__probe.take().kinds;
    const worker = post.kinds;
    const where = (main['status-read']?.count ?? 0) > 0 ? 'main' : 'worker';
    const kinds = where === 'main' ? main : worker;
    const accountKinds = [kinds['status-read'], kinds.account].filter(Boolean);
    const readMs =
        accountKinds.length === 0
            ? 0
            : Math.max(...accountKinds.map((k) => k.last)) -
              Math.min(...accountKinds.map((k) => k.first));
    rows.push({
        rebuild,
        maxDelayMs: Math.round(maxMs),
        statusFilesParsed: kinds['status-read']?.count ?? 0,
        accountReadsMs: Math.round(readMs),
        readOn: where,
        published: publishes.length - before,
        cloneEqual: post.cloneEqual
    });
    console.log(JSON.stringify(rows.at(-1)));
}
histogram.disable();
watcher.close();
channel.close();
console.log(`error lines ${errors.length}`);
writeFileSync(out, JSON.stringify(publishes.map((p) => p.payload.accounts), null, 1));
console.log(`publishes ${publishes.length}, accounts written to ${out}`);
```

`cases/compare.mjs`:

```js
// Case 1: compare the accounts of each publish of the base and the changed tree over the snapshot.
// Usage: node compare.mjs <base.json> <changed.json>
import { readFileSync } from 'node:fs';

const [basePath, changedPath] = process.argv.slice(2);
const base = JSON.parse(readFileSync(basePath, 'utf8'));
const changed = JSON.parse(readFileSync(changedPath, 'utf8'));
console.log(`publishes: base ${base.length}, changed ${changed.length}`);
for (let index = 0; index < Math.max(base.length, changed.length); index += 1) {
    const one = base[index] ?? [];
    const two = changed[index] ?? [];
    const same = JSON.stringify(one) === JSON.stringify(two);
    console.log(`publish ${index + 1}: accounts ${same ? 'equal' : 'differ'} (JSON.stringify, key order included)`);
    if (same) continue;
    for (let at = 0; at < Math.max(one.length, two.length); at += 1) {
        const left = one[at];
        const right = two[at];
        for (const key of new Set([...Object.keys(left ?? {}), ...Object.keys(right ?? {})])) {
            if (key === 'windows') continue;
            if (JSON.stringify(left?.[key]) !== JSON.stringify(right?.[key])) {
                console.log(`  ${left?.label ?? right?.label}: key ${key} differs`);
            }
        }
        const names = new Set([...(left?.windows ?? []), ...(right?.windows ?? [])].map((w) => w.name));
        for (const name of names) {
            const l = left?.windows.find((w) => w.name === name);
            const r = right?.windows.find((w) => w.name === name);
            if (JSON.stringify(l) !== JSON.stringify(r)) {
                console.log(`  ${left?.label}: window ${name}: base ${JSON.stringify(l)} changed ${JSON.stringify(r)}`);
            }
        }
        if (JSON.stringify(left?.windows.map((w) => w.name)) !== JSON.stringify(right?.windows.map((w) => w.name))) {
            console.log(`  ${left?.label}: window order differs`);
        }
    }
}
```

`cases/cases.mjs` (final form):

```js
// Cases 2 to 19 of the step, run through watchUsage with a stub hub over synthetic folders. Usage:
// node --import <probe> cases.mjs <tree root> <label>
import {
    mkdirSync,
    rmSync,
    symlinkSync,
    utimesSync,
    writeFileSync
} from 'node:fs';
import { basename, join } from 'node:path';
import { BroadcastChannel } from 'node:worker_threads';

const [tree, label] = process.argv.slice(2);
const fixtures = join(import.meta.dirname, '..', 'fx', label);
rmSync(fixtures, { recursive: true, force: true });
mkdirSync(fixtures, { recursive: true });
const NOW = Math.floor(Date.now() / 1000) * 1000;
const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
const nowSeconds = NOW / 1000;

const { watchUsage } = await import(join(tree, 'src/lib/server/machine/usage/watch.ts'));
const { mergeClaudeWindows } = await import(join(tree, 'src/lib/server/machine/usage/accounts.ts'));

const workerPosts = [];
const channel = new BroadcastChannel('probe');
channel.onmessage = (event) => workerPosts.push(event.data);

const errors = [];
const error = console.error;
console.error = (...args) => errors.push(args.join(' '));

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function write(path, value, mtimeMs) {
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value));
    if (mtimeMs !== undefined) utimesSync(path, mtimeMs / 1000, mtimeMs / 1000);
}

function status({ five, seven, session = 'sess', name = 'a session' } = {}) {
    const rate_limits = {};
    if (five) rate_limits.five_hour = { used_percentage: five[0], resets_at: five[1] };
    if (seven) rate_limits.seven_day = { used_percentage: seven[0], resets_at: seven[1] };
    return {
        rate_limits,
        session_name: name,
        session_id: session,
        model: { display_name: 'Opus', id: 'opus' },
        context_window: { used_percentage: 20 },
        cost: { total_cost_usd: 1.5 },
        cwd: '/tmp/work'
    };
}

/** A case folder with usage/ and accounts/. */
function place(name) {
    const root = join(fixtures, name);
    mkdirSync(join(root, 'usage'), { recursive: true });
    mkdirSync(join(root, 'accounts'), { recursive: true });
    return { root, usage: join(root, 'usage'), accounts: join(root, 'accounts') };
}

/**
 * Start a watcher and wait until `outcomes` rebuilds have ended (a publish or a failed line each),
 * then close it. `during` runs right after the watcher is made.
 */
async function run(options, { outcomes = 1, during, onPublish } = {}) {
    const publishes = [];
    const errorsAt = errors.length;
    let wake = null;
    const hub = {
        publish(channelName, payload) {
            publishes.push(structuredClone(payload));
            onPublish?.(publishes.length);
            wake?.();
        }
    };
    const watcher = watchUsage(hub, {
        tiers: {},
        now: () => NOW,
        watchFolder: () => ({ close() {} }),
        ...options
    });
    const ended = () => publishes.length + (errors.length - errorsAt) >= outcomes;
    const pending = during?.(watcher);
    await new Promise((resolve) => {
        wake = () => ended() && resolve();
        const timer = setInterval(() => ended() && (clearInterval(timer), resolve()), 5);
    });
    await pending;
    await pause(50);
    watcher.close();
    return { publishes, errors: errors.slice(errorsAt) };
}

function statusReads(prefix) {
    const main = globalThis.__probe.take().calls;
    const worker = workerPosts.splice(0).flatMap((post) =>
        post.calls.map((call) => ({ ...call, thread: post.thread }))
    );
    const all = [...main.map((call) => ({ ...call, thread: 0 })), ...worker];
    return all.filter((call) => call.path.startsWith(prefix));
}

function brief(account) {
    return {
        label: account.label,
        email: account.email,
        tier: account.tier,
        tierLabel: account.tierLabel,
        fetchedAt: account.fetchedAt,
        windows: account.windows.map((w) => `${w.name}:${w.usedPercent}@${w.resetsAt}`),
        live: account.live.map((l) => l.sessionId),
        ...('refresher' in account ? { refresher: account.refresher.state } : {})
    };
}

function show(name, value) {
    console.log(`${name}: ${JSON.stringify(value)}`);
}

globalThis.__probe.take();

// Case 2
{
    const at = place('c2');
    const dir = join(at.accounts, 'a2');
    mkdirSync(dir);
    write(join(at.usage, 'a2', 's.json'), status({ seven: [33, nowSeconds + DAY / 1000] }), NOW - 6 * DAY);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a2', dir }], usageRoot: at.usage });
    show('case 2', { account: brief(result.publishes[0].accounts[0]), errors: result.errors });
    statusReads(at.root);
}

// Case 3
{
    const at = place('c3');
    const dir = join(at.accounts, 'a3');
    mkdirSync(dir);
    write(join(at.usage, 'a3', 'inside.json'), status({ seven: [10, nowSeconds + 3600] }), NOW - (10080 - 1) * MIN);
    write(join(at.usage, 'a3', 'outside.json'), status({ seven: [90, nowSeconds + 7200] }), NOW - (10080 + 1) * MIN);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a3', dir }], usageRoot: at.usage });
    const reads = statusReads(at.root).filter((call) => call.kind === 'status-read');
    show('case 3', {
        account: brief(result.publishes[0].accounts[0]),
        statusFilesRead: reads.map((call) => basename(call.path))
    });
}

// Case 4
{
    const at = place('c4');
    const dir = join(at.accounts, 'a4');
    const limits = [
        { kind: 'weekly_all', percent: 40, resets_at: new Date(NOW + 2 * DAY).toISOString(), is_active: true },
        { kind: 'weekly_scoped', percent: 12, resets_at: new Date(NOW + 3 * DAY).toISOString(), scope: { model: { display_name: 'Opus' } } }
    ];
    write(join(dir, '.claude.json'), { cachedUsageUtilization: { fetchedAtMs: NOW - MIN, utilization: { limits } } });
    write(join(at.usage, 'a4', 'old1.json'), status({ five: [50, nowSeconds - 8 * 86400], seven: [70, nowSeconds - 86400] }), NOW - 8 * DAY);
    write(join(at.usage, 'a4', 'old2.json'), status({ five: [60, nowSeconds - 9 * 86400] }), NOW - 9 * DAY);
    const dirB = join(at.accounts, 'a4b');
    mkdirSync(dirB);
    write(join(at.usage, 'a4b', 'old.json'), status({ five: [50, nowSeconds - 8 * 86400] }), NOW - 8 * DAY);
    const result = await run({
        accounts: [
            { tool: 'claude', label: 'a4', dir },
            { tool: 'claude', label: 'a4b', dir: dirB }
        ],
        usageRoot: at.usage
    });
    const cached = [
        { name: 'seven_day', windowMinutes: 10080, usedPercent: 40, resetsAt: (NOW + 2 * DAY) / 1000, active: true, observedAt: new Date(NOW - MIN).toISOString() },
        { name: 'weekly_model', model: 'Opus', windowMinutes: 10080, usedPercent: 12, resetsAt: (NOW + 3 * DAY) / 1000, active: false, observedAt: new Date(NOW - MIN).toISOString() }
    ];
    const reads = statusReads(at.root).filter((call) => call.kind === 'status-read');
    const [one, two] = result.publishes[0].accounts;
    show('case 4 with cache', brief(one));
    show('case 4 mergeClaudeWindows(cached, [])', mergeClaudeWindows(cached, []).map((w) => `${w.name}:${w.usedPercent}@${w.resetsAt}`));
    show('case 4 with cache, windows equal to mergeClaudeWindows(cached, []) as printed', JSON.stringify(brief(one).windows) === JSON.stringify(mergeClaudeWindows(cached, []).map((w) => `${w.name}:${w.usedPercent}@${w.resetsAt}`)));
    show('case 4 no cache', brief(two));
    show('case 4 status files read', reads.map((call) => basename(call.path)));
}

// Case 5
{
    const at = place('c5');
    const dir = join(at.accounts, 'a5');
    mkdirSync(dir);
    const result = await run(
        { accounts: [{ tool: 'claude', label: 'a5', dir }], usageRoot: at.usage },
        { during: () => rmSync(join(at.usage, 'a5'), { recursive: true, force: true }) }
    );
    show('case 5', { account: brief(result.publishes[0].accounts[0]), errors: result.errors });
    statusReads(at.root);
}

// Case 6
{
    const at = place('c6');
    const dir = join(at.accounts, 'a6');
    mkdirSync(dir);
    write(join(at.usage, 'a6', 'bad.json'), 'not json {', NOW - MIN);
    write(join(at.usage, 'a6', 'array.json'), '[1, 2]', NOW - MIN);
    write(join(at.usage, 'a6', 'good.json'), status({ five: [25, nowSeconds + 3600], session: 'good' }), NOW - 2 * MIN);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a6', dir }], usageRoot: at.usage });
    show('case 6', { account: brief(result.publishes[0].accounts[0]), errors: result.errors });
    statusReads(at.root);
}

// Case 7
{
    const at = place('c7');
    const dir = join(at.accounts, 'c7');
    const limits = {
        limit_id: 'codex',
        plan_type: 'pro',
        primary: { used_percent: 12, resets_at: nowSeconds + 3600, window_minutes: 300 },
        secondary: { used_percent: 30, resets_at: nowSeconds + 5 * 86400, window_minutes: 10080 }
    };
    write(
        join(dir, 'sessions', '2026', '11', '29', 'rollout-2026-11-29T10-00-00-x.jsonl'),
        `${JSON.stringify({ type: 'event_msg', payload: { type: 'token_count', rate_limits: limits } })}\n`
    );
    const result = await run({ accounts: [{ tool: 'codex', label: 'c7', dir }], usageRoot: at.usage, tiers: { pro: 'Pro' } });
    show('case 7', result.publishes[0].accounts[0]);
    statusReads(at.root);
}

// Case 8
{
    const at = place('c8');
    const dir = join(at.accounts, 'a8');
    write(join(dir, '.claude.json'), { oauthAccount: { organizationRateLimitTier: 't_max' } });
    const result = await run(
        { accounts: [{ tool: 'claude', label: 'a8', dir }], usageRoot: at.usage, tiers: { t_max: 'Old' } },
        { outcomes: 2, during: (watcher) => watcher.setTiers({ t_max: 'New' }) }
    );
    show('case 8 tier labels by publish', result.publishes.map((p) => p.accounts[0].tierLabel));
    statusReads(at.root);
}

// Case 9 and Case 16
{
    const at = place('c9');
    const dir = join(at.accounts, 'a9');
    mkdirSync(dir);
    write(join(at.usage, 'a9', 's.json'), status({ five: [5, nowSeconds + 3600], session: 'live9' }), NOW - MIN);
    const codex = join(at.accounts, 'c9');
    mkdirSync(codex);
    const accounts = [
        { tool: 'claude', label: 'a9', dir },
        { tool: 'codex', label: 'c9', dir: codex }
    ];
    const refresher = { state: 'running', since: 'x', reason: '', lastRefresh: 'y', renewed: false };
    const withRefresher = await run({ accounts, usageRoot: at.usage, refresherFor: () => refresher });
    show('case 9 with refresherFor', withRefresher.publishes[0].accounts.map((a) => [a.label, 'refresher' in a ? a.refresher : 'no refresher key']));
    const posts = workerPosts.filter((post) => post.calls.some((call) => call.path.startsWith(at.root)));
    show('case 16 worker answers cloned equal (JSON.stringify of structuredClone)', posts.map((post) => post.cloneEqual));
    show('case 16 answer keys', posts.map((post) => Object.keys(post.answer.answer ?? post.answer)));
    statusReads(at.root);
    const without = await run({ accounts, usageRoot: at.usage });
    show('case 9 without refresherFor', without.publishes[0].accounts.map((a) => [a.label, 'refresher' in a ? a.refresher : 'no refresher key']));
    statusReads(at.root);
}

// Case 10
{
    const at = place('c10');
    const result = await run({ accounts: [{ tool: 'codex', label: 'c10', dir: 123 }], usageRoot: at.usage });
    await pause(100);
    show('case 10', { publishes: result.publishes.length, failedLines: result.errors });
    statusReads(at.root);
}

// Case 11
{
    const at = place('c11');
    const dir = join(at.accounts, 'a11');
    mkdirSync(dir);
    write(join(at.usage, 'a11', 's.json'), status({ five: [5, nowSeconds + 3600] }), NOW - MIN);
    const closedPublishes = [];
    const closed = watchUsage({ publish: (_c, p) => closedPublishes.push(p) }, {
        accounts: [{ tool: 'claude', label: 'a11', dir }],
        usageRoot: at.usage,
        tiers: {},
        now: () => NOW,
        watchFolder: () => ({ close() {} })
    });
    closed.close();
    const control = await run({ accounts: [{ tool: 'claude', label: 'a11', dir }], usageRoot: at.usage });
    await pause(300);
    show('case 11', { publishesAfterClose: closedPublishes.length, controlPublishes: control.publishes.length });
    statusReads(at.root);
}

// Case 12
{
    const at = place('c12');
    const dirA = join(at.accounts, 'a12');
    const dirB = join(at.accounts, 'b12');
    mkdirSync(dirA);
    mkdirSync(dirB);
    const accounts = [{ tool: 'claude', label: 'a12', dir: dirA }];
    const asks = [];
    let published = 0;
    let n = 0;
    const result = await run(
        {
            accounts,
            usageRoot: at.usage,
            now: () => {
                n += 1;
                const value = NOW + n * 1000;
                asks.push({ value: new Date(value).toISOString(), publishesBefore: published });
                return value;
            }
        },
        {
            outcomes: 2,
            onPublish: (count) => {
                published = count;
            },
            during: async (watcher) => {
                const one = watcher.refresh();
                const two = watcher.refresh();
                accounts.push({ tool: 'claude', label: 'b12', dir: dirB });
                await Promise.all([one, two]);
            }
        }
    );
    show('case 12 asks (now() calls)', asks);
    show('case 12 publishes', result.publishes.map((p) => ({ builtAt: p.builtAt, accounts: p.accounts.map((a) => a.label) })));
    statusReads(at.root);
}

// Case 13
{
    const at = place('c13');
    const dir = join(at.accounts, 'a13');
    mkdirSync(dir);
    write(join(at.usage, 'a13', 'future.json'), status({ five: [44, nowSeconds + 3600], session: 'future' }), NOW + 60 * MIN);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a13', dir }], usageRoot: at.usage });
    show('case 13', brief(result.publishes[0].accounts[0]));
    statusReads(at.root);
}

// Case 14
{
    const at = place('c14');
    const real = join(at.accounts, 'real14');
    write(join(real, '.claude.json'), { oauthAccount: { emailAddress: 'link@example.test' } });
    const link = join(at.accounts, 'link14');
    symlinkSync(real, link);
    write(join(at.usage, 'link14', 's.json'), status({ five: [14, nowSeconds + 3600], session: 'link' }), NOW - MIN);
    write(join(at.usage, 'real14', 's.json'), status({ five: [99, nowSeconds + 3600], session: 'real' }), NOW - MIN);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a14', dir: link }], usageRoot: at.usage });
    const reads = statusReads(at.root).filter((call) => call.name === 'readFileSync');
    show('case 14', brief(result.publishes[0].accounts[0]));
    show('case 14 files read', reads.map((call) => call.path.slice(at.root.length + 1)));
}

// Case 15
{
    const at = place('c15');
    const one = join(at.accounts, 'x', 'same');
    const two = join(at.accounts, 'y', 'same');
    mkdirSync(one, { recursive: true });
    mkdirSync(two, { recursive: true });
    write(join(at.usage, 'same', 's.json'), status({ five: [15, nowSeconds + 3600], session: 'shared' }), NOW - MIN);
    const result = await run({
        accounts: [
            { tool: 'claude', label: 'one', dir: one },
            { tool: 'claude', label: 'two', dir: two }
        ],
        usageRoot: at.usage
    });
    show('case 15', result.publishes[0].accounts.map(brief));
    statusReads(at.root);
}

// Case 17
{
    const at = place('c17');
    const dir = join(at.accounts, 'a17');
    const line = {
        type: 'assistant',
        timestamp: new Date(NOW - MIN).toISOString(),
        message: { id: 'm1', model: 'claude-opus', usage: { input_tokens: 10, output_tokens: 5 } }
    };
    write(join(dir, 'projects', 'p', 's.jsonl'), `${JSON.stringify(line)}\n`);
    write(join(at.usage, 'a17', 's.json'), status({ five: [17, nowSeconds + 3600] }), NOW - MIN);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a17', dir }], usageRoot: at.usage });
    const calls = statusReads(at.root);
    const fold = calls.filter((call) => call.kind === 'fold');
    const reads = calls.filter((call) => call.kind === 'status-read' || call.kind === 'account');
    show('case 17', {
        foldLastReadEnd: Math.max(...fold.map((call) => call.end)).toFixed(2),
        foldThreads: [...new Set(fold.map((call) => call.thread))].length,
        accountFirstReadStart: Math.min(...reads.map((call) => call.start)).toFixed(2),
        accountReadsOnMainThread: reads.some((call) => call.thread === 0),
        days: result.publishes[0].days.length
    });
}

// Case 18
{
    const at = place('c18');
    const dir = join(at.accounts, 'a18');
    mkdirSync(join(dir, '.claude.json'), { recursive: true });
    const result = await run({ accounts: [{ tool: 'claude', label: 'a18', dir }], usageRoot: at.usage });
    await pause(100);
    show('case 18', {
        publishes: result.publishes.length,
        failedLines: result.errors,
        account: result.publishes[0] ? brief(result.publishes[0].accounts[0]) : null
    });
    statusReads(at.root);
}

// Case 19
{
    const at = place('c19');
    const dir = join(at.accounts, 'a19');
    mkdirSync(dir);
    write(join(at.usage, 'a19', 'week.json'), status({ seven: [19, nowSeconds + 60] }), NOW - 10080 * MIN);
    const result = await run({ accounts: [{ tool: 'claude', label: 'a19', dir }], usageRoot: at.usage });
    const reads = statusReads(at.root).filter((call) => call.kind === 'status-read');
    show('case 19', { account: brief(result.publishes[0].accounts[0]), statusFilesRead: reads.map((call) => basename(call.path)) });
}

channel.close();
console.error = error;
```

## The cases after the change

### Case 1 on the changed tree, over the same snapshot

```
tree <worktree>
snapshot now 1795978522962; status files inside the window 2516; inside the hour 19
{"rebuild":1,"maxDelayMs":11,"statusFilesParsed":2516,"accountReadsMs":345,"readOn":"worker","published":1,"cloneEqual":true}
{"rebuild":2,"maxDelayMs":11,"statusFilesParsed":2516,"accountReadsMs":328,"readOn":"worker","published":1,"cloneEqual":true}
{"rebuild":3,"maxDelayMs":11,"statusFilesParsed":2516,"accountReadsMs":314,"readOn":"worker","published":1,"cloneEqual":true}
{"rebuild":4,"maxDelayMs":11,"statusFilesParsed":2516,"accountReadsMs":321,"readOn":"worker","published":1,"cloneEqual":true}
{"rebuild":5,"maxDelayMs":11,"statusFilesParsed":2516,"accountReadsMs":326,"readOn":"worker","published":1,"cloneEqual":true}
error lines 0
publishes 6, accounts written to <worktree>/.agents/scratch/case1-changed.json
```

- The max delay is 11 ms per rebuild, under 50 ms. The histogram's resolution is 10 ms, so 11 ms is its floor on this machine.
- The files parsed are 2516, equal to the snapshot's files inside the window: 873 + 796 + 847 by `find -mmin -10080` at the copy, and 2516 by the program's own count against the snapshot's `now`.
- A `find -mmin -10080` run later printed 871, 794 and 845, since `find` measures from the wall clock, not from the snapshot's `now`.
- `node cases/compare.mjs case1-base.json case1-changed.json` printed:

```
publishes: base 6, changed 6
publish 1: accounts differ (JSON.stringify, key order included)
  .claude: window five_hour: base {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"} changed {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
publish 2: accounts differ (JSON.stringify, key order included)
  .claude: window five_hour: base {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"} changed {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
publish 3: accounts differ (JSON.stringify, key order included)
  .claude: window five_hour: base {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"} changed {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
publish 4: accounts differ (JSON.stringify, key order included)
  .claude: window five_hour: base {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"} changed {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
publish 5: accounts differ (JSON.stringify, key order included)
  .claude: window five_hour: base {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"} changed {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
publish 6: accounts differ (JSON.stringify, key order included)
  .claude: window five_hour: base {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"} changed {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
```

Every other key and window of every account of every publish is equal, key order included; the program names every key and window that differs, and it named only this one. That is the exception the brief allows. A read-only `node -e` count over the snapshot printed `.claude in window 873 in-window files with five_hour 0 all files with five_hour 399 latest five_hour resets_at 2026-10-31T00:50:00.000Z file written 2026-10-30T22:32:32.246Z`, so no file inside the window holds a `five_hour` window for `.claude`.

### Cases 2 to 19 on the changed tree (final run, after the last change)

```
case 2: {"account":{"label":"a2","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0","seven_day:33@1796065868"],"live":[]},"errors":[]}
case 3: {"account":{"label":"a3","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0","seven_day:10@1795983068"],"live":[]},"statusFilesRead":["inside.json"]}
case 4 with cache: {"label":"a4","email":"","tier":"","tierLabel":"","fetchedAt":"2026-11-29T19:10:08.000Z","windows":["five_hour:0@0","seven_day:40@1796152268","weekly_model:12@1796238668"],"live":[]}
case 4 mergeClaudeWindows(cached, []): ["five_hour:0@0","seven_day:40@1796152268","weekly_model:12@1796238668"]
case 4 with cache, windows equal to mergeClaudeWindows(cached, []) as printed: true
case 4 no cache: {"label":"a4b","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0"],"live":[]}
case 4 status files read: []
case 5: {"account":{"label":"a5","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0"],"live":[]},"errors":[]}
case 6: {"account":{"label":"a6","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:25@1795983068"],"live":["good"]},"errors":[]}
case 7: {"tool":"codex","label":"c7","dir":"<worktree>/.agents/scratch/fx/changed/c7/accounts/c7","email":"","organisation":"","tier":"pro","tierLabel":"Pro","billing":"","windows":[{"name":"primary","usedPercent":12,"resetsAt":1795983068,"windowMinutes":300,"observedAt":""},{"name":"secondary","usedPercent":30,"resetsAt":1796411468,"windowMinutes":10080,"observedAt":""}],"live":[]}
case 8 tier labels by publish: ["New","New"]
case 9 with refresherFor: [["a9",{"state":"running","since":"x","reason":"","lastRefresh":"y","renewed":false}],["c9","no refresher key"]]
case 16 worker answers cloned equal (JSON.stringify of structuredClone): [true]
case 16 answer keys: [["fold","accounts"]]
case 9 without refresherFor: [["a9","no refresher key"],["c9","no refresher key"]]
case 10: {"publishes":0,"failedLines":["usage watch: cannot rebuild: The \"path\" argument must be of type string. Received type number (123)"]}
case 11: {"publishesAfterClose":0,"controlPublishes":1}
case 12 asks (now() calls): [{"value":"2026-11-29T19:11:09.000Z","publishesBefore":0},{"value":"2026-11-29T19:11:10.000Z","publishesBefore":1}]
case 12 publishes: [{"builtAt":"2026-11-29T19:11:09.000Z","accounts":["a12"]},{"builtAt":"2026-11-29T19:11:10.000Z","accounts":["a12","b12"]}]
case 13: {"label":"a13","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:44@1795983068"],"live":["future"]}
case 14: {"label":"a14","email":"link@example.test","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:14@1795983068"],"live":["link"]}
case 14 files read: ["accounts/link14/.claude.json","accounts/link14/.claude.json","usage/link14/s.json"]
case 15: [{"label":"one","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:15@1795983068"],"live":["shared"]},{"label":"two","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:15@1795983068"],"live":["shared"]}]
case 17: {"foldLastReadEnd":"1795979474219.70","foldThreads":1,"accountFirstReadStart":"1795979474221.15","accountReadsOnMainThread":false,"days":1}
case 18: {"publishes":1,"failedLines":[],"account":{"label":"a18","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0"],"live":[]}}
case 19: {"account":{"label":"a19","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:0@0","seven_day:19@1795979528"],"live":[]},"statusFilesRead":["week.json"]}
```

Case 4 on the base with the final program (the same run's `grep "case 4"`):

```
case 4 with cache: {"label":"a4","email":"","tier":"","tierLabel":"","fetchedAt":"2026-11-29T19:05:53.000Z","windows":["five_hour:50@1795288013","seven_day:40@1796152013","weekly_model:12@1796238413"],"live":[]}
case 4 mergeClaudeWindows(cached, []): ["five_hour:0@0","seven_day:40@1796152013","weekly_model:12@1796238413"]
case 4 with cache, windows equal to mergeClaudeWindows(cached, []) as printed: false
case 4 no cache: {"label":"a4b","email":"","tier":"","tierLabel":"","fetchedAt":"","windows":["five_hour:50@1795288013"],"live":[]}
case 4 status files read: ["old1.json","old2.json","old.json"]
```

The resets values in the two runs differ because each run takes its own `NOW`. The windows, live sessions, labels and keys are the same, apart from Cases 3 and 4, which change as the brief asks, and Case 12's first publish, which is ruling 2.

### Case 18, checked by reading (ruling 1)

The account reads run inside the worker's one request. `fold-worker.ts:17-23`:

```ts
function createRebuild(): (ask: FoldAsk, ended: AbortSignal) => Promise<FoldAnswer> {
    const transcripts = new UsageTranscriptFold();
    return async ({ accounts, now, usageRoot }, ended) => {
        const fold = await transcripts.fold(accounts, now, ended);
        return { fold, accounts: readUsageAccounts(accounts, usageRoot, now) };
    };
}
```

`serve.ts:18-24` (unchanged) awaits that work inside a `try` and answers its throw as an error:

```ts
    const answer = async (id: number, ask: never): Promise<FromWorker<unknown>> => {
        try {
            return { id, answer: await work(ask, ending.signal) };
        } catch (error) {
            return { id, error: error instanceof Error ? error.message : String(error) };
        }
    };
```

`held.ts:106-113` (`#heard`) hands an `error` message to `failed` and never to `answered`, and `watch.ts`'s `failed` is the one `console.error` line `usage watch: cannot rebuild: <why>`. A throw in `readUsageAccounts` therefore ends as one failed line with no publish. That is the path Case 10 runs: a rejection inside the same `work` promise. Case 10's run after the change gave `{"publishes":0,"failedLines":["usage watch: cannot rebuild: The \"path\" argument must be of type string. Received type number (123)"]}`. The folder-at-path input publishes the same row as on the unchanged tree (Case 18 above), which item 2 requires.

## DONE / NOT DONE

| Row | State | Proof |
|---|---|---|
| Item 1, the window | DONE | Cases 3, 4, 19; Case 1 parsed 2516 |
| Item 1, one constant | DONE | `grep -n 10080 accounts.ts` |
| Item 2, the thread | DONE | Cases 1, 17; verify 8 |
| Item 2, same payload | DONE | Case 1 compare; Cases 2-19 |
| Item 2, read after fold | DONE | Case 17 |
| Item 2, throw fails request | DONE | Case 18 read, Case 10 run |
| Item 2, cloneable answer | DONE | Case 16 |
| Item 2, head comments | DONE | `git diff` of the three files |
| Item 3, nothing in window | DONE | Case 4 |
| Item 4, the files | DONE | `git status --short` |
| Item 5 | not run here | orchestrator's, at landing |
| Verify 1 prettier | DONE | output below |
| Verify 2 eslint | DONE | output below |
| Verify 3 ASCII gate | DONE | output below |
| Verify 4 check | DONE | output below |
| Verify 5 vitest | DONE | output below |
| Verify 6 unused exports | DONE | diff below |
| Verify 7 cases | DONE | section above |
| Verify 8 call tree | DONE | list below |

Item 1, the constant: `grep -n "10080" src/lib/server/machine/usage/accounts.ts` prints one line, `53:const LONGEST_WINDOW_MINUTES = 10080;`. The constant is used at the `seven_day` and `weekly_model` lengths of `claudeCachedUsage`, the `seven_day` length of `claudeWindows`, and the bound in `statusFiles`.

Item 4: `git status --short` lists `held.ts`, `accounts.ts`, `fold-worker.ts`, `transcripts.ts` and `watch.ts` as modified, plus `?? .scratch/migration/agents/briefs/O198-cases.md`, the orchestrator's ruling file, which this step did not write. `refresh.ts` and `usage-sessions.test.ts` are not in the list. `claudeUsageFetchedAt` and `isDefaultClaudeDir` are still exported from `accounts.ts`, and the signature of `UsageTranscriptFold.fold` is unchanged.

The last round of checks ran twice. The second run followed the only change made after the first: verify 6 listed `UsageFold` as an export with no importer, so it was made local. No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, or `npx vitest run` with no file named). The outputs below are those of the second run.

Verify 1, `npx prettier --check src/lib/server/machine/usage src/lib/server/root/process/context/dependencies.ts src/lib/server/root/watch/pollers.ts tests/server/root/inert-context.ts`:

```
Checking formatting...
All matched files use Prettier code style!
exit 0
```

Verify 2, `npx eslint` over the same paths: no output, `exit 0`.

Verify 3, the ASCII gate (`LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' src/lib/server/machine/usage/accounts.ts src/lib/server/machine/usage/watch.ts src/lib/server/machine/usage/transcripts.ts src/lib/server/machine/usage/fold-worker.ts src/lib/server/machine/threads/held.ts`): no output, `exit 0`.

Verify 4, `npm run check`: `1795979421778 COMPLETED 4690 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`

Verify 5, `env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/usage tests/server/root tests/server/sessions/usage-sessions.test.ts --maxWorkers 4 --reporter dot`:

```
 Test Files  16 passed (16)
      Tests  119 passed (119)
   Start at  20:10:33
   Duration  21.94s (transform 6.79s, setup 0ms, import 24.18s, tests 40.39s, environment 4ms)
```

Verify 6: `sh utils/unused-exports.sh` (exit 0, 335 lines), compared with `diff` against the base list `.agents/worktrees/migration-O198-base/unused-exports.txt` (335 lines):

```
88c88
< src/lib/server/machine/usage/accounts.ts: claudeAccount, claudeCachedUsage, latestWindows, mergeClaudeWindows, CODEX_TAIL_BYTES, CODEX_ACCOUNT_LIMIT, CODEX_ROLLOUTS_READ, newestCodexLimits
---
> src/lib/server/machine/usage/accounts.ts: claudeAccount, claudeCachedUsage, latestWindows, mergeClaudeWindows, CODEX_TAIL_BYTES, CODEX_ACCOUNT_LIMIT, CODEX_ROLLOUTS_READ, newestCodexLimits, readUsageAccounts
```

The step adds one name: `readUsageAccounts`. It is kept, because its importer is `fold-worker.ts:13`. knip does not reach that file, since `held.ts` loads it as a `Worker` by its path string. The base list carries `UsageTranscriptFold` (`transcripts.ts`, line 90 of both lists) for the same reason. `readUsageAccounts` cannot be made local, since the worker file calls it.

Verify 8: what `answered` calls, read function by function after the change. None of them is a `node:fs` reader.

- `answered` (`watch.ts:112-124`): builds the payload, calls `new Date(asked.now).toISOString()` and `hub.publish`.
- `joinUsageAccounts` (`accounts.ts:580-604`): a map over the reads.
- `hubMark` (`connect.ts:33-35`): an object spread.
- `tierLabel` (`accounts.ts:89-91`): `tiers[tier] ?? tier`.
- `options.refresherFor`: in production this is `from.usageRefresh.state` (`pollers.ts:215`), which is `refresh.ts:338-350`, a `held.get(account.dir)` and a spread, or a default built with `iso`.
- `iso` (`refresh.ts:63-65`): `new Date(now()).toISOString()`.
- `Hub.publish` (`channels.ts:231-236`): `nextVersion`, a `Map.set` and `#tell` to the channel's subscribers. `channels.ts`'s only import is a type (`grep -n "^import" src/lib/server/core/channels.ts`).

`grep -n "Sync\|from 'node:fs'" src/lib/server/core/channels.ts src/lib/data/accounts/connect.ts` prints nothing. Every `node:fs` reader of `accounts.ts` is reached only from `readUsageAccounts`, which only `fold-worker.ts` calls (`grep -rn "readUsageAccounts" src tests`).

Further checks the rules file asks for:

- No test was added or changed, so no test has a failing line to quote on the unchanged tree, and no assertion, allow list or predicate was edited.
- History words: `git diff -U0 src | grep '^+' | grep -v '^+++' | grep -niE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package|O1[0-9][0-9]|20[0-9][0-9]-"` prints nothing (exit 1).
- Names removed or changed, `grep -rnE "usageAccounts\(|jsonMap|claudeUsage\(account|codexUsage\(account|UsageFold" src tests docs README.md`:
  - `local.ts` was dropped from the output, since its private `usageAccounts` is a different function.
  - What is left are the three in-file uses of `UsageFold` in `transcripts.ts` (lines 52, 61 and 211).
  - `usageAccounts` (in `accounts.ts`), `jsonMap`, `claudeUsage` (in `accounts.ts`) and `codexUsage` (in `accounts.ts`) have no reference left. `transcripts.ts` imports `claudeUsage` and `codexUsage` from `transcripts/usage.ts`, which are different functions.
- Documents: `grep -rniE "\.oculus/usage|status-line|five.hour|seven.day|usage worker|usage channel" docs README.md` prints nothing. `grep -rnE "usage/claude|claude-usage\.sh|status line|statusline" docs README.md config/text` prints `config/text/server.yml:1` and `config/text/views/system/machine/usage.yml:23`, both still true. No sentence of `docs/HELP.md`, `docs/data-map.md` or `docs/decks.md` describes the reads.
- Head comments and doc comments of the touched functions:
  - Rewritten: the heads of `accounts.ts`, `watch.ts`, `fold-worker.ts` and `held.ts` (line 2 onward), and the docs of `FoldAsk`, `statusFiles` and `liveClaude`.
  - New: the docs of `AccountRead`, `LONGEST_WINDOW_MINUTES`, `LIVE_MS`, `claudeRead`, `codexRead`, `readUsageAccounts`, `joinUsageAccounts`, `FoldAnswer`, `createRebuild` and `asked`.
  - Still true: the head of `transcripts.ts`, the doc of `UsageTranscriptFold.fold`, the docs of `watchUsage` and `UsageWatchOptions.refresherFor`, the head of `serve.ts`, and the docs of `latestWindows` and `mergeClaudeWindows`.
- Comment wrapping: an `awk` read over the five files lists, besides lines over 100, any comment line that ends short of 100 while its next word would fit. It lists only `accounts.ts:120`, an unchanged comment of the base (`cachedLimitShape`).
- Sizes: `accounts.ts` has 604 lines, under 880. The `usage` folder still holds six files (`ls src/lib/server/machine/usage`).

## Every visible difference Case 1 found

- Account `.claude`, window `five_hour`. Before: 6% used, `resetsAt` 1793407800 (2026-10-31T00:50Z), observed 2026-10-30T23:27:37Z. That value came from a status file of 2026-10-30, a window that reset a month ago. After: the zero `five_hour` window (0%, `resetsAt` 0, observed empty), which `mergeClaudeWindows` puts first when neither the cache nor any status file inside the window holds a `five_hour`.
- No other key or window of any account differs, key order included (compare program above).

## Files with line counts

From `diff -rq .agents/scratch/base/src src` and `git diff --numstat`:

| File | Lines now | Added / removed | In the write list |
|---|---|---|---|
| `src/lib/server/machine/usage/accounts.ts` | 604 | 91 / 39 | yes |
| `src/lib/server/machine/usage/watch.ts` | 201 | 28 / 20 | yes |
| `src/lib/server/machine/usage/transcripts.ts` | 247 | 10 / 3 | yes |
| `src/lib/server/machine/usage/fold-worker.ts` | 25 | 20 / 11 | yes |
| `src/lib/server/machine/threads/held.ts` | 141 | 3 / 2 | yes, head comment only |
| `.scratch/migration/agents/reviews/O198-report.md` | this file | new | yes |

- `dependencies.ts`, `pollers.ts` and `inert-context.ts` are unchanged, since `watchUsage`'s options and return type are unchanged and the type change does not reach them.
- `serve.ts` is unchanged.
- `.scratch/migration/agents/briefs/O198-cases.md` is the orchestrator's ruling file, untracked in the worktree, and was not written by this step.

## Judgment calls the brief left open (each reversible)

1. The shape of the worker's answer is `FoldAnswer = { fold: UsageFold; accounts: AccountRead[] }` (`transcripts.ts`). `AccountRead` is `Omit<UsageAccount, 'tierLabel' | 'refresher'>` (`accounts.ts`), so the worker answers each row whole except for the two fields the server's thread adds. `FoldAsk` gains `usageRoot`.
2. The join pairs each read with the ask's account at the same index, to call `refresherFor` with the config object as today. `request` stores a copy of `options.accounts` in `asked`, which is the list posted to the worker, so the pairing holds even if the array were changed during a rebuild. `joinUsageAccounts` builds each row in the same key order as before, with `fetchedAt` present only when the read carries it (Claude), so a publish's JSON is byte-equal for the same files (Case 1 compare).
3. One parse per status file inside the window (ruling 3, accepted). Each file is read once with `jsonFile`, and its windows (`isMap` of the value) and, when written within the hour, its live session (`liveClaude(value, ...)`) come from that one value. Today a file of the last hour was read twice. The one difference this allows: a file rewritten between today's two reads could give its windows from one content and its live session from the other, and now both come from one content. Case 14's file list shows the one read (`usage/link14/s.json` once; twice on the base).
4. The live hour is named `LIVE_MS` (`accounts.ts:56`), a local constant.
5. `UsageFold` is no longer exported, since nothing outside `transcripts.ts` names it.
6. Unchanged from today: the account file of a Claude account is still read twice per rebuild, once by `claudeAccount` and once by `claudeCachedUsage`. Both reads now run in the worker.

## Host- or user-visible changes, before and after

- The Usage view, Claude account `~/.claude` on this machine. Before, its 5-hour bar was built from a status file of 2026-10-30, 6% with a reset on 2026-10-31 that has passed. After, it shows the zero 5-hour window that an account with no current 5-hour observation gets. What the view draws for that zero window (`resetsAt` 0) was not verified here. The look on landing opens the Usage view with this machine's usage folders and checks the `.claude` account's 5-hour bar.
- The server's responsiveness during a usage rebuild. Before, about 3.5 s blocked per rebuild (Case 1 base: 3418 to 3550 ms max delay). After, 11 ms (Case 1 changed). Item 5's profile and `/api/health` probe at landing measure the same.
- Case 12 (ruling 2). After the change, a publish carries the accounts of its own ask, while today `answered` read `options.accounts` at the answer. `options.accounts` is `local.accounts` (`pollers.ts:212-213`), and `grep -rnE "accounts\.(push|splice|length = |sort\()" src/lib` prints nothing, so no user can meet this difference.
- No config key, record key, route or catalog line is added or changed.

## Anything in the brief that was wrong or impossible

- Case 18's input, a folder at the account file's path, does not throw on the unchanged tree, so the expected result as written ("one failed line and no publish") could not hold without breaking item 2. Ruled in `briefs/O198-cases.md` item 1, and checked by reading as above.
- No other premise of the brief failed to reproduce. The base parsed 17612 files ("about 17,600"), the window counts matched (2516), and `mergeClaudeWindows([], [])` gave the zero `five_hour` window (Case 4 no cache).

## Limitations and sharp edges

- `statusFiles` still runs `readdirSync` and one `statSync` per `.json` of each folder (17,593 on this machine), in the worker, as item 1 says. The account reads took 314 to 345 ms per rebuild in the worker (Case 1). The folders keep growing, since `utils/claude-usage.sh` writes a file per session and nothing removes them. That growth is outside this step.
- When `close` ends the worker during a rebuild, the fold stops at its next read and the account reads then still run once (about 0.3 s on this machine) before the thread ends. The answer is not delivered after `close` (Case 11), and `close` does not wait on the thread.
- Case 1's snapshot holds no transcripts, so the fold had nothing to read in either build; the fold runs in the worker on both trees and is not part of this measure.
- The case runs used one inline `python3` program to edit the scratch file `.agents/scratch/cases/cases.mjs` (a publish hook for Case 12). It changed no file of the step and was removed with `.agents/scratch/`.
- `.agents/scratch/` is removed (`ls .agents/scratch` after removal reports no such file).
