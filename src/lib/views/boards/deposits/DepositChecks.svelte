<script lang="ts">
    // Layer 3, partial of views/boards/deposits/Deposits.svelte. What the deposit check and the
    // reproduction check last found for the chosen deposit, as the `deposits` channel carries it
    // (state/system/deposit.svelte.ts `checked`): when the comparison ran and when the mirror was
    // last fetched, whether the deposit holds what the code folder would ship, with every path it
    // differs in otherwise, and whether the reproduction ran the deposit as it stands, with the
    // commits and the paths between. A check with no verdict says why, with the error it kept (what
    // git said, or the read of the code folder that failed). A project the checks do not cover (a
    // deposit status without `shipped`, no mirror, a tier `research_audit.skip_tiers` names, a hub
    // whose `audit.deposit_freshness` is false) has no result and draws nothing here. The
    // reproduction is drawn only while the manifest's `reproduced.commit` is the value the check
    // read. The view's Check Deposits runs the checks again, and so does its Fetch for the project.

    import type {
        CheckedPath,
        DepositCheck,
        ReproductionFreshness,
        Unchecked
    } from '$lib/state/system/deposit.svelte';
    import { stamp } from '$lib/state/shared/words/format';
    import { plural, t } from '$lib/state/shared/words/text';

    /** The sentence of the reason a check gave no verdict. */
    function uncheckedWords(one: Unchecked): string {
        switch (one.reason) {
            case 'never_fetched':
                return t('deposits.unchecked_never_fetched');
            case 'fetch_failed':
                return t('deposits.unchecked_fetch_failed');
            case 'mirror_busy':
                return t('deposits.unchecked_mirror_busy');
            case 'no_code':
                return t('deposits.unchecked_no_code');
            case 'compare_failed':
                return t('deposits.unchecked_compare_failed');
        }
    }

    type Props = {
        /** What the checks last found for the project, or undefined for none. */
        check: DepositCheck | undefined;
        /** The manifest's `reproduced.commit` as the snapshot holds it, the empty text for none. */
        commit: string;
    };

    let { check, commit }: Props = $props();

    /** The reproduction verdict to draw, none once the manifest names another commit. */
    const run = $derived(check?.commit === commit ? check.reproduction : undefined);
    /** The paths the deposit differs in from what the code folder would ship. */
    const behind = $derived(check?.deposit.state === 'behind' ? check.deposit.paths : []);

    /** The first seven characters of a commit, as a reader reads a hash. */
    function short(hash: string): string {
        return hash.slice(0, 7);
    }

    /** The sentence of a reproduction verdict. */
    function runWords(one: Exclude<ReproductionFreshness, Unchecked>): string {
        switch (one.state) {
            case 'current':
                return t('deposits.repro_current', short(one.commit));
            case 'no_commit':
                return t('deposits.repro_no_commit');
            case 'not_a_hash':
                return t('deposits.repro_not_a_hash', one.value);
            case 'ambiguous':
                return t('deposits.repro_ambiguous', one.value);
            case 'not_held':
                return t('deposits.repro_not_held', short(one.commit));
            case 'older':
                return plural('deposits.repro_older', one.count, one.count, short(one.commit));
        }
    }
</script>

{#snippet paths(list: readonly CheckedPath[])}
    {#each list as one (one.path)}
        <div class="fl">
            <span class="lt">{one.letter}</span>
            <span class="pa">{one.path}</span>
        </div>
    {/each}
{/snippet}

{#snippet unchecked(one: Unchecked)}
    <p class="warn">{uncheckedWords(one)}</p>
    {#if one.error !== undefined && one.error !== ''}
        <p class="err">{one.error}</p>
    {/if}
{/snippet}

{#if check !== undefined}
    <div class="grp">
        <div class="grp-h">
            <span>{t('deposits.checks')}</span>
            <span>
                {check.fetched === undefined
                    ? t('deposits.checks_at_unfetched', stamp(check.at))
                    : t('deposits.checks_at', stamp(check.at), stamp(check.fetched))}
            </span>
        </div>
        {#if check.deposit.state === 'unchecked'}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render unchecked(check.deposit)}
        {:else if check.deposit.state === 'current'}
            <p class="ok">{t('deposits.deposit_current')}</p>
        {:else}
            <p class="warn">{plural('deposits.deposit_behind', behind.length, behind.length)}</p>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render paths(behind)}
        {/if}
    </div>
{/if}
{#if run !== undefined}
    <div class="grp">
        <div class="grp-h">
            <span>{t('deposits.repro')}</span>
        </div>
        {#if run.state === 'unchecked'}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render unchecked(run)}
        {:else}
            <p class={run.state === 'current' ? 'ok' : 'warn'}>{runWords(run)}</p>
            {#if run.state === 'older'}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render paths(run.paths)}
            {/if}
        {/if}
    </div>
{/if}

<style>
    .grp {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        padding: 6px 8px;
    }

    .grp-h {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        color: var(--muted-txt);
        font-size: var(--fs-xs);
        margin-bottom: 4px;
    }

    /* A path that differs is one line of the tree's row height, its letter before it. */
    .fl {
        display: flex;
        gap: 8px;
        align-items: center;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        font-size: var(--fs-md);
    }

    .lt {
        color: var(--muted-txt);
        font-family: var(--font-mono);
    }

    .pa {
        font-family: var(--font-mono);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .ok {
        color: var(--ink-txt);
        font-size: var(--fs-md);
        margin: 0;
    }

    .warn {
        color: var(--c-amber-txt);
        font-size: var(--fs-md);
        margin: 0;
    }

    .err {
        color: var(--muted-txt);
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
        margin: 0;
    }
</style>
