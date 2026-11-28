import { InputAttributes } from './attributes';

export function focusPointerTarget(event: PointerEvent, root: HTMLElement, elements: readonly HTMLElement[], isHover: boolean) {
  if (!(event.target instanceof Element) || !root.contains(event.target)) return;
  const target = event.target.closest(`[${InputAttributes.Focus}]`);
  const element = elements.find((item) => item === target);
  if (!element) return;
  if (isHover && (element.isContentEditable || element.matches('input, textarea, select'))) return;
  if (root.ownerDocument.activeElement !== element) element.focus({ preventScroll: true });
}
