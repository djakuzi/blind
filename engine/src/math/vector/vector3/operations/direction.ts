import type { iVector3 } from '../vector3.types';
import { first, second, read, write } from './shared';

export const direction = {
  /** A zero vector remains zero. */
  normalize: (value: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(value, first).normalize(), out),

  dot: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => read(a, first).dot(read(b, second)),

  /** Right-handed vector cross product. */
  cross: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(a, first).cross(read(b, second)), out),

  /** Unsigned angle in radians. Returns PI / 2 if either vector is zero. */
  angleBetween: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => {
    if ((a.x === 0 && a.y === 0 && a.z === 0) || (b.x === 0 && b.y === 0 && b.z === 0)) return Math.PI / 2;

    return read(a, first).angleTo(read(b, second));
  },
};
