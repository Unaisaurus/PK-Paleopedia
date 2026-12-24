<script lang="ts">
	import Pending from '#lib/components/Pending.svelte';
	import Picture from '#lib/components/Picture.svelte';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
</script>

<div class="panel">
	<div class="portrait"><Picture path="nigel/portrait" label={i18n.label('image.nigel')} ratio="3 / 4" cutout /></div>
	{#if species.nigel?.length}
		<ul>
			{#each species.nigel as quote, i}
				<li><blockquote>{i18n.text(`species.${species.id}.nigel.${i + 1}`, quote)}</blockquote></li>
			{/each}
		</ul>
	{:else}
		<div><Pending /></div>
	{/if}
</div>

<style>
	/* Khaki, like a field shirt, so Nigel's words stand apart from the encyclopedia's. */
	.panel {
		--tint: color-mix(in oklab, var(--khaki) 45%, var(--paper));
		--ink-soft: var(--ink);
		display: grid;
		grid-template-columns: 210px minmax(0, 1fr);
		gap: 0 36px;
		align-items: end;
		padding: 32px 36px 0 28px;
		border-radius: 14px;
		background: var(--khaki);
		color: var(--ink);
		overflow: hidden;
	}
	ul,
	.panel > div:last-child {
		align-self: center;
		padding-bottom: 32px;
	}
	ul {
		display: grid;
		gap: 12px;
	}
	li {
		position: relative;
		width: fit-content;
		padding: 14px 20px 16px;
		border-radius: 14px;
		background: var(--paper);
	}
	/* The tail of the speech bubble, on the one closest to the portrait. */
	li:last-child {
		border-bottom-left-radius: 0;
	}
	li:last-child::before {
		content: '';
		position: absolute;
		bottom: 0;
		right: 100%;
		width: 20px;
		height: 18px;
		background: inherit;
		clip-path: polygon(100% 0, 100% 100%, 0 100%);
	}
	blockquote {
		margin: 0;
		font: 480 21px/1.4 var(--serif);
		text-wrap: pretty;
	}
	@media (max-width: 640px) {
		.panel {
			display: flex;
			flex-direction: column-reverse;
			gap: 0;
			align-items: flex-start;
			padding: 18px 16px 0;
		}
		.portrait {
			width: 150px;
		}
		ul,
		.panel > div:last-child {
			align-self: auto;
			padding-bottom: 20px;
		}
		li:last-child::before {
			top: 100%;
			bottom: auto;
			right: auto;
			left: 0;
			width: 22px;
			height: 16px;
			clip-path: polygon(0 0, 100% 0, 0 100%);
		}
	}
</style>
