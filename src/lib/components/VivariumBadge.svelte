<!-- The small mark that tells Vivarium animals apart. Other animals don't get one. -->
<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { image } from '#lib/images.ts';
	import Tip from './Tip.svelte';

	let { type }: { type: string } = $props();
	const i18n = getI18n();
	const path = $derived(`icons/vivarium-types/${type}`);
	const src = $derived(image(path));
	const label = $derived(i18n.label('vivarium.badge'));
</script>

<Tip text={label} note={src ? undefined : `images/${path}.png`}>
	{#if src}
		<img {src} alt={label} />
	{:else}
		<span class="placeholder">Viv</span><span class="hidden-label">{label}</span>
	{/if}
</Tip>

<style>
	img,
	.placeholder {
		width: 44px;
		height: 44px;
		border-radius: 50%;
	}
	.placeholder {
		display: grid;
		place-items: center;
		border: 1.5px dashed currentColor;
		background: var(--paper);
		color: var(--ink);
		font-size: 14px;
		font-weight: 700;
	}
</style>
