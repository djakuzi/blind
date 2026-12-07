import * as MathUtils from 'three/src/math/MathUtils.js';
import { moveTowards } from '../../../helpers/movement';

export const movement = {
  /** Requires non-negative lambda and deltaTime in seconds. */
  damp: (current: number, target: number, lambda: number, deltaTime: number): number => MathUtils.damp(current, target, lambda, deltaTime),

  /** Requires a non-negative maxDelta; never overshoots the target. */
  moveTowards,
};
