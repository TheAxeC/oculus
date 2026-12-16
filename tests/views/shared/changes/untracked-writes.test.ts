// Layer 3, view tests. The writes the change groups send, and the questions they ask first, under
// each value of `git.untracked_changes` (views/shared/changes/groups/change-menu.ts): a row, a
// selection, a folder row and a project row act on each path by what git holds it as, a changed
// path staged or reverted and a new path staged or moved to the Trash, and the Changes head's Stage
// All and Discard All send one write per kind, the second only after the first answered. A Discard
// that holds both kinds asks one question naming how many of each it changes. Discard All's read of
// the lists the channel cut is the view's own (state/sources/repositories/changes/limited.ts
// `readUncut`) over a GET that answers the lists, a refusal or a rejection, and a failed read is
// said in place of a question.
//
// A file added with `add -N` (git's `A` in Changes, or `R` for the new path of a rename) is a new
// file under every value: its Discard moves it to the Trash behind the Trash question, and a
// rename's old path is restored.
//
// A new file handed to the revert is refused by git and its Trash never comes, and a changed file
// handed to the Trash is a file the reader asked to have reverted, so each path goes to the write
// that takes it. A Discard All that trashed the new files the channel listed (at most 200) after a
// question that counted every one would leave files the reader was told were gone.

import { beforeAll, describe, expect, it } from 'vitest';
import type { GitEntry, GitState } from '../../../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import {
    readUncut,
    type ChangeLists
} from '../../../../src/lib/state/sources/repositories/changes/limited.ts';
import { shownChanges } from '../../../../src/lib/state/sources/repositories/changes/untracked.ts';
import {
    askDiscardParted,
    discardHead,
    partedPaths,
    stageHead,
    stageParted
} from '../../../../src/lib/views/shared/changes/groups/change-menu.ts';
import { git } from '../../../fixtures/sessions-fixture.ts';

beforeAll(() => {
    setCatalog(textCatalog(loadConfig(engineDir()).config));
});

type Value = 'mixed' | 'separate' | 'hidden';

/** One entry of a change list, a rename with the path it came from. */
function entry(path: string, status: string, from?: string): GitEntry {
    return { path, status, added: null, deleted: null, ...(from === undefined ? {} : { from }) };
}

/** `count` entries named `<prefix>-<n>.ts`. */
function entries(prefix: string, count: number, status: string): GitEntry[] {
    return Array.from({ length: count }, (_, at) => entry(`${prefix}-${at}.ts`, status));
}

/**
 * A repository as the server sent it: a changed file, a file moved and its new path added with
 * `add -N` (a rename in Changes), a file added with `add -N`, a new file in `src/`, a nested
 * repository `dir/` and a new file at the top.
 */
const STATE = git({
    unstaged: [entry('src/a.ts', 'M'), entry('z/new.ts', 'R', 'a/old.ts'), entry('n.ts', 'A')],
    untracked: [entry('src/b.ts', '?'), entry('dir/', '?'), entry('top.ts', '?')]
});

/** The entries the group of a row holds under a value, as the view draws them. */
function groupEntries(value: Value, group: 'changed' | 'untracked'): GitEntry[] {
    const shown = shownChanges(STATE, value);
    return group === 'changed' ? shown.unstaged : shown.untracked;
}

/**
 * What the questions asked and the writes sent, in order, a write's answer marked after it. Every
 * question is answered yes; `settled` waits on the promise of every write sent, again for each
 * write an answer started (the Trash a revert's answer starts), until no write is left unanswered.
 */
