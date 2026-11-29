import { onBeforeUnmount, onMounted, toValue, watch } from 'vue';
import type { ComponentPublicInstance, MaybeRefOrGetter, WatchHandle } from 'vue';
import { Input } from '@/core/input';
import type { iInputSubscription, iInputTargetEvent } from '@/core/input';

export function useInputTargets<TKey extends string | number>(
  action: MaybeRefOrGetter<string>,
  listener: (key: TKey, event: iInputTargetEvent) => void,
) {
  const elements = new Map<TKey, HTMLElement>();
  const registrations = new Map<TKey, iInputSubscription>();
  let isMounted = false;
  let stopWatching: WatchHandle | undefined;

  function removeRegistration(key: TKey) {
    const registration = registrations.get(key);
    registrations.delete(key);
    registration?.unsubscribe();
  }

  function register(key: TKey, element: HTMLElement) {
    const registration = Input.registerTarget(element, toValue(action), (event) => listener(key, event));
    registrations.set(key, registration);
  }

  function setTarget(key: TKey, value: Element | ComponentPublicInstance | null) {
    const element = value instanceof HTMLElement ? value : null;
    if (elements.get(key) === element) return;

    removeRegistration(key);
    elements.delete(key);
    if (!element) return;

    elements.set(key, element);
    if (isMounted) register(key, element);
  }

  onMounted(() => {
    isMounted = true;
    stopWatching = watch(
      () => toValue(action),
      () => {
        for (const key of registrations.keys()) removeRegistration(key);
        for (const [key, element] of elements) register(key, element);
      },
      { immediate: true, flush: 'sync' },
    );
  });

  onBeforeUnmount(() => {
    isMounted = false;
    stopWatching?.();
    for (const key of registrations.keys()) removeRegistration(key);
    elements.clear();
  });

  return { setTarget };
}
