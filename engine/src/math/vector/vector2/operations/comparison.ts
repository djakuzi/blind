import { isWithinTolerance } from '../../../helpers/tolerance';
import type { iVector2 } from '../vector2.types';

export const comparison = {
  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector2>, b: Readonly<iVector2>, epsilon: number): boolean =>
    isWithinTolerance(a.x - b.x, epsilon) && isWithinTolerance(a.y - b.y, epsilon),
};
