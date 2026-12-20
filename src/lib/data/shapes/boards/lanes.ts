// Layer 1, data, pure. Which lane of `focus_lanes` (config/catalogs/vocab.yml) takes a project,
// and whether a project in flight or an idea is taken by none. The Focus board places its lane
// cards by `laneTaking` (state/boards/focus.ts), and the audit raises its finding on a project no
// lane of its hub takes by `onNoLane` (server/content/audit/projects.ts), so the board and the
// finding read one rule.
//
// A row of `focus_lanes` is a lane when it is a map whose `key` is a word that is not empty; its
// `stages` and `chips` are lists of words, none where the row leaves them out or gives no list.

import { z } from 'zod';
import type { Project } from '../../model/index.ts';
import { hasWord } from '../vocab-keys.ts';
import { readAs, rowsShape, stringItemsShape, wordShape } from '../shapes.ts';

/** What a lane takes a project by: the stages and the chips it lists. */
export type LaneTakes = { stages: string[]; chips: string[] };

/** One row of `focus_lanes` read for what it takes; a row with no key is no lane. */
const laneTakesShape = z.object({
    key: wordShape.refine((key) => key !== ''),
    stages: stringItemsShape.catch([]),
    chips: stringItemsShape.catch([])
});

/** The lanes of `focus_lanes` of a hub's words, in their order, for what each takes. */
function laneRows(words: Record<string, unknown>): LaneTakes[] {
    return (readAs(rowsShape(laneTakesShape), words.focus_lanes) ?? []).map((row) => ({
        stages: row.stages,
        chips: row.chips
    }));
}

/**
 * Whether a lane may hold a project at all: a lane with `chips` (Blocked, Backburner) holds only a
 * project whose stage does not carry `terminal` in `stages`, since done work waits on nothing;
 * every other lane holds any.
 */
export function laneHolds(
    lane: LaneTakes,
    project: Pick<Project, 'stage'>,
    words: Record<string, unknown>
): boolean {
    return lane.chips.length === 0 || !hasWord(words, 'stages', 'terminal', project.stage);
}

/**
 * The lane a project sits on: the first lane, in the order given, whose `chips` holds one of the
 * project's chips; else the first whose `stages` holds its stage; else none. Chips and stage are
 * compared as written. A lane that may not hold the project (`laneHolds`) is passed over, so a
 * project at a `terminal` stage is on no chip lane, and on whatever lane its stage gives.
 */
export function laneTaking<T extends LaneTakes>(
    project: Pick<Project, 'stage' | 'chips'>,
    all: readonly T[],
    words: Record<string, unknown>
): T | undefined {
    const open = all.filter((lane) => laneHolds(lane, project, words));
    const stage = project.stage ?? '';
    return (
        open.find((lane) => lane.chips.some((chip) => project.chips.includes(chip))) ??
        open.find((lane) => stage !== '' && lane.stages.includes(stage))
    );
}

/**
 * Whether a project, read under its own hub's words, is work in flight or an idea (its stage
 * carries `live` or `idea` in `stages`) that no lane of the hub's `focus_lanes` takes, so the
 * Focus board shows it nowhere.
 */
export function onNoLane(
    project: Pick<Project, 'stage' | 'chips'>,
    words: Record<string, unknown>
): boolean {
    const flagged =
        hasWord(words, 'stages', 'live', project.stage) ||
        hasWord(words, 'stages', 'idea', project.stage);
    return flagged && laneTaking(project, laneRows(words), words) === undefined;
}
