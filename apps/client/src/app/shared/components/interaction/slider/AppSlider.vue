<script setup lang="ts">
import type { PropsWidth } from '@/app/shared/types/props/dimensions.props';
import type { PropsSizeVariant } from '@/app/shared/types/props/size.props';
import type { PropsDisabled, PropsSelectionFeedback } from '@/app/shared/types/props/interaction.props';
import type { PropsInput } from '@/app/shared/types/props/input.props';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useResizeObserver } from '@/app/shared/composables/dom/useResizeObserver';
import { useSelectionFeedback } from '@/app/shared/composables/interaction/useSelectionFeedback';
import { useAppCursor } from '@/app/shared/composables/interaction/useAppCursor';
import { useInputOptions } from '@/app/shared/composables/input/useInputOptions';
import { useInputTarget } from '@/app/shared/composables/input/useInputTarget';
import { UI_INPUT_ACTION } from '@/app/shared/constants/input/uiInput.const';
import { LibStyle } from '@/core/lib/style';
import { Input } from '@/core/input';
import type { iPointerInputEvent, iWheelInputEvent } from '@/core/input';
import type { tStyleSizeValue } from '@/core/lib/style';
import type { tBaseSizeVariant } from '@/app/shared/styles/contracts/base';
import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';
import { resolveSpaceValue, type tSpaceValue } from '@/app/shared/styles/contracts/space.contract';
import { LibNumber } from '@/core/lib/number';
import { LibScheduler } from '@/core/lib/scheduler';

export interface iAppSliderItemOptions {
  width?: tStyleSizeValue;
  maxWidth?: tStyleSizeValue;
  gap?: tSpaceValue;
  inactiveScale?: number;
  inactiveOpacity?: number;
}

export interface iAppSliderDotsOptions {
  gap?: tSpaceValue;
  size?: tStyleSizeValue;
  color?: tColorValue;
  activeColor?: tColorValue;
}

export interface PropsAppSlider extends PropsWidth, PropsSizeVariant, PropsDisabled, PropsSelectionFeedback, PropsInput {
  modelValue: number;
  count: number;
  optionsItem?: iAppSliderItemOptions;
  viewportBleed?: tSpaceValue;
  contentDotsGap?: tSpaceValue;
  dotsHintGap?: tSpaceValue;
  optionsDots?: iAppSliderDotsOptions;
  wheel?: boolean;
  accessibilityLabel: string;
  itemAccessibilityLabel: (index: number, count: number) => string;
}

const props = withDefaults(defineProps<PropsAppSlider>(), {
  size: 'middle',
  width: '100%',
  maxWidth: '100%',
  optionsItem: undefined,
  viewportBleed: 0,
  contentDotsGap: undefined,
  dotsHintGap: 12,
  optionsDots: undefined,
  wheel: true,
  disabled: false,
  sound: 'sfx.selection.shift',
  vibration: true,
  input: undefined,
});

const { triggerSelectionFeedback } = useSelectionFeedback(props);
const { inputFocus } = useInputOptions(props);
const cursor = useAppCursor();

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

defineSlots<{
  item(props: { index: number; active: boolean }): unknown;

  hint?(props: { wheelEnabled: boolean; canNavigate: boolean }): unknown;
}>();

const SIZE_MAP: Record<
  tBaseSizeVariant,
  {
    contentDotsGap: tSpaceValue;
    dotsHintGap: tSpaceValue;
  }
> = {
  small: {
    contentDotsGap: 4,
    dotsHintGap: 2,
  },
  middle: {
    contentDotsGap: 6,
    dotsHintGap: 3,
  },
  big: {
    contentDotsGap: 8,
    dotsHintGap: 4,
  },
};

const DRAG_START_THRESHOLD = 12;
const DRAG_SWITCH_THRESHOLD = 20;

const viewportElement = ref<HTMLElement | null>(null);
const trackElement = ref<HTMLElement | null>(null);
const trackTranslate = ref(0);
const dragOffset = ref(0);
const isDragging = ref(false);

let activePointerId: number | null = null;
let pointerStartX = 0;
let pointerMoved = false;
let pendingDragStep = 0;
const dragFrame = LibScheduler.createAnimationFrame();
const positionFrame = LibScheduler.createAnimationFrame();
const wheelResetTimer = LibScheduler.createTimeout();

let wheelGestureActive = false;

const sizeConfig = computed(() => SIZE_MAP[props.size]);

const itemOptions = computed<Required<iAppSliderItemOptions>>(() => ({
  width: props.optionsItem?.width ?? '70%',
  maxWidth: props.optionsItem?.maxWidth ?? '100%',
  gap: props.optionsItem?.gap ?? 6,
  inactiveScale: props.optionsItem?.inactiveScale ?? 0.88,
  inactiveOpacity: props.optionsItem?.inactiveOpacity ?? 0.45,
}));

