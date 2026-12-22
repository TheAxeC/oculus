// Layer 4, test helper. The lines of a Claude transcript and of a Codex rollout, each written as
// the tool writes one, at a time `second` seconds after a fixed start, for the tests of the
// transcript reads and the transcript route; and a whole transcript of one prompt and one answer
// stamped at a given time (`promptAndAnswer`), for the tests of the scan's batches and of the
// sessions watcher.

/** One Claude record of a human turn holding `text`. */
export function said(text: string, second: number): string {
    return JSON.stringify({
        type: 'user',
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        origin: { kind: 'human' },
        message: { role: 'user', content: text }
    });
}

/** A meta user record at `second` that `origin` sent: the coordinator, a session or an agent. */
export function sent(text: string, origin: Record<string, unknown>, second: number): string {
    return JSON.stringify({
        type: 'user',
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        isMeta: true,
        origin,
        message: { role: 'user', content: text }
    });
}

/** The answer of one Agent call, with the result Claude Code writes beside it. */
export function answered(id: string, result: Record<string, unknown>, second: number): string {
    return JSON.stringify({
        type: 'user',
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        message: {
            role: 'user',
            content: [{ type: 'tool_result', tool_use_id: id, content: 'answered' }]
        },
        toolUseResult: result
    });
}

/** An assistant turn calling the Agent tool once for each id. */
export function calls(ids: string[], second: number): string {
    return JSON.stringify({
        type: 'assistant',
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        message: {
            role: 'assistant',
            content: ids.map((id) => ({
                type: 'tool_use',
                id,
                name: 'Agent',
                input: {
                    description: id,
                    subagent_type: 'general-purpose',
                    run_in_background: id === 'toolu_bg'
                }
            }))
        }
    });
}

/** An assistant turn saying `text`. */
export function assistant(text: string, second: number): string {
    return JSON.stringify({
        type: 'assistant',
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        message: { role: 'assistant', content: [{ type: 'text', text }] }
    });
}

/** An assistant turn saying `text` and calling one tool for each id, all on one line. */
export function spoken(text: string, ids: string[], second: number): string {
    const content = ids.map((id) => ({ type: 'tool_use', id, name: 'Bash', input: {} }));
    return JSON.stringify({
        type: 'assistant',
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        message: { role: 'assistant', content: [{ type: 'text', text }, ...content] }
    });
}

/** One record of a Codex rollout: a completed item of `thread`, at `second`. */
export function item(thread: string, value: Record<string, unknown>, second: number): string {
    return JSON.stringify({
        timestamp: new Date(1760000000000 + second * 1000).toISOString(),
        type: 'event_msg',
        payload: { type: 'item_completed', thread_id: thread, item: value }
    });
}

/** The opening `session_meta` of a Codex rollout, with the fields a subagent's carries. */
export function meta(id: string, extra: Record<string, unknown>): string {
    return JSON.stringify({
        timestamp: new Date(1760000000000).toISOString(),
        type: 'session_meta',
        payload: { id, cwd: '/w', ...extra }
    });
}

/**
 * The whole transcript of Claude session `id`: one human prompt and one answer, both stamped at
 * `at`, in milliseconds.
 */
export function promptAndAnswer(id: string, at: number): string {
    const stamp = new Date(at).toISOString();
    return [
        {
            type: 'user',
            timestamp: stamp,
            sessionId: id,
            cwd: '/ws/project',
            origin: { kind: 'human' },
            message: { role: 'user', content: `prompt of ${id}` }
        },
        {
            type: 'assistant',
            timestamp: stamp,
            message: {
                role: 'assistant',
                model: 'claude-test',
                content: [{ type: 'text', text: 'done' }],
                usage: { input_tokens: 1, output_tokens: 1 }
            }
        }
    ]
        .map((one) => JSON.stringify(one))
        .join('\n')
        .concat('\n');
}
