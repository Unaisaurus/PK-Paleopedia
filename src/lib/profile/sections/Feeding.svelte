<script lang="ts">
	import Facts from '#lib/components/Facts.svelte';
	import IconTiles from '#lib/components/IconTiles.svelte';
	import ObjectList from '#lib/components/ObjectList.svelte';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	const feeding = $derived(species.feeding ?? {});
</script>

<div class="stack">
	<div class="columns">
		<div class="block">
			<h3>{i18n.label('field.diets')}</h3>
			<IconTiles dictionary="diets" ids={feeding.diets} />
		</div>
		<Facts
			facts={[
				['food-intake', feeding.intake === undefined ? undefined : i18n.label('value.up-to', { n: i18n.unit('kg', feeding.intake) })]
			]}
		/>
	</div>
	<div>
		<ObjectList title="field.feeders" ids={feeding.feeders} />
		<ObjectList title="field.enrichment" ids={feeding.enrichment} />
	</div>
</div>
