import type { iVector2 } from '../vector2.types';
import { first, second, read, write } from './shared';

export const interpolation = {
  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (a: Readonly<iVector2>, b: Readonly<iVector2>, t: number, out?: iVector2): iVector2 =>
    write(read(a, first).lerp(read(b, second), t), out),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: Readonly<iVector2>, target: Readonly<iVector2>, maxDelta: number, out?: iVector2): iVector2 => {
    const difference = read(target, first).sub(read(current, second));
    const distance = difference.length();

    if (distance <= maxDelta) return write(target, out);

    return write(difference.multiplyScalar(maxDelta / distance).add(second), out);
  },
};
