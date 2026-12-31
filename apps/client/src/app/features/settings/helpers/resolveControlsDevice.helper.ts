import type { tInputEvent } from '@/core/input';
import { PlatformRuntime } from '@/core/platform';

export type tControlsDevice = 'keyboardMouse' | 'touch';

export function resolveControlsDevice(source?: tInputEvent['source']): tControlsDevice {
  if (source === 'touch') return 'touch';
  if (source === 'keyboard' || source === 'mouse') return 'keyboardMouse';

  return PlatformRuntime.isMobileDevice() ? 'touch' : 'keyboardMouse';
}
