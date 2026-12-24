import type { Sex } from '../data/merge.ts';

/** One animal, described the way the calculators need it. */
export interface Animal {
	sex: Sex;
	/** The percentage the game shows, where 100 is an adult. */
	maturity: number;
	/** 0 is the smallest an animal of this species can be, 1 is the largest. */
	size: number;
	/** ID of a mutation. An animal can only have one. */
	mutation?: string;
}

export interface Population {
	males: number;
	females: number;
}

/** Why a result can't be given yet. Each one has an explanation in labels.yaml, under "pending". */
export type PendingReason = 'no-data' | 'young-rating' | 'mutation-cost' | 'grouping-rules';

/**
 * Every calculator returns one of these, so the page can always say how far to trust a number:
 * - "confirmed": the rule was compared with the game for this very species (see "checks" in its file)
 * - "estimate": worked out from measurements, or from a rule that was only checked for other species
 * - "pending": the rule isn't known, so there's no number
 */
export type Result<T = number> =
	| { status: 'confirmed' | 'estimate'; value: T }
	| { status: 'pending'; reason: PendingReason };

export const pending = (reason: PendingReason) => ({ status: 'pending', reason }) as const;

export const between = (from: number, to: number, position: number) => from + (to - from) * position;
