import { getShapeCore } from '../../helpers/shape';
import { math } from '#math';
import type { iVector3 } from '#math';
import type { tColliderShape } from '#physics/components';
import type { iBox } from '#physics/geometry';

const { Vector3 } = math;
const AXES = ['x', 'y', 'z'] as const;

/** Includes turning points, even when the object returns to its starting position. */
export const sweptBounds = (
  shape: tColliderShape,
  velocity: Readonly<iVector3>,
  acceleration: Readonly<iVector3>,
  seconds: number,
): iBox => {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid sweep duration');

  const core = getShapeCore(shape);
  const min = Vector3.create();
  const max = Vector3.create();

  for (const axis of AXES) {
    const v = velocity[axis];
    const a = acceleration[axis];
    const end = (v + (a * seconds) / 2) * seconds;
    const turn = a === 0 ? 0 : -v / a;
    const extreme = turn > 0 && turn < seconds ? (v * turn) / 2 : 0;
    const low = core.min[axis] - core.radius;
    const high = core.max[axis] + core.radius;
    min[axis] = low + Math.min(0, end, extreme);
    max[axis] = high + Math.max(0, end, extreme);
  }

  if (!Vector3.isFinite(min) || !Vector3.isFinite(max)) throw new RangeError('Invalid swept bounds');

  return { min, max };
};
