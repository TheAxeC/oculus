<script lang="ts">
    // Layer 3, shell. One item of the status bar drawn in its own place from its entry (entry.ts):
    // a status ToolButton for an item a press acts on, a status Menu for an item that opens a
    // list, and the linter item's buttons side by side, one per linter. The box around it carries
    // the item's `data-status`, its id or the id it stands in for (`publish`), which the tests and
    // the bar's own focus return find it by. An item drawn whole sets the bar's cap on an item's
    // width (`--status-item-max`) to none on its box, which the box and the control in it read.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import GlyphWords from '$lib/ui/menu/trigger/GlyphWords.svelte';
    import type { StatusEntry } from './entry';

    let { entry }: { entry: StatusEntry } = $props();

    /** The box's `data-` attributes. */
    const attributes = $derived(
        Object.fromEntries(
            Object.entries(entry.data ?? {}).map(([name, value]) => [`data-${name}`, value])
        )
    );
    const list = $derived(entry.list);
</script>

<span
    data-status={entry.as ?? entry.id}
    style:--status-item-max={entry.whole === true ? 'none' : undefined}
    {...attributes}
>
    {#if list !== undefined}
        <Menu
            status
            placement="above"
            label={entry.label}
            words={entry.words}
            glyph={entry.glyph}
            title={entry.title}
            warning={entry.warning === true}
            turning={entry.turning === true}
            waiting={entry.waiting === true}
            items={list.heading === undefined ? list.items : []}
            groups={list.heading === undefined
                ? undefined
                : [{ id: entry.id, heading: list.heading, items: list.items }]}
            onpick={(id: string) => list.pick(id)}
        />
    {:else if entry.each !== undefined}
        {#each entry.each as one (one.key)}
            <ToolButton
                label={one.label}
                glyph={entry.glyph}
                title={one.title}
                status
                warning={one.warning}
                onclick={one.act}
            />
        {/each}
    {:else}
        <ToolButton
            label={entry.label}
            glyph={entry.glyph}
            turning={entry.turning === true}
            title={entry.title}
            status
            warning={entry.warning === true}
            inert={entry.inert === true}
            disabled={entry.disabled === true}
            waiting={entry.waiting === true}
            compact={entry.compact === true}
            expanded={entry.expanded}
            onclick={() => entry.act?.()}
            children={entry.words === undefined ? undefined : said}
        />
    {/if}
</span>

{#snippet said()}
    <GlyphWords words={entry.words ?? ''} />
{/snippet}
