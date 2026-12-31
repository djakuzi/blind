import type { iSystemContext } from '#ecs';
import { restingContact } from '#physics/collision';
import { resolveGroup } from '#physics/resolution';
import { pairKey } from '../events/events';
import type { iContactPair } from '../events/events.types';
import { candidates } from './pairs/pairs';
import { findHits } from './pairs/findHits';
import { readBodies, advance, commit } from './state/state';
import { CONTACT_MARGIN, MAX_STALLED_PASSES } from './step.constants';

export const step = (context: iSystemContext, seconds: number, previous: readonly iContactPair[]) => {
  const bodies = readBodies(context);
  const normals = new Map(previous.map((pair) => [pairKey(pair), pair.normal]));
  const hits = new Map<string, iContactPair & { time: number }>();
  let remaining = seconds;
  let stalledPasses = 0;

  while (remaining > 0) {
    const predictions = findHits(bodies, remaining, normals);
    let fraction = 1;

    for (const { hit, blocking } of predictions) if (blocking) fraction = Math.min(fraction, hit.time);

    advance(bodies, remaining * fraction);

    // Discard predicted sensor crossings beyond the first change of trajectory.
    for (const { key, a, b, hit } of predictions) {
      if (hit.time > fraction) continue;

      const pair = { entityA: a.id, entityB: b.id, normal: hit.normal };

      // Events use the first hit, but the next solver pass needs the latest contact side.
      normals.set(key, hit.normal);

      if (!hits.has(key)) hits.set(key, { ...pair, time: 1 - (remaining / seconds) * (1 - hit.time) });
    }

    resolveGroup(predictions.filter(({ solid, hit }) => solid && hit.time === fraction));

    const next = remaining * (1 - fraction);
    stalledPasses = next === remaining ? stalledPasses + 1 : 0;

    if (stalledPasses >= MAX_STALLED_PASSES) throw new RangeError('Physics step did not converge');

    remaining = next;
  }

  const current: iContactPair[] = [];

  for (const { key, a, b } of candidates(bodies, 0, CONTACT_MARGIN)) {
    const result = restingContact(a.shape, b.shape, CONTACT_MARGIN, normals.get(key));

    if (result) current.push({ entityA: a.body.id, entityB: b.body.id, normal: result.normal });
  }

  commit(bodies);

  return { current, hits };
};
