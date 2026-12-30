import { math } from '#math';
import type { iVector3 } from '#math';
import type { iSegment } from './segment.types';

const length = ({ start, end }: iSegment): number => Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z);

const create = (start: Readonly<iVector3>, end: Readonly<iVector3>): iSegment => {
  if (!math.Vector3.isFinite(start) || !math.Vector3.isFinite(end)) throw new RangeError('Geometry coordinates must be finite');

  if (!Number.isFinite(length({ start, end }))) throw new RangeError('Segment length exceeds the supported range');

  return { start: math.Vector3.copy(start), end: math.Vector3.copy(end) };
};

const pointAt = ({ start, end }: iSegment, fraction: number, out?: iVector3): iVector3 => {
  if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) throw new RangeError('Invalid segment fraction');

  if (fraction === 0) return math.Vector3.copy(start, out);

  if (fraction === 1) return math.Vector3.copy(end, out);

  return math.Vector3.lerp(start, end, fraction, out);
};

const closestPoint = (segment: iSegment, point: Readonly<iVector3>, out?: iVector3): iVector3 => {
  const { start, end } = segment;
  const x = end.x - start.x;
  const y = end.y - start.y;
  const z = end.z - start.z;
  const distance = length(segment);

  if (distance === 0) return math.Vector3.copy(start, out);

  const projection = (point.x - start.x) * (x / distance) + (point.y - start.y) * (y / distance) + (point.z - start.z) * (z / distance);

  if (!Number.isFinite(projection)) throw new RangeError('Segment projection exceeds the supported range');

  return pointAt(segment, math.Scalar.clamp(projection / distance, 0, 1), out);
};

export const Segment = { create, length, pointAt, closestPoint };
