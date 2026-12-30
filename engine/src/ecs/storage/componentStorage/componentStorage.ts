import type { tEntityId } from '../entity/entity.types';
import type { iComponent, iComponentKey } from '../component/component.types';

interface iComponentStore {
  key: iComponentKey;
  values: Map<tEntityId, object>;
}

export const createComponentStorage = () => {
  const stores = new Map<string, iComponentStore>();

  const getStore = (component: iComponentKey): iComponentStore | undefined => {
    const store = stores.get(component.name);

    return store?.key === component ? store : undefined;
  };

  const register = (component: iComponentKey): boolean => {
    const existing = stores.get(component.name);

    if (existing?.key === component) return false;

    if (existing) throw new Error(`Component name already registered: ${component.name}`);

    stores.set(component.name, { key: component, values: new Map() });

    return true;
  };

  const set = <T extends object>(id: tEntityId, component: iComponent<T>, data: NoInfer<T>): T => {
    const store = getStore(component);

    if (!store) throw new Error(`Component is not registered: ${component.name}`);

    store.values.set(id, data);

    return data;
  };

  const get = <T extends object>(id: tEntityId, component: iComponent<T>): T | undefined =>
    getStore(component)?.values.get(id) as T | undefined;

  const removeEntity = (id: tEntityId): void => {
    for (const store of stores.values()) store.values.delete(id);
  };

  const clear = (): void => {
    for (const store of stores.values()) store.values.clear();
  };

  return {
    register,
    set,
    get,
    has: (id: tEntityId, component: iComponentKey): boolean => getStore(component)?.values.has(id) ?? false,
    remove: (id: tEntityId, component: iComponentKey): boolean => getStore(component)?.values.delete(id) ?? false,
    removeEntity,
    clear,
  };
};
