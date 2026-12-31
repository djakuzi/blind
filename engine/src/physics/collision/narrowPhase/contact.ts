import { math } from '#math';
import type { iVector3 } from '#math';
import type { tColliderShape } from '#physics/components';
import type { iContact } from '../contact/contact.types';
import { getShapeCore } from '../helpers/shape';
import { narrowPhase } from './narrowPhase';

export const contact = (a: tColliderShape, b: tColliderShape): iContact | null => {
  if (a.type === 'sphere')
    return b.type === 'sphere' ? narrowPhase.sphereSphere(a.geometry, b.geometry) : narrowPhase.sphereBox(a.geometry, b.geometry);

  if (b.type === 'box') return narrowPhase.boxBox(a.geometry, b.geometry);

  const result = narrowPhase.sphereBox(b.geometry, a.geometry);

  if (result) math.Vector3.scale(result.normal, -1, result.normal);

  return result;
};

// A point on a zero-thickness face has no geometric front or back.
// Preserve the incoming side only while both shapes are flat along that normal.
const coincidentFaces = (a: tColliderShape, b: tColliderShape, normal: Readonly<iVector3>, margin: number): boolean => {
  const first = getShapeCore(a);
  const second = getShapeCore(b);

  if (first.radius || second.radius) return false;

  for (const axis of ['x', 'y', 'z'] as const) {
    if (normal[axis] === 0) continue;

    if (first.min[axis] !== first.max[axis] || second.min[axis] !== second.max[axis]) return false;

    if (Math.abs(first.min[axis] - second.min[axis]) > margin) return false;
  }

  return true;
};

export const restingContact = (
  a: tColliderShape,
  b: tColliderShape,
  margin: number,
  previousNormal?: Readonly<iVector3>,
): iContact | null => {
  const exact = contact(a, b);
  const result = exact ?? expandedContact(a, b, margin);

  if (!result) return null;

  // A contact within rounding distance has no penetration.
  if (!exact) result.depth = 0;

  if (result.depth === 0 && previousNormal && coincidentFaces(a, b, previousNormal, margin)) {
    math.Vector3.copy(previousNormal, result.normal);
  }

  return result;
};

// Prefer expanding a sphere so the rounded corners of a box remain exact.
const expandedContact = (a: tColliderShape, b: tColliderShape, margin: number): iContact | null => {
  if (a.type === 'sphere')
    return contact({ type: 'sphere', geometry: { center: a.geometry.center, radius: a.geometry.radius + margin } }, b);

  if (b.type === 'sphere')
    return contact(a, { type: 'sphere', geometry: { center: b.geometry.center, radius: b.geometry.radius + margin } });

  const padding = math.Vector3.create(margin, margin, margin);

  return contact(
    { type: 'box', geometry: { min: math.Vector3.subtract(a.geometry.min, padding), max: math.Vector3.add(a.geometry.max, padding) } },
    b,
  );
};
