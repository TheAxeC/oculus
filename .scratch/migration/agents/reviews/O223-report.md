# O223 builder report, with repair round 1

NOT done: (1) the vitest row of the last round is red. Its last run (the second run of the round, at load 22) ended `Test Files  4 failed | 78 passed (82)`, `Tests  8 failed | 924 passed (932)`: six tests passed their 5000 ms limit, and two more tests of `deposit-commit.test.ts` failed on an assertion in the run where a test of that file timed out. Every failing test is tagged slow and starts git or a shell; no file the four failing files test was changed by this round, and of them the step changes only `folder.test.ts`. The first run of the round failed only one of these tests; run together at 13:32 the four files failed only the two cancelled-merge tests of `git-write.test.ts`, and on the unchanged tree at the same load those two failed too, with two more (see "The last round"). No limit was raised. (2) Items 2 and 3 of the round ask for a case in "the step's test" of `changes-folds`/`session-changes` and of `agent-usage`; no such test exists, and `spec.md:60` forbids a builder writing a test that `guarded.md` does not name, so neither test was written (see "Repair round 1", items 2 and 3, and "Wrong or impossible"). Each of the two fixes is checked by a case run quoted below, first on the pre-fix tree, where it fails.

## Open items of the state file, verbatim

`sed -n 176,188p .scratch/migration/orchestrator-state.md` (`cat -n` showed lines 177 to 187 empty):

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)











An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no entry.

## Repair round 1

1. **S2, the row of commands in every view.**
   - Change: `RepoBody.svelte` has no `adding` prop, default or branch; the row's folder is `const bar = $derived(listed === null ? '' : commands);` (`RepoBody.svelte:99`), any folder whose list answered. `DepositRepo.svelte:218` passes `commands={folder}` and no `adding`. The head comments say the one rule: `RepoBody.svelte:9-12`, `DepositRepo.svelte:16-18`, and `Repo.svelte:39-43`, whose comment said the old Repositories rule.
   - Proof: `grep -rn "\badding\b" src/lib/views/shared/changes/pane src/lib/views/boards/deposits/DepositRepo.svelte src/lib/views/sources/repositories` printed nothing (the run of `grep -rn "\badding\b" src/lib/views` lists only other components' own `adding` state). `npm run check` ends `0 ERRORS 0 WARNINGS` (last round). `grep -rn "<CommandBar" src` lists `ProjectCard.svelte:449` and `RepoTop.svelte:71`; `grep -rn "RepoBody" src --include=*.svelte` lists two drawers, `Repo.svelte:188` and `DepositRepo.svelte:205`.
   - The views that draw `RepoBody` with a commands folder, and their bar:
     - Repositories view (`Repo.svelte`, `commands={root}`): before, a bar only for a repository whose list holds a command or a finding, or whose read got no answer; a repository with neither drew no bar. After, a bar as soon as the list answered: its commands, its findings, Add Command... alone for a repository with none, or "Server not reachable".
     - Deposits view (`DepositRepo.svelte`, `commands={folder}`): unchanged by this round, a bar once the project folder's list answered, with Add Command... alone for a folder with none.
   - No test: the bar is a derived value inside a component, and no `guarded.md` entry names `RepoBody` (`grep -n "RepoBody\|RepoTop\|DepositRepo\|repo/Repo.svelte\|CommandBar" .scratch/migration/agents/guarded.md` printed nothing).
2. **B2, the unchanged list while a cut list is out.**
   - Change: `unchangedFiles` returns no file while `wantsUncut(git)` holds (`changes-folds.ts:112`, import at `:28`, doc at `:103-108`), which is `reading` of `session-changes.svelte.ts` exactly (`reading = whole !== null && wantsUncut(whole)`), so `get unchanged()` (`session-changes.svelte.ts:158`, doc at `:154-157`) gives none while the read is out and for good once it failed, as `count` and `hidden` do. The head comment of `session-changes.svelte.ts:16-18` says so.
   - Proof: case R1 B2 below. On the pre-fix tree, while the read is out: `unchanged: ["/r/f240.txt"]`, and once the read failed the same; on the built tree `[]` in all three states, `[]` once it landed.
   - Test: not written. `grep -c "agent-usage\|changes-folds\|session-changes" .scratch/migration/agents/guarded.md` printed `0` and `grep -rln "agent-usage\|changes-folds\|session-changes" tests` printed nothing (exit 1): there is no step's test of `changes-folds` or `session-changes`, and `spec.md:60` reads "A builder writes no other test. ... A step that needs a new entry stops and asks Axel for it, and writes no test until he has ruled."
3. **B1, a running foreground agent's figures.**
   - Change: `settleAgentUsage` (`agent-usage.ts:216-232`) looks up an agent with an empty `agentId` by `usages.links(agentsFolder(acc.path, acc.id))`, read once per record scan (`links ??=`, `:221`), by the agent's call id (`:222`); the record keeps `agentId` empty. `links` (`:159-181`) lists the folder, reads each `agent-<id>.meta.json` (`META_NAME`, `:77`) not read before, keeps per folder what each named, and rereads one that did not link only once its size or time changed (`stale`, `:99`). `readMeta` (`:86`) links nothing for a file that does not parse or has no `toolUseId` (`metaShape`, `z.string().min(1)`). The map lives in `createAgentUsages`, the object the watch keeps (`changes.ts:63`), as the usages do. `agentsFolder` is new in `background.ts:151`, and `agentFile` uses it.
   - Proof: case R1 B1 below. Pre-fix tree: `"tfg":{"agentId":"","model":null}`. Built tree: `"tfg":{"agentId":"","model":"claude-opus-5-5","tokens":3180,"cost":0.007240000000000001}`, equal to the expected line computed from the two messages (m1 counted once though written on two lines); `tbad` (meta not JSON) and `tnoid` (no toolUseId) link nothing; with one reader kept over two scans and the meta file overwritten with `not json` in between, a fresh reader links nothing (`"model":null`) and the kept reader still links, so the second scan did not reread the file.
   - Test: not written, for the reason of item 2. The real meta file shape was read from the file the round brief names: `{"agentType":"ordo-high",...,"toolUseId":"toolu_01UxEBC4CyHrz5PdrTBy2ta7",...}` (its `toolUseId` is not the one the brief quotes; the file has been written again since).
4. **S3, the session totals in Details.** Under "Visible changes, before and after" below, with case R1 S3: on the first 8,999,873 bytes of session 12d0cdec, tokens in 810 / out 445,853 / thinking 62,315 and 15 cache rewrites before, in 434 / out 192,082 / thinking 28,739 and 7 cache rewrites after. Those bytes hold 321 assistant lines with usage for 175 distinct message ids.
5. **S1, the first line and the red rows.** prettier and eslint ran over the 89 changed files only (`.agents/scratch/changed.txt`, from `git status --porcelain --untracked-files=all` less deleted files and `.scratch/`; eslint over the 81 `.ts`, `.js` and `.svelte` among them, `changed-code.txt`): `All matched files use Prettier code style!`, `prettier exit=0`; `eslint exit=0`, and the 8 others, given to eslint apart, gave `0 errors, 8 warnings` ("File ignored because no matching configuration was supplied"). `tests/routes/git/git.test.ts` ran with the step's other test files in both runs of the last round and passed in both (no line of it among the failures). Its slow test timed out before this round's change to the file; see item 6. The red vitest row is named in the first line.
6. **P2, the timeout of "refuses each asking action".**
   - Before the change, at load 18.84: `Tests  1 failed | 16 passed (17)`, `tests 20.87s` (`env -u TMPDIR nice -n 10 npx vitest run tests/routes/git/git.test.ts`, `uptime` before `13:16 ... load averages: 18.84 15.28 12.24`, after `17.64 15.50 12.49`).
   - The cause: each of the file's `options()` calls read the engine's config anew (`loadConfig(engineDir()).config`), 18 times in that test. Change: `git.test.ts:27` reads it once for the file (`const CONFIG = loadConfig(engineDir()).config;`), used at `:38` and `:204`. No limit and no assertion changed.
   - After, at load 16.52: `Test Files  1 passed (1)`, `Tests  17 passed (17)`, `tests 187ms` (`uptime` before `13:17 ... load averages: 16.52 15.34 12.47`, after `16.76 15.51 12.63`).
   - On the unchanged tree (the file copied into the base copy), at load 19.57: `Test Files  1 passed (1)`, `Tests  17 passed (17)`, `tests 175ms` (`uptime` before `19.57 16.70 13.32`, after `17.54 16.44 13.32`).
   - In the last round's two runs the file passed at loads 13.35 and 22.35 (the `uptime` lines of the round).
7. **P1, the case runs.** The program is `.agents/scratch/O223-cases.ts` in the worktree, with `.agents/scratch/register.mjs` and `.agents/scratch/loader.mjs`; its source and its three runs are quoted below. The command is under "The case program".
8. **P3, the price library's reading.** Under "The library's 1-hour cache-write key".

## The cases' first run, on the unchanged tree

Three trees, all under the worktree's `.agents/scratch/`:

- `base`: a copy of `../O223-base` (`config`, `src`, `tests`, `utils`) with `git show HEAD:package.json`, `.npmrc`, `.prettierrc`, `tsconfig.json`, `vite.config.ts`, `assets`, `docs` and `.svelte-kit` copied from the worktree and `node_modules` linked to the worktree's. The unchanged tree of the step.
- `prefix`: a copy of the worktree's `src`, `config`, `package.json` and `tsconfig.json` made before the code changes of items 2 and 3, `node_modules` linked. The unchanged tree of this round's cases R1 B1 and R1 B2. It holds no `docs/`, so its C17 Add Command... answers 500 for a missing template; that case is not judged on it.
- the worktree itself, after every change.

### The case program

Command, from the worktree's root (the same with `cd $S/base` or `cd $S/prefix` and the output file named after the tree):

```
S=$PWD/.agents/scratch && TMPDIR=$S/tmp GIT_CEILING_DIRECTORIES=$S TZ=Europe/Amsterdam node --no-warnings --import $S/register.mjs $S/O223-cases.ts > $S/cases-final.txt 2>&1; echo worktree exit=$?
```

The three runs printed `base exit=0`, `prefix exit=0` and `worktree exit=0`. The program reads, under `~/.claude`, only the session and the agent transcript the brief's cases name; case R1 S3 copies the session's first 9,000,000 bytes under `TMPDIR`, so both trees read the same bytes of a file that is still being written, and that copy was removed after the runs (`rm -rf .agents/scratch/tmp`).

The quoted source and outputs below are the files themselves, put into this report with `cat`; `LC_ALL=C grep -c '[^ -~]'` counted 0 characters outside printable ASCII in each of the four files.

`.agents/scratch/register.mjs`:

```js
import { register } from 'node:module';
register('./loader.mjs', import.meta.url);
```

`.agents/scratch/loader.mjs`:

```js
// Case-run support: resolves $lib/ to the src/lib/ of the tree the run starts in, adds .ts to a
// bare module path, and compiles a .svelte.ts module's runes with svelte's compileModule after
// stripping its types.
import { existsSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compileModule } from 'svelte/compiler';
const LIB = pathToFileURL(join(process.cwd(), 'src/lib') + '/');
export async function resolve(specifier, context, next) {
    let spec = specifier;
    if (spec.startsWith('$lib/')) spec = new URL(spec.slice(5), LIB).href;
    if ((spec.startsWith('file:') || spec.startsWith('.')) && !/\.(ts|js|mjs|json)$/.test(spec)) {
        const base = spec.startsWith('.') ? new URL(spec, context.parentURL).href : spec;
        for (const ext of ['.ts', '.svelte.ts', '/index.ts']) {
            if (existsSync(fileURLToPath(base + ext))) return next(base + ext, context);
        }
    }
    return next(spec, context);
}
export async function load(url, context, next) {
    if (url.startsWith('file:') && url.endsWith('.svelte.ts')) {
        const path = fileURLToPath(url);
        const js = stripTypeScriptTypes(readFileSync(path, 'utf8'), { mode: 'strip' });
        const compiled = compileModule(js, { filename: path, generate: 'client', dev: false });
        return { format: 'module', source: compiled.js.code, shortCircuit: true };
    }
    return next(url, context);
}
```

`.agents/scratch/O223-cases.ts` (the cases of the brief, then the round's cases R1 B2, R1 B1 and R1 S3 at its end):

```ts
// Case run of O223 on the tree it is started in (the current directory). Prints results only;
// writes only under TMPDIR. Each case runs on its own, so a case the tree has no code for prints
// what it threw and the run goes on.
import { execFileSync } from 'node:child_process';
import {
    appendFileSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    symlinkSync,
    writeFileSync
} from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const WT = process.cwd();
const firstLine = (error: unknown) => String((error as Error)?.message ?? error).split('\n')[0];
const imp = async (rel: string): Promise<Record<string, any>> => {
    try {
        return await import(join(WT, rel));
    } catch (error) {
        console.log(`import ${rel}: ${firstLine(error)}`);
        return {};
    }
};
const out = (name: string, value: unknown) =>
    console.log(`${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
async function run(name: string, body: () => Promise<void> | void) {
    try {
        await body();
    } catch (error) {
        console.log(`${name}: threw ${firstLine(error)}`);
    }
}

const { readSession } = await imp('src/lib/server/sessions/stores/transcripts.ts');
const { readTurns } = await imp('src/lib/server/sessions/stores/turns.ts');
const { handleTranscript } = await imp('src/lib/server/sessions/transcript-routes.ts');
const { engineDir, loadConfig, textCatalog } = await imp('src/lib/data/sources/config.ts');
const { setCatalog, t, plural } = await imp('src/lib/state/shared/words/text.ts');
const config = loadConfig(engineDir()).config;
setCatalog(textCatalog(config));
const { timelineRows, turnMinutes, agentCost, agentTokens } = await imp('src/lib/state/sessions/folds.ts');
const { dayLine, clock, modelName, compactCount } = await imp('src/lib/state/shared/words/format.ts');

const PROJECT = join(homedir(), '.claude/projects/-Users-axelfaes-workspace-research-hub');
const PARENT = join(PROJECT, '12d0cdec-45cd-4920-b6c9-132aad2c914f.jsonl');
const AGENT = join(PROJECT, '12d0cdec-45cd-4920-b6c9-132aad2c914f/subagents/agent-a32905d4cc1050ccb.jsonl');
const scratch = (prefix: string) => mkdtempSync(join(tmpdir(), prefix));
const stamp = (second: number) => new Date(1765800000000 + second * 1000).toISOString();

/** The words TimelineTurns.svelte draws for a turn's rewrites, the same branches. */
function rewrittenWords(count: number, tokens: number): string {
    const times =
        count === 1
            ? t('sessions.tl_rewritten_once')
            : count === 2
              ? t('sessions.tl_rewritten_twice')
              : t('sessions.tl_rewritten_times', count);
    return plural('sessions.tl_rewritten_tokens', tokens, times, compactCount(tokens));
}

await run('C7', () => {
    const record = readSession(PARENT);
    out('C7 record keys holding timeline or turns', Object.keys(record).filter((k) => /timeline|turns/i.test(k)));
    const rows = timelineRows(record.turns);
    out('C7 turns', record.turns.length);
    out(
        'C7 rows (date line, clock, minutes, tools, files, cost, first line)',
        rows.map(
            (row: any) =>
                `${row.dated ? `[${dayLine(row.turn.start)}] ` : ''}${clock(row.turn.start)} ${turnMinutes(row.turn.ms)} min, ${row.turn.tools} tools, ${row.turn.files.length} files, ${row.turn.cost === null ? 'no cost' : `$${row.turn.cost.toFixed(2)}`} | ${row.turn.prompt === null ? t('sessions.tl_before') : row.line.slice(0, 40)}`
        )
    );
    const rewritten = record.turns.filter((turn: any) => turn.rewrites.count > 0);
    out(
        'C7 rewrite tooltips',
        rewritten.map((turn: any) => `${clock(turn.start)}: ${rewrittenWords(turn.rewrites.count, turn.rewrites.tokens)}`)
    );
    const at1632 = record.turns.find((turn: any) => clock(turn.start) === '16:32');
    out('C7 the 16:32 turn usage, one entry per model', at1632?.usage);
    out('C7 the 16:32 turn rewrites', at1632?.rewrites);
    out('C8 Opus 5.5 turn costs (first three)', record.turns.slice(0, 3).map((turn: any) => turn.cost));
});

await run('C8', async () => {
    const require = createRequire(join(WT, 'package.json'));
    out('C8 library', require.resolve('@pydantic/genai-prices').replace(WT, '<tree>'));
    const { messagePrice } = await import(join(WT, 'src/lib/server/sessions/stores/prices.ts'));
    const tokens = { input: 10, output: 100, cacheRead: 1000, cacheWrite: 46352, cacheWrite1h: 0 };
    out('C8 opus 5.5, 46352 written at 5 min', messagePrice('claude-opus-5-5', tokens));
    out('C8 opus 5.5, 46352 written at 1 h', messagePrice('claude-opus-5-5', { ...tokens, cacheWrite1h: 46352 }));
    out('C8 a model the library does not know', messagePrice('claude-nothing-9-9', tokens));
});

await run('C11', () => {
    const lines = readFileSync(AGENT, 'utf8').split('\n').filter(Boolean);
    const seen = new Map<string, Record<string, number>>();
    for (const line of lines) {
        const r = JSON.parse(line);
        if (r.type !== 'assistant' || r.message?.usage === undefined) continue;
        const u = r.message.usage;
        seen.set(r.message.id, {
            input: u.input_tokens ?? 0,
            output: u.output_tokens ?? 0,
            cacheRead: u.cache_read_input_tokens ?? 0,
            cacheWrite5m: u.cache_creation?.ephemeral_5m_input_tokens ?? 0,
            cacheWrite1h: u.cache_creation?.ephemeral_1h_input_tokens ?? 0
        });
    }
    const sum: Record<string, number> = {};
    for (const u of seen.values()) for (const [k, v] of Object.entries(u)) sum[k] = (sum[k] ?? 0) + v;
    out('C11 agent transcript messages', seen.size);
    out('C11 agent sums by kind, once per message.id', sum);
    out('C11 sum of all kinds', Object.values(sum).reduce((a, b) => a + b, 0));
    const record = readSession(PARENT);
    const agent = record.agents.find((a: any) => a.agentId === 'a32905d4cc1050ccb');
    out('C11 agent row record', {
        model: agent?.model,
        tokens: agent?.tokens,
        cost: agent?.cost,
        status: agent?.status,
        resultChars: agent?.resultChars
    });
    out('C11 agent row meta as AgentRows draws it', [
        modelName(agent?.model),
        plural('sessions.ag_tokens', agentTokens(agent), compactCount(agentTokens(agent) ?? 0)),
        agentCost(agent) === null ? 'no cost' : t('sessions.ag_cost', agentCost(agent).toFixed(2))
    ]);
});

await run('C13', async () => {
    const agentRead = await readTurns(AGENT, 'claude', 0, { agent: true });
    out(
        'C13 first two turns',
        agentRead.turns.slice(0, 2).map((turn: any) => ({ role: turn.role, from: turn.from, text: turn.text.slice(0, 60) }))
    );
    out(
        'C13 turns holding "The coordinator sent"',
        agentRead.turns
            .filter((turn: any) => turn.text.includes('The coordinator sent'))
            .map((turn: any) => ({ role: turn.role, from: turn.from }))
    );
});

await run('C14', async () => {
    const record = readSession(PARENT);
    const ids = new Set(record.agents.map((a: any) => a.agentId));
    const froms = new Set<string>();
    for (const line of readFileSync(PARENT, 'utf8').split('\n')) {
        if (!line.includes('"peer"')) continue;
        const r = JSON.parse(line);
        if (r.origin?.kind === 'peer') froms.add(r.origin.from);
    }
    out('C14 peer senders that are agents of the session', [...froms].filter((f) => ids.has(f)).length);
    const parentRead = await readTurns(PARENT, 'claude', 0, { agents: ids });
    out(
        'C14 parent turns that are messages or hold a peer line, by role and sender',
        parentRead.turns
            .filter((turn: any) => turn.role === 'message' || turn.text.includes('[Subagent hand-back]'))
            .map((turn: any) => `${turn.role} ${turn.from}`)
    );
});

const dir = scratch('o223-turns-');

await run('C14 another session', async () => {
    const path = join(dir, 'peer.jsonl');
    const peer = (from: string) =>
        JSON.stringify({
            type: 'user',
            timestamp: stamp(0),
            isMeta: true,
            origin: { kind: 'peer', from },
            message: { role: 'user', content: 'a message from another session' }
        });
    writeFileSync(path, [peer('aaaaaaaa-0000-4000-8000-000000000001'), peer('aaaaaaaa-0000-4000-8000-000000000002')].join('\n') + '\n');
    const titleOf = (id: string) => (id === 'aaaaaaaa-0000-4000-8000-000000000002' ? 'The other session' : null);
    const read = await readTurns(path, 'claude', 0, { titleOf });
    out('C14 peers of other sessions, turns', read.turns.map((turn: any) => ({ role: turn.role, from: turn.from })));
});

await run('C15', async () => {
    const path = join(dir, 'results.jsonl');
    const call = (id: string, s: number) =>
        JSON.stringify({
            type: 'assistant',
            timestamp: stamp(s),
            message: { role: 'assistant', content: [{ type: 'tool_use', id, name: 'Bash', input: { command: 'ls' } }] }
        });
    const result = (id: string, content: unknown, s: number, isError = false) =>
        JSON.stringify({
            type: 'user',
            timestamp: stamp(s),
            message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content, is_error: isError }] }
        });
    const lines42 = Array.from({ length: 42 }, (_, i) => `line ${i}`).join('\n');
    const huge = Array.from({ length: 5000 }, (_, i) => `a long line ${i} `.repeat(4)).join('\n');
    const image = [{ type: 'text', text: 'seen' }, { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } }];
    writeFileSync(
        path,
        [
            call('t42', 1), result('t42', lines42, 2),
            call('terr', 3), result('terr', 'boom', 4, true),
            call('timg', 5), result('timg', image, 6),
            call('tempty', 7), result('tempty', '', 8),
            call('thuge', 9), result('thuge', huge, 10),
            call('tlate', 11)
        ].join('\n') + '\n'
    );
    const first = await readTurns(path, 'claude', 0);
    out(
        'C15 tool turns (id, ok, lines, cut, text length)',
        first.turns.map((turn: any) => [
            turn.tool.id,
            turn.tool.ok,
            turn.tool.result?.lines ?? null,
            turn.tool.result?.cut ?? null,
            turn.tool.result?.text.length ?? null
        ])
    );
    const words = (lines: number, ok: boolean) => (ok ? plural('sessions.turn_result', lines, lines) : t('sessions.turn_result_failed'));
    out(
        'C15 result heads',
        first.turns.filter((turn: any) => (turn.tool.result ?? null) !== null).map((turn: any) => words(turn.tool.result.lines, turn.tool.ok))
    );
    const size = readFileSync(path).length;
    appendFileSync(path, result('tlate', 'late result', 12) + '\n');
    const tail = await readTurns(path, 'claude', size);
    out('C15 later tail read', { turns: tail.turns.length, results: tail.results });
});

