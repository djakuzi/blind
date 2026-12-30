import type { iSystemContext, tSystem } from '#ecs';
import { checkEntities, copyPair, restoreHistory } from './history/history';
import { collectEvents } from './events/events';
import type { iCollisionEvent, iContactPair } from './events/events.types';
import { step } from './step/step';
import type { iSimulation } from './simulation.types';

const create = (): iSimulation => {
  let owner: iSystemContext | undefined;
  let previous: iContactPair[] = [];
  let events: iCollisionEvent[] = [];
  const system: tSystem = (context, deltaTime) => {
    if (!Number.isFinite(deltaTime) || deltaTime < 0) throw new RangeError('Invalid simulation delta time');

    if (owner && owner !== context) throw new Error('Physics simulation belongs to another world');

    if (!owner) checkEntities(context, previous);

    owner = context;
    events = [];

    if (deltaTime === 0) return;

    const { current, hits } = step(context, deltaTime);
    events = collectEvents(previous, current, hits);
    previous = current;
  };

  return {
    system,
    getEvents: () => events,
    getContacts: () => previous.map(copyPair),
    restoreContacts: (contacts) => {
      previous = restoreHistory(contacts, owner);
      events = [];
    },
    reset: () => {
      previous = [];
      events = [];
      owner = undefined;
    },
  };
};

export const simulation = { create };

export type { iSimulation } from './simulation.types';
export type { iContactPair, iCollisionEvent } from './events/events.types';
