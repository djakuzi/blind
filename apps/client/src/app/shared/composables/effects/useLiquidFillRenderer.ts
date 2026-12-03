import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { Ref } from 'vue';
import { FILL_CONTEXT } from '@/app/shared/context/fill/fill.context';
import { useAppThemeMode } from '@/app/shared/composables/system/useAppThemeMode';
import { usePrefersReducedMotion } from '@/app/shared/composables/system/usePrefersReducedMotion';
import { LibLiquidFill } from '@/app/shared/lib/liquidFill';

const MAX_MAP_EDGE = 144;

type tCreateLiquidFillMap = (width: number, height: number) => ReturnType<typeof LibLiquidFill.createMap> | undefined;

export interface iLiquidFillGradient {
  x: number;
  y: number;
  stops: readonly (readonly [offset: number, color: string])[];
  edgeColor?: readonly [red: number, green: number, blue: number];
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
  const reducedMotion = usePrefersReducedMotion();
  const canvasColor = ref('');
  const rasterSize = shallowRef({ width: 0, height: 0 });

  let resizeObserver: ResizeObserver | undefined;
  let renderer: CanvasRenderingContext2D | null | undefined;
  let pixels: ImageData | undefined;
  let cachedGradient: { paint: CanvasGradient; pixels: ImageData } | undefined;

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

  const edgeLighting = computed(() => {
    const color = gradient?.value?.edgeColor;
    const map = fillMap.value;
    if (!color || !map) {
      return undefined;
    }

    return { color, samples: LibLiquidFill.createEdgeLighting(map.width, map.height, map.arrival) };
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
    [progress, fillMap, canvasPaint, edgeLighting],
    ([ratio, map, paint, edge]) => {
      if (!renderer || !canvas.value || !map || !paint || ratio <= 0 || ratio >= 1) {
        return;
      }

      const { width, height, arrival } = map;
      if (!pixels || pixels.width !== width || pixels.height !== height) {
        canvas.value.width = width;
        canvas.value.height = height;
        pixels = renderer.createImageData(width, height);
        cachedGradient = undefined;
      }

      const data = pixels.data;
      if (typeof paint !== 'string') {
        // Rasterize the gradient once, then apply the mask and its light in the same pixel buffer.
        if (cachedGradient?.paint !== paint) {
          renderer.clearRect(0, 0, width, height);
          renderer.fillStyle = paint;
          renderer.fillRect(0, 0, width, height);
          cachedGradient = { paint, pixels: renderer.getImageData(0, 0, width, height) };
        }

        data.set(cachedGradient.pixels.data);
        if (edge) {
          LibLiquidFill.paintEdge(data, arrival, edge.samples, ratio, edge.color);
        }
      } else {
        cachedGradient = undefined;
      }

      let alphaIndex = 3;
      for (const time of arrival) {
        data[alphaIndex] = LibLiquidFill.getCoverage(time, ratio) * (cachedGradient?.pixels.data[alphaIndex] ?? 255);
        alphaIndex += 4;
      }

      renderer.putImageData(pixels, 0, 0);
      if (typeof paint === 'string') {
        renderer.globalCompositeOperation = 'source-in';
        renderer.fillStyle = paint;
        renderer.fillRect(0, 0, width, height);
        renderer.globalCompositeOperation = 'source-over';
      }
    },
    { flush: 'post' },
  );

  onMounted(() => {
    renderer = canvas.value?.getContext('2d');
    hasCanvas.value = Boolean(renderer);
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

    if (context?.sampleCoverage.value === sampleCoverage) {
      context.sampleCoverage.value = undefined;
    }
  });

  return { root, canvas, solidOpacity, isCanvasVisible };
}
