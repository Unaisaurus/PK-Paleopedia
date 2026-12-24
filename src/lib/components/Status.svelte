<!-- How far a calculated number can be trusted. -->
<script lang="ts">
	import type { Result } from '#lib/calculators/types.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Icon from './Icon.svelte';

	let { result }: { result: Result<unknown> } = $props();
	const i18n = getI18n();
</script>

<span class={result.status}>
	{#if result.status === 'confirmed'}<Icon name="check" size={15} />{/if}
	{i18n.label(`status.${result.status}`)}
</span>
{#if result.status === 'pending'}
	<p>{i18n.label(`pending.${result.reason}`)}</p>
{/if}

<style>
	span {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		width: fit-content;
		padding: 1px 9px 2px;
		border: 1.5px solid var(--mark);
		border-radius: 6px;
		font-size: 14px;
		font-weight: 600;
		white-space: nowrap;
	}
	.confirmed {
		background: var(--mark);
		color: var(--on-mark);
	}
	.pending {
		border: 1.5px dashed var(--ink-soft);
		color: var(--ink-soft);
	}
	p {
		color: var(--ink-soft);
		font-size: 15px;
		line-height: 1.4;
	}
</style>
