import { normalize, difference } from '../helpers/normalization';

export const interpolation = {
  /** Shortest-path interpolation; allows extrapolation. Returns a normalized angle. */
  lerp: (from: number, to: number, t: number): number => normalize(normalize(from) + difference(from, to) * t),
};
