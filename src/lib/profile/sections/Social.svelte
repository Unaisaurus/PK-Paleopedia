<script lang="ts">
	import { exhibitSize } from '#lib/calculators/exhibit.ts';
	import { socialGroups } from '#lib/calculators/social.ts';
	import Facts from '#lib/components/Facts.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import Population from '#lib/components/Population.svelte';
	import ResultValue from '#lib/components/ResultValue.svelte';
	import { shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species, population }: SectionProps = $props();
	const i18n = getI18n();
	const social = $derived(species.social ?? {});
	const groups = $derived(socialGroups(species, population, shared['group-types']));
</script>

<div class="stack">
	<div class="columns">
		<div class="block">
			<h3>{i18n.label('field.social-group')}</h3>
			{#if social.groupType}
				<p class="type">{i18n.term('group-types', social.groupType)}</p>
				<p class="prose">{i18n.description('group-types', social.groupType)}</p>
			{:else}
				<Pending />
			{/if}
		</div>
		<Facts
			facts={[
				['herd-leader', i18n.term('herd-leaders', social.herdLeader)],
				['group-cohesion', i18n.term('group-cohesion', social.groupCohesion)],
				['males', social.males && i18n.range(social.males)],
				['females', social.females && i18n.range(social.females)]
			]}
		/>
	</div>

	<div class="calculator">
		<h3>{i18n.label('calculator.social')}</h3>
		<Population {population} />
		<div class="results">
			<ResultValue label="calculator.exhibit-size" result={exhibitSize(species, population)} show={(n) => i18n.unit('m2', n)} />
			<ResultValue label="calculator.groups" result={groups} show={(r) => i18n.number(r.groups)} />
			<ResultValue label="calculator.nomads" result={groups} show={(r) => i18n.number(r.nomads)} />
		</div>
	</div>
</div>

<style>
	.type {
		margin-bottom: 4px;
		font-size: 24px;
		font-weight: 700;
	}
	.results {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
		gap: 24px 40px;
		margin-top: 26px;
	}
</style>
