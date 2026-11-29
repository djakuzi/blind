<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { Input } from '@/core/input';
import { ToolView } from '@/core/platform';
import { useStaticLocale } from '@/app/features/locale/composables/useStaticLocale';
import WidgetOrientation from '@/app/overlay/orientation/widgets/WidgetOrientation.vue';
import { useEventListener } from '@/app/shared/composables/dom/useEventListener';
import { useInputLayer } from '@/app/shared/composables/input/useInputLayer';
import { UI_INPUT_LAYER_PRIORITY } from '@/app/shared/constants/input/uiInput.const';

const locale = useStaticLocale(['orientation']);
const viewportRatio = ref(ToolView.getViewportRatio().value);
const isBlocked = computed(() => viewportRatio.value <= 1);
const orientationElement = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | undefined;

useInputLayer(orientationElement, { active: isBlocked, priority: UI_INPUT_LAYER_PRIORITY.orientation, trapFocus: true });

function updateViewport() {
  viewportRatio.value = ToolView.getViewportRatio().value;
}

useEventListener(window, 'resize', updateViewport);
useEventListener(window, 'pageshow', updateViewport);

function handleKeydown(event: KeyboardEvent) {
  if (!isBlocked.value || event.ctrlKey || event.altKey || event.metaKey) return;

  event.preventDefault();
  event.stopImmediatePropagation();
}

useEventListener(document, 'keydown', handleKeydown, { capture: true });

watch(
  isBlocked,
  async (blocked) => {
    if (blocked) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
      await nextTick();
      if (isBlocked.value) orientationElement.value?.focus({ preventScroll: true });
      return;
    }

    const target = previousFocus;
    previousFocus = undefined;
    await nextTick();
    if (!isBlocked.value && target?.isConnected && Input.getFocusableElements().includes(target)) {
      target.focus({ preventScroll: true });
    }
  },
  { immediate: true, flush: 'sync' },
);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isBlocked"
      ref="orientationElement"
      class="provider-orientation"
      role="dialog"
      aria-modal="true"
      :aria-label="locale.orientation.title"
      tabindex="-1"
    >
      <WidgetOrientation :title="locale.orientation.title" :description="locale.orientation.description" />
    </div>
  </Teleport>
</template>

<style scoped>
.provider-orientation {
  position: fixed;
  z-index: calc(var(--app-layer-loader) + 1);
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--app-safe-area-top) var(--app-safe-area-right) var(--app-safe-area-bottom) var(--app-safe-area-left);
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--app-color-background);
}
</style>