function recorder(fail: { discard?: boolean; stage?: boolean } = {}) {
    const log: string[] = [];
    const asked: { message: string; detail: string }[] = [];
    const sent: Promise<boolean>[] = [];
    const answered = (ok: boolean): Promise<boolean> => {
        const write = Promise.resolve().then(() => {
            log.push('answered');
            return ok;
        });
        sent.push(write);
        return write;
    };
    const settled = async (): Promise<void> => {
        let waited = 0;
        while (waited < sent.length) {
            const now = sent.length;
            await Promise.all(sent.slice(waited));
            waited = now;
        }
    };
    return {
        log,
        asked,
        settled,
        ask: (message: string, detail: string, act: () => void) => {
            asked.push({ message, detail });
            act();
        },
        stagePaths: (_root: string, paths: readonly string[]) => {
            log.push(`stage ${paths.join(' ')}`);
        },
        discardPaths: (_root: string, paths: readonly string[]) => {
            log.push(`discard ${paths.join(' ')}`);
            return answered(fail.discard !== true);
        },
        trash: (_root: string, paths: readonly string[]) => {
            log.push(paths.length > 3 ? `trash ${paths.length}` : `trash ${paths.join(' ')}`);
            return answered(true);
        },
        stageAll: (_root: string, group: string) => {
            log.push(`stageAll ${group}`);
            return answered(fail.stage !== true);
        },
        stageListed: (_root: string, group: string, _folder: string, paths: readonly string[]) => {
            log.push(`stageListed ${group} ${paths.join(' ')}`);
            return answered(true);
        },
        stageNamed: (_root: string, paths: readonly string[]) => {
            log.push(`stageNamed ${paths.join(' ')}`);
            return answered(true);
        },
        discardAll: () => {
            log.push('discardAll');
            return answered(true);
        },
        discardListed: (_root: string, _folder: string, paths: readonly string[]) => {
            log.push(`discardListed ${paths.join(' ')}`);
            return answered(true);
        },
        fail: (sentence: string) => log.push(`fail ${sentence}`)
    };
}

const MIXED_DETAIL =
    'Each changed file goes back to what is staged, or to what is committed when nothing is, with no undo; each new file goes to the Trash, where you can restore it.';
const ALL_DETAIL =
    'Every tracked path goes back to what is staged, or to what is committed when nothing is. Untracked files are kept. There is no undo.';

