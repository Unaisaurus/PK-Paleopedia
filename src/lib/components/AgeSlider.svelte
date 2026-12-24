<!-- Chooses an age, from a newborn to an adult. The marks are the ages that were measured in the game. -->
<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Slider from './Slider.svelte';

	let { maturity = $bindable(), measured }: { maturity: number; measured: number[] } = $props();
	const i18n = getI18n();
	const text = $derived(i18n.label('calculator.maturity', { n: i18n.unit('percent', maturity) }));
</script>

<Slider label={i18n.label('calculator.age')} max={100} marks={measured} {text} bind:value={maturity}>{text}</Slider>
