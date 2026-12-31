import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { render } from '@blind/engine/render';
import type { iRenderer } from '@blind/engine/render';
import { useResizeObserver } from '@/app/shared/composables/dom/useResizeObserver';
import { addPrimitives, createExampleCamera } from '../examples/primitives';
import type { tCamera, tExample } from '../examples/primitives';

export function useRenderSandbox() {
  const canvas = ref<HTMLCanvasElement | null>(null);
  const example = ref<tExample>('scene');
  const camera = ref<tCamera>('perspective');
  const isEmpty = ref(false);
  const hasError = ref(false);
  const scene = render.scene.create();
  let renderer: iRenderer | undefined;

  function draw() {
    if (!renderer || !canvas.value) return;

    const { clientWidth, clientHeight } = canvas.value;

    if (!clientWidth || !clientHeight) return;

    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(clientWidth * ratio));
    const height = Math.max(1, Math.round(clientHeight * ratio));

    renderer.resize(width, height);
    renderer.render({
      camera: createExampleCamera(camera.value, example.value, width / height),
      objects: scene.getObjects(),
    });
  }

  function updateScene() {
    if (!canvas.value || !renderer) return;

    scene.clear();

    if (!isEmpty.value) {
      const style = getComputedStyle(canvas.value);
      addPrimitives(scene, example.value, {
        box: style.getPropertyValue('--app-color-blind-red').trim(),
        sphere: style.getPropertyValue('--app-color-blind-white').trim(),
        plane: style.getPropertyValue('--app-color-info').trim(),
      });
    }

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

    updateScene();
  });

  watch([example, isEmpty], updateScene);
  watch(camera, draw);
  useResizeObserver([canvas], draw);

  onBeforeUnmount(() => renderer?.dispose());

  return { canvas, example, camera, isEmpty, hasError };
}