await run('C16', async () => {
    const path = join(dir, 'brief.jsonl');
    writeFileSync(
        path,
        [
            JSON.stringify({ type: 'user', timestamp: stamp(0), message: { role: 'user', content: 'You are the builder of a piece of research code.' } }),
            JSON.stringify({ type: 'user', timestamp: stamp(1), isMeta: true, origin: { kind: 'coordinator' }, message: { role: 'user', content: 'The coordinator sent a message while you were working: go on' } }),
            JSON.stringify({ type: 'assistant', timestamp: stamp(2), message: { role: 'assistant', content: [{ type: 'tool_use', id: 'tx', name: 'Bash', input: {} }] } }),
            JSON.stringify({ type: 'user', timestamp: stamp(3), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'tx', content: 'SECRET RESULT TEXT' }] } })
        ].join('\n') + '\n'
    );
    const id = 'cccccccc-0000-4000-8000-000000000003';
    const parentPath = join(dir, `${id}.jsonl`);
    writeFileSync(
        parentPath,
        [
            JSON.stringify({ type: 'user', timestamp: stamp(0), origin: { kind: 'human' }, message: { role: 'user', content: 'go' } }),
            JSON.stringify({ type: 'assistant', timestamp: stamp(1), message: { role: 'assistant', content: [{ type: 'tool_use', id: 'tagent', name: 'Agent', input: { description: 'build', subagent_type: 'general-purpose' } }] } }),
            JSON.stringify({ type: 'user', timestamp: stamp(2), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'tagent', content: 'done' }] }, toolUseResult: { status: 'completed', agentId: 'abrief', totalTokens: 1 } })
        ].join('\n') + '\n'
    );
    mkdirSync(join(dir, id, 'subagents'), { recursive: true });
    writeFileSync(join(dir, id, 'subagents', 'agent-abrief.jsonl'), readFileSync(path));
    const record = { ...readSession(parentPath), title: 'T', cwd: '/w', started: 's' };
    const response = await handleTranscript(
        new Request(`http://oculus.test/api/transcript?id=${record.id}&agent=tagent&format=markdown`),
        { recordFor: () => record, catalogFor: () => textCatalog(config) }
    );
    const text = await response.text();
    out('C16 export', JSON.stringify(text));
    out('C16 export holds the result text', text.includes('SECRET RESULT TEXT'));
});

await run('C9', () => {
    const path = join(dir, 'many.jsonl');
    const lines: string[] = [];
    for (let i = 0; i < 230; i += 1) {
        lines.push(JSON.stringify({ type: 'user', timestamp: stamp(i * 10), origin: { kind: 'human' }, message: { role: 'user', content: `prompt ${i}` } }));
        lines.push(JSON.stringify({ type: 'assistant', timestamp: stamp(i * 10 + 1), message: { id: `m${i}`, role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'tool_use', id: `t${i}`, name: 'Bash', input: {} }], usage: { input_tokens: 10, output_tokens: 5 } } }));
    }
    writeFileSync(path, lines.join('\n') + '\n');
    const turns = readSession(path).turns;
    out('C9 turns, first prompt kept, last, tools of each', [
        turns.length,
        turns[0]?.prompt,
        turns.at(-1)?.prompt,
        [...new Set(turns.map((turn: any) => turn.tools))]
    ]);
});

