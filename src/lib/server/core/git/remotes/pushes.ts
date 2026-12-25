// Layer 2, server. Where a push of a root goes, from what its configuration says of pushes: the
// push refspecs and the `mirror` setting of each remote, and the `url.<base>` rules that rewrite an
// address. remotes.ts reads them with the remotes and holds them, and state.ts makes the branches
// of a state with them.
//
// git names the place of a push itself (`%(push:short)`) only where a tracking branch follows it.
// Under a push refspec git pushes what the refspec says, whatever the branch tracks, and to a
// remote that is a mirror it pushes every ref, so the place is worked out here: the ref one plain
// refspec sends the branch to, and the remote alone where more than the branch may go, or none of
// it.
//
// What git gives as a name or an address stays here as it is. Every address that leaves is in the
// form a reader sees (data/places/git-address.ts `shown`).

import type { GitBranch, GitPushRemote } from '../../../../data/model/index.ts';
import { isAddress, shown } from '../../../../data/places/git-address.ts';
import type { BranchRow } from '../parse.ts';
import type { Outcome } from '../run.ts';

/** The bases of the rules of one kind, each with the beginnings of an address it stands for. */
type Rewrites = Map<string, string[]>;

/** What a root's configuration says of its pushes, every remote by its name as git holds it. */
export type PushConfig = {
    /** Whether `push.default` is `matching`: with no push refspec, git pushes as `:` says. */
    matching: boolean;
    /** The push refspecs of each remote that has one, in git's order. */
    refspecs: Map<string, string[]>;
    /** The remotes whose `mirror` is true. */
    mirrors: Set<string>;
    /** The rules of `url.<base>.insteadOf`. */
    insteadOf: Rewrites;
    /** The rules of `url.<base>.pushInsteadOf`. */
    pushInsteadOf: Rewrites;
};

/** The keys of the refspecs, the rules and `push.default`, in the form `--get-regexp` reads. */
const PUSH_KEYS = '^(push\\.default|remote\\..*\\.push|url\\..*\\.(push)?insteadof)$';

/** The key that makes a remote a mirror, in the same form. */
const MIRROR_KEYS = '^remote\\..*\\.mirror$';

/** A configuration that says nothing of a push. */
export function noPushes(): PushConfig {
    return {
        matching: false,
        refspecs: new Map(),
        mirrors: new Set(),
        insteadOf: new Map(),
        pushInsteadOf: new Map()
    };
}

/** The entries `config -z --get-regexp` lists: each key, less its section, with its value. */
function entries(output: string): { name: string; variable: string; value: string }[] {
    return output
        .split('\0')
        .filter((one) => one !== '')
        .map((one) => {
            const end = one.indexOf('\n');
            const key = end === -1 ? one : one.slice(0, end);
            const last = key.lastIndexOf('.');
            return {
                name: key.slice(key.indexOf('.') + 1, last),
                variable: key.slice(last + 1),
                value: end === -1 ? '' : one.slice(end + 1)
            };
        });
}

/** Put `value` after the ones `held` has under `key`. */
function add(held: Map<string, string[]>, key: string, value: string): void {
    held.set(key, [...(held.get(key) ?? []), value]);
}

/**
 * What the configuration of a root says of its pushes, or null when git did not answer. `keys` are
 * the keys the configuration's listing holds, and git is asked only for a kind that is among them.
 */
export async function pushConfig(
    git: (args: string[]) => Promise<Outcome>,
    keys: readonly string[]
): Promise<PushConfig | null> {
    const found = noPushes();
    if (keys.some((key) => new RegExp(PUSH_KEYS).test(key))) {
        const listing = await git(['config', '-z', '--get-regexp', PUSH_KEYS]);
        if (!listing.ok) return null;
        for (const { name, variable, value } of entries(listing.text)) {
            if (variable === 'default') found.matching = value === 'matching';
            else if (variable === 'push') add(found.refspecs, name, value);
            else if (variable === 'insteadof') add(found.insteadOf, name, value);
            else add(found.pushInsteadOf, name, value);
        }
    }
    if (keys.some((key) => new RegExp(MIRROR_KEYS).test(key))) {
        const listing = await git(['config', '-z', '--type=bool', '--get-regexp', MIRROR_KEYS]);
        if (!listing.ok) return null;
        for (const { name, value } of entries(listing.text)) {
            if (value === 'true') found.mirrors.add(name);
            else found.mirrors.delete(name);
        }
    }
    return found;
}

