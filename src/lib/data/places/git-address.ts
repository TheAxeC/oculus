// Layer 1, data. The forms a remote's address takes outside the server, and git's own lines without
// the secrets an address in them holds.
//
// An address is configured by the reader and may hold a user name, a password or a token: before
// the host of an `https://` address, in its query, or as the password of an `ssh://` one. The page
// is given the address as a reader sees it (`shown`), the one Copy URL copies (`copied`) and the
// web page it opens (`web`), and none of the three holds a secret; the user of an ssh address
// stands in the copied form alone, since the address does not work without it.
//
// `parsed` is the one parse of an address, and `userEnd` its rule of where a user part ends. The
// three forms, the address a deposit's push writes into its manifest
// (server/git/deposit/deposit-git.ts `webAddress`) and the lines of git (`withoutSecrets`) all read
// them, so what counts as a user part is decided once. The file is pure text handling: it reaches
// no file and starts no process.

import { webAddress } from './hub-address.ts';

/**
 * An address in its parts. `web` is an `http://` or `https://` one, `ssh` an `ssh://` one, `scp`
 * the `<user>@<host>:<path>` form, `url` any other scheme, `text` words that hold an address
 * after their beginning, as `ext::curl https://...` does, and `plain` everything else (a folder).
 * The last two are all `path`.
 */
type AddressParts = {
    form: 'web' | 'ssh' | 'scp' | 'url' | 'text' | 'plain';
    /** The `<helper>::` before the address, or the empty text. */
    helper: string;
    /** The scheme with its `://`, as written, or the empty text. */
    scheme: string;
    /** The user part without its `@`, the password included, or the empty text. */
    user: string;
    /** The host without its port. */
    host: string;
    /** The port without its colon, or the empty text. */
    port: string;
    /** What follows the host, with its leading slash, or after the colon in the scp form. */
    path: string;
    /** The query with its `?`, or the empty text. */
    query: string;
};

/** The `<helper>::` that hands an address to a remote helper of git. */
const HELPER = /^[A-Za-z0-9][\w+.-]*::/;

/** The scheme that opens an address. */
const SCHEME = /^[A-Za-z][\w+.-]*:\/\//;

/** The scp form: the user, the host, which may stand in brackets, and the path. */
const SCP = /^(?:([^/:]*)@)?(\[[^\]]*\]|[^/:@]+):(.+)$/;

/** A user, a host and a port inside the brackets of the scp form; an IPv6 host is none. */
const BRACKETED = /^\[(?:([^\]]*)@)?([^\]:]+)(?::(\d+))?\]$/;

/** A host and its port as a scheme's address writes them, an IPv6 host in brackets. */
const HOST_PORT = /^(\[[^\]]*\]|[^:]*)(?::(.*))?$/;

/** The text up to the first `/`, or the whole of it. */
function beforeSlash(text: string): string {
    const slash = text.indexOf('/');
    return slash === -1 ? text : text.slice(0, slash);
}

/**
 * Whether what follows a scheme begins with a user name and the start of a password that holds a
 * bare `/`: what follows the last `@` before the first `/`, or all of that text where it has no
 * `@`, reads `<name>:<not a port>`. The user name may be an e-mail address, so
 * `me@corp.com:a/b@host` opens a password. `u:12/x@host` reads as the host `u` on port 12, as git
 * reads it, and a host in brackets is never a user name.
 */
function opensPassword(rest: string): boolean {
    const head = beforeSlash(rest);
    const last = head.slice(head.lastIndexOf('@') + 1);
    const colon = last.indexOf(':');
    if (colon === -1 || last.startsWith('[')) return false;
    return !/^\d*$/.test(last.slice(colon + 1));
}

/**
 * Where the user part of what follows a scheme ends: the index of its `@`, or -1 for none. It is
 * the last `@` before the first `/`, and the last one of the whole text where a password holds a
 * bare `/`.
 */
function userEnd(rest: string): number {
    return opensPassword(rest) ? rest.lastIndexOf('@') : beforeSlash(rest).lastIndexOf('@');
}

