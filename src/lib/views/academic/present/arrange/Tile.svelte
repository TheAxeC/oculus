<script lang="ts">
    // Layer 3, Present partial. One tile of the Overview: a slide drawn small in its frame and
    // measured (screen/Framed.svelte, at the size of the tile) with its place and its title under
    // it, or, for a deck that draws no slide, a title tile naming the deck. The tile carries the
    // hue of the project the slide belongs to on its left edge, the hairline of the slide in force,
    // the shell's card cursor through its card, the slide's finding as a line under the caption
    // once its slide has been laid out and while the Present store holds the slide as taller than
    // its frame, gone once the finding is muted, and the menu of the slide and of its arranging
    // acts on a right-click. The line is the line every finding beside its view's rows is drawn as
    // (views/shared/card/record/findings/FindingLine.svelte), in the size and the muted colour of
    // the caption's place above it: the warning glyph, the message cut to the tile's width and
    // whole on hover, the slide's file as a link, and the mute control, which the tile keeps drawn
    // as it keeps its title. The finding is found among the page's findings by its signature,
    // never by its words. A press on the line's message shows the slide as a press anywhere on the
    // tile does; a press on its file opens the file, and on its mute control mutes the finding.
    //
    // The tile's shape, place, title, menu and drag are drawn at once. Its slide is mounted at the
    // tile's turn on the Overview's queue (screen/layout/layout-turns.ts), flushed inside that turn
    // so its cost counts against the queue's budget, and every layout of the slide waits on that
    // queue too, so a deck of many tiles leaves the page answering while they arrive. Until then
    // the shot holds the slide's shape, empty. A tile's turn does not depend on its being on
    // screen, so every slide is drawn and measured once the queue has emptied. The shot is
    // contained, so the forced layouts of one slide do not lay out the rest of the page.
    //
    // The drawn slide is inert: nothing inside it takes a press or the focus, so a press anywhere
    // on the tile is the tile's press, which shows the slide, and the keyboard presses the card's
    // title, which is what the card cursor's Enter presses too. A title tile's title is a menu
    // button holding the tile's arranging acts, the keyboard's way to them, which Enter under the
    // card cursor opens. The drag a tile takes part in is the Overview's (arrange.svelte.ts); the
    // tile is its source and its target.

    import { flushSync } from 'svelte';
    import Card from '$lib/ui/frame/card/Card.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import Framed from '../screen/Framed.svelte';
    import FindingLine from '$lib/views/shared/card/record/findings/FindingLine.svelte';
    import { layoutTurns } from '../screen/layout/layout-turns';
    import { t } from '$lib/state/shared/words/text';
    import { SLIDE_SHAPE, slideTone, type DeckSlide } from '$lib/state/life/present';
    import type { TileView } from '$lib/state/life/arrange';
    import { useState } from '$lib/state/client/use';

    type Props = {
        /** The slide the tile draws, or null for a title tile. */
        row: DeckSlide | null;
        view: TileView;
        /** A title tile's card id, which the card cursor names, and the deck's title it shows. */
        id?: string;
        title?: string;
        items: MenuItem[];
        /** A pick of the tile's menu. */
        onmenu: (id: string) => void;
        /** Whether the tile can be dragged, and the drag's handlers. */
        draggable: boolean;
        ondragstart?: (event: DragEvent) => void;
        ondragover?: (event: DragEvent) => void;
        ondrop?: (event: DragEvent) => void;
        ondragend?: (event: DragEvent) => void;
    };

    let {
        row,
        view,
        id = '',
        title = '',
        items,
        onmenu,
        draggable,
        ondragstart,
        ondragover,
        ondrop,
        ondragend
    }: Props = $props();

    /**
     * A slide tile is the slide's card: its key, its title (the key for none), its place in the
     * deck and its press. A title tile names the deck and says it draws no slide, with no press.
     */
    const card = $derived(row?.key ?? id);
    const words = $derived(row === null ? title : row.title === '' ? row.key : row.title);
    const place = $derived(row === null ? t('present.arrange_no_slide') : view.placeOf(row));
    const current = $derived(row !== null && row.key === view.current);
    const onpress = $derived(row === null ? undefined : () => view.onpick(row.key));

    const tone = $derived(row === null ? undefined : slideTone(row));

    const {
        findings,
        present: { tallMark }
    } = useState();

    const turns = layoutTurns();

    /** Whether the slide is mounted, which waits for the tile's turn on the Overview's queue. */
    let mounted = $state(false);
    /** Whether the slide has been laid out once, before which the tile carries no mark. */
    let laid = $state(false);

    /** Whether the tile draws a slide, read apart from `row` so a new row asks for no new turn. */
    const drawsSlide = $derived(row !== null);

    $effect(() => {
        if (!drawsSlide) return;
        const mount = (): void => {
            flushSync(() => {
                mounted = true;
            });
        };
        turns.ask(mount);
        return () => turns.drop(mount);
    });

    /** The slide's mark, found apart from its reading so that the reading tracks it. */
    const mark = $derived(row === null ? null : tallMark(view.deck, row.key));
    /** The message of the slide's finding, empty while the slide fits and before it is laid out. */
    const message = $derived(mark === null || !laid ? '' : mark.message);
    /**
     * The row of the page's findings that is the slide's finding, found by the signature of the
     * finding written for the slide's place; null while the list holds none, as for a slide whose
     * source file's root the page does not know.
     */
    const found = $derived.by(() => {
        const finding = mark === null || message === '' ? null : mark.finding;
        if (finding === null) return null;
        const signature = findings.signatureOf(finding);
        return findings.rows().find((one) => one.signature === signature) ?? null;
    });
    /** The line the tile draws: the message, the empty string once the finding is muted. */
    const tall = $derived(found?.muted === true ? '' : message);

    /** The row's hue as a custom property, so the edge below names a token and not a colour. */
    const toneStyle = $derived(tone === undefined ? undefined : `--tone: var(--c-${tone})`);

    /** A press on the tile shows its slide; the card's title button presses it itself. */
    function pressed(event: MouseEvent): void {
        if (onpress === undefined) return;
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('button') != null) return;
        onpress();
    }
