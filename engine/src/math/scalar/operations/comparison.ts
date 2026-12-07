export const comparison = {
  /** Absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: number, b: number, epsilon: number): boolean => Math.abs(a - b) <= epsilon,
};
