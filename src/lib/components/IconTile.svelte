<!-- A small square icon from the game with its name on hover or tap. Until the icon is added, the name fills the tile. -->
<script lang="ts">
	import { image } from '#lib/images.ts';
	import Tip from './Tip.svelte';

	let { path, name, tip = name }: { path: string; name: string; tip?: string } = $props();
	const src = $derived(image(path));
</script>

<Tip text={tip} label={name} note={src ? undefined : `images/${path}.png`}>
	{#if src}
		<img {src} alt="" />
	{:else}
		<span lang="en">{name}</span>
	{/if}
</Tip>

<style>
	img,
	span {
		width: 104px;
		height: 104px;
		border-radius: 10px;
	}
	img {
		object-fit: contain;
	}
	span {
		display: grid;
		place-content: center;
		padding: 6px;
		border: 1.5px dashed color-mix(in oklab, var(--ink) 45%, transparent);
		background: var(--tint);
		color: var(--ink);
		font-size: 13px;
		font-weight: 600;
		line-height: 1.2;
		text-align: center;
		hyphens: auto;
		overflow-wrap: anywhere;
	}
</style>
