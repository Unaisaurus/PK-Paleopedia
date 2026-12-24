<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	const i18n = getI18n();
</script>

<span>{i18n.label('site.pending')}</span>

<style>
	span {
		padding: 1px 9px 2px;
		border: 1.5px dashed var(--ink-soft);
		border-radius: 6px;
		color: var(--ink-soft);
		font: 550 15px/1.4 var(--sans);
		white-space: nowrap;
	}
</style>
