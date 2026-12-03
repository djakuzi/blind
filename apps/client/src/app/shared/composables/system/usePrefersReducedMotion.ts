import { onBeforeUnmount, onMounted, ref } from 'vue';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function usePrefersReducedMotion() {
  const prefersReducedMotion = ref(false);
  let query: MediaQueryList | undefined;

  function update() {
    prefersReducedMotion.value = query?.matches ?? false;
  }

  onMounted(() => {
    query = globalThis.matchMedia?.(REDUCED_MOTION_QUERY);
    update();
    query?.addEventListener('change', update);
  });

  onBeforeUnmount(() => {
    query?.removeEventListener('change', update);
  });

  return prefersReducedMotion;
}
