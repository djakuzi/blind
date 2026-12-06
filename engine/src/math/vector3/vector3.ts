import { Vector3 as ThreeVector3 } from 'three/src/math/Vector3.js';
import { Scalar } from '../scalar';
import type { iVector3 } from './vector3.types';

const first = new ThreeVector3();
const second = new ThreeVector3();

const read = (value: Readonly<iVector3>, target: ThreeVector3): ThreeVector3 => target.set(value.x, value.y, value.z);

const write = (value: Readonly<iVector3>, out: iVector3 = { x: 0, y: 0, z: 0 }): iVector3 => {
  out.x = value.x;
  out.y = value.y;
  out.z = value.z;

  return out;
};

/**
 * Operations on finite vector components.
 * Inputs are not mutated unless explicitly supplied as out.
 * Vector results are plain objects; out may alias either input.
 */
export const Vector3 = {
  create: (x = 0, y = 0, z = 0, out?: iVector3): iVector3 => write(first.set(x, y, z), out),

  copy: (value: Readonly<iVector3>, out?: iVector3): iVector3 => write(value, out),

  add: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(a, first).add(read(b, second)), out),

  subtract: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(a, first).sub(read(b, second)), out),

  scale: (value: Readonly<iVector3>, factor: number, out?: iVector3): iVector3 => write(read(value, first).multiplyScalar(factor), out),

  addScaled: (a: Readonly<iVector3>, b: Readonly<iVector3>, factor: number, out?: iVector3): iVector3 =>
    write(read(a, first).addScaledVector(read(b, second), factor), out),

  length: (value: Readonly<iVector3>): number => read(value, first).length(),

  lengthSquared: (value: Readonly<iVector3>): number => read(value, first).lengthSq(),

  distance: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => read(a, first).distanceTo(read(b, second)),

  distanceSquared: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => read(a, first).distanceToSquared(read(b, second)),

  /** A zero vector remains zero. */
  normalize: (value: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(value, first).normalize(), out),

  dot: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => read(a, first).dot(read(b, second)),

  /** Right-handed vector cross product. */
  cross: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(a, first).cross(read(b, second)), out),

  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (a: Readonly<iVector3>, b: Readonly<iVector3>, t: number, out?: iVector3): iVector3 =>
    write(read(a, first).lerp(read(b, second), t), out),

  /** Requires 0 <= min <= max. A zero vector remains zero. */
  clampLength: (value: Readonly<iVector3>, min: number, max: number, out?: iVector3): iVector3 =>
    write(read(value, first).clampLength(min, max), out),

  /** Unsigned angle in radians. Returns PI / 2 if either vector is zero. */
  angleBetween: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => {
    if ((a.x === 0 && a.y === 0 && a.z === 0) || (b.x === 0 && b.y === 0 && b.z === 0)) return Math.PI / 2;

    return read(a, first).angleTo(read(b, second));
  },

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: Readonly<iVector3>, target: Readonly<iVector3>, maxDelta: number, out?: iVector3): iVector3 => {
    const difference = read(target, first).sub(read(current, second));
    const distance = difference.length();

    if (distance <= maxDelta) return write(target, out);

    return write(difference.multiplyScalar(maxDelta / distance).add(second), out);
  },

  /** Component-wise absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: Readonly<iVector3>, b: Readonly<iVector3>, epsilon: number): boolean =>
    Scalar.approximatelyEqual(a.x, b.x, epsilon) &&
    Scalar.approximatelyEqual(a.y, b.y, epsilon) &&
    Scalar.approximatelyEqual(a.z, b.z, epsilon),
};