const dotsOptions = computed<Required<iAppSliderDotsOptions>>(() => ({
  gap: props.optionsDots?.gap ?? 6,
  size: props.optionsDots?.size ?? '1rem',
  color: props.optionsDots?.color ?? 'border-strong',
  activeColor: props.optionsDots?.activeColor ?? 'primary',
}));

const indexes = computed(() => Array.from({ length: Math.max(0, props.count) }, (_, index) => index));
const maxIndex = computed(() => Math.max(0, props.count - 1));
const activeIndex = computed(() => LibNumber.clamp(props.modelValue, 0, maxIndex.value));

const sliderWidth = computed(() => LibStyle.toSizeValue(props.width));
const sliderMaxWidth = computed(() => LibStyle.toSizeValue(props.maxWidth));
const sliderItemWidth = computed(() => LibStyle.toSizeValue(itemOptions.value.width));
const sliderItemMaxWidth = computed(() => LibStyle.toSizeValue(itemOptions.value.maxWidth));
const sliderItemGap = computed(() => resolveSpaceValue(itemOptions.value.gap));
const sliderContentDotsGap = computed(() => resolveSpaceValue(props.contentDotsGap ?? sizeConfig.value.contentDotsGap));
const sliderDotsHintGap = computed(() => resolveSpaceValue(props.dotsHintGap ?? sizeConfig.value.dotsHintGap));
const sliderDotsGap = computed(() => resolveSpaceValue(dotsOptions.value.gap));
const sliderDotSize = computed(() => LibStyle.toSizeValue(dotsOptions.value.size));
const sliderDotColor = computed(() => resolveColorValue(dotsOptions.value.color));
const sliderActiveDotColor = computed(() => resolveColorValue(dotsOptions.value.activeColor));
const sliderInactiveScale = computed(() => LibNumber.clamp(itemOptions.value.inactiveScale, 0, 1));
const sliderInactiveOpacity = computed(() => LibNumber.clamp(itemOptions.value.inactiveOpacity, 0, 1));
const sliderViewportClipPath = computed(() => {
  const bleed = resolveSpaceValue(props.viewportBleed) ?? '0px';

  return `inset(calc(0px - ${bleed}) 0 calc(0px - ${bleed}) 0)`;
});

const trackTransform = computed(() => `translate3d(${trackTranslate.value + dragOffset.value}px, 0, 0)`);

function isItemActive(index: number) {
  return index === activeIndex.value;
}

function setActiveIndex(index: number) {
  if (props.disabled) {
    return;
  }

  const nextIndex = LibNumber.clamp(index, 0, maxIndex.value);

  if (nextIndex === activeIndex.value) {
    return;
  }

  emit('update:modelValue', nextIndex);

  triggerSelectionFeedback();
}

function getActiveItemElement() {
  const track = trackElement.value;

  if (!track) {
    return null;
  }

  return track.children[activeIndex.value] as HTMLElement | undefined;
}

async function updateTrackPosition() {
  await nextTick();

  positionFrame.request(() => {
    const viewport = viewportElement.value;
    const activeItem = getActiveItemElement();

    if (!viewport || !activeItem) {
      trackTranslate.value = 0;
      return;
    }

    const itemCenter = activeItem.offsetLeft + activeItem.offsetWidth / 2;
    const viewportCenter = viewport.clientWidth / 2;

    trackTranslate.value = viewportCenter - itemCenter;
  });
}

function resolveVisualDragOffset(offset: number) {
  const isFirst = activeIndex.value === 0;
  const isLast = activeIndex.value === maxIndex.value;

  if ((isFirst && offset > 0) || (isLast && offset < 0)) {
    return offset * 0.25;
  }

  return offset;
}

function updateDragOffset(offset: number) {
  dragFrame.request(() => {
    dragOffset.value = resolveVisualDragOffset(offset);
  });
}

function captureSliderPointer(pointerId: number) {
  const viewport = viewportElement.value;

  if (!viewport || viewport.hasPointerCapture(pointerId)) {
    return;
  }

  viewport.setPointerCapture(pointerId);
}

function releaseSliderPointer(pointerId: number) {
  const viewport = viewportElement.value;

  if (!viewport || !viewport.hasPointerCapture(pointerId)) {
    return;
  }

  viewport.releasePointerCapture(pointerId);
}

function resetPointerState() {
  dragFrame.cancel();
  cursor.release();

  activePointerId = null;
  pointerStartX = 0;
  pendingDragStep = 0;
  isDragging.value = false;
  dragOffset.value = 0;
}

