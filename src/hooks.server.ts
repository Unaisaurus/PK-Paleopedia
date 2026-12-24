import type { Handle } from '@sveltejs/kit/hooks';

/** Writes each page's language into its <html> tag. */
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', event.params.lang ?? 'en') });
