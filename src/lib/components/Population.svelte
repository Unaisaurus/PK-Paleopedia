<!-- Counters for males and females. Every copy on a page shows and changes the same numbers. -->
<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SharedPopulation } from '#lib/state/population.svelte.ts';
	import Icon from './Icon.svelte';

	let { population }: { population: SharedPopulation } = $props();
	const i18n = getI18n();
	const MOST = 99;

	const set = (sex: 'males' | 'females', value: number) => {
		population[sex] = Math.min(MOST, Math.max(0, Math.trunc(value) || 0));
	};
</script>

{#snippet counter(sex: 'males' | 'females', one: 'male' | 'female')}
	<div class="counter" role="group" aria-label={i18n.label(`field.${sex}`)}>
		<Icon name={one} size={30} />
		<button
			type="button"
			aria-label={i18n.label(`calculator.one-less-${one}`)}
			disabled={population[sex] === 0}
			onclick={() => set(sex, population[sex] - 1)}><Icon name="left" /></button
		>
		<input
			type="text"
			inputmode="numeric"
			maxlength="2"
			aria-label={i18n.label(`field.${sex}`)}
			value={population[sex]}
			onfocus={(e) => e.currentTarget.select()}
			onchange={(e) => {
				set(sex, Number(e.currentTarget.value));
				e.currentTarget.value = String(population[sex]);
			}}
		/>
		<button
			type="button"
			aria-label={i18n.label(`calculator.one-more-${one}`)}
			disabled={population[sex] === MOST}
			onclick={() => set(sex, population[sex] + 1)}><Icon name="right" /></button
		>
	</div>
{/snippet}

<div class="population">
	{@render counter('males', 'male')}
	{@render counter('females', 'female')}
</div>

<style>
	.population {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 28px;
	}
	.counter {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: 8px;
		background: none;
	}
	button:disabled {
		opacity: 0.3;
	}
	@media (hover: hover) {
		button:hover:not(:disabled) {
			background: color-mix(in oklab, var(--ink) 10%, transparent);
		}
	}
	input {
		width: 52px;
		height: 44px;
		border: 1.5px solid var(--line);
		border-radius: 8px;
		background: var(--paper);
		font-size: 22px;
		font-weight: 700;
		text-align: center;
	}
</style>
