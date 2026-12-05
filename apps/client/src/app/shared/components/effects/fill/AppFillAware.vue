<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';

type tAppFillAwareTag = 'span' | 'div';

export interface PropsAppFillAware {
  tag?: tAppFillAwareTag;
  threshold?: number;
  color?: tColorValue;
  filledColor?: tColorValue;
  initialFilled?: boolean;
  transitionDuration?: number;
}

const props = withDefaults(defineProps<PropsAppFillAware>(), {
  tag: 'span',
  threshold: 0.3,
  color: 'inherit',
  filledColor: 'on-primary',
  initialFilled: false,
  transitionDuration: 400,
});

defineSlots<{
  default(props: { filled: boolean; coverageRatio: number }): unknown;
}>();

const context = inject(FILL_CONTEXT, null);

const element = ref<HTMLElement | null>(null);
const leftRatio = ref(0);
const rightRatio = ref(1);
const topRatio = ref(0);
const bottomRatio = ref(1);
const isMeasured = ref(false);

let resizeObserver: ResizeObserver | undefined;

const normalizedThreshold = computed(() => Math.min(1, Math.max(0, props.threshold)));
const SAMPLE_OFFSETS = [1 / 6, 1 / 2, 5 / 6];

const coverageRatio = computed(() => {
  if (!isMeasured.value) {
    return props.initialFilled ? 1 : 0;
  }

  const progress = context?.progressRatio.value ?? 0;
  const sampleCoverage = context?.sampleCoverage.value;
  if (sampleCoverage) {
    const width = rightRatio.value - leftRatio.value;
    const height = bottomRatio.value - topRatio.value;
    let covered = 0;

    for (const column of SAMPLE_OFFSETS) {
      for (const row of SAMPLE_OFFSETS) {
        covered += sampleCoverage(leftRatio.value + width * column, topRatio.value + height * row, progress);
      }
    }

    return covered / SAMPLE_OFFSETS.length ** 2;
  }

  const fillTop = 1 - progress;
  const height = bottomRatio.value - topRatio.value;

  if (height <= 0) {
    return 0;
  }

  const filledHeight = bottomRatio.value - Math.max(topRatio.value, fillTop);

  return Math.min(1, Math.max(0, filledHeight / height));
});

const filled = computed(() => {
  if (!isMeasured.value) {
    return props.initialFilled;
  }

  return coverageRatio.value >= normalizedThreshold.value;
});

const currentColor = computed(() => resolveColorValue(filled.value ? props.filledColor : props.color));

const elementStyle = computed(() => ({
  color: currentColor.value,
  '--cp-fill-aware-transition-duration': `${Math.max(0, props.transitionDuration)}ms`,
}));

function updatePosition() {
  const root = context?.rootElement.value;
  const target = element.value;

  if (!root || !target) {
    return;
  }

  const rootRect = root.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  if (rootRect.width <= 0 || rootRect.height <= 0 || targetRect.width <= 0 || targetRect.height <= 0) {
    return;
  }

  leftRatio.value = Math.min(1, Math.max(0, (targetRect.left - rootRect.left) / rootRect.width));
  rightRatio.value = Math.min(1, Math.max(0, (targetRect.right - rootRect.left) / rootRect.width));
  topRatio.value = Math.min(1, Math.max(0, (targetRect.top - rootRect.top) / rootRect.height));
  bottomRatio.value = Math.min(1, Math.max(0, (targetRect.bottom - rootRect.top) / rootRect.height));
  isMeasured.value = true;
}

function stopObserving() {
  resizeObserver?.disconnect();
  resizeObserver = undefined;
}

function startObserving() {
  stopObserving();

  if (typeof ResizeObserver === 'undefined') {
    return;
  }

  const root = context?.rootElement.value;
  const target = element.value;

  resizeObserver = new ResizeObserver(updatePosition);

  if (root) {
    resizeObserver.observe(root);
  }

  if (target) {
    resizeObserver.observe(target);
  }
}

async function activateMeasurement() {
  await nextTick();

  startObserving();
  updatePosition();
}

watch(
  [element, () => context?.rootElement.value],
  ([target, root]) => {
    if (!target || !root) {
      stopObserving();
      isMeasured.value = false;
      return;
    }

    activateMeasurement();
  },
  {
    immediate: true,
  },
);

onBeforeUnmount(stopObserving);
</script>

<template>
  <component :is="tag" ref="element" class="app-fill-aware" :class="{ 'app-fill-aware--filled': filled }" :style="elementStyle">
    <slot :filled="filled" :coverage-ratio="coverageRatio" />
  </component>
</template>

<style scoped>
.app-fill-aware {
  transition: color var(--cp-fill-aware-transition-duration) ease;
}

@media (prefers-reduced-motion: reduce) {
  .app-fill-aware {
    transition: none;
  }
}
</style>
