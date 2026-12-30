import { math } from '#math';
import type { tColliderShape } from '#physics/components';
import type { iContact } from '../contact/contact.types';
import { narrowPhase } from './narrowPhase';

export const contact = (a: tColliderShape, b: tColliderShape): iContact | null => {
  if (a.type === 'sphere')
    return b.type === 'sphere' ? narrowPhase.sphereSphere(a.geometry, b.geometry) : narrowPhase.sphereBox(a.geometry, b.geometry);

  if (b.type === 'box') return narrowPhase.boxBox(a.geometry, b.geometry);

  const result = narrowPhase.sphereBox(b.geometry, a.geometry);

  if (result) math.Vector3.scale(result.normal, -1, result.normal);

  return result;
};

// Allow for rounding after advancing exactly to the time of impact.
// Prefer expanding a sphere so the rounded corners of a box remain exact.
export const restingContact = (a: tColliderShape, b: tColliderShape, margin: number): iContact | null => {
  const exact = contact(a, b);

  if (exact) return exact;

  const near = expandedContact(a, b, margin);

  return near ? { normal: near.normal, depth: 0 } : null;
};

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
