import { forSex, type Range, type Sex, type Species } from '../data/merge.ts';
import { between } from './types.ts';

/** Length and height grow evenly with size. Weight grows with its cube. */
export function adultMeasurements(species: Pick<Species, 'size'>, sex: Sex, size: number) {
	const ranges = forSex(species.size, sex);
	return {
		length: ranges?.length && between(...ranges.length, size),
		height: ranges?.height && between(...ranges.height, size),
		weight: ranges?.weight && between(...cubeRoots(ranges.weight), size) ** 3
	};
}

/** The reverse: how big an adult is, from 0 to 1, judging by its weight. */
export function sizeFromWeight(species: Pick<Species, 'size'>, sex: Sex, weight: number) {
	const range = forSex(species.size, sex)?.weight;
	if (!range) return undefined;
	const [smallest, largest] = cubeRoots(range);
	return (Math.cbrt(weight) - smallest) / (largest - smallest);
}

const cubeRoots = ([from, to]: Range): Range => [Math.cbrt(from), Math.cbrt(to)];
