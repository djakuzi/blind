import type { iBox, iSphere } from '#physics/geometry';

export type tColliderMode = 'solid' | 'sensor';

/** Geometry is local to the entity's world position. */
export type tColliderShape = { readonly type: 'sphere'; readonly geometry: iSphere } | { readonly type: 'box'; readonly geometry: iBox };

export interface iCollisionFilter {
  readonly category: number;
  readonly mask: number;
}

export interface iCollider {
  readonly filter?: iCollisionFilter;
  readonly shape: tColliderShape;
  readonly mode: tColliderMode;
}
