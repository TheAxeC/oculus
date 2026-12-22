// Layer 2, server tests. A session's record keeps every turn of its Timeline, every subagent it
// dispatched and every file it touched (server/sessions/record.ts), however long the session ran,
// and each prompt whole however long it is. A Claude session in a scratch folder is folded by
// readSession as the sessions watcher folds it. The customization viewer serves a listed file
// whole however large (server/sessions/stores/customizations.ts).
//
// A record that kept only the newest of them would leave the Timeline, the Agents section and the
// Changes section without the oldest turns, agents and files the session holds.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from 'vitest';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { handleCustomizations } from '../../../src/lib/server/sessions/stores/customizations.ts';
import { readSession } from '../../../src/lib/server/sessions/stores/transcripts.ts';

const SESSION = 'b2c4a7e0-0000-4000-8000-0000000000ae';

/** How many prompts, subagents and edited files the session holds. */
const TURNS = 250;
const AGENTS = 150;
const FILES = 250;

/** The session's lines: each prompt, then an assistant message with its tool calls. */
function transcript(): string {
    const start = Date.parse('2026-12-01T09:00:00Z');
    const at = (step: number) => new Date(start + step * 1000).toISOString();
    const lines: string[] = [];
    for (let turn = 0; turn < TURNS; turn += 1) {
        lines.push(
            JSON.stringify({
                type: 'user',
                timestamp: at(turn * 10),
                origin: { kind: 'human' },
                message: { role: 'user', content: `prompt ${String(turn)}` }
            })
        );
        const calls = [];
        if (turn < FILES) {
            calls.push({
                type: 'tool_use',
                id: `toolu_edit_${String(turn)}`,
                name: 'Edit',
                input: { file_path: `/work/repo/file-${String(turn)}.txt` }
            });
        }
        if (turn < AGENTS) {
            calls.push({
                type: 'tool_use',
                id: `toolu_agent_${String(turn)}`,
                name: 'Agent',
                input: { description: `agent ${String(turn)}`, subagent_type: 'general' }
            });
        }
        lines.push(
            JSON.stringify({
                type: 'assistant',
                timestamp: at(turn * 10 + 1),
                message: { role: 'assistant', content: calls }
            })
        );
    }
    return `${lines.join('\n')}\n`;
}

it('keeps every one of 250 turns, 150 agents and 250 edited files', () => {
    const path = join(scratchDir('oculus-whole-record-'), `${SESSION}.jsonl`);
    writeFileSync(path, transcript());
    const record = readSession(path);
    expect({
        turns: record.turns.length,
        agents: new Set(record.agents.map((agent) => agent.description)).size,
        files: record.files.filter((file) => file.edited).length
    }).toEqual({ turns: TURNS, agents: AGENTS, files: FILES });
    expect(record.turns.map((turn) => turn.prompt)).toEqual(
        Array.from({ length: TURNS }, (_, at) => `prompt ${String(at)}`)
    );
});

it("keeps every one of 250 files a subagent's own transcript edited in the session's repository", () => {
    const store = scratchDir('oculus-whole-agent-');
    const repo = join(store, 'repo');
    mkdirSync(join(repo, '.git'), { recursive: true });
    const subagents = join(store, SESSION, 'subagents');
    mkdirSync(subagents, { recursive: true });
    const stamp = '2026-12-01T09:00:00.000Z';
    const session = [
        {
            type: 'assistant',
            timestamp: stamp,
            cwd: repo,
            message: {
                role: 'assistant',
                content: [{ type: 'tool_use', id: 'toolu_a', name: 'Agent', input: {} }]
            }
        },
        {
            type: 'user',
            timestamp: stamp,
            cwd: repo,
            message: {
                role: 'user',
                content: [{ type: 'tool_result', tool_use_id: 'toolu_a', content: 'done' }]
            },
            toolUseResult: { agentId: 'a1' }
        }
    ];
    const path = join(store, `${SESSION}.jsonl`);
    writeFileSync(path, `${session.map((line) => JSON.stringify(line)).join('\n')}\n`);
    const edits = Array.from({ length: FILES }, (_, at) =>
        JSON.stringify({
            type: 'assistant',
            timestamp: stamp,
            message: {
                role: 'assistant',
                content: [
                    {
                        type: 'tool_use',
                        id: `toolu_e${String(at)}`,
                        name: 'Edit',
                        input: { file_path: join(repo, `file-${String(at)}.txt`) }
                    }
                ]
            }
        })
    );
    writeFileSync(join(subagents, 'agent-a1.jsonl'), `${edits.join('\n')}\n`);
    const agent = readSession(path).agents.find((one) => one.id === 'toolu_a');
    expect(agent?.files?.length).toBe(FILES);
});

it('keeps a prompt of 30000 characters whole on its turn', () => {
    const path = join(scratchDir('oculus-whole-prompt-'), `${SESSION}.jsonl`);
    const prompt = 'p'.repeat(30000);
    const line = {
        type: 'user',
        timestamp: '2026-12-01T09:00:00.000Z',
        origin: { kind: 'human' },
        message: { role: 'user', content: prompt }
    };
    writeFileSync(path, `${JSON.stringify(line)}\n`);
    expect(readSession(path).turns.map((turn) => turn.prompt)).toEqual([prompt]);
});

it('serves a listed instruction file of 1.5 MB whole to the customization viewer', async () => {
    const workspace = scratchDir('oculus-whole-customization-');
    const account = join(workspace, 'account');
    mkdirSync(account);
    const text = `# Rules\n${'r'.repeat(1_500_000)}\n`;
    writeFileSync(join(workspace, 'CLAUDE.md'), text);
    const query = new URLSearchParams({
        agent: 'claude',
        workspace,
        file: join(workspace, 'CLAUDE.md')
    });
    const accounts = [{ tool: 'claude', label: 'own', dir: account }];
    const request = new Request(`http://127.0.0.1:8791/api/customizations?${query.toString()}`);
    const response = handleCustomizations(request, accounts, []);
    expect(response.status).toBe(200);
    expect(((await response.json()) as { text: string }).text).toBe(text);
});
