import type { iContactPair, iCollisionEvent } from './events.types';

export const pairKey = ({ entityA, entityB }: Pick<iContactPair, 'entityA' | 'entityB'>) => entityA + ':' + entityB;

export const collectEvents = (
  previous: readonly iContactPair[],
  current: readonly iContactPair[],
  hits: ReadonlyMap<string, iContactPair & { time: number }>,
): iCollisionEvent[] => {
  const events: iCollisionEvent[] = [];
  const oldKeys = new Set(previous.map(pairKey));
  const active = new Set(current.map(pairKey));

  for (const pair of current) {
    const key = pairKey(pair);
    const first = hits.get(key);
    events.push({ ...pair, normal: first?.normal ?? pair.normal, type: oldKeys.has(key) ? 'stay' : 'enter', time: first?.time ?? 1 });
  }

  for (const pair of previous) {
    if (!active.has(pairKey(pair))) events.push({ ...pair, type: 'exit', time: 1 });
  }

  for (const [key, hit] of hits) {
    if (!oldKeys.has(key) && !active.has(key)) events.push({ ...hit, type: 'hit' });
  }

  return events.sort((a, b) => a.time - b.time || a.entityA - b.entityA || a.entityB - b.entityB);
};
