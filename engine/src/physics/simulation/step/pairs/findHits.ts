import { sweep } from '#physics/collision';
import { blocks } from '#physics/resolution';
import type { iStepBody } from '../state/state.types';
import { CONTACT_MARGIN } from '../step.constants';
import { candidates } from './pairs';

export const findHits = (bodies: iStepBody[], seconds: number) => {
  const hits = [];

  for (const { a, b, solid } of candidates(bodies, seconds, CONTACT_MARGIN)) {
    const first = sweep(a, b, seconds, false, CONTACT_MARGIN);

    if (!first) continue;

    const canBlock = solid && (a.body.movable || b.body.movable);
    const blocking = canBlock && (first.time > 0 || blocks(a.body, b.body, first));
    hits.push({ a: a.body, b: b.body, hit: first, blocking, solid: canBlock });

    // A separating pair may turn around and collide again during the remaining time.
    if (first.time === 0 && canBlock && !blocking) {
      const next = sweep(a, b, seconds, true, CONTACT_MARGIN);

      if (next) hits.push({ a: a.body, b: b.body, hit: next, blocking: true, solid });
    }
  }

  return hits;
};
