import { createInput } from './input';
import { InputNavigation } from './navigation/navigation';
import { InputAttributes } from './focus/attributes';

export type { tInputNavigationDirection } from './navigation/navigation';

export type {
  iInputState,
  iInputSubscription,
  iKeyboardInputEvent,
  iPointerInputEvent,
  iWheelInputEvent,
  tInputEvent,
  tInputListener,
  tInputEventName,
  iInputActionEvent,
  iInputContextOptions,
  iInputFocusOptions,
  iInputLayer,
  iInputLayerOptions,
  iInputTargetEvent,
  iInputTargetOptions,
  tInputActionListener,
  tInputBinding,
  tInputTargetListener,
} from './type';

export const Input = { ...createInput(), Navigation: InputNavigation, Attributes: InputAttributes };
