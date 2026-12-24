/**
 * The sections of a species profile, in order. To add, remove or move one, change this list.
 * Each needs a name under "section" in labels.yaml.
 */
import type { Component } from 'svelte';
import type { Species } from '#lib/data/index.ts';
import type { SharedPopulation } from '#lib/state/population.svelte.ts';
import Breeding from './sections/Breeding.svelte';
import Ecology from './sections/Ecology.svelte';
import Feeding from './sections/Feeding.svelte';
import Gallery from './sections/Gallery.svelte';
import Habitat from './sections/Habitat.svelte';
import Health from './sections/Health.svelte';
import Management from './sections/Management.svelte';
import Nigel from './sections/Nigel.svelte';
import Overview from './sections/Overview.svelte';
import Size from './sections/Size.svelte';
import Social from './sections/Social.svelte';

export interface SectionProps {
	species: Species;
	/** The males and females being planned for. Sections that use it stay in step with each other. */
	population: SharedPopulation;
}

export interface Section {
	id: string;
	/** The rock layer it's drawn as, from src/lib/rocks. */
	rock: string;
	component: Component<SectionProps>;
	/** Sections that make no sense for Vivarium animals are left out of their profiles. */
	vivarium?: false;
}

const sections: Section[] = [
	{ id: 'overview', rock: 'soil', component: Overview },
	{ id: 'size', rock: 'siltstone', component: Size },
	{ id: 'management', rock: 'conglomerate', component: Management },
	{ id: 'habitat', rock: 'limestone', component: Habitat },
	{ id: 'feeding', rock: 'sandstone', component: Feeding },
	{ id: 'social', rock: 'shale', component: Social, vivarium: false },
	{ id: 'breeding', rock: 'chalk', component: Breeding },
	{ id: 'ecology', rock: 'tuff', component: Ecology },
	{ id: 'health', rock: 'gypsum', component: Health },
	{ id: 'nigel', rock: 'marl', component: Nigel },
	{ id: 'gallery', rock: 'granite', component: Gallery }
];

export const sectionsFor = (species: Species) => sections.filter((s) => !species.vivarium || s.vivarium !== false);
