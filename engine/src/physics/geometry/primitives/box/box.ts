import { math } from '#math';
import type { iVector3 } from '#math';
import type { iBox } from './box.types';

const create = (min: Readonly<iVector3>, max: Readonly<iVector3>): iBox => {
  if (!math.Vector3.isFinite(min) || !math.Vector3.isFinite(max)) throw new RangeError('Geometry coordinates must be finite');

  if (min.x > max.x || min.y > max.y || min.z > max.z) throw new RangeError('Invalid box bounds');

  return { min: math.Vector3.copy(min), max: math.Vector3.copy(max) };
};

const containsPoint = ({ min, max }: iBox, point: Readonly<iVector3>): boolean =>
  point.x >= min.x && point.x <= max.x && point.y >= min.y && point.y <= max.y && point.z >= min.z && point.z <= max.z;

const closestPoint = ({ min, max }: iBox, point: Readonly<iVector3>, out?: iVector3): iVector3 =>
  math.Vector3.create(
    math.Scalar.clamp(point.x, min.x, max.x),
    math.Scalar.clamp(point.y, min.y, max.y),
    math.Scalar.clamp(point.z, min.z, max.z),
    out,
  );

export const Box = { create, containsPoint, closestPoint };
