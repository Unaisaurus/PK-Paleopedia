import { SvelteSet } from 'svelte/reactivity';
import { read, write } from './storage.ts';

/** The IDs of the user's favorite species, kept between visits. */
class Favorites {
	#ids = new SvelteSet<string>();

	/** Called once the page is running in a browser, and when another tab changes the list. */
	load() {
		const saved = read<string[]>('favorites');
		this.#ids.clear();
		if (Array.isArray(saved)) for (const id of saved) this.#ids.add(id);
	}

	has(id: string) {
		return this.#ids.has(id);
	}

	toggle(id: string) {
		if (!this.#ids.delete(id)) this.#ids.add(id);
		write('favorites', [...this.#ids]);
	}
}

export const favorites = new Favorites();