await run('C10', async () => {
    const { aimedRow } = await import(join(WT, 'src/lib/views/sessions/terminal/transcript/turn-rows.ts'));
    const old = stamp(5);
    const turns = [{ role: 'user', at: stamp(100) }];
    const rows = [{ kind: 'said', key: 'k100', turn: turns[0] }];
    out('C10 aim older than the turns held, file read from byte 4096', aimedRow(rows, turns, 4096, old));
    const back = [{ role: 'user', at: old }, ...turns];
    const backRows = [{ kind: 'said', key: 'k5', turn: back[0] }, ...rows];
    out('C10 after reading back to the start', aimedRow(backRows, back, 0, old));
    out('C10 a prompt the transcript does not hold', aimedRow(backRows, back, 0, stamp(7)));
});

await run('C12 and C21', () => {
    const store = scratch('o223-agent-');
    const id = 'bbbbbbbb-0000-4000-8000-000000000002';
    const path = join(store, `${id}.jsonl`);
    const sub = join(store, id, 'subagents');
    mkdirSync(sub, { recursive: true });
    const callLine = (tool: string, model?: string) =>
        JSON.stringify({ type: 'assistant', timestamp: stamp(1), message: { role: 'assistant', content: [{ type: 'tool_use', id: tool, name: 'Agent', input: { description: tool, subagent_type: 'general-purpose', ...(model ? { model } : {}) } }] } });
    const answer = (tool: string, agentId: string, tokens: number) =>
        JSON.stringify({ type: 'user', timestamp: stamp(2), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: tool, content: 'done' }] }, toolUseResult: { status: 'completed', agentId, totalTokens: tokens } });
    const said = JSON.stringify({ type: 'user', timestamp: stamp(0), origin: { kind: 'human' }, message: { role: 'user', content: 'go' } });
    writeFileSync(path, [said, callLine('tmiss', 'sonnet'), answer('tmiss', 'amiss', 1234), callLine('tgrow'), answer('tgrow', 'agrow', 0)].join('\n') + '\n');
    const usageLine = (mid: string, n: number) =>
        JSON.stringify({ type: 'assistant', timestamp: stamp(3), message: { id: mid, role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'text', text: 'x' }], usage: { input_tokens: n, output_tokens: n } } });
    writeFileSync(join(sub, 'agent-agrow.jsonl'), usageLine('g1', 100) + '\n' + usageLine('g1', 100) + '\n');
    const pick = (record: any, which: string) =>
        record.agents.filter((a: any) => a.id === which).map((a: any) => ({ model: a.model, tokens: a.tokens, cost: a.cost }));
    const first = readSession(path);
    out('C12 missing-file agent', pick(first, 'tmiss'));
    out('C21 growing agent first read (message g1 on two lines)', pick(first, 'tgrow'));
    appendFileSync(join(sub, 'agent-agrow.jsonl'), usageLine('g2', 50) + '\n');
    out('C21 growing agent second read', pick(readSession(path), 'tgrow'));
});

await run('C19', () => {
    const store = scratch('o223-codex-');
    const day = join(store, '2026', '12', '15');
    mkdirSync(day, { recursive: true });
    const tid = '01a0d526-dd5f-7053-99fb-1169dae5732c';
    const path = join(day, `rollout-2026-12-15T10-00-00-${tid}.jsonl`);
    const ev = (payload: unknown, s: number) => JSON.stringify({ timestamp: stamp(s), type: 'event_msg', payload });
    const usage = { input_tokens: 20201, cached_input_tokens: 12288, output_tokens: 408 };
    writeFileSync(
        path,
        [
            JSON.stringify({ timestamp: stamp(0), type: 'session_meta', payload: { id: tid, cwd: '/w' } }),
            JSON.stringify({ timestamp: stamp(0), type: 'turn_context', payload: { model: 'gpt-5.5', cwd: '/w' } }),
            ev({ type: 'task_started' }, 1),
            ev({ type: 'item_completed', item: { type: 'UserMessage', content: [{ type: 'text', text: 'codex prompt' }] } }, 1),
            ev({ type: 'item_completed', item: { type: 'CommandExecution' } }, 2),
            ev({ type: 'item_completed', item: { type: 'FileChange', changes: { '/w/x.txt': {} } } }, 3),
            ev({ type: 'token_count', info: { total_token_usage: usage, last_token_usage: usage } }, 4),
            ev({ type: 'task_complete', duration_ms: 125000 }, 5)
        ].join('\n') + '\n'
    );
    const record = readSession(path, store);
    out('C19 codex turns', record.turns);
    out('C19 codex files', record.files);
});

await run('C17', async () => {
    const { commandFolderOf, repositoryOf } = await import(join(WT, 'src/lib/server/machine/runs/commands/repo.ts'));
    const { handleCommandsGet, handleCommandsPost } = await import(join(WT, 'src/lib/server/machine/runs/commands/routes.ts'));
    const { defaultApprovalsPath } = await import(join(WT, 'src/lib/server/machine/approvals/approvals.ts'));
    const { fsWrites } = await import(join(WT, 'src/lib/server/core/json.ts'));
    const hub = join(homedir(), 'workspace/research-hub');
    const linfoot = join(hub, 'projects/manuscripts/linfoot-estimator');
    out('C17 linfoot-estimator, repositoryOf', repositoryOf(linfoot, [hub]));
    out('C17 linfoot-estimator, commandFolderOf', commandFolderOf === undefined ? 'no such function' : commandFolderOf(linfoot, [hub]));
    const realHome = process.env.HOME;
    process.env.HOME = scratch('o223-home-');
    const root = scratch('o223-cmd-');
    execFileSync('git', ['init', '-q', root]);
    writeFileSync(join(root, '.gitignore'), '');
    mkdirSync(join(root, '.oculus'));
    writeFileSync(join(root, '.oculus', 'commands.yml'), 'commands:\n  - name: repo-build\n    run: make\n');
    const plain = join(root, 'proj');
    mkdirSync(join(plain, '.oculus'), { recursive: true });
    writeFileSync(join(plain, 'project.yml'), 'title: x\n');
    writeFileSync(join(plain, '.oculus', 'commands.yml'), 'commands:\n  - name: hello\n    run: echo hi\n');
    const empty = join(root, 'empty');
    mkdirSync(empty);
    writeFileSync(join(empty, 'project.yml'), 'title: y\n');
    const asFolder = join(root, 'folderyml');
    mkdirSync(join(asFolder, 'project.yml'), { recursive: true });
    const asLink = join(root, 'linkyml');
    mkdirSync(asLink);
    symlinkSync(join(plain, 'project.yml'), join(asLink, 'project.yml'));
    const options = {
        rootsFor: () => [root],
        approvalsFor: () => defaultApprovalsPath(),
        configFor: () => config,
        engineFor: () => engineDir(),
        writes: fsWrites(),
        changes: { file: join(process.env.HOME, 'changes.jsonl'), keep: 100, writes: fsWrites() }
    };
    const get = async (folder: string) => {
        const response = await handleCommandsGet(new Request(`http://127.0.0.1:8791/api/commands?repo=${encodeURIComponent(folder)}`), options);
        const body = (await response.json()) as any;
        return `${response.status} ${JSON.stringify(body.error ?? { commands: body.commands?.map((c: any) => `${c.name} (${c.source})`), findings: body.findings })}`;
    };
    out('C17 the repository top', await get(root));
    out('C17 project folder inside the repository, with its file', await get(plain));
    out('C17 project folder with no file', await get(empty));
    out('C17 project.yml a folder', await get(asFolder));
    out('C17 project.yml a link', await get(asLink));
    const token = 'case token';
    const response = await handleCommandsPost(
        new Request('http://127.0.0.1:8791/api/commands', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-oculus-token': token },
            body: JSON.stringify({ action: 'save', repo: empty, command: { name: 'build', run: 'make' } })
        }),
        token,
        options
    );
    out('C17 Add Command... in the project folder with no file', `${response.status} ${await response.text()}`);
    const read = (path: string) => {
        try {
            return readFileSync(path, 'utf8').split('\n').filter((l) => !l.startsWith('#')).join('|');
        } catch {
            return 'no file';
        }
    };
    out('C17 the file it wrote', read(join(empty, '.oculus', 'commands.yml')));
    out('C17 the repository file after it', read(join(root, '.oculus', 'commands.yml')));
    out('C17 the folder now', await get(empty));
    out('C17 add tip', t('commands.add_tip'));
    process.env.HOME = realHome;
});

await run('C18', async () => {
    const { readCommandList } = await import(join(WT, 'src/lib/state/sessions/terminal/commands/command-list.ts'));
    const real = globalThis.fetch;
    try {
        globalThis.fetch = (() => Promise.reject(new TypeError('fetch failed'))) as typeof fetch;
        out('C18 a fetch that throws', await readCommandList('/w/proj'));
        const refusal = JSON.stringify({ error: 'repo is not a served root or a git repository' });
        globalThis.fetch = (() => Promise.resolve(new Response(refusal, { status: 400 }))) as typeof fetch;
        out('C18 a 400 answer', await readCommandList('/w/proj'));
    } finally {
        globalThis.fetch = real;
    }
    out('C18 the words drawn', t('commands.unreachable'));
});

