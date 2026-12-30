<script setup lang="ts">
import { computed } from 'vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import AppStatusBlock from '@/app/shared/components/ui/status/AppStatusBlock.vue';
import type { Locale } from '@/app/shared/types/locale';
import { SETTINGS_SOUND_VALUES } from '../constants/settingsOptions.const';
import { useSettings } from '../composables/useSettings';

export interface PropsWidgetSettingsSound {
  stacked: boolean;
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
    <AppFlex :direction="stacked ? 'column' : 'row'" :align="stacked ? 'start' : 'center'" justify="between" :gap="10">
      <AppText
        class="widget-settings-sound__label"
        :text="locale.ui.sound"
        font-size="xl"
        font-weight="medium"
        line-height="heading"
        :uppercase="true"
      />
      <AppSegmentedControl
        :model-value="soundEnabled ? 'on' : 'off'"
        :options="soundOptions"
        :sound="null"
        size="big"
        :width="stacked ? '100%' : 'fit-content'"
        :max-width="stacked ? '100%' : '60rem'"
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

.widget-settings-sound__label {
  flex: 1 0 min-content;
  white-space: normal;
}
</style>
