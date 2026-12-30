import type { iComponentKey } from '../storage/component/component.types';
import type { tEntityId } from '../storage/entity/entity.types';
import type { iQuery } from './query.types';

export const queryEntities = (
  entities: Iterable<tEntityId>,
  hasComponent: (id: tEntityId, component: iComponentKey) => boolean,
  { all, any, none }: iQuery = {},
): tEntityId[] => {
  const result: tEntityId[] = [];

  for (const id of entities) {
    if (all?.some((component) => !hasComponent(id, component))) continue;

    if (any?.length && !any.some((component) => hasComponent(id, component))) continue;

    if (none?.some((component) => hasComponent(id, component))) continue;

    result.push(id);
  }

  return result;
};
