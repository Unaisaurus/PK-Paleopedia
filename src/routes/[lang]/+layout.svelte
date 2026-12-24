<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { I18n, languages, setI18n, type Lang } from '#lib/i18n/i18n.ts';
	import { favorites } from '#lib/state/favorites.svelte.ts';
	import { write } from '#lib/state/storage.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
	const i18n = new I18n(() => data);
	setI18n(i18n);

	onMount(() => favorites.load());
	$effect(() => {
		document.documentElement.lang = data.lang;
	});

	/** This same page in another language. */
	const inLanguage = (lang: Lang) =>
		page.params.id ? resolve('/[lang]/species/[id]', { lang, id: page.params.id }) : resolve('/[lang]', { lang });
</script>

<svelte:window onstorage={() => favorites.load()} />

<a class="skip" href="#content">{i18n.label('site.skip')}</a>

<header>
	<div class="wrap">
		<a class="name" href={resolve('/[lang]', { lang: data.lang })}>
			<strong>{i18n.label('site.name')}</strong>
			<span>{i18n.label('site.tagline')}</span>
		</a>
		<nav aria-label={i18n.label('site.language')}>
			{#each Object.entries(languages) as [lang, name] (lang)}
				<a
					{lang}
					href={inLanguage(lang as Lang)}
					aria-current={lang === data.lang ? 'true' : undefined}
					data-sveltekit-reset={false}
					onclick={() => write('language', lang)}>{name}</a
				>
			{/each}
		</nav>
	</div>
</header>

{@render children()}

<footer>
	<div class="wrap"><p>{i18n.label('site.footer')}</p></div>
</footer>

<style>
	.skip {
		position: absolute;
		top: -100px;
		left: 16px;
		z-index: 20;
		padding: 10px 16px;
		border-radius: 0 0 8px 8px;
		background: var(--ink);
		color: var(--paper);
	}
	.skip:focus {
		top: 0;
	}
	header .wrap {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		min-height: 68px;
	}
	.name {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 14px;
		padding-block: 8px;
		text-decoration: none;
	}
	strong {
		font-size: 23px;
		font-weight: 800;
	}
	.name span {
		color: var(--ink-soft);
		font-size: 15px;
	}
	nav {
		display: flex;
	}
	nav a {
		display: grid;
		place-items: center;
		min-height: 44px;
		padding: 0 12px;
		color: var(--ink-soft);
		font-weight: 600;
		text-decoration: none;
	}
	nav a[aria-current] {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 6px;
	}
	footer {
		margin-top: clamp(56px, 8vw, 104px);
		border-top: 1.5px solid var(--ink);
	}
	footer .wrap {
		padding-block: 24px 40px;
	}
	footer p {
		max-width: 80ch;
		color: var(--ink-soft);
		font-size: 15px;
	}
	@media (max-width: 520px) {
		.name span {
			display: none;
		}
	}
	@media (max-width: 370px) {
		header .wrap {
			gap: 8px;
		}
		strong {
			font-size: 19px;
		}
		nav a {
			padding: 0 7px;
			font-size: 16px;
		}
	}
</style>
