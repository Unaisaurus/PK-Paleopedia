<script lang="ts">
	import { resolve } from '$app/paths';
	import { shared, type Summary } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import AddToParkButton from './AddToParkButton.svelte';
	import FavoriteButton from './FavoriteButton.svelte';
	import Picture from './Picture.svelte';
	import VivariumBadge from './VivariumBadge.svelte';

	let { species }: { species: Summary } = $props();
	const i18n = getI18n();
	const name = $derived(i18n.speciesName(species));
	const about = $derived(
		[i18n.term('clades', species.gameClade), i18n.terms('eras', species.eras)].filter(Boolean).join(' · ')
	);
	const length = $derived(species.length && i18n.unit('m', species.length[1], 1));
</script>

<article class="era" style:--era={species.eras[0] && shared.eras[species.eras[0]]?.color}>
	<div class="cover">
		<Picture path="species/{species.id}/thumbnail" label={i18n.label('image.thumbnail', { name })} ratio="4 / 3" />
	</div>
	<div class="text">
		<h2><a href={resolve('/[lang]/species/[id]', { lang: i18n.lang, id: species.id })}>{name}</a></h2>
		<p>{about}</p>
		{#if length}<p>{i18n.label('browse.up-to', { n: length })}</p>{/if}
		{#if species.sample}<p class="sample">{i18n.label('site.sample')}</p>{/if}
	</div>
	<div class="marks">
		<FavoriteButton id={species.id} {name} />
		{#if species.vivarium}<VivariumBadge type={species.vivarium} />{/if}
	</div>
	<div class="add"><AddToParkButton {name} compact /></div>
</article>

<style>
	article {
		position: relative;
		display: flex;
		flex-direction: column;
		border: solid var(--ink);
		border-width: 0 1.5px 1.5px 0;
		background: var(--field);
		color: var(--field-ink);
	}
	.text {
		flex: 1;
		padding: 16px 68px 18px 18px;
	}
	h2 {
		margin-bottom: 6px;
		font: italic 650 27px/1.05 var(--serif);
		overflow-wrap: anywhere;
	}
	a {
		text-decoration: none;
	}
	/* The whole card is the link, except for the buttons on top of it. */
	a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	a:focus-visible {
		outline: none;
	}
	a:focus-visible::after {
		outline: 3px solid var(--ink);
		outline-offset: -6px;
	}
	p {
		font-size: 16px;
		line-height: 1.35;
	}
	.sample {
		width: fit-content;
		margin-top: 8px;
		padding: 1px 8px 2px;
		border: 1.5px dashed currentColor;
		border-radius: 6px;
		font-size: 14px;
		font-weight: 600;
	}
	.marks {
		position: absolute;
		top: 14px;
		right: 14px;
		display: flex;
		flex-direction: row-reverse;
		gap: 8px;
	}
	.add {
		position: absolute;
		right: 14px;
		bottom: 16px;
	}
	@media (hover: hover) {
		article:hover h2 a {
			text-decoration: underline;
		}
	}
	/* On phones each species is a row, so more of them fit on the screen. */
	@media (max-width: 640px) {
		article {
			flex-direction: row;
			min-height: 128px;
		}
		.cover {
			position: relative;
			flex: 0 0 clamp(76px, 26vw, 112px);
		}
		.cover :global(:is(img, .placeholder)) {
			position: absolute;
			inset: 0;
		}
		.cover :global(.placeholder) {
			padding: 14px 12px;
		}
		.cover :global(.placeholder .label) {
			font-size: 12px;
			overflow-wrap: anywhere;
		}
		.cover :global(.placeholder .path) {
			display: none;
		}
		.text {
			min-width: 0;
			padding: 12px 58px 14px 14px;
		}
		h2 {
			font-size: clamp(18px, 5.4vw, 23px);
		}
		.marks {
			top: 8px;
			right: 8px;
			flex-direction: column;
			gap: 4px;
		}
		.add {
			right: 8px;
			bottom: 8px;
		}
	}
</style>
