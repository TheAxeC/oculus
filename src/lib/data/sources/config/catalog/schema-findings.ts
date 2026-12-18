// Layer 1, data. What is wrong with the schema files of config/schemas/ that only their reader can
// say, as findings on the config channel: a `from` that names no registry, `projects` or vocab
// list, a `when` that names a field its record does not declare, and a `map` on a field that is no
// `records` field. A schema with a bad `from` or `when` generates no check for that field, and the
// finding says which field and which name. They are worded from the merged catalog, as
// optionFindings' are. The schemas of the hub's own files are checked in the snapshot build, where
// the keys they list are known. A finding on a shipped collection schema names the file of
// config/schemas/collections/ that holds its registry word, a top-level key of that file.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { literal } from '../../../helpers/files/nesting.ts';
import type { Finding } from '../../../model/index.ts';
import { problemText } from '../../../snapshot/schema/record.ts';
import { schemaFileProblems } from '../../../snapshot/schema/static.ts';
import { configDir } from '../folder.ts';
import { SCHEMAS_DIR } from '../merge/merge.ts';
import { textCatalog } from '../merge/text.ts';

/** The folder of config/schemas/ holding the shipped collection schemas. */
const COLLECTIONS = 'collections';

/**
 * The file of the shipped collection schemas, at any depth, whose top-level keys hold `word`, or
 * the folder itself when none does.
 */
function shippedFile(folder: string, word: string): string {
    const look = (dir: string): string | null => {
        let entries;
        try {
            entries = readdirSync(dir, { withFileTypes: true });
        } catch {
            return null;
        }
        for (const entry of entries) {
            const path = join(dir, entry.name);
            if (entry.isDirectory()) {
                const found = look(path);
                if (found !== null) return found;
            } else if (entry.name.endsWith('.yml')) {
                const text = readFileSync(path, 'utf8');
                if (new RegExp(`^${literal(word)}:`, 'm').test(text)) return path;
            }
        }
        return null;
    };
    return look(folder) ?? folder;
}

/** One finding for each field of a schema file whose `from`, `when` or `map` is wrong. */
export function schemaFindings(engine: string, config: Record<string, unknown>): Finding[] {
    const catalog = textCatalog(config);
    const schemas = join(configDir(engine), SCHEMAS_DIR);
    return schemaFileProblems(config).flatMap(({ file, word, problems }) =>
        problems.map((problem) => ({
            file:
                file === undefined
                    ? shippedFile(join(schemas, COLLECTIONS), word ?? '')
                    : join(schemas, file),
            key: word === undefined ? problem.key : `${word}.${problem.key}`,
            message: problemText(catalog, problem)
        }))
    );
}
