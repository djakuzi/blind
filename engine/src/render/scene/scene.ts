import { resolveObject } from '../objects/objects';
import type { tRenderObject } from '../objects/objects';
import type { iScene } from './scene.types';

const create = (): iScene => {
  const objects = new Map<number, tRenderObject>();
  let snapshot: readonly tRenderObject[] | undefined;

  const write = (operation: 'add' | 'update', value: tRenderObject): boolean => {
    const object = resolveObject(value);
    const current = objects.get(object.id);

    if (operation === 'add' && current) return false;

    if (operation === 'update' && !current) return false;

    if (current !== object) {
      objects.set(object.id, object);
      snapshot = undefined;
    }

    return true;
  };

  const remove = (id: number): boolean => {
    if (!objects.delete(id)) return false;

    snapshot = undefined;

    return true;
  };

  const getObjects = (): readonly tRenderObject[] => {
    snapshot ??= Object.freeze(Array.from(objects.values()));

    return snapshot;
  };

  const clear = (): void => {
    objects.clear();
    snapshot = undefined;
  };

  return {
    add: (object) => write('add', object),
    update: (object) => write('update', object),
    remove,
    has: (id) => objects.has(id),
    get: (id) => objects.get(id),
    getObjects,
    clear,
  };
};

export const scene = { create };

export type { iScene } from './scene.types';
