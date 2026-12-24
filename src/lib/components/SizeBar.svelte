<!-- The solid part reaches the smallest animal, and the lighter part the largest. The numbers are always written next to it. -->
<script lang="ts">
	import type { Range } from '#lib/data/index.ts';

	/** "full" is the value that fills the whole bar. */
	let { range, full }: { range: Range; full: number } = $props();
</script>

<div aria-hidden="true">
	<span class="largest" style:width="{(range[1] / full) * 100}%"></span>
	<span class="smallest" style:width="{(range[0] / full) * 100}%"></span>
</div>

<style>
	div {
		position: relative;
		height: 18px;
		margin-block: 4px;
		border-radius: 0 4px 4px 0;
		background: var(--paper);
	}
	span {
		position: absolute;
		inset: 0 auto 0 0;
		min-width: 3px;
		border-radius: 0 4px 4px 0;
	}
	.largest {
		background: color-mix(in oklab, var(--mark) 38%, var(--paper));
	}
	.smallest {
		border-right: 2px solid var(--paper);
		background: var(--mark);
	}
</style>
