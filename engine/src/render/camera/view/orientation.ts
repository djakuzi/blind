import type { iVector3 } from '#math';
import { copyVector } from '../../helpers/vector';

const WORLD_UP = Object.freeze({ x: 0, y: 1, z: 0 });
const TOP_DOWN_UP = Object.freeze({ x: 0, y: 0, z: -1 });
const BOTTOM_UP = Object.freeze({ x: 0, y: 0, z: 1 });
const PARALLEL_TOLERANCE = 8 * Number.EPSILON;

// Scale before comparing directions so large or tiny coordinates do not overflow or underflow the cross product.
export const scaledDirection = (x: number, y: number, z: number): iVector3 => {
  const scale = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));

  if (!Number.isFinite(scale) || scale === 0) throw new RangeError('Camera direction must be finite and nonzero');

  return { x: x / scale, y: y / scale, z: z / scale };
};

export const resolveUp = (position: Readonly<iVector3>, target: Readonly<iVector3>, up?: Readonly<iVector3>): Readonly<iVector3> => {
  const forward = scaledDirection(target.x - position.x, target.y - position.y, target.z - position.z);

  const reference = up === undefined ? WORLD_UP : copyVector('camera up', up);
  const { x, y, z } = scaledDirection(reference.x, reference.y, reference.z);
  const rightLength = Math.hypot(forward.y * z - forward.z * y, forward.z * x - forward.x * z, forward.x * y - forward.y * x);

  if (rightLength > PARALLEL_TOLERANCE) return reference;

  if (up !== undefined) throw new RangeError('Camera up must not be parallel to the viewing direction');

  // At either vertical pole, choose screen up so world +X still points right.
  return forward.y < 0 ? TOP_DOWN_UP : BOTTOM_UP;
};
