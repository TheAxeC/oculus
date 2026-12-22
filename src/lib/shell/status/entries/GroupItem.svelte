<script lang="ts">
    // Layer 3, shell. One group of `status_groups` drawn as one item of the status bar: a status
    // Menu whose opener draws the group's glyph and its words (groups.ts, `groupView`), in the
    // warning tone while a member needs attention, and whose list, headed by the group's name,
    // holds one row per member drawn, in the group's order (entry.ts, `rowOf`). A row shows what
    // its member shows and does what it does: a member that opens a list opens it as the row's
    // submenu, the linter item one row per linter, and any other row does its member's act as the
    // list closes. The box around it carries `data-group-item` with the group's name, which the bar
    // finds it by to give the keyboard back to it.

    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuWords } from '$lib/ui/menu/menu-items';
    import { t } from '$lib/state/shared/words/text';
    import { pickRow, rowOf } from './entry';
    import type { GroupView } from './groups';

    let { name, glyph, view }: { name: string; glyph: string; view: GroupView } = $props();

    /** The words as one text, for the opener's accessible name. */
    function spoken(words: MenuWords): string {
        const texts =
            typeof words === 'string' ? [words] : words.filter((one) => typeof one === 'string');
        return texts.filter((one) => one !== '').join(' ');
    }

    const said = $derived(spoken(view.words));
    const rows = $derived(view.members.map(rowOf));
</script>

<span data-group-item={name}>
    <Menu
        status
        placement="above"
        label={said === '' ? name : t('statusbar.group_label', name, said)}
        words={view.words}
        glyph={glyph === '' ? undefined : glyph}
        title={view.title}
        warning={view.warning}
        items={[]}
        groups={[{ id: name, heading: name, items: rows }]}
        onpick={(id: string) => pickRow(view.members, id)}
    />
</span>
