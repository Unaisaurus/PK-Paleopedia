declare module '*.yaml' {
	const data: any;
	export default data;
}

declare module '*.csv' {
	/** Basque text by text ID. */
	const translations: Record<string, string>;
	export default translations;
}
