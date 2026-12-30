import type { tEntityId } from '#ecs';
import type { iVector3 } from '#math';

export interface iContactPair {
  readonly entityA: tEntityId;
  readonly entityB: tEntityId;
  readonly normal: Readonly<iVector3>;
}

export interface iCollisionEvent extends iContactPair {
  readonly type: 'enter' | 'stay' | 'exit' | 'hit';
  /** Fraction of the tick when the contact was first observed. Exits are reported at the end. */
  readonly time: number;
}
