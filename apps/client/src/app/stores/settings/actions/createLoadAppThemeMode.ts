import { isAppThemeMode } from '@/app/shared/styles/contracts/appTheme.contract';
import type { tAppThemeMode } from '@/app/shared/styles/contracts/appTheme.contract';
import { ToolStorage } from '@/core/platform';
import { APP_THEME_MODE_STORAGE_KEY } from '../settings.const';
import type { iSettingsState } from '../settings.type';

export function createLoadAppThemeMode() {
  return async function loadAppThemeMode(this: iSettingsState, defaultMode: tAppThemeMode) {
    const { value: savedAppThemeMode } = await ToolStorage.getItem(APP_THEME_MODE_STORAGE_KEY);

    if (!savedAppThemeMode || !isAppThemeMode(savedAppThemeMode)) {
      this.appThemeMode = defaultMode;
      await ToolStorage.setItem(APP_THEME_MODE_STORAGE_KEY, defaultMode);

      return this.appThemeMode;
    }

    this.appThemeMode = savedAppThemeMode;

    return this.appThemeMode;
  };
}
