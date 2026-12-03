<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { useAppThemeMode } from '@/app/shared/composables/system/useAppThemeMode';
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
const MAX_MAP_EDGE = 144;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const props = withDefaults(defineProps<PropsAppLiquidFill>(), {
  color: 'primary',
  dropCount: DEFAULT_DROP_COUNT,
  isActive: false,
  progressRatio: undefined,
});

const context = inject(FILL_CONTEXT, null);
const { resolvedThemeMode } = useAppThemeMode();
const root = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const hasCanvas = ref(false);
const reducedMotion = ref(false);
const canvasColor = ref('');
const rasterSize = shallowRef({ width: 0, height: 0 });
const sources = shallowRef<ReturnType<typeof LibLiquidFill.createSources>>();

let motionQuery: MediaQueryList | undefined;
let resizeObserver: ResizeObserver | undefined;
let renderer: CanvasRenderingContext2D | null | undefined;
let pixels: ImageData | undefined;

const dropCount = computed(() => Math.round(LibNumber.clampFinite(props.dropCount, 1, MAX_DROP_COUNT, DEFAULT_DROP_COUNT)));
const isStarting = computed(() => context?.isHolding.value ?? props.isActive);
const progress = computed(() => LibNumber.clampFinite(props.progressRatio ?? context?.progressRatio.value ?? 0, 0, 1, 0));
const fillColor = computed(() => resolveColorValue(props.color) ?? 'var(--app-color-primary)');
const shouldFade = computed(() => reducedMotion.value || !hasCanvas.value);
const solidOpacity = computed(() => (shouldFade.value ? progress.value : Number(progress.value === 1)));
const isCanvasVisible = computed(() => !shouldFade.value && progress.value > 0 && progress.value < 1);

const fillMap = computed(() => {
  const { width, height } = rasterSize.value;
  if (shouldFade.value || !sources.value || width === 0 || height === 0) {
    return undefined;
  }

  return LibLiquidFill.upscaleMap(LibLiquidFill.createMap(width, height, sources.value));
});

function updateRasterSize() {
  if (!root.value) {
    return;
  }

  const { clientWidth, clientHeight } = root.value;
  if (!clientWidth || !clientHeight) {
    return;
  }

  const scale = Math.min(1, MAX_MAP_EDGE / Math.max(clientWidth, clientHeight));
  const width = Math.max(1, Math.round(clientWidth * scale));
  const height = Math.max(1, Math.round(clientHeight * scale));
  if (width !== rasterSize.value.width || height !== rasterSize.value.height) {
    rasterSize.value = { width, height };
  }
}

function sampleCoverage(x: number, y: number): number {
  const map = fillMap.value;
  const ratio = progress.value;
  if (!map || ratio === 1) {
    return ratio;
  }

  const column = Math.min(map.width - 1, Math.max(0, Math.floor(x * map.width)));
  const row = Math.min(map.height - 1, Math.max(0, Math.floor(y * map.height)));

  return LibLiquidFill.getCoverage(map.arrival[row * map.width + column] ?? 1, ratio);
}

function updateMotionPreference() {
  reducedMotion.value = motionQuery?.matches ?? false;
}

watch(
  [isStarting, dropCount, progress],
  ([started, count, ratio], [wasStarted, previousCount]) => {
    if ((started && !wasStarted) || (sources.value && count !== previousCount) || (!sources.value && ratio > 0 && ratio < 1)) {
      sources.value = LibLiquidFill.createSources(count);
    }
  },
  { immediate: true },
);

watch(
  [fillColor, resolvedThemeMode, canvas],
  () => {
    if (canvas.value) {
      canvasColor.value = getComputedStyle(canvas.value).color;
    }
  },
  { flush: 'post' },
);

watch(
  [progress, fillMap, canvasColor],
  ([ratio, map, color]) => {
    if (!renderer || !canvas.value || !map || !color || ratio <= 0 || ratio >= 1) {
      return;
    }

    const { width, height, arrival } = map;
    if (!pixels || pixels.width !== width || pixels.height !== height) {
      canvas.value.width = width;
      canvas.value.height = height;
      pixels = renderer.createImageData(width, height);
    }

    let alphaIndex = 3;
    for (const time of arrival) {
      pixels.data[alphaIndex] = LibLiquidFill.getCoverage(time, ratio) * 255;
      alphaIndex += 4;
    }

    renderer.putImageData(pixels, 0, 0);
    renderer.globalCompositeOperation = 'source-in';
    renderer.fillStyle = color;
    renderer.fillRect(0, 0, width, height);
    renderer.globalCompositeOperation = 'source-over';
  },
  { flush: 'post' },
);

onMounted(() => {
  renderer = canvas.value?.getContext('2d');
  hasCanvas.value = Boolean(renderer);
  motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  updateMotionPreference();
  motionQuery.addEventListener('change', updateMotionPreference);

  if (root.value) {
    updateRasterSize();
    resizeObserver = new ResizeObserver(updateRasterSize);
    resizeObserver.observe(root.value);
  }

  if (context) {
    context.sampleCoverage.value = sampleCoverage;
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  motionQuery?.removeEventListener('change', updateMotionPreference);

  if (context?.sampleCoverage.value === sampleCoverage) {
    context.sampleCoverage.value = undefined;
  }
});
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
