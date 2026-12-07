import { normalize, normalizeSigned } from '../helpers/normalization';

const difference = (from: number, to: number): number => normalizeSigned(normalize(to) - normalize(from));

export const normalization = {
  /** Returns an angle in [0, 2 * PI). */
  normalize,

  /** Returns an angle in [-PI, PI). */
  normalizeSigned,

  /** Shortest signed angular displacement from from to to. */
  difference,
};
