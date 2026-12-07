import { isWithinTolerance } from '../../../helpers/tolerance';

export const comparison = {
  /** Absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: number, b: number, epsilon: number): boolean => isWithinTolerance(a - b, epsilon),
};
