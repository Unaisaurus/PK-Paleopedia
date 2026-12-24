<!-- One calculated number: what it is, its value, and how far to trust it. -->
<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import type { Result } from '#lib/calculators/types.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Status from './Status.svelte';

	interface Props {
		/** Key of its name in labels.yaml. */
		label: string;
		result: Result<T>;
		show: (value: T) => string;
		/** Something to go right below the value, such as a bar. */
		children?: Snippet;
	}
	let { label, result, show, children }: Props = $props();
	const i18n = getI18n();
</script>

<div>
	<p class="label">{i18n.label(label)}</p>
	<output>{result.status === 'pending' ? '—' : show(result.value)}</output>
	{@render children?.()}
	<Status {result} />
</div>

<style>
	div {
		display: grid;
		align-content: start;
		gap: 4px;
	}
	.label {
		color: var(--ink-soft);
	}
	output {
		font-size: var(--result-size, 34px);
		font-weight: 750;
		line-height: 1.1;
	}
</style>
