import { onScopeDispose, ref } from 'vue';
import { PlatformRuntime, ToolView } from '@/core/platform';

export function canShowFullscreenSetting() {
  return PlatformRuntime.isWeb() && ToolView.canFullscreen();
}

export function useFullscreen() {
  const isFullscreen = ref(false);
  const isChanging = ref(false);
  const hasFullscreenError = ref(false);

  async function syncFullscreen() {
    const { value } = await ToolView.isFullscreen();
    isFullscreen.value = value;
  }

  const subscription = ToolView.onFullscreenChange((value) => {
    isFullscreen.value = value;
    hasFullscreenError.value = false;
  });

  void syncFullscreen();
  onScopeDispose(() => subscription?.unsubscribe());

  async function setFullscreen(enabled: boolean) {
    if (isChanging.value || enabled === isFullscreen.value) return;

    isChanging.value = true;
    hasFullscreenError.value = false;

    try {
      const { isHandled } = await (enabled ? ToolView.enterFullscreen({ navigation: 'hide' }) : ToolView.exitFullscreen());
      await syncFullscreen();
      hasFullscreenError.value = !isHandled;
    } finally {
      isChanging.value = false;
    }
  }

  return { isFullscreen, isChanging, hasFullscreenError, setFullscreen };
}
