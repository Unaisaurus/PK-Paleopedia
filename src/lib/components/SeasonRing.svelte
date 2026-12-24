<!-- The breeding season on a ring of twelve months. Picking a month tells whether it's in season, or how long until it is. -->
<script lang="ts">
	import { shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';

	let { months }: { months: string[] } = $props();
	const i18n = getI18n();
	const year = Object.keys(shared.months);
	let chosen = $state('');

	const OUTER = 148;
	const INNER = 88;
	const point = (radius: number, turn: number) => {
		const angle = (turn / year.length) * 2 * Math.PI - Math.PI / 2;
		return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
	};
	const segment = (i: number) =>
		`M${point(INNER, i)}L${point(OUTER, i)}A${OUTER} ${OUTER} 0 0 1 ${point(OUTER, i + 1)}L${point(INNER, i + 1)}A${INNER} ${INNER} 0 0 0 ${point(INNER, i)}Z`;
	const center = (i: number) => point((INNER + OUTER) / 2, i + 0.5).split(' ');

	const verdict = $derived.by(() => {
		if (!chosen) return undefined;
		if (months.includes(chosen)) return i18n.label('season.open');
		const from = year.indexOf(chosen);
		const wait = year.findIndex((_, i) => months.includes(year[(from + i) % year.length]!));
		return i18n.count('season.opens', wait);
	});
</script>

<div class="season">
	<svg viewBox="-154 -154 308 308" role="img" aria-label={i18n.terms('months', months)}>
		{#each year as month, i (month)}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<g class={{ breeding: months.includes(month) }} onclick={() => (chosen = month === chosen ? '' : month)}>
				<path d={segment(i)} />
				<text x={center(i)[0]} y={center(i)[1]}>{i18n.term('months', month)}</text>
			</g>
		{/each}
		{#if chosen}<path class="chosen" d={segment(year.indexOf(chosen))} />{/if}
	</svg>
	<div class="middle">
		<label>
			<span class="hidden-label">{i18n.label('season.pick')}</span>
			<select bind:value={chosen}>
				<option value="">{i18n.label('season.pick')}</option>
				{#each year as month (month)}<option value={month}>{i18n.term('months', month)}</option>{/each}
			</select>
		</label>
		<p aria-live="polite">{verdict}</p>
	</div>
</div>

<style>
	.season {
		position: relative;
		width: min(100%, 370px);
	}
	svg {
		display: block;
		width: 100%;
	}
	g {
		cursor: pointer;
	}
	path {
		fill: var(--tint);
		stroke: var(--paper);
		stroke-width: 3;
	}
	text {
		fill: var(--ink);
		font-size: 15px;
		font-weight: 600;
		text-anchor: middle;
		dominant-baseline: central;
	}
	.breeding path {
		fill: var(--mark);
	}
	.breeding text {
		fill: var(--on-mark);
		font-weight: 750;
	}
	.chosen {
		fill: none;
		stroke: var(--ink);
		stroke-width: 4;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.middle {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 6px;
		pointer-events: none;
	}
	select {
		width: 146px;
		height: 44px;
		padding: 0 6px;
		border: 1.5px solid var(--line);
		border-radius: 8px;
		background: var(--paper);
		font-size: 15px;
		pointer-events: auto;
	}
	p {
		max-width: 140px;
		min-height: 2.5em;
		font-weight: 700;
		line-height: 1.25;
		text-align: center;
	}
</style>