</script>

<ContextMenu label={t('present.menu_label')} {items} own onpick={onmenu}>
    <!-- The press on the tile repeats its title's, which the keyboard reaches; the drawn slide is
         inert, so a press inside it lands here. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div
        class="tile"
        class:toned={tone !== undefined}
        class:current
        class:pressable={onpress !== undefined}
        style={toneStyle}
        data-tile={card}
        {draggable}
        {ondragstart}
        {ondragover}
        {ondrop}
        {ondragend}
        onclick={pressed}
    >
        {#if row !== null}
            <div class="shot" inert style:aspect-ratio="{SLIDE_SHAPE.width} / {SLIDE_SHAPE.height}">
                {#if mounted}
                    <Framed
                        {row}
                        deck={view.deck}
                        facts={view.facts}
                        {turns}
                        onlaid={() => (laid = true)}
                    />
                {/if}
            </div>
        {/if}
        <Card
            id={card}
            cursor={card === view.cursor}
            title={words}
            heading={row === null ? titleMenu : undefined}
            level={4}
            ontitle={onpress}
        >
            {#snippet meta()}
                <span class="at">{place}</span>
            {/snippet}
        </Card>
        {#if tall !== ''}
            <div class="finding">
                <FindingLine
                    row={found ?? { id: '', message: tall, place: '', file: '', opens: null }}
                    quiet
                />
            </div>
        {/if}
    </div>
</ContextMenu>

<!-- A title tile's title opens the tile's menu, so its acts are reached from the keyboard. -->
{#snippet titleMenu()}
    <Menu label={words} {items} placement="down" onpick={(id: string) => onmenu(id)} />
{/snippet}

<style>
    /* The theme hue rides the left edge of the tile, as it does on the slide itself. */
    .tile {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        border-left: 4px solid var(--line);
        border-radius: var(--radius-sm);
    }

    .tile.toned {
        border-left-color: var(--tone);
    }

    .tile.pressable {
        cursor: pointer;
    }

    /* The slide in force is told from the rest by its own hairline, apart from the shell's
       cursor. */
    .tile.current {
        outline: 1px solid var(--accent);
        outline-offset: 1px;
    }

    /* The shot keeps the slide's shape, set on the element, and is contained, so a layout inside
       its slide does not lay out the rest of the page. */
    .shot {
        min-width: 0;
        contain: strict;
    }

    .at {
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-num);
        font-size: var(--fs-sm);
    }

    /* The finding's line in the size and the muted colour of the caption's place above it. */
    .finding {
        min-width: 0;
        font-size: var(--fs-sm);
    }
</style>
