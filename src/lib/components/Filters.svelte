<!-- All filters of the browse page. Each option shows how many species choosing it would give. -->
<script lang="ts">
	import { facetNames, facets, findSpecies, type Facet } from '#lib/browse/browse.ts';
	import { browsing } from '#lib/browse/state.svelte.ts';
	import { ancestry, catalogue, shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { favorites } from '#lib/state/favorites.svelte.ts';
	import Icon from './Icon.svelte';

	const i18n = getI18n();
	const query = $derived(browsing.query);

	/** Every option that at least one species has, in the order of its dictionary file. */
	function options(facet: Facet) {
		const all = new Set(catalogue.flatMap(facets[facet]));
		const found = findSpecies(catalogue, query, {
			nameOf: (s) => i18n.speciesName(s),
			isFavorite: (id) => favorites.has(id),
			ignore: facet
		}).map(facets[facet]);

		const ids = Object.keys(shared[facet]).filter((id) => all.has(id));
		if (facet === 'clades') {
			// Puts every clade right below its parent.
			const place = (id: string) => ancestry(shared.clades, id).map((c) => String(ids.indexOf(c)).padStart(4, '0')).join('/');
			ids.splice(0, ids.length, ...ids.toSorted((a, b) => (place(a) < place(b) ? -1 : 1)));
		}
		return ids.map((id) => ({
			id,
			name: i18n.term(facet, id),
			depth: facet === 'clades' ? ancestry(shared.clades, id).length - 1 : 0,
			count: found.filter((values) => values.includes(id)).length,
			picked: query.picked[facet].includes(id)
		}));
	}
</script>

<div class="filters">
	<label class="favorites">
		<input type="checkbox" bind:checked={query.favoritesOnly} />
		<Icon name="heart" />
		{i18n.label('browse.favorites')}
	</label>

	{#each facetNames as facet (facet)}
		<fieldset>
			<legend>{i18n.label(`facet.${facet}`)}</legend>
			{#each options(facet) as { id, name, depth, count, picked } (id)}
				<label style:--depth={depth} class={{ empty: !count && !picked }}>
					<input type="checkbox" value={id} bind:group={query.picked[facet]} />
					<span>{name}</span>
					<span class="count">{i18n.number(count)}</span>
				</label>
			{/each}
		</fieldset>
	{/each}

	<fieldset>
		<legend>{i18n.label('facet.vivarium')}</legend>
		{#each ['any', 'only', 'none'] as const as option (option)}
			<label>
				<input type="radio" name="vivarium" value={option} bind:group={query.vivarium} />
				<span>{i18n.label(`vivarium.${option}`)}</span>
			</label>
		{/each}
	</fieldset>
</div>

<style>
	.filters {
		display: grid;
		gap: 22px;
	}
	legend {
		padding-bottom: 4px;
		font-size: 17px;
		font-weight: 750;
	}
	label {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 34px;
		padding-left: calc(var(--depth, 0) * 16px);
		overflow-wrap: anywhere;
		line-height: 1.25;
	}
	.count {
		margin-left: auto;
		color: var(--ink-soft);
		font-size: 15px;
		font-variant-numeric: tabular-nums;
	}
	.empty {
		color: var(--ink-soft);
	}
	input {
		flex: none;
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--ink);
	}
	.favorites {
		font-weight: 650;
	}
	.favorites:has(:checked) :global(svg) {
		color: var(--heart);
		fill: currentColor;
	}
	@media (pointer: coarse) {
		label {
			min-height: 44px;
		}
	}
</style>
