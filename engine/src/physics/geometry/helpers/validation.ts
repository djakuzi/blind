import type { iVector3 } from '#math';

export const assertFinitePoint = (point: Readonly<iVector3>): void => {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || !Number.isFinite(point.z)) {
    throw new RangeError('Geometry coordinates must be finite');
  }
};
