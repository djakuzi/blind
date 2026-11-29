import type { iInputSubscription, iInputTargetOptions, tInputEvent, tInputTargetListener } from '../type';
import { isInputElementAvailable } from '../dom/availability';

export interface iInputTargetRegistration {
  element: HTMLElement;
  action: string;
  listener: tInputTargetListener;
  options: iInputTargetOptions;
}

export function createInputTargets(onRemove: (registration: iInputTargetRegistration) => void) {
  const registrations = new WeakMap<HTMLElement, Map<string, iInputTargetRegistration>>();

  function register(
    element: HTMLElement,
    action: string,
    listener: tInputTargetListener,
    options: iInputTargetOptions = {},
  ): iInputSubscription {
    const actions = registrations.get(element) ?? new Map<string, iInputTargetRegistration>();
    if (actions.has(action)) {
      throw new Error(`Input target is already registered for action: ${action}`);
    }
    const registration = { element, action, listener, options: { ...options } };
    actions.set(action, registration);
    registrations.set(element, actions);
    return {
      unsubscribe() {
        if (actions.get(action) !== registration) return;
        actions.delete(action);
        if (actions.size === 0) registrations.delete(element);
        onRemove(registration);
      },
    };
  }

  function find(root: HTMLElement, action: string, input: tInputEvent): iInputTargetRegistration[] {
    const matches: iInputTargetRegistration[] = [];
    const focused = root.ownerDocument.activeElement;
    const target = input.source === 'keyboard' ? focused : input.target;
    if (!(target instanceof Node) || !root.contains(target)) return matches;

    for (let node: Node | null = target; node && root.contains(node); node = node.parentNode) {
      if (!(node instanceof HTMLElement)) continue;
      const registration = registrations.get(node)?.get(action);
      if (!registration || !isInputElementAvailable(node)) continue;
      if (registration.options.pointerOnly && input.source === 'keyboard') continue;
      if (registration.options.directTarget && node !== target) continue;
      if (registration.options.requireFocus !== false && node !== focused && !node.contains(focused)) continue;
      if (matches.length === 0 || registration.options.receiveFromChildren) matches.push(registration);
    }
    return matches;
  }

  function isRegistered(registration: iInputTargetRegistration): boolean {
    return registrations.get(registration.element)?.get(registration.action) === registration;
  }

  return { register, find, isRegistered };
}

export function isInputTargetValid(registration: iInputTargetRegistration, root: HTMLElement, input: tInputEvent): boolean {
  const element = registration.element;
  const focused = root.ownerDocument.activeElement;
  if (!root.contains(element) || !isInputElementAvailable(element)) return false;
  if (registration.options.requireFocus !== false && element !== focused && !element.contains(focused)) return false;
  if (input.name === 'release' && input.source !== 'keyboard' && !registration.options.releaseOutside) {
    const hit = element.ownerDocument.elementFromPoint(input.position.x, input.position.y);
    if (!hit || (registration.options.directTarget ? hit !== element : !element.contains(hit))) return false;
  }
  return true;
}
