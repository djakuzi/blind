import { queryEntities } from '../query/query';
import type { iQuery } from '../query/query.types';
import { createComponentStorage } from '../storage/componentStorage/componentStorage';
import type { iComponent } from '../storage/component/component.types';
import { createEntityStorage } from '../storage/entity/entity';
import type { tEntityId } from '../storage/entity/entity.types';
import { createSystemRunner } from '../system/system';
import type { iSystemContext } from '../system/system.types';
import type { iWorld } from './world.types';

export const createWorld = (): iWorld => {
  const entities = createEntityStorage();
  const components = createComponentStorage();
  const systems = createSystemRunner();

  const destroyEntity = (id: tEntityId): boolean => {
    if (!entities.remove(id)) return false;

    components.removeEntity(id);

    return true;
  };

  const setComponent = <T extends object>(id: tEntityId, component: iComponent<T>, data: NoInfer<T>): T => {
    if (!entities.has(id)) throw new Error(`Unknown entity: ${id}`);

    return components.set(id, component, data);
  };

  const clearEntities = (): void => {
    entities.clear();
    components.clear();
  };

  const context: iSystemContext = {
    createEntity: entities.create,
    hasEntity: entities.has,
    destroyEntity,
    setComponent,
    getComponent: components.get,
    hasComponent: components.has,
    removeComponent: components.remove,
    query: (options?: iQuery) => queryEntities(entities.values(), components.has, options),
  };

  return {
    ...context,
    registerComponent: components.register,
    clearEntities,
    addSystem: systems.add,
    removeSystem: systems.remove,
    runSystems: (deltaTime: number) => systems.run(context, deltaTime),
  };
};
