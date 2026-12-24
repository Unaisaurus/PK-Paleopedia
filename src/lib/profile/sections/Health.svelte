<script lang="ts">
	import AilmentCard from '#lib/components/AilmentCard.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import { shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	let card: AilmentCard;

	const inCategory = (ids: string[], category: string) => ids.filter((id) => shared.ailments[id]!.category === category);
	const diseases = $derived(
		Object.keys(shared['ailment-categories'])
			.map((id) => ({ id, ailments: inCategory(species.diseases ?? [], id) }))
			.filter((category) => category.ailments.length)
	);
	/** Every animal outside a Vivarium can get any of the injuries. */
	const injuries = $derived(species.vivarium ? [] : inCategory(Object.keys(shared.ailments), 'injury'));
</script>

{#snippet names(ids: string[])}
	<ul>
		{#each ids as id (id)}
			<li><button type="button" onclick={() => card.show(id)}>{i18n.term('ailments', id)}</button></li>
		{/each}
	</ul>
{/snippet}

<div>
	<details class="list">
		<summary>
			{i18n.label('health.diseases')}
			{#if species.diseases}<span class="count">{i18n.number(species.diseases.length)}</span>{/if}
		</summary>
		{#if species.diseases}
			<div class="categories">
				{#each diseases as category (category.id)}
					<div>
						<h3>{i18n.term('ailment-categories', category.id)}</h3>
						{@render names(category.ailments)}
					</div>
				{/each}
			</div>
		{:else}
			<div><Pending /></div>
		{/if}
	</details>
	{#if injuries.length}
		<details class="list">
			<summary>
				{i18n.label('health.injuries')} <span class="count">{i18n.number(injuries.length)}</span>
			</summary>
			{@render names(injuries)}
		</details>
	{/if}
</div>
<AilmentCard bind:this={card} />

<style>
	.categories {
		display: grid;
		gap: 24px;
	}
	h3 {
		margin-bottom: 10px;
		font-size: 17px;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	button {
		min-height: 44px;
		padding: 6px 14px;
		border: 1.5px solid var(--line);
		border-radius: 8px;
		background: var(--paper);
		text-decoration: underline;
		text-decoration-color: var(--ink-soft);
		text-underline-offset: 4px;
	}
	@media (hover: hover) {
		button:hover {
			border-color: var(--mark);
			background: var(--tint);
		}
	}
</style>
