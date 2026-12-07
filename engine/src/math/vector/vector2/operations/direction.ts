import type { iVector2 } from '../vector2.types';
import { first, second, read, write } from './shared';

export const direction = {
  /** A zero vector remains zero. */
  normalize: (value: Readonly<iVector2>, out?: iVector2): iVector2 => write(read(value, first).normalize(), out),

  dot: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => read(a, first).dot(read(b, second)),

  /** Signed scalar cross product. */
  cross: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => read(a, first).cross(read(b, second)),

  /** Unsigned angle in radians. Returns PI / 2 if either vector is zero. */
  angleBetween: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => {
    if ((a.x === 0 && a.y === 0) || (b.x === 0 && b.y === 0)) return Math.PI / 2;

    return read(a, first).angleTo(read(b, second));
  },
};
