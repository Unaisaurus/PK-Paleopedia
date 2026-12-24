<!-- The page of one species. What's on it is decided by its data file and by sections.ts. -->
<script lang="ts">
	import AddToParkButton from '#lib/components/AddToParkButton.svelte';
	import FavoriteButton from '#lib/components/FavoriteButton.svelte';
	import Picture from '#lib/components/Picture.svelte';
	import ProfileNav from '#lib/components/ProfileNav.svelte';
	import VivariumBadge from '#lib/components/VivariumBadge.svelte';
	import { shared, type Species } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { SharedPopulation } from '#lib/state/population.svelte.ts';
	import { sectionsFor } from './sections.ts';

	let { species }: { species: Species } = $props();
	const i18n = getI18n();

	const name = $derived(i18n.speciesName(species));
	const sections = $derived(sectionsFor(species));
	const population = new SharedPopulation();

	/** Skins are equals. The first is only what the page happens to open with. */
	const skins = $derived(
		species.skins.map(({ id, name: skin }) => ({ id, name: i18n.text(`species.${species.id}.skins.${id}`, skin) }))
	);
	let skinId = $state<string>();
	const skin = $derived(skins.find((s) => s.id === skinId) ?? skins[0]!);
</script>

<svelte:head><title>{name} · {i18n.label('site.name')}</title></svelte:head>

<main id="content" class="era" style:--era={species.eras?.[0] && shared.eras[species.eras[0]]?.color}>
	<div class="hero">
		<div class="picture">
			<Picture path="species/{species.id}/skins/{skin.id}" label={i18n.label('image.skin', { name, skin: skin.name })} ratio="auto" eager />
		</div>
		<fieldset class="skins">
			<legend>{i18n.label('profile.skin')}</legend>
			<div class="choices">
				{#each skins as option (option.id)}
					<label>
						<input
							type="radio"
							name="skin"
							value={option.id}
							checked={option.id === skin.id}
							onchange={() => (skinId = option.id)}
						/>
						{option.name}
					</label>
				{/each}
			</div>
		</fieldset>
	</div>

	<div class="title">
		<div class="wrap">
			<h1>{name}</h1>
			<div class="actions">
				{#if species.vivarium}<VivariumBadge type={species.vivarium} />{/if}
				<FavoriteButton id={species.id} {name} />
				<AddToParkButton {name} />
			</div>
		</div>
	</div>

	{#if species.sample}<p class="sample"><strong>{i18n.label('site.sample')}</strong> {i18n.label('site.sample-note')}</p>{/if}

	<div class="body">
		<ProfileNav {sections} />
		<div class="sections">
			{#each sections as { id, rock, component: Content } (id)}
				<section {id} aria-labelledby="{id}-title">
					<div class="rock band" style:--rock="var(--rock-{rock})"></div>
					<h2 id="{id}-title">{i18n.label(`section.${id}`)}</h2>
					<Content {species} {population} />
				</section>
			{/each}
		</div>
	</div>
</main>

<style>
	.hero {
		position: relative;
	}
	.picture {
		height: clamp(260px, 60vh, 660px);
	}
	.skins {
		position: absolute;
		right: max(clamp(16px, 4vw, 40px), calc((100% - 1240px) / 2));
		bottom: 24px;
		padding: 12px 14px 14px;
		border-radius: 12px;
		background: var(--paper);
	}
	.skins legend {
		float: left;
		width: 100%;
		padding-bottom: 6px;
		font-size: 15px;
		font-weight: 650;
	}
	.skins .choices {
		clear: both;
	}
	/* The ground the animal stands on. */
	.title {
		border-block: 1.5px solid var(--ink);
		background: var(--field);
		color: var(--field-ink);
	}
	.title .wrap {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px 32px;
		padding-block: 20px 24px;
	}
	h1 {
		font: italic 700 clamp(42px, 6.2vw, 84px) / 0.95 var(--serif);
		overflow-wrap: anywhere;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.sample {
		padding: 12px clamp(16px, 4vw, 40px);
		border-bottom: 1.5px dashed var(--ink-soft);
		text-align: center;
	}
	.body {
		display: grid;
		grid-template-columns: 236px minmax(0, 1fr);
		gap: 56px;
		max-width: 1320px;
		margin: 48px auto 0;
		padding-inline: clamp(16px, 4vw, 40px);
	}
	.sections {
		display: grid;
		gap: clamp(56px, 7vw, 88px);
		min-width: 0;
	}
	section {
		min-width: 0;
		scroll-margin-top: 28px;
	}
	.band {
		height: 28px;
		border-block: 1.5px solid var(--ink);
	}
	h2 {
		margin: 22px 0 26px;
	}
	@media (max-width: 960px) {
		.body {
			display: block;
			margin-top: 0;
			padding-inline: 0;
		}
		.sections {
			padding: 32px clamp(16px, 4vw, 40px) 0;
		}
		section {
			scroll-margin-top: 76px;
		}
	}
	/* On phones the skins get their own strip, so they don't cover the picture. */
	@media (max-width: 640px) {
		.picture {
			height: 64vw;
		}
		.skins {
			position: static;
			border-top: 1.5px solid var(--ink);
			border-radius: 0;
		}
	}
</style>
