import type { tEntityId } from '#ecs';
import type { iVector3 } from '#math';
import type { iCollider } from '#physics/components';
import type { iMotionState } from '#physics/resolution';

export interface iStepBody extends iMotionState {
  readonly id: tEntityId;
  readonly collider?: iCollider;
  readonly targetPosition: iVector3;
  readonly targetVelocity?: iVector3;
}
