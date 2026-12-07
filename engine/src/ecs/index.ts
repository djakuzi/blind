import { defineComponent } from './storage/component/component';
import { createWorld } from './world/world';

export const ecs = {
  defineComponent,
  createWorld,
};

export type { iComponent, iComponentKey } from './storage/component/component.types';
export type { tEntityId } from './storage/entity/entity.types';
export type { iQuery } from './query/query.types';
export type { iSystemContext, tSystem } from './system/system.types';
export type { iWorld } from './world/world.types';
