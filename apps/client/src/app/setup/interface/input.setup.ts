import type { iSetup } from '@/core/app/setup/lifecycle/setupLifecycle.type';
import { Input } from '@/core/input';
import { UI_INPUT_CONTEXT, UI_INPUT_OPTIONS } from '@/app/shared/constants/input/uiInput.const';

export function createInputSetup(): iSetup {
  return {
    key: 'input',
    preMount() {
      Input.createContext(UI_INPUT_CONTEXT, UI_INPUT_OPTIONS);
      Input.start();
    },
  };
}
