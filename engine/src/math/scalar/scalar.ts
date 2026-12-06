import * as MathUtils from 'three/src/math/MathUtils.js';

/**
 * Operations on finite numbers. The caller is responsible for valid arguments.
 * Results are not rounded or clamped unless the operation requires it.
 */
export const Scalar = {
  /** Requires min <= max. */
  clamp: (value: number, min: number, max: number): number => MathUtils.clamp(value, min, max),

  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (from: number, to: number, t: number): number => MathUtils.lerp(from, to, t),

  /** Returns 0 when from equals to; otherwise allows extrapolation. */
  inverseLerp: (from: number, to: number, value: number): number => MathUtils.inverseLerp(from, to, value),

  /** Requires distinct source bounds; allows extrapolation. */
  map: (value: number, fromMin: number, fromMax: number, toMin: number, toMax: number): number =>
    MathUtils.mapLinear(value, fromMin, fromMax, toMin, toMax),

  /** Requires a positive modulus. */
  modulo: (value: number, modulus: number): number => MathUtils.euclideanModulo(value, modulus),

  /** Requires non-negative lambda and deltaTime in seconds. */
  damp: (current: number, target: number, lambda: number, deltaTime: number): number =>
    MathUtils.damp(current, target, lambda, deltaTime),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: number, target: number, maxDelta: number): number => {
    const difference = target - current;

    if (Math.abs(difference) <= maxDelta) return target;

    return current + Math.sign(difference) * maxDelta;
  },

  /** Absolute tolerance; requires a non-negative epsilon. */
  approximatelyEqual: (a: number, b: number, epsilon: number): boolean => Math.abs(a - b) <= epsilon,
};
