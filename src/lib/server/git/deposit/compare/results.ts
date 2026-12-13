// Layer 2, server. The results file of the deposit check and the reproduction check, one file for
// every hub on this machine (`defaultChecksFile`, ~/.oculus/deposit-checks.json), keyed by project
// id as the Deposits view keys a project (`<hub>:<key>`). It is written whole, as the owner's file,
// and read back (`writePrivateJson`); it is read once, when the checks start. A file that is not
// there or does not read as JSON holds no results, so every project reads not checked until the
// first run of the checks ends, and an entry that does not read as one project's checks is left
// out.

import { z } from 'zod';
import { UNCHECKED_REASONS, type DepositCheck } from '../../../../data/model/index.ts';
import { readJson, writePrivateJson, type PrivateWrite } from '../../../core/json.ts';

/** One path of a comparison. */
const pathShape = z.object({ path: z.string(), letter: z.string() });

/** A check with no verdict. */
const uncheckedShape = z.object({
    state: z.literal('unchecked'),
    reason: z.enum(UNCHECKED_REASONS),
    error: z.string().optional()
});

/** The deposit check's verdict. */
const depositShape = z.discriminatedUnion('state', [
    z.object({ state: z.literal('current') }),
    z.object({ state: z.literal('behind'), paths: z.array(pathShape) }),
    uncheckedShape
]);

/** The reproduction check's verdict. */
const reproductionShape = z.discriminatedUnion('state', [
    z.object({ state: z.literal('current'), commit: z.string() }),
    z.object({ state: z.literal('no_commit') }),
    z.object({ state: z.literal('not_a_hash'), value: z.string() }),
    z.object({ state: z.literal('ambiguous'), value: z.string() }),
    z.object({ state: z.literal('not_held'), commit: z.string() }),
    z.object({
        state: z.literal('older'),
        commit: z.string(),
        count: z.number(),
        paths: z.array(pathShape)
    }),
    uncheckedShape
]);

/** One project's checks as the file holds them. */
const checkShape = z.object({
    at: z.string(),
    fetched: z.string().optional(),
    deposit: depositShape,
    reproduction: reproductionShape.optional(),
    commit: z.string()
});

/** The file: the checks by project id. */
const fileShape = z.object({ checks: z.record(z.string(), z.unknown()) });

/** The checks the file `file` holds, by project id; none for a file not there or not read. */
export function readResults(file: string): Record<string, DepositCheck> {
    const read = fileShape.safeParse(readJson(file));
    if (!read.success) return {};
    const checks: Record<string, DepositCheck> = {};
    for (const [id, value] of Object.entries(read.data.checks)) {
        const one = checkShape.safeParse(value);
        if (one.success) checks[id] = one.data;
    }
    return checks;
}

/** Write the checks `checks` to the file `file` whole and read them back. */
export function writeResults(file: string, checks: Record<string, DepositCheck>): PrivateWrite {
    return writePrivateJson(file, { checks });
}