process.env.GIT_CONFIG_GLOBAL = '/dev/null';
process.env.GIT_CONFIG_SYSTEM = '/dev/null';
const { handleGit } = await imp('src/lib/server/git/git-routes.ts');
const { mintToken } = await imp('src/lib/server/core/auth.ts');
const { gitCredentials } = await imp('src/lib/server/core/git/credentials.ts');
const { readState } = await imp('src/lib/server/core/git/state.ts');
const limited = await imp('src/lib/state/sources/repositories/changes/limited.ts');
const folds = await imp('src/lib/views/shared/sessions/sections/changes/changes-folds.ts');
const { changesViewOf } = await imp('src/lib/views/shared/sessions/sections/session-sections.ts');
const credentials = gitCredentials(() => []);
const token = mintToken();
const git = (repo: string, ...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: repo, encoding: 'utf8' }).trim();
const fresh = () => {
    const repo = scratch('o223-git-');
    git(repo, 'init', '-q', '-b', 'main');
    git(repo, 'config', 'user.name', 't');
    git(repo, 'config', 'user.email', 't@t');
    for (const f of ['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e f.txt']) writeFileSync(join(repo, f), 'one\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-q', '-m', 'First');
    for (const f of ['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e f.txt']) writeFileSync(join(repo, f), 'two\n');
    git(repo, 'add', 'a.txt', 'd.txt');
    return repo;
};
const post = async (repo: string, body: Record<string, unknown>) => {
    const request = new Request('http://127.0.0.1:8791/api/git', {
        method: 'POST',
        headers: { host: '127.0.0.1:8791', origin: 'http://127.0.0.1:8791', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', 'x-oculus-token': token },
        body: JSON.stringify({ root: repo, confirm: true, action: 'commit', message: 'M', ...body })
    });
    const response = await handleGit(request, token, { config, claudeBin: 'claude', rootsFor: () => [repo], credentials, trash: () => Promise.resolve() });
    const text = (await response.text()).replace(/\[main [0-9a-f]+\]/, '[main <hash>]').replace(/Date: [^\n]*\n/, '');
    return `${response.status} ${text.slice(0, 120)} | committed: ${git(repo, 'show', '--format=', '--name-only', 'HEAD').split('\n').join(',')} | status: ${git(repo, 'status', '--porcelain').split('\n').join(';')}`;
};
const file = (path: string) => ({ path, real: path, edited: true, tool: 'Edit', count: 1, last: null });
const heldRows = (state: any) => Object.values(state.held as Record<string, number>).reduce((a, b) => a + b, 0);
/** What ChangesSection draws for a session over `repo`, as session-changes.svelte.ts derives it. */
async function section(repo: string | null, edited: ReturnType<typeof file>[], scope: 'session' | 'all') {
    const whole = repo === null ? null : limited.limitedGit((await readState(credentials, repo, textCatalog(config), '')).state, '', null);
    const paths = folds.sessionPaths(edited, whole?.top ?? '');
    const listed = whole === null ? null : scope === 'session' ? limited.listedGit(whole, paths) : whole;
    const names = (list: { path: string }[] | undefined) => (list ?? []).map((e) => e.path);
    const hidden = scope === 'session' && whole !== null && listed !== null ? heldRows(whole) - heldRows(listed) : 0;
    const hiddenStaged = scope === 'session' && whole !== null && listed !== null ? whole.held.staged - listed.held.staged : 0;
    // CommitBox: the staged count, else the changed and untracked a commit with nothing staged takes.
    const taken = listed === null ? 0 : listed.staged.length === 0 ? listed.held.changes + listed.held.untracked : listed.staged.length;
    const commitPaths =
        scope === 'session' && listed !== null
            ? [...new Set(limited.entryPaths([...listed.staged, ...listed.unstaged, ...listed.untracked, ...listed.conflicted]))]
            : undefined;
    return {
        groups: listed === null ? null : { staged: names(listed.staged), changes: names(listed.unstaged), untracked: names(listed.untracked) },
        head: listed === null ? null : heldRows(listed),
        line: hidden > 0 ? plural('sessions.ch_hidden', hidden, hidden) : '',
        button: hiddenStaged > 0 && taken > 0 ? plural('git.commit_listed', taken, taken) : t('git.commit'),
        unchanged: folds.unchangedFiles(edited, whole).map((f: { path: string }) => (repo === null ? f.path : f.path.replace(repo, '<repo>'))),
        commitPaths
    };
}

await run('C1', async () => {
    const repo = fresh();
    const mine = await section(repo, [file(join(repo, 'a.txt')), file(join(repo, 'b.txt'))], 'session');
    out('C1 Only this session', mine);
    out('C1 Commit under Only this session', await post(repo, { listed: mine.commitPaths }));
});
await run('C1 all', async () => {
    const other = fresh();
    out('C1 All changes', await section(other, [file(join(other, 'a.txt')), file(join(other, 'b.txt'))], 'all'));
    out('C1 Commit under All changes', await post(other, {}));
});
await run('C2 to C4, C20', async () => {
    const repo = fresh();
    git(repo, 'add', 'a.txt');
    git(repo, 'commit', '-q', '-m', 'Only a', '--', 'a.txt');
    out('C2 every edited file committed', await section(repo, [file(join(repo, 'a.txt'))], 'session'));
    const outside = join(scratch('o223-out-'), 'x.txt');
    writeFileSync(outside, 'x\n');
    const c3 = await section(repo, [file(join(repo, 'b.txt')), file(outside)], 'session');
    out('C3 a file outside the repository', { ...c3, unchanged: c3.unchanged.map((p: string) => p.replace(/^.*o223-out-[^/]*/, '<tmp>')) });
    out('C4 no edited file', await section(repo, [], 'session'));
    out('C20 no repository', await section(null, [file('/w/x.txt'), file('/w/y.txt')], 'session'));
});
await run('C2 rows', () => {
    const folded = new Set<string>();
    const isFolded = (id: string) => folded.has(id);
    const ask = { unchanged: ['/w/a.txt'], git: null, root: '/w', mode: 'list', folded: isFolded, owners: null };
    out('C2 rows, the unchanged row closed', folds.changesRows(ask));
    folded.add('changes:unchanged:open');
    out('C2 rows once opened', folds.changesRows(ask));
    out('C2 row words', [t('sessions.ch_unchanged'), t('sessions.ch_scope_session'), t('sessions.ch_scope_all'), t('repositories.group_by_owner')]);
});
for (const [name, body] of [
    ['C5 listed with folder', { listed: ['a.txt'], folder: 'x' }],
    ['C5 listed []', { listed: [] }],
    ['C5 listed, b.txt not staged', { listed: ['a.txt', 'b.txt'] }],
    ['C5 listed outside the root', { listed: ['../x.txt'] }],
    ['C5 listed twice', { listed: ['a.txt', 'a.txt'] }],
    ['C5 listed and amend', { listed: ['a.txt'], amend: true }]
] as const) {
    await run(name, async () => out(name, await post(fresh(), body)));
}
await run('C5 listed with a space', async () => {
    const repo = fresh();
    git(repo, 'add', 'e f.txt');
    out('C5 listed with a space', await post(repo, { listed: ['e f.txt'] }));
});
await run('C5 listed during a merge', async () => {
    const repo = fresh();
    git(repo, 'commit', '-q', '-m', 'Base');
    git(repo, 'switch', '-q', '-c', 'other');
    writeFileSync(join(repo, 'a.txt'), 'theirs\n');
    git(repo, 'commit', '-q', '-am', 'Theirs');
    git(repo, 'switch', '-q', 'main');
    writeFileSync(join(repo, 'a.txt'), 'ours\n');
    git(repo, 'commit', '-q', '-am', 'Ours');
    try {
        execFileSync('git', ['merge', 'other'], { cwd: repo, stdio: 'ignore' });
    } catch {
        // the conflict leaves the merge in progress
    }
    writeFileSync(join(repo, 'b.txt'), 'three\n');
    git(repo, 'add', 'b.txt');
    out('C5 listed during a merge', await post(repo, { listed: ['b.txt'] }));
});
await run('C5 stage-and-commit', async () => {
    const repo = fresh();
    git(repo, 'reset', '-q');
    const listed = limited.listedGit(
        limited.limitedGit((await readState(credentials, repo, textCatalog(config), '')).state, '', null),
        new Set(['a.txt', 'b.txt'])
    );
    const stage = limited.commitStage(listed, true, null);
    out('C5 listed, nothing staged: what stage-and-commit stages', stage);
    const calls: string[] = [];
    const store = {
        message: () => 'M',
        stageAll: async () => (calls.push('stageAll'), true),
        stageListed: async () => (calls.push('stageListed'), true),
        stagePaths: async (root: string, paths: string[]) => {
            calls.push(`stagePaths ${paths.join(',')}`);
            git(root, 'add', '--', ...paths);
            return true;
        },
        commit: async () => (calls.push('commit'), true),
        commitFolder: async () => (calls.push('commitFolder'), true),
        commitListed: async (root: string, paths: string[]) => {
            calls.push(`commitListed ${paths.join(',')}`);
            return (await post(root, { listed: paths })).startsWith('200');
        }
    };
    const went = await limited.stageAndCommit(store, { root: repo, folder: '', listed: ['a.txt', 'b.txt'] }, 'commit', stage);
    out('C5 listed, nothing staged: stage-and-commit', {
        went,
        calls,
        committed: git(repo, 'show', '--format=', '--name-only', 'HEAD').split('\n'),
        status: git(repo, 'status', '--porcelain').split('\n')
    });
});

await run('C6', () => {
    out('C6 saved owner "yes", scope 3', changesViewOf({ mode: 'tree', owner: 'yes', scope: 3 }));
    out('C6 saved owner true, scope all', changesViewOf({ owner: true, scope: 'all' }));
    out('C6 nothing saved', changesViewOf(undefined));
});

// Repair round 1.

await run('R1 B2', () => {
    // A repository of 250 changed paths; the channel cut the list at 200. The session edited
    // three of them, f240.txt past the cut.
    const entry = (n: number) => ({ path: `f${String(n).padStart(3, '0')}.txt`, status: 'M' });
    const all = Array.from({ length: 250 }, (_, n) => entry(n));
    const held = { staged: 0, changes: 250, untracked: 0, merge: 0 };
    const channel = {
        branch: 'main', ahead: 0, behind: 0, detached: false,
        staged: [], unstaged: all.slice(0, 200), untracked: [], conflicted: [], held,
        untrackedByFolder: [], sequence: '', mergeMessage: '', remotes: [], stashes: [], tags: [],
        log: [], branches: [], worktrees: [], worktreesDir: 'trees', ignoresWorktrees: true,
        top: '/r', inWorkspace: true, upstream: false, present: true, repository: true, error: null
    };
    const edited = ['f010.txt', 'f150.txt', 'f240.txt'].map((name) => file(`/r/${name}`));
    const names = (list: { path: string }[]) => list.map((one) => one.path);
    const reading = limited.limitedGit(channel, '', null);
    out('R1 B2 while the uncut read is out: wantsUncut', limited.wantsUncut(reading));
    out('R1 B2 while the uncut read is out: unchanged', names(folds.unchangedFiles(edited, reading)));
    const lists = { staged: [], unstaged: all, untracked: [], conflicted: [], held };
    const landed = limited.limitedGit(channel, '', lists);
    out('R1 B2 once the read landed: wantsUncut', limited.wantsUncut(landed));
    out('R1 B2 once the read landed: unchanged', names(folds.unchangedFiles(edited, landed)));
    const failed = limited.limitedGit(
        channel,
        '',
        limited.uncutLanded(limited.uncutStarted(undefined, ''), '', { lists: null, failure: 'x' }).lists
    );
    out('R1 B2 once the read failed: unchanged', names(folds.unchangedFiles(edited, failed)));
});

await run('R1 B1', async () => {
    const { createAgentUsages, settleAgentUsage } = await import(
        join(WT, 'src/lib/server/sessions/stores/agent-usage.ts')
    );
    const { foldFrom } = await import(join(WT, 'src/lib/server/sessions/stores/transcripts.ts'));
    const { messagePrice } = await import(join(WT, 'src/lib/server/sessions/stores/prices.ts'));
    const store = scratch('o223-fg-');
    const id = 'dddddddd-0000-4000-8000-000000000004';
    const path = join(store, `${id}.jsonl`);
    const sub = join(store, id, 'subagents');
    mkdirSync(sub, { recursive: true });
    const call = (tool: string) =>
        JSON.stringify({ type: 'assistant', timestamp: stamp(1), message: { role: 'assistant', content: [{ type: 'tool_use', id: tool, name: 'Agent', input: { description: tool, subagent_type: 'general-purpose' } }] } });
    const said = JSON.stringify({ type: 'user', timestamp: stamp(0), origin: { kind: 'human' }, message: { role: 'user', content: 'go' } });
    // Three foreground agents still working: no result of their call yet.
    writeFileSync(path, [said, call('tfg'), call('tbad'), call('tnoid')].join('\n') + '\n');
    const u1 = { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 2000, cache_creation_input_tokens: 1000 };
    const u2 = { input_tokens: 10, output_tokens: 20 };
    const line = (mid: string, usage: unknown, text: string) =>
        JSON.stringify({ type: 'assistant', timestamp: stamp(3), message: { id: mid, role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'text', text }], usage } });
    // Message m1 is written on two lines, as Claude Code writes one line per content block.
    writeFileSync(join(sub, 'agent-afg.jsonl'), [line('m1', u1, 'a'), line('m1', u1, 'b'), line('m2', u2, 'c')].join('\n') + '\n');
    writeFileSync(join(sub, 'agent-afg.meta.json'), JSON.stringify({ agentType: 'general-purpose', toolUseId: 'tfg' }));
    writeFileSync(join(sub, 'agent-abad.jsonl'), line('m3', u2, 'd') + '\n');
    writeFileSync(join(sub, 'agent-abad.meta.json'), '{"toolUseId": "tbad"');
    writeFileSync(join(sub, 'agent-anoid.jsonl'), line('m4', u2, 'e') + '\n');
    writeFileSync(join(sub, 'agent-anoid.meta.json'), JSON.stringify({ agentType: 'general-purpose' }));
    const figures = (record: any) =>
        Object.fromEntries(record.agents.map((a: any) => [a.id, { agentId: a.agentId, model: a.model, tokens: a.tokens, cost: a.cost }]));
    out('R1 B1 readSession, the three running agents', figures(readSession(path)));
    const price = (u: any) => messagePrice('claude-opus-5-5', { input: u.input_tokens, output: u.output_tokens, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0, cacheWrite1h: 0 });
    out('R1 B1 expected tokens and cost of afg (m1 once, m2)', { tokens: 100 + 50 + 2000 + 1000 + 10 + 20, cost: price(u1) + price(u2) });
    // One reader kept across two scans, as a sessions watch keeps it: the meta file is overwritten
    // between them, and the second scan still links by what the first read.
    const usages = createAgentUsages(foldFrom);
    const acc = { tool: 'claude', path, id };
    const first = readSession(path);
    settleAgentUsage(acc, first, usages);
    out('R1 B1 first scan with a kept reader', figures(first).tfg);
    writeFileSync(join(sub, 'agent-afg.meta.json'), 'not json');
    const second = readSession(path);
    out('R1 B1 second scan, a fresh reader of its own (readSession)', figures(second).tfg);
    settleAgentUsage(acc, second, usages);
    out('R1 B1 second scan, meta file overwritten in between', figures(second).tfg);
});

