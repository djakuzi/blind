import { worldShape, sweptBounds, pairs, canCollide } from '#physics/collision';
import { pairKey } from '../../events/events';
import type { iStepBody } from '../state/state.types';

export const candidates = (bodies: iStepBody[], seconds: number, padding = 0) => {
  const entries = bodies.flatMap((body) => {
    const { collider, velocity, acceleration } = body;

    if (!collider) return [];

    const shape = worldShape(collider.shape, body.position);

    return [{ body, collider, shape, velocity, acceleration, bounds: sweptBounds(shape, velocity, acceleration, seconds) }];
  });

  return pairs(
    entries.map((entry) => entry.bounds),
    padding,
  ).flatMap(([i, j]) => {
    const a = entries[i]!;
    const b = entries[j]!;

    if (!canCollide(a.collider.filter, b.collider.filter)) return [];

    const key = pairKey({ entityA: a.body.id, entityB: b.body.id });

    return [{ key, a, b, solid: a.collider.mode === 'solid' && b.collider.mode === 'solid' }];
  });
};
