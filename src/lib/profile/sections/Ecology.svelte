<script lang="ts">
	import Pending from '#lib/components/Pending.svelte';
	import Tip from '#lib/components/Tip.svelte';
	import { shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	const traits = $derived(species.ecology?.traits ?? []);
	/** Categories come from the dictionary, so new ones appear here by themselves. */
	const categories = $derived(
		Object.keys(shared['trait-categories'])
			.map((id) => ({ id, traits: traits.filter((trait) => shared.traits[trait]!.category === id) }))
			.filter((category) => category.traits.length)
	);
	let explained = $state(false);
</script>

{#if species.ecology}
	<div class="stack">
		{#if species.ecology.tags}
			<ul class="tags">
				{#each species.ecology.tags as tag (tag)}<li>{i18n.term('ecology-tags', tag)}</li>{/each}
			</ul>
		{/if}
		{#if categories.length}
			<div class="stack">
				{#each categories as category (category.id)}
					<div class="block">
						<h3>{i18n.term('trait-categories', category.id)}</h3>
						{#if explained}
							<dl>
								{#each category.traits as trait (trait)}
									<div>
										<dt>{i18n.term('traits', trait)}</dt>
										<dd>{i18n.description('traits', trait) ?? i18n.label('site.pending')}</dd>
									</div>
								{/each}
							</dl>
						{:else}
							<ul class="traits">
								{#each category.traits as trait (trait)}
									<li>
										<Tip class="trait" text={i18n.description('traits', trait) ?? i18n.label('site.pending')}>
											{i18n.term('traits', trait)}
										</Tip>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				{/each}
				<button type="button" class="button" aria-pressed={explained} onclick={() => (explained = !explained)}>
					{i18n.label(explained ? 'ecology.hide-all' : 'ecology.show-all')}
				</button>
			</div>
		{/if}
	</div>
{:else}
	<Pending />
{/if}

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.tags li {
		padding: 8px 18px 9px;
		border-radius: 8px;
		background: var(--field);
		color: var(--field-ink);
		font-size: 20px;
		font-weight: 700;
	}
	.traits :global(.trait) {
		min-height: 44px;
		padding: 8px 14px;
		border: 1.5px solid var(--mark);
		border-radius: 8px;
		font-weight: 600;
		text-decoration: underline dotted 1.5px;
		text-underline-offset: 5px;
	}
	@media (hover: hover) {
		.traits :global(.trait:hover) {
			background: var(--tint);
		}
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 16px 56px;
	}
	dt {
		font-weight: 650;
	}
	.button {
		justify-self: start;
	}
</style>
