# O223 builder report

Everything in the brief is done. Two lines of the last round are red, and neither is caused by this step: (1) vitest: `tests/routes/git/git.test.ts` 'refuses each asking action unconfirmed, and takes it confirmed with its fields' (tagged slow) passed its 5000 ms limit; the same test, unchanged by this step, also times out on a copy of the unchanged tree (6145 ms), and alone it passes; (2) `prettier --check .` flags `.oculus/project.yml`, a file this step does not change and that fails prettier as committed at HEAD. One count is not verified by a command in this turn: that the last round ran twice (see "The final round").

## Open items of the state file, verbatim

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)











An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

(`sed -n 176,189p .scratch/migration/orchestrator-state.md`; the list holds no entry.)

## The cases' first run, on the unchanged tree

The unchanged tree is a copy of `../O223-base` (its `config`, `src`, `tests`, `utils`), made at `.agents/scratch/base` so nothing is written into `O223-base`, with the root files the tree needs to run (`git show HEAD:package.json`, and `.npmrc`, `.prettierrc`, `tsconfig.json`, `vite.config.ts`, `assets`, `docs`, `.svelte-kit` copied from the worktree, none of which the step changes except `package.json`) and `node_modules` linked to the worktree's. That `node_modules` holds `@pydantic/genai-prices`, so on the copy the library itself resolves while the module that prices with it (`prices.ts`) does not exist. `git show HEAD:src/lib/server/sessions/record.ts | cmp -s - .agents/scratch/base/src/lib/server/sessions/record.ts` (and the same for `repo.ts` and `folder.test.ts`) printed "same", and `git show -s --format=%H HEAD` printed `e3aef37de14904586800ffbbe514a146ba733e2d`, the step's base.

### The case program

One program runs every case, on whichever tree it is started in (its current directory); a case whose code the tree lacks prints what it threw.

Commands:

```
cd /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223 && S=$PWD/.agents/scratch && (cd $S/base && TMPDIR=$S/tmp GIT_CEILING_DIRECTORIES=$S TZ=Europe/Amsterdam node --no-warnings --import $S/register.mjs $S/cases.ts > $S/cases-first.txt 2>&1; echo base exit=$?) && TMPDIR=$S/tmp GIT_CEILING_DIRECTORIES=$S TZ=Europe/Amsterdam node --no-warnings --import $S/register.mjs $S/cases.ts > $S/cases-final.txt 2>&1; echo worktree exit=$?
```

They printed `base exit=0` and `worktree exit=0`.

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

