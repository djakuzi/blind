import type { iDialogState, tDialogConfirmOptions } from '../dialog.type';

export function createEnqueueConfirm() {
  return function enqueueConfirm(this: iDialogState, options: tDialogConfirmOptions) {
    this.queue.push({
      id: this.nextId++,
      type: 'confirm',
      options,
    });
  };
}
