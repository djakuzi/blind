export interface iDialogButton {
  text?: string;
  callback?: () => void | Promise<void>;
}

export type tDialogConfirmOptions = {
  title: string;
  description?: string;
} & ({ yes: iDialogButton; no?: iDialogButton } | { yes?: iDialogButton; no: iDialogButton });

export type tDialogConfirmAction = 'yes' | 'no';

export interface iDialogConfirm {
  id: number;
  type: 'confirm';
  options: tDialogConfirmOptions;
}

export type tDialog = iDialogConfirm;

export interface iDialogState {
  queue: tDialog[];
  nextId: number;
}
