import type { iVector3 } from '../vector3.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const interpolation = {
  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (a: Readonly<iVector3>, b: Readonly<iVector3>, t: number, out?: iVector3): iVector3 =>
    writeVector(toThree(a, scratchA).lerp(toThree(b, scratchB), t), out),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: Readonly<iVector3>, target: Readonly<iVector3>, maxDelta: number, out?: iVector3): iVector3 => {
    const difference = toThree(target, scratchA).sub(toThree(current, scratchB));
    const distance = difference.length();

    if (distance <= maxDelta) return writeVector(target, out);

    return writeVector(difference.multiplyScalar(maxDelta / distance).add(scratchB), out);
  },
};