function handlePointerDown(event: iPointerInputEvent) {
  if (props.disabled || props.count <= 1 || !event.isPrimary || activePointerId !== null) {
    return;
  }

  if (event.pointerType === 'mouse' && event.button !== 0) {
    return;
  }

  activePointerId = event.pointerId;
  pointerStartX = event.position.x;
  pointerMoved = false;
}

function resolveDragStep(offset: number) {
  return Math.abs(offset) >= DRAG_SWITCH_THRESHOLD ? -Math.sign(offset) : 0;
}

function handlePointerMove(event: iPointerInputEvent) {
  if (event.pointerId !== activePointerId) {
    return;
  }

  const offset = event.position.x - pointerStartX;
  const distance = Math.abs(offset);
  const step = resolveDragStep(offset);
  // Keep the crossed threshold unless the pointer moves back into the starting area.
  if (step !== 0 || distance < DRAG_START_THRESHOLD) {
    pendingDragStep = step;
  }

  if (!isDragging.value) {
    if (distance < DRAG_START_THRESHOLD) {
      return;
    }

    isDragging.value = true;
    pointerMoved = true;
    captureSliderPointer(event.pointerId);
    const viewport = viewportElement.value;
    if (viewport && (event.source === 'mouse' || event.source === 'pen')) {
      cursor.claim({ gesture: 'drag', pointerId: event.pointerId, target: viewport });
    }
  }

  updateDragOffset(offset);
}

function handlePointerUp(event: iPointerInputEvent) {
  if (event.pointerId !== activePointerId) {
    return;
  }

  const offset = event.position.x - pointerStartX;
  const step = resolveDragStep(offset) || pendingDragStep;

  releaseSliderPointer(event.pointerId);
  resetPointerState();
  if (step !== 0) {
    pointerMoved = true;
    setActiveIndex(activeIndex.value + step);
  }
}

function handlePointerCancel(event: iPointerInputEvent) {
  if (event.pointerId !== activePointerId) {
    return;
  }

  releaseSliderPointer(event.pointerId);
  resetPointerState();
}

function handleClickCapture(event: MouseEvent) {
  if (!pointerMoved) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  pointerMoved = false;
}

function resetWheelGestureSoon() {
  wheelResetTimer.start(() => {
    wheelGestureActive = false;
  }, 180);
}

function handleWheel(event: iWheelInputEvent) {
  if (props.disabled || !props.wheel || props.count <= 1) {
    return;
  }

  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;

  if (Math.abs(delta) < 4) {
    return;
  }

  if (wheelGestureActive) {
    event.preventDefault();
    resetWheelGestureSoon();
    return;
  }

  const direction = delta > 0 ? 1 : -1;
  const nextIndex = LibNumber.clamp(activeIndex.value + direction, 0, maxIndex.value);

  if (nextIndex === activeIndex.value) {
    return;
  }

  event.preventDefault();

  wheelGestureActive = true;
  setActiveIndex(nextIndex);
  resetWheelGestureSoon();
}

useInputTarget(viewportElement, UI_INPUT_ACTION.previous, (event) => {
  if (event.phase === 'press') setActiveIndex(activeIndex.value - 1);
});

useInputTarget(viewportElement, UI_INPUT_ACTION.next, (event) => {
  if (event.phase === 'press') setActiveIndex(activeIndex.value + 1);
});

useInputTarget(
  viewportElement,
  UI_INPUT_ACTION.activate,
  (event) => {
    const input = event.input;
    if (input.source === 'keyboard' || input.source === 'wheel') return;
    if (event.phase === 'press') handlePointerDown(input);
    else if (event.phase === 'move') handlePointerMove(input);
    else if (event.phase === 'release') handlePointerUp(input);
    else if (event.phase === 'cancel') handlePointerCancel(input);
  },
  { pointerOnly: true, requireFocus: false, receiveFromChildren: true, releaseOutside: true },
);

useInputTarget(
  viewportElement,
  UI_INPUT_ACTION.wheel,
  (event) => {
    if (event.input.source === 'wheel') handleWheel(event.input);
  },
  { requireFocus: false },
);

watch(activeIndex, async () => {
  const viewport = viewportElement.value;
  const focused = viewport?.ownerDocument.activeElement;
  if (!viewport || !focused || !viewport.contains(focused)) return;

  await nextTick();
  const currentFocus = viewport.ownerDocument.activeElement;
  if (currentFocus !== focused && currentFocus !== viewport.ownerDocument.body) return;
  getActiveItemElement()?.querySelector<HTMLElement>(`[${Input.Attributes.Focus}]`)?.focus({ preventScroll: true });
});

