<script setup lang="ts">
import { computed } from 'vue';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import { getControlsRows } from '../helpers/getControlsRows.helper';
import type { iControlsLocale } from '../helpers/getControlsRows.helper';
import type { tControlsDevice } from '../helpers/resolveControlsDevice.helper';

export interface PropsWidgetSettingsControls {
  device: tControlsDevice;
  locale: iControlsLocale;
}

const props = defineProps<PropsWidgetSettingsControls>();
const rows = computed(() => getControlsRows(props.device, props.locale));
const isTouch = computed(() => props.device === 'touch');
</script>

<template>
  <table class="widget-settings-controls">
    <thead>
      <tr>
        <th scope="col">
          <AppText :text="locale.controls.action" color="text-secondary" :uppercase="true" />
        </th>
        <th v-if="!isTouch" class="widget-settings-controls__keyboard" scope="col">
          <AppText :text="locale.controls.devices.keyboard" color="text-secondary" :uppercase="true" />
        </th>
        <th scope="col">
          <AppText
            :text="isTouch ? locale.controls.devices.touch : locale.controls.devices.mouse"
            color="text-secondary"
            :uppercase="true"
          />
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.action">
        <th scope="row">
          <AppText :text="row.action" font-size="lg" line-height="heading" />
          <AppText v-if="row.hint" :text="row.hint" color="text-secondary" />
        </th>
        <td v-if="!isTouch">
          <AppFlex align="center" justify="center" wrap="wrap" :gap="4">
            <template v-for="(group, index) in row.keys" :key="index">
              <AppText v-if="index" :text="locale.controls.or" color="text-secondary" />
              <AppFlex :gap="2">
                <kbd v-for="key in group" :key="key" class="widget-settings-controls__key">
                  <AppText tag="span" :text="key" font-weight="bold" line-height="control" />
                </kbd>
              </AppFlex>
            </template>
          </AppFlex>
        </td>
        <td>
          <AppText :text="row.pointer" />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.widget-settings-controls {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;

  & th,
  & td {
    padding: var(--app-padding-5) var(--app-padding-4);
    text-align: center;
    text-wrap: balance;
  }

  & th:first-child {
    text-align: left;
  }

  & tbody tr {
    border-top: var(--app-border-width-thin) var(--app-border-style-solid) var(--app-color-border-default);
  }
}

.widget-settings-controls__keyboard {
  width: 42%;
}

.widget-settings-controls__key {
  display: inline-flex;
  justify-content: center;
  min-width: 3.5rem;
  padding: var(--app-padding-2) var(--app-padding-3);
  border: var(--app-border-width-medium) var(--app-border-style-solid) var(--app-color-border-strong);
  border-radius: var(--app-radius-sm);
  background: var(--app-color-surface-primary);
  font: inherit;
}
</style>
