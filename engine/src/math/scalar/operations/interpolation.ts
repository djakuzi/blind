import * as MathUtils from 'three/src/math/MathUtils.js';

export const interpolation = {
  /** Allows extrapolation when t is outside [0, 1]. */
  lerp: (from: number, to: number, t: number): number => MathUtils.lerp(from, to, t),

  /** Returns 0 when from equals to; otherwise allows extrapolation. */
  inverseLerp: (from: number, to: number, value: number): number => MathUtils.inverseLerp(from, to, value),
};
