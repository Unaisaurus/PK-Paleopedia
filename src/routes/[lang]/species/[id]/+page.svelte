<script lang="ts">
	import Profile from '#lib/profile/Profile.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<!-- Every species starts afresh, with its own skin and calculators. -->
{#key data.species.id}
	<Profile species={data.species} />
{/key}
