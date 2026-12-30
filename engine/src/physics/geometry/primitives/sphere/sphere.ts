import { math } from '#math';
import type { iVector3 } from '#math';
import type { iSphere } from './sphere.types';

const create = (center: Readonly<iVector3>, radius: number): iSphere => {
  if (!math.Vector3.isFinite(center)) throw new RangeError('Geometry coordinates must be finite');

  if (!Number.isFinite(radius) || radius < 0) throw new RangeError('Invalid sphere radius');

  return { center: math.Vector3.copy(center), radius };
};

const containsPoint = (sphere: iSphere, point: Readonly<iVector3>): boolean =>
  Math.hypot(point.x - sphere.center.x, point.y - sphere.center.y, point.z - sphere.center.z) <= sphere.radius;

const closestPoint = (sphere: iSphere, point: Readonly<iVector3>, out?: iVector3): iVector3 => {
  const { center, radius } = sphere;
  const x = point.x - center.x;
  const y = point.y - center.y;
  const z = point.z - center.z;
  const distance = Math.hypot(x, y, z);

  if (distance <= radius) return math.Vector3.copy(point, out);

  if (!Number.isFinite(distance)) throw new RangeError('Sphere distance exceeds the supported range');

  return math.Vector3.create(
    center.x + (x / distance) * radius,
    center.y + (y / distance) * radius,
    center.z + (z / distance) * radius,
    out,
  );
};

export const Sphere = { create, containsPoint, closestPoint };
