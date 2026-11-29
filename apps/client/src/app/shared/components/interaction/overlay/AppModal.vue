<script setup lang="ts">
import type { PropsHeight, PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsPadding } from '@/app/shared/types/props/spacing.props';
import type { PropsAccessibility } from '@/app/shared/types/props/accessibility.props';
import type { PropsAppCard } from '@/app/shared/components/elements/card/AppCard.vue';
import { computed, nextTick, onBeforeUnmount, ref, useSlots, watch } from 'vue';
import { useInputLayer } from '@/app/shared/composables/input/useInputLayer';
import { useInputTarget } from '@/app/shared/composables/input/useInputTarget';
import { UI_INPUT_ACTION, UI_INPUT_CONTEXT } from '@/app/shared/constants/input/uiInput.const';
import { Input } from '@/core/input';
import { LibStyle } from '@/core/lib/style';
import AppCard from '@/app/shared/components/elements/card/AppCard.vue';

import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';
import { resolveLayerValue, type tLayerValue } from '@/app/shared/styles/contracts/layer.contract';
import { resolvePaddingValue } from '@/app/shared/styles/contracts/padding.contract';

export type tAppModalCardOptions = Pick<
  PropsAppCard,
  'cornerStyle' | 'glow' | 'backgroundColor' | 'borderColor' | 'borderWidth' | 'borderStyle' | 'borderRadius'
>;

export interface PropsAppModal extends PropsWidth, Pick<PropsHeight, 'maxHeight'>, PropsAccessibility {
  modelValue: boolean;
  layer?: tLayerValue;
  backdropColor?: tColorValue;
  closeOnBackdrop?: boolean;
  closeOnAction?: boolean;
  lockScroll?: boolean;
  optionsCard?: tAppModalCardOptions;
  optionsHeader?: PropsPadding;
  optionsBody?: PropsPadding;
  optionsFooter?: PropsPadding;
}

