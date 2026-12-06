import { Vector2 as ThreeVector2 } from 'three/src/math/Vector2.js';
import { Scalar } from '../scalar';
import type { iVector2 } from './vector2.types';

const first = new ThreeVector2();
const second = new ThreeVector2();

const read = (value: Readonly<iVector2>, target: ThreeVector2): ThreeVector2 => target.set(value.x, value.y);

const write = (value: Readonly<iVector2>, out: iVector2 = { x: 0, y: 0 }): iVector2 => {
  out.x = value.x;
  out.y = value.y;

  return out;
};

/**
 * Operations on finite vector components.
 * Inputs are not mutated unless explicitly supplied as out.
 * Vector results are plain objects; out may alias either input.
 */
export const Vector2 = {
  create: (x = 0, y = 0, out?: iVector2): iVector2 => write(first.set(x, y), out),

  copy: (value: Readonly<iVector2>, out?: iVector2): iVector2 => write(value, out),

  add: (a: Readonly<iVector2>, b: Readonly<iVector2>, out?: iVector2): iVector2 => write(read(a, first).add(read(b, second)), out),

  subtract: (a: Readonly<iVector2>, b: Readonly<iVector2>, out?: iVector2): iVector2 => write(read(a, first).sub(read(b, second)), out),

  scale: (value: Readonly<iVector2>, factor: number, out?: iVector2): iVector2 => write(read(value, first).multiplyScalar(factor), out),

  addScaled: (a: Readonly<iVector2>, b: Readonly<iVector2>, factor: number, out?: iVector2): iVector2 =>
    write(read(a, first).addScaledVector(read(b, second), factor), out),

  length: (value: Readonly<iVector2>): number => read(value, first).length(),

  lengthSquared: (value: Readonly<iVector2>): number => read(value, first).lengthSq(),

  distance: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => read(a, first).distanceTo(read(b, second)),

  distanceSquared: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => read(a, first).distanceToSquared(read(b, second)),

  /** A zero vector remains zero. */
  normalize: (value: Readonly<iVector2>, out?: iVector2): iVector2 => write(read(value, first).normalize(), out),

  dot: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => read(a, first).dot(read(b, second)),

  /** Signed scalar cross product. */
  cross: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => read(a, first).cross(read(b, second)),

  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (a: Readonly<iVector2>, b: Readonly<iVector2>, t: number, out?: iVector2): iVector2 =>
    write(read(a, first).lerp(read(b, second), t), out),

  /** Requires 0 <= min <= max. A zero vector remains zero. */
  clampLength: (value: Readonly<iVector2>, min: number, max: number, out?: iVector2): iVector2 =>
    write(read(value, first).clampLength(min, max), out),

  /** Unsigned angle in radians. Returns PI / 2 if either vector is zero. */
  angleBetween: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => {
    if ((a.x === 0 && a.y === 0) || (b.x === 0 && b.y === 0)) return Math.PI / 2;

    return read(a, first).angleTo(read(b, second));
  },

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: Readonly<iVector2>, target: Readonly<iVector2>, maxDelta: number, out?: iVector2): iVector2 => {
    const difference = read(target, first).sub(read(current, second));
    const distance = difference.length();

    if (distance <= maxDelta) return write(target, out);

    return write(difference.multiplyScalar(maxDelta / distance).add(second), out);
  },

  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector2>, b: Readonly<iVector2>, epsilon: number): boolean =>
    Scalar.approximatelyEqual(a.x, b.x, epsilon) && Scalar.approximatelyEqual(a.y, b.y, epsilon),
};