`.agents/scratch/cases.ts`:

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
```

Output on the unchanged tree (`.agents/scratch/cases-first.txt`):

```
C7 record keys holding timeline or turns: ["timeline"]
C7: threw timelineRows is not a function
C8 library: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/node_modules/@pydantic/genai-prices/dist/index.cjs
C8: threw Cannot find module '/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base/src/lib/server/sessions/stores/prices.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/cases.ts
C11 agent transcript messages: 132
C11 agent sums by kind, once per message.id: {"input":266,"output":126811,"cacheRead":25359833,"cacheWrite5m":491798,"cacheWrite1h":0}
C11 sum of all kinds: 25978708
C11 agent row record: {"model":null,"status":"done","resultChars":147}
C11: threw modelName is not a function
C13 first two turns: [{"role":"tool","text":""},{"role":"tool","text":""}]
C13 turns holding "The coordinator sent": []
C14 peer senders that are agents of the session: 17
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
C18: threw Cannot find module '/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base/src/lib/state/sessions/terminal/commands/command-list.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/cases.ts
C1: threw folds.sessionPaths is not a function
C1 all: threw folds.sessionPaths is not a function
C2 to C4, C20: threw folds.sessionPaths is not a function
C2 rows: threw Cannot read properties of undefined (reading 'map')
C5 listed with folder: 400 {"error":"no changes added to commit (use \"git add\" and/or \"git commit -a\")"} | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed []: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed, b.txt not staged: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed outside the root: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed twice: 200 {"ok":true,"output":"[main <hash>] M\n 2 files changed, 2 insertions(+), 2 deletions(-)\n"} | committed: a.txt,d.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed and amend: 200 {"ok":true,"output":"[main <hash>] M\n Date: Wed Dec 16 12:19:29 2026 +0100\n 5 files changed, 5 insertions(+)\n create  | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M b.txt; M c.txt; M "e f.txt"
C5 listed with a space: 200 {"ok":true,"output":"[main <hash>] M\n 3 files changed, 3 insertions(+), 3 deletions(-)\n"} | committed: a.txt,d.txt,e f.txt | status: M b.txt; M c.txt
C5 listed during a merge: 400 {"error":"Exiting because of an unresolved conflict."} | committed: a.txt | status: UU a.txt;M  b.txt;M  c.txt;M  "e f.txt"
C5 stage-and-commit: threw limited.listedGit is not a function
C6 saved owner "yes", scope 3: {"mode":"tree","picked":[]}
C6 saved owner true, scope all: {"mode":"list","picked":[]}
C6 nothing saved: {"mode":"list","picked":[]}
```

The unchanged tree has no code for the filter, the scope, the unchanged row, the aim, the turn rows or the unreachable state: the cases on them throw or answer the old shapes above. For C18 the unchanged read of a thrown fetch is `../O223-base/src/lib/state/sessions/terminal/commands.svelte.ts:340`, `return words(unreachableAnswer());`, one finding. For C2 the unchanged `ChangesTouched.svelte` draws each file row (lines 70 to 95) with no press handler; its one `onclick` (line 62) is the group row's toggle.

### The tests, first run on the unchanged tree

Every changed test file, copied over the base copy (`cp` of each path `git status --short -- tests` lists), run there:

```
cd /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base && env -u TMPDIR GIT_CEILING_DIRECTORIES=/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch nice -n 10 npx vitest run --maxWorkers=4 tests/server/git/folder.test.ts tests/routes/git/git.test.ts tests/server/sessions/transcripts.test.ts tests/server/sessions/transcript-routes.test.ts tests/state/sessions/transcript-follow.client.test.ts tests/views/sources/repositories/owner-records.test.ts tests/state/sources/repositories/changes/limited.test.ts tests/views/shared/changes/discard-untracked.test.ts tests/views/shared/changes/untracked-writes.test.ts tests/state/sessions/served-roots.client.test.ts tests/state/sessions/terminal/chain-marker.client.test.ts > ../tests-unchanged.txt 2>&1; echo exit=$?
```

It printed `exit=1`. Its failure lines, with the stack and source-location lines and the "(0 test)" lines of the three files that failed to load left out (the reporter's marks and the ellipsis written by name):

```
 <heavy right-pointing angle quotation mark> |client| tests/state/sessions/transcript-follow.client.test.ts (17 tests | 1 failed) 938ms
     <multiplication sign> gives a call the outcome an earlier read saw, its turn arriving in an older read 68ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/sessions/transcript-routes.test.ts (47 tests | 3 failed) 1726ms
     <multiplication sign> heads a message and an agent's brief in the export, and writes no result text 14ms
     <multiplication sign> answers the outcome of a call among the turns it drops 10ms
     <multiplication sign> answers an agent's brief, a coordinator's message and another session's under its title, and no hand-back 7ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/sessions/transcripts.test.ts (18 tests | 5 failed) 1429ms
     <multiplication sign> reads a coordinator line and a peer line of another session as message turns, and leaves out a hand-back and a notification 14ms
     <multiplication sign> reads the first said line of an agent read from its head as its brief, and only there 11ms
     <multiplication sign> keeps the text of each result on its tool turn, and a result of a later read in results 20ms
     <multiplication sign> is listed with its prompt and the title it opens with, and its prompt is a turn 97ms
     <multiplication sign> takes neither a compaction summary nor a command record for a prompt or a title 91ms
 <heavy right-pointing angle quotation mark> |unit| tests/state/sources/repositories/changes/limited.test.ts (13 tests | 4 failed) 16ms
     <multiplication sign> 'mixed stages the changed and the new <horizontal ellipsis>' 7ms
     <multiplication sign> 'separate stages the changed and the n<horizontal ellipsis>' 1ms
     <multiplication sign> 'hidden stages the changed files of th<horizontal ellipsis>' 0ms
     <multiplication sign> 'no value yet stages both, as the stat<horizontal ellipsis>' 0ms
 <heavy right-pointing angle quotation mark> |unit| tests/server/git/folder.test.ts (18 tests | 8 failed) 20727ms
     <multiplication sign> commits the listed staged paths alone and leaves a path staged by another staged 560ms
     <multiplication sign> refuses a list 'with a folder' and commits nothing 596ms
     <multiplication sign> refuses a list 'naming a path outside the root' and commits nothing 545ms
     <multiplication sign> answers an empty list with the words of a commit with nothing staged 557ms
     <multiplication sign> takes a path listed twice once, a path holding a space as one path, and leaves out a path not staged 588ms
     <multiplication sign> amends HEAD with the listed staged paths alone 586ms
     <multiplication sign> stages only the listed changed paths of a commit with nothing staged, then commits them 475ms
     <multiplication sign> refuses a commit of listed paths while a merge is in progress 790ms
 <heavy right-pointing angle quotation mark> |unit| tests/routes/git/git.test.ts (17 tests | 1 failed) 17464ms
     <multiplication sign> refuses each asking action unconfirmed, and takes it confirmed with its fields 6145ms
 FAIL  |unit| tests/views/sources/repositories/owner-records.test.ts [ tests/views/sources/repositories/owner-records.test.ts ]
Error: Cannot find module '../../../../src/lib/views/shared/changes/groups/owner-input.ts' imported from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223/.agents/scratch/base/tests/views/sources/repositories/owner-records.test.ts
 FAIL  |client| tests/state/sessions/served-roots.client.test.ts [ tests/state/sessions/served-roots.client.test.ts ]
Error: Failed to resolve import "../../../../src/lib/state/sessions/terminal/commands/commands.svelte.ts" from "tests/state/sessions/terminal/commands-fixture.ts". Does the file exist?
 FAIL  |client| tests/state/sessions/terminal/chain-marker.client.test.ts [ tests/state/sessions/terminal/chain-marker.client.test.ts ]
Error: Failed to resolve import "../../../../src/lib/state/sessions/terminal/commands/commands.svelte.ts" from "tests/state/sessions/terminal/commands-fixture.ts". Does the file exist?
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > commits the listed staged paths alone and leaves a path staged by another staged
AssertionError: expected [ 'a.txt', 'd.txt' ] to deeply equal [ 'a.txt' ]
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > refuses a list 'with a folder' and commits nothing
AssertionError: expected { Object (error) } to deeply equal { Object (error) }
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > refuses a list 'naming a path outside the root' and commits nothing
AssertionError: expected 200 to be 400 // Object.is equality
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > answers an empty list with the words of a commit with nothing staged
AssertionError: expected 200 to be 400 // Object.is equality
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > takes a path listed twice once, a path holding a space as one path, and leaves out a path not staged
AssertionError: expected [ 'a.txt', 'd.txt', 'e f.txt' ] to deeply equal [ 'a.txt', 'e f.txt' ]
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > amends HEAD with the listed staged paths alone
AssertionError: expected 'two\n' to be 'one\n' // Object.is equality
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > stages only the listed changed paths of a commit with nothing staged, then commits them
TypeError: listedGit is not a function
 FAIL  |unit| tests/server/git/folder.test.ts > the commit of the listed paths > refuses a commit of listed paths while a merge is in progress
AssertionError: expected { Object (error) } to deeply equal { Object (error) }
 FAIL  |unit| tests/server/sessions/transcript-routes.test.ts > a read of a file of several pieces > heads a message and an agent's brief in the export, and writes no result text
AssertionError: expected '## You 2025-10-09T08:53:21.000Z\n\n> <horizontal ellipsis>' to be '## You 2025-10-09T08:53:21.000Z\n\n> <horizontal ellipsis>' // Object.is equality
 FAIL  |unit| tests/server/sessions/transcript-routes.test.ts > the reads of older turns > answers the outcome of a call among the turns it drops
AssertionError: expected { toolu_far: true } to deeply equal { toolu_far: { ok: true, <horizontal ellipsis>(1) } }
 FAIL  |unit| tests/server/sessions/transcript-routes.test.ts > the transcript route > answers an agent's brief, a coordinator's message and another session's under its title, and no hand-back
AssertionError: expected [ { role: 'user', <horizontal ellipsis>(2) } ] to deeply equal [ <horizontal ellipsis>(4) ]
 FAIL  |unit| tests/server/sessions/transcripts.test.ts > readTurns > reads a coordinator line and a peer line of another session as message turns, and leaves out a hand-back and a notification
AssertionError: expected [ { role: 'user', <horizontal ellipsis>(2) } ] to deeply equal [ <horizontal ellipsis>(4) ]
 FAIL  |unit| tests/server/sessions/transcripts.test.ts > readTurns > reads the first said line of an agent read from its head as its brief, and only there
AssertionError: expected [ { role: 'tool', <horizontal ellipsis>(2) } ] to deeply equal [ { role: 'message', <horizontal ellipsis>(2) }, <horizontal ellipsis>(1) ]
 FAIL  |unit| tests/server/sessions/transcripts.test.ts > readTurns > keeps the text of each result on its tool turn, and a result of a later read in results
AssertionError: expected [ [ 'tmany', true, undefined ], <horizontal ellipsis>(5) ] to deeply equal [ [ 'tmany', true, { <horizontal ellipsis>(3) } ], <horizontal ellipsis>(5) ]
 FAIL  |unit| tests/server/sessions/transcripts.test.ts > a headless session > is listed with its prompt and the title it opens with, and its prompt is a turn
TypeError: Cannot read properties of undefined (reading 'flatMap')
 FAIL  |unit| tests/server/sessions/transcripts.test.ts > an interactive session > takes neither a compaction summary nor a command record for a prompt or a title
TypeError: Cannot read properties of undefined (reading 'flatMap')
 FAIL  |unit| tests/routes/git/git.test.ts > the Source Control actions > refuses each asking action unconfirmed, and takes it confirmed with its fields
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/state/sources/repositories/changes/limited.test.ts > the plan of a commit with nothing staged under each value of git.untracked_changes > 'mixed stages the changed and the new <horizontal ellipsis>'
 FAIL  |unit| tests/state/sources/repositories/changes/limited.test.ts > the plan of a commit with nothing staged under each value of git.untracked_changes > 'separate stages the changed and the n<horizontal ellipsis>'
 FAIL  |unit| tests/state/sources/repositories/changes/limited.test.ts > the plan of a commit with nothing staged under each value of git.untracked_changes > 'no value yet stages both, as the stat<horizontal ellipsis>'
AssertionError: expected { changed: 200, untracked: 50, <horizontal ellipsis>(2) } to deeply equal { changed: 409, untracked: 50, <horizontal ellipsis>(2) }
 FAIL  |unit| tests/state/sources/repositories/changes/limited.test.ts > the plan of a commit with nothing staged under each value of git.untracked_changes > 'hidden stages the changed files of th<horizontal ellipsis>'
AssertionError: expected { changed: 200, untracked: +0, <horizontal ellipsis>(2) } to deeply equal { changed: 409, untracked: +0, <horizontal ellipsis>(2) }
 FAIL  |client| tests/state/sessions/transcript-follow.client.test.ts > the reads of older turns > gives a call the outcome an earlier read saw, its turn arriving in an older read
AssertionError: expected [ [ null, null ], [ null, null ] ] to deeply equal [ <horizontal ellipsis>(2) ]
 Test Files  9 failed | 2 passed (11)
      Tests  22 failed | 146 passed (168)
```

How the files read: the new rows of the guarded tests fail on the unchanged code, each on the behaviour the step adds. `limited.test.ts` changes one call, `commitStage(..., folder !== '', value)` in place of `commitStage(..., folder, value)` (`git diff tests/state/sources/repositories/changes/limited.test.ts`), to the boolean the built `commitStage` takes; on the unchanged `commitStage` that boolean fails 4 rows, and on the built tree all 13 pass (final round). `served-roots.client.test.ts` and `chain-marker.client.test.ts` change only the moved module's path, which the unchanged tree lacks. `discard-untracked.test.ts` and `untracked-writes.test.ts` add a stub member each (`discardPaths`, `stageNamed`) and pass on both trees (the 2 passed files). The `git.test.ts` test that timed out is not a row of this step: the step adds one row in the hunk `@@ -187,6 +187,7 @@ describe('a deposit mirror as the root (G30)'` (`git diff tests/routes/git/git.test.ts`), and the timed-out test is the unchanged one at line 140.

### The case program on the built tree

Output (`.agents/scratch/cases-final.txt`, the second command above):

```
C7 record keys holding timeline or turns: ["turns"]
C7 turns: 15
C7 rows (date line, clock, minutes, tools, files, cost, first line): ["[Tue 15 Dec] 15:50 1 min, 4 tools, 0 files, $0.63 | Can you check:","15:52 1 min, 5 tools, 0 files, $0.30 | See: file:///Users/axelfaes/Downloads/JN","16:32 6 min, 23 tools, 2 files, $2.14 | Lets try B","16:40 1 min, 4 tools, 0 files, $0.78 | 1. (a)","16:40 4 min, 15 tools, 2 files, $1.69 | Confirm","18:34 1 min, 2 tools, 0 files, $2.66 | Dude, yes approved","18:35 1 min, 0 tools, 0 files, $0.08 | Are you kidding me!","18:35 15 min, 66 tools, 4 files, $7.36 | I TOLD YOU TO GET STARTED. GO","20:58 1 min, 1 tools, 0 files, $0.13 | Can you pause the builder","20:58 1 min, 2 tools, 0 files, $0.20 | Can you pause the agent","21:35 2 min, 6 tools, 0 files, $0.69 | Please resume","21:40 5 min, 19 tools, 0 files, $3.43 | How are the results so far?","[Wed 16 Dec] 00:57 202 min, 3 tools, 0 files, $0.16 | Please pause the agent","10:55 2 min, 6 tools, 0 files, $1.54 | please resume","11:29 10 min, 9 tools, 0 files, $0.86 | How long would a full run take?"]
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
C14 peer senders that are agents of the session: 17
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
C5 listed and amend: 200 {"ok":true,"output":"[main <hash>] M\n Date: Wed Dec 16 12:19:35 2026 +0100\n 5 files changed, 5 insertions(+)\n create  | committed: a.txt,b.txt,c.txt,d.txt,e f.txt | status: M b.txt; M c.txt;M  d.txt; M "e f.txt"
C5 listed with a space: 200 {"ok":true,"output":"[main <hash>] M\n 1 file changed, 1 insertion(+), 1 deletion(-)\n"} | committed: e f.txt | status: M  a.txt; M b.txt; M c.txt;M  d.txt
C5 listed during a merge: 400 {"error":"A commit of the listed files waits until the merge, cherry pick or rebase in progress is finished"} | committed: a.txt | status: UU a.txt;M  b.txt;M  c.txt;M  "e f.txt"
C5 listed, nothing staged: what stage-and-commit stages: {"changed":2,"untracked":0,"paths":{"changed":["a.txt","b.txt"],"untracked":[]}}
C5 listed, nothing staged: stage-and-commit: {"went":true,"calls":["stagePaths a.txt,b.txt","commitListed a.txt,b.txt"],"committed":["a.txt","b.txt"],"status":["M c.txt"," M d.txt"," M \"e f.txt\""]}
C6 saved owner "yes", scope 3: {"mode":"tree","picked":[],"scope":"session","owner":false}
C6 saved owner true, scope all: {"mode":"list","picked":[],"scope":"all","owner":true}
C6 nothing saved: {"mode":"list","picked":[],"scope":"session","owner":false}
```

(The 16 Dec 11:29 turn and the C14 count come from a session file that is still being written; they change from run to run.)

How each case reads against the output:

- C1: met. Under "Only this session" the groups list a.txt and b.txt, the head counts 2, the button reads "Commit 1 file", and Commit commits a.txt alone with d.txt still staged (`M  d.txt`) and c.txt untouched; under "All changes" all five are listed and Commit commits a.txt and d.txt. The line reads "3 other changed files not shown" because the fixture also changes `e f.txt` (c.txt, d.txt, e f.txt), one file more than the brief's example.
- C2: met (the groups are empty, the line counts the other 4, "Touched, no change now" lists a.txt; the row is closed until opened).
- C3: met (the outside file is under the unchanged row and not in the groups).
- C4: met (the groups are empty and the unchanged list is empty). The section draws the unchanged row only when its list is not empty (`ChangesSection.svelte:161`, `{#if unchanged.length > 0}`), read, not run.
- C5: met for every listed shape, the stage-and-commit included (only a.txt and b.txt staged and committed).
- C6: met for the saved shapes; per-tab flags and a reload keeping them rest on the tab's instance state, read, not run (no page).
- C7: met for the rows, the date lines and the tooltip "prompt cache rewritten twice, 58k tokens" of the 16:32 turn. The session file now holds prompts on 16 Dec, so a "Wed 16 Dec" date line is drawn at 00:57; the brief's "last at 21:40, no 16 Dec line" no longer matches the file.
- C8: met (costs from the library; an unknown model has no cost; 1-hour writes priced higher).
- C9: met (200 turns, the newest kept).
- C10: met for the aim's answers; the read back that follows `older` is `TranscriptBody.svelte`'s, read, not run.
- C11: met ("Opus 5.5", 25978708 tokens, the sum of the per-message.id kinds, $10.07, no `resultChars`).
- C12: met (no cost, the model from the call, the tokens from the result).
- C13: met (the first turn is a `message` from `brief`; the coordinator line a `message` from `coordinator`).
- C14: met (no turn for a peer line from an agent of the session; another session's line is named by its title, else by its id).
- C15: met ("Result, 42 lines", "Result, failed", the text blocks only of the image result, "Result, 0 lines", the long result cut at 20000 characters (`TURN_CHARS`, `turns.ts:44`) with `cut` true and `lines` the whole count, a later read filling `tlate`).
- C16: met (Brief and From the coordinator heads, no result text).
- C17: met on the server; the Deposits row drawing Add Command... alone follows from `RepoBody.svelte:111` (`if (adding) return commands;`) with `adding` set at `DepositRepo.svelte:218`, read, not run.
- C18: met on the read (`unreached` with no finding; a 400 is a finding); the muted words are `CommandBar.svelte:156` (`data-command-unreached`) with `color: var(--muted)` at line 188, read, not run.
- C19: met (prompt, length, tools, files, cost from the record's model and tokens).
- C20: met (no groups, no line, every edited file unchanged).
- C21: met (a message on two lines counted once; the second read adds g2). The read from the last offset is `agent-usage.ts:122`, `held.offset += read(path, held.offset, (record) => take(sums, record));`.

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| Part 1, Changes filtered to the session's files | done | cases C1 to C6, C20 |
| Part 2, Timeline as turns | done | cases C7 to C10 |
| Part 3, Agents right-hand line | done | cases C11, C12, C21 |
| Part 4, transcripts | done | cases C13 to C16, C19 |
| Part 5, Deposits commands | done | cases C17, C18 |
| `commands.svelte.ts` moved into `terminal/commands/` and split | done | the line counts below list `command-list.ts` and `commands/commands.svelte.ts` |
| Test files of the round (82) | 1 red, not caused by the step | final round below |
| prettier --check | 1 red, not caused by the step | final round below |
| eslint | green | final round below |
| ASCII gate | prints nothing | final round below |
| npm run check | green | final round below |
| Unused exports compared with the base | done | below |

### The final round

How many times the last round ran: twice, by my working record; that count is not verified by a command in this turn, since the first run's output file was in the scratch folder. The second run's output was read in this turn before the scratch folder was removed, and is quoted below; the script that ran it is not quoted, so its exact flags are not verified beyond what its output shows (the five checks the dispatch names, in the order the output shows, vitest over the 82 files below).

The test files (`final-tests.txt`, read in this turn): the test files of the guarded entries the brief names and every changed test file, 82 files:

```
tests/data/helpers/hub-names.test.ts tests/routes/apps/app-manage.test.ts tests/routes/apps/approve.test.ts tests/routes/docs/literature.test.ts tests/routes/docs/memories.test.ts tests/routes/docs/primary-key.test.ts tests/routes/edit/write.test.ts tests/routes/files/fs.test.ts tests/routes/files/open-program.test.ts tests/routes/files/open.test.ts tests/routes/files/search.test.ts tests/routes/files/source.test.ts tests/routes/git/deposit.test.ts tests/routes/git/git.test.ts tests/routes/git/untracked.test.ts tests/routes/hubs/make.test.ts tests/routes/machine/commands.test.ts tests/routes/machine/cpp.test.ts tests/routes/machine/recover.test.ts tests/routes/replace/writing-fix.test.ts tests/routes/sessions/latex-approvals.test.ts tests/routes/sessions/latex.test.ts tests/routes/sessions/terminal.test.ts tests/server/accounts/connect/accounts.test.ts tests/server/accounts/connect/git/routes.test.ts tests/server/accounts/connect/oauth.test.ts tests/server/accounts/mail/routes.test.ts tests/server/files/ops.test.ts tests/server/files/picker.test.ts tests/server/git/deposit/deposit-commit.test.ts tests/server/git/deposit/deposit-index.test.ts tests/server/git/deposit/deposit-remote.test.ts tests/server/git/folder.test.ts tests/server/git/git-ops.test.ts tests/server/git/git-write.test.ts tests/server/git/refs/cherry-pick.test.ts tests/server/git/refs/delete-branch.test.ts tests/server/git/refs/detached.test.ts tests/server/git/untracked/ignore.test.ts tests/server/git/untracked/trash.test.ts tests/server/machine/approvals/approvals.test.ts tests/server/machine/apps/host-manager.test.ts tests/server/machine/hpc/actions.test.ts tests/server/machine/hpc/clusters/setup.test.ts tests/server/machine/hpc/connection-args.test.ts tests/server/machine/lsp/relay.test.ts tests/server/machine/lsp/servers.test.ts tests/server/machine/lsp/svelte-trust.test.ts tests/server/machine/pty/channel.test.ts tests/server/machine/runs/commands/placeholders.test.ts tests/server/machine/runs/lint/eslint-trust.test.ts tests/server/machine/runs/lint/lint-route.test.ts tests/server/machine/usage/refresh.test.ts tests/server/root/hooks-server.test.ts tests/server/sessions/background-agents.test.ts tests/server/sessions/hooks.test.ts tests/server/sessions/transcript-routes.test.ts tests/server/sessions/transcripts.test.ts tests/shell/panes/strip/app-editor-close.test.ts tests/shell/panes/strip/tab-menu.test.ts tests/state/client/held-unsaved.test.ts tests/state/client/terminal/terminal-close.test.ts tests/state/forms/form-draft.test.ts tests/state/forms/page-entry.test.ts tests/state/sessions/autosave.client.test.ts tests/state/sessions/list-order.test.ts tests/state/sessions/served-roots.client.test.ts tests/state/sessions/source/source-disk.client.test.ts tests/state/sessions/source/source.test.ts tests/state/sessions/terminal/chain-marker.client.test.ts tests/state/sessions/transcript-follow.client.test.ts tests/state/sources/repositories/changes/limited.test.ts tests/state/sources/repositories/diff/comment-draft.client.test.ts tests/state/sources/workspaces-real.test.ts tests/state/system/deposit-route.test.ts tests/state/workbench/navigation/pages.test.ts tests/views/sessions/terminal/transcript/turn-window.test.ts tests/views/shared/changes/discard-untracked.test.ts tests/views/shared/changes/prepared-message.test.ts tests/views/shared/changes/untracked-writes.test.ts tests/views/sources/repositories/open-version.test.ts tests/views/sources/repositories/owner-records.test.ts
```

The output (`.agents/scratch/final-out2.txt`), with the passing test lines, the plugin timing notes and the git hint lines the fixtures print left out, and the reporter's marks written by name:

```
== vitest
 RUN  v4.1.11 /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223
 <heavy right-pointing angle quotation mark> |unit| tests/routes/git/git.test.ts (17 tests | 1 failed) 26007ms
     <multiplication sign> refuses each asking action unconfirmed, and takes it confirmed with its fields 8739ms
 FAIL  |unit| tests/routes/git/git.test.ts > the Source Control actions > refuses each asking action unconfirmed, and takes it confirmed with its fields
Error: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 <heavy right-pointing angle quotation mark> tests/routes/git/git.test.ts:140:5
 Test Files  1 failed | 81 passed (82)
      Tests  1 failed | 931 passed (932)
   Start at  11:58:39
   Duration  126.06s (transform 36.17s, setup 0ms, import 209.45s, tests 276.31s, environment 162ms)
vitest exit=1
== prettier --check
prettier exit=1
Checking formatting...
[warn] .oculus/project.yml
[warn] Code style issues found in the above file. Run Prettier with --write to fix.
== eslint
eslint exit=0
== ASCII gate
find: bin: No such file or directory
ascii exit=0
== npm run check
> oculus@1.1.0 check
> svelte-kit sync && svelte-check --tsconfig ./tsconfig.json
1797419164035 START "/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223"
1797419164052 COMPLETED 4806 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit=0
```

The ASCII gate printed no line of its own (the `find: bin` line is `find` saying the gate's `bin` folder does not exist in this tree; the exit is 0).

Evidence on the two red lines:

- The timed-out test. On the copy of the unchanged tree it also timed out (`6145ms`, `Error: Test timed out in 5000ms.`, in the first run above). Alone in the built tree with a longer limit (`env -u TMPDIR nice -n 10 npx vitest run tests/routes/git/git.test.ts -t "refuses each asking action" --testTimeout=120000`) it passed: `Tests  1 passed | 16 skipped (17)`, `tests 4.42s`. It loops over 18 actions (`sed -n '/const ASKING/,/^    \];/p' tests/routes/git/git.test.ts | grep -c "^ *\['"` printed 18), and each iteration calls `options()`, which calls `loadConfig(engineDir())` (`git.test.ts:32-35`). Timing 18 `loadConfig` calls on each tree (`.agents/scratch/config-time.ts`, run with `node --no-warnings --import .agents/scratch/register.mjs`) printed:

```
round 1, built tree: 4215 ms for 18 reads
round 1, base tree: 4119 ms for 18 reads
round 2, built tree: 4013 ms for 18 reads
round 2, base tree: 4108 ms for 18 reads
```

  with `uptime` at `load averages: 8.85 12.44 13.98` and `ps -Ao pcpu,comm -r` listing `wdavdaemon` at 60.2 % right after. The config reads take about 4.1 s of the test's 5 s in both trees at that load. Its source:

```ts
// Times loadConfig over the built tree's config and the base tree's, 18 reads each, the count of
// reads the slow git route test makes (one per iteration, through its options()).
import { join } from 'node:path';
const WT = process.cwd();
const { loadConfig } = await import(join(WT, 'src/lib/data/sources/config.ts'));
const base = join(WT, '../O223-base');
for (const round of [1, 2]) {
    for (const [name, dir] of [
        ['built tree', WT],
        ['base tree', base]
    ]) {
        const start = performance.now();
        for (let i = 0; i < 18; i += 1) loadConfig(dir);
        console.log(`round ${round}, ${name}: ${(performance.now() - start).toFixed(0)} ms for 18 reads`);
    }
}
```

  The test is tagged slow (`{ tags: ['slow'] }`, `git.test.ts:142`). No limit was raised in any file.
- `.oculus/project.yml`: `git diff --quiet -- .oculus/project.yml` exits 0 (the file is as committed), and `git show HEAD:.oculus/project.yml | npx prettier --check --stdin-filepath .oculus/project.yml` exits 1.

### Unused exports

`sh utils/unused-exports.sh > .agents/scratch/unused-now.txt` (exit 0), then `diff ../O223-base/unused-exports.txt .agents/scratch/unused-now.txt`:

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

Every difference is a rename (`MAX_TIMELINE` to `MAX_TURNS`), the moved file's path, or an export the step now uses (`realFolder`, `foldFrom`). The step adds no unused export.

### The other checks

- History words: the added lines and the new files, grepped for `used to|previously|no longer|formerly|was renamed|the old |legacy|this step|this package|O223|migrat`, gave four hits, each in its runtime sense: "refused too" (the letters of "used to"), "the path it was renamed from" (a git rename), "a subagent the record no longer lists", "which an ended terminal no longer says".
- Size caps: `awk '($2 ~ /\.svelte$/ && $1>520) || ($2 ~ /^src\/.*\.ts$/ && $1>880)'` over the line counts below printed nothing. At the cap exactly: `src/lib/data/model/index.ts` 880, `TranscriptBody.svelte` 520.
- Folder counts: `ls -A <folder> | wc -l` over every folder of a changed `src` file: the highest is 10 (six folders, among them `src/lib/views/shared/changes/groups` and `src/lib/views/sessions/terminal`).
- Changed names: `grep -rn "ChangesTouched\|TOUCHED_ROW\|touchedOpen\|ch_touched\|sources/repositories/changes/owner-index\|sources/repositories/changes/owner-input\|terminal/commands\.svelte\|ev_bust\|ev_k_\|ag_chars\|ev_turn\|MAX_TIMELINE" src tests config docs README.md` printed nothing.
- `.agents/scratch/` is removed before the hand-back.

## Files and line counts

`wc -l` of every file the step changed or added (`git diff --name-only` and the untracked files, `package-lock.json` left out, 88 files):

```
694 config/text/server.yml
18 config/text/views/sessions/agents.yml
160 config/text/views/sessions/changes.yml
24 config/text/views/sessions/timeline.yml
29 config/text/views/sessions/transcript.yml
54 config/text/views/shared/commands.yml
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
151 src/lib/server/sessions/stores/agent-usage.ts
166 src/lib/server/sessions/stores/background.ts
200 src/lib/server/sessions/stores/changes.ts
463 src/lib/server/sessions/stores/codex.ts
44 src/lib/server/sessions/stores/prices.ts
701 src/lib/server/sessions/stores/transcripts.ts
487 src/lib/server/sessions/stores/turns.ts
382 src/lib/server/sessions/transcript-routes.ts
221 src/lib/server/transcripts/usage.ts
879 src/lib/state/client/context.ts
874 src/lib/state/client/selectors.svelte.ts
199 src/lib/state/client/shapes/client-state.ts
413 src/lib/state/sessions/folds.ts
59 src/lib/state/sessions/terminal/commands/command-list.ts
848 src/lib/state/sessions/terminal/commands/commands.svelte.ts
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
45 src/lib/views/sessions/terminal/grid/links/grid-links.ts
209 src/lib/views/sessions/terminal/grid/links/path-links.ts
493 src/lib/views/sessions/terminal/Terminal.svelte
120 src/lib/views/sessions/terminal/transcript/tab-session.svelte.ts
520 src/lib/views/sessions/terminal/transcript/TranscriptBody.svelte
391 src/lib/views/sessions/terminal/transcript/turn-rows.ts
283 src/lib/views/sessions/terminal/transcript/TurnList.svelte
227 src/lib/views/sessions/terminal/transcript/TurnRun.svelte
440 src/lib/views/shared/changes/CommitBox.svelte
666 src/lib/views/shared/changes/groups/change-menu.ts
483 src/lib/views/shared/changes/groups/GroupList.svelte
57 src/lib/views/shared/changes/groups/owner-index.svelte.ts
84 src/lib/views/shared/changes/groups/owner-input.ts
190 src/lib/views/shared/changes/pane/RepoBody.svelte
344 src/lib/views/shared/explorer/tree/control/picks.svelte.ts
695 src/lib/views/shared/explorer/tree/menu/row-menu.ts
191 src/lib/views/shared/sessions/CommandBar.svelte
149 src/lib/views/shared/sessions/commands.ts
167 src/lib/views/shared/sessions/sections/AgentRows.svelte
165 src/lib/views/shared/sessions/sections/changes/changes-folds.ts
203 src/lib/views/shared/sessions/sections/changes/ChangesRepo.svelte
238 src/lib/views/shared/sessions/sections/changes/ChangesRepository.svelte
172 src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte
114 src/lib/views/shared/sessions/sections/changes/ChangesUnchanged.svelte
167 src/lib/views/shared/sessions/sections/changes/session-changes.svelte.ts
105 src/lib/views/shared/sessions/sections/session-sections.ts
160 src/lib/views/shared/sessions/sections/SessionSections.svelte
207 src/lib/views/shared/sessions/sections/TimelineTurns.svelte
301 src/lib/views/sources/repositories/diff/diff-read.ts
242 src/lib/views/sources/repositories/repo/Repo.svelte
451 src/lib/views/sources/repositories/Repositories.svelte
171 tests/fixtures/sessions-fixture.ts
236 tests/routes/git/git.test.ts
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
```

`package-lock.json` is changed too (genai-prices 0.3.0; `git diff package.json` adds `"@pydantic/genai-prices": "0.3.0"`). Deleted at their old paths (`git status --short`, ` D`): `src/lib/state/sessions/terminal/commands.svelte.ts` (now `terminal/commands/commands.svelte.ts`), `src/lib/views/shared/sessions/sections/changes/ChangesTouched.svelte` (now `ChangesUnchanged.svelte`), `src/lib/views/sources/repositories/changes/owner-index.svelte.ts` and `owner-input.ts` (now under `src/lib/views/shared/changes/groups/`).

Paths written that the brief's list does not name, each with its reason:

- `config/text/server.yml`: the export heads (`brief: Brief`, `coordinator: From the coordinator`, `peer: From session {0}`) and the three refusal sentences of the listed commit.
- `src/lib/server/sessions/stores/changes.ts`, `src/lib/server/sessions/stores/transcripts.ts`: the watch keeps the agents' usage reads across scans (`createAgentUsages(foldFrom)`), so an agent transcript is read only as far as it grew (C21).
- `src/lib/server/transcripts/usage.ts`: the usage reader carries the message `id` and `cacheCreation1h`, which the dedupe and the 1-hour price need.
- `src/lib/state/sources/repositories/diff/subject.ts`, `src/lib/views/sources/repositories/diff/diff-read.ts`: Open Changes on a group under "Only this session" names the listed paths to the diff (`listed?: string[]`, `subject.ts:57`).
- `src/lib/views/shared/changes/groups/change-menu.ts`: a group head's writes under "Only this session" act on the listed paths alone, through per-path writes (`discardPaths`, line 246).
- `src/lib/ui/controls/segment/Segment.svelte`: the switch "Only this session" / "All changes" sits in a tree row's actions, which needs the row's tab stop (`tabindex`) and the small size (`small`).
- `src/lib/views/sessions/terminal/Terminal.svelte`: hands the transcript body `opened={session.results}`, `aim={session.aim}`, `onaim={session.dropAim}`.
- `src/lib/state/sources/repositories/repositories.ts`: `changeCount` removed, its one user gone.
- `src/lib/views/shared/sessions/sections/changes/session-changes.svelte.ts` (new) and `ChangesUnchanged.svelte` (the renamed `ChangesTouched.svelte`): the section's derived state kept out of `ChangesSection.svelte`.
- `src/lib/state/system/machine/schedules/schedule.svelte.ts`, `tests/state/sessions/served-roots.client.test.ts`, `tests/state/sessions/terminal/chain-marker.client.test.ts`: a comment or an import naming the moved file's path.

## Docs

- `README.md:29` ("The Sessions tab follows every Claude Code or Codex session on the machine, with its terminal, transcript, timeline and changes, and an agent's worktree is listed under its repository."): still true.
- `README.md:30` ("A repository's build and test commands come from its `.oculus/commands.yml` and from what oculus finds: CMake presets, `package.json` scripts and `Makefile` targets."): still true; it does not say that a project folder holding a `project.yml` now answers with its own `.oculus/commands.yml`.
- `docs/HELP.md:304` ("The Details, Changes, Timeline and Agents of one agent session, in a tab of its own."): still true.
- `docs/HELP.md:37` ("A schedule runs a task, a command of a repository's `.oculus/commands.yml` or a prompt on a cron pattern ..."): still true; the schedules keep `repositoryOf` (`grep -rn "repositoryOf(" src` lists `schedules/watch.ts:222`, `schedules/routes.ts:184`, `schedules/file.ts:184`).

## The guarded.md Code lines the move makes false

- G69, `guarded.md:289`: `` Code: `src/lib/state/shared/stores/served-roots.svelte.ts`, `forgetOutside` in `src/lib/state/sessions/terminal/commands.svelte.ts` and `src/lib/state/sessions/latex/latex.svelte.ts`, ... `` names the old path; the file is now `src/lib/state/sessions/terminal/commands/commands.svelte.ts`.
- G94, `guarded.md:351`: `` Code: `src/lib/state/sessions/terminal/commands.svelte.ts`; `MARKER_FORMAT` in `src/lib/data/helpers/run/marker.ts`. `` names the old path; the same new path.

## The library's 1-hour cache-write key

genai-prices 0.3.0 (exact pin) takes `input_tokens` as the whole input, `cache_write_tokens` as every cache write, and `cache_write_1h_tokens` as the part of those writes made for an hour, which it takes out of the 5-minute writes and prices at the 1-hour rate. `messagePrice` in `src/lib/server/sessions/stores/prices.ts` sends `input_tokens: input + cacheWrite + cacheRead`, `cache_write_tokens: cacheWrite`, `cache_write_1h_tokens: cacheWrite1h`. The case run shows the effect: 46352 tokens written at 5 minutes cost $0.234, and at one hour $0.373056 (C8). The real session's 16:32 turn holds only 1-hour writes (`cacheWrite: 125535`, `cacheWrite1h: 125535`, C7).

## Judgment calls

- A turn's cost is computed on the server from its usage (`record.ts`, `prices.ts`), each message counted once by its `message.id`, so the page needs no price list.
- A turn opens with the prompt's text, else the record's text (`fold.ts:275`, `openTurn(acc, prompt || text, stamp)`).
- The turn before the first prompt is dropped when it holds no prompt, no tool, no file and no usage (`record.ts:379-387`).
- A Codex turn's uncached input is the input less the cache reads and the cache writes (`codex.ts:296`).
- A peer line marked as a hand-back (`origin.handback === true`) stays out, as a line whose sender is a listed agent does (`turns.ts:284`).
- An agent's tokens are the sum of every kind (input, output, cache reads, cache writes), as C11's sum shows; the agent usage reader is kept by the watch, so each file is read only as far as it grew.
- The Markdown export reads turns with `texts: false` (`transcript-routes.ts:353`), so no result text is read for it.
- `SessionFile` gained `edited` and `real` (`model-sessions.ts:22`, `:27`), the real path for matching git's paths through links.
- The press target of a Timeline row is held in `open-session.ts` (`aimOf`, line 124), never saved in the tab's state.
- The listed commit refuses a path outside the root and refuses while a merge, a cherry pick or a rebase is in progress, on the server (C5).
- "Commit n files" counts the staged files, else what a commit with nothing staged would stage, and is drawn only while the filter hides a staged file and the commit takes at least one; otherwise the button keeps "Commit" (C1 to C4).
- When the channel cut a change list, the Session tab reads the lists uncut, and its commit waits with the existing words `workbench.list_loading` (`session-changes.svelte.ts:152`) or the read's failure sentence; no new word.
- The switch's accessible name reuses `sessions.section_changes` (`ChangesRepository.svelte:172`).
- The commands store keeps a `CommandList` (the answer plus `unreached`); a thrown fetch answers no finding and `unreached: true`; a refusal stays a finding (C18).
- The row of commands draws Add Command... alone for an answered empty list only in the Deposits view (`RepoBody.svelte`'s new `adding` prop, set at `DepositRepo.svelte:218`); the Repositories view keeps drawing the row only for a repository with a command, a finding, or a read the server did not answer, since the screen list covers only the Deposits view. The orchestrator may rule the Repositories view in too, which is one prop passed by `Repo.svelte`.
- A folder answers with its own commands only when it is under a served root and its `project.yml` is a regular file (`repo.ts:54`, `lstatSync(join(folder, 'project.yml')).isFile()`), checked before `repositoryOf`; a folder that is neither is refused with the existing sentence (C17).
- The commands store and its read are split: `command-list.ts` holds the answer's shapes and the read; `commands.svelte.ts` keeps the runs, the questions and the output.

## Visible changes, before and after

- Changes group rows: a switch "Only this session" / "All changes" (`sessions.ch_scope_session`, `sessions.ch_scope_all`), starting on "Only this session"; under it only the session's files.
- New muted line under the groups while the filter hides changes: "3 other changed files not shown" (`sessions.ch_hidden`, C1).
- Commit button: "Commit 1 file" / "Commit n files" (`git.commit_listed`) while the filter hides a staged file and the commit takes one or more; "Commit" otherwise.
- The last row: before, "Touched by this session" (`sessions.ch_touched`), with "No file touched yet." when empty and names not pressable; after, "Touched, no change now" (`sessions.ch_unchanged`), folded closed, drawn only when it lists a file, a press on a name opening the file.
- Timeline: before, event rows with "prompt cache rewritten, n tokens" (`ev_bust`) and "finished in n s" (`ev_turn`); after, a date line where the day changes, one row per prompt with the time, the first line, minutes, tools, files and cost, "Before the first prompt" (`sessions.tl_before`), the cache rewrites in the row's tooltip ("prompt cache rewritten twice, 58k tokens"), a press opening the transcript at that prompt.
- Agents: before, the right-hand line ended with "n chars" (`ag_chars`); after, the model ("Opus 5.5"), the tokens ("26M tokens") and the cost ("$10.07").
- Transcript: an agent's first turn headed as its brief; a coordinator's message and another session's message as message turns; a folded "Result, n lines" / "Result, failed" row under each tool call (`sessions.turn_result`, `sessions.turn_result_failed`).
- Markdown export: "## Brief", "## From the coordinator", "## From session <name>" heads.
- Deposits row of commands: before, "1 not read" for a project inside the hub (`commands.findings: '{0} not read'`); after, the project folder's own commands, or Add Command... alone.
- The commands bar everywhere it is drawn: a read the server did not answer shows "Server not reachable" (`commands.unreachable`) in muted words in place of "1 not read".
- Add Command... tooltip: before "Add a command to this repository's .oculus/commands.yml"; after "Add a command to this folder's .oculus/commands.yml" (C17 on both trees).
- New refusal sentences the page shows when the server refuses a listed commit: "A commit names a folder or a list of paths, not both", "A commit of the listed files waits until the merge, cherry pick or rebase in progress is finished", "The path {0} is in conflict, so nothing was committed" (`config/text/server.yml:469-471`). The brief does not name these words; they are worded as the route's other refusals are.

## Wrong or impossible

- The red vitest line and the red prettier line of the final round, with their evidence above. The vitest timeout is a test this step does not change, timing out on the unchanged tree too.
- The count of final rounds (two) is from my working record, not from a command in this turn.
- The brief's C7 expects the last prompt at 21:40 on 15 Dec and no 16 Dec date line; the session file has grown since (prompts at 00:57, 10:55 and 11:29 on 16 Dec), so the 16 Dec date line is right for the file as it is now.
- Outside this step: the machine usage view counts a Claude message once per line (`src/lib/server/machine/usage/transcripts.ts:140-143` adds every line's `claudeUsage(value)` with no message-id check), while Claude Code writes one message on several lines with its whole usage on each (the agent transcript of C11 holds 227 assistant lines with usage, `grep '"type":"assistant"' <file> | grep -c '"usage"'`, for 132 messages), so that view overcounts; the session records of this step count each `message.id` once.
- The ASCII gate's `find src tests bin config` names a `bin` folder this tree does not have; `find` says so and the gate still reads the other three.
