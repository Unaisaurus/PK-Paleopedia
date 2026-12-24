<!-- Shows a short explanation when its content is hovered, focused or tapped. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** What the tip says. */
		text: string;
		/** A smaller second line. */
		note?: string;
		/** Name for screen readers, when the content isn't readable text. */
		label?: string;
		class?: string;
		children: Snippet;
	}
	let { text, note, label, class: className = '', children }: Props = $props();

	const id = $props.id();
	let anchor: HTMLButtonElement;
	let tip: HTMLElement;
	let open = $state(false);

	function show() {
		if (open) return;
		tip.showPopover();
		open = true;
		place();
	}

	/** Above the content if there's room, or else below it. */
	function place() {
		if (!open) return;
		const at = anchor.getBoundingClientRect();
		const own = tip.getBoundingClientRect();
		const left = Math.min(Math.max(8, at.left + (at.width - own.width) / 2), document.documentElement.clientWidth - own.width - 8);
		const above = at.top - own.height - 8;
		tip.style.left = `${left}px`;
		tip.style.top = `${above < 8 ? at.bottom + 8 : above}px`;
	}

	function hide() {
		if (!open) return;
		tip.hidePopover();
		open = false;
	}
</script>

<svelte:window
	onscrollcapture={place}
	onresize={place}
	onpointerdown={(e) => open && !anchor.contains(e.target as Node) && hide()}
	onkeydown={(e) => e.key === 'Escape' && hide()}
/>

<button
	bind:this={anchor}
	type="button"
	class={className}
	aria-label={label}
	aria-describedby={id}
	onpointerenter={(e) => e.pointerType === 'mouse' && show()}
	onpointerleave={(e) => e.pointerType === 'mouse' && hide()}
	onfocus={() => anchor.matches(':focus-visible') && show()}
	onblur={hide}
	onclick={(e) => {
		// A mouse has already opened it by hovering, so only taps and keys switch it.
		if ((e as unknown as PointerEvent).pointerType === 'mouse') show();
		else if (open) hide();
		else show();
	}}
>
	{@render children()}
</button>
<span bind:this={tip} {id} role="tooltip" popover="manual">
	{text}
	{#if note}<small>{note}</small>{/if}
</span>

<style>
	button {
		padding: 0;
		border: 0;
		background: none;
		text-align: inherit;
	}
	[role='tooltip'] {
		position: fixed;
		inset: auto;
		max-width: min(300px, calc(100vw - 16px));
		margin: 0;
		padding: 9px 13px 10px;
		border: 0;
		border-radius: 8px;
		background: var(--ink);
		color: var(--paper);
		font: 500 15px/1.4 var(--sans);
		pointer-events: none;
	}
	small {
		display: block;
		margin-top: 2px;
		font-size: 13px;
		opacity: 0.8;
		overflow-wrap: anywhere;
	}
</style>