await run('R1 S3 Details', () => {
    // The session is still being written, so both trees read the same first 9,000,000 bytes of it,
    // cut at the last whole line, from a copy under TMPDIR.
    const bytes = readFileSync(PARENT).subarray(0, 9_000_000);
    const frozen = join(scratch('o223-details-'), '12d0cdec-45cd-4920-b6c9-132aad2c914f.jsonl');
    writeFileSync(frozen, bytes.subarray(0, bytes.lastIndexOf(10) + 1));
    out('R1 S3 bytes read', bytes.lastIndexOf(10) + 1);
    const ids: string[] = [];
    for (const line of readFileSync(frozen, 'utf8').split('\n')) {
        if (!line.includes('"assistant"')) continue;
        const r = JSON.parse(line);
        if (r.type === 'assistant' && r.message?.usage !== undefined) ids.push(r.message.id);
    }
    out('R1 S3 assistant lines with usage, and distinct message ids', [ids.length, new Set(ids).size]);
    const record = readSession(frozen);
    out('R1 S3 Details tokens of session 12d0cdec', record.tokens);
    out('R1 S3 Details cache rewrites of session 12d0cdec', record.cache.busts);
    out('R1 S3 Details as drawn', [
        t('sessions.tok_in', compactCount(record.tokens.input)),
        t('sessions.tok_out', compactCount(record.tokens.output)),
        t('sessions.tok_think', compactCount(record.tokens.thinking)),
        plural('sessions.cache_busts', record.cache.busts, record.cache.busts)
    ]);
});
```

### First run on the unchanged tree (`base`), `.agents/scratch/cases-base.txt`

A case whose code the step adds prints what it threw; that run is its proof that the tree lacked the behaviour. Every case of the brief is in it: C1 to C21 (C1 with C1 all, C2 to C4 with C20, C2 rows, C12 with C21, C14 with C14 another session).

```
C7 record keys holding timeline or turns: ["timeline"]
C7: threw timelineRows is not a function
C8 library: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/node_modules/@pydantic/genai-prices/dist/index.cjs
C8: threw Cannot find module '/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base/src/lib/server/sessions/stores/prices.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/O223-cases.ts
C11 agent transcript messages: 132
C11 agent sums by kind, once per message.id: {"input":266,"output":126811,"cacheRead":25359833,"cacheWrite5m":491798,"cacheWrite1h":0}
C11 sum of all kinds: 25978708
C11 agent row record: {"model":null,"status":"done","resultChars":147}
C11: threw modelName is not a function
C13 first two turns: [{"role":"tool","text":""},{"role":"tool","text":""}]
C13 turns holding "The coordinator sent": []
C14 peer senders that are agents of the session: 18
C14 parent turns that are messages or hold a peer line, by role and sender: []
C14 peers of other sessions, turns: []
C15 tool turns (id, ok, lines, cut, text length): [["t42",true,null,null,null],["terr",false,null,null,null],["timg",true,null,null,null],["tempty",true,null,null,null],["thuge",true,null,null,null],["tlate",null,null,null,null]]
C15 result heads: []
C15 later tail read: {"turns":0,"results":{"tlate":true}}
C16 export: "# T\n\n- Session: cccccccc-0000-4000-8000-000000000003\n- Agent: claude\n- Folder: /w\n- Started: s\n\n- Bash:  (ok)\n"
C16 export holds the result text: false
C9: threw Cannot read properties of undefined (reading 'length')
C10: threw aimedRow is not a function
C12 missing-file agent: [{"model":"sonnet","tokens":1234}]
C21 growing agent first read (message g1 on two lines): [{"model":null,"tokens":0}]
C21 growing agent second read: [{"model":null,"tokens":0}]
C19 codex turns: undefined
C19 codex files: [{"path":"/w/x.txt","tool":"FileChange","count":1,"last":"2025-12-15T12:00:03.000Z"}]
C17 linfoot-estimator, repositoryOf: {"error":"repo is not a served root or a git repository"}
C17 linfoot-estimator, commandFolderOf: no such function
C17 the repository top: 200 {"commands":["repo-build (file)"],"findings":[]}
C17 project folder inside the repository, with its file: 400 "repo is not a served root or a git repository"
C17 project folder with no file: 400 "repo is not a served root or a git repository"
C17 project.yml a folder: 400 "repo is not a served root or a git repository"
C17 project.yml a link: 400 "repo is not a served root or a git repository"
C17 Add Command... in the project folder with no file: 400 {"error":"repo is not a served root or a git repository"}
C17 the file it wrote: no file
C17 the repository file after it: commands:|  - name: repo-build|    run: make|
C17 the folder now: 400 "repo is not a served root or a git repository"
C17 add tip: Add a command to this repository's .oculus/commands.yml
C18: threw Cannot find module '/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base/src/lib/state/sessions/terminal/commands/command-list.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/O223-cases.ts
C1: threw folds.sessionPaths is not a function
C1 all: threw folds.sessionPaths is not a function
C2 to C4, C20: threw folds.sessionPaths is not a function
C2 rows: threw Cannot read properties of undefined (reading 'map')
C5 listed with folder: 400 {"error":"no changes added to commit (use \"git add\" and/or \"git commit -a\")"} | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed []: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed, b.txt not staged: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed outside the root: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed twice: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed and amend: 200 {"ok":true,"output":"[main <hash>] M\n Date: Wed Dec 16 13:21:08 2026 +0100\n 5 files changed, 5 insertions(+)\n create  | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed with a space: 200 {"ok":true,"output":"[main <hash>] M\n 3 files changed, 3 insertions(+), 3 deletions(-)\n"} | committed: a.txt,d.txt,e f.txt | status: M b.txt; M c.txt
C5 listed during a merge: 400 {"error":"Exiting because of an unresolved conflict."} | committed: a.txt | status: UU a.txt;M  b.txt;M  c.txt;M  "e f.txt"
C5 stage-and-commit: threw limited.listedGit is not a function
C6 saved owner "yes", scope 3: {"mode":"tree","picked":[]}
C6 saved owner true, scope all: {"mode":"list","picked":[]}
C6 nothing saved: {"mode":"list","picked":[]}
R1 B2 while the uncut read is out: wantsUncut: true
R1 B2: threw folds.unchangedFiles is not a function
R1 B1: threw Cannot find module '/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base/src/lib/server/sessions/stores/agent-usage.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/O223-cases.ts
R1 S3 bytes read: 8999873
R1 S3 assistant lines with usage, and distinct message ids: [321,175]
R1 S3 Details tokens of session 12d0cdec: {"input":810,"output":445853,"cacheRead":76216747,"cacheCreation":2463139,"thinking":62315}
R1 S3 Details cache rewrites of session 12d0cdec: 15
R1 S3 Details as drawn: ["in 810","out 446k","thinking 62k","15 busts"]
```

### First run of the round's cases on the pre-fix tree (`prefix`), its R1 lines (`grep "^R1" .agents/scratch/cases-prefix.txt`)

```
R1 B2 while the uncut read is out: wantsUncut: true
R1 B2 while the uncut read is out: unchanged: ["/r/f240.txt"]
R1 B2 once the read landed: wantsUncut: false
R1 B2 once the read landed: unchanged: []
R1 B2 once the read failed: unchanged: ["/r/f240.txt"]
R1 B1 readSession, the three running agents: {"tnoid":{"agentId":"","model":null},"tbad":{"agentId":"","model":null},"tfg":{"agentId":"","model":null}}
R1 B1 expected tokens and cost of afg (m1 once, m2): {"tokens":3180,"cost":0.007240000000000001}
R1 B1 first scan with a kept reader: {"agentId":"","model":null}
R1 B1 second scan, a fresh reader of its own (readSession): {"agentId":"","model":null}
R1 B1 second scan, meta file overwritten in between: {"agentId":"","model":null}
R1 S3 bytes read: 8999873
R1 S3 assistant lines with usage, and distinct message ids: [321,175]
R1 S3 Details tokens of session 12d0cdec: {"input":434,"output":192082,"cacheRead":40702038,"cacheCreation":1291333,"thinking":28739}
R1 S3 Details cache rewrites of session 12d0cdec: 7
R1 S3 Details as drawn: ["in 434","out 192k","thinking 29k","7 busts"]
```

### The run on the built tree, `.agents/scratch/cases-final.txt`

Every case meets the brief. The numbers of C7, C11 and C14 come from session 12d0cdec, which is still being written, so they differ from run to run; C7's rows run to 16 Dec 11:29 for that reason.

```
C7 record keys holding timeline or turns: ["turns"]
C7 turns: 15
C7 rows (date line, clock, minutes, tools, files, cost, first line): ["[Tue 15 Dec] 15:50 1 min, 4 tools, 0 files, $0.63 | Can you check:","15:52 1 min, 5 tools, 0 files, $0.30 | See: file:///Users/axelfaes/Downloads/JN","16:32 6 min, 23 tools, 2 files, $2.14 | Lets try B","16:40 1 min, 4 tools, 0 files, $0.78 | 1. (a)","16:40 4 min, 15 tools, 2 files, $1.69 | Confirm","18:34 1 min, 2 tools, 0 files, $2.66 | Dude, yes approved","18:35 1 min, 0 tools, 0 files, $0.08 | Are you kidding me!","18:35 15 min, 66 tools, 4 files, $7.36 | I TOLD YOU TO GET STARTED. GO","20:58 1 min, 1 tools, 0 files, $0.13 | Can you pause the builder","20:58 1 min, 2 tools, 0 files, $0.20 | Can you pause the agent","21:35 2 min, 6 tools, 0 files, $0.69 | Please resume","21:40 5 min, 19 tools, 0 files, $3.43 | How are the results so far?","[Wed 16 Dec] 00:57 202 min, 3 tools, 0 files, $0.16 | Please pause the agent","10:55 2 min, 6 tools, 0 files, $1.54 | please resume","11:29 53 min, 20 tools, 0 files, $1.86 | How long would a full run take?"]
C7 rewrite tooltips: ["16:32: prompt cache rewritten twice, 58k tokens","16:40: prompt cache rewritten once, 45k tokens","18:34: prompt cache rewritten once, 303k tokens","18:35: prompt cache rewritten once, 124k tokens","21:40: prompt cache rewritten once, 128k tokens","10:55: prompt cache rewritten once, 137k tokens"]
C7 the 16:32 turn usage, one entry per model: [{"model":"claude-opus-5-5","input":48,"output":15944,"cacheRead":4064726,"cacheWrite":125535,"cacheWrite1h":125535}]
C7 the 16:32 turn rewrites: {"count":2,"tokens":57679}
C8 Opus 5.5 turn costs (first three): [0.6302872,0.29891840000000003,2.1362972000000005]
C8 library: <tree>/node_modules/@pydantic/genai-prices/dist/index.cjs
C8 opus 5.5, 46352 written at 5 min: 0.234
C8 opus 5.5, 46352 written at 1 h: 0.373056
C8 a model the library does not know: null
C11 agent transcript messages: 132
C11 agent sums by kind, once per message.id: {"input":266,"output":126811,"cacheRead":25359833,"cacheWrite5m":491798,"cacheWrite1h":0}
C11 sum of all kinds: 25978708
C11 agent row record: {"model":"claude-opus-5-5","tokens":25978708,"cost":10.068240600000001,"status":"done"}
C11 agent row meta as AgentRows draws it: ["Opus 5.5","26M tokens","$10.07"]
C13 first two turns: [{"role":"message","from":"brief","text":"You are the builder of a piece of research code. First read "},{"role":"tool","from":null,"text":""}]
C13 turns holding "The coordinator sent": [{"role":"message","from":"coordinator"}]
C14 peer senders that are agents of the session: 18
C14 parent turns that are messages or hold a peer line, by role and sender: []
C14 peers of other sessions, turns: [{"role":"message","from":"aaaaaaaa-0000-4000-8000-000000000001"},{"role":"message","from":"The other session"}]
C15 tool turns (id, ok, lines, cut, text length): [["t42",true,42,false,325],["terr",false,1,false,4],["timg",true,1,false,4],["tempty",true,0,false,0],["thuge",true,5000,true,20000],["tlate",null,null,null,null]]
C15 result heads: ["Result, 42 lines","Result, failed","Result, 1 line","Result, 0 lines","Result, 5000 lines"]
C15 later tail read: {"turns":0,"results":{"tlate":{"ok":true,"result":{"text":"late result","lines":1,"cut":false}}}}
C16 export: "# T\n\n- Session: cccccccc-0000-4000-8000-000000000003\n- Agent: claude\n- Folder: /w\n- Started: s\n\n## Brief 2025-12-15T12:00:00.000Z\n\n> You are the builder of a piece of research code.\n\n## From the coordinator 2025-12-15T12:00:01.000Z\n\n> The coordinator sent a message while you were working: go on\n\n- Bash:  (ok)\n"
C16 export holds the result text: false
C9 turns, first prompt kept, last, tools of each: [200,"prompt 30","prompt 229",[1]]
C10 aim older than the turns held, file read from byte 4096: older
C10 after reading back to the start: {"key":"k5"}
C10 a prompt the transcript does not hold: null
C12 missing-file agent: [{"model":"sonnet","tokens":1234}]
C21 growing agent first read (message g1 on two lines): [{"model":"claude-opus-5-5","tokens":200,"cost":0.0024000000000000002}]
C21 growing agent second read: [{"model":"claude-opus-5-5","tokens":300,"cost":0.0036000000000000003}]
C19 codex turns: [{"prompt":"codex prompt","start":"2025-12-15T12:00:01.000Z","ms":125000,"tools":1,"files":["/w/x.txt"],"usage":[{"model":"gpt-5.5","input":7913,"output":408,"cacheRead":12288,"cacheWrite":0,"cacheWrite1h":0}],"rewrites":{"count":0,"tokens":0},"cost":0.057949}]
C19 codex files: [{"path":"/w/x.txt","tool":"FileChange","count":1,"last":"2025-12-15T12:00:03.000Z","edited":true,"real":"/w/x.txt"}]
C17 linfoot-estimator, repositoryOf: {"error":"repo is not a served root or a git repository"}
C17 linfoot-estimator, commandFolderOf: {"repo":"/Users/axelfaes/workspace/research-hub/projects/manuscripts/linfoot-estimator"}
C17 the repository top: 200 {"commands":["repo-build (file)"],"findings":[]}
C17 project folder inside the repository, with its file: 200 {"commands":["hello (file)"],"findings":[]}
C17 project folder with no file: 200 {"commands":[],"findings":[]}
C17 project.yml a folder: 400 "repo is not a served root or a git repository"
C17 project.yml a link: 400 "repo is not a served root or a git repository"
C17 Add Command... in the project folder with no file: 200 {"ok":true}
C17 the file it wrote: commands:|  - name: build|    run: make|
C17 the repository file after it: commands:|  - name: repo-build|    run: make|
C17 the folder now: 200 {"commands":["build (file)"],"findings":[]}
C17 add tip: Add a command to this folder's .oculus/commands.yml
C18 a fetch that throws: {"commands":[],"findings":[],"unreached":true}
C18 a 400 answer: {"commands":[],"findings":[{"file":"/w/proj","field":"","message":"repo is not a served root or a git repository"}],"unreached":false}
C18 the words drawn: Server not reachable
C1 Only this session: {"groups":{"staged":["a.txt"],"changes":["b.txt"],"untracked":[]},"head":2,"line":"3 other changed files not shown","button":"Commit 1 file","unchanged":[],"commitPaths":["a.txt","b.txt"]}
C1 Commit under Only this session: 200 {"ok":true,"output":"[main <hash>] M\n 1 file changed, 1 insertion(+), 1 deletion(-)\n"} | committed: a.txt | status: M b.txt; M c.txt;M  d.txt; M "e f.txt"
C1 All changes: {"groups":{"staged":["a.txt","d.txt"],"changes":["b.txt","c.txt","e f.txt"],"untracked":[]},"head":5,"line":"","button":"Commit","unchanged":[]}
C1 Commit under All changes: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C2 every edited file committed: {"groups":{"staged":[],"changes":[],"untracked":[]},"head":0,"line":"4 other changed files not shown","button":"Commit","unchanged":["<repo>/a.txt"],"commitPaths":[]}
C3 a file outside the repository: {"groups":{"staged":[],"changes":["b.txt"],"untracked":[]},"head":1,"line":"3 other changed files not shown","button":"Commit 1 file","unchanged":["<tmp>/x.txt"],"commitPaths":["b.txt"]}
C4 no edited file: {"groups":{"staged":[],"changes":[],"untracked":[]},"head":0,"line":"4 other changed files not shown","button":"Commit","unchanged":[],"commitPaths":[]}
C20 no repository: {"groups":null,"head":null,"line":"","button":"Commit","unchanged":["/w/x.txt","/w/y.txt"]}
C2 rows, the unchanged row closed: [{"id":"repository","parent":"head","open":true},{"id":"unchanged","parent":"head","open":false}]
C2 rows once opened: [{"id":"repository","parent":"head","open":true},{"id":"unchanged","parent":"head","open":true},{"id":"file:/w/a.txt","parent":"unchanged"}]
C2 row words: ["Touched, no change now","Only this session","All changes","Group by Owner"]
C5 listed with folder: 400 {"error":"A commit names a folder or a list of paths, not both"} | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed []: 400 {"error":"no changes added to commit (use \"git add\" and/or \"git commit -a\")"} | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed, b.txt not staged: 200 {"ok":true,"output":"[main <hash>] M\n 1 file changed, 1 insertion(+), 1 deletion(-)\n"} | committed: a.txt | status: M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed outside the root: 400 {"error":"The path ../x.txt is not inside the workspace"} | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed twice: 200 {"ok":true,"output":"[main <hash>] M\n 1 file changed, 1 insertion(+), 1 deletion(-)\n"} | committed: a.txt | status: M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed and amend: 200 {"ok":true,"output":"[main <hash>] M\n Date: Wed Dec 16 13:21:26 2026 +0100\n 5 files changed, 5 insertions(+)\n create  | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed with a space: 200 {"ok":true,"output":"[main <hash>] M\n 1 file changed, 1 insertion(+), 1 deletion(-)\n"} | committed: e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt
C5 listed during a merge: 400 {"error":"A commit of the listed files waits until the merge, cherry pick or rebase in progress is finished"} | committed: a.txt | status: UU a.txt;M  b.txt;M  c.txt;M  "e f.txt"
C5 listed, nothing staged: what stage-and-commit stages: {"changed":2,"untracked":0,"paths":{"changed":["a.txt","b.txt"],"untracked":[]}}
C5 listed, nothing staged: stage-and-commit: {"went":true,"calls":["stagePaths a.txt,b.txt","commitListed a.txt,b.txt"],"committed":["a.txt","b.txt"],"status":["M c.txt"," M d.txt"," M \"e f.txt\""]}
C6 saved owner "yes", scope 3: {"mode":"tree","picked":[],"scope":"session","owner":false}
C6 saved owner true, scope all: {"mode":"list","picked":[],"scope":"all","owner":true}
C6 nothing saved: {"mode":"list","picked":[],"scope":"session","owner":false}
R1 B2 while the uncut read is out: wantsUncut: true
R1 B2 while the uncut read is out: unchanged: []
R1 B2 once the read landed: wantsUncut: false
R1 B2 once the read landed: unchanged: []
R1 B2 once the read failed: unchanged: []
R1 B1 readSession, the three running agents: {"tnoid":{"agentId":"","model":null},"tbad":{"agentId":"","model":null},"tfg":{"agentId":"","model":"claude-opus-5-5","tokens":3180,"cost":0.007240000000000001}}
R1 B1 expected tokens and cost of afg (m1 once, m2): {"tokens":3180,"cost":0.007240000000000001}
R1 B1 first scan with a kept reader: {"agentId":"","model":"claude-opus-5-5","tokens":3180,"cost":0.007240000000000001}
R1 B1 second scan, a fresh reader of its own (readSession): {"agentId":"","model":null}
R1 B1 second scan, meta file overwritten in between: {"agentId":"","model":"claude-opus-5-5","tokens":3180,"cost":0.007240000000000001}
R1 S3 bytes read: 8999873
R1 S3 assistant lines with usage, and distinct message ids: [321,175]
R1 S3 Details tokens of session 12d0cdec: {"input":434,"output":192082,"cacheRead":40702038,"cacheCreation":1291333,"thinking":28739}
R1 S3 Details cache rewrites of session 12d0cdec: 7
R1 S3 Details as drawn: ["in 434","out 192k","thinking 29k","7 busts"]
```

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| Part 1, Changes filtered to the session's files | done | cases C1 to C6, C20; R1 B2 |
| Part 2, Timeline as turns | done | cases C7 to C10 |
| Part 3, Agents right-hand line | done | cases C11, C12, C21; R1 B1 |
| Part 4, transcripts | done | cases C13 to C16, C19 |
| Part 5, commands of a project folder, in every view drawing `RepoBody` | done | cases C17, C18; round item 1 |
| `commands.svelte.ts` moved into `terminal/commands/` and split | done | line counts below |
| Round items 1, 4 to 8 | done | "Repair round 1" |
| Round items 2 and 3, the fix | done | cases R1 B2, R1 B1 |
| Round items 2 and 3, the test | NOT DONE | no step's test exists and `spec.md:60` forbids a new one; "Wrong or impossible" |
| vitest over the 82 test files of the round | NOT DONE, red | last run: 4 files, 8 tests failed |
| prettier --check over the changed files | green | `prettier exit=0` |
| eslint over the changed files | green | `eslint exit=0` |
| ASCII gate | prints nothing | `ascii exit=0` |
| npm run check | green | `0 ERRORS 0 WARNINGS` |
| Unused exports compared with the base | done | below |
| Name grep of the brief | prints nothing | below |

### The last round

`.agents/scratch/final.sh`, run from the worktree's root as `sh .agents/scratch/final.sh > .agents/scratch/final-out.txt 2>&1`:

```sh
#!/bin/sh
# The last round of O223's repair round 1, from the worktree's root: vitest over the round's test
# files (at most 4 workers), prettier and eslint over the files the step changes, the ASCII gate of
# spec.md and npm run check, each with its exit status, the machine's load before each.
S=.agents/scratch
echo "== vitest"
uptime
env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 $(cat $S/final-tests.txt) 2>&1
echo "vitest exit=$?"
uptime
echo "== prettier --check"
uptime
xargs nice -n 10 npx prettier --check < $S/changed.txt 2>&1
echo "prettier exit=$?"
echo "== eslint"
uptime
xargs nice -n 10 npx eslint < $S/changed-code.txt 2>&1
echo "eslint exit=$?"
echo "== ASCII gate"
LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' $(find src tests bin config -type f ! -name local.yml) 2>&1
echo "ascii exit=$?"
echo "== npm run check"
uptime
nice -n 10 npm run check 2>&1
echo "check exit=$?"
```

The test files (`.agents/scratch/final-tests.txt`, 82 files: the test files of the guarded entries the brief names and every changed test file; `background-agents.test.ts`, G87's test, covers `background.ts`, which this round changed, and no `guarded.md` entry names `agent-usage.ts`, `changes-folds.ts`, `session-changes.svelte.ts` or the three panes):

```
tests/data/helpers/hub-names.test.ts
tests/routes/apps/app-manage.test.ts
tests/routes/apps/approve.test.ts
tests/routes/docs/literature.test.ts
tests/routes/docs/memories.test.ts
tests/routes/docs/primary-key.test.ts
tests/routes/edit/write.test.ts
tests/routes/files/fs.test.ts
tests/routes/files/open-program.test.ts
tests/routes/files/open.test.ts
tests/routes/files/search.test.ts
tests/routes/files/source.test.ts
tests/routes/git/deposit.test.ts
tests/routes/git/git.test.ts
tests/routes/git/untracked.test.ts
tests/routes/hubs/make.test.ts
tests/routes/machine/commands.test.ts
tests/routes/machine/cpp.test.ts
tests/routes/machine/recover.test.ts
tests/routes/replace/writing-fix.test.ts
tests/routes/sessions/latex-approvals.test.ts
tests/routes/sessions/latex.test.ts
tests/routes/sessions/terminal.test.ts
tests/server/accounts/connect/accounts.test.ts
tests/server/accounts/connect/git/routes.test.ts
tests/server/accounts/connect/oauth.test.ts
tests/server/accounts/mail/routes.test.ts
tests/server/files/ops.test.ts
tests/server/files/picker.test.ts
tests/server/git/deposit/deposit-commit.test.ts
tests/server/git/deposit/deposit-index.test.ts
tests/server/git/deposit/deposit-remote.test.ts
tests/server/git/folder.test.ts
tests/server/git/git-ops.test.ts
tests/server/git/git-write.test.ts
tests/server/git/refs/cherry-pick.test.ts
tests/server/git/refs/delete-branch.test.ts
tests/server/git/refs/detached.test.ts
tests/server/git/untracked/ignore.test.ts
tests/server/git/untracked/trash.test.ts
tests/server/machine/approvals/approvals.test.ts
tests/server/machine/apps/host-manager.test.ts
tests/server/machine/hpc/actions.test.ts
tests/server/machine/hpc/clusters/setup.test.ts
tests/server/machine/hpc/connection-args.test.ts
tests/server/machine/lsp/relay.test.ts
tests/server/machine/lsp/servers.test.ts
tests/server/machine/lsp/svelte-trust.test.ts
tests/server/machine/pty/channel.test.ts
tests/server/machine/runs/commands/placeholders.test.ts
tests/server/machine/runs/lint/eslint-trust.test.ts
tests/server/machine/runs/lint/lint-route.test.ts
tests/server/machine/usage/refresh.test.ts
tests/server/root/hooks-server.test.ts
tests/server/sessions/background-agents.test.ts
tests/server/sessions/hooks.test.ts
tests/server/sessions/transcript-routes.test.ts
tests/server/sessions/transcripts.test.ts
tests/shell/panes/strip/app-editor-close.test.ts
tests/shell/panes/strip/tab-menu.test.ts
tests/state/client/held-unsaved.test.ts
tests/state/client/terminal/terminal-close.test.ts
tests/state/forms/form-draft.test.ts
tests/state/forms/page-entry.test.ts
tests/state/sessions/autosave.client.test.ts
tests/state/sessions/list-order.test.ts
tests/state/sessions/served-roots.client.test.ts
tests/state/sessions/source/source-disk.client.test.ts
tests/state/sessions/source/source.test.ts
tests/state/sessions/terminal/chain-marker.client.test.ts
tests/state/sessions/transcript-follow.client.test.ts
tests/state/sources/repositories/changes/limited.test.ts
tests/state/sources/repositories/diff/comment-draft.client.test.ts
tests/state/sources/workspaces-real.test.ts
tests/state/system/deposit-route.test.ts
tests/state/workbench/navigation/pages.test.ts
tests/views/sessions/terminal/transcript/turn-window.test.ts
tests/views/shared/changes/discard-untracked.test.ts
tests/views/shared/changes/prepared-message.test.ts
tests/views/shared/changes/untracked-writes.test.ts
tests/views/sources/repositories/open-version.test.ts
tests/views/sources/repositories/owner-records.test.ts
```

The round ran twice after the last change to the code, both runs from that script. The lines below are each run's lines that carry a check's name, an exit status, the load, a failed test, an error head or a summary (`grep -E` over the output), with the reporter's glyphs written by name; the passing test lines are left out.

First run, `.agents/scratch/final-out-run1.txt`:

```
== vitest
13:21  up 11 days, 2 hrs, 1 user, load averages: 13.35 15.56 13.38
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/git-write.test.ts (17 tests | 1 failed) 24630ms
     <multiplication sign> names the merge a cancelled merge left in progress, and Abort Merge takes it back 5172ms
 FAIL  |unit| tests/server/git/git-write.test.ts > the merge back > names the merge a cancelled merge left in progress, and Abort Merge takes it back
Error: Test timed out in 5000ms.
 Test Files  1 failed | 81 passed (82)
      Tests  1 failed | 931 passed (932)
   Start at  13:21:54
   Duration  184.62s (transform 64.43s, setup 0ms, import 402.08s, tests 307.65s, environment 135ms)
vitest exit=1
13:24  up 11 days,  2:03, 1 user, load averages: 21.70 18.90 15.27
== prettier --check
13:24  up 11 days,  2:03, 1 user, load averages: 21.70 18.90 15.27
Checking formatting...
All matched files use Prettier code style!
prettier exit=0
== eslint
13:25  up 11 days,  2:03, 1 user, load averages: 21.48 18.90 15.30
eslint exit=0
== ASCII gate
find: bin: No such file or directory
ascii exit=0
== npm run check
13:26  up 11 days,  2:05, 1 user, load averages: 29.81 21.45 16.53
1797424065386 COMPLETED 4806 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit=0
```

Second run, the last one, `.agents/scratch/final-out.txt`:

```
== vitest
13:28  up 11 days,  2:07, 1 user, load averages: 22.94 21.61 17.27
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/folder.test.ts (18 tests | 1 failed) 39093ms
     <multiplication sign> holds with a post-commit hook that amends the commit 5021ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/machine/runs/commands/placeholders.test.ts (3 tests | 2 failed) 17968ms
       <multiplication sign> under /bin/bash 6477ms
       <multiplication sign> under /bin/zsh 8032ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/deposit/deposit-commit.test.ts (9 tests | 3 failed) 17315ms
     <multiplication sign> replaces the one commit with Commit (Amend), holding the files staged, and keeps its message for an empty field 5017ms
     <multiplication sign> commits the three files of Changes, an added, a changed and a removed one, once each is staged 1956ms
     <multiplication sign> refuses Commit (Amend) of a commit the remote already holds, and runs nothing 788ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/git-write.test.ts (17 tests | 2 failed) 27981ms
     <multiplication sign> names the merge a cancelled merge left in progress, and Abort Merge takes it back 7364ms
     <multiplication sign> names the merge a cancelled pull left in progress, and Abort Merge takes it back 5004ms
 FAIL  |unit| tests/server/git/folder.test.ts > the commit limited to a folder > holds with a post-commit hook that amends the commit
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/git-write.test.ts > the merge back > names the merge a cancelled merge left in progress, and Abort Merge takes it back
 FAIL  |unit| tests/server/git/git-write.test.ts > the merge back > names the merge a cancelled pull left in progress, and Abort Merge takes it back
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/deposit/deposit-commit.test.ts > a commit of the files of Changes and Commit (Amend) through the deposit route (G157, G30) > replaces the one commit with Commit (Amend), holding the files staged, and keeps its message for an empty field
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/deposit/deposit-commit.test.ts > a commit of the files of Changes and Commit (Amend) through the deposit route (G157, G30) > commits the three files of Changes, an added, a changed and a removed one, once each is staged
AssertionError: expected [ 'A a.py', 'D d.py', 'M m.py', <horizontal ellipsis>(1) ] to deeply equal [ 'A a.py', 'D d.py', 'M m.py' ]
 FAIL  |unit| tests/server/git/deposit/deposit-commit.test.ts > Push Tags of a deposit (G6, G161) > refuses Commit (Amend) of a commit the remote already holds, and runs nothing
AssertionError: expected undefined to be 'The upstream already holds this commi<horizontal ellipsis>' // Object.is equality
 FAIL  |unit| tests/server/machine/runs/commands/placeholders.test.ts > a selection run through a real shell > creates nothing, for each line, each selection and each shell > under /bin/bash
 FAIL  |unit| tests/server/machine/runs/commands/placeholders.test.ts > a selection run through a real shell > creates nothing, for each line, each selection and each shell > under /bin/zsh
Error: Test timed out in 5000ms.
 Test Files  4 failed | 78 passed (82)
      Tests  8 failed | 924 passed (932)
   Start at  13:28:43
   Duration  133.24s (transform 39.64s, setup 0ms, import 218.54s, tests 297.11s, environment 202ms)
vitest exit=1
13:30  up 11 days,  2:09, 1 user, load averages: 22.35 22.62 18.41
== prettier --check
13:30  up 11 days,  2:09, 1 user, load averages: 22.35 22.62 18.41
Checking formatting...
All matched files use Prettier code style!
prettier exit=0
== eslint
13:30  up 11 days,  2:09, 1 user, load averages: 21.60 22.46 18.38
eslint exit=0
== ASCII gate
find: bin: No such file or directory
ascii exit=0
== npm run check
13:31  up 11 days,  2:10, 1 user, load averages: 18.16 21.65 18.18
1797424317416 COMPLETED 4806 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit=0
```

The ASCII gate printed no line of its own; `find: bin: No such file or directory` is `find` saying this tree has no `bin` folder, and the gate's exit is 0.

Evidence on the red vitest row:

- Right after the second run, `ps -Ao pcpu,comm -r | head -8` listed a Python program at 182.1 % and `cathedra/bin/asan/monastery_tests` at 78.0 %, neither started by this agent.
- `tests/server/git/git-write.test.ts` alone, at load 24.80 (`uptime` 13:27): `Test Files  1 passed (1)`, `Tests  17 passed (17)`, `tests 10.90s`.
- The four failing files together on the built tree, `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 tests/server/git/deposit/deposit-commit.test.ts tests/server/git/folder.test.ts tests/server/git/git-write.test.ts tests/server/machine/runs/commands/placeholders.test.ts`, at load 13.51 before and 19.01 after:

```
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/git-write.test.ts (17 tests | 2 failed) 30501ms
     <multiplication sign> names the merge a cancelled merge left in progress, and Abort Merge takes it back 5007ms
     <multiplication sign> names the merge a cancelled pull left in progress, and Abort Merge takes it back 5001ms
Error: Test timed out in 5000ms.
 Test Files  1 failed | 3 passed (4)
      Tests  2 failed | 45 passed (47)
```

- The same command in the `base` copy (the unchanged tree, its own test files), at load 19.25 before and 18.96 after:

```
 <heavy right-pointing angle quotation mark> |unit| tests/server/machine/runs/commands/placeholders.test.ts (3 tests | 1 failed) 14379ms
       <multiplication sign> under /bin/sh 5071ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/git-write.test.ts (17 tests | 2 failed) 31144ms
     <multiplication sign> names the merge a cancelled merge left in progress, and Abort Merge takes it back 5003ms
     <multiplication sign> names the merge a cancelled pull left in progress, and Abort Merge takes it back 5003ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/folder.test.ts (10 tests | 1 failed) 34859ms
     <multiplication sign> reads every change under the folder past 200 a group, and none of another folder's 5004ms
Error: Test timed out in 5000ms.
 Test Files  3 failed | 1 passed (4)
      Tests  4 failed | 35 passed (39)
```

- The cancelled-merge test waits for a `pre-merge-commit` hook to start (`vi.waitUntil(..., { timeout: 10000 })`) after building two repositories with 17 git calls (`sed -n 311,345p tests/server/git/git-write.test.ts | grep -c "git(\|execFileSync('git'"` printed 17), so its time rises with the machine's load. Its code, `merge` and `pull` of `git-write.ts`, is not changed by the step.

### Unused exports

`sh utils/unused-exports.sh` (with `TMPDIR` and `GIT_CEILING_DIRECTORIES` at `.agents/scratch`), exit 0, compared with `../O223-base/unused-exports.txt` by `diff`:

```
1c1
< Unused exports (223)
---
> Unused exports (222)
105d104
< src/lib/server/sessions/folders.ts: realFolder
108c107
< src/lib/server/sessions/record.ts: MAX_FILES, MAX_TIMELINE, MAX_AGENTS, TITLE_CHARS, title
---
> src/lib/server/sessions/record.ts: MAX_FILES, MAX_TURNS, MAX_AGENTS, TITLE_CHARS, title
114c113
< src/lib/server/sessions/stores/transcripts.ts: DEFAULT_WINDOW_DAYS, DEFAULT_MAX_SESSIONS, foldFrom, toolOf, readSession
---
> src/lib/server/sessions/stores/transcripts.ts: DEFAULT_WINDOW_DAYS, DEFAULT_MAX_SESSIONS, toolOf, readSession
291c290
< src/lib/state/sessions/terminal/commands.svelte.ts: ChainLine, CommandDefault, CommandDiagnostic, CommandFinding, CommandsAnswer, CommandWrite, RunAnswer, CommandAsking, CommandForming
---
> src/lib/state/sessions/terminal/commands/commands.svelte.ts: ChainLine, CommandDefault, CommandDiagnostic, CommandFinding, CommandsAnswer, CommandWrite, RunAnswer, CommandAsking, CommandForming
```

The count falls from 223 to 222. The other lines are the `MAX_TIMELINE` to `MAX_TURNS` rename, the moved `commands.svelte.ts`, and `realFolder` and `foldFrom`, which the step now uses. The round's new export `agentsFolder` (`background.ts:151`) is used by `agent-usage.ts:221` and is not listed.

### The other checks

- Line caps, over every changed file under `src` (a `.svelte` file above 520 lines or another file above 880 printed): nothing printed. `src/lib/data/model/index.ts` is at 880 and `TranscriptBody.svelte` at 520.
- Folders, every folder of a changed file under `src` holding more than 10 items printed: nothing printed.
- Lines over 100 columns in the eight files this round changed (`awk 'length($0) > 100'`): nothing printed.
- `grep -rn "ch_touched\|TOUCHED_ROW\|ag_chars\|changes/owner-index\|changes/owner-input" src config docs tests README.md`: nothing printed (exit 1).

## Files and line counts

`xargs wc -l < .agents/scratch/changed.txt`, the 89 files the step changes or adds:

```
694 config/text/server.yml
18 config/text/views/sessions/agents.yml
160 config/text/views/sessions/changes.yml
24 config/text/views/sessions/timeline.yml
29 config/text/views/sessions/transcript.yml
54 config/text/views/shared/commands.yml
10341 package-lock.json
134 package.json
880 src/lib/data/model/index.ts
168 src/lib/data/model/model-agents.ts
861 src/lib/data/model/model-sessions.ts
227 src/lib/server/git/commit/folder-commit.ts
178 src/lib/server/git/commit/git-message.ts
354 src/lib/server/git/git-diffs.ts
635 src/lib/server/git/git-routes.ts
72 src/lib/server/machine/runs/commands/repo.ts
261 src/lib/server/machine/runs/commands/routes.ts
276 src/lib/server/machine/runs/commands/run.ts
411 src/lib/server/sessions/fold.ts
554 src/lib/server/sessions/record.ts
171 src/lib/server/sessions/stores/background.ts
200 src/lib/server/sessions/stores/changes.ts
463 src/lib/server/sessions/stores/codex.ts
701 src/lib/server/sessions/stores/transcripts.ts
487 src/lib/server/sessions/stores/turns.ts
382 src/lib/server/sessions/transcript-routes.ts
221 src/lib/server/transcripts/usage.ts
879 src/lib/state/client/context.ts
874 src/lib/state/client/selectors.svelte.ts
199 src/lib/state/client/shapes/client-state.ts
413 src/lib/state/sessions/folds.ts
170 src/lib/state/sessions/terminal/session/open-session.ts
412 src/lib/state/sessions/transcript.svelte.ts
163 src/lib/state/shared/words/format.ts
301 src/lib/state/sources/repositories/changes/limited.ts
279 src/lib/state/sources/repositories/diff/subject.ts
875 src/lib/state/sources/repositories/repositories.svelte.ts
698 src/lib/state/sources/repositories/repositories.ts
845 src/lib/state/system/machine/schedules/schedule.svelte.ts
68 src/lib/ui/controls/segment/Segment.svelte
283 src/lib/views/boards/deposits/DepositRepo.svelte
493 src/lib/views/sessions/terminal/Terminal.svelte
45 src/lib/views/sessions/terminal/grid/links/grid-links.ts
209 src/lib/views/sessions/terminal/grid/links/path-links.ts
520 src/lib/views/sessions/terminal/transcript/TranscriptBody.svelte
283 src/lib/views/sessions/terminal/transcript/TurnList.svelte
227 src/lib/views/sessions/terminal/transcript/TurnRun.svelte
120 src/lib/views/sessions/terminal/transcript/tab-session.svelte.ts
391 src/lib/views/sessions/terminal/transcript/turn-rows.ts
440 src/lib/views/shared/changes/CommitBox.svelte
483 src/lib/views/shared/changes/groups/GroupList.svelte
666 src/lib/views/shared/changes/groups/change-menu.ts
175 src/lib/views/shared/changes/pane/RepoBody.svelte
344 src/lib/views/shared/explorer/tree/control/picks.svelte.ts
695 src/lib/views/shared/explorer/tree/menu/row-menu.ts
191 src/lib/views/shared/sessions/CommandBar.svelte
149 src/lib/views/shared/sessions/commands.ts
167 src/lib/views/shared/sessions/sections/AgentRows.svelte
160 src/lib/views/shared/sessions/sections/SessionSections.svelte
207 src/lib/views/shared/sessions/sections/TimelineTurns.svelte
203 src/lib/views/shared/sessions/sections/changes/ChangesRepo.svelte
238 src/lib/views/shared/sessions/sections/changes/ChangesRepository.svelte
172 src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte
169 src/lib/views/shared/sessions/sections/changes/changes-folds.ts
105 src/lib/views/shared/sessions/sections/session-sections.ts
451 src/lib/views/sources/repositories/Repositories.svelte
301 src/lib/views/sources/repositories/diff/diff-read.ts
243 src/lib/views/sources/repositories/repo/Repo.svelte
171 tests/fixtures/sessions-fixture.ts
239 tests/routes/git/git.test.ts
445 tests/server/git/folder.test.ts
931 tests/server/sessions/transcript-routes.test.ts
408 tests/server/sessions/transcripts.test.ts
211 tests/state/sessions/served-roots.client.test.ts
47 tests/state/sessions/terminal/chain-marker.client.test.ts
54 tests/state/sessions/terminal/commands-fixture.ts
407 tests/state/sessions/transcript-follow.client.test.ts
179 tests/state/sources/repositories/changes/limited.test.ts
136 tests/views/shared/changes/discard-untracked.test.ts
599 tests/views/shared/changes/untracked-writes.test.ts
102 tests/views/sources/repositories/owner-records.test.ts
232 src/lib/server/sessions/stores/agent-usage.ts
44 src/lib/server/sessions/stores/prices.ts
59 src/lib/state/sessions/terminal/commands/command-list.ts
848 src/lib/state/sessions/terminal/commands/commands.svelte.ts
57 src/lib/views/shared/changes/groups/owner-index.svelte.ts
84 src/lib/views/shared/changes/groups/owner-input.ts
114 src/lib/views/shared/sessions/sections/changes/ChangesUnchanged.svelte
170 src/lib/views/shared/sessions/sections/changes/session-changes.svelte.ts
38799 total
```

Deleted (`git status --porcelain`, ` D`): `src/lib/state/sessions/terminal/commands.svelte.ts` (moved to `terminal/commands/commands.svelte.ts`), `src/lib/views/shared/sessions/sections/changes/ChangesTouched.svelte` (replaced by `ChangesUnchanged.svelte`), `src/lib/views/sources/repositories/changes/owner-index.svelte.ts` and `owner-input.ts` (moved to `views/shared/changes/groups/`).

## Docs

- `README.md:29` ("The Sessions tab follows every Claude Code or Codex session on the machine, with its terminal, transcript, timeline and changes, and an agent's worktree is listed under its repository."): still true.
- `README.md:30` ("A repository's build and test commands come from its `.oculus/commands.yml` and from what oculus finds: CMake presets, `package.json` scripts and `Makefile` targets."): still true; it does not say that a project folder holding a `project.yml` answers with its own `.oculus/commands.yml`.
- `docs/HELP.md:304` ("The Details, Changes, Timeline and Agents of one agent session, in a tab of its own."): still true.
- `docs/HELP.md:37` ("A schedule runs a task, a command of a repository's `.oculus/commands.yml` or a prompt on a cron pattern, in local time. ..."): still true; the schedules keep `repositoryOf` (`grep -rn "repositoryOf(" src` lists `schedules/watch.ts:222`, `schedules/routes.ts:184`, `schedules/file.ts:184`).
- `docs/templates.md:1359`, outside the brief's list: "Add Command... on a project card's command bar, on the Repositories view's command bar of a repository with commands, or on the menu of the repository's row in that view ..." stays true and leaves out that the Repositories bar now shows Add Command... for a repository with none. The file is not in the step's write list, so it is not edited.

## The guarded.md Code lines the move makes false

- G69, `guarded.md:289`: `` Code: `src/lib/state/shared/stores/served-roots.svelte.ts`, `forgetOutside` in `src/lib/state/sessions/terminal/commands.svelte.ts` and `src/lib/state/sessions/latex/latex.svelte.ts`, `readRoots` in ... `` names the old path; the file is `src/lib/state/sessions/terminal/commands/commands.svelte.ts`.
- G94, `guarded.md:351`: `` Code: `src/lib/state/sessions/terminal/commands.svelte.ts`; `MARKER_FORMAT` in `src/lib/data/helpers/run/marker.ts`. `` names the old path; the same new path.

## The library's 1-hour cache-write key

genai-prices is at `"version": "0.3.0"` (`grep -n '"version"' node_modules/@pydantic/genai-prices/package.json`). `sed -n '58864,58872p' node_modules/@pydantic/genai-prices/dist/index.js` prints:

```js
  cache_write_1h_tokens: {
    dimensions: {
      cache_ttl: "1h",
      direction: "input",
      family: "tokens",
      token_type: "cache_write"
    },
    per: 1e6,
    price_key: "cache_write_1h_mtok"
```

`messagePrice` in `src/lib/server/sessions/stores/prices.ts` sends `input_tokens: tokens.input + tokens.cacheWrite + tokens.cacheRead` (`:33`), `cache_write_tokens: tokens.cacheWrite` (`:36`) and `cache_write_1h_tokens: tokens.cacheWrite1h` (`:37`). The library's prices of `claude-opus-5-5` (`sed -n '1019,1060p' ... | grep -n "mtok"`) are `input_mtok: 4`, `cache_write_mtok: 5`, `cache_read_mtok: 0.2`, `output_mtok: 20`, `cache_write_1h_mtok: 8`. Case C8 prices 10 input, 100 output, 1000 cache-read and 46352 cache-write tokens at $0.234 when the writes are 5-minute ones (10 x 4 + 100 x 20 + 1000 x 0.2 + 46352 x 5, per million) and at $0.373056 when all of them are 1-hour ones (the same with 46352 x 8): the 1-hour writes are priced at the 1-hour rate in place of the 5-minute rate, not on top of it. The 16:32 turn of session 12d0cdec holds only 1-hour writes (`"cacheWrite":125535,"cacheWrite1h":125535`, C7).

## Judgment calls

- A turn's cost is computed on the server from its usage (`record.ts`, `prices.ts`), each message counted once by its `message.id`, so the page needs no price list.
- A turn opens with the prompt's text, else the record's text (`fold.ts:275`, `openTurn(acc, prompt || text, stamp)`).
- The turn before the first prompt is dropped when it holds no prompt, no tool, no file and no usage (`finishedTurns`, `record.ts:379`).
- A Codex turn's uncached input is the input less the cache reads and the cache writes (`codex.ts:296`).
- A peer line marked as a hand-back (`origin.handback === true`) stays out, as a line whose sender is a listed agent does (`turns.ts:284`).
- An agent's tokens are the sum of every kind (input, output, cache reads, cache writes), as C11's sum shows; the agent usage reader is kept by the watch, so each file is read only as far as it grew.
- A running foreground agent found through its meta file shows its figures, and its record keeps `agentId` empty, so the transcript route and the page's press on the agent stay as they are while it runs (`agent-usage.ts:220-222`). A meta file that did not link is read again only when its size or its time changed, so a file caught half written links at a later scan.
- The rule "no unchanged file while a cut list is out" sits in `unchangedFiles` (`changes-folds.ts:112`), whose test of `wantsUncut(git)` is the section's `reading`, so the case program reaches it with the code the page runs.
- The git route test reads the engine's config once for the file (`git.test.ts:27`).
- The Markdown export reads turns with `texts: false` (`transcript-routes.ts:353`), so no result text is read for it.
- `SessionFile` gained `edited` and `real` (`model-sessions.ts:22`, `:27`), the real path for matching git's paths through links.
- The press target of a Timeline row is held in `open-session.ts` (`aimOf`), never saved in the tab's state.
- The listed commit refuses a path outside the root and refuses while a merge, a cherry pick or a rebase is in progress, on the server (C5).
- "Commit n files" counts the staged files, else what a commit with nothing staged would stage, and is drawn only while the filter hides a staged file and the commit takes at least one; otherwise the button keeps "Commit" (C1 to C4).
- When the channel cut a change list, the Session tab reads the lists uncut, and its commit waits with the existing words `workbench.list_loading` (`session-changes.svelte.ts:152`) or the read's failure sentence; no new word.
- The switch's accessible name reuses `sessions.section_changes` (`ChangesRepository.svelte:172`).
- The commands store keeps a `CommandList` (the answer plus `unreached`); a thrown fetch answers no finding and `unreached: true`; a refusal stays a finding (C18).
- A folder answers with its own commands only when it is under a served root and its `project.yml` is a regular file (`repo.ts:54`, `lstatSync(join(folder, 'project.yml')).isFile()`), checked before `repositoryOf`; a folder that is neither is refused with the existing sentence (C17).
- The commands store and its read are split: `command-list.ts` holds the answer's shapes and the read; `commands.svelte.ts` keeps the runs, the questions and the output.
- This report's quoted program, outputs and line counts were put in with `cat` from the files that hold them, so each quote is the file byte for byte; the prose was written with Write.

## Visible changes, before and after

- Changes group rows: a switch "Only this session" / "All changes" (`sessions.ch_scope_session`, `sessions.ch_scope_all`), starting on "Only this session"; under it only the session's files.
- A muted line under the groups while the filter hides changes: "3 other changed files not shown" (`sessions.ch_hidden`, C1).
- Commit button: "Commit 1 file" / "Commit n files" (`git.commit_listed`) while the filter hides a staged file and the commit takes one or more; "Commit" otherwise.
- The last row: before, "Touched by this session" (`sessions.ch_touched`), with "No file touched yet." when empty and names not pressable; after, "Touched, no change now" (`sessions.ch_unchanged`), folded closed, drawn only when it lists a file, a press on a name opening the file. While a list the channel cut is being read uncut, and after that read failed, the row is not drawn (R1 B2).
- Timeline: before, event rows with "prompt cache rewritten, n tokens" (`ev_bust`) and "finished in n s" (`ev_turn`); after, a date line where the day changes, one row per prompt with the time, the first line, minutes, tools, files and cost, "Before the first prompt" (`sessions.tl_before`), the cache rewrites in the row's tooltip ("prompt cache rewritten twice, 58k tokens"), a press opening the transcript at that prompt.
- Agents: before, the right-hand line ended with "n chars" (`ag_chars`); after, the model ("Opus 5.5"), the tokens ("26M tokens") and the cost ("$10.07"). A foreground agent still running shows them as its transcript grows; before this round it showed none until its call's result came (R1 B1).
- Details, the session's totals: each assistant message's usage counts once by its `message.id` (`fold.ts:316`). Claude Code writes a message on one line per content block, each line with the message's whole usage, and the fold counted every line. On the first 8,999,873 bytes of session 12d0cdec (321 assistant lines with usage, 175 message ids), case R1 S3: before, tokens `{"input":810,"output":445853,"cacheRead":76216747,"cacheCreation":2463139,"thinking":62315}`, cache rewrites 15, drawn "in 810", "out 446k", "thinking 62k", "15 busts"; after, `{"input":434,"output":192082,"cacheRead":40702038,"cacheCreation":1291333,"thinking":28739}`, cache rewrites 7, drawn "in 434", "out 192k", "thinking 29k", "7 busts".
- Transcript: an agent's first turn headed as its brief; a coordinator's message and another session's message as message turns; a folded "Result, n lines" / "Result, failed" row under each tool call (`sessions.turn_result`, `sessions.turn_result_failed`).
- Markdown export: "## Brief", "## From the coordinator", "## From session <name>" heads.
- Repositories view, row of commands: before, drawn only for a repository with a command or a finding (and, in the step's first build, a read with no answer); after, drawn as soon as the repository's list answered, with Add Command... alone for a repository with none.
- Deposits view, row of commands: before the step, "1 not read" for a project inside the hub (`commands.findings: '{0} not read'`); after, the project folder's own commands, or Add Command... alone.
- The commands bar everywhere it is drawn: a read the server did not answer shows "Server not reachable" (`commands.unreachable`) in muted words in place of "1 not read".
- Add Command... tooltip: before "Add a command to this repository's .oculus/commands.yml"; after "Add a command to this folder's .oculus/commands.yml" (C17 on both trees).
- New refusal sentences the page shows when the server refuses a listed commit: "A commit names a folder or a list of paths, not both", "A commit of the listed files waits until the merge, cherry pick or rebase in progress is finished", "The path {0} is in conflict, so nothing was committed" (`config/text/server.yml:469-471`). The brief does not name these words; they are worded as the route's other refusals are.

## Wrong or impossible

- Items 2 and 3 ask for a case in "the step's test" of `session-changes`/`changes-folds` and of `agent-usage`. No such test exists (`grep -rln "agent-usage\|changes-folds\|session-changes" tests` printed nothing), no `guarded.md` entry names those files (`grep -c` printed 0), and `spec.md:60` says "A builder writes no other test. ... A step that needs a new entry stops and asks Axel for it, and writes no test until he has ruled." So the round brief and the rules file clash, and the tests wait for a ruling on two entries. Two entries that would carry them: one for the session Changes section's unchanged files (Code: `unchangedFiles` in `changes-folds.ts`; the rows of R1 B2: while the read is out, once it landed, once it failed), and one for an agent's figures from its own transcript (Code: `agent-usage.ts`; the rows of C21 and R1 B1: a growing transcript, a message on two lines, a foreground agent with no result, a meta file that does not parse, one with no `toolUseId`). The fixes are in place and their case runs are quoted.
- The vitest row is red in its last run, with the evidence above; the failing tests time out on the unchanged tree at the same load.
- The brief's C7 expects the last prompt at 21:40 on 15 Dec and no 16 Dec date line; the session file has grown since (prompts at 00:57, 10:55 and 11:29 on 16 Dec), so the 16 Dec date line is right for the file as it is now.
- Outside this step: the machine usage view adds every line's `claudeUsage(value)` with no message-id check (`src/lib/server/machine/usage/transcripts.ts:140`), while Claude Code writes one message on several lines with its whole usage on each (the agent transcript of C11 holds 227 assistant lines with usage, `grep '"type":"assistant"' <file> | grep -c '"usage"'`, for 132 messages), so that view overcounts.
- The ASCII gate's `find src tests bin config` names a `bin` folder this tree does not have; `find` says so and the gate still reads the other three.