describe('the writes of a row, a selection, a folder row and a project row under each value of git.untracked_changes', () => {
    const rows: {
        row: string;
        value: Value;
        group: 'changed' | 'untracked';
        paths: string[];
        named?: { folder: string; owned: boolean };
        refused?: boolean;
        stage: string;
        question: string;
        writes: string[];
    }[] = [
        {
            row: "mixed, a changed file's row stages it and reverts it",
            value: 'mixed',
            group: 'changed',
            paths: ['src/a.ts'],
            stage: 'stage src/a.ts',
            question: 'Throw away the change to src/a.ts?',
            writes: ['discard src/a.ts', 'answered']
        },
        {
            row: "mixed, a new file's row in Changes stages it and moves it to the Trash",
            value: 'mixed',
            group: 'changed',
            paths: ['src/b.ts'],
            stage: 'stage src/b.ts',
            question: "Are you sure you want to DELETE the following untracked file: 'b.ts'?",
            writes: ['trash src/b.ts', 'answered']
        },
        {
            row: 'mixed, a selection of both stages both in one write, reverts, then trashes',
            value: 'mixed',
            group: 'changed',
            paths: ['src/a.ts', 'src/b.ts'],
            stage: 'stage src/a.ts src/b.ts',
            question: 'Throw away the change to 1 changed file and move 1 new file to the Trash?',
            writes: ['discard src/a.ts', 'answered', 'trash src/b.ts', 'answered']
        },
        {
            row: 'mixed, a selection of both whose revert git refused trashes nothing',
            value: 'mixed',
            group: 'changed',
            paths: ['src/a.ts', 'src/b.ts'],
            refused: true,
            stage: 'stage src/a.ts src/b.ts',
            question: 'Throw away the change to 1 changed file and move 1 new file to the Trash?',
            writes: ['discard src/a.ts', 'answered']
        },
        {
            row: 'mixed, a folder row holding both asks one question naming both counts',
            value: 'mixed',
            group: 'changed',
            paths: ['src/a.ts', 'src/b.ts'],
            named: { folder: 'src', owned: false },
            stage: 'stage src/a.ts src/b.ts',
            question:
                'Throw away the change to 1 changed file in src and move 1 new file to the Trash?',
            writes: ['discard src/a.ts', 'answered', 'trash src/b.ts', 'answered']
        },
        {
            row: 'mixed, a folder row holding only new files asks the Trash question alone',
            value: 'mixed',
            group: 'changed',
            paths: ['src/b.ts'],
            named: { folder: 'src', owned: false },
            stage: 'stage src/b.ts',
            question: "Are you sure you want to DELETE the following untracked file: 'src'?",
            writes: ['trash src/b.ts', 'answered']
        },
        {
            row: "mixed, a project row stages all of its paths in one write, a rename's both sides",
            value: 'mixed',
            group: 'changed',
            paths: ['src/a.ts', 'z/new.ts', 'a/old.ts', 'src/b.ts', 'dir/', 'top.ts'],
            named: { folder: 'Projects', owned: true },
            stage: 'stage src/a.ts a/old.ts z/new.ts src/b.ts dir/ top.ts',
            question:
                'Throw away the changes to 2 changed files in Projects and move 4 new files to the Trash?',
            writes: ['discard src/a.ts a/old.ts', 'answered', 'trash 4', 'answered']
        },
        {
            row: 'mixed, a nested repository is one new file the Trash takes as one item',
            value: 'mixed',
            group: 'changed',
            paths: ['dir/'],
            stage: 'stage dir/',
            question: "Are you sure you want to DELETE the following untracked file: 'dir'?",
            writes: ['trash dir/', 'answered']
        },
        {
            row: 'mixed, a folder row holding a changed file and a nested repository counts it as one new file',
            value: 'mixed',
            group: 'changed',
            paths: ['src/a.ts', 'dir/'],
            named: { folder: 'top', owned: false },
            stage: 'stage src/a.ts dir/',
            question:
                'Throw away the change to 1 changed file in top and move 1 new file to the Trash?',
            writes: ['discard src/a.ts', 'answered', 'trash dir/', 'answered']
        },
        {
            row: "mixed, a renamed file's row restores its old path, then moves its new path to the Trash",
            value: 'mixed',
            group: 'changed',
            paths: ['z/new.ts'],
            stage: 'stage a/old.ts z/new.ts',
            question: 'Throw away the change to 1 changed file and move 1 new file to the Trash?',
            writes: ['discard a/old.ts', 'answered', 'trash z/new.ts', 'answered']
        },
        {
            row: 'separate, the row of a file added with add -N moves it to the Trash',
            value: 'separate',
            group: 'changed',
            paths: ['n.ts'],
            stage: 'stage n.ts',
            question: "Are you sure you want to DELETE the following untracked file: 'n.ts'?",
            writes: ['trash n.ts', 'answered']
        },
        {
            row: 'hidden, a selection of a changed file and a file added with add -N reverts, then trashes',
            value: 'hidden',
            group: 'changed',
            paths: ['src/a.ts', 'n.ts'],
            stage: 'stage src/a.ts n.ts',
            question: 'Throw away the change to 1 changed file and move 1 new file to the Trash?',
            writes: ['discard src/a.ts', 'answered', 'trash n.ts', 'answered']
        },
        {
            row: "separate, a changed file's row in Changes reverts it",
            value: 'separate',
            group: 'changed',
            paths: ['src/a.ts'],
            stage: 'stage src/a.ts',
            question: 'Throw away the change to src/a.ts?',
            writes: ['discard src/a.ts', 'answered']
        },
        {
            row: 'separate, a selection of Untracked rows moves them to the Trash',
            value: 'separate',
            group: 'untracked',
            paths: ['src/b.ts', 'top.ts'],
            stage: 'stage src/b.ts top.ts',
            question: 'Are you sure you want to DELETE the 2 untracked files?',
            writes: ['trash src/b.ts top.ts', 'answered']
        },
        {
            row: 'separate, a folder row of Untracked moves its files to the Trash',
            value: 'separate',
            group: 'untracked',
            paths: ['src/b.ts'],
            named: { folder: 'src', owned: false },
            stage: 'stage src/b.ts',
            question: "Are you sure you want to DELETE the following untracked file: 'src'?",
            writes: ['trash src/b.ts', 'answered']
        },
        {
            row: 'hidden, a folder row of Changes reverts its changed files',
            value: 'hidden',
            group: 'changed',
            paths: ['src/a.ts'],
            named: { folder: 'src', owned: false },
            stage: 'stage src/a.ts',
            question: 'Throw away the change to 1 path in src?',
            writes: ['discard src/a.ts', 'answered']
        }
    ];
    it.each(rows)(
        '$row',
        async ({ value, group, paths, named, refused, stage, question, writes }) => {
            const parted = partedPaths(paths, groupEntries(value, group));
            const staging = recorder();
            stageParted('/r', parted, staging);
            expect(staging.log).toEqual([stage]);
            const discarding = recorder({ discard: refused });
            askDiscardParted('/r', parted, discarding, t, named);
            await discarding.settled();
            expect(discarding.asked.map((one) => one.message)).toEqual([question]);
            expect(discarding.log).toEqual(writes);
        }
    );
});

/** Three changed files and 250 new ones, the new list cut at 200 by the channel. */
const BIG = git({
    unstaged: entries('m', 3, 'M'),
    untracked: entries('n', 200, '?'),
    held: { staged: 0, changes: 3, untracked: 250, merge: 0 }
});

