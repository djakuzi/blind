import { onBeforeUnmount, onMounted, ref } from 'vue';
import { render } from '@blind/engine/render';
import type { iRenderer, tRenderObject } from '@blind/engine/render';
import { useResizeObserver } from '@/app/shared/composables/dom/useResizeObserver';
import type { tCameraFactory, tPresentFrame } from '../stage/stage.types';

export function useRenderSandbox() {
  const canvas = ref<HTMLCanvasElement | null>(null);
  const hasError = ref(false);
  let renderer: iRenderer | undefined;
  let objects: readonly tRenderObject[] = [];
  let camera: tCameraFactory | undefined;
  let aspect = 0;

  function draw() {
    if (!renderer || !camera || !aspect) return;

    renderer.render({ camera: camera(aspect), objects });
  }

  // Держим последний кадр, чтобы перерисовать его при изменении размера даже на паузе.
  const present: tPresentFrame = (nextObjects, nextCamera) => {
    objects = nextObjects;
    camera = nextCamera;
    draw();
  };

  function resize() {
    if (!renderer || !canvas.value) return;

    const { clientWidth, clientHeight } = canvas.value;

    if (!clientWidth || !clientHeight) return;

    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(clientWidth * ratio));
    const height = Math.max(1, Math.round(clientHeight * ratio));

    aspect = width / height;
    renderer.resize(width, height);
    draw();
  }

  onMounted(() => {
    if (!canvas.value) return;

    try {
      renderer = render.create({ canvas: canvas.value });
    } catch (error) {
      console.error('Failed to initialize Render sandbox:', error);
      hasError.value = true;
      return;
    }

    canvas.value.addEventListener('webglcontextrestored', draw);
    resize();
  });

  useResizeObserver([canvas], resize);

  onBeforeUnmount(() => {
    canvas.value?.removeEventListener('webglcontextrestored', draw);
    renderer?.dispose();
    renderer = undefined;
  });

  return { canvas, hasError, present };
}
