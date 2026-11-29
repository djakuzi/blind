import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ToolSystem } from '@/core/platform';

export function useLayoutHeader() {
  const route = useRoute();

  const header = computed(() => route.meta.layout?.header);
  const hasLayoutHeader = computed(() => header.value?.visible !== false);

  const navigationAction = computed(() => {
    if (!hasLayoutHeader.value) return undefined;

    const back = header.value?.back !== false;
    const exit = header.value?.exit === true && ToolSystem.canExitApp();

    if (back && exit) return header.value?.priority ?? 'exit';
    if (exit) return 'exit';
    if (back) return 'back';

    return undefined;
  });

  const hasLayoutBack = computed(() => navigationAction.value === 'back');
  const hasLayoutExit = computed(() => navigationAction.value === 'exit');

  return {
    hasLayoutHeader,
    hasLayoutBack,
    hasLayoutExit,
  };
}
