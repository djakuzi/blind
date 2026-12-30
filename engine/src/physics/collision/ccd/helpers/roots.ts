import { MAX_BISECTION_STEPS } from '../ccd.constants';

// Coefficients in ascending powers. Derivative roots split the interval into monotone pieces.
const evaluate = (coefficients: number[], time: number): number => coefficients.reduceRight((sum, value) => sum * time + value, 0);

export const roots = (coefficients: number[], start: number, end: number): number[] => {
  while (coefficients.length > 1 && coefficients.at(-1) === 0) coefficients.pop();

  if (coefficients.length === 1) return [];

  if (coefficients.length === 2) {
    const t = -coefficients[0]! / coefficients[1]!;

    return t > start && t < end ? [t] : [];
  }

  const derivative = coefficients.slice(1).map((value, index) => value * (index + 1));
  const cuts = [...roots(derivative, start, end), end];
  const result: number[] = [];
  let left = start;

  for (const right of cuts) {
    const initial = evaluate(coefficients, left);
    const final = evaluate(coefficients, right);

    if (right !== end && final === 0) result.push(right);

    const initialSign = Math.sign(initial);

    if (initialSign * Math.sign(final) < 0) {
      let low = left;
      let high = right;

      for (let i = 0; i < MAX_BISECTION_STEPS; i++) {
        const mid = (low + high) / 2;

        if (mid === low || mid === high) break;

        if (Math.sign(evaluate(coefficients, mid)) === initialSign) low = mid;
        else high = mid;
      }

      result.push((low + high) / 2);
    }

    left = right;
  }

  return result;
};
