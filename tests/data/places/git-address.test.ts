// Layer 1, data tests. The forms of a remote's address the page is given and git's lines about it:
// no user name, password or token of the address is in any of them, the user of an ssh address in
// the form to copy being the one exception. A row holds an address, its three forms, the texts
// that may be in none of them, and lines git writes about the address with what is left of each.

import { describe, expect, it } from 'vitest';
import { copied, shown, web, withoutSecrets } from '../../../src/lib/data/places/git-address.ts';

type Row = {
    address: string;
    shown: string;
    copied: string;
    web: string | null;
    /** The texts no form and no line may hold. */
    secrets?: string[];
    /** A line of git's, and what the page is given of it. */
    lines?: [string, string][];
};

const ROWS: Row[] = [
    {
        address: 'https://user:tok@github.com/o/r.git',
        shown: 'github.com/o/r',
        copied: 'https://github.com/o/r.git',
        web: 'https://github.com/o/r',
        secrets: ['user', 'tok']
    },
    {
        address: 'https://tok@github.com/o/r',
        shown: 'github.com/o/r',
        copied: 'https://github.com/o/r',
        web: 'https://github.com/o/r',
        secrets: ['tok']
    },
    {
        address: 'git@github.com:o/r.git',
        shown: 'github.com/o/r',
        copied: 'git@github.com:o/r.git',
        web: 'https://github.com/o/r'
    },
    {
        address: 'ssh://git@git.host.org:2222/me/r.git',
        shown: 'git.host.org:2222/me/r',
        copied: 'ssh://git@git.host.org:2222/me/r.git',
        web: 'https://git.host.org/me/r'
    },
    {
        address: 'ssh://git:pw@git.host.org/r.git',
        shown: 'git.host.org/r',
        copied: 'ssh://git@git.host.org/r.git',
        web: null,
        secrets: ['pw'],
        lines: [
            [
                "fatal: 'ssh://git:pw@git.host.org/r.git' is not a repository",
                "fatal: 'ssh://git@git.host.org/r.git' is not a repository"
            ]
        ]
    },
    { address: '/tmp/some/where', shown: '/tmp/some/where', copied: '/tmp/some/where', web: null },
    { address: 'file:///tmp/x', shown: 'file:///tmp/x', copied: 'file:///tmp/x', web: null },
    { address: 'alex@nas:/git/x', shown: 'nas/git/x', copied: 'alex@nas:/git/x', web: null },
    {
        address: 'git@nas:/git/x.git',
        shown: 'nas/git/x',
        copied: 'git@nas:/git/x.git',
        web: null
    },
    {
        address: 'git@github-work:o/r.git',
        shown: 'github-work/o/r',
        copied: 'git@github-work:o/r.git',
        web: null
    },
    {
        address: 'https://u5er:p%40s%2Fw@host.org/x',
        shown: 'host.org/x',
        copied: 'https://host.org/x',
        web: 'https://host.org/x',
        secrets: ['u5er', 'p%40s%2Fw']
    },
    {
        address: 'https://u5er:p4@q4@host.org/x',
        shown: 'host.org/x',
        copied: 'https://host.org/x',
        web: 'https://host.org/x',
        secrets: ['u5er', 'p4', 'q4'],
        lines: [
            [
                "fatal: unable to access 'https://u5er:p4@q4@host.org/x/': Could not resolve host",
                "fatal: unable to access 'https://host.org/x/': Could not resolve host"
            ]
        ]
    },
    {
        address: 'https://u5er:p4/q4@host.org/x',
        shown: 'host.org/x',
        copied: 'https://host.org/x',
        web: 'https://host.org/x',
        secrets: ['u5er', 'p4', 'q4'],
        lines: [
            [
                "fatal: unable to access 'https://u5er:p4/q4@host.org/x/': URL rejected: Port number was not a decimal number",
                "fatal: unable to access 'https://host.org/x/': URL rejected: Port number was not a decimal number"
            ],
            [
                "fatal: unable to access 'https://u5er:p4 q'4@host.org/x/': URL rejected",
                "fatal: unable to access 'https://host.org/x/': URL rejected"
            ]
        ]
    },
    {
        address: 'https://host.org/@scope/x',
        shown: 'host.org/@scope/x',
        copied: 'https://host.org/@scope/x',
        web: 'https://host.org/@scope/x',
        lines: [
            [
                "fatal: repository 'https://host.org/@scope/x/' not found",
                "fatal: repository 'https://host.org/@scope/x/' not found"
            ]
        ]
    },
    {
        address: 'http://T0K@127.0.0.1:8123/o/r.git',
        shown: '127.0.0.1:8123/o/r',
        copied: 'http://127.0.0.1:8123/o/r.git',
        web: 'http://127.0.0.1:8123/o/r',
        secrets: ['T0K'],
        lines: [
            [
                "fatal: could not read Password for 'http://T0K@127.0.0.1:8123': terminal prompts disabled",
                "fatal: could not read Password for 'http://127.0.0.1:8123': terminal prompts disabled"
            ],
            [
                'remote: see http://T0K@127.0.0.1:8123/o/r, then http://127.0.0.1:8123/help',
                'remote: see http://127.0.0.1:8123/o/r, then http://127.0.0.1:8123/help'
            ]
        ]
    },
    {
        address: 'https://T0K@github.com/p/r.git',
        shown: 'github.com/p/r',
        copied: 'https://github.com/p/r.git',
        web: 'https://github.com/p/r',
        secrets: ['T0K']
    },
    {
        address: 'https://host.org/o/r.git?private_token=XQ7',
        shown: 'host.org/o/r',
        copied: 'https://host.org/o/r.git',
        web: 'https://host.org/o/r',
        secrets: ['XQ7'],
        lines: [
            [
                "fatal: repository 'https://host.org/o/r.git?private_token=XQ7/' not found",
                "fatal: repository 'https://host.org/o/r.git' not found"
            ],
            [
                'error: https://host.org/o/r.git?private_token=XQ7 did not send all objects',
                'error: https://host.org/o/r.git did not send all objects'
            ]
        ]
    },
    {
        address: 'foo::https://u5er:T0K@host.org/x',
        shown: 'foo::host.org/x',
        copied: 'foo::https://host.org/x',
        web: null,
        secrets: ['u5er', 'T0K'],
        lines: [
            [
                "fatal: remote helper of 'foo::https://u5er:T0K@host.org/x' died",
                "fatal: remote helper of 'foo::https://host.org/x' died"
            ]
        ]
    },
    {
        address: 'ext::curl https://u5er:T0K@host.org/x',
        shown: 'ext::curl https://host.org/x',
        copied: 'ext::curl https://host.org/x',
        web: null,
        secrets: ['u5er', 'T0K']
    },
    {
        address: 'curl https://u5er:T0K@host.org/x',
        shown: 'curl https://host.org/x',
        copied: 'curl https://host.org/x',
        web: null,
        secrets: ['u5er', 'T0K']
    },
    {
        address: 'https://me@corp.com:T0K/p4@host.org/x',
        shown: 'host.org/x',
        copied: 'https://host.org/x',
        web: 'https://host.org/x',
        secrets: ['me', 'corp', 'T0K', 'p4'],
        lines: [
            [
                "fatal: unable to access 'https://me@corp.com:T0K/p4@host.org/x/': URL rejected",
                "fatal: unable to access 'https://host.org/x/': URL rejected"
            ],
            [
                'error: https://me@corp.com:T0K p4@host.org/x did not send all objects',
                'error: https://host.org/x did not send all objects'
            ]
        ]
    },
    {
        address: 'https://u5er:p4@q4@host.org:8080/a@b/x',
        shown: 'host.org:8080/a@b/x',
        copied: 'https://host.org:8080/a@b/x',
        web: 'https://host.org:8080/a@b/x',
        secrets: ['u5er', 'p4', 'q4']
    },
    {
        address: 'https://u5er@[::1]/a@b/x',
        shown: '[::1]/a@b/x',
        copied: 'https://[::1]/a@b/x',
        web: 'https://[::1]/a@b/x',
        secrets: ['u5er']
    }
];

describe('the forms of a remote address the page is given', () => {
    it.each(ROWS)('$address holds no secret in any form or line', (row) => {
        const forms = {
            shown: shown(row.address),
            copied: copied(row.address),
            web: web(row.address)
        };
        expect(forms).toEqual({ shown: row.shown, copied: row.copied, web: row.web });
        const lines = (row.lines ?? []).map(([line]) => withoutSecrets(line));
        expect(lines).toEqual((row.lines ?? []).map(([, left]) => left));
        const given = [...Object.values(forms), ...lines].join('\n');
        for (const secret of row.secrets ?? []) expect(given).not.toContain(secret);
    });
});
