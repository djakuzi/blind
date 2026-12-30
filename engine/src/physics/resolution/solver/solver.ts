import type { iVector3 } from '#math';
import type { iMotionState, iConstraint } from '../resolution.types';
import { slide } from '../slide/slide';
import { stop } from '../stop/stop';
import { closing, CONTACT_TOLERANCE } from '../helpers/closing';

const MAX_SOLVER_PASSES = 128;
const LARGE_GROUP_SIZE = 8;
const RELAXATION_FACTOR = 1.8;

const correct = (a: iMotionState, b: iMotionState, key: 'velocity' | 'acceleration', normal: iVector3, amount: number): void => {
  const share = a.movable && b.movable ? amount / 2 : amount;

  if (a.movable) (a.response === 'stop' ? stop : slide)(a[key], normal, -share);

  if (b.movable) (b.response === 'stop' ? stop : slide)(b[key], normal, share);
};

// Project the accumulated correction onto non-negative values. A later pass may undo
// excess correction, but a contact can never pull the two bodies together.
export const solve = (group: readonly iConstraint[], key: 'velocity' | 'acceleration'): void => {
  const applied = new Float64Array(group.length);
  // Over-relaxation propagates corrections along long chains of touching bodies.
  const relaxation = group.length < LARGE_GROUP_SIZE ? 1 : RELAXATION_FACTOR;

  for (let pass = 0; pass < MAX_SOLVER_PASSES; pass++) {
    let changed = false;

    for (const [index, constraint] of group.entries()) {
      const { a, b, hit } = constraint;
      const { normal } = hit;

      if (!a.movable && !b.movable) continue;

      if (key === 'acceleration' && closing(a.velocity, b.velocity, normal) < -CONTACT_TOLERANCE) continue;

      const previous = applied[index]!;
      const speed = closing(a[key], b[key], normal);
      const next = Math.max(0, previous + relaxation * speed);

      if (Math.abs(next - previous) <= CONTACT_TOLERANCE) continue;

      correct(a, b, key, normal, next - previous);
      applied[index] = next;
      changed = true;
    }

    if (!changed) break;
  }
};
