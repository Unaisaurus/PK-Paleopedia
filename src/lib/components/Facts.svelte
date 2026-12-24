<!-- A list of names and values. A value that isn't known yet shows as "Pending". -->
<script lang="ts" module>
	/** field is the name's key under "field" in labels.yaml. */
	export type Fact = [field: string, value: string | undefined];
</script>

<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import { image } from '#lib/images.ts';
	import Pending from './Pending.svelte';

	/** wide puts them side by side and larger, for the few that matter most. */
	let { facts, wide = false }: { facts: Fact[]; wide?: boolean } = $props();
	const i18n = getI18n();
</script>

<dl class={{ wide }}>
	{#each facts as [field, value] (field)}
		<div>
			<dt>
				{#if image(`icons/fields/${field}`)}<img src={image(`icons/fields/${field}`)} alt="" />{/if}{i18n.label(`field.${field}`)}
			</dt>
			<dd>{#if value === undefined}<Pending />{:else}{value}{/if}</dd>
		</div>
	{/each}
</dl>

<style>
	/* Dotted lines lead the eye from name to value, as in a printed guide. */
	div {
		display: flex;
		align-items: baseline;
		gap: 8px;
		padding: 7px 0;
	}
	dt {
		flex: none;
		max-width: 60%;
		color: var(--ink-soft);
	}
	/* Some fields have an icon in the game, such as the crown for Herd Leader. */
	dt img {
		display: inline-block;
		width: 22px;
		height: 22px;
		margin-right: 8px;
		object-fit: contain;
		vertical-align: -5px;
	}
	dd {
		display: flex;
		flex: 1;
		align-items: baseline;
		justify-content: flex-end;
		gap: 8px;
		min-width: 0;
		font-weight: 650;
		text-align: right;
	}
	dd::before {
		content: '';
		flex: 1;
		min-width: 12px;
		border-bottom: 2px dotted var(--line);
	}
	.wide {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
		gap: 16px 32px;
	}
	.wide div {
		display: block;
		padding: 0;
	}
	.wide dd {
		display: block;
		margin-top: 2px;
		font-size: 26px;
		font-weight: 750;
		line-height: 1.2;
		text-align: left;
	}
	.wide dd::before {
		content: none;
	}
</style>
