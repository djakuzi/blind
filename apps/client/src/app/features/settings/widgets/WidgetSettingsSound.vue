<script setup lang="ts">
import { computed } from 'vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import AppStatusBlock from '@/app/shared/components/ui/status/AppStatusBlock.vue';
import AppMarqueeText from '@/app/shared/components/ui/text/AppMarqueeText.vue';
import type { Locale } from '@/app/shared/types/locale';
import { SETTINGS_SOUND_VALUES } from '../constants/settingsOptions.const';
import { useSettings } from '../composables/useSettings';

export interface PropsWidgetSettingsSound {
  locale: {
    settings: Pick<Locale['settings'], 'sound'>;
    ui: Pick<Locale['views']['settings']['index']['ui'], 'sound' | 'soundSaveError'>;
  };
}

const props = defineProps<PropsWidgetSettingsSound>();
const { soundEnabled, soundSaveError, setSoundEnabled } = useSettings();

const soundOptions = computed(() =>
  SETTINGS_SOUND_VALUES.map((value) => ({
    value,
    label: props.locale.settings.sound[value],
  })),
);

async function handleSoundEnabledChange(value: string) {
  if (value !== 'on' && value !== 'off') {
    return;
  }

  try {
    await setSoundEnabled(value === 'on');
  } catch (error) {
    console.error('Failed to save sound setting:', error);
  }
}
</script>

<template>
  <AppFlex direction="column" width="100%" :gap="6" class="widget-settings-sound">
    <AppFlex align="center" justify="between" :gap="6">
      <AppMarqueeText :text="locale.ui.sound" font-size="lg" font-weight="medium" :uppercase="true" />
      <AppSegmentedControl
        :model-value="soundEnabled ? 'on' : 'off'"
        :options="soundOptions"
        :sound="null"
        size="middle"
        width="fit-content"
        @update:model-value="handleSoundEnabledChange"
      />
    </AppFlex>
    <AppStatusBlock v-if="soundSaveError" :text="locale.ui.soundSaveError" variant="warning" :uppercase="false" />
  </AppFlex>
</template>

<style scoped>
.widget-settings-sound {
  padding-block: var(--app-padding-8);
}
</style>
