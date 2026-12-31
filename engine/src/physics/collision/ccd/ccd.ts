import { contact, restingContact } from '../narrowPhase/contact';
import type { iSweep, iSweepContact, iSweepOptions } from './ccd.types';
import { MAX_BISECTION_STEPS } from './ccd.constants';
import { trajectory } from './trajectory/trajectory';
import { checkpoints } from './trajectory/checkpoints';
import { alignSlidingNormal, normalAt } from './trajectory/normal';

export const sweep = (a: iSweep, b: iSweep, seconds: number, options: iSweepOptions = {}): iSweepContact | null => {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid sweep duration');

  const { skipInitial, margin = 0, previousNormal } = options;
  const initial = margin > 0 ? restingContact(a.shape, b.shape, margin, previousNormal) : contact(a.shape, b.shape);

  if (initial && !skipInitial) {
    if (initial.depth === 0) alignSlidingNormal(a, b, initial.normal, margin);

    return { time: 0, ...initial };
  }

  if (seconds === 0) return null;

  const path = trajectory(a, b, seconds);
  let outside = !initial;
  let previous = 0;

  for (const time of checkpoints(path)) {
    const gap = path.gap(time);
    const tolerance = path.tolerance(time);

    if (gap > Math.max(tolerance, skipInitial ? margin : 0)) outside = true;
    else if (outside) {
      let low = previous;
      let high = time;

      if (gap <= 0) {
        for (let i = 0; i < MAX_BISECTION_STEPS; i++) {
          const mid = (low + high) / 2;

          if (mid === low || mid === high) break;

          if (path.gap(mid) > 0) low = mid;
          else high = mid;
        }
      }

      const normal = normalAt(path, high);
      alignSlidingNormal(a, b, normal, margin);

      return { time: high, normal, depth: 0 };
    }

    previous = time;
  }

  return null;
};

export const ccd = { sweep: (a: iSweep, b: iSweep, seconds: number) => sweep(a, b, seconds) };
