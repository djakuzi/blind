import type { iInputSubscription, tInputEvent, tInputEventName, tInputListener } from '../type';

export function createInputEventBus() {
  const listeners = new Set<tInputListener>();

  function emit(event: tInputEvent) {
    for (const listener of listeners) listener(event);
  }

  function subscribe<T extends tInputEventName>(name: T, listener: tInputListener<T>): iInputSubscription {
    const handler: tInputListener = (event) => {
      if (event.name === name) listener(event as tInputEvent & { name: T });
    };
    listeners.add(handler);
    return {
      unsubscribe: () => {
        listeners.delete(handler);
      },
    };
  }

  return { emit, subscribe };
}
