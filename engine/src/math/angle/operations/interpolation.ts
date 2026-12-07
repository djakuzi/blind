import { Scalar } from '../../scalar';
import { normalization } from './normalization';

const { normalize, difference } = normalization;

export const interpolation = {
  /** Shortest-path interpolation; allows extrapolation. Returns a normalized angle. */
  lerp: (from: number, to: number, t: number): number => normalize(normalize(from) + difference(from, to) * t),

  /** Requires a non-negative maxDelta in radians. Returns a normalized angle without overshooting. */
  moveTowards: (current: number, target: number, maxDelta: number): number =>
    normalize(normalize(current) + Scalar.moveTowards(0, difference(current, target), maxDelta)),
};
