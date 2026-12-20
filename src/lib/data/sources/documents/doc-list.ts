// Layer 1, data. The findings of the `docs:` list of the merged configuration, checked against the
// disk. Server side only: it reads the filesystem and no client module may import it.
//
// Each entry of the list names a Markdown document by a place (data/helpers/keys/setting-place.ts),
// a folder of the workspace and a path inside it, which the view catalogue lists and the docs
// route (server/content/docs.ts) reads. A place that is no place, a text a hub writes and a path
// that leaves its folder are findings of the merge, and a `root` naming no folder of the workspace
// a finding of the place checks (place-keys.ts `placeRootFindings`); what is left here is what
// only the disk says: whether a file is there, whether it is a folder, whether it is Markdown and
// whether a link carries it out of its folder.

import { existsSync, statSync } from 'node:fs';
import { isAbsolute, relative } from 'node:path';
import { z } from 'zod';
import { catalogueGroupIds } from '../../helpers/keys/oculus/rail-letters.ts';
import { placeDir, placeForm } from '../../helpers/keys/setting-place.ts';
import { keyFile, type ConfigWhere } from '../config.ts';
import { realOf } from '../deck/files.ts';
import type { Finding } from '../../model/index.ts';

/** The label and the group of a document of the `docs:` list, each a text with a character. */
const docShape = z.object({
    label: z.string().min(1),
    group: z.string().min(1)
});

/** One entry of the `docs:` list: a map, whose three fields are checked one at a time. */
const docEntryShape = z.looseObject({
    label: z.unknown().optional(),
    path: z.unknown().optional(),
    group: z.unknown().optional()
});

/** The `docs:` value: a list, of entries nothing has checked yet. */
const docListShape = z.array(z.unknown());

/** Whether `path` is the folder `dir` or lies under it. */
function holds(dir: string, path: string): boolean {
    const within = relative(dir, path);
    return within === '' || (!within.startsWith('..') && !isAbsolute(within));
}

/**
 * Whether the file at `full` leaves the folder `dir` once both are resolved, so a link inside the
 * folder pointing out of it is refused rather than followed. A path with nothing at it is not an
 * escape; the check after this reports it as the document that is not there.
 */
function leavesFolder(full: string, dir: string): boolean {
    const real = realOf(full);
    return real !== null && !holds(realOf(dir) ?? dir, real);
}

/** The folder a place lies in: its workspace folder, or the hub's for a place with no `root`. */
function folderOf(
    root: string | undefined,
    hub: string,
    folders: readonly { key: string; dir: string }[]
): string | null {
    if (root === undefined) return hub;
    return folders.find((one) => one.key === root)?.dir ?? null;
}

/** The findings of one entry of the list, naming `file`, against the folders it may name. */
function entryFindings(
    item: unknown,
    known: readonly string[] | null,
    file: string,
    where: { hub: string; folders: readonly { key: string; dir: string }[] }
): Finding[] {
    const entry = docEntryShape.safeParse(item);
    if (!entry.success) {
        return [{ file, key: 'docs', message: 'a document is not a map of label, path and group' }];
    }
    const label = docShape.shape.label.safeParse(entry.data.label);
    const group = docShape.shape.group.safeParse(entry.data.group);
    if (!label.success || !group.success) {
        return [{ file, key: 'docs', message: 'a document names no label or no group' }];
    }
    const key = label.data;
    const place = placeForm(entry.data.path);
    if (place === null || place.path === '') {
        return [{ file, key, message: 'the document names no path' }];
    }
    const findings: Finding[] = [];
    if (known !== null && !known.includes(group.data)) {
        findings.push({
            file,
            key,
            message: `no rail page or nav_groups group is ${group.data}; this document trails the groups`
        });
    }
    const dir = folderOf(place.root, where.hub, where.folders);
    const full = placeDir(place, where.hub, where.folders);
    // A root naming no folder and a path leaving its folder are said by the place checks.
    if (dir === null || full === null) return findings;
    if (leavesFolder(full, dir)) {
        findings.push({ file, key, message: `the path ${place.path} is not inside its folder` });
    } else if (!existsSync(full)) {
        findings.push({ file, key, message: `no file at ${full}; this document draws nothing` });
    } else if (statSync(full).isDirectory()) {
        findings.push({
            file,
            key,
            message: `${full} is a directory; this document draws nothing`
        });
    } else if (!place.path.endsWith('.md')) {
        findings.push({
            file,
            key,
            message: `${place.path} is not a Markdown file; this document draws nothing`
        });
    }
    return findings;
}

/**
 * The ways the `docs:` list of a merged configuration fails to draw, over the primary hub of
 * `where` and the workspace's folders it names, as findings naming the file the list was read
 * from: an entry that is not a map of a label, a place and a group, a group that is neither a rail
 * page nor a group of `nav_groups` (`catalogueGroupIds`), a link out of the place's folder, a
 * place with no file at it, a directory, and a file that is not Markdown, which is all the docs
 * route renders. What the config names and what is on the disk are checked where the disk is, and
 * a finding is reported and never repaired, so a document whose file has moved shows up as a
 * finding under its Settings row and in Focus's findings section rather than as a rail button that
 * opens an empty tab. A workspace with no primary hub has no list to check.
 */
export function docsFindings(where: ConfigWhere, config: Record<string, unknown>): Finding[] {
    const hub = where.hub;
    if (hub === null || config.docs === undefined) return [];
    const file = keyFile(where, 'docs');
    const list = docListShape.safeParse(config.docs);
    if (!list.success) return [{ file, key: 'docs', message: 'docs is not a list' }];
    // The groups are checked only against a config that names some, which every real one does.
    const named = catalogueGroupIds(config);
    const known = named.length > 0 ? named : null;
    const folders = where.folders ?? [];
    return list.data.flatMap((item) => entryFindings(item, known, file, { hub, folders }));
}
