<script setup lang="ts">
import { computed, inject, shallowRef, watch } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { useLiquidFillRenderer } from '@/app/shared/composables/effects/useLiquidFillRenderer';
import { LibLiquidFill } from '@/app/shared/lib/liquidFill';
import { resolveColorValue, type tColorValue } from '@/app/shared/styles/contracts/color.contract';
import { LibNumber } from '@/core/lib/number';

export interface PropsAppOriginLiquidFill {
  anchor?: HTMLElement | null;
  anchorX?: number;
  anchorY?: number;
  color?: tColorValue;
}

const props = withDefaults(defineProps<PropsAppOriginLiquidFill>(), {
  anchor: null,
  anchorX: 0.5,
  anchorY: 0.5,
  color: 'primary',
});

const context = inject(FILL_CONTEXT, null);
const progress = computed(() => context?.progressRatio.value ?? 0);
const fillColor = computed(() => resolveColorValue(props.color) ?? 'var(--app-color-primary)');
const fallbackOrigin = { x: 0.5, y: 0.5 };
const origin = shallowRef<{ x: number; y: number }>();

const { root, canvas, isCanvasVisible, solidOpacity } = useLiquidFillRenderer(progress, fillColor, (width, height) =>
  origin.value ? LibLiquidFill.createOriginMap(width, height, origin.value.x, origin.value.y) : undefined,
);

function captureOrigin() {
  const fillRect = root.value?.getBoundingClientRect();
  const anchorRect = props.anchor?.getBoundingClientRect();
  if (!fillRect?.width || !fillRect.height || !anchorRect?.width || !anchorRect.height) {
    origin.value = fallbackOrigin;
    return;
  }

  const anchorX = LibNumber.clampFinite(props.anchorX, 0, 1, 0.5);
  const anchorY = LibNumber.clampFinite(props.anchorY, 0, 1, 0.5);
  const x = LibNumber.clamp((anchorRect.left - fillRect.left + anchorRect.width * anchorX) / fillRect.width, 0, 1);
  const y = LibNumber.clamp((anchorRect.top - fillRect.top + anchorRect.height * anchorY) / fillRect.height, 0, 1);

  if (x !== origin.value?.x || y !== origin.value?.y) {
    origin.value = { x, y };
  }
}

watch(
  () => context?.isHolding.value,
  (isHolding) => {
    if (isHolding) {
      captureOrigin();
    }
  },
);
</script>

<template>
  <span ref="root" class="app-origin-liquid-fill" :style="{ color: fillColor }" aria-hidden="true">
    <canvas v-show="isCanvasVisible" ref="canvas" class="app-origin-liquid-fill__canvas" />
    <span class="app-origin-liquid-fill__solid" :style="{ opacity: solidOpacity }" />
  </span>
</template>

<style scoped>
.app-origin-liquid-fill,
.app-origin-liquid-fill__canvas,
.app-origin-liquid-fill__solid {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.app-origin-liquid-fill__solid {
  background: currentColor;
}
</style>
