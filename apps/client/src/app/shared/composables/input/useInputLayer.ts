import { onBeforeUnmount, onMounted, readonly, shallowRef, toValue, watch } from 'vue';
import type { MaybeRefOrGetter, Ref, WatchHandle } from 'vue';
import { Input } from '@/core/input';
import type { iInputLayer } from '@/core/input';
import { UI_INPUT_CONTEXT } from '@/app/shared/constants/input/uiInput.const';

export interface iInputLayerComposableOptions {
  context?: string;
  active?: MaybeRefOrGetter<boolean>;
  priority?: number;
  trapFocus?: boolean;
}

export function useInputLayer(element: Ref<HTMLElement | null>, options: iInputLayerComposableOptions = {}) {
  const layer = shallowRef<iInputLayer>();
  let stopWatching: WatchHandle | undefined;

  onMounted(() => {
    stopWatching = watch(
      [element, () => toValue(options.active ?? true)],
      ([root, active], _previous, onCleanup) => {
        if (!root || !active) return;

        const current = Input.openLayer(options.context ?? UI_INPUT_CONTEXT, {
          element: root,
          priority: options.priority,
          trapFocus: options.trapFocus,
        });
        layer.value = current;
        onCleanup(() => {
          current.close();
          if (layer.value === current) layer.value = undefined;
        });
      },
      { immediate: true, flush: 'post' },
    );
  });

  onBeforeUnmount(() => stopWatching?.());

  return { layer: readonly(layer) };
}
