<script lang="ts">
	import type { Sex } from '#lib/data/index.ts';
	import { getI18n } from '#lib/i18n/i18n.ts';
	import Icon from './Icon.svelte';

	let { sex = $bindable() }: { sex: Sex } = $props();
	const i18n = getI18n();
	const id = $props.id();
</script>

<fieldset>
	<legend>{i18n.label('calculator.sex')}</legend>
	<div class="choices">
		{#each ['male', 'female'] as const as option (option)}
			<label>
				<input type="radio" name={id} value={option} bind:group={sex} />
				<Icon name={option} />{i18n.label(`calculator.${option}`)}
			</label>
		{/each}
	</div>
</fieldset>
