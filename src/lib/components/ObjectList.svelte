<!-- Feeders, enrichment, nests and similar: a list that starts closed, with an icon for each item. -->
<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { image } from '#lib/images.ts';
	import Pending from './Pending.svelte';

	/** title is the key of its name in labels.yaml. */
	let { title, ids }: { title: string; ids: string[] | undefined } = $props();
	const i18n = getI18n();
</script>

<details class="list">
	<summary>
		{i18n.label(title)}
		{#if ids}<span class="count">{i18n.number(ids.length)}</span>{/if}
	</summary>
	{#if ids}
		<ul>
			{#each ids as id (id)}
				<li>
					{#if image(`icons/objects/${id}`)}
						<img src={image(`icons/objects/${id}`)} alt="" loading="lazy" />
					{:else}
						<span class="placeholder"></span>
					{/if}
					<span>
						{i18n.term('objects', id)}
						{#if !image(`icons/objects/${id}`)}<small>images/icons/objects/<wbr />{id}.png</small>{/if}
					</span>
				</li>
			{/each}
		</ul>
	{:else}
		<div><Pending /></div>
	{/if}
</details>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
		gap: 14px 24px;
	}
	li {
		display: flex;
		align-items: center;
		gap: 12px;
		font-weight: 550;
		line-height: 1.25;
	}
	small {
		display: block;
		color: var(--ink-soft);
		font-size: 13px;
		font-weight: 400;
	}
	img,
	.placeholder {
		flex: none;
		width: 52px;
		height: 52px;
		border-radius: 8px;
	}
	img {
		object-fit: contain;
	}
	.placeholder {
		border: 1.5px dashed color-mix(in oklab, var(--ink) 45%, transparent);
		background: var(--tint);
	}
</style>
