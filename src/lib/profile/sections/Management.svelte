<script lang="ts">
	import { measuredAges } from '#lib/calculators/growth.ts';
	import AnimalCalculator from '#lib/components/AnimalCalculator.svelte';
	import Facts from '#lib/components/Facts.svelte';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();

	/** From the cheapest adult to the most expensive one, of either sex. */
	const adultCost = $derived.by((): [number, number] | undefined => {
		const costs = (['male', 'female'] as const).flatMap((sex) => {
			const { smallest, largest } = measuredAges(species, sex).at(-1)!;
			return [smallest.cost, largest.cost].filter((cost) => cost !== undefined);
		});
		return costs.length ? [Math.min(...costs), Math.max(...costs)] : undefined;
	});
</script>

<div class="stack">
	<Facts
		wide
		facts={[
			['base-rating', i18n.unit('rating', species.management?.baseRating)],
			['popularity', i18n.term('popularity', species.management?.popularity)],
			['adult-cost', adultCost && adultCost.map((n) => i18n.unit('money', n)).join('–')]
		]}
	/>
	<AnimalCalculator {species} />
</div>
