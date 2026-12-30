import { roots } from '../helpers/roots';
import { AXES } from '../ccd.constants';
import type { trajectory } from './trajectory';

// Between face crossings, squared distance is a polynomial of degree at most four.
// Check every extremum so a tangency or a reversal cannot fall between samples.
export const checkpoints = (path: ReturnType<typeof trajectory>): number[] => {
  const { min, max, linear, quadratic, at } = path;
  const boundaries = new Set([0, 1]);

  for (const axis of AXES) {
    for (const face of [min[axis], max[axis]]) {
      for (const t of roots([-face, linear[axis], quadratic[axis]], 0, 1)) boundaries.add(t);
    }
  }

  const sorted = [...boundaries].sort((a, b) => a - b);
  const points = [0];

  for (let i = 1; i < sorted.length; i++) {
    const start = sorted[i - 1]!;
    const end = sorted[i]!;
    let c0 = 0;
    let c1 = 0;
    let c2 = 0;
    let c3 = 0;

    for (const axis of AXES) {
      const position = at(axis, (start + end) / 2);

      if (position >= min[axis] && position <= max[axis]) continue;

      const boundary = position < min[axis] ? min[axis] : max[axis];
      const constant = -boundary;
      const linearCoefficient = linear[axis];
      const quadraticCoefficient = quadratic[axis];

      // Coefficients of the derivative of half the squared distance, in ascending powers of time.
      c0 += constant * linearCoefficient;
      c1 += linearCoefficient * linearCoefficient + 2 * constant * quadraticCoefficient;
      c2 += 3 * linearCoefficient * quadraticCoefficient;
      c3 += 2 * quadraticCoefficient * quadraticCoefficient;
    }

    if (![c0, c1, c2, c3].every(Number.isFinite)) throw new RangeError('Sweep exceeds the supported range');

    points.push(...roots([c0, c1, c2, c3], start, end), end);
  }

  return points;
};
