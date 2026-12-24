<!-- For addresses that match no page at all. The language comes from the address, if it has one. -->
<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '#lib/components/NotFound.svelte';
	import { I18n, loadTexts, setI18n } from '#lib/i18n/i18n.ts';

	const lang = $derived(page.url.pathname.split('/').includes('eu') ? 'eu' : 'en');
	let basque = $state.raw<Record<string, string>>({});
	$effect(() => {
		loadTexts(lang).then((texts) => (basque = texts));
	});
	setI18n(new I18n(() => ({ lang, basque })));
</script>

<NotFound />