/** The uncut read of BIG. */
const BIG_READ: ChangeLists = {
    staged: [],
    unstaged: entries('m', 3, 'M'),
    untracked: entries('n', 250, '?'),
    conflicted: [],
    held: { staged: 0, changes: 3, untracked: 250, merge: 0 }
};

/** Three changed files and no new one. */
const CHANGED = git({ unstaged: entries('m', 3, 'M') });

/** One new file and no changed one. */
const NEW = git({ untracked: [entry('b.ts', '?')] });

/** A changed file and a file added with `add -N`, no untracked file. */
const INTENDED = git({
    unstaged: [entry('a.ts', 'M'), entry('n.ts', 'A')],
    held: { staged: 0, changes: 2, untracked: 0, merge: 0 }
});

/** Only a file added with `add -N`. */
const INTENDED_ONLY = git({
    unstaged: [entry('n.ts', 'A')],
    held: { staged: 0, changes: 1, untracked: 0, merge: 0 }
});

/** A tab limited to the folder `f`: one changed and one new file listed under it. */
const LIMITED = git({ unstaged: [entry('f/a.ts', 'M')], untracked: [entry('f/b.ts', '?')] });

describe("the writes of the Changes head's Stage All under each value of git.untracked_changes", () => {
    const rows: {
        row: string;
        value: Value;
        group: 'changed' | 'untracked';
        state: GitState;
        folder?: string;
        failing?: boolean;
        writes: string[];
    }[] = [
        {
            row: 'mixed, both kinds: the changed group, then the new files once it answered',
            value: 'mixed',
            group: 'changed',
            state: BIG,
            writes: ['stageAll changed', 'answered', 'stageAll untracked', 'answered']
        },
        {
            row: 'mixed, only changed files: one Stage All',
            value: 'mixed',
            group: 'changed',
            state: CHANGED,
            writes: ['stageAll changed', 'answered']
        },
        {
            row: 'mixed, only new files: one Stage All of the new files',
            value: 'mixed',
            group: 'changed',
            state: NEW,
            writes: ['stageAll untracked', 'answered']
        },
        {
            row: 'mixed, the changed stage refused: the new files are not staged',
            value: 'mixed',
            group: 'changed',
            state: BIG,
            failing: true,
            writes: ['stageAll changed', 'answered']
        },
        {
            row: 'mixed, a tab limited to a folder stages the paths it lists, both kinds',
            value: 'mixed',
            group: 'changed',
            state: LIMITED,
            folder: 'f',
            writes: [
                'stageListed changed f/a.ts',
                'answered',
                'stageListed untracked f/b.ts',
                'answered'
            ]
        },
        {
            row: 'separate, Stage All Changes stages the changed group alone',
            value: 'separate',
            group: 'changed',
            state: BIG,
            writes: ['stageAll changed', 'answered']
        },
        {
            row: 'separate, Stage All Untracked stages the new files',
            value: 'separate',
            group: 'untracked',
            state: BIG,
            writes: ['stageAll untracked', 'answered']
        },
        {
            row: 'hidden, Stage All Changes leaves the new files out',
            value: 'hidden',
            group: 'changed',
            state: BIG,
            writes: ['stageAll changed', 'answered']
        }
    ];
    it.each(rows)('$row', async ({ value, group, state, folder, failing, writes }) => {
        const held = recorder({ stage: failing });
        const target = { root: '/r', folder: folder ?? '', git: state, group, untracked: value };
        await stageHead(target, held);
        expect(held.log).toEqual(writes);
    });
});

/** A read whose fetch rejects, as a fetch with no server to answer it does. */
const REJECTS = Symbol('rejects');

/**
 * What the GET of the uncut read answers: the lists, a refusal with its sentence, or a rejection;
 * a row that names no read answers a refusal saying none was expected.
 */
function answerOf(read: ChangeLists | string | typeof REJECTS | undefined): Promise<Response> {
    if (read === REJECTS) return Promise.reject(new TypeError('fetch failed'));
    if (typeof read === 'object') return Promise.resolve(Response.json({ lists: read }));
    const error = read ?? 'no read was expected';
    return Promise.resolve(Response.json({ error }, { status: 400 }));
}

