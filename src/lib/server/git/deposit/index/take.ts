// Layer 2, server. Take into code folder of the Deposits view: the mirror's index version of chosen
// Code folder files written into the project's code folder, and a file the index does not hold
// moved from the code folder to the Trash (G158). The route takes it only with the page's confirm,
// whose words name each file and say which go to the Trash.
//
// Every path is checked before anything is written: it must resolve inside the code folder and the
// mirror (index/paths.ts), be a file of the Code folder group (index/stage.ts), not be the root
// `.gitignore`, which the deposit generates, and not be a link in the index. The index versions are
// written out by `checkout-index` into a folder of their own under the OS temporary folder, so a
// binary file is copied byte for byte, and each file then reaches the code folder as an operation
// of the Files view's writer (files/fs/ops.ts): an upload recorded as Take into Code Folder, or a
// trash. Each lands in the change log, can be undone as any write can, and an editor holding the
// file sees it through the save-conflict path it has for any write from outside. A file the code
// folder held is replaced in place, its old bytes kept in the local history for the undo.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { inside, realPath } from '../../../core/paths.ts';
import { pluralWords, words } from '../../../core/words.ts';
import { runOps, type OpsTarget } from '../../../files/fs/ops.ts';
import { checkoutIndex, lsStaged, type Outcome } from '../deposit-git.ts';
import { done, failed, type DepositOptions } from '../deposit.ts';
import { outsideOf } from './paths.ts';
import { compareAt, defaultTrash, isDeposit, madeDeposit } from './stage.ts';

/** The generated ignore file at the root of a deposit. */
const ROOT_IGNORE = '.gitignore';

/** The mode git gives a link. */
const LINK_MODE = '120000';

/** The served root that holds the code folder, and the code folder against it. */
function rootOf(files: OpsTarget, code: string): { key: string; under: string } | null {
    const real = realPath(code);
    if (real === null) return null;
    for (const root of files.roots) {
        const dir = realPath(root.dir);
        if (dir !== null && inside(real, dir)) return { key: root.key, under: relative(dir, real) };
    }
    return null;
}

/** Why one operation of the writer was refused, as its answer names it. */
function refusal(answer: Awaited<ReturnType<typeof runOps>>): string {
    return answer.ok ? '' : answer.error;
}

/**
 * Take the Code folder files `ask.paths` of the deposit `id` into its code folder: the exact list
 * the page's confirm named, so a file the group lists only after the confirm was read is left as
 * it is, and a named file the group no longer lists refuses the whole Take.
 */
export async function take(
    id: string,
    ask: { paths: readonly string[] },
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    const { at, code } = deposit;
    if (!existsSync(code)) return failed(words(text, 'server.deposit.no_code'));
    const outside = outsideOf(ask.paths, [code, at.dir]);
    if (outside !== null) return failed(words(text, 'server.deposit.outside_folder', outside));
    const files = options.ops?.();
    const root = files === undefined ? null : rootOf(files, code);
    if (files === undefined || root === null) {
        return failed(words(text, 'server.deposit.code_unserved'));
    }
    const compared = await compareAt(at, code, deposit.ignored);
    if (!compared.ok) return failed(compared.error);
    const listed = new Set(compared.paths.map((one) => one.path));
    const chosen = ask.paths;
    if (chosen.includes(ROOT_IGNORE)) return failed(words(text, 'server.deposit.take_ignore'));
    const stray = chosen.find((path) => !listed.has(path));
    if (stray !== undefined) return failed(words(text, 'server.deposit.take_unlisted', stray));
    const index = await lsStaged(at);
    if (!index.ok) return index;
    const modes = new Map(
        index.output
            .split('\0')
            .filter((one) => one.includes('\t'))
            .map((one) => [one.slice(one.indexOf('\t') + 1), one.split(' ')[0] ?? ''] as const)
    );
    const link = chosen.find((path) => modes.get(path) === LINK_MODE);
    if (link !== undefined) return failed(words(text, 'server.deposit.take_link', link));
    const held = chosen.filter((path) => modes.has(path));
    const gone = chosen.filter((path) => !modes.has(path));
    const scratch = mkdtempSync(join(tmpdir(), 'oculus-deposit-take-'));
    try {
        if (held.length > 0) {
            const out = await checkoutIndex(at, held, `${scratch}/`);
            if (!out.ok) return out;
        }
        const trash = options.trash ?? defaultTrash;
        for (const path of held) {
            // The writer writes into a folder that is there, so a file in a new folder gets it.
            mkdirSync(dirname(join(code, path)), { recursive: true });
            const answer = await runOps(
                files,
                {
                    op: 'upload',
                    root: root.key,
                    path: join(root.under, dirname(path)).replace(/^\.$/, ''),
                    name: basename(path),
                    data: readFileSync(join(scratch, path)).toString('base64'),
                    replace: existsSync(join(code, path))
                },
                { trash, trashReplaced: false, uploadAs: 'take-from-deposit' }
            );
            const why = refusal(answer);
            if (why !== '') return failed(words(text, 'server.deposit.take_refused', path, why));
        }
        for (const path of gone) {
            const target = join(root.under, path);
            const answer = await runOps(
                files,
                { op: 'trash', root: root.key, paths: [target] },
                { trash }
            );
            const why = refusal(answer);
            if (why !== '') return failed(words(text, 'server.deposit.take_refused', path, why));
        }
    } finally {
        rmSync(scratch, { recursive: true, force: true });
    }
    return done(pluralWords(text, 'server.deposit.taken', chosen.length, chosen.length));
}
