// Layer 2, server. The suggested commit message: the diff of what a commit made now would take
// (git-diffs.ts's `commitDiff`: what is staged, or with nothing staged every tracked change and
// every untracked path, which the commit box stages first, each under one folder for a tab limited
// to it, or of the listed paths for a Session tab) read by `claude -p` once, and the text it
// answers with handed to the page for the user to edit. Nothing here commits anything. The program
// is the `claude_bin` of local.yml, which the route passes in, so one key names the Claude CLI for
// every caller.
//
// The instruction is the catalog's `git.message_prompt`, so the shape of a hub commit message (a
// capitalised imperative subject, a blank line, `- Verb ...` bullets, no attribution of any kind)
// is config rather than a string in a module. The model is `git.message_model` of
// the merged config, read through a schema, with a default when the key is missing or malformed.
// Empty means the CLI's own default model, so nothing is passed.
//
// The run writes no session (`--no-session-persistence`), so a suggestion never lists in the
// Sessions view. It runs under the account `commit_message_account` of local.yml names, applied as
// a terminal applies an account to an agent (`accountEnv` of server/machine/pty/start/compose.ts):
// the account's folder in CLAUDE_CONFIG_DIR over the server's environment, or `env -u
// CLAUDE_CONFIG_DIR` in front of the program for the default folder and for no account. No shell
// runs, so a label reaches nothing but the lookup.
//
// A diff the CLI gives no message for, one longer than the model reads or one it does not answer in
// time, is asked about once more as the list of the changed files with each one's added and removed
// lines (`changeList`), so a commit of any size gets a message. When that fails too, the reason the
// CLI gave is the answer: what it wrote on its error stream, or on its output, where it writes the
// reasons of the service.
//
// The diff and the subprocess are both options with real defaults.

import { execFile, type ExecFileException } from 'node:child_process';
import { z } from 'zod';
import type { AgentAccount } from '../../../data/model/index.ts';
import { usageAccountLabel, type LocalConfig } from '../../../data/sources/config.ts';
import { words } from '../../core/words.ts';
import { accountEnv, agentAccounts } from '../../machine/pty/start/compose.ts';
import { allowedRoots, type GitAt, type Outcome } from '../git-write.ts';
import { commitDiff } from '../git-diffs.ts';

/** Milliseconds the CLI is given to answer. */
export const TIMEOUT_MS = 60000;

/**
 * How a message is asked for: the instruction, the model or the empty string, the diff on stdin.
 */
export type Ask = (prompt: string, model: string, input: string) => Promise<Outcome>;

export type MessageOptions = {
    /**
     * What a commit made now would take, under `folder` when it is not empty, of the `listed` paths
     * alone when they are given; server/git/git-diffs.ts's own reader when absent.
     */
    diff?: (
        at: GitAt,
        text: Record<string, string>,
        roots: string[],
        folder: string,
        listed?: readonly string[]
    ) => Promise<Outcome>;
    /** How the CLI is asked; the real subprocess when absent. */
    ask?: Ask;
    /** The model to pass, or the empty string for the CLI's default. */
    model?: string;
    /** The Claude account the run is under; the default folder when absent or null. */
    account?: AgentAccount | null;
};

/**
 * The Claude account `commit_message_account` names: the `claude` row of the joined accounts whose
 * label is the key's, compared reduced, or null for no key and for a label no row holds.
 */
export function messageAccount(local: LocalConfig): AgentAccount | null {
    const label = local.commitMessageAccount ?? '';
    if (label === '') return null;
    const reduced = usageAccountLabel(label);
    const found = agentAccounts(local).find(
        (one) => one.tool === 'claude' && usageAccountLabel(one.label) === reduced
    );
    return found ?? null;
}

/** The `git.message_model` text of a configuration, or the empty text when a part is missing. */
const messageModelShape = z
    .object({ git: z.object({ message_model: z.string() }) })
    .transform((config) => config.git.message_model);

/**
 * `git.message_model` of the merged config. A missing or malformed key answers the empty string,
 * which is the CLI's own default model.
 */
export function messageModel(config: Record<string, unknown>): string {
    const held = messageModelShape.safeParse(config);
    return held.success ? held.data : '';
}

