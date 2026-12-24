<script lang="ts">
	import { resolve } from '$app/paths';
	import { getI18n } from '#lib/i18n/i18n.ts';
	const i18n = getI18n();
</script>

<svelte:head><title>{i18n.label('not-found.title')} · {i18n.label('site.name')}</title></svelte:head>

<main id="content" class="wrap">
	<h1>{i18n.label('not-found.title')}</h1>
	<p>{i18n.label('not-found.text')}</p>
	<a class="button solid" href={resolve('/[lang]', { lang: i18n.lang })}>{i18n.label('not-found.link')}</a>
</main>

<style>
	main {
		padding-block: clamp(60px, 14vh, 140px);
	}
	h1 {
		font-size: clamp(34px, 5vw, 52px);
	}
	p {
		margin: 14px 0 28px;
		font-size: 19px;
	}
</style>
