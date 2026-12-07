import { Scalar } from '../../scalar';

const FULL_TURN = 2 * Math.PI;

const normalize = (angle: number): number => Scalar.modulo(angle, FULL_TURN);

const normalizeSigned = (angle: number): number => {
  const normalized = normalize(angle);

  return normalized >= Math.PI ? normalized - FULL_TURN : normalized;
};

const difference = (from: number, to: number): number => normalizeSigned(normalize(to) - normalize(from));

export const normalization = {
  /** Returns an angle in [0, 2 * PI). */
  normalize,

  /** Returns an angle in [-PI, PI). */
  normalizeSigned,

  /** Shortest signed angular displacement from from to to. */
  difference,
};
