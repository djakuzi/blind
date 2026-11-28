import type { iInputActionEvent, iInputSubscription, tInputActionListener } from '../type';

export function createInputActionBus() {
  const listeners = new Set<{ context: string; action: string; layerId?: symbol; listener: tInputActionListener }>();

  function subscribe(context: string, action: string, listener: tInputActionListener, layerId?: symbol): iInputSubscription {
    const subscription = { context, action, layerId, listener };
    listeners.add(subscription);
    return {
      unsubscribe: () => {
        listeners.delete(subscription);
      },
    };
  }

  function emit(event: iInputActionEvent, canContinue: () => boolean = () => true) {
    for (const subscription of listeners) {
      if (!canContinue()) break;
      if (subscription.context === event.context && subscription.action === event.action && subscription.layerId === event.layerId) {
        subscription.listener(event);
      }
    }
  }

  function removeLayer(layerId: symbol) {
    for (const subscription of listeners) {
      if (subscription.layerId === layerId) listeners.delete(subscription);
    }
  }

  return { subscribe, emit, removeLayer };
}
