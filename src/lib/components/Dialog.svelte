<!-- A small card over the page. Closes with its button, the Escape key or a tap outside. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Icon from './Icon.svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
	const i18n = getI18n();
	const id = $props.id();
	let dialog: HTMLDialogElement;
	let open = $state(false);

	export function show() {
		open = true;
		dialog.showModal();
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	aria-labelledby={id}
	onclose={() => (open = false)}
	onclick={(e) => e.target === dialog && dialog.close()}
>
	{#if open}
		<header>
			<h2 {id}>{title}</h2>
			<button type="button" class="round" aria-label={i18n.label('site.close')} onclick={() => dialog.close()}>
				<Icon name="close" />
			</button>
		</header>
		{@render children()}
	{/if}
</dialog>

<style>
	dialog {
		text-align: left;
	}
	header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 14px;
	}
	h2 {
		font-size: 26px;
	}
	button {
		flex: none;
		margin: -6px -8px 0 0;
		border-color: transparent;
	}
</style>
