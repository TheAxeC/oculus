// Layer 2, server. What a deposit ships out of a project's code folder (its `paths.code_dir`, else
// the hub's `code_dir`): every file but the names `copyable` refuses (`__pycache__`, `*.pyc` and
// `.git`, at any depth) and the root `.depositignore`, under a root `.gitignore` written from the
// patterns of the code folder's `.gitignore` and `.depositignore` (with the hub's
// `deposit.default_ignore` added when there is no `.depositignore`). compare/code-tree.ts computes
// the tree of those files, which Stage writes into the mirror's index, from these rules.

import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

/** What a deposit never copies out of the code folder, whatever the ignore files say. */
const NEVER_COPY = ['.git', '__pycache__'];

/**
 * The code folder's file of deposit patterns, merged into the deposit's `.gitignore` and never
 * shipped itself at the root.
 */
export const DEPOSIT_IGNORE = '.depositignore';

/** The paths of one `ls-files -z` answer, each as git wrote it, with no quoting. */
export function pathsOf(output: string): string[] {
    return output.split('\0').filter((one) => one !== '');
}

/**
 * What a deposit never carries out of the code folder, whatever the ignore files say: a name of
 * `NEVER_COPY` or one ending in `.pyc`, at any depth. compare/code-tree.ts leaves these names out
 * of the tree it computes.
 */
export function copyable(source: string): boolean {
    const name = basename(source);
    if (NEVER_COPY.includes(name)) return false;
    return !name.endsWith('.pyc');
}

/**
 * The text of the deposit's `.gitignore`, from the patterns of the code folder's `.gitignore` and
 * `.depositignore`. Comments are dropped on purpose: they explain the hub-and-deposit split and
 * name a file the deposit does not have. Without a `.depositignore`, the patterns `defaults` are
 * added, the hub's `deposit.default_ignore`, which names what the hub keeps and a deposit never
 * ships. The first line is `header`. compare/code-tree.ts puts this text in the tree it computes.
 */
export function ignoreText(code: string, defaults: readonly string[], header: string): string {
    const patterns: string[] = [];
    const seen = new Set<string>();
    const has = existsSync(join(code, DEPOSIT_IGNORE));
    for (const name of ['.gitignore', DEPOSIT_IGNORE]) {
        for (const line of linesOf(join(code, name))) {
            const one = line.trim();
            if (one === '' || one.startsWith('#') || seen.has(one)) continue;
            seen.add(one);
            patterns.push(one);
        }
    }
    for (const one of has ? [] : defaults) {
        if (seen.has(one)) continue;
        seen.add(one);
        patterns.push(one);
    }
    return `${header}\n${patterns.join('\n')}\n`;
}

function linesOf(file: string): string[] {
    try {
        return readFileSync(file, 'utf8').split('\n');
    } catch {
        return [];
    }
}
