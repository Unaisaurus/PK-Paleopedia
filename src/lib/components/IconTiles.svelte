<!-- A row of icons for things from a dictionary, such as biomes or feeders. -->
<script lang="ts">
	import type { Dictionary } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import IconTile from './IconTile.svelte';
	import Pending from './Pending.svelte';

	let { dictionary, ids }: { dictionary: Dictionary; ids: string[] | undefined } = $props();
	const i18n = getI18n();
</script>

{#if ids}
	<ul>
		{#each ids as id (id)}
			<li><IconTile path="icons/{dictionary}/{id}" name={i18n.term(dictionary, id)} /></li>
		{/each}
	</ul>
{:else}
	<Pending />
{/if}

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	li {
		display: flex;
	}
</style>
