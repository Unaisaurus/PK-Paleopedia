<!-- The information card for a disease or an injury. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { shared } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Dialog from './Dialog.svelte';
	import Pending from './Pending.svelte';
	import Picture from './Picture.svelte';

	const i18n = getI18n();
	let dialog: Dialog;
	let id = $state<string>();
	const ailment = $derived(id ? shared.ailments[id] : undefined);

	export async function show(chosen: string) {
		id = chosen;
		await tick();
		dialog.show();
	}
</script>

<Dialog bind:this={dialog} title={i18n.term('ailments', id) ?? ''}>
	{#if id && ailment}
		<p class="category">{i18n.term('ailment-categories', ailment.category)}</p>
		<Picture path="ailments/{id}" label={i18n.label('image.ailment', { name: i18n.term('ailments', id) })} />
		<dl>
			<dt>{i18n.label('health.about')}</dt>
			<dd>{#if ailment.description}{i18n.description('ailments', id)}{:else}<Pending />{/if}</dd>
			<dt>{i18n.label('health.leads-to')}</dt>
			<dd>{#if ailment.leadsTo}{i18n.terms('ailments', ailment.leadsTo) ?? '—'}{:else}<Pending />{/if}</dd>
			<dt>{i18n.label('health.treatment')}</dt>
			<dd>{#if ailment.treatment}{i18n.text(`ailments.${id}.treatment`, ailment.treatment)}{:else}<Pending />{/if}</dd>
		</dl>
	{/if}
</Dialog>

<style>
	.category {
		margin: -8px 0 16px;
		color: var(--ink-soft);
	}
	dl {
		margin-top: 18px;
	}
	dt {
		margin-top: 14px;
		font-weight: 700;
	}
	dd {
		margin-top: 2px;
	}
</style>
