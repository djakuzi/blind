import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { Ref } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { useAppThemeMode } from '@/app/shared/composables/system/useAppThemeMode';
import { LibLiquidFill } from '@/app/shared/lib/liquidFill';

const MAX_MAP_EDGE = 144;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

type tCreateLiquidFillMap = (width: number, height: number) => ReturnType<typeof LibLiquidFill.createMap> | undefined;

export interface iLiquidFillGradient {
  x: number;
  y: number;
  stops: readonly (readonly [offset: number, color: string])[];
}

export function useLiquidFillRenderer(
  progress: Readonly<Ref<number>>,
  fillColor: Readonly<Ref<string>>,
  createMap: tCreateLiquidFillMap,
  gradient?: Readonly<Ref<iLiquidFillGradient | undefined>>,
) {
  const context = inject(FILL_CONTEXT, null);
  const { resolvedThemeMode } = useAppThemeMode();
  const root = ref<HTMLElement | null>(null);
  const canvas = ref<HTMLCanvasElement | null>(null);
  const hasCanvas = ref(false);
  const reducedMotion = ref(false);
  const canvasColor = ref('');
  const rasterSize = shallowRef({ width: 0, height: 0 });

  let motionQuery: MediaQueryList | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let renderer: CanvasRenderingContext2D | null | undefined;
  let pixels: ImageData | undefined;

  const shouldFade = computed(() => reducedMotion.value || !hasCanvas.value);
  const solidOpacity = computed(() => (shouldFade.value ? progress.value : Number(progress.value === 1)));
  const isCanvasVisible = computed(() => !shouldFade.value && progress.value > 0 && progress.value < 1);

  const fillMap = computed(() => {
    const { width, height } = rasterSize.value;
    if (shouldFade.value || width === 0 || height === 0) {
      return undefined;
    }

    const map = createMap(width, height);
    return map ? LibLiquidFill.upscaleMap(map) : undefined;
  });

  const canvasPaint = computed(() => {
    const map = fillMap.value;
    const settings = gradient?.value;
    if (!map || !renderer || !settings) {
      return canvasColor.value;
    }

    const x = settings.x * map.width;
    const y = settings.y * map.height;
    const radius = Math.hypot(Math.max(x, map.width - x), Math.max(y, map.height - y));
    const paint = renderer.createRadialGradient(x, y, 0, x, y, radius);
    for (const [offset, color] of settings.stops) {
      paint.addColorStop(offset, color);
    }

    return paint;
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
    [fillColor, resolvedThemeMode, canvas],
    () => {
      if (canvas.value) {
        canvasColor.value = getComputedStyle(canvas.value).color;
      }
    },
    { flush: 'post' },
  );

  watch(
    [progress, fillMap, canvasPaint],
    ([ratio, map, paint]) => {
      if (!renderer || !canvas.value || !map || !paint || ratio <= 0 || ratio >= 1) {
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
      renderer.fillStyle = paint;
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

  return { root, canvas, solidOpacity, isCanvasVisible };
}
