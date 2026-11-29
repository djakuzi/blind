import { defineStore } from 'pinia';
import { createEnqueueConfirm } from './actions/createEnqueueConfirm';
import { createTakeDialog } from './actions/createTakeDialog';
import type { iDialogState } from './dialog.type';

export const useDialogStore = defineStore('dialog', {
  state: (): iDialogState => ({
    queue: [],
    nextId: 0,
  }),
  getters: {
    activeDialog: (state) => state.queue[0],
  },
  actions: {
    enqueueConfirm: createEnqueueConfirm(),
    takeDialog: createTakeDialog(),
  },
});