/** The form a scheme names. */
function formOf(scheme: string): AddressParts['form'] {
    const name = scheme.toLowerCase();
    if (name === 'http://' || name === 'https://') return 'web';
    return name === 'ssh://' ? 'ssh' : 'url';
}

/** Where the query begins in an address, or its length; a `file://` path has a `?` of its own. */
function queryAt(scheme: string, address: string): number {
    const at = scheme.toLowerCase() === 'file://' ? -1 : address.indexOf('?');
    return at === -1 ? address.length : at;
}

/** An address with a scheme, in its parts. */
function withScheme(helper: string, scheme: string, rest: string): AddressParts {
    const at = userEnd(rest);
    const placed = rest.slice(at + 1);
    const query = queryAt(scheme, placed);
    const address = placed.slice(0, query);
    const head = beforeSlash(address);
    const [, host = head, port = ''] = HOST_PORT.exec(head) ?? [];
    return {
        form: formOf(scheme),
        helper,
        scheme,
        user: at === -1 ? '' : rest.slice(0, at),
        host,
        port,
        path: address.slice(head.length),
        query: placed.slice(query)
    };
}

/** An address in its parts: the one parse every form of it is made from. */
export function parsed(address: string): AddressParts {
    const helper = HELPER.exec(address)?.[0] ?? '';
    const given = address.slice(helper.length);
    const scheme = SCHEME.exec(given)?.[0] ?? '';
    if (scheme !== '') return withScheme(helper, scheme, given.slice(scheme.length));
    const base = { helper, scheme, user: '', host: '', port: '', query: '' };
    if (given.includes('://')) return { ...base, form: 'text', path: given };
    const scp = SCP.exec(given);
    if (scp === null) return { ...base, form: 'plain', path: given };
    const [, user = '', host, path] = scp;
    const inner = BRACKETED.exec(host);
    if (inner === null) return { ...base, form: 'scp', user, host, path };
    const [, named = user, bracketed, port = ''] = inner;
    return { ...base, form: 'scp', user: named, host: bracketed, port, path };
}

/** A path or an address without its trailing slashes and a trailing `.git`. */
export function withoutGit(path: string): string {
    return path.replace(/\/+$/, '').replace(/\.git$/, '');
}

/** The host of an address with its port, where it has one. */
function hostOf({ host, port }: AddressParts): string {
    return port === '' ? host : `${host}:${port}`;
}

/** The user name of an ssh user part, its password left out, with the `@` that ends it. */
function nameOnly(user: string): string {
    return user === '' ? '' : `${user.split(':')[0]}@`;
}

/**
 * The address Copy URL copies: an ssh address as git gives it less a password, any other as git
 * gives it less its user part and its query. Words with an address in them are given as a line of
 * git's is.
 */
export function copied(address: string): string {
    const parts = parsed(address);
    if (parts.form === 'text') return withoutSecrets(address);
    if (parts.form === 'plain' || parts.form === 'scp') return address;
    const placed = `${hostOf(parts)}${parts.path}`;
    const held = parts.form === 'ssh' ? `${nameOnly(parts.user)}${placed}${parts.query}` : placed;
    return `${parts.helper}${parts.scheme}${held}`;
}

/**
 * The address as a reader sees it: `<host>/<path>` for a web and an ssh address, the port kept and
 * a trailing `.git` left out, and any other as it is copied.
 */
export function shown(address: string): string {
    const parts = parsed(address);
    if (['plain', 'url', 'text'].includes(parts.form)) return copied(address);
    const path = parts.form === 'scp' ? `/${parts.path.replace(/^\/+/, '')}` : parts.path;
    return `${parts.helper}${withoutGit(`${hostOf(parts)}${path}`)}`;
}

/**
 * The web page of an address, or null for one that has none. An ssh address has one when its host
 * has a dot in it, which an alias of the reader's ssh configuration has not, and its path is no
 * absolute folder of the host: one that does not begin with a slash, and in the `ssh://` form,
 * whose path always does, one of more than a single segment. The answer has passed the one check of
 * an address the page opens (hub-address.ts `webAddress`).
 */
