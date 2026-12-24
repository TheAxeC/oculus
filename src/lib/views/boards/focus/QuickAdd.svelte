<script lang="ts">
    // Layer 3, view partial of views/boards/focus/Focus.svelte. The form of Quick add: a follow-up
    // note, a subtask or a deadline on a project or an entry of a collection, without opening it
    // first.
    //
    // The filter line's Quick add button names the kind (FocusBar.svelte), and the board draws this
    // at the top of its page, right under the bar: the kind and record dropdowns with the add form
    // under them (views/shared/forms/dated/RecordPick.svelte), which writes through
    // state/client/writes.svelte.ts like every other write on this board and says the answer on the
    // board's outcome line. A pick of another kind changes the open form to it. The form is inline
    // rather than a dialog, so the board stays in reach while it is filled in, and it is brought
    // into view as it opens, since the button is pressed from any place of the page.
    //
    // Cancel, a write that changed a file and Escape close it. Escape acts only while the form is
    // on screen: a pane keeps the view of a tab it hides mounted, and a key pressed in another tab
    // is not one this form was asked to answer. An Escape another control has answered (an open
    // list of the bar, the people search of the form) is that control's alone.
    //
    // Over a wallpaper it is read off a `Surface`.

    import Surface from '$lib/ui/frame/Surface.svelte';
    import RecordPick from '$lib/views/shared/forms/dated/RecordPick.svelte';
    import type { DatedKind } from '$lib/views/shared/card/record/record-menu';
    import type { Project } from '$lib/state/boards/focus';

    type Props = {
        /** What the form adds. */
        kind: DatedKind;
        /** The live projects, for the project dropdown. */
        projects: Project[];
        /** What the write answered, for the one outcome line the board holds. */
        onsaid: (said: string) => void;
        /** Close the form. */
        onclose: () => void;
    };

    let { kind, projects, onsaid, onclose }: Props = $props();

    let form = $state<HTMLElement | null>(null);

    function keyed(event: KeyboardEvent): void {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        if (form?.checkVisibility() === true) onclose();
    }

    /** Bring the form into view for the kind picked, so a pick of another kind does it as well. */
    function shown(_kind: DatedKind): void {
        form?.scrollIntoView({ block: 'start' });
    }

    $effect(() => shown(kind));
</script>

<svelte:window onkeydown={keyed} />

<Surface>
    <section bind:this={form}>
        <RecordPick {kind} {projects} {onsaid} {onclose} />
    </section>
</Surface>

<style>
    /* Brought into view it stands under the page's top padding, as the first section does. */
    section {
        scroll-margin-top: var(--pane-pad-top);
    }
</style>
