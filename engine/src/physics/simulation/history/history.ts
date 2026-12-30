import type { iSystemContext } from '#ecs';
import { math } from '#math';
import { pairKey } from '../events/events';
import type { iContactPair } from '../events/events.types';

const NORMAL_LENGTH_TOLERANCE = 1e-8;

export const copyPair = ({ entityA, entityB, normal }: iContactPair): iContactPair => ({
  entityA,
  entityB,
  normal: math.Vector3.copy(normal),
});

export const checkEntities = (context: iSystemContext, contacts: readonly iContactPair[]): void => {
  for (const { entityA, entityB } of contacts) {
    if (!context.hasEntity(entityA) || !context.hasEntity(entityB)) throw new RangeError('Missing entity in contact history');
  }
};

export const restoreHistory = (contacts: readonly iContactPair[], owner?: iSystemContext): iContactPair[] => {
  const seen = new Set<string>();

  for (const pair of contacts) {
    const { entityA, entityB, normal } = pair;
    const key = pairKey(pair);
    const length = Math.hypot(normal.x, normal.y, normal.z);

    if (
      !Number.isSafeInteger(entityA) ||
      !Number.isSafeInteger(entityB) ||
      entityA < 1 ||
      entityA >= entityB ||
      seen.has(key) ||
      !Number.isFinite(length) ||
      Math.abs(length - 1) > NORMAL_LENGTH_TOLERANCE
    )
      throw new RangeError('Invalid contact history');

    seen.add(key);
  }

  if (owner) checkEntities(owner, contacts);

  return contacts.map(copyPair);
};
