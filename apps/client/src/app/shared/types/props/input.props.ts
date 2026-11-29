import type { tUiInputAction } from '@/app/shared/constants/input/uiInput.const';

export interface iInputOptions {
  focus?: boolean;
  action?: tUiInputAction;
}

export interface PropsInput {
  input?: iInputOptions;
}
