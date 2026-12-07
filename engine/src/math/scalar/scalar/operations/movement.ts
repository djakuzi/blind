import * as MathUtils from 'three/src/math/MathUtils.js';
import { isWithinTolerance } from '../helpers/tolerance';

export const movement = {
  /** Requires non-negative lambda and deltaTime in seconds. */
  damp: (current: number, target: number, lambda: number, deltaTime: number): number => MathUtils.damp(current, target, lambda, deltaTime),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards: (current: number, target: number, maxDelta: number): number => {
    const difference = target - current;

    if (isWithinTolerance(difference, maxDelta)) return target;

    return current + Math.sign(difference) * maxDelta;
  },
};
