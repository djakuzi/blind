import { math } from '#math';
import type { iVector3 } from '#math';
import { getShapeCore } from '../../helpers/shape';
import type { iSweep } from '../ccd.types';

const DISTANCE_ERROR_FACTOR = 32;
const { Vector3 } = math;
const ZERO = Vector3.create();

// In relative coordinates each pair reduces to a moving point and a box with rounded edges.
export const trajectory = (a: iSweep, b: iSweep, seconds: number) => {
  const first = getShapeCore(a.shape);
  const second = getShapeCore(b.shape);
  const min = Vector3.subtract(first.min, second.max);
  const max = Vector3.subtract(first.max, second.min);
  const linear = Vector3.subtract(b.velocity ?? ZERO, a.velocity ?? ZERO);
  const quadratic = Vector3.subtract(b.acceleration ?? ZERO, a.acceleration ?? ZERO);

  Vector3.scale(linear, seconds, linear);
  Vector3.scale(quadratic, (seconds * seconds) / 2, quadratic);

  const radius = first.radius + second.radius;

  if (![min, max, linear, quadratic].every(Vector3.isFinite) || !Number.isFinite(radius)) throw new RangeError('Invalid sweep');

  const at = (axis: keyof iVector3, time: number) => (linear[axis] + quadratic[axis] * time) * time;

  const offset = (axis: keyof iVector3, time: number) => {
    const position = at(axis, time);

    return position - math.Scalar.clamp(position, min[axis], max[axis]);
  };

  const gap = (time: number) => Math.hypot(offset('x', time), offset('y', time), offset('z', time)) - radius;
  const tolerance = (time: number) =>
    DISTANCE_ERROR_FACTOR * Number.EPSILON * Math.max(Math.abs(at('x', time)), Math.abs(at('y', time)), Math.abs(at('z', time)), radius);

  return { min, max, linear, quadratic, at, offset, gap, tolerance };
};
