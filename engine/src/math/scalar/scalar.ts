import { range } from './operations/range';
import { interpolation } from './operations/interpolation';
import { comparison } from './operations/comparison';

/**
 * Operations on finite numbers. The caller is responsible for valid arguments.
 * Results are not rounded or clamped unless the operation requires it.
 */
export const Scalar = {
  ...range,
  ...interpolation,
  ...comparison,
};
