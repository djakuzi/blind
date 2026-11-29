<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { useLoaderProvider } from '@/app/overlay/loader/composables/useLoaderProvider';
import { useEventListener } from '@/app/shared/composables/dom/useEventListener';
import WidgetLoaderApp from '@/app/overlay/loader/widgets/WidgetLoaderApp.vue';
import { useInputLayer } from '@/app/shared/composables/input/useInputLayer';
import { UI_INPUT_LAYER_PRIORITY } from '@/app/shared/constants/input/uiInput.const';

const emit = defineEmits<{
  hidden: [];
}>();

const loader = useLoaderProvider();
const loaderElement = ref<HTMLElement | null>(null);
useInputLayer(loaderElement, { active: loader.isInputBlocked, priority: UI_INPUT_LAYER_PRIORITY.loader, trapFocus: true });

const LOADER_ROOT_SELECTOR = '[data-app-loader-root]';

function handleHidden() {
  loader.handleHidden();
  emit('hidden');
}

function getLoaderRoot() {
  return document.querySelector<HTMLElement>(LOADER_ROOT_SELECTOR);
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (!loader.isInputBlocked.value) {
    return;
  }

  if (!loader.isVisible.value) {
    if (!event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }

    return;
  }

  const loaderRoot = getLoaderRoot();
  const target = event.target;

  if (!loaderRoot || !(target instanceof Node) || !loaderRoot.contains(target)) {
    if (!event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }

    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
}

watch(
  () => loader.isVisible.value,
  async (isVisible) => {
    if (!isVisible) {
      return;
    }

    await nextTick();
    if (!loader.isVisible.value) return;
    loaderElement.value = getLoaderRoot();
    loaderElement.value?.focus({ preventScroll: true });
  },
  { immediate: true },
);

useEventListener(document, 'keydown', handleDocumentKeydown, {
  capture: true,
});
</script>

<template>
  <WidgetLoaderApp
    :is-visible="loader.isVisible.value"
    :progress="loader.progress.value"
    :progress-mode="loader.progressMode.value"
    :text="loader.text.value"
    :error="loader.error.value"
    @hidden="handleHidden"
  />
</template>
