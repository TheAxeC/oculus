// Layer 1, data. The signature of a finding the audit did not raise: twelve hex characters, the
// form an audit finding's signature has, so a mute writes it into `audit_ignore:` of the open
// workspace file as it writes the audit's. It reads where the finding's file is, its key, and what
// it says: the catalog key and the arguments it was worded from where the finding carries them,
// so a mute holds in every display language, else its message.
//
// Where the file is, is read by name and never by the absolute path, so a mute holds on another
// machine that serves the same folders: a file under oculus's own `config/` folder by its path
// there under the name `config/`, a file under a folder of the workspace by that folder's name and
// its path in it, and any other file by its path from the home folder under the name `~`. The same
// finding in two hubs' files has two signatures.
//
// Pure and client-safe, with no hash module: the page computes the signature of every finding it
// draws, the ones it raises itself among them, where node's crypto does not exist. The hash is
// FNV-1a over 64 bits of the UTF-8 bytes, cut to its first twelve hex characters.

import { fileUnder, pathUnder, type PrimaryPlace, type RootFolder } from '../files/paths.ts';

/** How many hex characters a signature has, the length of an audit finding's. */
const SIGNATURE_LENGTH = 12;

/** The name a file under oculus's own `config/` folder is signed under. */
const CONFIG_NAME = 'config/';

/** The name a file under no folder of the workspace is signed under, its path from the home. */
const HOME_NAME = '~';

const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const FNV_MASK = 0xffffffffffffffffn;

/** What a finding's signature reads of the finding: its file, its key, and its words. */
export type SignedFinding = {
    /** The absolute path of the file, the empty text for none. */
    file: string;
    key: string;
    message: string;
    /** The catalog key the message was worded from and the arguments it was worded with. */
    worded?: { id: string; args: readonly string[] };
};

/**
 * The folders a file is named under: the folders of the workspace, the primary hub's place in
 * one of them, the home folder and oculus's own `config/` folder, each as the page holds it.
 */
export type SignaturePlaces = {
    roots: readonly RootFolder[];
    primary: PrimaryPlace | null;
    home: string;
    config: string;
};

/** The name of the folder a file is signed under and its path in that folder. */
function signedPlace(file: string, places: SignaturePlaces): { root: string; path: string } {
    const config = places.config === '' ? null : pathUnder(places.config, file);
    if (config !== null) return { root: CONFIG_NAME, path: config };
    const under = file === '' ? null : fileUnder(file, places.roots, places.primary);
    if (under !== null) return under;
    const home = places.home === '' ? null : pathUnder(places.home, file);
    return { root: HOME_NAME, path: home ?? file };
}

/** The twelve hex characters of FNV-1a over 64 bits of a text's UTF-8 bytes. */
function hashed(text: string): string {
    let hash = FNV_OFFSET;
    for (const byte of new TextEncoder().encode(text)) {
        hash = ((hash ^ BigInt(byte)) * FNV_PRIME) & FNV_MASK;
    }
    return hash.toString(16).padStart(16, '0').slice(0, SIGNATURE_LENGTH);
}

/** The signature of a finding the audit did not raise, its file named under `places`. */
export function findingSignature(finding: SignedFinding, places: SignaturePlaces): string {
    const { root, path } = signedPlace(finding.file, places);
    const { worded } = finding;
    const said = worded === undefined ? [finding.message] : [worded.id, ...worded.args];
    return hashed(JSON.stringify([root, path, finding.key, ...said]));
}
