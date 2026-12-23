<script lang="ts">
    // Layer 3, shell. The one float a popped-out window of the desktop app draws, filling the
    // window under the window's title bar strip: the page behind that window is the server's page
    // with `?float=<id>` and shows this float and nothing else, with no rail and no status bar. The
    // strip (titlebar/TitleBar.svelte) carries the float's own title, the words of its active tab,
    // in its middle and no dock toggles, and its Back and Forward walk the history of this window
    // alone. The float's layout is drawn by WorkbenchView with the float's id as its page, as
    // FloatLayer draws it, so its splits, its strips, the menus, the keyboard and the drops work as
    // a page's do. A browser tab opened for the float draws no strip, as no page in a browser does,
    // and its float fills the tab. The float's window is closed when the float stops being one
    // placed in a window: it was returned to a page, made a page, docked, freed (as it is when the
    // reader closes the app's window) or closed elsewhere. In the app the host closes it; a browser
    // tab opened for the float closes itself. Either goes once the saves of this window are
    // answered, since a press in the window is often the change that ends it, and a save still on
    // its way would go with it. A window whose save the server refuses stays: its arrangement goes
    // back to the one the server holds, in which the float is placed in this window.

    import { useState } from '$lib/state/client/use';
    import TitleBar from '$lib/shell/titlebar/TitleBar.svelte';
    import PageLeaf from '../leaf/PageLeaf.svelte';
    import WorkbenchView from '../leaf/WorkbenchView.svelte';
    import { activeLabel } from '../workbench-title';

    type Props = {
        /** The id of the float this window draws. */
        id: string;
        /** Open the palette with a prefill, as a pane's strip menu opens it. */
        onpalette?: (prefill: string) => void;
    };

    let { id, onpalette = () => undefined }: Props = $props();

    const client = useState();
    const {
        layout: { activeInstance, floats, saved }
    } = client;

    const float = $derived(floats().find((one) => one.id === id));

    /** The window's title: the words of the float's active tab. */
    const title = $derived(activeLabel(client.registry, activeInstance(id)));

    $effect(() => {
        if (float?.place.kind === 'window') return;
        let back = false;
        void saved().then((kept) => {
            // The answer may come ahead of the effect's own run on the float that is back.
            if (back || !kept || float?.place.kind === 'window') return;
            if (client.desktop === undefined) window.close();
            else client.desktop.bridge.closeSelf();
        });
        return () => {
            back = true;
        };
    });
</script>

{#snippet leafOf(nested: string, path: number[], of: string)}
    <PageLeaf {nested} {path} host={of} {onpalette} />
{/snippet}

{#if float !== undefined}
    <div class="window" data-float-window={id}>
        {#if client.desktop !== undefined}
            <TitleBar {title} {onpalette} />
        {/if}
        <WorkbenchView host={id} leaf={leafOf} {onpalette} />
    </div>
{/if}

<style>
    .window {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100vh;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        background: var(--panel);
    }
</style>
