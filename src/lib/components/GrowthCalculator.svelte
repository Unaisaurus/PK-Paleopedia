<!-- How large the species is at any age, from its smallest animal to its largest. -->
<script lang="ts">
	import { measuredAges, sizeRange, type SizeMeasure } from '#lib/calculators/growth.ts';
	import type { Range, Sex, Species } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import AgeSlider from './AgeSlider.svelte';
	import ResultValue from './ResultValue.svelte';
	import SexChoice from './SexChoice.svelte';
	import SizeBar from './SizeBar.svelte';

	interface Props {
		species: Species;
		measures: { key: SizeMeasure; full: number | undefined; show: (range: Range) => string }[];
	}
	let { species, measures }: Props = $props();
	const i18n = getI18n();

	let sex = $state<Sex>('male');
	let maturity = $state(0);

	const ages = $derived(measuredAges(species, sex));
	const results = $derived(
		measures.map((measure) => ({ ...measure, result: sizeRange(species, sex, maturity, measure.key) }))
	);
	const sexesDiffer = $derived(
		JSON.stringify(measuredAges(species, 'male')) !== JSON.stringify(measuredAges(species, 'female'))
	);
</script>

<div class="calculator">
	<h3>{i18n.label('calculator.growth')}</h3>
	<div class="controls">
		{#if sexesDiffer}<SexChoice bind:sex />{/if}
		<AgeSlider measured={ages.filter((age) => age.smallest.length).map((age) => age.maturity)} bind:maturity />
	</div>
	<div class="results">
		{#each results as { key, full, show, result } (key)}
			<ResultValue label="field.{key}" {result} {show}>
				{#if full && result.status !== 'pending'}<SizeBar range={result.value} {full} />{/if}
			</ResultValue>
		{/each}
	</div>
</div>

<style>
	/* Ranges are longer than single numbers. */
	.results {
		--result-size: 26px;
	}
</style>
