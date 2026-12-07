import * as MathUtils from 'three/src/math/MathUtils.js';

export const range = {
  /** Requires min <= max. */
  clamp: (value: number, min: number, max: number): number => MathUtils.clamp(value, min, max),

  /** Requires distinct source bounds; allows extrapolation. */
  map: (value: number, fromMin: number, fromMax: number, toMin: number, toMax: number): number =>
    MathUtils.mapLinear(value, fromMin, fromMax, toMin, toMax),

  /** Requires a positive modulus. */
  modulo: (value: number, modulus: number): number => MathUtils.euclideanModulo(value, modulus),
};
