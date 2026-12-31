import { ToolStorage } from '@/core/platform';
import { SOUND_ENABLED_STORAGE_KEY } from '../settings.const';
import type { iSettingsState } from '../settings.type';

interface iSoundSettingsStore extends iSettingsState {
  setSoundEnabled(value: boolean): Promise<void>;
}

export function createLoadSoundEnabled() {
  return async function loadSoundEnabled(this: iSoundSettingsStore, defaultEnabled: boolean) {
    try {
      const { value } = await ToolStorage.getItem(SOUND_ENABLED_STORAGE_KEY);
      if (value === 'true' || value === 'false') {
        this.soundEnabled = value === 'true';
        return this.soundEnabled;
      }
    } catch (error) {
      console.error('Failed to load sound setting:', error);
      this.soundEnabled = false;
      return this.soundEnabled;
    }

    try {
      await this.setSoundEnabled(defaultEnabled);
    } catch (error) {
      console.error('Failed to save default sound setting:', error);
    }

    return this.soundEnabled;
  };
}
