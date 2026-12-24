<!-- A picture from the images folder, or a text placeholder that says which file belongs there. -->
<script lang="ts">
	import { image } from '#lib/images.ts';

	interface Props {
		/** Path inside the images folder, without the file extension. */
		path: string;
		label: string;
		ratio?: string;
		/** For figures on a transparent background, which are shown whole instead of filling the frame. */
		cutout?: boolean;
		eager?: boolean;
	}
	let { path, label, ratio = '16 / 9', cutout = false, eager = false }: Props = $props();
	const src = $derived(image(path));
	const file = $derived(`images/${path}.${cutout ? 'png' : 'jpg'}`);
</script>

{#if src}
	<img {src} alt={label} class={{ cutout }} style:aspect-ratio={ratio} loading={eager ? 'eager' : 'lazy'} decoding="async" />
{:else}
	<div class="placeholder" role="img" aria-label={label} style:aspect-ratio={ratio}>
		<span class="label">{label}</span>
		<span class="path">{#each file.split('/') as part, i}{#if i}/<wbr />{/if}{part}{/each}</span>
	</div>
{/if}

<style>
	img,
	.placeholder {
		width: 100%;
		height: 100%;
	}
	img {
		object-fit: cover;
	}
	.cutout {
		object-fit: contain;
		object-position: bottom;
	}
	.placeholder {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 6px;
		padding: 16px;
		background: var(--tint);
		color: var(--ink);
		text-align: center;
		outline: 1.5px dashed color-mix(in oklab, var(--ink) 45%, transparent);
		outline-offset: -9px;
	}
	.label {
		font: italic 550 clamp(17px, 4.2cqi, 30px) / 1.2 var(--serif);
		text-wrap: balance;
	}
	.path {
		color: var(--ink-soft);
		font-size: 13px;
		line-height: 1.35;
	}
</style>
