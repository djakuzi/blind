import { collision } from '#physics/collision';
import { components } from '#physics/components';
import { geometry } from '#physics/geometry';
import { motion } from '#physics/motion';
import { simulation } from '#physics/simulation';

export const physics = {
  geometry,
  components,
  motion,
  collision,
  simulation,
};

export type { iSphere, iBox, iSegment } from '#physics/geometry';
export type { iBody, tBodyType, tBodyResponse, iCollider, iCollisionFilter, tColliderMode, tColliderShape } from '#physics/components';
export type { iContact, iSweep, iSweepContact } from '#physics/collision';
export type { iSimulation, iContactPair, iCollisionEvent } from '#physics/simulation';
