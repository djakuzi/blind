<script setup lang="ts">
import type { Locale } from '@/app/shared/types/locale';
import { useFullscreen } from '../composables/useFullscreen';
import UiSettingsToggle from '../ui/UiSettingsToggle.vue';

export interface PropsWidgetSettingsScreen {
  stacked: boolean;
  locale: {
    settings: Pick<Locale['settings'], 'toggle'>;
    ui: Pick<Locale['views']['settings']['index']['ui'], 'fullscreen' | 'fullscreenError'>;
  };
}

defineProps<PropsWidgetSettingsScreen>();
const { isFullscreen, isChanging, hasFullscreenError, setFullscreen } = useFullscreen();
</script>

<template>
  <UiSettingsToggle
    :model-value="isFullscreen"
    :stacked="stacked"
    :label="locale.ui.fullscreen"
    :locale="locale.settings.toggle"
    :disabled="isChanging"
    :warning="hasFullscreenError ? locale.ui.fullscreenError : undefined"
    @update:model-value="setFullscreen"
  />
</template>
