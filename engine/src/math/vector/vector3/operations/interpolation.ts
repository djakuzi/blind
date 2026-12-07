import type { iVector3 } from '../vector3.types';
import { first, second, read, write } from './shared';

export const interpolation = {
  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (a: Readonly<iVector3>, b: Readonly<iVector3>, t: number, out?: iVector3): iVector3 =>
    write(read(a, first).lerp(read(b, second), t), out),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: Readonly<iVector3>, target: Readonly<iVector3>, maxDelta: number, out?: iVector3): iVector3 => {
    const difference = read(target, first).sub(read(current, second));
    const distance = difference.length();

    if (distance <= maxDelta) return write(target, out);

    return write(difference.multiplyScalar(maxDelta / distance).add(second), out);
  },
};
