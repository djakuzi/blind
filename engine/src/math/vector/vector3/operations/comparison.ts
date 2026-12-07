import { Scalar } from '../../../scalar';
import type { iVector3 } from '../vector3.types';

export const comparison = {
  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector3>, b: Readonly<iVector3>, epsilon: number): boolean =>
    Scalar.approximatelyEqual(a.x, b.x, epsilon) &&
    Scalar.approximatelyEqual(a.y, b.y, epsilon) &&
    Scalar.approximatelyEqual(a.z, b.z, epsilon),
};
