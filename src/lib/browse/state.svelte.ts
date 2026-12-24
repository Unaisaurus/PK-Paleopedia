import { emptyQuery, type Sort } from './browse.ts';

/** What the browse page is showing. It lives here so that it's still there after visiting a species. */
export const browsing = $state({ query: emptyQuery(), sort: 'name-up' as Sort });
