// Layer 2, client state. The words and counts the Deposits view (views/boards/deposits/) draws from
// the rows of its list and from what the run of the deposit checks last read: the tag of a row,
// the ticks of Show and which rows they show, the count of the view's badge, the line Publish's
// confirm adds from the reproduction check, the question of Take into Code Folder naming the
// files it acts on, the address the Zenodo section's DOI links to, and the day Set as Reproduced
// Commit's dialog begins with. A module of its own so the tab's count and the view count one
// thing one way, and the words are read without a browser.

import type {
    CheckedPath,
    DepositChecksPayload,
    DepositTag,
    ReproductionFreshness
} from '../../data/model/index.ts';
import { isMap } from '../../data/helpers/guards.ts';
import { vocabKeys } from '../../data/shapes/vocab-keys.ts';
import { DEPOSIT_STATUSES } from '../../data/shapes/project-facts.ts';
import { shownStatuses, websiteSettings } from '../../data/sources/config/settings/files.ts';
import { plural, t } from '../shared/words/text.ts';

/** The local calendar date, which Set as Reproduced Commit's Date field begins with. */
export { localDate } from '../../data/helpers/dates.ts';

/** A question of the confirm dialog: its sentence and the lines under it. */
export type DepositQuestion = { message: string; detail: string };

/**
 * One tick of Show: a word of `deposit_statuses` with its label there, or the empty word for a
 * project with no status or a status the list does not hold, with the view's own words.
 */
export type DepositTick = { word: string; label: string; ticked: boolean };

/** The words of `deposit_statuses` in the merged configuration, in its order. */
function statusWords(config: Record<string, unknown>): string[] {
    return vocabKeys(config[DEPOSIT_STATUSES]);
}

/** The label `deposit_statuses` gives `word`, else the word itself. */
function statusLabel(config: Record<string, unknown>, word: string): string {
    const rows = config[DEPOSIT_STATUSES];
    const row = isMap(rows) ? rows[word] : undefined;
    return isMap(row) && typeof row.label === 'string' ? row.label : word;
}

/**
 * The ticks of Show, one per word of `deposit_statuses` and the last for no status, each ticked
 * when `shown` holds its word: the tab's own choice, else the primary hub's
 * `deposit.shown_statuses`, whose refused words a finding names and no tick reads.
 */
export function depositTicks(
    config: Record<string, unknown>,
    shown: readonly string[] | null = null
): DepositTick[] {
    const start = shown ?? shownStatuses(config) ?? [];
    const words = statusWords(config);
    const ticks = words.map((word) => ({
        word,
        label: statusLabel(config, word),
        ticked: start.includes(word)
    }));
    return [...ticks, { word: '', label: t('deposits.no_status'), ticked: start.includes('') }];
}

/**
 * The word of Show a project's deposit status is shown under: the status when `deposit_statuses`
 * holds it, else the empty word of no status.
 */
export function shownWord(config: Record<string, unknown>, status: string): string {
    return statusWords(config).includes(status) ? status : '';
}

/**
 * The words of Show the tab ticks: its own choice, else the primary hub's
 * `deposit.shown_statuses`.
 */
export function shownWords(
    config: Record<string, unknown>,
    shown: readonly string[] | null
): string[] {
    return depositTicks(config, shown)
        .filter((tick) => tick.ticked)
        .map((tick) => tick.word);
}

/**
 * Whether the merged configuration turns the deposit checks off: `audit.deposit_freshness` written
 * as false. config/defaults/behavior.yml ships it as true.
 */
function freshnessOff(config: Record<string, unknown>): boolean {
    const audit = config.audit;
    return isMap(audit) && audit.deposit_freshness === false;
}

/**
 * The count of the Deposits view's badge: the rows with a tag among the projects whose status
 * `deposit.shown_statuses` lists, `statuses` giving each project's status by its id; none while
 * `audit.deposit_freshness` is false.
 */
export function depositsCount(
    payload: DepositChecksPayload | null,
    config: Record<string, unknown>,
    statuses: (id: string) => string | undefined
): number {
    if (payload === null || freshnessOff(config)) return 0;
    const listed = shownStatuses(config) ?? [];
    return Object.entries(payload.marks).filter(([id, mark]) => {
        const status = statuses(id);
        return mark.tag !== null && status !== undefined && listed.includes(status);
    }).length;
}

/**
 * The address the DOI `doi` resolves at, the hub's `website.doi_origin` before it; the empty text
 * for no DOI, no origin set, or a configuration the page does not hold yet, whose catalog gives the
 * reader no rule and so throws.
 */
export function doiAddress(config: Record<string, unknown>, doi: string): string {
    if (doi === '') return '';
    try {
        const origin = websiteSettings(config).doiOrigin;
        return origin === '' ? '' : `${origin}${doi}`;
    } catch {
        return '';
    }
}

/** The words of each tag of a row, one reader per tag. */
const TAG_WORDS: Record<DepositTag, () => string> = {
    never_fetched: () => t('deposits.tag_never_fetched'),
    uncommitted: () => t('deposits.tag_uncommitted'),
    unpushed: () => t('deposits.tag_unpushed'),
    reproduction: () => t('deposits.tag_reproduction')
};

/** The words of a row's tag. */
export function tagWords(tag: DepositTag): string {
    return TAG_WORDS[tag]();
}

/**
 * The line Publish's confirm adds from the reproduction check run at the press: the reproduced
 * commit by its short hash and how many commits older it is than `origin/main`; that the
 * reproduced commit is not found in the code being published; or nothing, for a run at the
 * published commit or its tree, a manifest naming no commit and a check with no verdict.
 */
export function publishLine(verdict: ReproductionFreshness): string {
    switch (verdict.state) {
        case 'older':
            return plural(
                'deposits.publish_older',
                verdict.count,
                verdict.commit.slice(0, 7),
                verdict.count
            );
        case 'not_held':
        case 'ambiguous':
        case 'not_a_hash':
            return t('deposits.publish_not_found');
        default:
            return '';
    }
}

/**
 * The question of Take into Code Folder over `rows` of Changes: how many files it takes, then one
 * line per file saying what happens to it. A file only the code folder holds (git's `A`) moves to
 * the Trash, since the deposit does not hold it; every other file gets the deposit's staged
 * version. The last line says the writes can be undone.
 */
export function takeWords(rows: readonly CheckedPath[]): DepositQuestion {
    const lines = rows.map((row) =>
        row.letter === 'A' ? t('deposits.take_trash', row.path) : t('deposits.take_copy', row.path)
    );
    return {
        message: plural('deposits.take_confirm', rows.length, rows.length),
        detail: [...lines, t('deposits.take_detail')].join('\n')
    };
}
