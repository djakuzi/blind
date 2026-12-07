import { normalize, normalizeSigned, difference } from '../helpers';

export const normalization = {
  /** Returns an angle in [0, 2 * PI). */
  normalize,

  /** Returns an angle in [-PI, PI). */
  normalizeSigned,

  /** Shortest signed angular displacement from from to to. */
  difference,
};
