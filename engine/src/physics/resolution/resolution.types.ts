import type { iContact } from '#physics/collision';
import type { iVector3 } from '#math';
import type { tBodyResponse } from '#physics/components';

/** Temporary state of one step. Acceleration changes only for the remaining part of that step. */
export interface iMotionState {
  readonly movable: boolean;
  readonly response: tBodyResponse;
  readonly position: iVector3;
  readonly velocity: iVector3;
  readonly acceleration: iVector3;
}

export interface iConstraint {
  readonly a: iMotionState;
  readonly b: iMotionState;
  readonly hit: iContact;
}