const props = withDefaults(defineProps<PropsAppModal>(), {
  layer: 'modal',
  width: '100%',
  maxWidth: '100rem',
  maxHeight: '100%',
  backdropColor: 'surface-overlay',
  closeOnBackdrop: true,
  closeOnAction: true,
  lockScroll: true,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  ariaDescribedby: undefined,
  optionsCard: undefined,
  optionsHeader: undefined,
  optionsBody: undefined,
  optionsFooter: undefined,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const slots = useSlots();
const backdropRef = ref<HTMLElement | null>(null);
const modalPanelRef = ref<HTMLElement | null>(null);
const { layer: inputLayer } = useInputLayer(backdropRef, { active: () => props.modelValue });
useInputTarget(
  backdropRef,
  UI_INPUT_ACTION.activate,
  (event) => {
    if (event.phase === 'release' && props.modelValue && props.closeOnBackdrop) closeModal();
  },
  {
    pointerOnly: true,
    requireFocus: false,
    directTarget: true,
  },
);
const elementToRestoreFocus = ref<HTMLElement | null>(null);
const previousBodyOverflow = ref<string | null>(null);
const isScrollLocked = ref(false);

const hasHeaderSlot = computed(() => Boolean(slots.header));
const hasFooterSlot = computed(() => Boolean(slots.footer));

const cardProps = computed<NonNullable<PropsAppModal['optionsCard']>>(() => ({
  ...props.optionsCard,
  cornerStyle: props.optionsCard?.cornerStyle ?? 'angular',
  glow: props.optionsCard?.glow ?? true,
  backgroundColor: props.optionsCard?.backgroundColor ?? 'surface-elevated',
  borderColor: props.optionsCard?.borderColor ?? 'border-contrast',
  borderWidth: props.optionsCard?.borderWidth ?? 'thick',
  borderStyle: props.optionsCard?.borderStyle ?? 'solid',
  borderRadius: props.optionsCard?.borderRadius ?? 'xl',
}));

const modalStyle = computed(() => ({
  '--cp-modal-layer': resolveLayerValue(props.layer),
  '--cp-modal-width': LibStyle.toSizeValue(props.width),
  '--cp-modal-max-width': LibStyle.toSizeValue(props.maxWidth),
  '--cp-modal-max-height': LibStyle.toSizeValue(props.maxHeight),
  '--cp-modal-backdrop-color': resolveColorValue(props.backdropColor),
  '--cp-modal-header-padding-x': resolvePaddingValue(props.optionsHeader?.paddingX ?? 6),
  '--cp-modal-header-padding-y': resolvePaddingValue(props.optionsHeader?.paddingY ?? 5),
  '--cp-modal-body-padding-x': resolvePaddingValue(props.optionsBody?.paddingX ?? 6),
  '--cp-modal-body-padding-y': resolvePaddingValue(props.optionsBody?.paddingY ?? 5),
  '--cp-modal-footer-padding-x': resolvePaddingValue(props.optionsFooter?.paddingX ?? 6),
  '--cp-modal-footer-padding-y': resolvePaddingValue(props.optionsFooter?.paddingY ?? 5),
}));

function closeModal() {
  emit('update:modelValue', false);
}

function handleTab(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (Input.getActiveContext() !== UI_INPUT_CONTEXT || !inputLayer.value || Input.getActiveLayer(UI_INPUT_CONTEXT) !== inputLayer.value.id)
    return;
  const panel = modalPanelRef.value;
  if (!panel) return;

  const candidates = Array.from(
    panel.querySelectorAll<HTMLElement>(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex], [contenteditable]:not([contenteditable="false"])',
    ),
  ).filter((element) => {
    if (
      (element.tabIndex < 0 && !(element.isContentEditable && !element.hasAttribute('tabindex'))) ||
      element.hasAttribute(Input.Attributes.FocusDisabled) ||
      element.closest('[hidden], [inert], [aria-hidden="true"]')
    )
      return false;
    if (element.getClientRects().length === 0) return false;
    const visibility = getComputedStyle(element).visibility;
    return visibility !== 'hidden' && visibility !== 'collapse';
  });

  event.preventDefault();
  if (!candidates.length) {
    panel.focus({ preventScroll: true });
    return;
  }
  const current = candidates.indexOf(panel.ownerDocument.activeElement as HTMLElement);
  const next =
    current === -1
      ? event.shiftKey
        ? candidates.length - 1
        : 0
      : (current + (event.shiftKey ? -1 : 1) + candidates.length) % candidates.length;
  candidates[next]?.focus({ preventScroll: true });
}

function lockBodyScroll() {
  if (!props.lockScroll || isScrollLocked.value) {
    return;
  }

  previousBodyOverflow.value = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  isScrollLocked.value = true;
}

function unlockBodyScroll() {
  if (!isScrollLocked.value) {
    return;
  }

  document.body.style.overflow = previousBodyOverflow.value ?? '';
  previousBodyOverflow.value = null;
  isScrollLocked.value = false;
}

watch(inputLayer, (layer, _previous, onCleanup) => {
  if (!layer) return;
  const subscription = layer.subscribe(UI_INPUT_ACTION.close, (event) => {
    if (event.phase === 'press' && props.modelValue && props.closeOnAction) closeModal();
  });
  onCleanup(() => subscription.unsubscribe());
});

async function handleOpen() {
  const activeElement = document.activeElement;
  const shouldSaveFocus = activeElement instanceof HTMLElement && !modalPanelRef.value?.contains(activeElement);

  if (shouldSaveFocus) {
    elementToRestoreFocus.value = activeElement;
  }

  if (!elementToRestoreFocus.value && activeElement instanceof HTMLElement) {
    elementToRestoreFocus.value = activeElement;
  }

  lockBodyScroll();

  await nextTick();
  modalPanelRef.value?.focus({ preventScroll: true });
}

function restoreFocus() {
  if (props.modelValue) {
    return;
  }

  if (elementToRestoreFocus.value?.isConnected) {
    elementToRestoreFocus.value.focus({ preventScroll: true });
  }

  elementToRestoreFocus.value = null;
}

function handleAfterLeave() {
  restoreFocus();
}

function handleClose() {
  unlockBodyScroll();
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      handleOpen();
      return;
    }

    handleClose();
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  unlockBodyScroll();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="app-modal" @after-leave="handleAfterLeave">
      <div v-if="modelValue" ref="backdropRef" class="app-modal" :style="modalStyle">
        <div
          ref="modalPanelRef"
          class="app-modal__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          :aria-describedby="ariaDescribedby"
          tabindex="-1"
          @keydown.tab="handleTab"
        >
          <AppCard v-bind="cardProps" class="app-modal__card" padding-x="0" padding-y="0" overflow="hidden">
            <header v-if="hasHeaderSlot" class="app-modal__header">
              <slot name="header" />
            </header>

            <div class="app-modal__body">
              <slot />
            </div>

            <footer v-if="hasFooterSlot" class="app-modal__footer">
              <slot name="footer" />
            </footer>
          </AppCard>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.app-modal {
  position: fixed;
  z-index: var(--cp-modal-layer);
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-width: 0;
  height: 100dvh;
  padding: var(--app-safe-area-top) var(--app-safe-area-right) var(--app-safe-area-bottom) var(--app-safe-area-left);
  box-sizing: border-box;
  background: var(--cp-modal-backdrop-color);
}

.app-modal__panel {
  display: flex;
  flex-direction: column;
  width: var(--cp-modal-width);
  max-width: var(--cp-modal-max-width);
  max-height: var(--cp-modal-max-height);
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  overflow: visible;
  transform: scale(1);
}

.app-modal__card {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

.app-modal__header {
  flex: 0 0 auto;
  min-width: 0;
  padding: var(--cp-modal-header-padding-y) var(--cp-modal-header-padding-x);
  text-align: center;
}

.app-modal__body {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  padding: var(--cp-modal-body-padding-y) var(--cp-modal-body-padding-x);
  overflow-x: hidden;
  overflow-y: auto;
}

.app-modal__footer {
  flex: 0 0 auto;
  min-width: 0;
  padding: var(--cp-modal-footer-padding-y) var(--cp-modal-footer-padding-x);
}

.app-modal-enter-active,
.app-modal-leave-active {
  transition: opacity var(--app-motion-duration-medium) var(--app-motion-ease-default);

  .app-modal__panel {
    transition:
      opacity var(--app-motion-duration-medium) var(--app-motion-ease-default),
      transform var(--app-motion-duration-medium) var(--app-motion-ease-default);
  }
}

.app-modal-enter-from,
.app-modal-leave-to {
  opacity: 0;

  .app-modal__panel {
    opacity: 0;
    transform: scale(0.98);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-modal-enter-active,
  .app-modal-leave-active,
  .app-modal-enter-active .app-modal__panel,
  .app-modal-leave-active .app-modal__panel {
    transition: none;
  }
}
</style>
