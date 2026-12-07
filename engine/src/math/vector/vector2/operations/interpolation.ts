import type { iVector2 } from '../vector2.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const interpolation = {
  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (a: Readonly<iVector2>, b: Readonly<iVector2>, t: number, out?: iVector2): iVector2 =>
    writeVector(toThree(a, scratchA).lerp(toThree(b, scratchB), t), out),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: Readonly<iVector2>, target: Readonly<iVector2>, maxDelta: number, out?: iVector2): iVector2 => {
    const difference = toThree(target, scratchA).sub(toThree(current, scratchB));
    const distance = difference.length();

    if (distance <= maxDelta) return writeVector(target, out);

    return writeVector(difference.multiplyScalar(maxDelta / distance).add(scratchB), out);
  },
};
