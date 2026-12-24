<script lang="ts">
	import { exhibitSize } from '#lib/calculators/exhibit.ts';
	import Facts from '#lib/components/Facts.svelte';
	import IconTiles from '#lib/components/IconTiles.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import Population from '#lib/components/Population.svelte';
	import RangeBar from '#lib/components/RangeBar.svelte';
	import ResultValue from '#lib/components/ResultValue.svelte';
	import { shared, type Range } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species, population }: SectionProps = $props();
	const i18n = getI18n();

	const habitat = $derived(species.habitat ?? {});
	const nature = $derived(habitat.nature);
	const temperature = $derived(habitat.temperature);
	/** Wide enough for cold and hot species to be compared with each other. */
	const thermometer = $derived<Range>([Math.min(-20, temperature?.[0] ?? 0), Math.max(50, temperature?.[1] ?? 0)]);
</script>

<div class="stack">
	<div class="columns">
		<div class="block">
			<h3>{i18n.label('field.biomes')}</h3>
			<IconTiles dictionary="biomes" ids={habitat.biomes} />
		</div>
		{#if species.vivarium}
			<div class="block">
				<h3>{i18n.label('field.vivarium-type')}</h3>
				<IconTiles dictionary="vivarium-types" ids={[species.vivarium]} />
			</div>
		{:else}
			<div class="block">
				<h3>{i18n.label('field.weather')}</h3>
				<IconTiles dictionary="weather" ids={habitat.frustratingWeather} />
			</div>
		{/if}
	</div>

	{#if !species.vivarium}
		<div class="calculator">
			<h3>{i18n.label('calculator.exhibit')}</h3>
			<div class="columns">
				<Population {population} />
				<ResultValue label="calculator.exhibit-size" result={exhibitSize(species, population)} show={(n) => i18n.unit('m2', n)} />
			</div>
		</div>
	{/if}

	<div class="columns">
		<div class="block">
			<h3>{i18n.label('field.nature')}</h3>
			{#if nature}
				<ul>
					{#each Object.keys(shared['nature-covers']) as cover (cover)}
						{#if nature[cover]}
							<li>
								<span>{i18n.term('nature-covers', cover)}</span>
								<strong>{i18n.unit('percent', nature[cover])}</strong>
								<RangeBar range={nature[cover]} />
							</li>
						{/if}
					{/each}
				</ul>
			{:else}
				<Pending />
			{/if}
		</div>
		<div class="block">
			<h3>{i18n.label('field.temperature')}</h3>
			{#if temperature}
				<p class="temperature">{i18n.unit('celsius', temperature)}</p>
				<RangeBar range={temperature} scale={thermometer} />
				<p class="scale" aria-hidden="true">
					<span>{i18n.unit('celsius', thermometer[0])}</span><span>{i18n.unit('celsius', thermometer[1])}</span>
				</p>
			{:else}
				<Pending />
			{/if}
			{#if !species.vivarium}
				<div class="facts">
					<Facts
						facts={[
							['water-area', i18n.unit('m2', habitat.waterArea)],
							['crowding', i18n.unit('percent', habitat.crowding)],
							['fence-grade', i18n.term('fence-grades', habitat.fenceGrade)],
							['fence-height', i18n.unit('m', habitat.fenceHeight, 1)]
						]}
					/>
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	ul {
		display: grid;
		gap: 14px;
	}
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 4px 16px;
	}
	li > :global(.track) {
		grid-column: 1 / -1;
	}
	.temperature {
		margin-bottom: 8px;
		font-size: 24px;
		font-weight: 700;
	}
	.scale {
		display: flex;
		justify-content: space-between;
		margin-top: 4px;
		color: var(--ink-soft);
		font-size: 14px;
	}
	.facts {
		margin-top: 18px;
	}
</style>
