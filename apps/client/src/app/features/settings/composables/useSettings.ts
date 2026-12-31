import { computed } from 'vue';
import type { tAppScalePresetMode } from '@/app/shared/styles/contracts/appScale.contract';
import type { tAppThemeMode } from '@/app/shared/styles/contracts/appTheme.contract';
import { useSettingsStore } from '@/app/stores/settings/settings.store';
import { applyAppScaleMode } from '../helpers/applyAppScaleMode.helper';
import { applyAppThemeMode } from '../helpers/applyAppThemeMode.helper';
import { resolveDefaultSettings } from '../helpers/resolveDefaultSettings.helper';

export interface iSettingsPatch {
  appThemeMode?: tAppThemeMode;
  appScaleMode?: tAppScalePresetMode;
  soundEnabled?: boolean;
}

export function useSettings() {
  const settingsStore = useSettingsStore();

  const appThemeMode = computed(() => settingsStore.appThemeMode);

  const appScaleMode = computed(() => settingsStore.appScaleMode);

  const soundEnabled = computed(() => settingsStore.soundEnabled);
  const soundSaveError = computed(() => settingsStore.soundSaveError);

  async function setAppThemeMode(value: tAppThemeMode) {
    await Promise.all([settingsStore.setAppThemeMode(value), applyAppThemeMode(value)]);
  }

  async function setAppScaleMode(value: tAppScalePresetMode) {
    await Promise.all([settingsStore.setAppScaleMode(value), applyAppScaleMode(value)]);
  }

  async function setSoundEnabled(value: boolean) {
    await settingsStore.setSoundEnabled(value);
  }

  async function toggleSoundEnabled() {
    await setSoundEnabled(!settingsStore.soundEnabled);
  }

  async function updateSettings(patch: iSettingsPatch) {
    const operations: Promise<void>[] = [];

    if (patch.appThemeMode !== undefined) {
      operations.push(setAppThemeMode(patch.appThemeMode));
    }

    if (patch.appScaleMode !== undefined) {
      operations.push(setAppScaleMode(patch.appScaleMode));
    }

    if (patch.soundEnabled !== undefined) {
      operations.push(setSoundEnabled(patch.soundEnabled));
    }

    await Promise.all(operations);
  }

  async function resetSettings() {
    const defaults = await resolveDefaultSettings();

    await updateSettings(defaults);
  }

  return {
    appThemeMode,
    appScaleMode,
    soundEnabled,
    soundSaveError,
    setAppThemeMode,
    setAppScaleMode,
    setSoundEnabled,
    toggleSoundEnabled,
    updateSettings,
    resetSettings,
  };
}
