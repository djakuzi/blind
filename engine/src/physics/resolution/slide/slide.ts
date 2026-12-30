import { math } from '#math';
import type { iVector3 } from '#math';

export const slide = (value: iVector3, normal: iVector3, correction: number): void => {
  math.Vector3.addScaled(value, normal, correction, value);
};
