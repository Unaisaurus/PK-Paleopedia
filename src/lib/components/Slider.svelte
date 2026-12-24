<!-- A named slider. What goes next to its name, such as the chosen value, is its content. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label: string;
		value: number;
		max: number;
		step?: number;
		/** Values that get a small mark under the slider. */
		marks?: number[];
		/** The chosen value in words, for screen readers. */
		text?: string;
		children: Snippet;
	}
	let { label, value = $bindable(), max, step = 1, marks, text, children }: Props = $props();
	const id = $props.id();
</script>

<div>
	<label for={id}>{label}</label>
	<div class="value">{@render children()}</div>
	<input {id} type="range" min="0" {max} {step} list={marks && `${id}-marks`} aria-valuetext={text} bind:value />
	{#if marks}
		<datalist id="{id}-marks">
			{#each marks as mark (mark)}<option value={mark}></option>{/each}
		</datalist>
	{/if}
</div>

<style>
	div {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		align-content: start;
		gap: 0 16px;
	}
	label {
		font-weight: 650;
	}
	.value {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		min-height: 44px;
	}
	input {
		grid-column: 1 / -1;
		width: 100%;
		height: 40px;
		margin: 0;
		accent-color: var(--mark);
		cursor: pointer;
	}
</style>
