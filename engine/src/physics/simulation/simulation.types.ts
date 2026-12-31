import type { tSystem } from '#ecs';
import type { iContactPair, iCollisionEvent } from './events/events.types';

export type * from './events/events.types';

export interface iSimulation {
  readonly system: tSystem;
  getEvents(): readonly iCollisionEvent[];
  getContacts(): readonly iContactPair[];
  restoreContacts(contacts: readonly iContactPair[]): void;
  reset(): void;
}
