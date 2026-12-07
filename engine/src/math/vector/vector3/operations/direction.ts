import type { iVector3 } from '../vector3.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const direction = {
  /** A zero vector remains zero. */
  normalize: (value: Readonly<iVector3>, out?: iVector3): iVector3 => writeVector(toThree(value, scratchA).normalize(), out),

  dot: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => toThree(a, scratchA).dot(toThree(b, scratchB)),

  /** Right-handed vector cross product. */
  cross: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 =>
    writeVector(toThree(a, scratchA).cross(toThree(b, scratchB)), out),

  /** Unsigned angle in radians. Returns PI / 2 if either vector is zero. */
  angleBetween: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => {
    if ((a.x === 0 && a.y === 0 && a.z === 0) || (b.x === 0 && b.y === 0 && b.z === 0)) return Math.PI / 2;

    return toThree(a, scratchA).angleTo(toThree(b, scratchB));
  },
};