/**
 * An address under the rules of one kind, git's own choice: the rule that matches the longest
 * beginning of it, the first of two as long. Null when none matches.
 */
function rewritten(address: string, rules: Rewrites): string | null {
    let best: { base: string; from: string } | null = null;
    for (const [base, beginnings] of rules) {
        for (const from of beginnings) {
            const longer = best === null || from.length > best.from.length;
            if (longer && address.startsWith(from)) best = { base, from };
        }
    }
    return best === null ? null : `${best.base}${address.slice(best.from.length)}`;
}

/**
 * Whether git was configured with an address in the place of a remote's name; `.` is the
 * repository itself and no address.
 */
function addressed(configured: string): boolean {
    return configured !== '.' && isAddress(configured);
}

/** The address git fetches from where it is configured with `address`, as a reader sees it. */
function fetchedFrom(address: string, config: PushConfig): string {
    return shown(rewritten(address, config.insteadOf) ?? address);
}

/**
 * The remote a push goes to, from the name git is configured with: null for none and for `.`, the
 * repository itself, which a branch that tracks a local branch names. An address in the place of a
 * name is the one git pushes to under the reader's rules, and it is carried as a reader sees it,
 * never as git holds it.
 */
export function pushRemoteOf(configured: string, config: PushConfig): GitPushRemote | null {
    if (configured === '' || configured === '.') return null;
    if (!addressed(configured)) return { name: configured, address: false };
    const pushed = rewritten(configured, config.pushInsteadOf);
    return {
        name: pushed === null ? fetchedFrom(configured, config) : shown(pushed),
        address: true
    };
}

/**
 * The ref one refspec sends the branch `row` to, as the refspec writes it, or null for a refspec
 * that sends something else, or more: one with a `*`, one that leaves refs out (`^`), `:` alone,
 * and one whose source is no name of the branch. `HEAD` and `@` name the checked-out branch.
 */
function destination(refspec: string, { name, current }: BranchRow): string | null {
    const plain = refspec.replace(/^\+/, '');
    if (plain.includes('*')) return null;
    const colon = plain.lastIndexOf(':');
    const source = colon === -1 ? plain : plain.slice(0, colon);
    const full = `refs/heads/${name}`;
    const names = current ? [name, full, 'HEAD', '@'] : [name, full];
    if (!names.includes(source)) return null;
    const to = colon === -1 ? full : plain.slice(colon + 1);
    return to === '' ? null : to;
}

/**
 * The place a push of the branch `row` goes to on its push remote, which has the push refspecs
 * `refspecs` or is a mirror: `<remote>/<branch>`, `<remote>/<ref>` for a ref that is no branch, or
 * the remote alone where the push is not of this one branch. The upstream is given by its own name.
 */
function configuredPlace(row: BranchRow, refspecs: readonly string[], mirror: boolean): string {
    const to = mirror || refspecs.length !== 1 ? null : destination(refspecs[0], row);
    if (to === null) return row.pushRemote;
    const ref = to.startsWith('refs/') ? to : `refs/heads/${to}`;
    const tracked = row.pushRemote === row.upstreamRemote && ref === row.upstreamRef;
    if (tracked && row.upstream !== '') return row.upstream;
    return `${row.pushRemote}/${ref.replace(/^refs\/heads\//, '')}`;
}

