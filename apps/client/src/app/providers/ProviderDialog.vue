<script setup lang="ts">
import { computed } from 'vue';
import { useLocale } from '@/app/features/locale/composables/useLocale';
import WidgetConfirm from '@/app/overlay/dialog/widgets/WidgetConfirm.vue';
import { useDialogStore } from '@/app/stores/dialog/dialog.store';
import type { tDialogConfirmAction } from '@/app/stores/dialog/dialog.type';

const dialogStore = useDialogStore();
const locale = useLocale((value) => value.common.actions);

const confirm = computed(() => {
  const dialog = dialogStore.activeDialog;

  return dialog?.type === 'confirm' ? dialog : undefined;
});

async function handleConfirm(id: number, action: tDialogConfirmAction) {
  const dialog = dialogStore.takeDialog(id);

  if (dialog?.type !== 'confirm') return;

  await dialog.options[action]?.callback?.();
}
</script>

<template>
  <WidgetConfirm
    :id="confirm?.id"
    :title="confirm?.options.title ?? ''"
    :description="confirm?.options.description"
    :yes-text="confirm?.options.yes ? (confirm.options.yes.text ?? locale.yes) : undefined"
    :no-text="confirm?.options.no ? (confirm.options.no.text ?? locale.no) : undefined"
    @select="handleConfirm"
  />
</template>
