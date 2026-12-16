// Layer 2, client state. The read of one folder's project commands (GET /api/commands), which the
// commands store beside it (commands.svelte.ts) holds through the query client: the commands and
// the findings the server answered, a refusal the server gave as one finding with its sentence, an
// answer of another shape as one finding with the page's sentence, and a read that got no answer
// at all as no finding and `unreached`, so a view says the server could not be reached in place of
// a count of files not read. It is a module of its own because the shapes of the answer and the
// read are one concern, and the store keeps its runs, its questions and its output apart from it.

import { z } from 'zod';
import type { CommandsAnswer, ProjectCommand } from '../../../../data/model/index.ts';
import { readAs, readJson, rowsShape } from '../../../../data/shapes/shapes.ts';
import { t } from '../../../shared/words/text.ts';
import { appTaskShape } from '../terminal-payloads.ts';

/** A folder's commands as the page holds them: the answer, and whether the read got none. */
export type CommandList = CommandsAnswer & { unreached: boolean };

const commandShape = z.object({
    name: z.string(),
    run: z.string(),
    cwd: z.string(),
    depends_on: z.array(z.string()).catch([]),
    default: z.enum(['build', 'test']).optional().catch(undefined),
    source: z.enum(['file', 'found', 'app']),
    entry: z.object({ file: z.string(), line: z.number() }).optional().catch(undefined),
    task: appTaskShape.optional().catch(undefined),
    matchers: z.array(z.string()).optional().catch(undefined)
}) satisfies z.ZodType<ProjectCommand>;

const findingShape = z.object({ file: z.string(), field: z.string(), message: z.string() });

const answerShape = z.object({
    commands: rowsShape(commandShape).catch([]),
    findings: rowsShape(findingShape).catch([])
}) satisfies z.ZodType<CommandsAnswer>;

/** The sentence a refused request of the commands routes answers with. */
export const errorShape = z.object({ error: z.string().optional().catch(undefined) });

/** An answer the page holds as it came, a read that got one. */
export function heldList(answer: CommandsAnswer): CommandList {
    return { ...answer, unreached: false };
}

/** Read the commands of `folder`, never rejecting. */
export async function readCommandList(folder: string): Promise<CommandList> {
    const said = (message: string): CommandList =>
        heldList({ commands: [], findings: [{ file: folder, field: '', message }] });
    let response: Response;
    try {
        response = await fetch(`/api/commands?repo=${encodeURIComponent(folder)}`);
    } catch {
        return { commands: [], findings: [], unreached: true };
    }
    const raw = await readJson(response);
    if (!response.ok) return said(readAs(errorShape, raw)?.error ?? String(response.status));
    const answer = readAs(answerShape, raw);
    return answer === null ? said(t('commands.unreadable')) : heldList(answer);
}
