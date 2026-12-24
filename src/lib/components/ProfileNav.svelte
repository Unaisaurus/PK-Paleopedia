<!--
	The way around a profile, drawn as a drill core: one layer of rock per section, filling with colour as you go down.
	On small screens it's a bar that stays at the top and opens into the same list.
-->
<script lang="ts">
	import { getI18n } from '#lib/i18n/i18n.ts';
	import type { Section } from '#lib/profile/sections.ts';
	import Icon from './Icon.svelte';

	let { sections }: { sections: Section[] } = $props();
	const i18n = getI18n();
	const title = (section: Section) => i18n.label(`section.${section.id}`);

	let current = $state(0);
	let menu: HTMLDetailsElement;

	/** The current section is the last one whose top has passed the upper third of the screen. */
	function update() {
		const line = innerHeight / 3;
		const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
		const passed = sections.findLastIndex((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) < line);
		current = atEnd ? sections.length - 1 : Math.max(0, passed);
	}
</script>

<svelte:window
	onscroll={update}
	onresize={update}
	onclick={(e) => !menu.contains(e.target as Node) && (menu.open = false)}
	onkeydown={(e) => e.key === 'Escape' && (menu.open = false)}
/>

{#snippet links()}
	<ol>
		{#each sections as section, i (section.id)}
			<li class={{ reached: i <= current }}>
				<a href="#{section.id}" aria-current={i === current ? 'true' : undefined} onclick={() => (menu.open = false)}>
					<span class="layer" style:--rock="var(--rock-{section.rock})"></span>{title(section)}
				</a>
			</li>
		{/each}
	</ol>
{/snippet}

<nav class="core" aria-label={i18n.label('profile.sections')}>{@render links()}</nav>

<nav class="bar" aria-label={i18n.label('profile.sections')}>
	<details bind:this={menu}>
		<summary>
			<span class="where">{title(sections[current]!)}</span>
			<Icon name="down" />
			<span class="progress" aria-hidden="true">
				{#each sections as section, i (section.id)}<i class={{ reached: i <= current }}></i>{/each}
			</span>
		</summary>
		{@render links()}
	</details>
</nav>

<style>
	a {
		display: flex;
		align-items: center;
		gap: 14px;
		color: var(--ink-soft);
		line-height: 1.2;
		text-decoration: none;
	}
	a[aria-current] {
		color: var(--ink);
		font-weight: 750;
	}
	@media (hover: hover) {
		a:hover {
			color: var(--ink);
			text-decoration: underline;
		}
	}
	.layer {
		position: relative;
		flex: none;
		align-self: stretch;
		width: 46px;
		transition: background 0.2s;
	}
	.layer::before {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--ink-soft);
		opacity: 0.55;
		mask: var(--rock) 0 0;
	}
	.reached .layer {
		background: var(--field);
	}
	.reached .layer::before {
		background: var(--field-ink);
	}

	.core {
		position: sticky;
		top: 28px;
		/* Without this it's as tall as the page, and has no room to stay in view. */
		align-self: start;
	}
	.core ol {
		display: grid;
		grid-auto-rows: minmax(46px, 1fr);
		height: min(600px, calc(100dvh - 56px));
	}
	.core a {
		height: 100%;
	}
	.core .layer {
		border: solid var(--ink);
		border-width: 1.5px 1.5px 0;
	}
	.core li:first-child .layer {
		border-radius: 23px 23px 0 0 / 9px 9px 0 0;
	}
	.core li:last-child .layer {
		border-bottom-width: 1.5px;
		border-radius: 0 0 23px 23px / 0 0 9px 9px;
	}
	.core li:first-child .layer::before,
	.core li:last-child .layer::before {
		border-radius: inherit;
	}

	.bar {
		display: none;
		position: sticky;
		top: 0;
		z-index: 10;
		border-bottom: 1.5px solid var(--ink);
		background: var(--paper);
	}
	summary {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		min-height: 54px;
		padding: 0 clamp(16px, 4vw, 40px);
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	.where {
		font-size: 18px;
		font-weight: 700;
	}
	details[open] summary > :global(svg) {
		rotate: 180deg;
	}
	.progress {
		grid-column: 1 / -1;
		display: flex;
		gap: 2px;
		height: 6px;
		margin-inline: calc(-1 * clamp(16px, 4vw, 40px));
	}
	i {
		flex: 1;
		background: var(--wash);
	}
	i.reached {
		background: var(--mark);
	}
	.bar ol {
		max-height: calc(100dvh - 60px);
		padding: 8px clamp(16px, 4vw, 40px) 16px;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.bar a {
		min-height: 48px;
	}
	.bar .layer {
		height: 48px;
	}

	@media (max-width: 960px) {
		.core {
			display: none;
		}
		.bar {
			display: block;
		}
	}
</style>
