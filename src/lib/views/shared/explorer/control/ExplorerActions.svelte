<script lang="ts">
    // Layer 3, shared view. The title actions of an explorer, as VS Code's Explorer draws them at
    // the right of its header: New File..., New Folder..., Refresh Explorer, Collapse Folders in
    // Explorer and the `...` menu. The menu holds the caller's own items first (the Files view's
    // workspace items), then the checked toggles of the tree's listing: Show Hidden Files, Show
    // Ignored Files where the tree's files can be ignored by git, and File Nesting. The Files
    // view's header (views/sources/files/header/WorkspaceHeader.svelte) and the Files section of a
    // cluster in Live HPC (views/system/machine/hpc/Cluster.svelte) draw these same actions.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import { t } from '$lib/state/shared/words/text';

    type Toggle = 'hidden' | 'ignored' | 'nesting';

    type Props = {
        /** The place of the actions in the focus order, the row's when they are on a tree row. */
        reach?: number;
        /** The listing toggles as they are; `ignored` left out draws no Show Ignored Files. */
        hidden: boolean;
        ignored?: boolean;
        nesting: boolean;
        onnewfile: () => void;
        onnewfolder: () => void;
        onrefresh: () => void;
        oncollapse: () => void;
        /** Flip one of the listing toggles. */
        onflip: (which: Toggle) => void;
        /** The caller's own menu items, drawn before the toggles, and what a pick of one does. */
        items?: MenuItem[];
        onpick?: (id: string) => void;
    };

    let {
        reach,
        hidden,
        ignored,
        nesting,
        onnewfile,
        onnewfolder,
        onrefresh,
        oncollapse,
        onflip,
        items = [],
        onpick
    }: Props = $props();

    /** The caller's items, then the toggles drawn checked while on, after a rule when both are. */
    const menu = $derived<MenuItem[]>([
        ...items,
        {
            id: 'hidden',
            label: t('files.menu_show_hidden'),
            active: hidden,
            rule: items.length > 0
        },
        ...(ignored === undefined
            ? []
            : [{ id: 'ignored', label: t('files.menu_show_ignored'), active: ignored }]),
        { id: 'nesting', label: t('files.menu_nesting'), active: nesting }
    ]);

    function picked(id: string): void {
        if (id === 'hidden' || id === 'ignored' || id === 'nesting') onflip(id);
        else onpick?.(id);
    }
</script>

<ToolButton
    label={t('files.header_new_file')}
    glyph="file_add"
    compact
    tabindex={reach}
    onclick={onnewfile}
/>
<ToolButton
    label={t('files.header_new_folder')}
    glyph="folder_add"
    compact
    tabindex={reach}
    onclick={onnewfolder}
/>
<ToolButton
    label={t('files.header_refresh')}
    glyph="refresh"
    compact
    tabindex={reach}
    onclick={onrefresh}
/>
<ToolButton
    label={t('files.header_collapse')}
    glyph="collapse_all"
    compact
    tabindex={reach}
    onclick={oncollapse}
/>
<Menu
    label={t('files.header_menu')}
    glyph="more"
    compact
    bare
    placement="down"
    align="right"
    tabindex={reach}
    items={menu}
    onpick={picked}
/>
