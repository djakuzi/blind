<script setup lang="ts">
import { computed, inject, shallowRef, watch } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { useLiquidFillRenderer } from '@/app/shared/composables/effects/useLiquidFillRenderer';
import { LibLiquidFill } from '@/app/shared/lib/liquidFill';
import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';
import { LibNumber } from '@/core/lib/number';

export interface PropsAppLiquidFill {
  color?: tColorValue;
  dropCount?: number;
  isActive?: boolean;
  progressRatio?: number;
}

const DEFAULT_DROP_COUNT = 6;
const MAX_DROP_COUNT = 12;

const props = withDefaults(defineProps<PropsAppLiquidFill>(), {
  color: 'primary',
  dropCount: DEFAULT_DROP_COUNT,
  isActive: false,
  progressRatio: undefined,
});

const context = inject(FILL_CONTEXT, null);
const sources = shallowRef<ReturnType<typeof LibLiquidFill.createSources>>();
const dropCount = computed(() => Math.round(LibNumber.clampFinite(props.dropCount, 1, MAX_DROP_COUNT, DEFAULT_DROP_COUNT)));
const isStarting = computed(() => context?.isHolding.value ?? props.isActive);
const progress = computed(() => LibNumber.clampFinite(props.progressRatio ?? context?.progressRatio.value ?? 0, 0, 1, 0));
const fillColor = computed(() => resolveColorValue(props.color) ?? 'var(--app-color-primary)');
const { root, canvas, isCanvasVisible, solidOpacity } = useLiquidFillRenderer(progress, fillColor, (width, height) =>
  sources.value ? LibLiquidFill.createMap(width, height, sources.value) : undefined,
);

watch(
  [isStarting, dropCount, progress],
  ([started, count, ratio], [wasStarted, previousCount]) => {
    if ((started && !wasStarted) || (sources.value && count !== previousCount) || (!sources.value && ratio > 0 && ratio < 1)) {
      sources.value = LibLiquidFill.createSources(count);
    }
  },
  { immediate: true },
);
</script>

<template>
  <span ref="root" class="app-liquid-fill" :style="{ color: fillColor }" aria-hidden="true">
    <canvas v-show="isCanvasVisible" ref="canvas" class="app-liquid-fill__canvas" />
    <span class="app-liquid-fill__solid" :style="{ opacity: solidOpacity }" />
  </span>
</template>

<style scoped>
.app-liquid-fill,
.app-liquid-fill__canvas,
.app-liquid-fill__solid {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.app-liquid-fill__solid {
  background: currentColor;
}
</style>
