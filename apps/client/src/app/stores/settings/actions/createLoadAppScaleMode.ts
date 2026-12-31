import { APP_SCALE_SYSTEM_MODE, isAppScaleMode } from '@/app/shared/styles/contracts/appScale.contract';
import type { tAppScalePresetMode } from '@/app/shared/styles/contracts/appScale.contract';
import { ToolStorage } from '@/core/platform';
import { APP_SCALE_MODE_STORAGE_KEY } from '../settings.const';
import type { iSettingsState } from '../settings.type';

export function createLoadAppScaleMode() {
  return async function loadAppScaleMode(this: iSettingsState, resolveDefaultMode: () => Promise<tAppScalePresetMode>) {
    const { value: savedAppScaleMode } = await ToolStorage.getItem(APP_SCALE_MODE_STORAGE_KEY);

    if (savedAppScaleMode && isAppScaleMode(savedAppScaleMode) && savedAppScaleMode !== APP_SCALE_SYSTEM_MODE) {
      this.appScaleMode = savedAppScaleMode;

      return this.appScaleMode;
    }

    const appScaleMode = await resolveDefaultMode();
    this.appScaleMode = appScaleMode;

    await ToolStorage.setItem(APP_SCALE_MODE_STORAGE_KEY, appScaleMode);

    return this.appScaleMode;
  };
}
