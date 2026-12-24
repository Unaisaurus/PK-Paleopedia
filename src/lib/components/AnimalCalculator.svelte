<!-- Works out the rating and the cost of one animal. -->
<script lang="ts">
	import { cost } from '#lib/calculators/cost.ts';
	import { rating } from '#lib/calculators/rating.ts';
	import { adultMeasurements, sizeFromWeight } from '#lib/calculators/size.ts';
	import type { Animal } from '#lib/calculators/types.ts';
	import { shared, type Sex, type Species } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Icon from './Icon.svelte';
	import ResultValue from './ResultValue.svelte';

	let { species }: { species: Species } = $props();
	const i18n = getI18n();
	const id = $props.id();

	let sex = $state<Sex>('male');
	let maturity = $state(100);
	/** From 0, the smallest, to 1, the largest. */
	let size = $state(0.5);
	let mutation = $state('');

	const animal = $derived<Animal>({ sex, maturity, size, mutation: mutation || undefined });
	const number = (n: number) => i18n.number(n);
	const money = (n: number) => i18n.unit('money', n);

	/** What the animal weighs as an adult. Typing the weight of a real one moves the size slider to match. */
	const weight = $derived.by(() => {
		const exact = adultMeasurements(species, sex, size).weight;
		return exact && Number(exact.toFixed(exact < 10 ? 2 : 0));
	});

	function setWeight(input: HTMLInputElement) {
		const matching = sizeFromWeight(species, sex, input.valueAsNumber);
		if (matching !== undefined && Number.isFinite(matching)) size = Math.min(1, Math.max(0, matching));
		input.value = String(weight);
	}
</script>

<div class="calculator">
	<h3>{i18n.label('calculator.animal')}</h3>
	<div class="controls">
		<fieldset>
			<legend>{i18n.label('calculator.sex')}</legend>
			<div class="choices">
				{#each ['male', 'female'] as const as option (option)}
					<label>
						<input type="radio" name="{id}-sex" value={option} bind:group={sex} />
						<Icon name={option} />{i18n.label(`calculator.${option}`)}
					</label>
				{/each}
			</div>
		</fieldset>

		<fieldset>
			<legend>{i18n.label('calculator.mutation')}</legend>
			<div class="choices">
				<label>
					<input type="radio" name="{id}-mutation" value="" bind:group={mutation} />
					{i18n.label('calculator.no-mutation')}
				</label>
				{#each Object.keys(shared.mutations) as option (option)}
					<label>
						<input type="radio" name="{id}-mutation" value={option} bind:group={mutation} />
						{i18n.term('mutations', option)}
					</label>
				{/each}
			</div>
		</fieldset>

		<div>
			<label for="{id}-age">{i18n.label('calculator.age')}</label>
			<output for="{id}-age">{i18n.label('calculator.maturity', { n: i18n.unit('percent', maturity) })}</output>
			<input id="{id}-age" type="range" min="0" max="100" bind:value={maturity} />
		</div>

		<div>
			<label for="{id}-size">{i18n.label('calculator.size')}</label>
			{#if weight !== undefined}
				<label class="weight">
					{i18n.label('calculator.weight')}
					<input type="number" step="any" value={weight} onchange={(e) => setWeight(e.currentTarget)} />
				</label>
			{/if}
			<input id="{id}-size" type="range" min="0" max="1" step="0.01" bind:value={size} />
			<p class="ends"><span>{i18n.label('calculator.smallest')}</span><span>{i18n.label('calculator.largest')}</span></p>
		</div>
	</div>

	<div class="results">
		<ResultValue label="calculator.rating" result={rating(species, animal, shared.mutations)} show={number} />
		<ResultValue label="calculator.cost" result={cost(species, animal, shared.mutations)} show={money} />
	</div>
</div>

<style>
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
		gap: 26px 56px;
	}
	.controls > div {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		align-content: start;
		gap: 0 16px;
	}
	legend,
	.controls > div > label:first-child {
		font-weight: 650;
	}
	legend {
		padding-bottom: 8px;
	}
	output,
	.weight {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 10px;
		min-height: 44px;
	}
	input[type='number'] {
		width: 104px;
		height: 44px;
		padding: 0 10px;
		border: 1.5px solid var(--line);
		border-radius: 8px;
		background: var(--paper);
		font-weight: 650;
	}
	input[type='range'] {
		grid-column: 1 / -1;
		width: 100%;
		height: 40px;
		margin: 0;
		accent-color: var(--mark);
		cursor: pointer;
	}
	.ends {
		grid-column: 1 / -1;
		display: flex;
		justify-content: space-between;
		margin-top: -6px;
		color: var(--ink-soft);
		font-size: 15px;
	}
	.results {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 20px 56px;
		margin-top: 28px;
		padding-top: 22px;
		border-top: 1.5px solid color-mix(in oklab, var(--ink) 30%, transparent);
	}
</style>
