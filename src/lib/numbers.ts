export const between = (from: number, to: number, position: number) => from + (to - from) * position;

/** How many decimals a number has, ignoring the tiny errors that computers make with them. */
export const decimals = (n: number) => String(Number(n.toFixed(3))).split('.')[1]?.length ?? 0;
