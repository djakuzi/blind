import type { tEntityId } from './entity.types';

export const createEntityStorage = () => {
  const entities = new Set<tEntityId>();
  let nextId = 1;

  const create = (): tEntityId => {
    if (!Number.isSafeInteger(nextId)) throw new RangeError('Entity ID limit reached');

    const id = nextId++;
    entities.add(id);

    return id;
  };

  return {
    create,
    has: (id: tEntityId): boolean => entities.has(id),
    remove: (id: tEntityId): boolean => entities.delete(id),
    values: (): Iterable<tEntityId> => entities.values(),
    clear: (): void => entities.clear(),
  };
};
