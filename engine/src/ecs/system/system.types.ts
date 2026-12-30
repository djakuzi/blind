import type { iQuery } from '../query/query.types';
import type { iComponent, iComponentKey } from '../storage/component/component.types';
import type { tEntityId } from '../storage/entity/entity.types';

export interface iSystemContext {
  createEntity(): tEntityId;
  hasEntity(id: tEntityId): boolean;
  destroyEntity(id: tEntityId): boolean;
  setComponent<T extends object>(id: tEntityId, component: iComponent<T>, data: NoInfer<T>): T;
  getComponent<T extends object>(id: tEntityId, component: iComponent<T>): T | undefined;
  hasComponent(id: tEntityId, component: iComponentKey): boolean;
  removeComponent(id: tEntityId, component: iComponentKey): boolean;
  query(options?: iQuery): tEntityId[];
}

/** Systems run synchronously. Delta time is provided in seconds. */
export type tSystem = (context: iSystemContext, deltaTime: number) => undefined;
