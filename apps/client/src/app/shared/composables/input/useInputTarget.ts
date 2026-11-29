import { onBeforeUnmount, onMounted, toValue, watch } from 'vue';
import type { MaybeRefOrGetter, Ref, WatchHandle } from 'vue';
import { Input } from '@/core/input';
import type { iInputTargetOptions, tInputTargetListener } from '@/core/input';

export function useInputTarget(
  element: Ref<HTMLElement | null>,
  action: MaybeRefOrGetter<string>,
  listener: tInputTargetListener,
  options?: iInputTargetOptions,
) {
  let stopWatching: WatchHandle | undefined;

  onMounted(() => {
    stopWatching = watch(
      [element, () => toValue(action)],
      ([target, actionName], _previous, onCleanup) => {
        if (!target) return;

        const registration = Input.registerTarget(target, actionName, listener, options);
        onCleanup(() => registration.unsubscribe());
      },
      { immediate: true, flush: 'post' },
    );
  });

  onBeforeUnmount(() => stopWatching?.());
}
