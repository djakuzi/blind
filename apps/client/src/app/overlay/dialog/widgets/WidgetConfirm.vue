<script setup lang="ts">
import { useId } from 'vue';
import type { tDialogConfirmAction } from '@/app/stores/dialog/dialog.type';
import AppFlex from '@/app/shared/components/atoms/block/AppFlex.vue';
import AppTitle from '@/app/shared/components/elements/typography/AppTitle.vue';
import AppText from '@/app/shared/components/elements/typography/AppText.vue';
import AppModal from '@/app/shared/components/interaction/overlay/AppModal.vue';
import AppButton from '@/app/shared/components/ui/button/AppButton.vue';

interface Props {
  id?: number;
  title: string;
  description?: string;
  yesText?: string;
  noText?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  select: [id: number, action: tDialogConfirmAction];
}>();

const descriptionId = useId();

function handleSelect(action: tDialogConfirmAction) {
  if (props.id === undefined) return;

  emit('select', props.id, action);
}

function handleOpenChange(value: boolean) {
  if (!value) handleSelect('no');
}
</script>

<template>
  <AppModal
    :model-value="id !== undefined"
    :aria-label="title"
    :aria-describedby="description ? descriptionId : undefined"
    :close-on-backdrop="false"
    max-width="60rem"
    @update:model-value="handleOpenChange"
  >
    <template #header>
      <AppTitle :text="title" tag="h2" font-size="xl" />
    </template>

    <AppFlex direction="column" align="center" :gap="5">
      <AppText v-if="description" :id="descriptionId" class="widget-confirm__description" :text="description" />

      <AppFlex class="widget-confirm__actions" align="center" justify="center" wrap="wrap" width="100%" :gap="3">
        <AppButton
          v-if="noText !== undefined"
          :key="`no-${id}`"
          class="widget-confirm__button"
          variant="secondary"
          width="auto"
          :options-text="{ text: noText }"
          @click="handleSelect('no')"
        />
        <AppButton
          v-if="yesText !== undefined"
          :key="`yes-${id}`"
          class="widget-confirm__button"
          width="auto"
          :options-text="{ text: yesText }"
          @click="handleSelect('yes')"
        />
      </AppFlex>
    </AppFlex>
  </AppModal>
</template>

<style scoped>
.widget-confirm__description {
  text-align: center;
  overflow-wrap: anywhere;
}

.widget-confirm__actions {
  min-width: 0;
}

.widget-confirm__button {
  flex: 0 0 auto;
  max-width: 100%;
}

.widget-confirm__button :deep(.app-button__text) {
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