describe("the writes of the Changes head's Discard All under each value of git.untracked_changes", () => {
    const rows: {
        row: string;
        value: Value;
        group: 'changed' | 'untracked';
        state: GitState;
        folder?: string;
        read?: ChangeLists | string | typeof REJECTS;
        question: string;
        detail: string;
        writes: string[];
    }[] = [
        {
            row: 'mixed, both kinds and the new list cut: the uncut read, one question, the revert, then the Trash',
            value: 'mixed',
            group: 'changed',
            state: BIG,
            read: BIG_READ,
            question:
                'Throw away the changes to 3 changed files and move 250 new files to the Trash?',
            detail: MIXED_DETAIL,
            writes: ['uncut', 'discardAll', 'answered', 'trash 250', 'answered']
        },
        {
            row: 'mixed, only new files: the Trash question',
            value: 'mixed',
            group: 'changed',
            state: NEW,
            question: "Are you sure you want to DELETE the following untracked file: 'b.ts'?",
            detail: 'You can restore this file from the Trash.',
            writes: ['trash b.ts', 'answered']
        },
        {
            row: 'mixed, only changed files: the revert question, saying new files go to the Trash',
            value: 'mixed',
            group: 'changed',
            state: CHANGED,
            question: 'Throw away the changes to 3 paths?',
            detail: MIXED_DETAIL,
            writes: ['discardAll', 'answered']
        },
        {
            row: 'mixed, a tab limited to a folder reverts and trashes the paths it lists',
            value: 'mixed',
            group: 'changed',
            state: LIMITED,
            folder: 'f',
            question: 'Throw away the change to 1 changed file and move 1 new file to the Trash?',
            detail: MIXED_DETAIL,
            writes: ['discardListed f/a.ts', 'answered', 'trash f/b.ts', 'answered']
        },
        {
            row: 'mixed, the uncut read refused: nothing is asked and the refusal is said',
            value: 'mixed',
            group: 'changed',
            state: BIG,
            read: 'The change lists could not be read.',
            question: '',
            detail: '',
            writes: ['uncut', 'fail The change lists could not be read.']
        },
        {
            row: 'mixed, the uncut read never answered (its fetch rejected): nothing is asked and the failure is said',
            value: 'mixed',
            group: 'changed',
            state: BIG,
            read: REJECTS,
            question: '',
            detail: '',
            writes: ['uncut', 'fail The changes of this repository could not be read in full.']
        },
        {
            row: 'separate, Discard All Untracked Changes with the list cut: the uncut read names and trashes all 250',
            value: 'separate',
            group: 'untracked',
            state: BIG,
            read: BIG_READ,
            question: 'Are you sure you want to DELETE the 250 untracked files?',
            detail: 'You can restore these files from the Trash.',
            writes: ['uncut', 'trash 250', 'answered']
        },
        {
            row: 'separate, Discard All Changes reverts the changed group and keeps the new files',
            value: 'separate',
            group: 'changed',
            state: BIG,
            question: 'Throw away the changes to 3 paths?',
            detail: ALL_DETAIL,
            writes: ['discardAll', 'answered']
        },
        {
            row: 'hidden, Discard All Changes reverts the changed group and keeps the new files',
            value: 'hidden',
            group: 'changed',
            state: BIG,
            question: 'Throw away the changes to 3 paths?',
            detail: ALL_DETAIL,
            writes: ['discardAll', 'answered']
        },
        {
            row: 'separate, Discard All Changes with a file added with add -N: one question, the revert, then the Trash',
            value: 'separate',
            group: 'changed',
            state: INTENDED,
            question: 'Throw away the change to 1 changed file and move 1 new file to the Trash?',
            detail: MIXED_DETAIL,
            writes: ['discardAll', 'answered', 'trash n.ts', 'answered']
        },
        {
            row: 'hidden, Discard All Changes with only a file added with add -N: the Trash question',
            value: 'hidden',
            group: 'changed',
            state: INTENDED_ONLY,
            question: "Are you sure you want to DELETE the following untracked file: 'n.ts'?",
            detail: 'You can restore this file from the Trash.',
            writes: ['trash n.ts', 'answered']
        }
    ];
    it.each(rows)(
        '$row',
        async ({ value, group, state, folder, read, question, detail, writes }) => {
            const held = recorder();
            const target = {
                root: '/r',
                folder: folder ?? '',
                git: state,
                group,
                untracked: value
            };
            const uncut = async (at: string, under: string): Promise<ChangeLists | string> => {
                held.log.push('uncut');
                const answer = await readUncut(() => answerOf(read), at, under);
                return answer.lists ?? answer.failure;
            };
            await discardHead(target, { ...held, uncut }, t);
            await held.settled();
            expect(held.asked).toEqual(question === '' ? [] : [{ message: question, detail }]);
            expect(held.log).toEqual(writes);
        }
    );
});
