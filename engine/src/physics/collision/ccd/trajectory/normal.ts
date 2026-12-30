import { math } from '#math';
import type { iVector3 } from '#math';
import { AXES } from '../ccd.constants';
import type { iSweep, iSweepContact } from '../ccd.types';
import type { trajectory } from './trajectory';

const { Vector3 } = math;

export const normalAt = (path: ReturnType<typeof trajectory>, time: number): iVector3 => {
  const { offset, at, min, max } = path;
  const normal = Vector3.create(offset('x', time), offset('y', time), offset('z', time));
  const distance = Math.hypot(normal.x, normal.y, normal.z);

  if (distance > 0) return Vector3.scale(normal, 1 / distance, normal);

  // Coincident faces have no unique outward direction. Use the incoming trajectory.
  for (const axis of AXES) {
    if (min[axis] !== max[axis] || at(axis, time) !== min[axis]) continue;

    const incoming = path.linear[axis] + 2 * path.quadratic[axis] * time;

    if (incoming === 0) continue;

    normal[axis] = -Math.sign(incoming);

    return normal;
  }

  let nearest = Infinity;

  for (const axis of AXES) {
    const value = at(axis, time);
    const low = value - min[axis];
    const high = max[axis] - value;

    if (Math.min(low, high) >= nearest) continue;

    nearest = Math.min(low, high);
    Vector3.create(0, 0, 0, normal);
    normal[axis] = low < high ? -1 : 1;
  }

  return normal;
};

// At a tiled wall seam prefer the persistent face over a transient edge.
// Keep the contact in the solver so another body can still push against this face.
export const alignSlidingNormal = (a: iSweep, b: iSweep, normal: iSweepContact['normal'], margin: number): void => {
  if (a.shape.type !== 'box' || b.shape.type !== 'box') return;

  const first = a.shape.geometry;
  const second = b.shape.geometry;

  for (const axis of AXES) {
    if ((a.velocity?.[axis] ?? 0) !== (b.velocity?.[axis] ?? 0) || (a.acceleration?.[axis] ?? 0) !== (b.acceleration?.[axis] ?? 0))
      continue;

    if (first.min[axis] === first.max[axis] && second.min[axis] === second.max[axis]) continue;

    const positive = Math.abs(first.max[axis] - second.min[axis]) <= margin;

    if (!positive && Math.abs(second.max[axis] - first.min[axis]) > margin) continue;

    Vector3.create(0, 0, 0, normal);
    normal[axis] = positive ? 1 : -1;

    return;
  }
};
