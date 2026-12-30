import type { iContact } from '#physics/collision';
import { separate } from './penetration/penetration';
import { solve } from './solver/solver';
import { closing, CONTACT_TOLERANCE } from './helpers/closing';
import type { iMotionState, iConstraint } from './resolution.types';

export const blocks = (a: iMotionState, b: iMotionState, hit: iContact): boolean => {
  if (!a.movable && !b.movable) return false;

  const speed = closing(a.velocity, b.velocity, hit.normal);

  return (
    hit.depth > CONTACT_TOLERANCE ||
    speed > CONTACT_TOLERANCE ||
    (Math.abs(speed) <= CONTACT_TOLERANCE && closing(a.acceleration, b.acceleration, hit.normal) > CONTACT_TOLERANCE)
  );
};

export const resolveGroup = (group: readonly iConstraint[]): void => {
  if (!group.length) return;

  for (const { a, b, hit } of group) {
    if (hit.depth > CONTACT_TOLERANCE) separate(a, b, hit.normal, hit.depth);
  }

  solve(group, 'velocity');
  solve(group, 'acceleration');
};

export type { iMotionState } from './resolution.types';
