<script setup lang="ts">
import type { Locale } from '@/app/shared/types/locale';
import { useSettings } from '../composables/useSettings';
import UiSettingsToggle from '../ui/UiSettingsToggle.vue';

export interface PropsWidgetSettingsSound {
  stacked: boolean;
  locale: {
    settings: Pick<Locale['settings'], 'toggle'>;
    ui: Pick<Locale['views']['settings']['index']['ui'], 'sound' | 'soundSaveError'>;
  };
}

defineProps<PropsWidgetSettingsSound>();
const { soundEnabled, soundSaveError, setSoundEnabled } = useSettings();

async function handleSoundEnabledChange(enabled: boolean) {
  try {
    await setSoundEnabled(enabled);
  } catch (error) {
    console.error('Failed to save sound setting:', error);
  }
}
</script>

<template>
  <UiSettingsToggle
    :model-value="soundEnabled"
    :stacked="stacked"
    :label="locale.ui.sound"
    :locale="locale.settings.toggle"
    :warning="soundSaveError ? locale.ui.soundSaveError : undefined"
    :sound="null"
    @update:model-value="handleSoundEnabledChange"
  />
</template>
