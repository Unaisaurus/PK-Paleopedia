<script lang="ts">
	import Facts from '#lib/components/Facts.svelte';
	import ObjectList from '#lib/components/ObjectList.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import SeasonRing from '#lib/components/SeasonRing.svelte';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	const breeding = $derived(species.breeding ?? {});

	const fecundity = $derived.by(() => {
		const level = i18n.term('fecundity', breeding.fecundity);
		const percent = i18n.unit('percent', breeding.fecundityPercent);
		return level && percent ? i18n.label('value.level-percent', { level, percent }) : (level ?? percent);
	});
	const maturity = $derived(
		breeding.sexualMaturity === undefined
			? undefined
			: i18n.label('value.about', { n: i18n.count('unit.years', breeding.sexualMaturity) })
	);
</script>

<div class="stack">
	<div class="columns">
		<div class="block">
			<h3>{i18n.label('field.breeding-season')}</h3>
			{#if breeding.season}<SeasonRing months={breeding.season} />{:else}<Pending />{/if}
		</div>
		<div class="stack">
			<div class="block">
				<h3>{i18n.label('field.mating-system')}</h3>
				{#if breeding.matingSystem}
					<p class="system">{i18n.term('mating-systems', breeding.matingSystem)}</p>
					<p class="prose">{i18n.description('mating-systems', breeding.matingSystem)}</p>
				{:else}
					<Pending />
				{/if}
			</div>
			<div class="block">
				<h3>{i18n.label('field.pregnancy')}</h3>
				<Facts
					facts={[
						['gestation', breeding.gestation === undefined ? undefined : i18n.count('unit.months', breeding.gestation)],
						['embryo-survival', i18n.unit('percent', breeding.embryoSurvival)],
						['fecundity', fecundity]
					]}
				/>
			</div>
		</div>
	</div>
	<div class="columns">
		<div class="block">
			<h3>{i18n.label('field.family')}</h3>
			<Facts
				facts={[
					['parenting', i18n.term('parenting', breeding.parenting)],
					['family-cohesion', i18n.term('family-cohesion', breeding.familyCohesion)],
					['clutch', breeding.clutch && i18n.range(breeding.clutch)]
				]}
			/>
		</div>
		<div class="block">
			<h3>{i18n.label('field.lifecycle')}</h3>
			<Facts
				facts={[
					['sexual-maturity', maturity],
					['lifespan', breeding.lifespan === undefined ? undefined : i18n.count('unit.years', breeding.lifespan)]
				]}
			/>
		</div>
	</div>
	<div><ObjectList title="field.nests" ids={breeding.nests} /></div>
</div>

<style>
	.system {
		margin-bottom: 4px;
		font-size: 24px;
		font-weight: 700;
	}
</style>