/**
 * A commit message for what a commit made now would take in one repository: the staged diff while
 * anything is staged, and with nothing staged every tracked change and every untracked path, which
 * the commit box stages before it commits. A repository with nothing staged, changed or untracked
 * is refused before the CLI is started, since there is nothing for it to read and a minute of
 * waiting would say so. With `folder`, a path of the repository, the message is for the commit
 * limited to that folder, read from what is under it alone; with `listed`, for the commit of
 * those paths, read from them alone.
 */
export async function suggestMessage(
    at: GitAt,
    prompt: string,
    text: Record<string, string>,
    claudeBin: string,
    options: MessageOptions = {},
    roots: string[] = allowedRoots(),
    folder = '',
    listed?: readonly string[]
): Promise<Outcome> {
    const read =
        options.diff ??
        ((target, catalog, allowed, under, paths) =>
            commitDiff(target, catalog, allowed, under, true, paths));
    const account = options.account ?? null;
    const asked =
        options.ask ?? ((one, model, input) => run(claudeBin, account, one, model, input, text));
    const diff = await read(at, text, roots, folder, listed);
    if (!diff.ok) return diff;
    if (diff.output.trim() === '') {
        return {
            ok: false,
            output: '',
            error: words(text, 'server.git.nothing_changed')
        };
    }
    if (typeof prompt !== 'string' || prompt.trim() === '') {
        return {
            ok: false,
            output: '',
            error: words(text, 'server.git.no_message_instruction')
        };
    }
    const model = options.model ?? '';
    const whole = await asked(prompt, model, diff.output);
    const answer = whole.ok ? whole : await asked(prompt, model, changeList(diff.output));
    if (!answer.ok) return answer;
    return { ok: true, output: answer.output.trim(), error: '' };
}

/**
 * A diff without its lines: the head of each file, which names it and says whether it is new,
 * deleted or renamed, and under it how many lines it adds and removes, as `git diff --stat` words
 * the two counts.
 */
export function changeList(diff: string): string {
    const out: string[] = [];
    let added = 0;
    let removed = 0;
    let inLines = false;
    const close = (): void => {
        if (inLines) out.push(`${added} insertions(+), ${removed} deletions(-)`);
        added = 0;
        removed = 0;
        inLines = false;
    };
    for (const line of diff.split('\n')) {
        if (line.startsWith('diff --git ')) close();
        if (line.startsWith('@@ ')) inLines = true;
        else if (!inLines) out.push(line);
        else if (line.startsWith('+')) added += 1;
        else if (line.startsWith('-')) removed += 1;
    }
    close();
    return out.join('\n');
}

/** The first line of the reason a failed run gave, never the command line it was started with. */
function reasonOf(
    error: ExecFileException,
    stdout: string,
    stderr: string,
    text: Record<string, string>
): string {
    const said = stderr.trim() || stdout.trim();
    if (said !== '') return said.split('\n')[0];
    if (error.killed === true) {
        return words(text, 'server.git.claude_no_answer', String(TIMEOUT_MS / 1000));
    }
    if (typeof error.code === 'number') return words(text, 'server.git.claude_failed');
    return error.message.split('\n')[0];
}

/**
 * The real subprocess: one non-interactive run under the account, the diff on stdin, the text on
 * stdout. The account's prefix goes in front of the program, and its variable over the server's
 * environment.
 */
function run(
    claudeBin: string,
    account: AgentAccount | null,
    prompt: string,
    model: string,
    input: string,
    text: Record<string, string>
): Promise<Outcome> {
    const chosen = model === '' ? [] : ['--model', model];
    const args = ['--no-session-persistence', ...chosen, '-p', prompt];
    const { prefix, env } = accountEnv('claude', account);
    const [program, ...argv] = [...prefix, claudeBin, ...args];
    return new Promise((settle) => {
        const child = execFile(
            program,
            argv,
            {
                encoding: 'utf8',
                timeout: TIMEOUT_MS,
                maxBuffer: Number.POSITIVE_INFINITY,
                env: { ...process.env, ...env }
            },
            (error, stdout, stderr) => {
                if (error !== null) {
                    const reason = reasonOf(error, stdout, stderr, text);
                    settle({ ok: false, output: '', error: reason });
                    return;
                }
                settle({ ok: true, output: stdout, error: '' });
            }
        );
        // A CLI that ends before it read the whole diff closes the pipe under the write; its exit,
        // answered above, says why.
        child.stdin?.on('error', () => undefined);
        child.stdin?.end(input);
    });
}
