<!-- Opens the list of parks. My Parks isn't built yet, so for now it says so. -->
<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Dialog from './Dialog.svelte';
	import Icon from './Icon.svelte';

	let { name, compact = false }: { name: string; compact?: boolean } = $props();
	const i18n = getI18n();
	let dialog: Dialog;
</script>

<button
	type="button"
	class={compact ? 'round' : 'button solid'}
	aria-label={compact ? i18n.label('park.add-named', { name }) : undefined}
	onclick={() => dialog.show()}
>
	<Icon name="plus" />
	{#if !compact}{i18n.label('park.add')}{/if}
</button>
<Dialog bind:this={dialog} title={i18n.label('park.soon-title')}>
	<p>{i18n.label('park.soon-text', { name })}</p>
</Dialog>
