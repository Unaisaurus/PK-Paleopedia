<script lang="ts">
	import GrowthCalculator from '#lib/components/GrowthCalculator.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import Picture from '#lib/components/Picture.svelte';
	import SizeBar from '#lib/components/SizeBar.svelte';
	import { forSex, type Range, type Sex } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	const name = $derived(i18n.speciesName(species));

	const measures = $derived(
		([['length', 'm'], ['height', 'm'], ['weight', 'kg']] as const).map(([key, unit]) => {
			const [male, female] = [forSex(species.size, 'male')?.[key], forSex(species.size, 'female')?.[key]];

			/** One row for both sexes if they're the same, or one for each. */
			const rows: { sexes: Sex[]; range: Range }[] = [];
			if (male && female && String(male) === String(female)) rows.push({ sexes: ['male', 'female'], range: male });
			else if (male && female) rows.push({ sexes: ['male'], range: male }, { sexes: ['female'], range: female });

			return {
				key,
				rows,
				full: Math.max(male?.[1] ?? 0, female?.[1] ?? 0) || undefined,
				show: (range: Range) => i18n.unit(unit, range, unit === 'm' ? 1 : 0)
			};
		})
	);
</script>

<div class="stack">
	<div class="columns">
		<div class="measures">
			{#each measures as { key, rows, full, show } (key)}
				<div>
					<h3>{i18n.label(`field.${key}`)}</h3>
					{#each rows as { sexes, range } (sexes[0])}
						<div class="row">
							<p>
								<span class="sexes">
									{#each sexes as sex (sex)}
										<Icon name={sex} size={22} /><span class="hidden-label">{i18n.label(`size.${sex}`)}</span>
									{/each}
								</span>
								<strong>{show(range)}</strong>
							</p>
							<SizeBar {range} full={full!} />
						</div>
					{:else}
						<Pending />
					{/each}
				</div>
			{/each}
			{#if species.size}<p class="key">{i18n.label('size.key')}</p>{/if}
		</div>
		<Picture path="species/{species.id}/silhouette" label={i18n.label('image.silhouette', { name })} ratio="4 / 3" cutout />
	</div>
	<GrowthCalculator {species} {measures} />
</div>

<style>
	.measures {
		display: grid;
		gap: 24px;
	}
	h3 {
		margin-bottom: 8px;
	}
	.row + .row {
		margin-top: 8px;
	}
	.row p {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 6px;
	}
	.sexes {
		display: flex;
	}
	strong {
		font-size: 20px;
		font-weight: 700;
	}
	.key {
		color: var(--ink-soft);
		font-size: 15px;
		line-height: 1.4;
	}
</style>
