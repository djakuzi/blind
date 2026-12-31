import { defineComponent } from './storage/component/component';
import { createWorld } from './world/world';

export const ecs = {
  defineComponent,
  createWorld,
};

export type * from './storage/component/component.types';
export type * from './storage/entity/entity.types';
export type * from './query/query.types';
export type * from './system/system.types';
export type * from './world/world.types';
