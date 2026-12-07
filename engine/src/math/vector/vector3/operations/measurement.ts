import { Scalar } from '../../../scalar';
import type { iVector3 } from '../vector3.types';
import { first, second, read, write } from './shared';

export const measurement = {
  length: (value: Readonly<iVector3>): number => read(value, first).length(),

  lengthSquared: (value: Readonly<iVector3>): number => read(value, first).lengthSq(),

  distance: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => read(a, first).distanceTo(read(b, second)),

  distanceSquared: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => read(a, first).distanceToSquared(read(b, second)),

  /** Requires 0 <= min <= max. A zero vector remains zero. */
  clampLength: (value: Readonly<iVector3>, min: number, max: number, out?: iVector3): iVector3 =>
    write(read(value, first).clampLength(min, max), out),

  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector3>, b: Readonly<iVector3>, epsilon: number): boolean =>
    Scalar.approximatelyEqual(a.x, b.x, epsilon) &&
    Scalar.approximatelyEqual(a.y, b.y, epsilon) &&
    Scalar.approximatelyEqual(a.z, b.z, epsilon),
};
