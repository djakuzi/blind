<script setup lang="ts">
import { computed } from 'vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppSegmentedControl from '@/app/shared/components/ui/control/AppSegmentedControl.vue';
import AppStatusBlock from '@/app/shared/components/ui/status/AppStatusBlock.vue';
import type { Locale } from '@/app/shared/types/locale';
import type { PropsDisabled, PropsSelectionFeedback } from '@/app/shared/types/props/interaction.props';
import { SETTINGS_TOGGLE_VALUES } from '../constants/settingsOptions.const';

export interface PropsUiSettingsToggle extends PropsDisabled, Pick<PropsSelectionFeedback, 'sound'> {
  modelValue: boolean;
  stacked: boolean;
  label: string;
  locale: Locale['settings']['toggle'];
  warning?: string;
}

const props = defineProps<PropsUiSettingsToggle>();
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();

const options = computed(() =>
  SETTINGS_TOGGLE_VALUES.map((value) => ({
    value,
    label: props.locale[value],
  })),
);

function handleChange(value: string) {
  if (value !== 'on' && value !== 'off') return;
  emit('update:modelValue', value === 'on');
}
</script>

<template>
  <AppFlex direction="column" width="100%" :gap="6" class="ui-settings-toggle">
    <AppFlex :direction="stacked ? 'column' : 'row'" :align="stacked ? 'start' : 'center'" justify="between" :gap="10">
      <AppText
        class="ui-settings-toggle__label"
        :text="label"
        font-size="xl"
        font-weight="medium"
        line-height="heading"
        :uppercase="true"
      />
      <AppSegmentedControl
        :model-value="modelValue ? 'on' : 'off'"
        :aria-label="label"
        :options="options"
        :disabled="disabled"
        :sound="sound"
        size="big"
        :width="stacked ? '100%' : 'fit-content'"
        :max-width="stacked ? '100%' : '60rem'"
        @update:model-value="handleChange"
      />
    </AppFlex>
    <AppStatusBlock v-if="warning" :text="warning" variant="warning" :uppercase="false" />
  </AppFlex>
</template>

<style scoped>
.ui-settings-toggle {
  padding-block: var(--app-padding-8);
}

.ui-settings-toggle__label {
  flex: 1 0 min-content;
  white-space: normal;
}
</style>
