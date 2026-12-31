import { sweep } from '#physics/collision';
import { blocks } from '#physics/resolution';
import type { iContactPair } from '../../events/events.types';
import type { iStepBody } from '../state/state.types';
import { CONTACT_MARGIN } from '../step.constants';
import { candidates } from './pairs';

export const findHits = (bodies: iStepBody[], seconds: number, normals: ReadonlyMap<string, iContactPair['normal']>) => {
  const hits = [];

  for (const { key, a, b, solid } of candidates(bodies, seconds, CONTACT_MARGIN)) {
    const first = sweep(a, b, seconds, { margin: CONTACT_MARGIN, previousNormal: normals.get(key) });

    if (!first) continue;

    const canBlock = solid && (a.body.movable || b.body.movable);
    const blocking = canBlock && (first.time > 0 || blocks(a.body, b.body, first));
    hits.push({ key, a: a.body, b: b.body, hit: first, blocking, solid: canBlock });

    // A separating pair may turn around and collide again during the remaining time.
    if (first.time === 0 && canBlock && !blocking) {
      const next = sweep(a, b, seconds, { skipInitial: true, margin: CONTACT_MARGIN });

      if (next) hits.push({ key, a: a.body, b: b.body, hit: next, blocking: true, solid });
    }
  }

  return hits;
};
