// Layer 2, client state. The schemas of what the terminals store reads off the wire: one terminal
// as the `sessions` payload and a start's answer carry it, the list of them, and the `pty:` payload
// of a pane's output with the size a screen carries. Each answers the data model's own type, so a
// store never casts what the server sent.

import { z } from 'zod';
import type { AppTaskRef, PtyPayload, Terminal } from '../../../data/model/index.ts';
import { readAs, survivorsShape } from '../../../data/shapes/shapes.ts';

/** The task of an app a project command stands for, as the commands route lists it. */
export const appTaskShape = z.object({
    app: z.string(),
    appTitle: z.string(),
    type: z.string(),
    key: z.string(),
    label: z.string(),
    definition: z.record(z.string(), z.unknown()),
    background: z.boolean(),
    group: z.enum(['build', 'test']).nullable(),
    isDefault: z.boolean(),
    folder: z.string()
}) satisfies z.ZodType<AppTaskRef>;

/** One terminal with every field the page draws; the server sets all of them but `foreign`. */
export const terminalShape = z.object({
    id: z.string(),
    name: z.string(),
    title: z.string(),
    icon: z.string(),
    color: z.string(),
    kind: z.enum(['claude', 'codex', 'shell', 'app']),
    app: z.string(),
    cwd: z.string(),
    command: z.string(),
    pid: z.number(),
    created: z.string(),
    attached: z.boolean(),
    resumes: z.object({ tool: z.enum(['claude', 'codex']), id: z.string() }).nullable(),
    task: z.boolean(),
    exit: z.number().nullable(),
    job: z
        .object({
            repo: z.string(),
            name: z.string(),
            source: z.enum(['file', 'found', 'app', 'latex', 'website']).optional(),
            token: z.string().optional(),
            chain: z.array(z.object({ name: z.string(), cwd: z.string() })).optional(),
            app: z
                .object({
                    app: z.string(),
                    title: z.string(),
                    type: z.string(),
                    background: z.boolean()
                })
                .optional(),
            matchers: z.array(z.string()).optional(),
            latex: z
                .object({
                    step: z.string(),
                    main: z.string(),
                    recipe: z.string().optional(),
                    target: z
                        .union([
                            z.object({ hub: z.string(), key: z.string() }),
                            z.object({ root: z.string(), path: z.string() })
                        ])
                        .optional()
                })
                .optional()
        })
        .nullable(),
    foreign: z.boolean().optional(),
    background: z.boolean().optional(),
    agent: z.object({ tool: z.enum(['claude', 'codex']), pid: z.number() }).nullable(),
    byHand: z.object({ session: z.string(), cols: z.number(), rows: z.number() }).optional()
}) satisfies z.ZodType<Terminal>;

/**
 * The terminals of a list: the list itself when every item is a terminal, so a view gets the same
 * objects, else a new list of the items that are.
 */
const terminalsShape = survivorsShape(terminalShape);

/**
 * The terminals of a `sessions` payload: every one `listed`, and the reader's own, `terminals`,
 * which leave out the ones Oculus runs for itself.
 */
type ReadTerminals = { listed: Terminal[]; terminals: Terminal[] };

/**
 * A reader of the `sessions` payload's terminals that reads a list once. The terminals are asked
 * for by id on every render, so the answer for a list is held until another list is handed in.
 * It answers null for a value that is no list.
 */
export function terminalsReader(): (list: unknown) => ReadTerminals | null {
    let heard = false;
    let from: unknown;
    let read: ReadTerminals | null = null;
    return (list) => {
        if (heard && list === from) return read;
        heard = true;
        from = list;
        const listed = readAs(terminalsShape, list);
        read =
            listed === null
                ? null
                : { listed, terminals: listed.filter((one) => one.background !== true) };
        return read;
    };
}

/** A whole number of cells above 0, or absent for any other value. */
const cellsShape = z.number().int().positive().optional().catch(undefined);

/**
 * The bytes a `pty:` payload carries, base64 as sent, and what a screen carries beside them: the
 * pane's columns and rows, whether the page holds the size, and the turn of its last resize.
 */
const ptyPayloadShape = z.object({
    bytes: z.string().catch(''),
    cols: cellsShape,
    rows: cellsShape,
    held: z.boolean().optional().catch(undefined),
    turn: z.number().optional().catch(undefined)
}) satisfies z.ZodType<PtyPayload>;

/**
 * The encoded bytes of a `pty:` payload, the empty text for a payload that carries none, the
 * pane's size when the payload carries both its columns and its rows as whole numbers, else null,
 * and whether the page holds the size and the turn the server last had from it, when it says so.
 */
export function ptyPayloadOf(payload: unknown): {
    bytes: string;
    size: { cols: number; rows: number } | null;
    held: boolean | undefined;
    turn: number | undefined;
} {
    const read = readAs(ptyPayloadShape, payload);
    const { cols, rows } = read ?? {};
    return {
        bytes: read?.bytes ?? '',
        size: cols === undefined || rows === undefined ? null : { cols, rows },
        held: read?.held,
        turn: read?.turn
    };
}
