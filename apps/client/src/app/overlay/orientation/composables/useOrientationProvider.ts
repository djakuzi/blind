import { computed, nextTick, ref, watch } from 'vue';
import { Input } from '@/core/input';
import { ToolView } from '@/core/platform';
import { useEventListener } from '@/app/shared/composables/dom/useEventListener';
import { useInputLayer } from '@/app/shared/composables/input/useInputLayer';
import { UI_INPUT_LAYER_PRIORITY } from '@/app/shared/constants/input/uiInput.const';

const ORIENTATION_ROOT_SELECTOR = '[data-app-orientation-root]';

export function useOrientationProvider() {
  const viewportRatio = ref(ToolView.getViewportRatio().value);
  const isVisible = computed(() => viewportRatio.value <= 1);
  const orientationElement = ref<HTMLElement | null>(null);
  let previousFocus: HTMLElement | undefined;

  const { layer } = useInputLayer(orientationElement, {
    active: isVisible,
    priority: UI_INPUT_LAYER_PRIORITY.orientation,
    trapFocus: true,
  });

  function updateViewport() {
    viewportRatio.value = ToolView.getViewportRatio().value;
  }

  function handleDocumentKeydown(event: KeyboardEvent) {
    if (!isVisible.value || event.ctrlKey || event.altKey || event.metaKey) return;

    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function handleFocusIn(event: FocusEvent) {
    const root = orientationElement.value;
    if (!isVisible.value || !root || !(event.target instanceof Node) || root.contains(event.target)) return;

    root.focus({ preventScroll: true });
  }

  useEventListener(window, 'resize', updateViewport);
  useEventListener(window, 'pageshow', updateViewport);
  useEventListener(document, 'keydown', handleDocumentKeydown, { capture: true });
  useEventListener(document, 'focusin', handleFocusIn, { capture: true });

  watch(
    isVisible,
    async (visible, _previous, onCleanup) => {
      let cancelled = false;
      onCleanup(() => {
        cancelled = true;
      });

      if (visible) {
        const active = document.activeElement;
        if (active instanceof HTMLElement && !orientationElement.value?.contains(active)) {
          previousFocus = active;
        }

        await nextTick();
        if (cancelled) return;

        orientationElement.value = document.querySelector<HTMLElement>(ORIENTATION_ROOT_SELECTOR);
        return;
      }

      const target = previousFocus;
      await nextTick();
      if (cancelled) return;

      orientationElement.value = null;
      await nextTick();
      if (cancelled) return;

      previousFocus = undefined;
      if (target?.isConnected && Input.getFocusableElements().includes(target)) {
        target.focus({ preventScroll: true });
      }
    },
    { immediate: true },
  );

  watch(layer, (current) => {
    if (current && isVisible.value) {
      orientationElement.value?.focus({ preventScroll: true });
    }
  });

  return {
    isVisible,
  };
}
