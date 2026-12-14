<script lang="ts">
    // Layer 3, primitive. The icon a row of a tree draws before its name: the icon of a file or a
    // folder (an app's icon theme decides a folder's), a glyph with or without a colour of its own,
    // a picture, a file of an app, or with `empty` an empty box for the icon of a new file whose
    // name is not typed yet. A row that names none of them draws nothing here.
    //
    // Every icon sits in one box, the row's `--row-icon` (../TreeItem.svelte): the glyph's box,
    // 16 px times the text scale, and three characters of the row's own font under a terminal
    // palette, where a glyph is drawn as its text stand-in. The box is an element of its own in the
    // row's font, so its three characters are the glyph's, and each drawing is centred in it. A
    // file's icon is drawn without the 2 px it keeps after itself on other surfaces
    // (`--file-icon-gap`), and nothing follows the box, so the row's 4 px line gap is the one space
    // between any icon and its name, and at one depth every row's name starts at one x. Under a
    // terminal palette the box moves left by `--row-icon-inset` (RowLine.svelte), which only a leaf
    // in its tree's arrow column carries.

    import FileIcon from '../../display/FileIcon.svelte';
    import Glyph from '../../display/Glyph.svelte';
    import { themedFolder } from '../../display/icon-theme/held.svelte.ts';

    type Props = {
        /** The name of a file, drawn with its icon. */
        file?: string;
        /** The name of a folder, drawn with the icon an app's icon theme gives it. */
        folder?: string;
        /** Whether the row is open, which picks the open or the closed folder. */
        expanded?: boolean;
        /** A glyph of glyphs.yml. */
        glyph?: string;
        /** Custom properties for the glyph, a tone of its own. */
        glyphStyle?: string;
        /** The address of an image, drawn in the box of a glyph. */
        picture?: string;
        /** Draw the box empty when nothing above names an icon. */
        empty?: boolean;
    };

    let { file, folder, expanded, glyph, glyphStyle, picture, empty = false }: Props = $props();

    /** Whether an app's icon theme gives the folder an icon. */
    const themed = $derived(
        folder !== undefined && themedFolder(folder, expanded === true) !== null
    );
    /** Whether the box draws the glyph, the one drawing `glyphStyle` is set on. */
    const glyphed = $derived(file === undefined && !themed && glyph !== undefined);
    /** Whether the row draws the box: an icon is named, or the box is asked for empty. */
    const boxed = $derived(
        file !== undefined || themed || glyph !== undefined || picture !== undefined || empty
    );
</script>

{#if boxed}
    <span class="icon" style={glyphed ? glyphStyle : undefined}>
        {#if file !== undefined}
            <FileIcon name={file} />
        {:else if folder !== undefined && themed}
            <FileIcon name={folder} folder={expanded === true ? 'open' : 'closed'} />
        {:else if glyph !== undefined}
            <Glyph name={glyph} />
        {:else if picture !== undefined}
            <img class="picture" src={picture} alt="" />
        {/if}
    </span>
{/if}

<style>
    /* The one box of every icon, its drawing centred in it; a file's icon keeps no space after
       itself here. */
    .icon {
        --file-icon-gap: 0px;
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: var(--row-icon);
        margin-left: var(--row-icon-inset, 0px);
    }

    /* A picture is drawn at the glyph's size. */
    .picture {
        flex: none;
        width: calc(var(--icon-box) * var(--text-scale, 1));
        height: calc(var(--icon-box) * var(--text-scale, 1));
        object-fit: contain;
    }
</style>
