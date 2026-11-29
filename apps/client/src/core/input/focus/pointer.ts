import { InputAttributes } from './attributes';
import { isFocusableElement } from './elements';

export function focusPointerTarget(event: PointerEvent, root: HTMLElement, excludedRoots: readonly HTMLElement[], isHover: boolean) {
  if (!(event.target instanceof Element) || !root.contains(event.target)) return;
  const activeElement = root.ownerDocument.activeElement;
  if (
    isHover &&
    activeElement instanceof HTMLElement &&
    root.contains(activeElement) &&
    (activeElement.isContentEditable || activeElement.matches('input, textarea, select'))
  )
    return;
  const target = event.target.closest(`[${InputAttributes.Focus}]`);
  if (!(target instanceof HTMLElement) || !isFocusableElement(target, root, excludedRoots)) return;
  const element = target;
  if (isHover && (element.isContentEditable || element.matches('input, textarea, select'))) return;
  if (root.ownerDocument.activeElement !== element) element.focus({ preventScroll: true });
  return root.ownerDocument.activeElement === element ? element : undefined;
}
