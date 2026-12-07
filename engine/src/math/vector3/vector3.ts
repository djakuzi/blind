import { creation } from './operations/creation';
import { arithmetic } from './operations/arithmetic';
import { measurement } from './operations/measurement';
import { comparison } from './operations/comparison';
import { direction } from './operations/direction';
import { interpolation } from './operations/interpolation';

/**
 * Operations on finite vector components.
 * Inputs are not mutated unless explicitly supplied as out.
 * Vector results are plain objects; out may alias either input.
 */
export const Vector3 = {
  ...creation,
  ...arithmetic,
  ...measurement,
  ...comparison,
  ...direction,
  ...interpolation,
};
