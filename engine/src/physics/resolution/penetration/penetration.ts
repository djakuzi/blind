import { math } from '#math';
import type { iVector3 } from '#math';
import type { iMotionState } from '../resolution.types';

export const separate = (a: iMotionState, b: iMotionState, normal: iVector3, depth: number): void => {
  const share = a.movable && b.movable ? depth / 2 : depth;

  if (a.movable) math.Vector3.addScaled(a.position, normal, -share, a.position);

  if (b.movable) math.Vector3.addScaled(b.position, normal, share, b.position);
};