export function web(address: string): string | null {
    const parts = parsed(address);
    if (parts.helper !== '') return null;
    if (parts.form === 'web') {
        return checked(`${parts.scheme}${withoutGit(`${hostOf(parts)}${parts.path}`)}`);
    }
    if (!parts.host.includes('.')) return null;
    const path = withoutGit(parts.path);
    if (parts.form === 'scp') {
        return path.startsWith('/') ? null : checked(`https://${parts.host}/${path}`);
    }
    if (parts.form !== 'ssh' || path.split('/').filter(Boolean).length < 2) return null;
    return checked(`https://${parts.host}${path}`);
}

/** The address when the page may open it, else null. */
function checked(address: string): string | null {
    return webAddress(address) === null ? null : address;
}

/**
 * Whether git was configured with an address where a remote's name could stand (`pushRemote`,
 * `remote.pushDefault`): the text holds a colon or begins as a path does, and a remote's name, a
 * part of a ref's name, can do neither.
 */
export function isAddress(remote: string): boolean {
    return remote.includes(':') || /^[/.~]/.test(remote);
}

/** An address in a line of git: the quote that opens it, a helper and the scheme. */
const IN_LINE = /(['"]?)((?:[A-Za-z0-9][\w+.-]*::)?)([A-Za-z][\w+.-]*:\/\/)/g;

/**
 * Where the address that begins at the start of `rest` ends in its line: at the quote that closes
 * it, the first one followed by what follows a quoted word, or, for an address in no quotes, at the
 * first blank.
 */
function addressEnd(rest: string, quote: string): number {
    if (quote !== '') {
        const closing = quote === "'" ? /'(?=[\s:;,.)\]]|$)/ : /"(?=[\s:;,.)\]]|$)/;
        const at = rest.search(closing);
        if (at !== -1) return at;
    }
    const blank = rest.search(/\s/);
    return blank === -1 ? rest.length : blank;
}

/**
 * What stands in a line for the address `address` of the scheme `scheme`: the address less what
 * `copied` leaves out of it. The query of an address in no quotes ends at a quote, which stays.
 */
function cleaned(scheme: string, address: string, quoted: boolean): string {
    const at = userEnd(address);
    const placed = address.slice(at + 1);
    if (formOf(scheme) === 'ssh') return `${nameOnly(address.slice(0, Math.max(at, 0)))}${placed}`;
    const query = queryAt(scheme, placed);
    const quote = quoted ? -1 : placed.slice(query).search(/['"]/);
    return `${placed.slice(0, query)}${quote === -1 ? '' : placed.slice(query + quote)}`;
}

/** One line of git's without the secrets of the addresses in it; the rest of it stays. */
function lineWithoutSecrets(line: string): string {
    let out = '';
    let from = 0;
    for (const found of line.matchAll(IN_LINE)) {
        if (found.index < from) continue;
        const start = found.index + found[0].length;
        const rest = line.slice(start);
        let end = addressEnd(rest, found[1]);
        const address = rest.slice(0, end);
        // A password with a blank in it runs past the address's first blank, so its user part ends
        // at the last `@` of the line. An `@` after the address's first `/` has ended it already,
        // and so has any `@` of an ssh one, where `git@host:path` is a path written with a colon.
        const last = rest.lastIndexOf('@') + 1;
        const held = formOf(found[3]) === 'ssh' ? '' : beforeSlash(address);
        const open = address.lastIndexOf('@') === held.lastIndexOf('@');
        if (last > end && open && opensPassword(address)) {
            end = last + addressEnd(rest.slice(last), found[1]);
        }
        out += line.slice(from, start) + cleaned(found[3], rest.slice(0, end), found[1] !== '');
        from = start + end;
    }
    return out + line.slice(from);
}

/**
 * What git wrote without the user part and the query of an address in it, and without the password
 * of an ssh one, everything else as git wrote it. Every stream of git that becomes an outcome goes
 * through this, so no line the page is given holds what a reader configured an address with.
 */
export function withoutSecrets(text: string): string {
    if (!text.includes('://')) return text;
    return text
        .split('\n')
        .map((line) => (line.includes('://') ? lineWithoutSecrets(line) : line))
        .join('\n');
}
