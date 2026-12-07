import { conversion } from './operations/conversion';
import { normalization } from './operations/normalization';
import { interpolation } from './operations/interpolation';
import { movement } from './operations/movement';

/**
 * Operations on finite angles in radians, except explicit degree conversions.
 * Shortest-path operations resolve half-turn ties to -PI.
 */
export const Angle = {
  ...conversion,
  ...normalization,
  ...interpolation,
  ...movement,
};
