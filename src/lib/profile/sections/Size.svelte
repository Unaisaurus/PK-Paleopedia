<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Pending from '#lib/components/Pending.svelte';
	import Picture from '#lib/components/Picture.svelte';
	import { forSex, type Sex } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	const name = $derived(i18n.speciesName(species));

	const measures = [
		{ key: 'length', unit: 'm', digits: 1 },
		{ key: 'height', unit: 'm', digits: 1 },
		{ key: 'weight', unit: 'kg', digits: 0 }
	] as const;

	/** One row for both sexes if they're the same, or one for each. */
	const rows = (key: 'length' | 'height' | 'weight') => {
		const [male, female] = [forSex(species.size, 'male')?.[key], forSex(species.size, 'female')?.[key]];
		if (!male || !female) return [];
		const same = male[0] === female[0] && male[1] === female[1];
		const all: { sexes: Sex[]; range: [number, number] }[] = same
			? [{ sexes: ['male', 'female'], range: male }]
			: [
					{ sexes: ['male'], range: male },
					{ sexes: ['female'], range: female }
				];
		const longest = Math.max(male[1], female[1]);
		return all.map((row) => ({ ...row, longest }));
	};

	/** Small animals need decimals that would be noise on large ones. */
	const digitsFor = (range: [number, number], digits: number) => (range[1] < 10 ? Math.max(digits, 1) : digits);
</script>

<div class="columns">
	<div class="measures">
		{#each measures as { key, unit, digits } (key)}
			<div>
				<h3>{i18n.label(`field.${key}`)}</h3>
				{#each rows(key) as { sexes, range, longest }}
					<div class="row">
						<p>
							<span class="sexes">
								{#each sexes as sex (sex)}
									<Icon name={sex} size={22} /><span class="hidden-label">{i18n.label(`size.${sex}`)}</span>
								{/each}
							</span>
							<strong>{i18n.unit(unit, range, digitsFor(range, digits))}</strong>
						</p>
						<div class="bar" aria-hidden="true">
							<span class="largest" style:width="{(range[1] / longest) * 100}%"></span>
							<span class="smallest" style:width="{(range[0] / longest) * 100}%"></span>
						</div>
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
	.bar {
		position: relative;
		height: 18px;
	}
	.bar span {
		position: absolute;
		inset: 0 auto 0 0;
		border-radius: 0 4px 4px 0;
	}
	.largest {
		background: color-mix(in oklab, var(--mark) 38%, var(--paper));
	}
	.smallest {
		border-right: 2px solid var(--paper);
		background: var(--mark);
	}
	.key {
		color: var(--ink-soft);
		font-size: 15px;
		line-height: 1.4;
	}
</style>