/** A branch of the ref listing as the state carries it: where a push of it goes, and how. */
export function branchOf(row: BranchRow, config: PushConfig): GitBranch {
    const { name, upstream, current, upstreamRemote } = row;
    const pushRemote = pushRemoteOf(row.pushRemote, config);
    const named = pushRemote !== null && !pushRemote.address;
    const unnamed = config.matching ? [':'] : [];
    const refspecs = named ? (config.refspecs.get(row.pushRemote) ?? unnamed) : [];
    const mirror = named && config.mirrors.has(row.pushRemote);
    const given = pushRemote === null ? '' : row.push;
    const placed = mirror || refspecs.length > 0;
    return {
        name,
        upstream,
        current,
        upstreamRemote: addressed(upstreamRemote)
            ? fetchedFrom(upstreamRemote, config)
            : upstreamRemote,
        push: placed ? configuredPlace(row, refspecs, mirror) : given,
        pushRemote,
        pushForced: mirror || refspecs.some((one) => one.startsWith('+'))
    };
}

/** Whether one side of a refspec, which may hold one `*`, is the ref `ref`. */
function covers(source: string, ref: string): boolean {
    const star = source.indexOf('*');
    if (star === -1) return source === ref;
    const after = source.slice(star + 1);
    return (
        ref.length >= star + after.length &&
        ref.startsWith(source.slice(0, star)) &&
        ref.endsWith(after)
    );
}

/**
 * Whether a `^` refspec takes the ref `ref` out of the others, by git's own reading: it looks for
 * the sources that would give `ref` as their destination, or that are `ref` themselves in a
 * refspec with no `*`, and asks whether a `^` refspec covers one of those.
 */
function leftOut(refspecs: readonly string[], ref: string): boolean {
    const sources: string[] = [];
    for (const one of refspecs.filter((refspec) => !refspec.startsWith('^'))) {
        const plain = one.replace(/^\+/, '');
        const colon = plain.lastIndexOf(':');
        const source = colon === -1 ? plain : plain.slice(0, colon);
        const to = colon === -1 ? '' : plain.slice(colon + 1);
        const key = to === '' ? source : to;
        if (plain === ':' || source === ref) sources.push(ref);
        else if (source.includes('*') && covers(key, ref)) {
            const star = key.indexOf('*');
            const part = ref.slice(star, ref.length - (key.length - star - 1));
            sources.push(source.replace('*', () => part));
        }
    }
    const out = refspecs.filter((one) => one.startsWith('^')).map((one) => one.slice(1));
    return sources.some((source) => out.some((one) => covers(one, source)));
}

/**
 * Whether publishing `branch` to `remote` is forced. git sends a branch it is given by name to
 * where the first push refspec that covers it by its full name says, and forces it where that
 * refspec does. A refspec with no `:` and one that names the branch in another way say nothing
 * here, and a branch a `^` refspec takes out (`leftOut`) goes as it was given.
 */
export function publishForced(config: PushConfig, remote: string, branch: string): boolean {
    const refspecs = config.refspecs.get(remote) ?? [];
    const ref = `refs/heads/${branch}`;
    if (leftOut(refspecs, ref)) return false;
    const found = refspecs.find((one) => {
        const plain = one.replace(/^\+/, '');
        const colon = plain.lastIndexOf(':');
        return colon > 0 && covers(plain.slice(0, colon), ref);
    });
    return found?.startsWith('+') === true;
}

/**
 * The environment that turns `mirror` off for the remotes `names` in one command. git takes
 * `push --tags` to a mirror as a mirror of the tags: it overwrites the ones the remote has and
 * deletes the branches only the remote has.
 */
export function noMirrors(names: readonly string[]): Record<string, string> {
    const env: Record<string, string> = { GIT_CONFIG_COUNT: String(names.length) };
    for (const [at, name] of names.entries()) {
        env[`GIT_CONFIG_KEY_${String(at)}`] = `remote.${name}.mirror`;
        env[`GIT_CONFIG_VALUE_${String(at)}`] = 'false';
    }
    return env;
}
