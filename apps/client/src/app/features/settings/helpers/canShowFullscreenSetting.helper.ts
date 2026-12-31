import { PlatformRuntime, ToolView } from '@/core/platform';

export function canShowFullscreenSetting() {
  return PlatformRuntime.isWeb() && ToolView.canFullscreen();
}
