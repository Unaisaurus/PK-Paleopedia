<!-- Works out the rating and the cost of one animal. -->
<script lang="ts">
	import { cost } from '#lib/calculators/cost.ts';
	import { measuredAges, sizeAt, sizeFromWeight } from '#lib/calculators/growth.ts';
	import { rating } from '#lib/calculators/rating.ts';
	import type { Animal } from '#lib/calculators/types.ts';
	import { shared, type Sex, type Species } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import AgeSlider from './AgeSlider.svelte';
	import ResultValue from './ResultValue.svelte';
	import SexChoice from './SexChoice.svelte';
	import Slider from './Slider.svelte';

	let { species }: { species: Species } = $props();
	const i18n = getI18n();
	const id = $props.id();

	let sex = $state<Sex>('male');
	let maturity = $state(100);
	/** From 0, the smallest, to 1, the largest. */
	let size = $state(0.5);
	let mutation = $state('');

	const animal = $derived<Animal>({ sex, maturity, size, mutation: mutation || undefined });
	const ages = $derived(measuredAges(species, sex));
	const number = (n: number) => i18n.number(n);
	const money = (n: number) => i18n.unit('money', n);

	/** What the animal weighs, if that's known for every size at this age. */
	const weight = $derived.by(() => {
		const [own, middle] = [size, 0.5].map((s) => sizeAt(species, { ...animal, size: s }, 'weight'));
		if (own?.status === 'pending' || middle?.status === 'pending') return undefined;
		return own!.value;
	});

	/** Typing the weight of a real animal moves the size slider to match. */
	function setWeight(input: HTMLInputElement) {
		const matching = sizeFromWeight(species, animal, input.valueAsNumber);
		if (matching !== undefined && Number.isFinite(matching)) size = Math.min(1, Math.max(0, matching));
		input.value = String(weight);
	}
</script>

<div class="calculator">
	<h3>{i18n.label('calculator.animal')}</h3>
	<div class="controls">
		<SexChoice bind:sex />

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

		<AgeSlider measured={ages.filter((age) => age.smallest.rating).map((age) => age.maturity)} bind:maturity />

		<div>
			<Slider
				label={i18n.label('calculator.size')}
				max={1}
				step={0.01}
				text={weight === undefined ? i18n.unit('percent', Math.round(size * 100)) : i18n.unit('kg', weight)}
				bind:value={size}
			>
				<label class="weight">
					{i18n.label('calculator.weight')}
					<input
						type="number"
						step="any"
						placeholder={i18n.label('status.pending')}
						disabled={weight === undefined}
						value={weight ?? ''}
						onchange={(e) => setWeight(e.currentTarget)}
					/>
				</label>
			</Slider>
			<p class="ends"><span>{i18n.label('calculator.smallest')}</span><span>{i18n.label('calculator.largest')}</span></p>
		</div>
	</div>

	<div class="results">
		<ResultValue label="calculator.rating" result={rating(species, animal, shared.mutations)} show={number} />
		<ResultValue label="calculator.cost" result={cost(species, animal, shared.mutations)} show={money} />
	</div>
</div>

<style>
	.weight {
		display: flex;
		align-items: center;
		gap: 10px;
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
	input:disabled {
		background: none;
	}
	.ends {
		display: flex;
		justify-content: space-between;
		margin-top: -6px;
		color: var(--ink-soft);
		font-size: 15px;
	}
</style>
