<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { favorites } from '#lib/state/favorites.svelte.ts';
	import Icon from './Icon.svelte';

	let { id, name }: { id: string; name: string } = $props();
	const i18n = getI18n();
	const on = $derived(favorites.has(id));
</script>

<button
	type="button"
	class={['round', { on }]}
	aria-pressed={on}
	aria-label={i18n.label(on ? 'favorite.remove' : 'favorite.add', { name })}
	onclick={() => favorites.toggle(id)}><Icon name="heart" size={22} /></button
>

<style>
	button {
		border-color: transparent;
		background: var(--paper);
		color: var(--ink);
	}
	.on {
		color: var(--heart);
	}
	.on :global(svg) {
		fill: currentColor;
	}
</style>
