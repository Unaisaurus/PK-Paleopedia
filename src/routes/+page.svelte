<!-- The bare address. Sends people to the language they chose last time, or else to the one their browser prefers. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { isLang, languages, type Lang } from '#lib/i18n/i18n.ts';
	import { read } from '#lib/state/storage.ts';

	onMount(() => {
		const saved = read<string>('language');
		const preferred = navigator.languages.map((tag) => tag.split('-')[0]!).find(isLang);
		goto(resolve('/[lang]', { lang: saved && isLang(saved) ? saved : (preferred ?? 'en') }), { replace: true });
	});
</script>

<svelte:head><title>PK Paleopedia</title></svelte:head>

<main class="wrap">
	{#each Object.entries(languages) as [lang, name] (lang)}
		<a class="button" {lang} href={resolve('/[lang]', { lang: lang as Lang })}>{name}</a>
	{/each}
</main>

<style>
	main {
		display: flex;
		justify-content: center;
		gap: 12px;
		padding-block: 30vh;
	}
</style>
