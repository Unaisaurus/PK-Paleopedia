<!-- A range on a scale, such as 15–55% of 0–100%. The value is always written next to it. -->
<script lang="ts">
	import type { Range } from '#lib/data/index.ts';

	let { range, scale = [0, 100] }: { range: Range; scale?: Range } = $props();
	const at = (value: number) => ((value - scale[0]) / (scale[1] - scale[0])) * 100;
</script>

<div class="track" aria-hidden="true">
	<div class="bar" style:left="{at(range[0])}%" style:width="{at(range[1]) - at(range[0])}%"></div>
</div>

<style>
	.track {
		position: relative;
		height: 14px;
		border-radius: 4px;
		background: var(--tint);
	}
	.bar {
		position: absolute;
		inset-block: 0;
		min-width: 4px;
		border-radius: 4px;
		background: var(--mark);
	}
</style>
