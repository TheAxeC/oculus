// Layer 3, shell. Where each item and each group of `status_groups` stands in the bar, what a
// group's item says, and the bar's right-click menu.
//
// A group stands at the place its first member has in the bar's order (`STATUS_ITEMS`), and an item
// in no group keeps its own place, so a workspace that sets other groups has them placed by the
// same rule, a group that mixes left and right members standing on its first member's side. The
// apps' left items follow the left group's last place, and their right items stand before the first
// place from the live sessions on.
//
// A group's item draws the members that are drawn: those whose part of the bar made an entry and
// that the reader has not hidden by their own id. Its words come from what those members are,
// whatever the group is named: a group that draws the repository or the branch says the repository
// and its branch ("oculus: main", the commit for a detached head) and the sync item's counts while
// the sync item is drawn; else a group that draws the language item says what the language item
// reads; any other group says each member that needs attention by its own short words ("usage
// down"), then the busy words of each member that needs none ("HPC 4 running"), joined by commas,
// nothing when there is neither, so the glyph stands alone. A group is in the warning tone while a
// member needs attention, and its hover names each such member and its words, then says what a
// press opens.
//
// The right-click menu lists, in the bar's order, each group by name and each item in no group,
// each checked while it is shown. A group's row opens a list: Show <name>, checked while the group
// is shown, a rule, then its members, each checked while it is shown. A hide is kept in
// `status_bar.hidden`, an item by its own id and a group as `group:<name>` (`groupKey`).

import type { MenuItem, MenuWords } from '$lib/ui/menu/menu-items';
import {
    LEFT_ITEMS,
    STATUS_ITEMS,
    type StatusGroup,
    type StatusItem
} from '$lib/state/workbench/navigation/status';
import { t } from '$lib/state/shared/words/text';
import { itemName } from '../status-items';
import { spoken, type StatusEntry } from './entry';

/** One place of the bar: an item in no group, a group, or the apps' items of a side. */
export type Slot =
    { kind: 'item'; id: StatusItem } | { kind: 'group'; group: StatusGroup } | { kind: 'apps' };

/** The place from which the apps' right items stand before the bar's own. */
const APPS_BEFORE: StatusItem = 'sessions';

/** The key a hidden group is kept under in `status_bar.hidden`. */
export function groupKey(name: string): string {
    return `group:${name}`;
}

/** The places of the bar's two sides, in the order they are drawn. */
export function barSlots(groups: readonly StatusGroup[]): { left: Slot[]; right: Slot[] } {
    const left: Slot[] = [];
    const right: Slot[] = [];
    let apps = false;
    for (const id of STATUS_ITEMS) {
        const group = groups.find((one) => one.members.includes(id));
        if (group !== undefined && group.members[0] !== id) continue;
        const onLeft = (LEFT_ITEMS as readonly string[]).includes(id);
        if (!onLeft && !apps && STATUS_ITEMS.indexOf(id) >= STATUS_ITEMS.indexOf(APPS_BEFORE)) {
            right.push({ kind: 'apps' });
            apps = true;
        }
        const slot: Slot = group === undefined ? { kind: 'item', id } : { kind: 'group', group };
        (onLeft ? left : right).push(slot);
    }
    left.push({ kind: 'apps' });
    if (!apps) right.push({ kind: 'apps' });
    return { left, right };
}

/** A group as its item draws it, or null for a group with no member to draw. */
export type GroupView = {
    members: StatusEntry[];
    words: MenuWords;
    warning: boolean;
    title: string;
};

/** What an item draws after its glyph: its words, else its label. */
function drawnWords(entry: StatusEntry): MenuWords {
    return entry.words ?? entry.label;
}

/** The words of a group holding the repository: the repository and its branch, then the counts. */
function repositoryWords(members: readonly StatusEntry[]): MenuWords {
    const named = members
        .filter((one) => one.id === 'repository' || one.id === 'branch')
        .map((one) => (typeof one.words === 'string' ? one.words : one.label));
    const sync = members.find((one) => one.id === 'sync' && one.as === undefined);
    const counts = sync?.words === undefined || typeof sync.words === 'string' ? [] : sync.words;
    return [named.join(t('statusbar.group_repository_join')), ...counts];
}

/**
 * The words of any other group: what needs attention, then what is busy, by commas. One busy member
 * alone keeps its colours; beside one that needs attention the item is in the warning tone, whose
 * colour is the whole item's.
 */
function stateWords(members: readonly StatusEntry[]): MenuWords {
    const needing = members.flatMap((one) => (one.attention === null ? [] : [one.attention]));
    const busy = members.flatMap((one) =>
        one.attention === null && one.busy !== undefined ? [one.busy] : []
    );
    if (needing.length === 0 && busy.length === 1) return busy[0];
    return [...needing, ...busy.map(spoken)].join(t('statusbar.group_state_join'));
}

/** What a group's item says, by the members it draws. */
function wordsOf(members: readonly StatusEntry[]): MenuWords {
    if (members.some((one) => one.id === 'repository' || one.id === 'branch')) {
        return repositoryWords(members);
    }
    const language = members.find((one) => one.id === 'language');
    return language === undefined ? stateWords(members) : drawnWords(language);
}

/**
 * A group's item from the entries its members' parts made, or null when no member is drawn: the
 * group hidden, or each member hidden or not made.
 */
export function groupView(
    group: StatusGroup,
    entries: ReadonlyMap<StatusItem, StatusEntry>,
    hidden: (key: string) => boolean
): GroupView | null {
    if (hidden(groupKey(group.name))) return null;
    const members = group.members.flatMap((id) => {
        const entry = entries.get(id);
        return entry === undefined || hidden(id) ? [] : [entry];
    });
    if (members.length === 0) return null;
    const needing = members.filter((one) => one.attention !== null);
    const lines = needing.map((one) =>
        t('statusbar.group_alert', one.name, one.alert ?? one.attention ?? '')
    );
    return {
        members,
        words: wordsOf(members),
        warning: needing.length > 0,
        title: [...lines, t('statusbar.group_tip', group.name)].join('\n')
    };
}

/**
 * The right-click menu's choices: each group and each item in no group in the bar's order, then the
 * apps' items (`apps`), each checked while it is shown.
 */
export function hideChoices(
    slots: readonly Slot[],
    hidden: (key: string) => boolean,
    apps: readonly MenuItem[]
): MenuItem[] {
    const own = slots.flatMap((slot): MenuItem[] => {
        if (slot.kind === 'apps') return [];
        if (slot.kind === 'item') {
            return [{ id: slot.id, label: itemName(slot.id), active: !hidden(slot.id) }];
        }
        const { name, members } = slot.group;
        const key = groupKey(name);
        return [
            {
                id: `menu:${name}`,
                label: name,
                active: !hidden(key),
                items: [
                    { id: key, label: t('statusbar.group_show', name), active: !hidden(key) },
                    ...members.map((member, at) => ({
                        id: member,
                        label: itemName(member),
                        active: !hidden(member),
                        rule: at === 0
                    }))
                ]
            }
        ];
    });
    return [...own, ...apps];
}
