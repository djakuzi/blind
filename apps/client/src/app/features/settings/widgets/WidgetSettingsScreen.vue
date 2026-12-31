<script setup lang="ts">
import type { Locale } from '@/app/shared/types/locale';
import { useFullscreen } from '../composables/useFullscreen';
import UiSettingsToggle from '../ui/UiSettingsToggle.vue';

export interface PropsWidgetSettingsScreen {
  stacked: boolean;
  locale: {
    toggle: Locale['common']['toggle'];
    ui: Locale['views']['settings']['index']['ui']['screen'];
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
    :locale="locale.toggle"
    :disabled="isChanging"
    :warning="hasFullscreenError ? locale.ui.fullscreenError : undefined"
    @update:model-value="setFullscreen"
  />
</template>
