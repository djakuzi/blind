import type { iCollisionFilter } from '#physics/components';

const defaults: iCollisionFilter = { category: 1, mask: 0xffffffff };

export const canCollide = (a: iCollisionFilter = defaults, b: iCollisionFilter = defaults): boolean =>
  (a.mask & b.category) !== 0 && (b.mask & a.category) !== 0;

export const filtering = { canCollide };
