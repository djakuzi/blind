import { moveTowards } from '../../../helpers/movement';
import { normalize, difference } from '../helpers/normalization';

export const movement = {
  /** Requires a non-negative maxDelta in radians. Returns a normalized angle without overshooting. */
  moveTowards: (current: number, target: number, maxDelta: number): number =>
    normalize(normalize(current) + moveTowards(0, difference(current, target), maxDelta)),
};
