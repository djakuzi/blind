import { isWithinTolerance } from '../../../helpers/tolerance';
import type { iVector3 } from '../vector3.types';

export const comparison = {
  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector3>, b: Readonly<iVector3>, epsilon: number): boolean =>
    isWithinTolerance(a.x - b.x, epsilon) &&
    isWithinTolerance(a.y - b.y, epsilon) &&
    isWithinTolerance(a.z - b.z, epsilon),
};
