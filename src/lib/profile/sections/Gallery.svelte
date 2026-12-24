<script lang="ts">
	import Picture from '#lib/components/Picture.svelte';
	import { shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { SectionProps } from '../sections.ts';

	let { species }: SectionProps = $props();
	const i18n = getI18n();
	const name = $derived(i18n.speciesName(species));

	const pictures = $derived([
		...Object.keys(shared['gallery-slots']).map((id) => ({ id, caption: i18n.term('gallery-slots', id) })),
		...(species.gallery ?? []).map(({ id, name: caption }) => ({
			id,
			caption: i18n.text(`species.${species.id}.gallery.${id}`, caption)
		}))
	]);
</script>

<ul>
	{#each pictures as { id, caption } (id)}
		<li>
			<figure>
				<Picture path="species/{species.id}/gallery/{id}" label={i18n.label('image.gallery', { name, picture: caption })} />
				<figcaption>{caption}</figcaption>
			</figure>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
		gap: 24px 20px;
	}
	@media (max-width: 640px) {
		ul {
			grid-template-columns: 1fr 1fr;
			gap: 18px 12px;
		}
		ul :global(.placeholder .label) {
			font-size: 14px;
		}
		/* Too long for half the width. Larger screens show it. */
		ul :global(.placeholder .path) {
			display: none;
		}
	}
	figcaption {
		margin-top: 8px;
		font-weight: 600;
	}
</style>
