<script lang="ts">
	import Facts from '#lib/components/Facts.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import { ancestry, shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();

	const biography = $derived(species.biography && i18n.text(`species.${species.id}.biography`, species.biography));
	const clades = $derived(ancestry(shared.clades, species.clade ?? species.gameClade));
</script>

<div class="columns">
	<div class="prose">
		{#if biography}
			{#each biography.trim().split(/\n\s*\n/) as paragraph}<p>{paragraph}</p>{/each}
		{:else}
			<p><Pending /> {i18n.label('profile.no-biography')}</p>
		{/if}
	</div>
	<div>
		<Facts
			facts={[
				['scientific-name', species.scientificName],
				['era', i18n.terms('eras', species.eras)],
				['region', i18n.terms('regions', species.regions)],
				['formation', i18n.terms('formations', species.formations)]
			]}
		/>
		<div class="clade">
			<h3>{i18n.label('field.clade')}</h3>
			{#if clades.length}
				<ol>
					{#each clades as id, depth (id)}
						<li style:--depth={depth}>{i18n.term('clades', id)}</li>
					{/each}
				</ol>
			{:else}
				<Pending />
			{/if}
		</div>
		{#if species.checkedIn}
			<p class="version">{i18n.label('field.checked-in')}: {species.checkedIn}</p>
		{/if}
	</div>
</div>

<style>
	.clade {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 7px 0;
	}
	h3 {
		color: var(--ink-soft);
		font-size: inherit;
		font-weight: 400;
		line-height: inherit;
	}
	li {
		position: relative;
		padding-left: calc(var(--depth) * 22px);
		font-weight: 650;
	}
	/* The branch from the clade above. */
	li:not(:first-child)::before {
		content: '';
		position: absolute;
		top: -2px;
		left: calc(var(--depth) * 22px - 15px);
		width: 10px;
		height: 0.85em;
		border: solid var(--mark);
		border-width: 0 0 2px 2px;
	}
	.version {
		margin-top: 14px;
		color: var(--ink-soft);
		font-size: 15px;
	}
</style>
