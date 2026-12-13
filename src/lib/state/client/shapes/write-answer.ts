// Layer 2, client state. The shapes a write's answer is read through (writes.svelte.ts): the parts
// of the answer the page reads, the refusals it lists, and the configured wait a write is given up
// after. A file of its own so the store holds only the sending.

import { z } from 'zod';
import { optionalTextShape, survivorsShape, unchanged } from '../../../data/shapes/shapes.ts';
import type { WriteAnswer } from '../../shared/stores/shapes.ts';

/** One refusal the endpoint names, answered as the endpoint sent it. */
const refusalShape = unchanged(z.object({ field: z.string(), reason: z.string() }));

/** One finding of a deposit Stage's or Commit's secret scan, as the endpoint sent it. */
const findingShape = unchanged(
    z.object({ kind: z.enum(['secret', 'large', 'readme']), path: z.string(), mb: z.number() })
);

/**
 * The parts of a write's answer the page reads, each with the value it takes when the answer has
 * none: a list that is no list is empty (`findings` absent), a text that is no text is absent,
 * and an item a list should hold and does not is left out of it.
 */
export const answerShape = z.object({
    error: optionalTextShape,
    code: optionalTextShape,
    reason: optionalTextShape,
    changed: survivorsShape(z.string()).catch([]),
    refused: survivorsShape(refusalShape).catch([]),
    output: optionalTextShape,
    findings: survivorsShape(findingShape).optional().catch(undefined),
    id: optionalTextShape,
    hash: optionalTextShape,
    file: optionalTextShape,
    build: z.number().optional().catch(undefined)
}) satisfies z.ZodType<
    Pick<
        WriteAnswer,
        | 'error'
        | 'code'
        | 'reason'
        | 'changed'
        | 'refused'
        | 'output'
        | 'findings'
        | 'id'
        | 'hash'
        | 'file'
        | 'build'
    >
>;

/** The refusals an answer lists, however many of them are well formed. */
export const refusalsShape = z.object({ refused: z.array(z.unknown()).catch([]) });

/** The configured wait: `writes.timeout_seconds`, a positive number. */
const timeoutShape = z.object({ writes: z.object({ timeout_seconds: z.number().positive() }) });

/**
 * How long a write waits for its answer before it is given up, in milliseconds, from
 * `writes.timeout_seconds` of config/defaults/behavior.yml; null when the configuration names no
 * positive number, and then a write waits as long as the request does.
 */
export function writeTimeout(config: Record<string, unknown> | null): number | null {
    const parsed = timeoutShape.safeParse(config);
    return parsed.success ? parsed.data.writes.timeout_seconds * 1000 : null;
}
