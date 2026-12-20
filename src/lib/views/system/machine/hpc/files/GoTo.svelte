<script lang="ts">
    // Layer 3, view partial of Cluster.svelte. The box "Go to folder" on the Files heading of a
    // cluster of Live HPC: Enter asks the cluster whether the typed folder can be read (one ssh
    // run, `probe`) and, when it can, hands the folder to the cluster, which opens it as a tree of
    // its own under Files; when it cannot, the remote's words are handed on (`onsaid`), said under
    // the heading, and nothing is opened. A press or a key in the box stays there, so it does not
    // fold the heading it stands on. The box is the tree row's own
    // (ui/tree/row/RowField.svelte), so it stands inside the heading's band.

    import RowField from '$lib/ui/tree/row/RowField.svelte';
    import { t } from '$lib/state/shared/words/text';

    let {
        probe,
        ongo,
        onsaid
    }: {
        /** Whether a folder of the cluster can be read: the empty string, or the remote's words. */
        probe: (folder: string) => Promise<string>;
        /** Open the folder under Files. */
        ongo: (folder: string) => void;
        /** Say why a folder was not opened, or nothing (the empty string). */
        onsaid: (words: string) => void;
    } = $props();

    let typed = $state('');
    let asking = $state(false);

    async function go(value: string): Promise<void> {
        const folder = value.trim();
        if (folder === '' || asking) return;
        asking = true;
        const refused = await probe(folder);
        asking = false;
        if (refused !== '') {
            onsaid(t('hpc.files_go_failed', folder, refused));
            return;
        }
        onsaid('');
        typed = '';
        ongo(folder);
    }

    /** A press or a key in the box stays in it, so the heading under it does not fold. */
    function kept(event: Event): void {
        event.stopPropagation();
    }
</script>

<span
    class="go"
    title={t('hpc.files_go_title')}
    role="presentation"
    onclick={kept}
    onkeydown={kept}
>
    <RowField
        value={typed}
        label={t('hpc.files_go_label')}
        placeholder={t('hpc.files_go_label')}
        oninput={(value: string) => (typed = value)}
        onenter={(value: string) => void go(value)}
    />
</span>

<style>
    /* The box on the heading's line, inside its band, as wide as a short path, in the
       interface face and the tree's size rather than the count slot's figures or the heading's
       capitals; narrower when the heading is short of room. */
    .go {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        width: 22ch;
        max-width: 100%;
        height: 100%;
        font-family: var(--font-ui);
        font-size: calc(var(--tree-font) * var(--text-scale, 1));
        text-transform: none;
        font-weight: normal;
    }
</style>
