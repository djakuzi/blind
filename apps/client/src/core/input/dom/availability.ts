import { InputAttributes } from '../focus/attributes';

export function isInputElementAvailable(element: HTMLElement): boolean {
  return (
    element.isConnected &&
    !element.matches(':disabled') &&
    !element.hasAttribute(InputAttributes.FocusDisabled) &&
    !element.closest('[hidden], [inert], [aria-hidden="true"]')
  );
}
