<script lang="ts" module>
	const paths = {
		heart: 'M12 20.5C7 16.8 3 13.2 3 8.900 3 6.200 5.100 4 7.700 4c1.700 0 3.300.9 4.300 2.400C13 4.900 14.600 4 16.300 4 18.900 4 21 6.200 21 8.900c0 4.300-4 7.900-9 11.600Z',
		plus: 'M12 5v14M5 12h14',
		left: 'M15 5l-7 7 7 7',
		right: 'M9 5l7 7-7 7',
		down: 'M5 9l7 7 7-7',
		close: 'M6 6l12 12M18 6L6 18',
		search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM20 20l-4.800-4.800',
		male: 'M10 19.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM14 10l6-6M15 4h5v5',
		female: 'M12 14.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM12 14.500V21M8.500 18h7',
		filter: 'M4 6h16M7 12h10M10 18h4',
		check: 'M5 12.500l4.500 4.500L19 7.500'
	};
	export type IconName = keyof typeof paths;
</script>

<script lang="ts">
	let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2.2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"><path d={paths[name]} /></svg
>

<style>
	svg {
		flex: none;
	}
</style>
