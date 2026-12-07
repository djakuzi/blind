import * as MathUtils from 'three/src/math/MathUtils.js';

export const interpolation = {
  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (from: number, to: number, t: number): number => MathUtils.lerp(from, to, t),

  /** Returns 0 when from equals to; otherwise allows extrapolation. */
  inverseLerp: (from: number, to: number, value: number): number => MathUtils.inverseLerp(from, to, value),

  /** Requires non-negative lambda and deltaTime in seconds. */
  damp: (current: number, target: number, lambda: number, deltaTime: number): number => MathUtils.damp(current, target, lambda, deltaTime),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: number, target: number, maxDelta: number): number => {
    const difference = target - current;

    if (Math.abs(difference) <= maxDelta) return target;

    return current + Math.sign(difference) * maxDelta;
  },
};
