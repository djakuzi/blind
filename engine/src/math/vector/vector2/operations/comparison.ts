import { Scalar } from '../../../scalar';
import type { iVector2 } from '../vector2.types';

export const comparison = {
  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector2>, b: Readonly<iVector2>, epsilon: number): boolean =>
    Scalar.approximatelyEqual(a.x, b.x, epsilon) && Scalar.approximatelyEqual(a.y, b.y, epsilon),
};
