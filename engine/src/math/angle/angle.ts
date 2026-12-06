import * as MathUtils from 'three/src/math/MathUtils.js';
import { Scalar } from '../scalar';

const FULL_TURN = 2 * Math.PI;

const normalize = (angle: number): number => Scalar.modulo(angle, FULL_TURN);

const normalizeSigned = (angle: number): number => {
  const normalized = normalize(angle);

  return normalized >= Math.PI ? normalized - FULL_TURN : normalized;
};

const difference = (from: number, to: number): number => normalizeSigned(normalize(to) - normalize(from));

/**
 * Operations on finite angles in radians, except explicit degree conversions.
 * Shortest-path operations resolve half-turn ties to -PI.
 */
export const Angle = {
  toRadians: (degrees: number): number => MathUtils.degToRad(degrees),

  toDegrees: (radians: number): number => MathUtils.radToDeg(radians),

  /** Returns an angle in [0, 2 * PI). */
  normalize,

  /** Returns an angle in [-PI, PI). */
  normalizeSigned,

  /** Shortest signed angular displacement from from to to. */
  difference,

  /** Shortest-path interpolation; allows extrapolation. Returns a normalized angle. */
  lerp: (from: number, to: number, t: number): number => normalize(normalize(from) + difference(from, to) * t),

  /** Requires a non-negative maxDelta in radians. Returns a normalized angle without overshooting. */
  moveTowards: (current: number, target: number, maxDelta: number): number =>
    normalize(normalize(current) + Scalar.moveTowards(0, difference(current, target), maxDelta)),
};
