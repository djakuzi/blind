import { math } from '#math';
import type { iVector3 } from '#math';

// Keep only the shared normal component required by a moving obstacle.
export const stop = (value: iVector3, normal: iVector3, correction: number): void => {
  math.Vector3.scale(normal, math.Vector3.dot(value, normal) + correction, value);
};
