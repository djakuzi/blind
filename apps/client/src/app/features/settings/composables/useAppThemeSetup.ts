import type { Pinia } from 'pinia';
import { useSettingsStore } from '@/app/stores/settings/settings.store';
import { SETTINGS_DEFAULTS } from '../constants/settingsDefaults.const';
import { applyAppThemeMode } from '../helpers/applyAppThemeMode.helper';

export function useAppThemeSetup(pinia: Pinia) {
  const settingsStore = useSettingsStore(pinia);

  async function setupAppTheme() {
    const savedAppThemeMode = await settingsStore.loadAppThemeMode(SETTINGS_DEFAULTS.appThemeMode);

    await applyAppThemeMode(savedAppThemeMode);
  }

  return {
    setupAppTheme,
  };
}
