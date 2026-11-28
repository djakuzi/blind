import type { iInputSubscription, iInputTargetOptions, tInputEvent, tInputTargetListener } from '../type';
import { InputAttributes } from '../focus/attributes';

export interface iInputTargetRegistration {
  element: HTMLElement;
  action: string;
  listener: tInputTargetListener;
  options: iInputTargetOptions;
}

export function createInputTargets(onRemove: (registration: iInputTargetRegistration) => void) {
  const registrations = new Set<iInputTargetRegistration>();

  function register(
    element: HTMLElement,
    action: string,
    listener: tInputTargetListener,
    options: iInputTargetOptions = {},
  ): iInputSubscription {
    if ([...registrations].some((registration) => registration.element === element && registration.action === action)) {
      throw new Error(`Input target is already registered for action: ${action}`);
    }
    const registration = { element, action, listener, options: { ...options } };
    registrations.add(registration);
    return {
      unsubscribe() {
        if (!registrations.delete(registration)) return;
        onRemove(registration);
      },
    };
  }

  function find(root: HTMLElement, action: string, input: tInputEvent): iInputTargetRegistration | undefined {
    const focused = root.ownerDocument.activeElement;
    const target = input.source === 'keyboard' ? focused : input.target;
    if (!(target instanceof Node) || !root.contains(target)) return;

    let closest: iInputTargetRegistration | undefined;
    for (const registration of registrations) {
      const element = registration.element;
      if (registration.options.pointerOnly && input.source === 'keyboard') continue;
      if (registration.action !== action || !element.isConnected || !root.contains(element) || !element.contains(target)) continue;
      if (registration.options.directTarget && element !== target) continue;
      if (registration.options.requireFocus !== false && element !== focused && !element.contains(focused)) continue;
      if (
        element.matches(':disabled') ||
        element.hasAttribute(InputAttributes.FocusDisabled) ||
        element.closest('[hidden], [inert], [aria-hidden="true"]')
      )
        continue;
      if (!closest || closest.element.contains(element)) closest = registration;
    }
    return closest;
  }

  return { register, find };
}

export function isInputTargetValid(registration: iInputTargetRegistration, root: HTMLElement, input: tInputEvent): boolean {
  const element = registration.element;
  const focused = root.ownerDocument.activeElement;
  if (!element.isConnected || !root.contains(element)) return false;
  if (registration.options.requireFocus !== false && element !== focused && !element.contains(focused)) return false;
  if (
    element.matches(':disabled') ||
    element.hasAttribute(InputAttributes.FocusDisabled) ||
    element.closest('[hidden], [inert], [aria-hidden="true"]')
  )
    return false;
  if (input.name === 'release' && input.source !== 'keyboard') {
    const hit = element.ownerDocument.elementFromPoint(input.position.x, input.position.y);
    if (!hit || (registration.options.directTarget ? hit !== element : !element.contains(hit))) return false;
  }
  return true;
}