watch(
  [activeIndex, () => props.count, () => itemOptions.value.width, () => itemOptions.value.maxWidth, () => itemOptions.value.gap],
  () => {
    updateTrackPosition();
  },
);

watch(
  () => props.disabled || props.count <= 1,
  (unavailable) => {
    if (unavailable && activePointerId !== null) {
      releaseSliderPointer(activePointerId);
      resetPointerState();
    }
  },
  { flush: 'sync' },
);

useResizeObserver([viewportElement, trackElement], () => {
  updateTrackPosition();
});

onMounted(() => {
  updateTrackPosition();
});

onBeforeUnmount(() => {
  dragFrame.cancel();
  positionFrame.cancel();
  wheelResetTimer.cancel();
});
</script>

<template>
  <div
    class="app-slider app-focus-reveal-scope"
    :class="{
      'app-slider--dragging': isDragging,
    }"
    role="region"
    :aria-label="accessibilityLabel"
  >
    <div
      ref="viewportElement"
      v-bind="{
        [Input.Attributes.NavigationOwn]: inputFocus && !disabled ? Input.Navigation.Horizontal : null,
      }"
      class="app-slider__viewport"
      :data-cursor="disabled ? 'disabled' : count > 1 ? 'grab' : 'default'"
      @click.capture="handleClickCapture"
      @keydown.left.prevent
      @keydown.right.prevent
    >
      <div class="app-slider__viewport-clip">
        <div ref="trackElement" class="app-slider__track" :style="{ transform: trackTransform }">
          <div
            v-for="index in indexes"
            :key="index"
            class="app-slider__item"
            :class="{ 'app-slider__item--active': isItemActive(index) }"
            role="group"
            :aria-label="itemAccessibilityLabel(index, count)"
            :aria-hidden="!isItemActive(index)"
            :inert="!isItemActive(index)"
          >
            <div class="app-slider__item-content">
              <slot name="item" :index="index" :active="isItemActive(index)" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="app-slider__footer">
      <div class="app-slider__dots app-focus-reveal" aria-hidden="true">
        <span v-for="index in indexes" :key="index" class="app-slider__dot" :class="{ 'app-slider__dot--active': isItemActive(index) }" />
      </div>

      <div v-if="$slots.hint" class="app-slider__hint">
        <slot name="hint" :wheel-enabled="wheel && count > 1" :can-navigate="count > 1" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-slider {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: v-bind(sliderWidth);
  max-width: v-bind(sliderMaxWidth);
  min-width: 0;
  gap: v-bind(sliderContentDotsGap);
}

.app-slider__viewport {
  width: 100%;
  min-width: 0;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.app-slider__viewport-clip {
  width: 100%;
  min-width: 0;
  clip-path: v-bind(sliderViewportClipPath);
}

.app-slider__track {
  display: flex;
  align-items: stretch;
  width: 100%;
  gap: v-bind(sliderItemGap);
  transition: transform var(--app-motion-duration-slower) var(--app-motion-ease-enter);
}

.app-slider__item {
  display: flex;
  flex: 0 0 v-bind(sliderItemWidth);
  width: v-bind(sliderItemWidth);
  max-width: v-bind(sliderItemMaxWidth);
  min-width: 0;
  opacity: v-bind(sliderInactiveOpacity);
  transform: scale(v-bind(sliderInactiveScale));
  transform-origin: center;
  pointer-events: none;
  transition:
    transform var(--app-motion-duration-slower) var(--app-motion-ease-enter),
    opacity var(--app-motion-duration-slow) var(--app-motion-ease-default);

  &.app-slider__item--active {
    opacity: 1;
    transform: scale(1);
    pointer-events: auto;
    will-change: transform, opacity;
  }
}

.app-slider__item-content {
  display: flex;
  width: 100%;
  min-width: 0;
}

.app-slider__footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-width: 0;
  gap: v-bind(sliderDotsHintGap);
}

.app-slider__dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: v-bind(sliderDotsGap);
}

.app-slider__dot {
  display: block;
  flex: 0 0 auto;
  width: v-bind(sliderDotSize);
  aspect-ratio: 1;
  border-radius: 50%;
  background: v-bind(sliderDotColor);
  transition:
    background-color var(--app-motion-duration-medium) var(--app-motion-ease-default),
    opacity var(--app-motion-duration-medium) var(--app-motion-ease-default);
}

.app-slider__dot--active {
  background: v-bind(sliderActiveDotColor);
}

.app-slider__hint {
  display: flex;
  justify-content: center;
  width: 100%;
  min-width: 0;
}

.app-slider--dragging {
  .app-slider__track {
    will-change: transform;
    transition: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-slider__track,
  .app-slider__item,
  .app-slider__dot {
    transition: none;
  }
}
</style>
