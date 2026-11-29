import type { iDialogState } from '../dialog.type';

export function createTakeDialog() {
  return function takeDialog(this: iDialogState, id: number) {
    if (this.queue[0]?.id !== id) return undefined;

    return this.queue.shift();
  };
}
