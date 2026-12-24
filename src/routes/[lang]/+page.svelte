<script lang="ts">
	import { emptyQuery, facetNames, findSpecies, sorts, sortSpecies } from '#lib/browse/browse.ts';
	import { browsing } from '#lib/browse/state.svelte.ts';
	import Filters from '#lib/components/Filters.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import SpeciesCard from '#lib/components/SpeciesCard.svelte';
	import Strata from '#lib/components/Strata.svelte';
	import { catalogue, type Summary } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { favorites } from '#lib/state/favorites.svelte.ts';

	const i18n = getI18n();
	const query = $derived(browsing.query);
	const nameOf = (species: Summary) => i18n.speciesName(species);

	const results = $derived(
		sortSpecies(findSpecies(catalogue, query, { nameOf, isFavorite: (id) => favorites.has(id) }), browsing.sort, (a, b) =>
			i18n.compare(nameOf(a), nameOf(b))
		)
	);

	/** Everything being filtered by, each with a way to undo it. */
	const chips = $derived([
		...(query.favoritesOnly
			? [{ id: 'favorites', name: i18n.label('browse.favorites'), remove: () => (query.favoritesOnly = false) }]
			: []),
		...facetNames.flatMap((facet) =>
			query.picked[facet].map((id) => ({
				id: `${facet}.${id}`,
				name: i18n.term(facet, id),
				remove: () => (query.picked[facet] = query.picked[facet].filter((other) => other !== id))
			}))
		),
		...(query.vivarium === 'any'
			? []
			: [{ id: 'vivarium', name: i18n.label(`vivarium.${query.vivarium}`), remove: () => (query.vivarium = 'any') }])
	]);

	let filtersOpen = $state(false);
</script>

<svelte:head>
	<title>{i18n.label('browse.title')} · {i18n.label('site.tagline')}</title>
	<meta name="description" content={i18n.label('browse.intro')} />
</svelte:head>

<main id="content">
	<div class="intro">
		<div class="wrap">
			<h1>{i18n.label('browse.title')}</h1>
			<p>{i18n.label('browse.intro')}</p>
		</div>
		<Strata />
	</div>

	<div class="wrap layout">
		<aside class={{ open: filtersOpen }} id="filters"><Filters /></aside>

		<section aria-label={i18n.label('browse.title')}>
			<div class="tools">
				<label class="search">
					<span class="hidden-label">{i18n.label('browse.search')}</span>
					<Icon name="search" />
					<input type="search" placeholder={i18n.label('browse.search')} bind:value={query.search} autocomplete="off" />
				</label>
				<button
					type="button"
					class="button toggle"
					aria-expanded={filtersOpen}
					aria-controls="filters"
					onclick={() => (filtersOpen = !filtersOpen)}
				>
					<Icon name="filter" />{i18n.label('browse.filters')}{#if chips.length}<b>{chips.length}</b>{/if}
				</button>
				<label class="sort">
					<span>{i18n.label('browse.sort')}</span>
					<select bind:value={browsing.sort}>
						{#each Object.keys(sorts) as sort (sort)}
							<option value={sort}>{i18n.label(`sort.${sort}`)}</option>
						{/each}
					</select>
				</label>
			</div>

			<div class="summary">
				<p aria-live="polite">{i18n.count('browse.results', results.length)}</p>
				{#each chips as { id, name, remove } (id)}
					<button type="button" class="chip" aria-label={i18n.label('browse.remove', { name })} onclick={remove}>
						{name}<Icon name="close" size={14} />
					</button>
				{/each}
				{#if chips.length > 1}
					<button type="button" class="clear" onclick={() => (browsing.query = { ...emptyQuery(), search: query.search })}>
						{i18n.label('browse.clear')}
					</button>
				{/if}
			</div>

			{#if results.length}
				<ul class="cabinet">
					{#each results as species (species.id)}
						<li><SpeciesCard {species} /></li>
					{/each}
				</ul>
			{:else}
				<p class="nothing">
					{i18n.label(query.favoritesOnly && chips.length === 1 && !query.search ? 'browse.no-favorites' : 'browse.none')}
				</p>
			{/if}
		</section>
	</div>
</main>

<style>
	.intro .wrap {
		padding-block: clamp(20px, 4vw, 52px) clamp(18px, 2.6vw, 34px);
	}
	h1 {
		font-size: clamp(50px, 9vw, 112px);
		font-weight: 800;
		line-height: 0.95;
	}
	.intro p {
		max-width: 46ch;
		margin-top: 14px;
		font-size: clamp(18px, 1.7vw, 21px);
		line-height: 1.4;
	}
	.layout {
		display: grid;
		grid-template-columns: 256px minmax(0, 1fr);
		gap: 48px;
		margin-top: clamp(28px, 4vw, 48px);
	}
	.tools {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 20px;
	}
	.search {
		position: relative;
		flex: 1 1 260px;
	}
	.search :global(svg) {
		position: absolute;
		top: 14px;
		left: 14px;
	}
	.search input,
	select {
		width: 100%;
		height: 48px;
		border: 1.5px solid var(--ink);
		border-radius: 8px;
		background: var(--paper);
	}
	.search input {
		padding: 0 14px 0 44px;
	}
	.search input::placeholder {
		color: var(--ink-soft);
		opacity: 1;
	}
	.sort {
		display: flex;
		align-items: center;
		gap: 10px;
		white-space: nowrap;
	}
	select {
		padding: 0 10px;
	}
	.toggle {
		display: none;
	}
	.summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		min-height: 60px;
		padding-block: 10px;
	}
	.summary p {
		margin-right: 8px;
		font-weight: 650;
	}
	.chip,
	.clear {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 36px;
		padding: 2px 12px;
		border: 0;
		border-radius: 8px;
		background: var(--wash);
		font-size: 16px;
	}
	.clear {
		background: none;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.cabinet {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));
		border: solid var(--ink);
		border-width: 1.5px 0 0 1.5px;
	}
	li {
		display: grid;
		min-width: 0;
	}
	.nothing {
		padding: 48px 24px;
		border: 1.5px dashed var(--line);
		font-size: 19px;
		text-align: center;
	}
	@media (max-width: 960px) {
		.layout {
			display: flex;
			flex-direction: column;
			gap: 0;
		}
		.toggle {
			display: inline-flex;
			height: 48px;
		}
		.toggle b {
			display: grid;
			place-items: center;
			min-width: 24px;
			height: 24px;
			border-radius: 12px;
			background: var(--ink);
			color: var(--paper);
			font-size: 14px;
		}
		/* The panel opens between the tools and the results. */
		section {
			display: contents;
		}
		aside {
			display: none;
			order: 1;
		}
		aside.open {
			display: block;
			margin-top: 16px;
			padding: 20px;
			border: 1.5px solid var(--ink);
			border-radius: 10px;
		}
		aside :global(.filters) {
			grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
		}
		.summary {
			order: 2;
		}
		.cabinet,
		.nothing {
			order: 3;
		}
	}
	@media (max-width: 640px) {
		.sort {
			flex: 1 1 140px;
		}
		.sort span {
			position: absolute;
			clip-path: inset(50%);
		}
		.cabinet {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
