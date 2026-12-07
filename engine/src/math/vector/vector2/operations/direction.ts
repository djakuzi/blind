import type { iVector2 } from '../vector2.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const direction = {
  /** A zero vector remains zero. */
  normalize: (value: Readonly<iVector2>, out?: iVector2): iVector2 => writeVector(toThree(value, scratchA).normalize(), out),

  dot: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => toThree(a, scratchA).dot(toThree(b, scratchB)),

  /** Signed scalar cross product. */
  cross: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => toThree(a, scratchA).cross(toThree(b, scratchB)),

  /** Unsigned angle in radians. Returns PI / 2 if either vector is zero. */
  angleBetween: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => {
    if ((a.x === 0 && a.y === 0) || (b.x === 0 && b.y === 0)) return Math.PI / 2;

    return toThree(a, scratchA).angleTo(toThree(b, scratchB));
  },
};
