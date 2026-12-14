<script lang="ts">
    // Layer 3, partial of DepositRepo.svelte. The Zenodo deposit of the chosen project, a folding
    // section of the deposit's tree after Worktrees: on its head For review, which sends an
    // anonymised copy of the deposit's last pushed commit with the author Anonymous and its files
    // open only through a share link, and Publish, which sends that commit's files and the real
    // authors, public; each behind the yes of the view's dialog, and each a press of the parent
    // (the deposit actions zenodoReview and zenodoPublish of POST /api/deposit). Publish's question
    // first asks the reproduction check run on the mirror now and adds its line
    // (state/system/deposit-words.ts `publishLine`). Under the head, in plain words: what Zenodo
    // holds of the project, its DOI as a link to the address the DOI resolves at, and the review
    // link as a link, each read from the snapshot's `code_availability` of the project; then why
    // both presses are off while this machine's settings hold no Zenodo token (the deposit GET's
    // `zenodo.ready`), and the sentence the last press answered.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import type { CodeAvailability } from '$lib/state/system/deposit.svelte';
    import { doiAddress, publishLine } from '$lib/state/system/deposit-words';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { ZENODO_ID, ZENODO_ROWS } from './deposit-rows';

    /** What a press answered: whether it went through, and its sentence. */
    type Pressed = { ok: boolean; output: string; error: string };

    type Props = {
        id: string;
        /**
         * The project's name, its short name, else its title (deposit-names.ts `depositName`),
         * which the questions name.
         */
        name: string;
        /** The project's `code_availability` as the snapshot holds it, or nothing. */
        code: CodeAvailability | undefined;
        /** Whether this machine's settings hold the Zenodo token. */
        ready: boolean;
        /** Whether a deposit request of the view is in flight, which disables both presses. */
        busy: boolean;
        nav: TreeNav;
        open: boolean;
        ontoggle: () => void;
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** Run one confirmed Zenodo action. */
        onpress: (action: 'zenodoReview' | 'zenodoPublish') => Promise<Pressed>;
    };

    let { id, name, code, ready, busy, nav, open, ontoggle, ask, onpress }: Props = $props();

    const {
        deposit: { reproduction },
        selectors: { configMap }
    } = useState();

    /** The sentence of the last press, shown under the section's rows. */
    let said = $state('');
    /** Set while Publish's reproduction check is asked, so a second press waits. */
    let checking = $state(false);

    const doi = $derived(code?.doi ?? '');
    const link = $derived(code?.reviewLink ?? '');
    const status = $derived(code?.zenodoStatus ?? '');

    /** The address the DOI resolves at, or the empty text when no DOI origin is set. */
    const resolvesAt = $derived(doiAddress(configMap(), doi));

    /** What Zenodo holds of the project, in plain words. */
    const stateWords = $derived.by((): string => {
        if (status === 'deposited') return t('deposits.zenodo_state_published');
        if (status === 'review-anon') return t('deposits.zenodo_state_review');
        return status === '' ? t('deposits.zenodo_state_none') : status;
    });

    function review(): void {
        ask(t('deposits.zenodo_review_confirm', name), t('deposits.zenodo_review_detail'), () => {
            void run('zenodoReview');
        });
    }

    /** Publish's question, with the line of the reproduction check run now. */
    async function publish(): Promise<void> {
        checking = true;
        const verdict = await reproduction(id);
        checking = false;
        const line = verdict.value === null ? verdict.error : publishLine(verdict.value);
        const detail = [t('deposits.zenodo_publish_detail'), line].filter((one) => one !== '');
        ask(t('deposits.zenodo_publish_confirm', name), detail.join('\n'), () => {
            void run('zenodoPublish');
        });
    }

    async function run(action: 'zenodoReview' | 'zenodoPublish'): Promise<void> {
        said = '';
        const answer = await onpress(action);
        said = answer.ok ? answer.output : answer.error;
    }

    function visit(address: string): void {
        window.open(address, '_blank', 'noopener,noreferrer');
    }
</script>

<TreeSection label={t('deposits.zenodo')} id={ZENODO_ID} {nav} {open} {ontoggle} showActions>
    {#snippet actions(reach: number)}
        <ToolButton
            label={t('deposits.zenodo_review')}
            title={ready ? t('deposits.zenodo_review_title') : t('deposits.zenodo_off')}
            compact
            tabindex={reach}
            disabled={busy || checking || !ready}
            onclick={review}
        />
        <ToolButton
            label={t('deposits.zenodo_publish')}
            title={ready ? t('deposits.zenodo_publish_title') : t('deposits.zenodo_off')}
            compact
            tabindex={reach}
            disabled={busy || checking || !ready}
            turning={checking}
            onclick={() => void publish()}
        />
    {/snippet}
    <li role="none" data-zenodo="state">
        <TreeItem label={stateWords} id={ZENODO_ROWS.state} {nav} level={2} depth={1} />
    </li>
    <li role="none" data-zenodo="doi">
        {#if doi === ''}
            <TreeItem
                label={t('deposits.zenodo_doi_none')}
                id={ZENODO_ROWS.doi}
                {nav}
                level={2}
                depth={1}
                tone="muted"
            />
        {:else}
            <TreeItem
                label={t('deposits.zenodo_doi', doi)}
                id={ZENODO_ROWS.doi}
                {nav}
                level={2}
                depth={1}
                title={resolvesAt === '' ? doi : resolvesAt}
                tone={resolvesAt === '' ? undefined : 'link'}
                onclick={resolvesAt === '' ? undefined : () => visit(resolvesAt)}
            />
        {/if}
    </li>
    <li role="none" data-zenodo="link">
        {#if link === ''}
            <TreeItem
                label={t('deposits.zenodo_link_none')}
                id={ZENODO_ROWS.link}
                {nav}
                level={2}
                depth={1}
                tone="muted"
            />
        {:else}
            <TreeItem
                label={t('deposits.zenodo_link')}
                id={ZENODO_ROWS.link}
                {nav}
                level={2}
                depth={1}
                title={link}
                tone="link"
                onclick={() => visit(link)}
            />
        {/if}
    </li>
    {#if !ready}
        <li role="none">
            <TreeItem label={t('deposits.zenodo_off')} level={2} depth={1} tone="muted" />
        </li>
    {/if}
    {#if said !== ''}
        <li role="none" data-zenodo-outcome>
            <TreeItem label={said} level={2} depth={1} title={said} />
        </li>
    {/if}
</TreeSection>
