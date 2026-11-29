import { useDialogStore } from '@/app/stores/dialog/dialog.store';
import type { tDialogConfirmOptions } from '@/app/stores/dialog/dialog.type';

export function useDialog() {
  const dialogStore = useDialogStore();

  function confirm(options: tDialogConfirmOptions) {
    dialogStore.enqueueConfirm(options);
  }

  return { confirm };
}
