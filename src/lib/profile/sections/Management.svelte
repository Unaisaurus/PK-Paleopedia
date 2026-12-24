<script lang="ts">
	import AnimalCalculator from '#lib/components/AnimalCalculator.svelte';
	import Facts from '#lib/components/Facts.svelte';
	import { forSex } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();

	/** From the cheapest adult to the most expensive one, of either sex. */
	const adultCost = $derived.by((): [number, number] | undefined => {
		const adults = (['male', 'female'] as const).flatMap(
			(sex) => forSex(species.calculator?.cost, sex)?.filter((point) => point.maturity === 100) ?? []
		);
		if (!adults.length) return undefined;
		return [Math.min(...adults.map((a) => a.smallest)), Math.max(...adults.map((a) => a.largest))];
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
